/**
 * GROW WORLD RTTEX loader.
 *
 * Supports the RTPACK container used by the supplied terrain texture:
 * 32-byte RTPACK header -> zlib stream -> RTTXTR header -> RGBA pixels.
 *
 * This module only decodes image data. Item IDs and atlas coordinates remain
 * the responsibility of ItemRegistry / WorldRenderer.
 */

const RTPACK_HEADER_SIZE = 32;
const RTTXTR_HEADER_SIZE = 124;
const MAX_TEXTURE_DIMENSION = 4096;

function readTag(bytes, offset, length) {
  return String.fromCharCode(...bytes.subarray(offset, offset + length));
}

async function inflateZlib(bytes) {
  if (typeof DecompressionStream !== 'function') {
    throw new Error('Browser does not support DecompressionStream');
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function rgbaToCanvas(rgba, width, height, flipY = false) {
  // Some RTTEX sources store rows bottom-to-top. Reverse rows before
  // putImageData so the texture keeps the expected top-to-bottom orientation.
  if (flipY) {
    const rowBytes = width * 4;
    const flipped = new Uint8Array(rgba.length);
    for (let y = 0; y < height; y++) {
      const sourceStart = (height - 1 - y) * rowBytes;
      flipped.set(rgba.subarray(sourceStart, sourceStart + rowBytes), y * rowBytes);
    }
    rgba = flipped;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) throw new Error('Could not create 2D canvas context');
  context.imageSmoothingEnabled = false;
  context.putImageData(new ImageData(new Uint8ClampedArray(rgba), width, height), 0, 0);
  return canvas;
}

export async function decodeRTTEX(buffer, options = {}) {
  const packed = new Uint8Array(buffer);
  if (packed.length < RTPACK_HEADER_SIZE || readTag(packed, 0, 6) !== 'RTPACK') {
    throw new Error('Invalid RTPACK signature');
  }

  const packView = new DataView(packed.buffer, packed.byteOffset, packed.byteLength);
  const compressedSize = packView.getUint32(8, true);
  const expectedSize = packView.getUint32(12, true);
  const payloadEnd = RTPACK_HEADER_SIZE + compressedSize;
  if (!compressedSize || payloadEnd > packed.length) {
    throw new Error('Invalid RTPACK compressed payload length');
  }

  const raw = await inflateZlib(packed.slice(RTPACK_HEADER_SIZE, payloadEnd));
  if (raw.length !== expectedSize || readTag(raw, 0, 6) !== 'RTTXTR') {
    throw new Error('Invalid decompressed RTTXTR payload');
  }
  if (raw.length < RTTXTR_HEADER_SIZE) throw new Error('Truncated RTTXTR header');

  const textureView = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
  // RTTEX width/height may be power-of-two padded dimensions. The game
  // stores the real image dimensions separately and each source row uses
  // the padded width as its stride.
  const height = textureView.getUint32(8, true);
  const width = textureView.getUint32(12, true);
  const format = textureView.getInt32(16, true);
  const originalHeight = textureView.getInt32(20, true);
  const originalWidth = textureView.getInt32(24, true);
  const usesAlpha = raw[28] !== 0;
  const alreadyCompressed = raw[29] !== 0;
  const mipmapCount = textureView.getInt32(32, true);
  const mipHeaderOffset = 100;
  if (!width || !height || width > MAX_TEXTURE_DIMENSION || height > MAX_TEXTURE_DIMENSION) {
    throw new Error('Unsupported RTTEX padded dimensions: ' + width + 'x' + height);
  }
  if (!originalWidth || !originalHeight ||
      originalWidth > width || originalHeight > height ||
      originalWidth > MAX_TEXTURE_DIMENSION || originalHeight > MAX_TEXTURE_DIMENSION) {
    throw new Error('Invalid RTTEX original dimensions: ' + originalWidth + 'x' + originalHeight +
      ' inside ' + width + 'x' + height);
  }
  if (mipmapCount < 1 || raw.length < mipHeaderOffset + 24) {
    throw new Error('RTTEX has no readable mipmap header');
  }

  const mipView = new DataView(raw.buffer, raw.byteOffset + mipHeaderOffset, 24);
  const mipHeight = mipView.getInt32(0, true);
  const mipWidth = mipView.getInt32(4, true);
  const mipDataSize = mipView.getInt32(8, true);
  const pixelOffset = RTTXTR_HEADER_SIZE;
  const channels = usesAlpha ? 4 : 3;
  const sourceStride = width * channels;
  const sourceBytesNeeded = sourceStride * originalHeight;
  const outputBytes = originalWidth * originalHeight * channels;
  const payloadBytes = raw.length - pixelOffset;
  const metadata = {
    format, width, height, originalWidth, originalHeight,
    usesAlpha, alreadyCompressed, mipmapCount,
    mipWidth, mipHeight, mipDataSize, payloadBytes,
    sourceBytesNeeded, channels
  };

  // Match the reference RTTEX reader: crop the padded texture to
  // originalWidth/originalHeight, while stepping rows by padded width.
  // format=5121 is GL_UNSIGNED_BYTE; bUsesAlpha selects RGB vs RGBA.
  const availableMipBytes = mipDataSize > 0 ? Math.min(mipDataSize, payloadBytes) : payloadBytes;
  if (availableMipBytes < sourceBytesNeeded || raw.length < pixelOffset + sourceBytesNeeded) {
    throw new Error('RTTEX base mip is shorter than its padded row layout: ' +
      JSON.stringify(metadata));
  }

  const source = raw.subarray(pixelOffset, pixelOffset + sourceBytesNeeded);
  let cropped;
  if (usesAlpha) {
    cropped = new Uint8Array(outputBytes);
    const sourceRowBytes = sourceStride;
    const targetRowBytes = originalWidth * 4;
    for (let y = 0; y < originalHeight; y++) {
      const from = y * sourceRowBytes;
      cropped.set(source.subarray(from, from + targetRowBytes), y * targetRowBytes);
    }
  } else {
    const rgb = new Uint8Array(originalWidth * originalHeight * 3);
    const targetRowBytes = originalWidth * 3;
    for (let y = 0; y < originalHeight; y++) {
      const from = y * sourceStride;
      rgb.set(source.subarray(from, from + targetRowBytes), y * targetRowBytes);
    }
    cropped = new Uint8Array(originalWidth * originalHeight * 4);
    for (let src = 0, dst = 0; src < rgb.length; src += 3, dst += 4) {
      cropped[dst] = rgb[src];
      cropped[dst + 1] = rgb[src + 1];
      cropped[dst + 2] = rgb[src + 2];
      cropped[dst + 3] = 255;
    }
  }

  return {
    canvas: rgbaToCanvas(cropped, originalWidth, originalHeight, options.flipY === true),
    width: originalWidth,
    height: originalHeight,
    metadata
  };
}

export async function loadRTTEX(url, options = {}) {
  const response = await fetch(url, { cache: options.cache || 'force-cache' });
  if (!response.ok) throw new Error('RTTEX request failed (' + response.status + ')');
  return decodeRTTEX(await response.arrayBuffer(), options);
}
