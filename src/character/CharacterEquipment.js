/**
 * GROW WORLD original side-view human avatar and modular RTTEX equipment.
 * Base sprite canvas: 48x64 pixels. All equipment anchors are normalized
 * against this canvas so accessories retain their own aspect ratio.
 */

const BASE_WIDTH = 48;
const BASE_HEIGHT = 64;

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function createOriginalHumanSprite() {
  const canvas = document.createElement('canvas');
  canvas.width = BASE_WIDTH;
  canvas.height = BASE_HEIGHT;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const ink = '#293044';
  const skin = '#e8ad7c';
  const skinLight = '#ffd0a0';
  const skinShade = '#bd7959';
  const shirt = '#239b70';
  const shirtLight = '#55d69a';
  const shirtShade = '#17694f';
  const pants = '#344d83';
  const pantsLight = '#526fa9';
  const shoe = '#5a392c';

  // Far leg and shoe.
  polygon(ctx, [[21,42],[29,42],[29,52],[27,57],[20,57],[19,53]], ink);
  rect(ctx, 21, 44, 7, 10, pants);
  rect(ctx, 20, 52, 8, 4, pantsLight);
  polygon(ctx, [[19,55],[28,55],[30,59],[29,62],[16,62],[16,59]], ink);
  rect(ctx, 18, 57, 10, 4, shoe);
  rect(ctx, 18, 57, 7, 1, '#986044');

  // Near leg, slightly forward to read clearly in side view.
  polygon(ctx, [[28,41],[36,41],[36,52],[34,57],[27,57],[25,53]], ink);
  rect(ctx, 29, 43, 6, 11, pants);
  rect(ctx, 29, 51, 6, 3, pantsLight);
  polygon(ctx, [[26,55],[35,55],[39,58],[39,62],[25,62],[23,59]], ink);
  rect(ctx, 26, 57, 11, 4, shoe);
  rect(ctx, 27, 57, 7, 1, '#986044');

  // Torso silhouette: shoulders, waist and shirt hem.
  polygon(ctx, [[18,23],[31,22],[37,26],[38,40],[35,46],[19,46],[15,41],[15,28]], ink);
  polygon(ctx, [[19,25],[30,24],[35,27],[35,40],[33,44],[20,44],[18,40],[18,29]], shirt);
  rect(ctx, 20, 26, 12, 3, shirtLight);
  rect(ctx, 18, 31, 3, 9, shirtShade);
  rect(ctx, 22, 35, 10, 2, '#36b982');
  rect(ctx, 20, 43, 14, 2, shirtShade);
  rect(ctx, 28, 38, 4, 2, '#f1c75b');

  // Far arm rests behind the torso.
  polygon(ctx, [[17,27],[22,28],[21,38],[19,44],[15,45],[13,41],[15,34]], ink);
  rect(ctx, 16, 30, 4, 10, skin);
  rect(ctx, 15, 39, 4, 5, skinShade);
  rect(ctx, 16, 29, 4, 3, shirtShade);

  // Near arm with a clear elbow and hand.
  polygon(ctx, [[32,27],[37,28],[40,34],[39,41],[36,45],[32,43],[34,37],[31,33]], ink);
  polygon(ctx, [[33,29],[36,30],[38,35],[37,40],[35,42],[33,40],[35,35]], skin);
  rect(ctx, 35, 31, 2, 5, skinLight);
  rect(ctx, 34, 40, 4, 3, skinShade);
  rect(ctx, 32, 27, 5, 3, shirtLight);

  // Neck and ear.
  rect(ctx, 23, 20, 8, 7, skinShade);
  rect(ctx, 24, 20, 6, 6, skin);
  rect(ctx, 31, 14, 4, 6, skinShade);
  rect(ctx, 32, 14, 2, 4, skinLight);

  // Head silhouette, turned to the right.
  polygon(ctx, [[17,7],[22,4],[31,5],[36,10],[37,18],[34,24],[28,27],[21,25],[16,20],[15,12]], ink);
  polygon(ctx, [[18,9],[23,6],[31,7],[34,11],[35,18],[32,22],[27,25],[22,23],[18,19],[17,12]], skin);
  rect(ctx, 21, 9, 8, 2, skinLight);
  rect(ctx, 33, 13, 2, 4, skinShade);
  rect(ctx, 32, 17, 2, 2, '#754638');
  rect(ctx, 29, 16, 2, 2, '#263044');
  rect(ctx, 30, 15, 1, 1, '#fff4d8');
  rect(ctx, 32, 21, 3, 1, '#9f574e');

  // Hair cap and back fringe; silhouette stays readable under hats.
  polygon(ctx, [[15,13],[15,8],[19,4],[25,2],[32,4],[36,8],[36,12],[32,11],[29,8],[25,10],[21,9],[19,15],[17,18]], ink);
  polygon(ctx, [[17,9],[20,5],[25,4],[31,5],[34,8],[34,10],[30,9],[27,7],[23,9],[20,8],[18,13]], '#513525');
  rect(ctx, 17, 13, 3, 5, '#513525');
  rect(ctx, 21, 6, 6, 2, '#80502f');
  rect(ctx, 18, 10, 2, 3, '#80502f');

  // Small pixel highlights and outline accents.
  rect(ctx, 19, 27, 3, 1, '#7ce4b1');
  rect(ctx, 34, 34, 1, 3, skinLight);
  rect(ctx, 28, 47, 7, 1, ink);
  return canvas;
}

