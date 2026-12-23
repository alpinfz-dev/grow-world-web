/**
 * Original GROW WORLD human avatar and modular RTTEX equipment renderer.
 * Base canvas coordinates: 48x64. Equipment anchors are normalized to it.
 */

const BASE_WIDTH = 48;
const BASE_HEIGHT = 64;

function pixel(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function createOriginalHumanSprite() {
  const canvas = document.createElement('canvas');
  canvas.width = BASE_WIDTH;
  canvas.height = BASE_HEIGHT;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Feet and legs: separated silhouette for readable walking animation.
  pixel(ctx, 11, 48, 10, 10, '#263b63');
  pixel(ctx, 27, 48, 10, 10, '#263b63');
  pixel(ctx, 9, 57, 13, 5, '#4b2d22');
  pixel(ctx, 26, 57, 13, 5, '#4b2d22');
  pixel(ctx, 10, 47, 11, 2, '#39568a');
  pixel(ctx, 27, 47, 11, 2, '#39568a');

  // Torso with shoulders, waist and a small highlight.
  pixel(ctx, 12, 27, 24, 22, '#2f9b68');
  pixel(ctx, 9, 29, 30, 15, '#35b879');
  pixel(ctx, 14, 29, 20, 3, '#65d99a');
  pixel(ctx, 16, 34, 16, 11, '#27865d');
  pixel(ctx, 20, 38, 8, 2, '#f0c45c');

  // Arms are distinct from the torso, with visible hands.
  pixel(ctx, 5, 30, 7, 16, '#e9ad7c');
  pixel(ctx, 36, 30, 7, 16, '#e9ad7c');
  pixel(ctx, 5, 43, 7, 5, '#d99668');
  pixel(ctx, 36, 43, 7, 5, '#d99668');
  pixel(ctx, 7, 29, 5, 5, '#65d99a');
  pixel(ctx, 36, 29, 5, 5, '#65d99a');

  // Neck and human-shaped head.
  pixel(ctx, 20, 23, 8, 7, '#d99668');
  pixel(ctx, 12, 5, 24, 20, '#e9ad7c');
  pixel(ctx, 15, 2, 18, 6, '#503321');
  pixel(ctx, 11, 8, 5, 11, '#503321');
  pixel(ctx, 32, 7, 5, 9, '#503321');
  pixel(ctx, 16, 11, 5, 3, '#fff0d5');
  pixel(ctx, 27, 11, 5, 3, '#fff0d5');
  pixel(ctx, 18, 12, 2, 3, '#26354a');
  pixel(ctx, 28, 12, 2, 3, '#26354a');
  pixel(ctx, 21, 17, 7, 2, '#a95d50');
  pixel(ctx, 17, 20, 14, 2, '#d18462');

  // Pixel outline and silhouette accents.
  pixel(ctx, 12, 5, 24, 2, '#382b2a');
  pixel(ctx, 10, 9, 2, 10, '#382b2a');
  pixel(ctx, 36, 9, 2, 7, '#382b2a');
  pixel(ctx, 12, 25, 24, 2, '#234d49');
  pixel(ctx, 9, 30, 3, 14, '#234d49');
  pixel(ctx, 36, 30, 3, 14, '#234d49');
  return canvas;
}

const SLOT_LAYOUT = {
  wings: { layer: 'back', x: 0.5, y: 0.43, width: 0.92, height: 0.62, offsetX: 0, offsetY: 0 },
  cape:  { layer: 'back', x: 0.5, y: 0.61, width: 0.66, height: 0.72, offsetX: 0, offsetY: 0 },
  back:  { layer: 'back', x: 0.5, y: 0.55, width: 0.72, height: 0.72, offsetX: 0, offsetY: 0 },
  head:  { layer: 'front', x: 0.5, y: 0.12, width: 0.76, height: 0.32, offsetX: 0, offsetY: 0 },
  hat:   { layer: 'front', x: 0.5, y: 0.055, width: 0.82, height: 0.25, offsetX: 0, offsetY: 0 },
  face:  { layer: 'front', x: 0.5, y: 0.27, width: 0.48, height: 0.18, offsetX: 0, offsetY: 0 },
  body:  { layer: 'front', x: 0.5, y: 0.57, width: 0.66, height: 0.48, offsetX: 0, offsetY: 0 },
  hand:  { layer: 'front', x: 0.88, y: 0.65, width: 0.34, height: 0.32, offsetX: 0, offsetY: 0 },
  feet:  { layer: 'front', x: 0.5, y: 0.91, width: 0.72, height: 0.2, offsetX: 0, offsetY: 0 }
};

export async function loadCharacterEquipment(loadRTTEX) {
  const response = await fetch('./data/character-equipment.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Character equipment manifest unavailable (' + response.status + ')');
  const manifest = await response.json();
  const assets = {};
  for (const item of (Array.isArray(manifest.items) ? manifest.items : [])) {
    if (!item || !item.id || !item.slot || !item.texture) continue;
    if (!SLOT_LAYOUT[item.slot]) continue;
    try {
      const decoded = await loadRTTEX(item.texture, { cache: 'no-store', flipY: item.flipY === true });
      assets[item.id] = { ...decoded, id: item.id, slot: item.slot, scale: item.scale || 1,
        offsetX: Number(item.offsetX) || 0, offsetY: Number(item.offsetY) || 0 };
    } catch (error) {
      console.warn('[GROW WORLD] Equipment texture skipped:', item.id, error);
    }
  }
  return assets;
}

export function drawCharacterEquipmentLayers(ctx, base, width, height, equipped, assets) {
  const entries = Object.entries(equipped || {})
    .map(([slot, id]) => ({ slot, item: assets && assets[id] }))
    .filter(entry => entry.item && entry.item.canvas && SLOT_LAYOUT[entry.slot]);
  const drawItem = ({ slot, item }) => {
    const layout = SLOT_LAYOUT[slot];
    const targetHeight = height * layout.height * (item.scale || 1);
    const targetWidth = targetHeight * (item.width / item.height);
    const centerX = -width / 2 + width * layout.x + layout.offsetX * width + item.offsetX;
    const centerY = -height + height * layout.y + layout.offsetY * height + item.offsetY;
    ctx.drawImage(item.canvas, centerX - targetWidth / 2, centerY - targetHeight / 2, targetWidth, targetHeight);
  };

  // Back accessories are drawn first, then the human base, then front gear.
  entries.filter(entry => SLOT_LAYOUT[entry.slot].layer === 'back').forEach(drawItem);
  ctx.drawImage(base, -width / 2, -height, width, height);
  entries.filter(entry => SLOT_LAYOUT[entry.slot].layer === 'front').forEach(drawItem);
}

export const CHARACTER_EQUIPMENT_SLOTS = Object.keys(SLOT_LAYOUT);
