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
  const width = textureView.getUint32(8, true);
  const height = textureView.getUint32(12, true);
  if (!width || !height || width > MAX_TEXTURE_DIMENSION || height > MAX_TEXTURE_DIMENSION) {
    throw new Error('Unsupported RTTXTR dimensions');
  }

  const rgbaLength = width * height * 4;
  const pixelEnd = RTTXTR_HEADER_SIZE + rgbaLength;
  if (pixelEnd !== raw.length) {
    throw new Error('RTTXTR RGBA length mismatch: expected ' + pixelEnd + ', got ' + raw.length);
  }

  return {
    canvas: rgbaToCanvas(raw.subarray(RTTXTR_HEADER_SIZE, pixelEnd), width, height, options.flipY === true),
    width,
    height
  };
}

export async function loadRTTEX(url, options = {}) {
  const response = await fetch(url, { cache: options.cache || 'force-cache' });
  if (!response.ok) throw new Error('RTTEX request failed (' + response.status + ')');
  return decodeRTTEX(await response.arrayBuffer(), options);
}
