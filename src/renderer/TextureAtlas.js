/**
 * Small nearest-neighbour texture atlas registry for GROW WORLD.
 * Supports standalone RTTEX textures now and atlas regions later.
 */
export class TextureAtlas {
  constructor() {
    this.entries = new Map();
  }

  register(key, image, region = null) {
    if (!key || !image) throw new Error('TextureAtlas.register requires key and image');
    const source = region || { x: 0, y: 0, width: image.width, height: image.height };
    if (![source.x, source.y, source.width, source.height].every(Number.isFinite) ||
        source.x < 0 || source.y < 0 || source.width <= 0 || source.height <= 0 ||
        source.x + source.width > image.width || source.y + source.height > image.height) {
      throw new Error('Texture region is outside its source image: ' + key);
    }
    const canvas = document.createElement('canvas');
    canvas.width = source.width;
    canvas.height = source.height;
    const context = canvas.getContext('2d', { alpha: true });
    if (!context) throw new Error('Could not create texture canvas: ' + key);
    context.imageSmoothingEnabled = false;
    context.drawImage(image, source.x, source.y, source.width, source.height, 0, 0, source.width, source.height);
    this.entries.set(key, canvas);
    return canvas;
  }

  get(key) {
    return this.entries.get(key) || null;
  }

  has(key) {
    return this.entries.has(key);
  }
}
