// 🎨 The car painter's rules (v1.35, save v27). Pure: no screen, no save, so the node tests read the same code.
// A car's look is a paint for each of three parts (the body, the roof, the wheels) and up to MAX_STAMPS stickers,
// each placed anywhere on the back of the car. A paint or sticker comes from the ones the player owns.
//   look = { paint, roof, wheels, stamps: [{ k, x, y }] }
// paint, roof and wheels are paint ids ("stock" is the car's own color). A stamp's x runs from the car's left edge
// (-0.5) to its right edge (0.5), its y from the top of the back panel (0) to the bumper (1), as drawCar draws it.

export const PARTS = ["paint", "roof", "wheels"];   // the body keeps the old key, so a save's paint stays on the body
export const MAX_STAMPS = 6;
export const STAMP_R = 0.075;   // a sticker's size: its radius, as a share of the car's width
// where a stamp's middle may sit: inside the back panel, a stamp's size from its edges
export const STAMP_X = 0.4, STAMP_Y0 = 0.3, STAMP_Y1 = 0.74;
// where a new sticker goes: the first of these with no sticker near it (the free sides first, then the middle)
export const SPOTS = [[-0.33, 0.7], [0.33, 0.7], [-0.21, 0.32], [0.21, 0.32], [0, 0.32], [0, 0.74]];
// the stickers before v1.35 were a pattern across the back; each becomes the stamps it was drawn as
export const PATTERN = {
  flames: [[-0.33, 0.68], [0.33, 0.68]],
  stars: [[-0.33, 0.68], [0.33, 0.68]],
  bolt: [[-0.33, 0.73], [0.33, 0.73]],
  checker: [[-0.33, 0.7], [0.33, 0.7]],
  one: [[-0.32, 0.71], [0.32, 0.71]],
};

const r2 = v => Math.round(v * 100) / 100;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const num = v => typeof v === "number" && isFinite(v);

/* a stamp kept on the panel: its middle inside the stamp area, rounded to hundredths (a save stays small) */
export const place = (x, y) => [r2(clamp(x, -STAMP_X, STAMP_X)), r2(clamp(y, STAMP_Y0, STAMP_Y1))];

/* Repair any look from a save: only paints and stickers that exist and are owned, stamps on the panel, at most
   MAX_STAMPS. A look from before v1.35 (one sticker as a pattern) gets that pattern's stamps. */
export function portLook(l, { paints, stickers, paintIds, stickerIds }) {
  l = l && typeof l === "object" && !Array.isArray(l) ? l : {};
  const paint = v => paintIds.has(v) && paints.includes(v) ? v : "stock";
  const out = { paint: paint(l.paint), roof: paint(l.roof), wheels: paint(l.wheels), stamps: [] };
  const okSticker = k => typeof k === "string" && k !== "none" && stickerIds.has(k) && stickers.includes(k);
  let stamps = Array.isArray(l.stamps) ? l.stamps : null;
  if (!stamps && okSticker(l.sticker) && PATTERN[l.sticker]) stamps = PATTERN[l.sticker].map(([x, y]) => ({ k: l.sticker, x, y }));
  for (const s of stamps || []) {
    if (out.stamps.length >= MAX_STAMPS) break;
    if (!s || !okSticker(s.k) || !num(s.x) || !num(s.y)) continue;
    const [x, y] = place(s.x, s.y); out.stamps.push({ k: s.k, x, y });
  }
  return out;
}

/* the spot for a new sticker: the first of SPOTS with no sticker's middle within 0.12 of it, or null when full */
export function freeSpot(stamps) {
  if (stamps.length >= MAX_STAMPS) return null;
  for (const [x, y] of SPOTS) if (!stamps.some(s => Math.hypot(s.x - x, (s.y - y) * 0.3) < 0.12)) return [x, y];
  // every spot has a sticker near it: the middle of the panel, a little lower for each sticker already there
  return place(0, 0.45 + stamps.length * 0.05);
}

/* a look with one more sticker of kind k at the next free spot (the same look when the car has MAX_STAMPS) */
export function addStamp(look, k) {
  const stamps = look.stamps || [], at = freeSpot(stamps);
  return at ? { ...look, stamps: [...stamps, { k, x: at[0], y: at[1] }] } : look;
}

/* a look with sticker i moved to (x, y); off the panel (more than `off` past the stamp area) takes it away */
export function moveStamp(look, i, x, y, off = 0.12) {
  const stamps = [...(look.stamps || [])];
  if (!stamps[i]) return look;
  const outside = Math.abs(x) > STAMP_X + off || y < STAMP_Y0 - off * 2.5 || y > STAMP_Y1 + off * 2.5;
  if (outside) stamps.splice(i, 1);
  else { const [px, py] = place(x, y); stamps[i] = { ...stamps[i], x: px, y: py }; }
  return { ...look, stamps };
}

/* the sticker under a point on the panel (the last drawn wins, as it is on top), or -1. r is a stamp's radius in
   the panel's units across (x); the panel is 0.3 of the car's width high, so y counts 0.3 as much */
export function stampAt(stamps, x, y, r = 0.09) {
  for (let i = stamps.length - 1; i >= 0; i--) if (Math.hypot(stamps[i].x - x, (stamps[i].y - y) * 0.3) < r) return i;
  return -1;
}

/* What drawCar needs from a look: the colors of each part and the stickers. `paints` is the PAINTS list. */
export function applyLook(car, look, paints) {
  const p = id => paints.find(x => x.id === id && x.color);
  const out = { ...car, stamps: (look?.stamps || []).map(s => ({ ...s })) };
  const body = p(look?.paint), roof = p(look?.roof), wheels = p(look?.wheels);
  if (body) Object.assign(out, { body: body.color, rainbow: !!body.rainbow, shiny: !!body.shiny });
  if (roof) Object.assign(out, { roof: roof.color, roofRainbow: !!roof.rainbow });
  if (wheels) Object.assign(out, { rims: wheels.color, rimsRainbow: !!wheels.rainbow });
  return out;
}