const SLOT_LAYOUT = {
  wings: { layer: 'back', x: 0.40, y: 0.43, width: 1.18, height: 0.66, offsetX: -2, offsetY: 0 },
  cape:  { layer: 'back', x: 0.42, y: 0.61, width: 0.76, height: 0.72, offsetX: -2, offsetY: 0 },
  back:  { layer: 'back', x: 0.40, y: 0.55, width: 0.82, height: 0.72, offsetX: -2, offsetY: 0 },
  head:  { layer: 'front', x: 0.55, y: 0.15, width: 0.78, height: 0.30, offsetX: 1, offsetY: 0 },
  hair:  { layer: 'front', x: 0.48, y: 0.12, width: 0.78, height: 0.28, offsetX: 0, offsetY: -1 },
  hat:   { layer: 'front', x: 0.53, y: 0.055, width: 0.88, height: 0.25, offsetX: 1, offsetY: 0 },
  face:  { layer: 'front', x: 0.69, y: 0.29, width: 0.40, height: 0.17, offsetX: 1, offsetY: 0 },
  body:  { layer: 'front', x: 0.55, y: 0.56, width: 0.68, height: 0.48, offsetX: 1, offsetY: 0 },
  hand:  { layer: 'front', x: 0.78, y: 0.64, width: 0.34, height: 0.28, offsetX: 1, offsetY: 0 },
  feet:  { layer: 'front', x: 0.62, y: 0.92, width: 0.72, height: 0.18, offsetX: 1, offsetY: 0 },
  shoes: { layer: 'front', x: 0.62, y: 0.92, width: 0.72, height: 0.18, offsetX: 1, offsetY: 0 }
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
      assets[item.id] = {
        ...decoded,
        id: item.id,
        slot: item.slot,
        scale: Number.isFinite(Number(item.scale)) ? Number(item.scale) : 1,
        offsetX: Number(item.offsetX) || 0,
        offsetY: Number(item.offsetY) || 0
      };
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
    const scale = Math.max(0.1, Math.min(4, Number(item.scale) || 1));
    const targetHeight = height * layout.height * scale;
    const targetWidth = targetHeight * (item.width / item.height);
    const centerX = -width / 2 + width * layout.x + layout.offsetX * width + item.offsetX;
    const centerY = -height + height * layout.y + layout.offsetY * height + item.offsetY;
    ctx.drawImage(item.canvas, centerX - targetWidth / 2, centerY - targetHeight / 2, targetWidth, targetHeight);
  };

  // Back equipment -> human base -> front equipment.
  entries.filter(entry => SLOT_LAYOUT[entry.slot].layer === 'back').forEach(drawItem);
  ctx.drawImage(base, -width / 2, -height, width, height);
  entries.filter(entry => SLOT_LAYOUT[entry.slot].layer === 'front').forEach(drawItem);
}

export const CHARACTER_EQUIPMENT_SLOTS = Object.keys(SLOT_LAYOUT);
