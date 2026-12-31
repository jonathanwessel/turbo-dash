// Procedural art: cars, roadside things, coins and the sky. No image files, so it loads instantly and works offline.
import { STAMP_R } from "./paint.js";
import { drawPet, petHop, PET_H } from "./pet.js";
import { drawTub, TUB_W } from "./icecream-draw.js";
import { drawHat, HAT_PET, HAT_TALL, HAT_W } from "./hats.js";
import { drawLoad, boxColors, truckTall } from "./chase-draw.js";

const shadeCache = new Map();
export function shade(hex, amt) {
  const k = hex + amt;
  let v = shadeCache.get(k);
  if (v) return v;
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
  else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  v = `rgb(${r | 0},${g | 0},${b | 0})`;
  shadeCache.set(k, v);
  return v;
}

function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}
function ell(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2); ctx.fill(); }
function poly(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fill(); }

/* 🎨 the back panel of a car drawn w wide (the stickers' place): its top above the ground and its height, as drawCar
   lays it out (the painter finds a finger on it with this) */
export function backPanel(w, def) {
  const monster = def.type === "monster" || def.type === "rover", wh = monster ? w * 0.42 : w * 0.21;
  const by = monster ? -wh * 0.72 : -wh * 0.42, bh = w * 0.3;
  return { top: by - bh, bh };
}

/* 🦖 how wide a car may be drawn at (x, yb) on this picture: the Chomper's spikes stand 1.06 of its width over the ground and
   its tail reaches 0.73 to the right, past the room the cards leave for a car, so there it is drawn a little smaller (v1.44). 🚚 The Coin
   Truck's coins stand up to 1.27 over the ground (v1.50) */
export function carFit(ctx, x, yb, w, def) {
  if (!(def.dino || def.load != null || def.hat) || !(ctx.canvas?.width > 0)) return w;
  let [tall, side] = def.dino ? [1.07, 0.74] : def.load != null ? [truckTall(def.load) + 0.01, 0.53] : [0, 0.53];
  if (def.hat) tall = Math.max(tall, hatTop(def));   // 🎩 v1.60
  const m = ctx.getTransform?.() || { a: 1, d: 1, e: 0, f: 0 };
  return Math.max(4, Math.min(w, (m.d * yb + m.f - 2) / (tall * m.d), (ctx.canvas.width - 2 - m.a * x - m.e) / (side * m.a)));
}

/* 🎩 v1.60 where a hat sits, in car widths over the ground: on the roof and what stands on it, or on the head of the pet that rides (HEAD of the pet's height). hatTop: how high the
   tallest hat reaches there, with the pet hopping */
const HEAD = 0.8;
export const roofOf = def => hatSeat({ ...def, pet: "" });   // 🐧 v1.82 how high the roof is over the road, in car widths
const hatSeat = def => { const p = backPanel(1, def); return def.pet ? -p.top - 0.012 + PET_H * HEAD : def.load != null ? truckTall(def.load) - 0.1 : -p.top + 0.215 + (def.type === "fire" ? 0.12 : def.type === "patrol" ? 0.06 : def.roof ? 0.04 : 0); };
export const hatTop = def => hatSeat(def) + (def.pet ? HAT_PET : HAT_W) * HAT_TALL + (def.pet ? PET_H * 0.14 : 0);
/* A car seen from behind. (x, yb) = middle of the ground under it, w = width in pixels. */
export function drawCar(ctx, x, yb, w, def, o = {}) {
  if (!o.road) w = carFit(ctx, x, yb, w, def);   // on the road nothing is held back: a car may run off the screen
  if (w < 4) { ctx.fillStyle = def.body; ctx.fillRect(x - w / 2, yb - w * 0.5, w, w * 0.5); return; }
  const t = o.t || 0, steer = o.steer || 0, type = def.type;
  const monster = type === "monster" || type === "rover";
  ctx.save();
  ctx.translate(x, yb);
  ctx.rotate(steer * 0.035);
  // the body leans into turns and squashes on a hard landing (pivoting on the ground under the car)
  if (o.lean) ctx.transform(1, 0, -o.lean * 0.14, 1, 0, 0);
  if (o.squash) ctx.scale(1 + o.squash * 0.1, 1 - o.squash * 0.16);

  if (!o.noShadow) {
    ctx.fillStyle = "rgba(0,0,0,0.18)"; ell(ctx, 0, -w * 0.005, w * 0.68, w * 0.09);
    ctx.fillStyle = "rgba(0,0,0,0.3)"; ell(ctx, 0, -w * 0.01, w * 0.56, w * 0.06);
  }

  const wh = monster ? w * 0.42 : w * 0.21, ww = monster ? w * 0.27 : w * 0.18;
  ctx.fillStyle = "#151515";
  rr(ctx, -w * 0.52, -wh, ww, wh, ww * 0.3);
  rr(ctx, w * 0.52 - ww, -wh, ww, wh, ww * 0.3);
  // 🎨 v1.35: painted wheels show a rim in the paint's color (a monster's big tires get one too); unpainted, as before
  const rim = def.rims ? (def.rimsRainbow ? rainbowFill(ctx, w) : def.rims) : null;
  if (monster && rim && w > 24) for (const wx of [-w * 0.52, w * 0.52 - ww]) { ctx.fillStyle = rim; rr(ctx, wx + ww * 0.2, -wh * 0.78, ww * 0.6, wh * 0.56, ww * 0.2); }
  if (!monster && w > 24) {
    const roll = (o.spin || 0) % 1;
    for (const wx of [-w * 0.52, w * 0.52 - ww]) {
      ctx.fillStyle = rim || "#2b2b2b"; rr(ctx, wx + ww * 0.18, -wh + 2, ww * 0.64, wh - 4, ww * 0.2);
      ctx.fillStyle = rim ? "rgba(0,0,0,0.28)" : "#3d3d3d";
      for (let i = 0; i < 3; i++) { const yy = -wh + ((i / 3 + roll) % 1) * wh; if (yy > -wh + 3 && yy < -4) ctx.fillRect(wx + ww * 0.22, yy, ww * 0.56, Math.max(1, wh * 0.08)); }
    }
  }
  if (monster && w > 30) {
    ctx.fillStyle = "#3a3a3a";
    const off = (t * 40) % (wh / 4);
    for (let i = 0; i < 5; i++) {
      const yy = -wh + off + i * wh / 4;
      if (yy > -wh + 2 && yy < -4) { ctx.fillRect(-w * 0.52 + 3, yy, ww - 6, wh * 0.05); ctx.fillRect(w * 0.52 - ww + 3, yy, ww - 6, wh * 0.05); }
    }
  }

  const { top, bh } = backPanel(w, def), by = top + bh, cx = steer * w * 0.035;

  if (type === "rocket") {
    for (const s of [-1, 1]) {
      ctx.fillStyle = "#9aa4b1"; rr(ctx, s * w * 0.56 - w * 0.07, top + bh * 0.1, w * 0.14, bh * 0.75, w * 0.05);
      ctx.fillStyle = "#e8262b"; rr(ctx, s * w * 0.56 - w * 0.07, top + bh * 0.1, w * 0.14, bh * 0.18, w * 0.05);
      flame(ctx, s * w * 0.56, top + bh * 0.85, w * 0.06, t, o.nitro ? 2.2 : 0.8);
    }
  }

  // 🦘 the Moon Hopper (v1.19) rides on two big springs, drawn under the body between the wheels, inside the Turbo
  // flames (at ±0.2 of the width) so the two never sit on each other (the picture review saw "spikes" there)
  if (def.perk === "hop" && w > 20) {
    ctx.strokeStyle = "#c9d6e3"; ctx.lineWidth = Math.max(1.5, w * 0.03); ctx.lineCap = "round";
    const n = 5, y0 = -w * 0.02, y1 = by + 2;
    for (const sx of [-0.075, 0.075]) { ctx.beginPath(); ctx.moveTo(sx * w, y0); for (let k = 1; k <= n; k++) ctx.lineTo(sx * w + (k % 2 ? 1 : -1) * w * 0.045, y0 + (y1 - y0) * k / n); ctx.lineTo(sx * w, y1); ctx.stroke(); }
  }
  // 🦖 v1.44 King Chomp's car: a tail that curls up beside the body and swings, behind it all, and spikes along the roof
  if (def.dino) {
    // one smooth curve out and up on each side, meeting in a point (made of straight pieces, it read as a fin on the wheel)
    const sw = Math.sin(t * 5) * w * 0.02, y0 = top + bh * 0.66, at = (q, a, b, c) => (1 - q) * (1 - q) * a + 2 * q * (1 - q) * b + q * q * c;
    if (w > 20) { ctx.fillStyle = def.accent; for (const q of [0.5, 0.66, 0.81]) { const a = at(q, 0.34, 0.9, 0.64) * w + sw * q, b = y0 + at(q, 0.11, 0.14, -0.6) * w, r = (1.35 - q) * w * 0.1; poly(ctx, [a - w * 0.03, b - r, a + r * 1.1, b - r * 0.5, a - w * 0.03, b + r * 0.6]); } }
    ctx.fillStyle = shade(def.body, -0.12); ctx.beginPath(); ctx.moveTo(w * 0.34, y0 + w * 0.11); ctx.quadraticCurveTo(w * 0.9, y0 + w * 0.14, w * 0.64 + sw, y0 - w * 0.6); ctx.quadraticCurveTo(w * 0.68, y0 - w * 0.08, w * 0.34, y0 - w * 0.09); ctx.closePath(); ctx.fill();
    ctx.fillStyle = def.accent; for (const [sx, h] of [[-0.21, 0.13], [0.21, 0.13], [-0.11, 0.19], [0.11, 0.19], [0, 0.25]]) poly(ctx, [cx + (sx - 0.075) * w, top - w * 0.2, cx + sx * w, top - (0.21 + h) * w, cx + (sx + 0.075) * w, top - w * 0.2]);
  }
  let g;
  if (def.rainbow) g = rainbowFill(ctx, w);
  else if (o.flat) g = def.body;   // Simple effects: no gradient per car per frame
  else {
    g = ctx.createLinearGradient(0, top, 0, by);
    g.addColorStop(0, shade(def.body, 0.3)); g.addColorStop(0.5, def.body); g.addColorStop(1, shade(def.body, -0.35));
  }
  ctx.fillStyle = g;
  rr(ctx, -w * 0.5, top, w, bh, w * 0.09);
  if (def.shiny && w > 20) {
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    const sx = ((t * 0.4) % 1.6 - 0.8) * w;
    // the gleam only shows on the body (off the body it was a white line floating beside the car, v1.15.1)
    if (sx + w * 0.02 > -w * 0.5 && sx - w * 0.14 < w * 0.5) {
      ctx.save(); ctx.beginPath(); ctx.rect(-w * 0.5, top, w, bh); ctx.clip();
      poly(ctx, [sx - w * 0.06, top + 2, sx + w * 0.02, top + 2, sx - w * 0.06, by - 2, sx - w * 0.14, by - 2]);
      ctx.restore();
    }
  }

  // cabin (🎨 v1.35: in the roof's own paint when the roof is painted)
  const ch = w * 0.22;
  ctx.fillStyle = def.roof ? (def.roofRainbow ? rainbowFill(ctx, w) : def.roof) : shade(def.body, -0.12);
  poly(ctx, [-w * 0.4 + cx, top + 2, -w * 0.29 + cx, top - ch, w * 0.29 + cx, top - ch, w * 0.4 + cx, top + 2]);
  if (type === "racer" || type === "sport") {
    ctx.fillStyle = def.accent;
    ctx.fillRect(-w * 0.07 + cx * 0.5, top - ch + 1, w * 0.14, ch + bh - 2);
    if (type === "sport") { ctx.fillRect(-w * 0.17 + cx * 0.5, top, w * 0.04, bh - 2); ctx.fillRect(w * 0.13 + cx * 0.5, top, w * 0.04, bh - 2); }
  }
  let wg = "#1d3460";
  if (!o.flat) { wg = ctx.createLinearGradient(0, top - ch, 0, top); wg.addColorStop(0, "#2b4c80"); wg.addColorStop(1, "#0f1b33"); }
  ctx.fillStyle = wg;
  poly(ctx, [-w * 0.33 + cx, top - 1, -w * 0.25 + cx, top - ch * 0.82, w * 0.25 + cx, top - ch * 0.82, w * 0.33 + cx, top - 1]);
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  poly(ctx, [-w * 0.18 + cx, top - ch * 0.82, -w * 0.08 + cx, top - ch * 0.82, -w * 0.2 + cx, top - 1, -w * 0.3 + cx, top - 1]);

  if (type === "galaxy" && w > 20) {
    ctx.fillStyle = def.accent;
    for (const [sx, sy] of [[-0.35, 0.3], [0.3, 0.25], [-0.15, 0.6], [0.38, 0.65], [0.05, 0.4]]) ell(ctx, sx * w, top + sy * bh, w * 0.015, w * 0.015);
  }
  if (def.dino) {   // 🦖 a row of teeth along the bottom of the back, in place of the monster's two flashes
    ctx.fillStyle = def.accent;
    for (let i = 0; i < 6; i++) poly(ctx, [(-0.36 + i * 0.12) * w, by - w * 0.05, (-0.3 + i * 0.12) * w, by - w * 0.12, (-0.24 + i * 0.12) * w, by - w * 0.05]);
  } else if (type === "monster") {
    ctx.fillStyle = def.accent;
    poly(ctx, [-w * 0.5, top + bh * 0.55, -w * 0.3, top + bh * 0.25, -w * 0.25, top + bh * 0.55]);
    poly(ctx, [w * 0.5, top + bh * 0.55, w * 0.3, top + bh * 0.25, w * 0.25, top + bh * 0.55]);
  }

  if (def.load != null) { const [box, dark] = boxColors(def, shade); drawLoad(ctx, w, top, def.load, [def.roofRainbow || (def.rainbow && !def.roof) ? rainbowFill(ctx, w) : box, dark]); }   // 🚚 v1.49 the Coin Truck's box, over its cabin (v1.50: in the paint of the roof, or of the body)

  // lights, plate, bumper
  ctx.fillStyle = o.brake ? "#ff6060" : "#d81818";
  rr(ctx, -w * 0.45, top + bh * 0.22, w * 0.18, w * 0.075, w * 0.02);
  rr(ctx, w * 0.27, top + bh * 0.22, w * 0.18, w * 0.075, w * 0.02);
  ctx.fillStyle = "#ffb3b3";
  rr(ctx, -w * 0.43, top + bh * 0.27, w * 0.06, w * 0.03, w * 0.01);
  rr(ctx, w * 0.37, top + bh * 0.27, w * 0.06, w * 0.03, w * 0.01);
  ctx.fillStyle = "#ffe98a";
  rr(ctx, -w * 0.09, top + bh * 0.5, w * 0.18, w * 0.075, w * 0.015);
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  rr(ctx, -w * 0.49, by - w * 0.055, w * 0.98, w * 0.055, w * 0.02);
  if (w > 24) {
    ctx.fillStyle = "#8d96a3"; ell(ctx, -w * 0.2, by - w * 0.025, w * 0.045, w * 0.028); ell(ctx, w * 0.2, by - w * 0.025, w * 0.045, w * 0.028);
    ctx.fillStyle = "#333"; ell(ctx, -w * 0.2, by - w * 0.025, w * 0.028, w * 0.016); ell(ctx, w * 0.2, by - w * 0.025, w * 0.028, w * 0.016);
    ctx.fillStyle = "rgba(255,255,255,0.35)"; rr(ctx, -w * 0.42, top + bh * 0.08, w * 0.84, Math.max(1, bh * 0.07), bh * 0.04);
    ctx.fillStyle = "rgba(255,60,60,0.28)"; ell(ctx, -w * 0.36, top + bh * 0.34, w * 0.13, w * 0.06); ell(ctx, w * 0.36, top + bh * 0.34, w * 0.13, w * 0.06);
  }

  if (type === "racer" || type === "galaxy" || type === "sport") {
    ctx.fillStyle = "#222";
    ctx.fillRect(-w * 0.33, top - w * 0.1, w * 0.04, w * 0.1);
    ctx.fillRect(w * 0.29, top - w * 0.1, w * 0.04, w * 0.1);
    ctx.fillStyle = type === "sport" ? "#222" : def.accent;
    rr(ctx, -w * 0.53, top - w * 0.15, w * 1.06, w * 0.065, w * 0.02);
  }
  // 🎨 a painted roof also gets a cap on top of the cabin, above a spoiler: on most cars the window and the wing hide
  // all but a thin frame of the cabin, and a child's new roof read as no change (the v1.35 picture review)
  if (def.roof && w > 16 && def.load == null) { ctx.fillStyle = def.roofRainbow ? rainbowFill(ctx, w) : def.roof; rr(ctx, -w * 0.27 + cx, top - ch - w * 0.045, w * 0.54, w * 0.075, w * 0.03); }
  if (type === "fire" && w > 20) {
    ctx.fillStyle = "#c9ced8"; ctx.fillRect(-w * 0.36 + cx, top - ch - w * 0.06, w * 0.72, w * 0.035); ctx.fillRect(-w * 0.36 + cx, top - ch - w * 0.13, w * 0.72, w * 0.035);
    for (let i = 0; i < 6; i++) ctx.fillRect(-w * 0.34 + cx + i * w * 0.13, top - ch - w * 0.13, w * 0.025, w * 0.105);
    const on = Math.sin(t * 10) > 0;
    ctx.fillStyle = on ? "#ff3d3d" : "#ffd400"; ell(ctx, -w * 0.42, top + bh * 0.1, w * 0.05, w * 0.04);
    ctx.fillStyle = on ? "#ffd400" : "#ff3d3d"; ell(ctx, w * 0.42, top + bh * 0.1, w * 0.05, w * 0.04);
    ctx.fillStyle = def.accent; ctx.fillRect(-w * 0.5, top + bh * 0.62, w, bh * 0.1);
  }
  if (type === "sub" && w > 20) {
    // a racing submarine: a stripe, portholes, side fins, a periscope and a spinning propeller at the back
    ctx.fillStyle = def.accent; ctx.fillRect(-w * 0.5, top + bh * 0.66, w, bh * 0.1);
    ctx.fillStyle = shade(def.body, -0.25);
    poly(ctx, [-w * 0.5, top + bh * 0.3, -w * 0.66, top + bh * 0.55, -w * 0.5, top + bh * 0.7]);
    poly(ctx, [w * 0.5, top + bh * 0.3, w * 0.66, top + bh * 0.55, w * 0.5, top + bh * 0.7]);
    ctx.fillStyle = "#59606b"; ctx.fillRect(-w * 0.22 + cx, top - ch - w * 0.2, w * 0.035, w * 0.21); ctx.fillRect(-w * 0.22 + cx, top - ch - w * 0.2, w * 0.11, w * 0.04);
    ctx.fillStyle = "#bff6ff"; ell(ctx, -w * 0.115 + cx, top - ch - w * 0.18, w * 0.018, w * 0.016);
    ctx.save(); ctx.translate(0, top + bh * 0.42); ctx.rotate(t * 14);
    ctx.fillStyle = "#e3e8ef";
    for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI * 2 / 3); ctx.beginPath(); ctx.ellipse(0, -w * 0.055, w * 0.028, w * 0.055, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = "#59606b"; ell(ctx, 0, top + bh * 0.42, w * 0.024, w * 0.024);
  }
  if (type === "rover" && w > 20) {
    ctx.fillStyle = def.accent; ctx.fillRect(-w * 0.5, top + bh * 0.3, w, bh * 0.14);
    ctx.fillStyle = "#59606b"; ctx.fillRect(w * 0.3 + cx, top - ch - w * 0.22, w * 0.025, w * 0.22);
    ctx.fillStyle = "#e9edf3"; ctx.beginPath(); ctx.ellipse(w * 0.31 + cx, top - ch - w * 0.22, w * 0.08, w * 0.035, -0.4, 0, Math.PI); ctx.fill();
    ctx.fillStyle = (t * 3 | 0) % 2 ? "#ff3d3d" : "#ffd400"; ell(ctx, w * 0.31 + cx, top - ch - w * 0.25, w * 0.02, w * 0.02);
  }
  if (type === "patrol" && w > 20) {
    ctx.fillStyle = def.accent; ctx.fillRect(-w * 0.5, top + bh * 0.42, w, bh * 0.22);
    const on = Math.sin(t * 12) > 0;
    ctx.fillStyle = "#222"; rr(ctx, -w * 0.2 + cx, top - ch - w * 0.07, w * 0.4, w * 0.08, w * 0.03);
    ctx.fillStyle = on ? "#ff3d3d" : "#7a1515"; rr(ctx, -w * 0.19 + cx, top - ch - w * 0.065, w * 0.18, w * 0.06, w * 0.02);
    ctx.fillStyle = on ? "#1a3a7a" : "#3cb6ff"; rr(ctx, w * 0.01 + cx, top - ch - w * 0.065, w * 0.18, w * 0.06, w * 0.02);
  }
  if (type === "skis" && w > 20) {
    ctx.fillStyle = def.accent; ctx.fillRect(-w * 0.5, top + bh * 0.55, w, bh * 0.12);
    ctx.fillStyle = "#444"; ctx.fillRect(-w * 0.3 + cx, top - ch - w * 0.03, w * 0.6, w * 0.03);
    for (const [sx, col] of [[-0.2, def.accent], [0.12, "#ff3fa4"]]) {
      ctx.fillStyle = col; rr(ctx, sx * w + cx, top - ch - w * 0.32, w * 0.07, w * 0.32, w * 0.03);
      ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fillRect(sx * w + cx + w * 0.015, top - ch - w * 0.28, w * 0.015, w * 0.22);
    }
    ctx.fillStyle = "#e6f2ff";
    for (const wx of [-w * 0.52 + ww * 0.5, w * 0.52 - ww * 0.5]) for (let k = 0; k < 3; k++) ell(ctx, wx + (k - 1) * ww * 0.28, -wh * 0.5, w * 0.012, w * 0.012);
  }
  if (type === "shark") {
    ctx.fillStyle = shade(def.body, -0.2);
    poly(ctx, [cx - w * 0.06, top - ch, cx + w * 0.02, top - ch - w * 0.25, cx + w * 0.07, top - ch]);
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 4; i++) poly(ctx, [-w * 0.22 + i * w * 0.12, top + bh * 0.7, -w * 0.16 + i * w * 0.12, top + bh * 0.95, -w * 0.1 + i * w * 0.12, top + bh * 0.7]);
  }

  if (def.dirt > 0 && w > 16) {
    // mud splats (one per race since the last wash, up to five): the Car Wash scrubs them off
    ctx.fillStyle = "rgba(112,74,38,0.88)";
    const P = [[-0.3, 0.55], [0.26, 0.38], [0.04, 0.78], [-0.14, 0.24], [0.36, 0.72]];
    for (let k = 0; k < Math.min(5, def.dirt); k++) { const [px, py] = P[k], mx = px * w, my = top + py * bh; ell(ctx, mx, my, w * 0.07, w * 0.042); ell(ctx, mx + w * 0.055, my + w * 0.028, w * 0.032, w * 0.022); ell(ctx, mx - w * 0.05, my - w * 0.02, w * 0.022, w * 0.016); }
  }
  // 🎨 v1.35 stickers, each where the player put it on the back (src/paint.js), on top of the stripes, the lights and
  // the mud (under the mud, a child's new stickers looked dirty or gone in the race, the v1.35 picture review)
  if (def.stamps?.length && w > 16) for (const st of def.stamps) stamp(ctx, st.k, st.x * w, top + st.y * bh, w * STAMP_R);
  if (o.scoops != null && w > 8) drawTub(ctx, cx, -hatSeat({ ...def, pet: "" }) * w, w * TUB_W, o.scoops);   // 🍦 v1.77
  // 🐾 v1.40 the player's pet sits on the ledge under the rear window, in front of a spoiler, clear of the back panel
  if (def.pet && w > 24) drawPet(ctx, cx * 0.5, top + w * 0.012, w * PET_H, def.pet, { t, cheer: o.petCheer || 0 });
  // 🎩 v1.60 the hat, on the roof or on the pet's head
  if (def.hat && w > 8) { const pet = def.pet && w > 24; drawHat(ctx, pet ? cx * 0.5 : cx, -hatSeat(pet ? def : { ...def, pet: "" }) * w - (pet ? petHop(t, o.petCheer || 0) * w * PET_H : 0), w * (pet ? HAT_PET : HAT_W), def.hat, t); }
  if (o.nitro) for (const s of [-1, 1]) flame(ctx, s * w * 0.2, by - w * 0.02, w * 0.075, t, 2.5);
  ctx.restore();
}

function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); }
  ctx.closePath(); ctx.fill();
}
const RAINBOW = ["#ff3d3d", "#ff9d00", "#ffe600", "#3ddc5a", "#2fa8ff", "#8a3cff"];
function rainbowFill(ctx, w) {
  const g = ctx.createLinearGradient(-w * 0.5, 0, w * 0.5, 0);
  RAINBOW.forEach((c, i) => g.addColorStop(i / 5, c));
  return g;
}
/* 🎨 one sticker (v1.35), its middle at (x, y), about 2r across. Before v1.35 a sticker was a pattern across the back;
   each pattern was two of these marks (stars four, the checkers a band), so a sticker now is one mark placed freely. */
const pts = (ctx, x, y, r, P) => poly(ctx, P.map((v, i) => (i % 2 ? y : x) + v * r));
export function stamp(ctx, id, x, y, r) {
  switch (id) {
    case "flames":
      ctx.fillStyle = "#ff7a00"; pts(ctx, x, y, r, [1, 1.05, 1, -0.6, 0.45, -0.1, 0.2, -1.15, -0.2, -0.05, -0.55, -0.55, -1, 1.05]);
      ctx.fillStyle = "#ffe14d"; pts(ctx, x, y, r, [0.85, 1.05, 0.7, 0, 0.35, 0.35, 0.1, -0.35, -0.25, 0.45, -0.65, 1.05]);
      break;
    case "stars":
      ctx.fillStyle = "#fff6a8"; star(ctx, x, y, r * 1.05);
      break;
    case "bolt":
      ctx.fillStyle = "#ffe600"; pts(ctx, x, y, r, [1.2, -0.92, -0.4, -0.04, 0.4, -0.04, -1.2, 0.92, 0.93, -0.28, 0.13, -0.28]);
      break;
    case "checker": {
      const cw = r * 0.5, ch = r * 0.45;
      ctx.fillStyle = "#111"; ctx.fillRect(x - cw * 2 - 1, y - ch * 1.5 - 1, cw * 4 + 2, ch * 3 + 2);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) { ctx.fillStyle = "#fff"; ctx.fillRect(x - cw * 2 + i * cw, y - ch * 1.5 + j * ch, cw, ch); }
      break;
    }
    case "one":
      ctx.fillStyle = "#ffffff"; ell(ctx, x, y, r, r);
      ctx.fillStyle = "#e8262b"; ctx.font = `900 ${Math.round(r * 1.47)}px system-ui,sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("1", x, y + r * 0.07);
      break;
  }
}

function flame(ctx, x, y, r, t, power) {
  const f = 0.75 + 0.25 * Math.sin(t * 60 + x);
  ctx.fillStyle = "rgba(255,120,0,0.85)"; ell(ctx, x, y + r * 0.6 * power, r * 1.1 * f, r * 1.3 * power * f);
  ctx.fillStyle = "rgba(255,230,80,0.95)"; ell(ctx, x, y + r * 0.4 * power, r * 0.7 * f, r * 0.85 * power * f);
  ctx.fillStyle = "rgba(160,220,255,0.9)"; ell(ctx, x, y + r * 0.15, r * 0.4, r * 0.4);
}

/* Roadside sprites. w = world width (road half-width is 2000). collide = car bonks into it. */
export const SPRITES = {
  tree: { w: 1400, collide: true }, bush: { w: 900, collide: false }, flower: { w: 450, collide: false },
  cactus: { w: 900, collide: true }, rock: { w: 950, collide: true }, palm: { w: 1500, collide: true },
  pine: { w: 1300, collide: true }, snowman: { w: 900, collide: true },
  lollipop: { w: 950, collide: true }, candycane: { w: 800, collide: true }, cupcake: { w: 1000, collide: true },
  volcanorock: { w: 1100, collide: true }, lavaflame: { w: 700, collide: false },
  planet: { w: 1700, collide: false }, crystal: { w: 950, collide: true }, ufo: { w: 1300, collide: false },
  sign: { w: 2200, collide: true }, lamp: { w: 500, collide: true },
  shop: { w: 1700, collide: true }, house: { w: 1500, collide: true }, building: { w: 2000, collide: true },
  chevronL: { w: 700, collide: false }, chevronR: { w: 700, collide: false },
  dumptruck: { w: 1500, collide: true }, roadclosed: { w: 1100, collide: true }, cone: { w: 420, collide: true }, trafficlight: { w: 500, collide: true },
  moonrock: { w: 1100, collide: true }, crater: { w: 1800, collide: false }, dish: { w: 1300, collide: true }, dome: { w: 1700, collide: true },
  autumnTree: { w: 1400, collide: true }, umbrella: { w: 1000, collide: true }, sandcastle: { w: 1000, collide: true }, surfboard: { w: 600, collide: true },
  pumpkin: { w: 800, collide: true }, hay: { w: 1000, collide: true }, mushroom: { w: 700, collide: false },
  kelp: { w: 800, collide: true }, coral: { w: 1100, collide: true }, shellrock: { w: 1000, collide: true }, jelly: { w: 700, collide: false },
  treasure: { w: 900, collide: true }, anemone: { w: 800, collide: false },
  barn: { w: 1900, collide: true }, cow: { w: 900, collide: true }, windmill: { w: 1300, collide: true }, corn: { w: 700, collide: false },
  pirateship: { w: 2200, collide: true }, barrel: { w: 650, collide: true }, parrot: { w: 500, collide: false }, cannon: { w: 900, collide: true },
  cattail: { w: 500, collide: false }, duck: { w: 450, collide: false }, canoe: { w: 1100, collide: true }, coveredbridge: { w: 2400, collide: true },
  tent: { w: 1800, collide: true }, balloons: { w: 550, collide: false }, cottoncandy: { w: 1100, collide: true },
  ghost: { w: 650, collide: false }, jackolantern: { w: 800, collide: true }, spookytree: { w: 1400, collide: true }, hauntedhouse: { w: 2100, collide: true },
  gear: { w: 1200, collide: true }, robot: { w: 900, collide: true }, crate: { w: 800, collide: true }, smokestack: { w: 1100, collide: true },
  glowshroom: { w: 750, collide: false }, stalagmite: { w: 950, collide: true }, minecart: { w: 1150, collide: true },
  icepine: { w: 1300, collide: true }, icecrystal: { w: 1000, collide: true }, igloo: { w: 1600, collide: true }, penguin: { w: 600, collide: true }, snowfort: { w: 1500, collide: true },
};

/* how far above its base each thing draws, in units of its width (measured by drawing each one; scripts/test-draw.mjs
   checks it). The road skips a thing whose top is still below a hill crest: it would paint nothing (v1.10). */
const SPRITE_TOP = { tree: 1.3, bush: 0.7, flower: 1.15, cactus: 1.3, rock: 0.6, palm: 1.8, pine: 1.45, snowman: 1.45, lollipop: 1.55, candycane: 1.1, cupcake: 1.05, volcanorock: 0.75, lavaflame: 1.4, planet: 1.6, crystal: 1.1, ufo: 1.7, sign: 0.75, lamp: 2.65, shop: 0.85, house: 1.1, building: 1.5, chevronL: 1, chevronR: 1, dumptruck: 0.65, roadclosed: 0.8, cone: 0.8, trafficlight: 3, moonrock: 0.65, crater: 0.55, dish: 1.25, dome: 0.65, autumnTree: 1.3, umbrella: 1.4, sandcastle: 0.95, surfboard: 1.3, pumpkin: 0.75, hay: 0.55, mushroom: 0.95, kelp: 1.8, coral: 0.85, shellrock: 0.5, jelly: 1.9, treasure: 0.9, anemone: 0.55, barn: 0.9, cow: 0.75, windmill: 1.25, corn: 1.1, pirateship: 1.05, barrel: 0.8, parrot: 1.9, cannon: 0.4, cattail: 1.15, duck: 0.8, canoe: 0.4, coveredbridge: 0.65, tent: 1.1, balloons: 1.8, cottoncandy: 1.55, ghost: 1.4, jackolantern: 0.95, spookytree: 1.1, hauntedhouse: 1.35, gear: 1.05, robot: 1.3, crate: 0.7, smokestack: 2.7, glowshroom: 0.85, stalagmite: 1.1, minecart: 0.7, icepine: 1.45, icecrystal: 1.05, igloo: 0.55, penguin: 0.95, snowfort: 0.95 };
for (const k in SPRITES) SPRITES[k].top = (SPRITE_TOP[k] ?? 3) + 0.05;
export const COIN_TOP = 0.55, RING_TOP = 0.7, PEARL_TOP = 0.8, BOX_TOP = 0.78, CAR_TOP = 1.28;

/* small things come from little pictures drawn once (v1.10): a tree 10 px wide costs one drawImage instead of 30
   canvas calls. Pictures are made at 16, 32, 48, 64 or 96 px and shrunk to fit. Things that move or blink (flames, ghosts,
   lights) only use a picture when they are tiny, where the motion can't be seen. Outside a browser (the tests and
   simulators) there is no canvas to draw into, so everything is drawn the normal way. */
const ANIMATED = new Set(["windmill", "gear", "parrot", "duck", "balloons", "flower", "lavaflame", "planet", "ufo", "volcanorock", "trafficlight", "dish", "kelp", "treasure", "jelly", "anemone", "corn", "cattail", "ghost", "jackolantern", "spookytree", "hauntedhouse", "robot", "smokestack", "glowshroom", "icecrystal"]);
// VARIED things take colors from their own number (seed): their picture is made per seed % 30, which keeps every
// pattern the drawers use (% 2, % 3, % 5, (>> 1) % 3), and only up to 48 px so 30 variants stay small.
// SWAY_OK things sway a few percent of their width: a still picture up to 48 px (at most a 2 px sway) is fine.
export const SWAY_OK = new Set(["tree", "autumnTree", "cow", "snowfort", "tent"]);
const VARIED = new Set(["shop", "building", "trafficlight", "coral", "treasure", "balloons", "jackolantern", "spookytree", "hauntedhouse", "robot", "smokestack", "glowshroom", "icecrystal"]);
const pics = new Map();
let picMaker = typeof document !== "undefined" && document.createElement ? (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h }) : null;
export const setPicMaker = f => { picMaker = f; pics.clear(); };   // for scripts/perf.mjs
export const SPRITE_PIC_MAX = 96, CAR_PIC_MAX = 48;
/* the seed a thing's picture is drawn with, and the largest width it uses a picture at (for scripts/test-draw.mjs) */
export const picVariant = (type, seed) => VARIED.has(type) ? Math.abs(seed | 0) % 30 : 0;
export const picMaxFor = type => ANIMATED.has(type) ? 16 : VARIED.has(type) || SWAY_OK.has(type) ? 48 : SPRITE_PIC_MAX;
const bucket = w => w <= 16 ? 16 : w <= 32 ? 32 : w <= 48 ? 48 : w <= 64 ? 64 : 96;
function picture(key, B, top, side, draw, bot = 0.6) {
  let p = pics.get(key);
  if (p === undefined) {
    p = null;
    if (picMaker) try {
      const pad = 2, cw = Math.ceil(B * side * 2 + pad * 2), ch = Math.ceil(B * (top + bot) + pad * 2), c = picMaker(cw, ch), g = c.getContext("2d");
      if (g) { draw(g, cw / 2, Math.ceil(B * top) + pad); p = { c, ox: cw / 2 / B, oy: (Math.ceil(B * top) + pad) / B, w: cw / B, h: ch / B }; }
    } catch { p = null; }
    if (pics.size > 1500) pics.clear();
    pics.set(key, p);
  }
  return p;
}
/* a roadside thing, from a picture when it is small enough (returns false when it was not drawn that way) */
export function drawSpritePic(ctx, type, x, yb, w, seed, shadow) {
  if (w > picMaxFor(type) || !picMaker) return false;
  const B = bucket(w), v = picVariant(type, seed), p = picture(type + B + "." + v + (shadow ? "s" : ""), B, SPRITES[type].top, 0.9, (g, x0, y0) => {
    if (shadow) { g.fillStyle = "rgba(0,0,0,0.16)"; g.beginPath(); g.ellipse(x0, y0, B * 0.42, B * 0.07, 0, 0, 7); g.fill(); }
    drawSprite(g, type, x0, y0, B, 0, v);
  });
  if (!p) return false;
  ctx.drawImage(p.c, x - p.ox * w, yb - p.oy * w, p.w * w, p.h * w);
  return true;
}
/* a small rival car, from a picture (steering in three steps; rainbow paint always draws live) */
const carKeys = new WeakMap(); let carN = 0;
export function drawCarPic(ctx, x, yb, w, def, steer, flat) {
  if (w > CAR_PIC_MAX || w < 4 || def.rainbow || !picMaker) return false;
  let id = carKeys.get(def); if (!id) carKeys.set(def, id = "car" + ++carN);
  const st = steer < -0.33 ? -1 : steer > 0.33 ? 1 : 0, B = w <= 16 ? 16 : w <= 28 ? 28 : 48;
  if (def.load != null) id += "L" + def.load;   // 🚚 one picture for each load
  const p = picture(id + B + "." + st + (flat ? "f" : ""), B, CAR_TOP, 0.8, (g, x0, y0) => drawCar(g, x0, y0, B, def, { road: true, t: 0, steer: st, lean: st * 0.5, flat }), 0.75);
  if (!p) return false;
  ctx.drawImage(p.c, x - p.ox * w, yb - p.oy * w, p.w * w, p.h * w);
  return true;
}

export function drawSprite(ctx, type, x, yb, w, t, seed = 0) {
  // seed: this object's own number, so its colors and wobble never change as the screen moves (no flicker)
  const ph = seed * 2.39996;
  if (w < 2) return;
  const h = w;
  switch (type) {
    case "tree":
    case "autumnTree": {
      const sway = Math.sin(t * 1.6 + ph) * w * 0.035, fall = type === "autumnTree";
      ctx.fillStyle = "#7a4a22"; ctx.fillRect(x - w * 0.08, yb - h * 0.55, w * 0.16, h * 0.55);
      ctx.fillStyle = fall ? "#d9481f" : "#2f9a3d"; ell(ctx, x + sway, yb - h * 0.85, w * 0.45, h * 0.38);
      ctx.fillStyle = fall ? "#ff9d1c" : "#3fb84e"; ell(ctx, x - w * 0.12 + sway * 1.3, yb - h * 0.95, w * 0.28, h * 0.24);
      ctx.fillStyle = fall ? "#ffd23f" : "#ff4d4d"; ell(ctx, x + w * 0.18 + sway, yb - h * 0.8, w * 0.05, w * 0.05); ell(ctx, x - w * 0.2 + sway, yb - h * 0.7, w * 0.05, w * 0.05);
      break;
    }
    case "umbrella": {
      ctx.fillStyle = "#eee"; ctx.fillRect(x - w * 0.03, yb - h * 0.9, w * 0.06, h * 0.9);
      const cols = ["#ff3d3d", "#ffffff"];
      for (let i = 0; i < 6; i++) { ctx.fillStyle = cols[i % 2]; ctx.beginPath(); ctx.moveTo(x, yb - h * 1.1); ctx.arc(x, yb - h * 0.85, w * 0.55, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); ctx.closePath(); ctx.fill(); }
      break;
    }
    case "sandcastle":
      ctx.fillStyle = "#e8c66a"; ctx.fillRect(x - w * 0.45, yb - h * 0.35, w * 0.9, h * 0.35);
      for (const dx of [-0.38, 0, 0.38]) { ctx.fillRect(x + dx * w - w * 0.11, yb - h * (dx ? 0.6 : 0.75), w * 0.22, h * (dx ? 0.6 : 0.75)); }
      ctx.fillStyle = "#c9a54d"; ctx.fillRect(x - w * 0.08, yb - h * 0.2, w * 0.16, h * 0.2);
      ctx.fillStyle = "#ff3fa4"; poly(ctx, [x, yb - h * 0.75, x, yb - h * 0.95, x + w * 0.18, yb - h * 0.87]);
      break;
    case "surfboard":
      ctx.fillStyle = "#2fa8ff"; rr(ctx, x - w * 0.16, yb - h * 1.3, w * 0.32, h * 1.3, w * 0.16);
      ctx.fillStyle = "#ffd400"; ctx.fillRect(x - w * 0.16, yb - h * 0.8, w * 0.32, h * 0.08);
      break;
    case "pumpkin":
      ctx.fillStyle = "#ff7a00"; ell(ctx, x - w * 0.18, yb - h * 0.32, w * 0.24, h * 0.3); ell(ctx, x + w * 0.18, yb - h * 0.32, w * 0.24, h * 0.3);
      ctx.fillStyle = "#ff9a1f"; ell(ctx, x, yb - h * 0.33, w * 0.26, h * 0.32);
      ctx.fillStyle = "#3a7a2a"; ctx.fillRect(x - w * 0.04, yb - h * 0.75, w * 0.08, h * 0.14);
      break;
    case "hay":
      ctx.fillStyle = "#e8c34a"; rr(ctx, x - w * 0.5, yb - h * 0.55, w, h * 0.55, w * 0.12);
      ctx.strokeStyle = "#c79d2a"; ctx.lineWidth = Math.max(1, w * 0.03);
      for (const k of [0.2, 0.4]) { ctx.beginPath(); ctx.moveTo(x - w * 0.45, yb - h * k); ctx.lineTo(x + w * 0.45, yb - h * k); ctx.stroke(); }
      break;
    case "mushroom":
      ctx.fillStyle = "#fff4e0"; rr(ctx, x - w * 0.12, yb - h * 0.5, w * 0.24, h * 0.5, w * 0.06);
      ctx.fillStyle = "#e8262b"; ctx.beginPath(); ctx.ellipse(x, yb - h * 0.5, w * 0.45, h * 0.32, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#fff"; ell(ctx, x - w * 0.18, yb - h * 0.62, w * 0.07, w * 0.06); ell(ctx, x + w * 0.12, yb - h * 0.7, w * 0.08, w * 0.07); ell(ctx, x + w * 0.28, yb - h * 0.56, w * 0.05, w * 0.05);
      break;
    case "bush":
      ctx.fillStyle = "#2f9a3d"; ell(ctx, x, yb - h * 0.2, w * 0.5, h * 0.22);
      ctx.fillStyle = "#43c053"; ell(ctx, x - w * 0.15, yb - h * 0.28, w * 0.25, h * 0.16);
      break;
    case "flower":
      ctx.fillStyle = "#2e8b3a"; ctx.fillRect(x - w * 0.04, yb - h * 0.7, w * 0.08, h * 0.7);
      ctx.fillStyle = "#ff6fb5"; for (let i = 0; i < 5; i++) { const a = i * 1.256 + t; ell(ctx, x + Math.cos(a) * w * 0.2, yb - h * 0.8 + Math.sin(a) * w * 0.2, w * 0.15, w * 0.15); }
      ctx.fillStyle = "#ffd400"; ell(ctx, x, yb - h * 0.8, w * 0.13, w * 0.13);
      break;
    case "cactus":
      ctx.fillStyle = "#2c9e4b";
      rr(ctx, x - w * 0.12, yb - h * 1.2, w * 0.24, h * 1.2, w * 0.12);
      rr(ctx, x - w * 0.45, yb - h * 0.85, w * 0.16, h * 0.45, w * 0.08); ctx.fillRect(x - w * 0.45, yb - h * 0.5, w * 0.35, w * 0.14);
      rr(ctx, x + w * 0.29, yb - h * 1.0, w * 0.16, h * 0.5, w * 0.08); ctx.fillRect(x + w * 0.1, yb - h * 0.62, w * 0.35, w * 0.14);
      ctx.fillStyle = "#ff6fb5"; ell(ctx, x, yb - h * 1.2, w * 0.08, w * 0.06);
      break;
    case "rock":
      ctx.fillStyle = "#8d8178"; poly(ctx, [x - w * 0.5, yb, x - w * 0.35, yb - h * 0.45, x, yb - h * 0.6, x + w * 0.4, yb - h * 0.4, x + w * 0.5, yb]);
      ctx.fillStyle = "#a99c92"; poly(ctx, [x - w * 0.35, yb - h * 0.45, x, yb - h * 0.6, x + w * 0.05, yb - h * 0.3]);
      break;
    case "palm":
      ctx.strokeStyle = "#9b6a3a"; ctx.lineWidth = w * 0.08; ctx.beginPath(); ctx.moveTo(x, yb); ctx.quadraticCurveTo(x + w * 0.15, yb - h * 0.6, x + w * 0.05, yb - h * 1.1); ctx.stroke();
      ctx.fillStyle = "#2fa84a"; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.7 + Math.sin(t * 1.4 + ph) * 0.08; ctx.save(); ctx.translate(x + w * 0.05, yb - h * 1.1); ctx.rotate(a); ell(ctx, w * 0.3, 0, w * 0.32, w * 0.08); ctx.restore(); }
      break;
    case "pine":
      ctx.fillStyle = "#6b4423"; ctx.fillRect(x - w * 0.07, yb - h * 0.3, w * 0.14, h * 0.3);
      for (let i = 0; i < 3; i++) {
        const yy = yb - h * 0.25 - i * h * 0.35, ww = w * (0.5 - i * 0.12);
        ctx.fillStyle = "#1f7a45"; poly(ctx, [x - ww, yy, x, yy - h * 0.5, x + ww, yy]);
        ctx.fillStyle = "#ffffff"; poly(ctx, [x - ww * 0.35, yy - h * 0.33, x, yy - h * 0.5, x + ww * 0.35, yy - h * 0.33]);
      }
      break;
    case "snowman":
      ctx.fillStyle = "#ffffff"; ell(ctx, x, yb - h * 0.3, w * 0.35, w * 0.3); ell(ctx, x, yb - h * 0.75, w * 0.25, w * 0.22); ell(ctx, x, yb - h * 1.08, w * 0.18, w * 0.17);
      ctx.fillStyle = "#222"; ell(ctx, x - w * 0.06, yb - h * 1.12, w * 0.025, w * 0.025); ell(ctx, x + w * 0.06, yb - h * 1.12, w * 0.025, w * 0.025);
      ctx.fillRect(x - w * 0.16, yb - h * 1.25, w * 0.32, w * 0.04); ctx.fillRect(x - w * 0.1, yb - h * 1.45, w * 0.2, w * 0.2);
      ctx.fillStyle = "#ff7a00"; poly(ctx, [x, yb - h * 1.08, x + w * 0.18, yb - h * 1.05, x, yb - h * 1.03]);
      ctx.fillStyle = "#e8262b"; ctx.fillRect(x - w * 0.18, yb - h * 0.95, w * 0.36, w * 0.06);
      break;
    case "lollipop": {
      ctx.fillStyle = "#f4f4f4"; ctx.fillRect(x - w * 0.04, yb - h * 0.9, w * 0.08, h * 0.9);
      const cols = ["#ff3fa4", "#ffd400", "#3cf2ff", "#7a2cff"];
      for (let i = 4; i > 0; i--) { ctx.fillStyle = cols[i % 4]; ell(ctx, x, yb - h * 1.15, w * 0.1 * i, w * 0.1 * i); }
      break;
    }
    case "candycane":
      ctx.lineCap = "round"; ctx.lineWidth = w * 0.16;
      for (const [col, dash] of [["#ffffff", []], ["#e8262b", [w * 0.12, w * 0.12]]]) {
        ctx.strokeStyle = col; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x + w * 0.2, yb); ctx.lineTo(x + w * 0.2, yb - h * 0.9); ctx.arc(x, yb - h * 0.9, w * 0.2, 0, Math.PI, true); ctx.stroke();
      }
      ctx.setLineDash([]); ctx.lineCap = "butt";
      break;
    case "cupcake":
      ctx.fillStyle = "#ff8ad8"; poly(ctx, [x - w * 0.35, yb - h * 0.45, x + w * 0.35, yb - h * 0.45, x + w * 0.25, yb, x - w * 0.25, yb]);
      ctx.fillStyle = "#fff4fb"; ell(ctx, x, yb - h * 0.55, w * 0.42, h * 0.2); ell(ctx, x, yb - h * 0.72, w * 0.3, h * 0.16);
      ctx.fillStyle = "#e8262b"; ell(ctx, x, yb - h * 0.9, w * 0.09, w * 0.09);
      break;
    case "volcanorock":
      ctx.fillStyle = "#2a1a17"; poly(ctx, [x - w * 0.5, yb, x - w * 0.3, yb - h * 0.6, x + w * 0.1, yb - h * 0.75, x + w * 0.5, yb - h * 0.3, x + w * 0.45, yb]);
      ctx.strokeStyle = `rgba(255,${120 + 60 * Math.sin(t * 4) | 0},0,0.9)`; ctx.lineWidth = Math.max(1, w * 0.03);
      ctx.beginPath(); ctx.moveTo(x - w * 0.2, yb); ctx.lineTo(x - w * 0.1, yb - h * 0.35); ctx.lineTo(x + w * 0.1, yb - h * 0.5); ctx.moveTo(x - w * 0.1, yb - h * 0.35); ctx.lineTo(x + w * 0.25, yb - h * 0.2); ctx.stroke();
      break;
    case "lavaflame": {
      const f = 1 + 0.15 * Math.sin(t * 9 + ph);   // its own phase, not its screen x (v1.11: no shimmer)
      ctx.fillStyle = "#ff3d00"; poly(ctx, [x - w * 0.4, yb, x, yb - h * 1.2 * f, x + w * 0.4, yb]);
      ctx.fillStyle = "#ffb000"; poly(ctx, [x - w * 0.25, yb, x, yb - h * 0.8 * f, x + w * 0.25, yb]);
      ctx.fillStyle = "#fff176"; poly(ctx, [x - w * 0.12, yb, x, yb - h * 0.4 * f, x + w * 0.12, yb]);
      break;
    }
    case "planet": {
      const yy = yb - h * 1.0 + Math.sin(t * 1.5 + ph) * h * 0.08;
      ctx.fillStyle = "#ff8a3c"; ell(ctx, x, yy, w * 0.32, w * 0.32);
      ctx.fillStyle = "#ffb27a"; ell(ctx, x - w * 0.08, yy - w * 0.1, w * 0.1, w * 0.06);
      ctx.strokeStyle = "#ffe8a8"; ctx.lineWidth = Math.max(1, w * 0.04); ctx.beginPath(); ctx.ellipse(x, yy, w * 0.5, w * 0.12, -0.3, 0, Math.PI * 2); ctx.stroke();
      break;
    }
    case "crystal":
      ctx.fillStyle = "#3cf2ff"; poly(ctx, [x - w * 0.15, yb, x - w * 0.2, yb - h * 0.7, x, yb - h * 1.1, x + w * 0.15, yb - h * 0.7, x + w * 0.12, yb]);
      ctx.fillStyle = "#c7fbff"; poly(ctx, [x - w * 0.05, yb, x - w * 0.08, yb - h * 0.7, x, yb - h * 1.1, x + w * 0.02, yb - h * 0.6]);
      ctx.fillStyle = "#ff3fe5"; poly(ctx, [x + w * 0.15, yb, x + w * 0.25, yb - h * 0.5, x + w * 0.4, yb - h * 0.6, x + w * 0.38, yb]);
      break;
    case "ufo": {
      const yy = yb - h * 1.1 + Math.sin(t * 2 + ph) * h * 0.1;
      ctx.fillStyle = "rgba(120,255,140,0.25)"; poly(ctx, [x - w * 0.2, yy, x + w * 0.2, yy, x + w * 0.45, yb, x - w * 0.45, yb]);
      ctx.fillStyle = "#9fd8ff"; ell(ctx, x, yy - w * 0.08, w * 0.2, w * 0.15);
      ctx.fillStyle = "#b5bcc8"; ell(ctx, x, yy, w * 0.5, w * 0.12);
      ctx.fillStyle = (t * 4 | 0) % 2 ? "#ffd400" : "#ff3fa4"; for (let i = -2; i <= 2; i++) ell(ctx, x + i * w * 0.17, yy + w * 0.02, w * 0.035, w * 0.035);
      break;
    }
    case "moonrock": {
      const g = ctx.createRadialGradient(x - w * 0.15, yb - h * 0.45, w * 0.05, x, yb - h * 0.3, w * 0.6);
      g.addColorStop(0, "#c9ced8"); g.addColorStop(1, "#5d6372");
      ctx.fillStyle = g; poly(ctx, [x - w * 0.5, yb, x - w * 0.38, yb - h * 0.42, x - w * 0.05, yb - h * 0.62, x + w * 0.35, yb - h * 0.45, x + w * 0.5, yb]);
      ctx.fillStyle = "rgba(0,0,0,0.18)"; ell(ctx, x + w * 0.12, yb - h * 0.3, w * 0.08, w * 0.05); ell(ctx, x - w * 0.18, yb - h * 0.18, w * 0.06, w * 0.04);
      break;
    }
    case "crater":
      ctx.fillStyle = "#6f7584"; ell(ctx, x, yb - h * 0.04, w * 0.5, h * 0.12);
      ctx.fillStyle = "#5a606e"; ell(ctx, x, yb - h * 0.03, w * 0.4, h * 0.08);
      ctx.fillStyle = "rgba(255,255,255,0.25)"; ell(ctx, x - w * 0.12, yb - h * 0.1, w * 0.25, h * 0.03);
      break;
    case "dish": {
      ctx.fillStyle = "#59606b"; ctx.fillRect(x - w * 0.04, yb - h * 0.75, w * 0.08, h * 0.75);
      const g = ctx.createLinearGradient(x - w * 0.4, 0, x + w * 0.4, 0); g.addColorStop(0, "#f4f6fa"); g.addColorStop(1, "#9aa4b1");
      ctx.save(); ctx.translate(x, yb - h * 0.85); ctx.rotate(-0.5 + Math.sin(t * 0.6 + ph) * 0.15);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.42, w * 0.18, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = "#59606b"; ctx.fillRect(-w * 0.015, -w * 0.25, w * 0.03, w * 0.25);
      ctx.fillStyle = (t * 2 | 0) % 2 ? "#ff3d3d" : "#ff9d9d"; ell(ctx, 0, -w * 0.27, w * 0.035, w * 0.035);
      ctx.restore();
      break;
    }
    case "dome": {
      ctx.fillStyle = "#4a5060"; ctx.fillRect(x - w * 0.5, yb - h * 0.12, w, h * 0.12);
      const g = ctx.createRadialGradient(x - w * 0.15, yb - h * 0.45, w * 0.05, x, yb - h * 0.2, w * 0.55);
      g.addColorStop(0, "rgba(220,250,255,0.95)"); g.addColorStop(1, "rgba(80,170,210,0.75)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, yb - h * 0.12, w * 0.46, h * 0.42, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "rgba(255,240,150,0.9)"; for (const k of [-0.25, 0, 0.25]) rr(ctx, x + k * w - w * 0.05, yb - h * 0.3, w * 0.1, h * 0.12, w * 0.02);
      ctx.fillStyle = "rgba(255,240,150,0.25)"; ell(ctx, x, yb - h * 0.22, w * 0.42, h * 0.16);
      break;
    }
    case "kelp": {
      // three tall strands that sway in the water, each with little leaves
      for (let k = -1; k <= 1; k++) {
        const bx = x + k * w * 0.18, tall = h * (1.5 + 0.3 * ((k + 2) % 2));
        ctx.strokeStyle = k ? "#2f9a5a" : "#3fb86a"; ctx.lineWidth = Math.max(1, w * 0.07); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(bx, yb);
        for (let j = 1; j <= 6; j++) ctx.lineTo(bx + Math.sin(t * 1.3 + j * 0.8 + k + ph) * w * 0.07 * j / 3, yb - tall * j / 6);
        ctx.stroke();
        ctx.fillStyle = "#4fd07a";
        for (let j = 1; j < 6; j += 2) { const lx = bx + Math.sin(t * 1.3 + j * 0.8 + k + ph) * w * 0.07 * j / 3, ly = yb - tall * j / 6; ctx.beginPath(); ctx.ellipse(lx + w * 0.06 * (j % 4 ? 1 : -1), ly, w * 0.07, w * 0.03, (j % 4 ? -0.5 : 0.5), 0, 7); ctx.fill(); }
      }
      ctx.lineCap = "butt";
      break;
    }
    case "coral": {
      // branching coral: a fan of rounded arms
      const col = ["#ff7a59", "#ff5fa2", "#ffb347"][Math.abs(seed) % 3];
      ctx.strokeStyle = col; ctx.lineCap = "round"; ctx.lineWidth = Math.max(1, w * 0.09);
      const arm = (ax, ay, a, len, d) => {
        const ex = ax + Math.sin(a) * len, ey = ay - Math.cos(a) * len;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke();
        if (d > 0) { arm(ex, ey, a - 0.45, len * 0.72, d - 1); arm(ex, ey, a + 0.45, len * 0.72, d - 1); }
        else { ctx.fillStyle = shade(col, 0.3); ell(ctx, ex, ey, w * 0.05, w * 0.05); }
      };
      arm(x, yb, 0, h * 0.35, 2);
      ctx.lineCap = "butt";
      break;
    }
    case "shellrock": {
      const g = ctx.createRadialGradient(x - w * 0.15, yb - h * 0.4, w * 0.05, x, yb - h * 0.25, w * 0.6);
      g.addColorStop(0, "#9fb4bf"); g.addColorStop(1, "#4b6270");
      ctx.fillStyle = g; poly(ctx, [x - w * 0.5, yb, x - w * 0.36, yb - h * 0.38, x - w * 0.02, yb - h * 0.5, x + w * 0.38, yb - h * 0.36, x + w * 0.5, yb]);
      ctx.fillStyle = "#ffd6c4"; ctx.beginPath(); ctx.moveTo(x + w * 0.1, yb - h * 0.3); ctx.arc(x + w * 0.1, yb - h * 0.3, w * 0.12, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = "#e8a58a"; ctx.lineWidth = Math.max(1, w * 0.012);
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + w * 0.1, yb - h * 0.3); ctx.lineTo(x + w * 0.1 + Math.sin(k * 0.55) * w * 0.12, yb - h * 0.3 - Math.cos(k * 0.55) * w * 0.12); ctx.stroke(); }
      ctx.fillStyle = "#ffb347"; star(ctx, x - w * 0.2, yb - h * 0.12, w * 0.09);
      break;
    }
    case "jelly": {
      // a jellyfish bobbing above the sand, glowing a little
      const by = yb - h * (1.3 + 0.15 * Math.sin(t * 1.5 + ph));
      ctx.fillStyle = "rgba(255,150,230,0.25)"; ell(ctx, x, by, w * 0.42, w * 0.32);
      ctx.fillStyle = "rgba(255,170,235,0.85)"; ctx.beginPath(); ctx.ellipse(x, by, w * 0.3, w * 0.22, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = "rgba(255,190,240,0.8)"; ctx.lineWidth = Math.max(1, w * 0.03);
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * w * 0.11, by); for (let j = 1; j <= 4; j++) ctx.lineTo(x + k * w * 0.11 + Math.sin(t * 3 + j + k) * w * 0.04, by + j * w * 0.1); ctx.stroke(); }
      ctx.fillStyle = "#fff"; ell(ctx, x - w * 0.1, by - w * 0.1, w * 0.05, w * 0.03);
      break;
    }
    case "treasure": {
      ctx.fillStyle = "rgba(255,212,0,0.25)"; ell(ctx, x, yb - h * 0.3, w * 0.6, h * 0.35);
      ctx.fillStyle = "#8a5a2b"; rr(ctx, x - w * 0.4, yb - h * 0.42, w * 0.8, h * 0.42, w * 0.04);
      ctx.fillStyle = "#a8743c"; ctx.beginPath(); ctx.ellipse(x, yb - h * 0.42, w * 0.4, h * 0.2, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#ffd400"; ctx.fillRect(x - w * 0.4, yb - h * 0.45, w * 0.8, h * 0.06); ctx.fillRect(x - w * 0.06, yb - h * 0.5, w * 0.12, h * 0.2);
      for (let k = -1; k <= 1; k++) ell(ctx, x + k * w * 0.18, yb - h * 0.6 - Math.abs(k) * h * 0.04, w * 0.08, w * 0.08);
      if (Math.sin(t * 4 + ph) > 0.7) { ctx.fillStyle = "#fff"; star(ctx, x + w * 0.2, yb - h * 0.7, w * 0.07); }
      break;
    }
    case "anemone": {
      ctx.fillStyle = "#9b4dff"; ell(ctx, x, yb - h * 0.08, w * 0.3, h * 0.1);
      ctx.strokeStyle = "#ff8ad8"; ctx.lineCap = "round"; ctx.lineWidth = Math.max(1, w * 0.05);
      for (let k = -4; k <= 4; k++) { const a = k * 0.28 + Math.sin(t * 2 + k) * 0.12; ctx.beginPath(); ctx.moveTo(x + k * w * 0.05, yb - h * 0.12); ctx.lineTo(x + k * w * 0.05 + Math.sin(a) * h * 0.4, yb - h * 0.12 - Math.cos(a) * h * 0.4); ctx.stroke(); }
      ctx.lineCap = "butt";
      break;
    }
    case "icepine": {
      // a frosty pine: blue-green layers heavy with snow, and icicles hanging off each layer
      ctx.fillStyle = "#6b4423"; ctx.fillRect(x - w * 0.07, yb - h * 0.3, w * 0.14, h * 0.3);
      for (let i = 0; i < 3; i++) {
        const yy = yb - h * 0.25 - i * h * 0.35, ww = w * (0.52 - i * 0.12);
        ctx.fillStyle = "#2d6f7a"; poly(ctx, [x - ww, yy, x, yy - h * 0.5, x + ww, yy]);
        ctx.fillStyle = "#ffffff"; poly(ctx, [x - ww * 0.55, yy - h * 0.22, x, yy - h * 0.5, x + ww * 0.55, yy - h * 0.22]);
        ctx.fillStyle = "#f4faff"; ctx.fillRect(x - ww, yy - h * 0.03, ww * 2, h * 0.035);
        ctx.fillStyle = "#bfefff"; for (let k = 0; k < 4; k++) { const ix = x - ww * 0.8 + k * ww * 0.53; poly(ctx, [ix - w * 0.02, yy, ix + w * 0.02, yy, ix, yy + h * 0.07]); }
      }
      break;
    }
    case "icecrystal": {
      // a cluster of see-through ice crystals that twinkle
      const sp = [[-0.25, 0.75, -0.18], [0.22, 0.6, 0.2], [0, 1.05, 0]];
      for (const [dx, hh, lean] of sp) {
        const bx = x + dx * w, bw = w * 0.14, top = yb - h * hh;
        ctx.fillStyle = "rgba(150,220,255,0.75)"; poly(ctx, [bx - bw, yb, bx - bw * 0.8 + lean * w * 0.3, top + h * 0.12, bx + lean * w * 0.3, top, bx + bw * 0.8 + lean * w * 0.3, top + h * 0.12, bx + bw, yb]);
        ctx.fillStyle = "rgba(255,255,255,0.65)"; poly(ctx, [bx - bw * 0.5, yb, bx - bw * 0.4 + lean * w * 0.3, top + h * 0.14, bx + lean * w * 0.3, top + h * 0.02, bx - bw * 0.1, yb]);
      }
      if (w > 10 && Math.sin(t * 3 + ph) > 0.4) { ctx.fillStyle = "#ffffff"; star(ctx, x + w * 0.05, yb - h * 0.95, w * 0.09); }
      break;
    }
    case "igloo": {
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(x, yb, w * 0.5, h * 0.5, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = "#bcd7ea"; ctx.lineWidth = Math.max(1, w * 0.012);
      for (let r = 1; r < 4; r++) { const yy = yb - h * 0.13 * r, half = w * 0.5 * Math.sqrt(1 - Math.pow(0.26 * r, 2)); ctx.beginPath(); ctx.moveTo(x - half, yy); ctx.lineTo(x + half, yy); ctx.stroke(); }
      for (let r = 0; r < 4; r++) for (let k = -2; k <= 2; k++) { const yy = yb - h * 0.13 * r, bx = x + (k + (r % 2) * 0.5) * w * 0.18; if (Math.abs(bx - x) < w * 0.45 * Math.sqrt(1 - Math.pow(0.26 * r, 2))) { ctx.beginPath(); ctx.moveTo(bx, yy); ctx.lineTo(bx, yy - h * 0.13); ctx.stroke(); } }
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(x + w * 0.18, yb, w * 0.17, h * 0.2, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#2a3550"; ctx.beginPath(); ctx.ellipse(x + w * 0.18, yb, w * 0.1, h * 0.14, 0, Math.PI, 0); ctx.fill();
      break;
    }
    case "penguin": {
      // a waddling penguin
      const wob = Math.sin(t * 6 + ph) * 0.12;
      ctx.save(); ctx.translate(x, yb); ctx.rotate(wob);
      ctx.fillStyle = "#ff9d00"; ell(ctx, -w * 0.14, -h * 0.02, w * 0.12, h * 0.04); ell(ctx, w * 0.14, -h * 0.02, w * 0.12, h * 0.04);
      ctx.fillStyle = "#1c2233"; ell(ctx, 0, -h * 0.45, w * 0.32, h * 0.44);
      ctx.fillStyle = "#ffffff"; ell(ctx, 0, -h * 0.38, w * 0.22, h * 0.33);
      ctx.fillStyle = "#1c2233"; ell(ctx, -w * 0.3, -h * 0.45, w * 0.08, h * 0.22); ell(ctx, w * 0.3, -h * 0.45, w * 0.08, h * 0.22);
      ctx.fillStyle = "#ffffff"; ell(ctx, -w * 0.1, -h * 0.75, w * 0.06, h * 0.06); ell(ctx, w * 0.1, -h * 0.75, w * 0.06, h * 0.06);
      ctx.fillStyle = "#111"; ell(ctx, -w * 0.09, -h * 0.75, w * 0.03, h * 0.035); ell(ctx, w * 0.09, -h * 0.75, w * 0.03, h * 0.035);
      ctx.fillStyle = "#ff9d00"; poly(ctx, [-w * 0.07, -h * 0.66, w * 0.07, -h * 0.66, 0, -h * 0.56]);
      ctx.restore();
      break;
    }
    case "snowfort": {
      // a snow fort wall with blocky tops and a little flag
      ctx.fillStyle = "#e6f2fc"; ctx.fillRect(x - w * 0.5, yb - h * 0.4, w, h * 0.4);
      for (let k = 0; k < 5; k++) ctx.fillRect(x - w * 0.5 + k * w * 0.22, yb - h * 0.52, w * 0.12, h * 0.13);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x - w * 0.5, yb - h * 0.4, w, h * 0.05);
      ctx.fillStyle = "#bcd7ea"; for (let k = 0; k < 3; k++) ctx.fillRect(x - w * 0.42 + k * w * 0.33, yb - h * 0.25, w * 0.18, h * 0.015);
      ctx.fillStyle = "#555"; ctx.fillRect(x + w * 0.3, yb - h * 0.95, w * 0.02, h * 0.45);
      ctx.fillStyle = "#e8262b"; poly(ctx, [x + w * 0.32, yb - h * 0.95, x + w * 0.32 + w * 0.16 * (1 + 0.1 * Math.sin(t * 5)), yb - h * 0.88, x + w * 0.32, yb - h * 0.81]);
      ctx.fillStyle = "#ffffff"; ell(ctx, x - w * 0.15, yb - h * 0.05, w * 0.12, h * 0.1); ell(ctx, x - w * 0.02, yb - h * 0.04, w * 0.09, h * 0.08);
      break;
    }
    case "barn": {
      // a red barn with a white X door and a hay loft
      ctx.fillStyle = "#c0392b"; ctx.fillRect(x - w * 0.42, yb - h * 0.55, w * 0.84, h * 0.55);
      ctx.fillStyle = "#8a1f16"; poly(ctx, [x - w * 0.5, yb - h * 0.55, x, yb - h * 0.9, x + w * 0.5, yb - h * 0.55]);
      ctx.fillStyle = "#fff"; ctx.fillRect(x - w * 0.16, yb - h * 0.36, w * 0.32, h * 0.36);
      ctx.strokeStyle = "#c0392b"; ctx.lineWidth = Math.max(1, w * 0.025); ctx.beginPath(); ctx.moveTo(x - w * 0.16, yb - h * 0.36); ctx.lineTo(x + w * 0.16, yb); ctx.moveTo(x + w * 0.16, yb - h * 0.36); ctx.lineTo(x - w * 0.16, yb); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.fillRect(x - w * 0.08, yb - h * 0.7, w * 0.16, h * 0.1);
      break;
    }
    case "cow": {
      const bob = Math.sin(t * 2 + ph) * h * 0.02;
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x - w * 0.4, yb - h * 0.58 + bob, w * 0.7, h * 0.32);
      ctx.fillStyle = "#222"; ell(ctx, x - w * 0.15, yb - h * 0.48 + bob, w * 0.12, h * 0.08); ell(ctx, x + w * 0.12, yb - h * 0.42 + bob, w * 0.08, h * 0.06);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x + w * 0.24, yb - h * 0.7 + bob, w * 0.22, h * 0.22);
      ctx.fillStyle = "#ffb3c1"; ctx.fillRect(x + w * 0.3, yb - h * 0.54 + bob, w * 0.16, h * 0.07);
      ctx.fillStyle = "#222"; for (const lx of [-0.34, -0.18, 0.08, 0.2]) ctx.fillRect(x + w * lx, yb - h * 0.26, w * 0.07, h * 0.26);
      ell(ctx, x + w * 0.31, yb - h * 0.64 + bob, w * 0.02, w * 0.02);
      break;
    }
    case "windmill": {
      ctx.fillStyle = "#e9e0c8"; poly(ctx, [x - w * 0.16, yb, x - w * 0.08, yb - h * 0.8, x + w * 0.08, yb - h * 0.8, x + w * 0.16, yb]);
      ctx.fillStyle = "#8a5a2b"; poly(ctx, [x - w * 0.11, yb - h * 0.8, x, yb - h * 0.95, x + w * 0.11, yb - h * 0.8]);
      ctx.save(); ctx.translate(x, yb - h * 0.82); ctx.rotate(t * 1.5 + ph);
      ctx.fillStyle = "#ffffff"; for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.fillRect(-w * 0.04, 0, w * 0.08, h * 0.42); }
      ctx.restore(); ctx.fillStyle = "#555"; ell(ctx, x, yb - h * 0.82, w * 0.03, w * 0.03);
      break;
    }
    case "corn":
      for (let k = -1; k <= 1; k++) {
        const cx2 = x + k * w * 0.3, sway = Math.sin(t * 2 + ph + k) * w * 0.04;
        ctx.fillStyle = "#3f9a3a"; poly(ctx, [cx2 - w * 0.05, yb, cx2 + sway, yb - h * 1.1, cx2 + w * 0.05, yb]);
        ctx.fillStyle = "#ffd400"; ell(ctx, cx2 + sway * 0.6, yb - h * 0.62, w * 0.05, h * 0.12);
      }
      break;
    case "pirateship": {
      const rock = Math.sin(t * 1.2 + ph) * 0.05;
      ctx.save(); ctx.translate(x, yb); ctx.rotate(rock);
      ctx.fillStyle = "#7a4a22"; poly(ctx, [-w * 0.48, -h * 0.28, w * 0.48, -h * 0.28, w * 0.36, 0, -w * 0.36, 0]);
      ctx.fillStyle = "#ffd400"; ctx.fillRect(-w * 0.4, -h * 0.2, w * 0.8, h * 0.03);
      ctx.fillStyle = "#5a3416"; ctx.fillRect(-w * 0.02, -h * 0.95, w * 0.04, h * 0.67);
      ctx.fillStyle = "#f4ecd8"; poly(ctx, [-w * 0.3, -h * 0.88, w * 0.3, -h * 0.88, w * 0.26, -h * 0.4, -w * 0.26, -h * 0.4]);
      ctx.fillStyle = "#222"; ctx.fillRect(w * 0.02, -h * 1.05, w * 0.16, h * 0.1);
      ctx.fillStyle = "#fff"; ell(ctx, w * 0.1, -h * 1.0, w * 0.025, w * 0.025);
      ctx.restore();
      break;
    }
    case "barrel":
      ctx.fillStyle = "#9a6232"; ctx.fillRect(x - w * 0.32, yb - h * 0.8, w * 0.64, h * 0.8);
      ctx.fillStyle = "#59606b"; ctx.fillRect(x - w * 0.34, yb - h * 0.66, w * 0.68, h * 0.06); ctx.fillRect(x - w * 0.34, yb - h * 0.2, w * 0.68, h * 0.06);
      ctx.fillStyle = "rgba(255,255,255,0.2)"; ctx.fillRect(x - w * 0.2, yb - h * 0.78, w * 0.08, h * 0.76);
      break;
    case "parrot": {
      const flap = Math.sin(t * 9 + ph) * h * 0.06;
      ctx.fillStyle = "#5a3416"; ctx.fillRect(x - w * 0.03, yb - h * 1.4, w * 0.06, h * 1.4);
      ctx.fillStyle = "#e8262b"; ell(ctx, x, yb - h * 1.6, w * 0.22, h * 0.3);
      ctx.fillStyle = "#1f6fff"; poly(ctx, [x - w * 0.1, yb - h * 1.6, x - w * 0.45, yb - h * 1.5 + flap, x - w * 0.12, yb - h * 1.4]);
      ctx.fillStyle = "#ffd400"; poly(ctx, [x + w * 0.15, yb - h * 1.8, x + w * 0.32, yb - h * 1.74, x + w * 0.15, yb - h * 1.68]);
      ctx.fillStyle = "#fff"; ell(ctx, x + w * 0.08, yb - h * 1.8, w * 0.05, w * 0.05); ctx.fillStyle = "#111"; ell(ctx, x + w * 0.09, yb - h * 1.8, w * 0.025, w * 0.025);
      break;
    }
    case "cannon":
      ctx.fillStyle = "#2b2b33"; ctx.save(); ctx.translate(x, yb - h * 0.32); ctx.rotate(-0.35); ctx.fillRect(-w * 0.1, -h * 0.12, w * 0.6, h * 0.24); ctx.restore();
      ctx.fillStyle = "#7a4a22"; ell(ctx, x - w * 0.12, yb - h * 0.16, w * 0.18, w * 0.18); ell(ctx, x + w * 0.2, yb - h * 0.16, w * 0.18, w * 0.18);
      ctx.fillStyle = "#3d3d45"; ell(ctx, x - w * 0.4, yb - h * 0.08, w * 0.08, w * 0.08); ell(ctx, x - w * 0.28, yb - h * 0.08, w * 0.08, w * 0.08);
      break;
    case "cattail":
      for (let k = -1; k <= 1; k++) {
        const cx2 = x + k * w * 0.25, sway = Math.sin(t * 1.8 + ph + k * 2) * w * 0.05;
        ctx.strokeStyle = "#3d8a3a"; ctx.lineWidth = Math.max(1, w * 0.05); ctx.beginPath(); ctx.moveTo(cx2, yb); ctx.lineTo(cx2 + sway, yb - h * (1 + 0.15 * k)); ctx.stroke();
        ctx.fillStyle = "#7a4a22"; ell(ctx, cx2 + sway, yb - h * (0.85 + 0.15 * k), w * 0.06, h * 0.13);
      }
      break;
    case "duck": {
      const bob = Math.sin(t * 3 + ph) * h * 0.04;
      ctx.fillStyle = "#4fb6ff"; ell(ctx, x, yb - h * 0.04, w * 0.6, h * 0.08);
      ctx.fillStyle = "#ffffff"; ell(ctx, x, yb - h * 0.25 + bob, w * 0.38, h * 0.2); ell(ctx, x + w * 0.25, yb - h * 0.55 + bob, w * 0.17, h * 0.17);
      ctx.fillStyle = "#ff9d00"; poly(ctx, [x + w * 0.38, yb - h * 0.58 + bob, x + w * 0.58, yb - h * 0.53 + bob, x + w * 0.38, yb - h * 0.48 + bob]);
      ctx.fillStyle = "#111"; ell(ctx, x + w * 0.29, yb - h * 0.6 + bob, w * 0.03, w * 0.03);
      break;
    }
    case "canoe":
      ctx.fillStyle = "#8a5a2b"; ctx.fillRect(x - w * 0.5, yb - h * 0.12, w, h * 0.05);
      for (const px of [-0.4, 0, 0.4]) ctx.fillRect(x + w * px - w * 0.02, yb - h * 0.12, w * 0.04, h * 0.12);
      ctx.fillStyle = "#e8262b"; ctx.beginPath(); ctx.moveTo(x - w * 0.46, yb - h * 0.26); ctx.quadraticCurveTo(x, yb - h * 0.08, x + w * 0.46, yb - h * 0.26); ctx.lineTo(x + w * 0.4, yb - h * 0.16); ctx.quadraticCurveTo(x, yb - h * 0.02, x - w * 0.4, yb - h * 0.16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd400"; ctx.fillRect(x - w * 0.06, yb - h * 0.4, w * 0.02, h * 0.24);
      break;
    case "coveredbridge": {
      // a red covered bridge like the ones around Piqua: a long barn-like house over the creek
      ctx.fillStyle = "#4fb6ff"; ell(ctx, x, yb - h * 0.02, w * 0.55, h * 0.06);
      ctx.fillStyle = "#b3261e"; ctx.fillRect(x - w * 0.48, yb - h * 0.42, w * 0.96, h * 0.32);
      ctx.fillStyle = "#5a2a1a"; poly(ctx, [x - w * 0.52, yb - h * 0.42, x - w * 0.4, yb - h * 0.62, x + w * 0.4, yb - h * 0.62, x + w * 0.52, yb - h * 0.42]);
      ctx.fillStyle = "#2a1a10"; ctx.fillRect(x - w * 0.12, yb - h * 0.36, w * 0.24, h * 0.26);
      ctx.fillStyle = "#fff"; ctx.fillRect(x - w * 0.4, yb - h * 0.12, w * 0.8, h * 0.03);
      break;
    }
    case "lamp":
      ctx.fillStyle = "#59606b"; ctx.fillRect(x - w * 0.06, yb - h * 2.4, w * 0.12, h * 2.4);
      ctx.fillRect(x - w * 0.06, yb - h * 2.4, w * 0.6, w * 0.1);
      ctx.fillStyle = "#fff59a"; ell(ctx, x + w * 0.5, yb - h * 2.28, w * 0.16, w * 0.12);
      ctx.fillStyle = "rgba(255,245,154,0.25)"; ell(ctx, x + w * 0.5, yb - h * 2.28, w * 0.34, w * 0.28);
      break;
    case "shop": case "house": case "building": {
      // Piqua storefronts and houses; the windows glow at night (the sprite draws the same, the theme is dark)
      const tall = type === "building" ? 1.5 : type === "shop" ? 0.85 : 0.75, col = ["#c0563f", "#5b7fa6", "#d9a441", "#7a5aa6", "#4f9a6a"][Math.abs(seed) % 5];
      ctx.fillStyle = type === "house" ? "#e8dcc4" : col; ctx.fillRect(x - w * 0.45, yb - h * tall, w * 0.9, h * tall);
      if (type === "house") { ctx.fillStyle = "#8a3a2a"; poly(ctx, [x - w * 0.52, yb - h * tall, x, yb - h * (tall + 0.35), x + w * 0.52, yb - h * tall]); }
      if (type === "shop") { ctx.fillStyle = "#ffe08a"; ctx.fillRect(x - w * 0.38, yb - h * 0.42, w * 0.76, h * 0.3); ctx.fillStyle = ["#e8262b", "#2f7fff", "#2fbf4a"][(Math.abs(seed) >> 1) % 3]; ctx.fillRect(x - w * 0.45, yb - h * 0.62, w * 0.9, h * 0.12); }
      ctx.fillStyle = "#ffe9a8";
      const rows = type === "building" ? 5 : 1;
      for (let r = 0; r < rows; r++) for (const c of [-0.25, 0.05, 0.25]) { if (type !== "building" && c === 0.05) continue; ctx.fillRect(x + w * c - w * 0.06, yb - h * tall + h * (0.12 + r * 0.26), w * 0.12, h * 0.12); }
      if (type === "house") { ctx.fillStyle = "#6b3a1e"; ctx.fillRect(x - w * 0.07, yb - h * 0.32, w * 0.14, h * 0.32); }
      break;
    }
    case "dumptruck": {
      // a big yellow dump truck parked across the old road
      ctx.fillStyle = "#222"; for (const k of [-0.32, 0.05, 0.32]) ell(ctx, x + w * k, yb - h * 0.1, w * 0.1, h * 0.1);
      ctx.fillStyle = "#ffb000"; poly(ctx, [x - w * 0.5, yb - h * 0.2, x - w * 0.45, yb - h * 0.62, x + w * 0.15, yb - h * 0.62, x + w * 0.2, yb - h * 0.2]);
      ctx.fillStyle = "#e09200"; ctx.fillRect(x - w * 0.46, yb - h * 0.5, w * 0.6, h * 0.05);
      ctx.fillStyle = "#ffb000"; rr(ctx, x + w * 0.2, yb - h * 0.5, w * 0.3, h * 0.3, w * 0.03);
      ctx.fillStyle = "#9fd8ff"; ctx.fillRect(x + w * 0.26, yb - h * 0.46, w * 0.18, h * 0.12);
      ctx.fillStyle = "#333"; ctx.fillRect(x - w * 0.5, yb - h * 0.22, w, h * 0.04);
      ctx.fillStyle = "#ff5a00"; ctx.fillRect(x + w * 0.3, yb - h * 0.53, w * 0.06, h * 0.03);
      break;
    }
    /* ---- 🎢 County Fair ---- */
    case "tent": {
      // a striped fair tent with a flag on top
      const cols = ["#e8262b", "#ffffff"], top = yb - h * 0.95, sx = x - w * 0.45, sw = w * 0.15;
      for (let i = 0; i < 6; i++) { ctx.fillStyle = cols[(i + 1) % 2]; ctx.fillRect(sx + i * sw, yb - h * 0.45, sw + 0.5, h * 0.45); }
      for (let i = 0; i < 6; i++) { ctx.fillStyle = cols[i % 2]; poly(ctx, [x, top, sx + i * sw, yb - h * 0.45, sx + (i + 1) * sw, yb - h * 0.45]); }
      ctx.fillStyle = "#3a1a10"; poly(ctx, [x - w * 0.1, yb, x, yb - h * 0.32, x + w * 0.1, yb]);
      ctx.fillStyle = "#555"; ctx.fillRect(x - w * 0.01, top - h * 0.15, w * 0.02, h * 0.15);
      ctx.fillStyle = "#ffd400"; poly(ctx, [x + w * 0.01, top - h * 0.15, x + w * 0.14 * (1 + 0.1 * Math.sin(t * 5 + ph)), top - h * 0.11, x + w * 0.01, top - h * 0.07]);
      break;
    }
    case "balloons": {
      // a bunch of balloons tied to a little box, bobbing in the breeze
      const bob = Math.sin(t * 1.8 + ph) * h * 0.05, cols = ["#e8262b", "#ffd400", "#1f6fff", "#2fbf3a", "#ff5fc8"], k0 = Math.abs(seed | 0);
      const bs = [[-0.22, 1.25], [0, 1.45], [0.22, 1.3], [-0.1, 1.05], [0.12, 1.1]];
      ctx.strokeStyle = "#f4f4f4"; ctx.lineWidth = Math.max(1, w * 0.015); ctx.beginPath();
      for (const [bx, by] of bs) { ctx.moveTo(x, yb - h * 0.2); ctx.lineTo(x + w * bx, yb - h * by + bob); }
      ctx.stroke();
      ctx.fillStyle = "#8a5a2b"; ctx.fillRect(x - w * 0.07, yb - h * 0.2, w * 0.14, h * 0.2);
      bs.forEach(([bx, by], k) => {
        ctx.fillStyle = cols[(k + k0) % cols.length]; ell(ctx, x + w * bx, yb - h * by - h * 0.12 + bob, w * 0.13, h * 0.16);
        ctx.fillStyle = "rgba(255,255,255,0.45)"; ell(ctx, x + w * bx - w * 0.04, yb - h * by - h * 0.17 + bob, w * 0.03, h * 0.045);
      });
      break;
    }
    case "cottoncandy": {
      // a pink and white cotton candy stand with a big cone on the roof
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x - w * 0.42, yb - h * 0.5, w * 0.84, h * 0.5);
      ctx.fillStyle = "#ff8fd0"; for (let i = 0; i < 4; i++) ctx.fillRect(x - w * 0.42 + i * w * 0.21, yb - h * 0.5, w * 0.105, h * 0.5);
      ctx.fillStyle = "#ffe08a"; ctx.fillRect(x - w * 0.46, yb - h * 0.56, w * 0.92, h * 0.08);
      ctx.fillStyle = "#c0c8d6"; ctx.fillRect(x - w * 0.44, yb - h * 0.95, w * 0.04, h * 0.4); ctx.fillRect(x + w * 0.4, yb - h * 0.95, w * 0.04, h * 0.4);
      for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? "#ffffff" : "#ff5fc8"; ctx.fillRect(x - w * 0.48 + i * w * 0.16, yb - h * 1.05, w * 0.16, h * 0.13); ell(ctx, x - w * 0.4 + i * w * 0.16, yb - h * 0.92, w * 0.08, h * 0.05); }
      ctx.fillStyle = "#f4e7c8"; poly(ctx, [x + w * 0.26, yb - h * 1.05, x + w * 0.3, yb - h * 1.3, x + w * 0.34, yb - h * 1.05]);
      ctx.fillStyle = "#ffb3e6"; ell(ctx, x + w * 0.3, yb - h * 1.38, w * 0.15, h * 0.13); ctx.fillStyle = "#ffd0f0"; ell(ctx, x + w * 0.26, yb - h * 1.42, w * 0.07, h * 0.06);
      break;
    }
    /* ---- 🦇 Haunted Hill (friendly ghosts, nothing scary) ---- */
    case "ghost": {
      const fy = yb - h * (0.95 + 0.12 * Math.sin(t * 2 + ph)), gx = x + Math.sin(t * 1.3 + ph) * w * 0.08, r0 = w * 0.3;
      ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.arc(gx, fy, r0, Math.PI, 0); ctx.lineTo(gx + r0, fy + h * 0.45);
      for (let k = 1; k <= 6; k++) ctx.lineTo(gx + r0 - k * r0 / 3, fy + h * (k % 2 ? 0.36 : 0.45));
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#2a1450"; ell(ctx, gx - w * 0.1, fy, w * 0.045, h * 0.07); ell(ctx, gx + w * 0.1, fy, w * 0.045, h * 0.07);
      ctx.strokeStyle = "#2a1450"; ctx.lineWidth = Math.max(1, w * 0.03); ctx.beginPath(); ctx.arc(gx, fy + h * 0.08, w * 0.08, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.fillStyle = "rgba(255,140,180,0.6)"; ell(ctx, gx - w * 0.17, fy + h * 0.08, w * 0.04, h * 0.025); ell(ctx, gx + w * 0.17, fy + h * 0.08, w * 0.04, h * 0.025);
      break;
    }
    case "jackolantern": {
      const glow = 0.75 + 0.25 * Math.sin(t * 9 + ph * 3), cy = yb - h * 0.33;
      ctx.fillStyle = `rgba(255,200,60,${0.22 * glow})`; ell(ctx, x, cy, w * 0.62, h * 0.5);
      ctx.fillStyle = "#ff7a00"; ell(ctx, x - w * 0.18, cy, w * 0.24, h * 0.3); ell(ctx, x + w * 0.18, cy, w * 0.24, h * 0.3);
      ctx.fillStyle = "#ff9a1f"; ell(ctx, x, cy - h * 0.01, w * 0.26, h * 0.32);
      ctx.fillStyle = "#3a7a2a"; ctx.fillRect(x - w * 0.04, yb - h * 0.75, w * 0.08, h * 0.14);
      ctx.fillStyle = `rgba(255,235,110,${glow})`;
      poly(ctx, [x - w * 0.2, cy - h * 0.04, x - w * 0.13, cy - h * 0.16, x - w * 0.06, cy - h * 0.04]);
      poly(ctx, [x + w * 0.06, cy - h * 0.04, x + w * 0.13, cy - h * 0.16, x + w * 0.2, cy - h * 0.04]);
      poly(ctx, [x - w * 0.24, cy + h * 0.04, x - w * 0.12, cy + h * 0.1, x, cy + h * 0.06, x + w * 0.12, cy + h * 0.1, x + w * 0.24, cy + h * 0.04, x + w * 0.12, cy + h * 0.18, x - w * 0.12, cy + h * 0.18]);
      break;
    }
    case "spookytree": {
      // a bare, twisty tree with two blinking eyes in its hollow (an owl, of course)
      ctx.strokeStyle = "#2a1a30"; ctx.lineCap = "round";
      ctx.lineWidth = Math.max(1, w * 0.13); ctx.beginPath(); ctx.moveTo(x, yb); ctx.quadraticCurveTo(x - w * 0.08, yb - h * 0.4, x + w * 0.05, yb - h * 0.72); ctx.stroke();
      ctx.lineWidth = Math.max(1, w * 0.05); ctx.beginPath();
      ctx.moveTo(x + w * 0.02, yb - h * 0.55); ctx.lineTo(x - w * 0.3, yb - h * 0.82); ctx.lineTo(x - w * 0.45, yb - h * 0.78);
      ctx.moveTo(x + w * 0.05, yb - h * 0.7); ctx.lineTo(x + w * 0.3, yb - h * 1.0); ctx.lineTo(x + w * 0.42, yb - h * 1.02);
      ctx.moveTo(x + w * 0.0, yb - h * 0.42); ctx.lineTo(x + w * 0.36, yb - h * 0.58); ctx.lineTo(x + w * 0.44, yb - h * 0.72);
      ctx.moveTo(x + w * 0.05, yb - h * 0.72); ctx.lineTo(x - w * 0.06, yb - h * 1.08);
      ctx.moveTo(x - w * 0.3, yb - h * 0.82); ctx.lineTo(x - w * 0.34, yb - h * 0.98);
      ctx.stroke(); ctx.lineCap = "butt";
      ctx.fillStyle = "#120a18"; ell(ctx, x - w * 0.02, yb - h * 0.38, w * 0.07, h * 0.06);
      if (Math.sin(t * 1.7 + ph) > -0.9) { ctx.fillStyle = "#ffd400"; ell(ctx, x - w * 0.045, yb - h * 0.38, w * 0.018, w * 0.018); ell(ctx, x + w * 0.005, yb - h * 0.38, w * 0.018, w * 0.018); }
      break;
    }
    case "hauntedhouse": {
      const fl = 0.7 + 0.3 * Math.sin(t * 6 + ph);
      ctx.fillStyle = "#4a3a5a"; ctx.fillRect(x - w * 0.4, yb - h * 0.6, w * 0.8, h * 0.6);
      ctx.fillStyle = "#2a1f38"; poly(ctx, [x - w * 0.48, yb - h * 0.6, x - w * 0.05, yb - h * 0.95, x + w * 0.3, yb - h * 0.6]);
      ctx.fillStyle = "#4a3a5a"; ctx.fillRect(x + w * 0.16, yb - h * 1.0, w * 0.2, h * 0.42);
      ctx.fillStyle = "#2a1f38"; poly(ctx, [x + w * 0.12, yb - h * 1.0, x + w * 0.26, yb - h * 1.32, x + w * 0.4, yb - h * 1.0]);
      ctx.fillStyle = `rgba(255,220,90,${fl})`;
      for (const [wx, wy] of [[-0.3, 0.45], [-0.1, 0.45], [0.2, 0.88], [0.2, 0.45]]) ctx.fillRect(x + w * wx, yb - h * wy, w * 0.1, h * 0.12);
      ctx.fillStyle = "#2a1a10"; ctx.fillRect(x - w * 0.06, yb - h * 0.26, w * 0.13, h * 0.26); ell(ctx, x + w * 0.005, yb - h * 0.26, w * 0.065, h * 0.06);
      ctx.fillStyle = "#6a5a7a"; ctx.fillRect(x - w * 0.4, yb - h * 0.64, w * 0.8, h * 0.04);
      break;
    }
    /* ---- 🤖 Robot Factory ---- */
    case "gear": {
      const r0 = w * 0.3, cy = yb - h * 0.62, dir = Math.abs(seed | 0) % 2 ? 1 : -1;
      ctx.fillStyle = "#59606b"; ctx.fillRect(x - w * 0.05, cy, w * 0.1, yb - cy);
      ctx.save(); ctx.translate(x, cy); ctx.rotate(t * 0.8 * dir + ph);
      ctx.fillStyle = "#9aa3ad"; for (let k = 0; k < 8; k++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-w * 0.06, -r0 - w * 0.09, w * 0.12, w * 0.14); }
      ell(ctx, 0, 0, r0, r0);
      ctx.fillStyle = "#6b737d"; ell(ctx, 0, 0, r0 * 0.5, r0 * 0.5); ctx.fillStyle = "#3a3f46"; ell(ctx, 0, 0, r0 * 0.18, r0 * 0.18);
      ctx.restore();
      break;
    }
    case "robot": {
      // a friendly orange robot waving at the racers
      const wave = Math.sin(t * 4 + ph) * 0.5;
      ctx.fillStyle = "#59606b"; ctx.fillRect(x - w * 0.2, yb - h * 0.3, w * 0.12, h * 0.3); ctx.fillRect(x + w * 0.08, yb - h * 0.3, w * 0.12, h * 0.3);
      ctx.fillStyle = "#c0c8d6"; ctx.fillRect(x - w * 0.38, yb - h * 0.72, w * 0.1, h * 0.36);
      ctx.save(); ctx.translate(x + w * 0.33, yb - h * 0.72); ctx.rotate(-2.4 + wave); ctx.fillRect(-w * 0.05, 0, w * 0.1, h * 0.38); ell(ctx, 0, h * 0.4, w * 0.07, w * 0.07); ctx.restore();
      ctx.fillStyle = "#ff9d1c"; rr(ctx, x - w * 0.28, yb - h * 0.78, w * 0.56, h * 0.5, w * 0.05);
      ctx.fillStyle = "#ffe08a"; ctx.fillRect(x - w * 0.12, yb - h * 0.65, w * 0.24, h * 0.14);
      ctx.fillStyle = "#c0c8d6"; rr(ctx, x - w * 0.2, yb - h * 1.08, w * 0.4, h * 0.28, w * 0.05);
      ctx.fillStyle = "#3cf2ff"; ell(ctx, x - w * 0.08, yb - h * 0.96, w * 0.05, w * 0.05); ell(ctx, x + w * 0.08, yb - h * 0.96, w * 0.05, w * 0.05);
      ctx.fillStyle = "#59606b"; ctx.fillRect(x - w * 0.01, yb - h * 1.2, w * 0.02, h * 0.12);
      ctx.fillStyle = (t * 2 + ph | 0) % 2 ? "#ff3d3d" : "#ffd400"; ell(ctx, x, yb - h * 1.22, w * 0.04, w * 0.04);
      break;
    }
    case "crate":
      ctx.fillStyle = "#c08a4a"; ctx.fillRect(x - w * 0.4, yb - h * 0.7, w * 0.8, h * 0.7);
      ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = Math.max(1, w * 0.05);
      ctx.strokeRect(x - w * 0.36, yb - h * 0.66, w * 0.72, h * 0.62);
      ctx.beginPath(); ctx.moveTo(x - w * 0.36, yb - h * 0.66); ctx.lineTo(x + w * 0.36, yb - h * 0.04); ctx.moveTo(x + w * 0.36, yb - h * 0.66); ctx.lineTo(x - w * 0.36, yb - h * 0.04); ctx.stroke();
      break;
    case "smokestack": {
      ctx.fillStyle = "#8a4a3a"; poly(ctx, [x - w * 0.16, yb, x - w * 0.11, yb - h * 1.5, x + w * 0.11, yb - h * 1.5, x + w * 0.16, yb]);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(x - w * 0.12, yb - h * 1.36, w * 0.24, h * 0.07);
      ctx.fillStyle = "#5a2a20"; ctx.fillRect(x - w * 0.13, yb - h * 1.52, w * 0.26, h * 0.05);
      for (let k = 0; k < 4; k++) { const u = ((t * 0.35 + k / 4 + Math.abs(ph)) % 1); ctx.fillStyle = `rgba(225,222,218,${0.6 * (1 - u)})`; ell(ctx, x + u * w * 0.5, yb - h * 1.58 - u * h * 0.8, w * (0.1 + u * 0.18), w * (0.08 + u * 0.14)); }
      break;
    }
    /* ---- ✨ Crystal Caves ---- */
    case "glowshroom": {
      const pulse = 0.6 + 0.4 * Math.sin(t * 2.5 + ph);
      for (const [dx, s] of [[-0.22, 0.7], [0.12, 1], [0.34, 0.55]]) {
        const mx = x + w * dx, mh = h * s;
        ctx.fillStyle = `rgba(80,255,220,${0.2 * pulse})`; ell(ctx, mx, yb - mh * 0.55, w * 0.3 * s, h * 0.3 * s);
        ctx.fillStyle = "#d8fff6"; ctx.fillRect(mx - w * 0.03 * s, yb - mh * 0.55, w * 0.06 * s, mh * 0.55);
        ctx.fillStyle = "#3cf2c8"; ctx.beginPath(); ctx.ellipse(mx, yb - mh * 0.55, w * 0.17 * s, h * 0.15 * s, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = "#eaffff"; ell(ctx, mx - w * 0.06 * s, yb - mh * 0.62, w * 0.03 * s, w * 0.03 * s); ell(ctx, mx + w * 0.05 * s, yb - mh * 0.66, w * 0.025 * s, w * 0.025 * s);
      }
      break;
    }
    case "stalagmite":
      ctx.fillStyle = "#5a4a7a"; poly(ctx, [x - w * 0.35, yb, x - w * 0.08, yb - h * 1.1, x + w * 0.05, yb - h * 0.9, x + w * 0.35, yb]);
      ctx.fillStyle = "#7a6a9a"; poly(ctx, [x - w * 0.2, yb, x - w * 0.08, yb - h * 1.1, x - w * 0.02, yb]);
      ctx.fillStyle = "#4a3a6a"; poly(ctx, [x + w * 0.22, yb, x + w * 0.36, yb - h * 0.45, x + w * 0.5, yb]);
      ctx.fillStyle = "#ff8af0"; poly(ctx, [x + w * 0.02, yb - h * 0.35, x + w * 0.08, yb - h * 0.5, x + w * 0.14, yb - h * 0.35, x + w * 0.08, yb - h * 0.28]);
      break;
    case "minecart": {
      ctx.fillStyle = "#59606b"; ctx.fillRect(x - w * 0.55, yb - h * 0.04, w * 1.1, h * 0.04);
      ctx.fillStyle = "#222"; ell(ctx, x - w * 0.25, yb - h * 0.1, w * 0.09, w * 0.09); ell(ctx, x + w * 0.25, yb - h * 0.1, w * 0.09, w * 0.09);
      const gems = [["#3cf2ff", -0.22], ["#ff3fe5", -0.05], ["#ffd400", 0.1], ["#9a6bff", 0.25]];
      for (const [c, gx] of gems) { ctx.fillStyle = c; poly(ctx, [x + w * (gx - 0.08), yb - h * 0.48, x + w * gx, yb - h * 0.66, x + w * (gx + 0.08), yb - h * 0.48]); }
      ctx.fillStyle = "#8a5a3a"; poly(ctx, [x - w * 0.45, yb - h * 0.5, x + w * 0.45, yb - h * 0.5, x + w * 0.36, yb - h * 0.12, x - w * 0.36, yb - h * 0.12]);
      ctx.fillStyle = "#59606b"; ctx.fillRect(x - w * 0.42, yb - h * 0.42, w * 0.84, h * 0.04); ctx.fillRect(x - w * 0.39, yb - h * 0.24, w * 0.78, h * 0.04);
      break;
    }
    case "chevronL":
    case "chevronR": {
      // a curve warning sign on a post: yellow with black arrows pointing the way the road turns
      const d = type === "chevronR" ? 1 : -1, sw = w * 0.9, sh = h * 0.42, sy = yb - h * 0.95;
      ctx.fillStyle = "#555"; ctx.fillRect(x - w * 0.04, sy + sh, w * 0.08, yb - sy - sh);
      ctx.fillStyle = "#1d2230"; ctx.fillRect(x - sw / 2 - w * 0.03, sy - w * 0.03, sw + w * 0.06, sh + w * 0.06);
      ctx.fillStyle = "#ffc928"; ctx.fillRect(x - sw / 2, sy, sw, sh);
      ctx.fillStyle = "#1d2230";
      for (const k of [-0.22, 0.12]) { const cx = x + k * sw * d; ctx.beginPath(); ctx.moveTo(cx - d * sw * 0.12, sy + sh * 0.12); ctx.lineTo(cx + d * sw * 0.12, sy + sh * 0.5); ctx.lineTo(cx - d * sw * 0.12, sy + sh * 0.88); ctx.lineTo(cx - d * sw * 0.02, sy + sh * 0.88); ctx.lineTo(cx + d * sw * 0.22, sy + sh * 0.5); ctx.lineTo(cx - d * sw * 0.02, sy + sh * 0.12); ctx.closePath(); ctx.fill(); }
      break;
    }
    case "roadclosed": {
      // ROAD CLOSED: a striped barrier on two legs with a sign
      ctx.fillStyle = "#555"; ctx.fillRect(x - w * 0.42, yb - h * 0.45, w * 0.05, h * 0.45); ctx.fillRect(x + w * 0.37, yb - h * 0.45, w * 0.05, h * 0.45);
      for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? "#ffffff" : "#ff5a00"; poly(ctx, [x - w * 0.5 + k * w / 6, yb - h * 0.45, x - w * 0.5 + (k + 1) * w / 6, yb - h * 0.45, x - w * 0.5 + (k + 0.6) * w / 6, yb - h * 0.3, x - w * 0.5 + (k - 0.4) * w / 6, yb - h * 0.3]); }
      ctx.fillStyle = "#ffffff"; rr(ctx, x - w * 0.42, yb - h * 0.78, w * 0.84, h * 0.28, w * 0.03);
      ctx.fillStyle = "#e8262b"; rr(ctx, x - w * 0.39, yb - h * 0.75, w * 0.78, h * 0.22, w * 0.02);
      if (w > 30) { ctx.fillStyle = "#fff"; ctx.font = `900 ${Math.round(w * 0.11)}px system-ui,sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("ROAD CLOSED", x, yb - h * 0.64); }
      break;
    }
    case "cone":
      ctx.fillStyle = "#ff6a00"; poly(ctx, [x - w * 0.3, yb, x - w * 0.08, yb - h * 0.8, x + w * 0.08, yb - h * 0.8, x + w * 0.3, yb]);
      ctx.fillStyle = "#ffffff"; poly(ctx, [x - w * 0.2, yb - h * 0.3, x - w * 0.14, yb - h * 0.5, x + w * 0.14, yb - h * 0.5, x + w * 0.2, yb - h * 0.3]);
      ctx.fillStyle = "#cc4f00"; ctx.fillRect(x - w * 0.36, yb - h * 0.06, w * 0.72, h * 0.06);
      break;
    case "trafficlight": {
      ctx.fillStyle = "#3a3f48"; ctx.fillRect(x - w * 0.06, yb - h * 2.2, w * 0.12, h * 2.2);
      ctx.fillStyle = "#222"; rr(ctx, x - w * 0.22, yb - h * 3, w * 0.44, h * 0.85, w * 0.08);
      const on = Math.floor(t / 2 + seed * 0.37) % 3;
      ["#ff3b3b", "#ffd400", "#2fdc5a"].forEach((c, k) => { ctx.fillStyle = k === on ? c : "#4a4a4a"; ell(ctx, x, yb - h * (2.82 - k * 0.26), w * 0.12, w * 0.12); });
      break;
    }
    case "sign":
      ctx.fillStyle = "#555"; ctx.fillRect(x - w * 0.4, yb - h * 0.45, w * 0.05, h * 0.45); ctx.fillRect(x + w * 0.35, yb - h * 0.45, w * 0.05, h * 0.45);
      ctx.fillStyle = "#ffd400"; rr(ctx, x - w * 0.5, yb - h * 0.75, w, h * 0.32, w * 0.04);
      ctx.fillStyle = "#e8262b"; rr(ctx, x - w * 0.47, yb - h * 0.72, w * 0.94, h * 0.26, w * 0.03);
      if (w > 40) { ctx.fillStyle = "#fff"; ctx.font = `900 ${Math.round(w * 0.13)}px system-ui,sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("TURBO DASH", x, yb - h * 0.59); }
      break;
  }
}

export function drawCoin(ctx, x, y, w, t, ph = x * 0.002) {   // ph: its own spin phase (the road passes one per coin: no shimmer as it slides sideways)
  if (w < 1.5) return;
  const sx = Math.abs(Math.cos(t * 4 + ph));
  ctx.fillStyle = "#c98a00"; ell(ctx, x, y, w * 0.5 * Math.max(0.15, sx), w * 0.5);
  ctx.fillStyle = "#ffd400"; ell(ctx, x, y, w * 0.42 * Math.max(0.1, sx), w * 0.42);
  if (w > 10 && sx > 0.4) { ctx.fillStyle = "#fff3a0"; ell(ctx, x - w * 0.1 * sx, y - w * 0.12, w * 0.1 * sx, w * 0.12); }
}

/* A pearl floating above a bubble vent: worth 5 coins. */
export function drawPearl(ctx, x, y, w, t, ph = x * 0.01) {
  if (w < 1.5) return;
  ctx.fillStyle = "rgba(255,200,240,0.35)"; ell(ctx, x, y, w * 0.75, w * 0.75);
  const g = ctx.createRadialGradient(x - w * 0.15, y - w * 0.18, w * 0.05, x, y, w * 0.5);
  g.addColorStop(0, "#ffffff"); g.addColorStop(0.6, "#f4e9ff"); g.addColorStop(1, "#d9a8e8");
  ctx.fillStyle = g; ell(ctx, x, y, w * 0.5, w * 0.5);
  if (w > 8 && Math.sin(t * 5 + ph) > 0.5) { ctx.fillStyle = "#fff"; star(ctx, x + w * 0.22, y - w * 0.26, w * 0.12); }
}

/* Sky, sun, clouds/stars and two layers of hills. skyX/hillX scroll with the road's curves. */
/* v1.69 a small picture of a road's look, for the card of a dress-up race: the race's own sky and hills down to `sky`, its grass, its road edge and the things beside it. half(u): half the road's width, u 0 at the horizon and 1 at the bottom edge */
export function drawScene(ctx, W, H, sky, th, half) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, sky); ctx.clip(); drawBackground(ctx, W, sky * 2, th, 0.1, 0.1, 0, 0.4); ctx.restore();
  ctx.fillStyle = th.grass[0]; ctx.fillRect(0, sky, W, H - sky);
  const edge = u => half(u) * 1.09; ctx.fillStyle = th.rumble[1]; ctx.beginPath(); ctx.moveTo(W / 2 - edge(0), sky); ctx.lineTo(W / 2 + edge(0), sky); ctx.lineTo(W / 2 + edge(1), H); ctx.lineTo(W / 2 - edge(1), H); ctx.closePath(); ctx.fill();
  const kinds = [...new Set(th.sprites)]; [[-1.8, 0.06], [1.9, 0.1], [-1.75, 0.3], [1.75, 0.36], [-1.6, 0.62], [1.6, 0.66]].forEach(([lane, u], i) => { const type = kinds[i % kinds.length]; drawSprite(ctx, type, W / 2 + lane * half(u), sky + (H - sky) * u, half(u) * SPRITES[type].w / 1700, 0.4, i); });
}
export function drawBackground(ctx, W, H, th, skyX, hillX, lift, t, lite = false) {
  const hz = H * 0.5 + lift;
  const g = ctx.createLinearGradient(0, 0, 0, hz);
  g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  if (th.stars) {
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 70; i++) {
      const sx = ((i * 137.5 + skyX * W * 0.3) % W + W) % W, sy = (i * 61.7) % (H * 0.45) + (hz - H * 0.5);   // a fixed spot per star, moved with the horizon as one (v1.11: no jitter)
      const s = 1 + (i % 3) * (H / 600) * (0.6 + 0.4 * Math.sin(t * 3 + i));
      ctx.fillRect(sx, sy, s, s);
    }
  }
  if (th.detail >= 2 && th.stars) {
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 120; i++) {
      const sx = ((i * 97.3 + skyX * W * 0.12) % W + W) % W, sy = (i * 41.9) % (H * 0.475) + (hz - H * 0.5);
      ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t * 2 + i * 1.7); ctx.fillRect(sx, sy, 1.2, 1.2);
    }
    ctx.globalAlpha = 1;
    const neb = ctx.createRadialGradient(W * 0.3, hz * 0.3, 0, W * 0.3, hz * 0.3, H * 0.5);
    neb.addColorStop(0, "rgba(120,80,220,0.22)"); neb.addColorStop(1, "rgba(120,80,220,0)");
    ctx.fillStyle = neb; ctx.fillRect(0, 0, W, hz);
  }
  if (th.earth) {
    const ex = W * 0.22 - skyX * W * 0.05, ey = hz * 0.32, er = H * 0.12;
    const glow = ctx.createRadialGradient(ex, ey, er * 0.9, ex, ey, er * 1.6);
    glow.addColorStop(0, "rgba(120,190,255,0.45)"); glow.addColorStop(1, "rgba(120,190,255,0)");
    ctx.fillStyle = glow; ell(ctx, ex, ey, er * 1.6, er * 1.6);
    const sea = ctx.createRadialGradient(ex - er * 0.35, ey - er * 0.35, er * 0.1, ex, ey, er);
    sea.addColorStop(0, "#6fc3ff"); sea.addColorStop(1, "#1d4fa8");
    ctx.fillStyle = sea; ell(ctx, ex, ey, er, er);
    ctx.save(); ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = "#4cae5a"; ell(ctx, ex - er * 0.3 + Math.sin(t * 0.05) * er * 0.1, ey - er * 0.2, er * 0.35, er * 0.22); ell(ctx, ex + er * 0.35, ey + er * 0.25, er * 0.28, er * 0.32);
    ctx.fillStyle = "rgba(255,255,255,0.75)"; ell(ctx, ex + er * 0.1, ey - er * 0.55, er * 0.5, er * 0.1); ell(ctx, ex - er * 0.2, ey + er * 0.5, er * 0.45, er * 0.08);
    ctx.fillStyle = "rgba(0,0,30,0.45)"; ell(ctx, ex + er * 0.55, ey + er * 0.1, er * 0.75, er * 1.1);
    ctx.restore();
  }
  if (th.aurora) aurora(ctx, W, H, hz, skyX, t, lite);
  if (th.water) underwater(ctx, W, H, hz, skyX, t, th.deep);
  else if (th.cave) caveRoof(ctx, W, H, hz, skyX, t);
  else if (!th.noSun) {   // noSun: the Moon's dark side (v1.24)
    const sx = W * (0.78 - Math.sin(skyX * Math.PI * 2) * 0.04), sy = hz * (th.sunY || 0.32);
    ctx.fillStyle = th.sun;
    ctx.globalAlpha = 0.35; ell(ctx, sx, sy, H * 0.13, H * 0.13);
    ctx.globalAlpha = 0.18; ell(ctx, sx, sy, H * 0.2, H * 0.2);
    ctx.globalAlpha = 1; ell(ctx, sx, sy, H * 0.08, H * 0.08);
    if (th.night) { ctx.fillStyle = th.sky[0]; ell(ctx, sx + H * 0.03, sy - H * 0.015, H * 0.07, H * 0.07); }   // a crescent moon
  }
  if (th.haunted) bats(ctx, W, H, hz, skyX, t);
  if (!th.stars && !th.water && !th.aurora && !th.night && !th.cave) {
    ctx.strokeStyle = "rgba(40,50,80,0.7)"; ctx.lineWidth = Math.max(1.5, H * 0.004); ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const bx = (((t * 0.025 * (1 + i * 0.3) + i * 0.27 + skyX * 0.4) % 1.2) - 0.1) * W, by = hz * (0.2 + 0.09 * i) + Math.sin(t * 1.3 + i) * H * 0.01;
      const flap = Math.sin(t * 8 + i * 2) * H * 0.008, s = H * (0.012 + 0.003 * (i % 2));
      ctx.beginPath(); ctx.moveTo(bx - s, by - flap); ctx.quadraticCurveTo(bx - s / 2, by - s * 0.6, bx, by); ctx.quadraticCurveTo(bx + s / 2, by - s * 0.6, bx + s, by - flap); ctx.stroke();
    }
    ctx.lineCap = "butt";
  }

  if (th.clouds && !lite) {
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    for (let i = 0; i < 4; i++) {
      const cw = H * 0.1;
      const cx = (((i * 0.31 + 0.13 + skyX * 0.22 + t * 0.002) % 1.2 + 1.2) % 1.2) * W - cw, cy = hz * (0.08 + (i % 2) * 0.1);
      ell(ctx, cx, cy, cw * 0.5, cw * 0.13); ell(ctx, cx + cw * 0.2, cy - cw * 0.05, cw * 0.25, cw * 0.12);
    }
  }
  if (!lite) {
    if (th.mountains) peaks(ctx, W, H, hz, th.mountains, hillX * 0.15, H * 0.3, th.tunnels === "ice");
    if (th.mesas) mesas(ctx, W, H, hz, th.mesas, hillX * 0.2);
    if (th.city) city(ctx, W, H, hz, th.city, hillX * 0.35, th.night, t);
    if (th.factory) factory(ctx, W, H, hz, th.factory, hillX * 0.3, t);
    if (th.fair) ferris(ctx, W, H, hz, hillX * 0.3, t);
  }
  if (th.clouds) {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < 5; i++) {
      const cw = H * (0.18 + (i % 3) * 0.05);
      const cx = (((i * 0.27 + skyX * 0.5 + t * 0.004 * (1 + i % 2)) % 1.3 + 1.3) % 1.3) * W - cw;
      const cy = hz * (0.15 + (i % 3) * 0.12);
      ell(ctx, cx, cy, cw * 0.5, cw * 0.16); ell(ctx, cx - cw * 0.2, cy + cw * 0.03, cw * 0.28, cw * 0.13); ell(ctx, cx + cw * 0.15, cy - cw * 0.06, cw * 0.25, cw * 0.15);
    }
  }
  ctx.globalAlpha = 0.55; hills(ctx, W, H, hz, th.hills[1], hillX * 0.3, H * 0.23, 0.45, 11); ctx.globalAlpha = 1;
  if (th.river) {
    ctx.strokeStyle = "#4fb6ff"; ctx.lineWidth = H * 0.025; ctx.lineCap = "round"; ctx.beginPath();
    for (let i = 0; i <= 40; i++) { const u = i / 40, px = u * W, py = hz - H * 0.06 + Math.sin((u + hillX * 0.6) * Math.PI * 4) * H * 0.012; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke(); ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = H * 0.005; ctx.setLineDash([H * 0.04, H * 0.06]); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = "butt";
  }
  hills(ctx, W, H, hz, th.hills[1], hillX * 0.6, H * 0.16, 0.7, 3);
  hills(ctx, W, H, hz, th.hills[0], hillX, H * 0.09, 1.3, 7);
}

/* Glacier Rink (graphics ladder step 4): a starry evening sky with the northern lights waving across it. */
function aurora(ctx, W, H, hz, skyX, t, lite = false) {
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 60; i++) {
    const sx = ((i * 137.5 + skyX * W * 0.3) % W + W) % W, sy = (i * 61.7) % (H * 0.3) + (hz - H * 0.5);
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + i); ctx.fillRect(sx, sy, 1.6, 1.6);
  }
  ctx.globalAlpha = 1;
  if (lite) return;   // Simple effects: stars only
  // three curtains, each ONE gradient and one wavy shape (was a gradient per strip: ~96 a frame)
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const step = W / 30;
  for (const [col, yy, ph] of [["80,255,170", 0.1, 0], ["120,200,255", 0.2, 1.7], ["255,120,220", 0.05, 3.1]]) {
    const tops = [], bots = [];
    for (let x = -step; x <= W + step; x += step) {
      const u = x / W + skyX * 0.25, wave = Math.sin(u * 7 + ph + t * 0.3) * hz * 0.06 + Math.sin(u * 13 + t * 0.5 + ph) * hz * 0.025;
      const top = hz * yy + wave; tops.push([x, top]); bots.push([x, top + hz * (0.22 + 0.1 * Math.sin(u * 5 + t * 0.7 + ph))]);
    }
    const g = ctx.createLinearGradient(0, hz * (yy - 0.04), 0, hz * (yy + 0.34));
    g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.22, `rgba(${col},0.34)`); g.addColorStop(0.55, `rgba(${col},0.16)`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath();
    tops.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    for (let k = bots.length - 1; k >= 0; k--) ctx.lineTo(bots[k][0], bots[k][1]);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

/* Under the sea (graphics ladder step 3): the bright surface far above, light rays, schools of fish, rising bubbles. */
function underwater(ctx, W, H, hz, skyX, t, deep = false) {
  if (deep) { midnight(ctx, W, H, hz, skyX, t); return; }
  const sg = ctx.createLinearGradient(0, 0, 0, hz * 0.3);
  sg.addColorStop(0, "rgba(210,255,255,0.6)"); sg.addColorStop(1, "rgba(210,255,255,0)");
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, hz * 0.3);
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  for (let i = 0; i < 10; i++) { const wx = (((i / 10 + skyX * 0.3 + t * 0.01) % 1) + 1) % 1 * W; ell(ctx, wx, hz * 0.035 + Math.sin(t * 1.5 + i) * H * 0.006, W * 0.045, H * 0.006); }
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 6; i++) {
    const rx = ((((i * 0.19 + skyX * 0.2) % 1.2) + 1.2) % 1.2 - 0.1) * W, sway = Math.sin(t * 0.5 + i * 1.3) * W * 0.03, a = 0.05 + 0.035 * Math.sin(t * 0.9 + i * 2);
    ctx.fillStyle = `rgba(200,250,255,${a.toFixed(3)})`;
    poly(ctx, [rx - W * 0.02, 0, rx + W * 0.03, 0, rx + sway + W * 0.13, H, rx + sway - W * 0.01, H]);
  }
  ctx.restore();
  for (let s = 0; s < 3; s++) {
    const fy = hz * (0.38 + s * 0.16), dir = s % 2 ? -1 : 1, u = (((t * 0.03 * (1 + s * 0.4) + s * 0.31 + skyX * 0.5) % 1.3) + 1.3) % 1.3 - 0.15;
    const fx0 = (dir > 0 ? u : 1 - u) * W, fs = H * 0.012;
    ctx.fillStyle = ["#ffb347", "#ff6b9d", "#ffe14d"][s];
    for (let k = 0; k < 6; k++) {
      const fx = fx0 - dir * k * H * 0.032, fyk = fy + Math.sin(t * 2 + k) * H * 0.008 + (k % 3 - 1) * H * 0.014;
      ell(ctx, fx, fyk, fs * 1.4, fs * 0.8);
      poly(ctx, [fx - dir * fs * 1.1, fyk, fx - dir * fs * 2.1, fyk - fs * 0.8, fx - dir * fs * 2.1, fyk + fs * 0.8]);
    }
  }
  ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = Math.max(1, H * 0.002);
  for (let i = 0; i < 24; i++) {
    const bx = (((i * 0.137 + skyX * 0.4) % 1) + 1) % 1 * W + Math.sin(t * 2 + i) * H * 0.01, by = hz - ((t * 0.05 * (1 + i % 3) + i * 0.071) % 1) * hz, br = H * (0.004 + (i % 4) * 0.002);
    ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.stroke();
  }
}

/* 🦑 The Midnight Zone (v1.25): so deep that no light comes down from the surface. Little glowing fish and specks
   drift in the dark, and the bubbles still rise. */
function midnight(ctx, W, H, hz, skyX, t) {
  for (let i = 0; i < 40; i++) {
    const sx = (((i * 0.137 + skyX * 0.3 + t * 0.004 * (1 + i % 3)) % 1) + 1) % 1 * W, sy = (i * 0.618 % 1) * hz * 0.9 + Math.sin(t + i) * H * 0.01;
    ctx.fillStyle = i % 3 ? "rgba(120,255,230,0.55)" : "rgba(255,150,230,0.55)";
    ctx.globalAlpha = 0.4 + 0.6 * Math.max(0, Math.sin(t * 1.5 + i * 2.1)); ell(ctx, sx, sy, H * 0.003, H * 0.003);
  }
  ctx.globalAlpha = 1;
  for (let s = 0; s < 2; s++) {
    const fy = hz * (0.45 + s * 0.2), dir = s % 2 ? -1 : 1, u = (((t * 0.025 * (1 + s * 0.4) + s * 0.37 + skyX * 0.5) % 1.3) + 1.3) % 1.3 - 0.15;
    const fx0 = (dir > 0 ? u : 1 - u) * W, fs = H * 0.01;
    for (let k = 0; k < 5; k++) {
      const fx = fx0 - dir * k * H * 0.035, fyk = fy + Math.sin(t * 2 + k) * H * 0.008 + (k % 3 - 1) * H * 0.014;
      ctx.fillStyle = "rgba(40,70,90,0.9)"; ell(ctx, fx, fyk, fs * 1.4, fs * 0.8);
      ctx.fillStyle = "#9ffcff"; ell(ctx, fx + dir * fs * 0.9, fyk - fs * 0.2, fs * 0.3, fs * 0.3);
    }
  }
  ctx.strokeStyle = "rgba(200,255,255,0.35)"; ctx.lineWidth = Math.max(1, H * 0.002);
  for (let i = 0; i < 18; i++) {
    const bx = (((i * 0.137 + skyX * 0.4) % 1) + 1) % 1 * W + Math.sin(t * 2 + i) * H * 0.01, by = hz - ((t * 0.05 * (1 + i % 3) + i * 0.071) % 1) * hz, br = H * (0.004 + (i % 4) * 0.002);
    ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.stroke();
  }
}

/* Far mountains: jagged peaks (with snow caps on snowy themes) that barely move. */
function peaks(ctx, W, H, hz, col, off, amp, caps) {
  const n = 6, sh = (((off * n) % 1) + 1) % 1, base = Math.floor(off * n), pts = [];
  for (let k = -1; k <= n + 1; k++) {
    const id = k + base, x = (k - sh) / n * W, h = amp * (0.55 + 0.45 * Math.abs(Math.sin(id * 2.17)));
    pts.push([x, hz - h], [x + W / n / 2, hz - h * (0.3 + 0.2 * Math.abs(Math.sin(id * 1.3)))]);
  }
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(pts[0][0], hz);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.lineTo(pts[pts.length - 1][0], hz); ctx.closePath(); ctx.fill();
  if (caps) {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < pts.length; i += 2) { const [x, y] = pts[i], s = (hz - y) * 0.25; poly(ctx, [x, y, x + s * 0.6, y + s, x - s * 0.6, y + s]); }
  }
}
/* Desert mesas: flat-topped rocks in the distance. */
function mesas(ctx, W, H, hz, col, off) {
  ctx.fillStyle = col;
  for (let k = -1; k <= 4; k++) {
    const x = (k / 3 - ((off * 3) % 1 + 1) % 1 / 3) * W, n = k + Math.floor(off * 3), w = W * (0.12 + 0.06 * Math.abs(Math.sin(n * 1.9))), h = H * (0.08 + 0.06 * Math.abs(Math.sin(n * 2.7)));
    poly(ctx, [x, hz, x + w * 0.15, hz - h, x + w * 0.85, hz - h, x + w, hz]);
    ctx.fillStyle = "rgba(0,0,0,0.12)"; poly(ctx, [x + w * 0.6, hz - h, x + w * 0.85, hz - h, x + w, hz, x + w * 0.7, hz]); ctx.fillStyle = col;
  }
}
/* A city skyline (Piqua in the distance); at night the windows are lit. */
function city(ctx, W, H, hz, col, off, night, t) {
  const bw = W / 14, sh = (((off * 14) % 1) + 1) % 1;
  for (let k = -1; k <= 15; k++) {
    const n = k + Math.floor(off * 14), h = H * (0.05 + 0.09 * Math.abs(Math.sin(n * 1.37)) + (n % 5 === 0 ? 0.05 : 0)), x = (k - sh) * bw, w = bw * (0.7 + 0.25 * Math.abs(Math.sin(n * 3.1)));
    ctx.fillStyle = col; ctx.fillRect(x, hz - h, w, h);
    if (night && w > 6) {
      for (let r = 0; r < Math.floor(h / (H * 0.018)); r++) for (let c = 0; c < 3; c++) {
        const lit = Math.sin(n * 7.3 + r * 3.7 + c * 1.9) > 0.1;
        if (!lit) continue;
        ctx.fillStyle = Math.sin(n + r + c) > 0.6 ? "#ffe9a8" : "#ffd36b";
        ctx.fillRect(x + w * (0.15 + c * 0.27), hz - h + H * 0.006 + r * H * 0.018, w * 0.14, H * 0.008);
      }
    }
  }
  void t;
}
/* 🎢 County Fair: a Ferris wheel turning slowly on the horizon (the cabins stay upright) */
function ferris(ctx, W, H, hz, off, t) {
  const r = H * 0.13, x = ((((0.72 - off) % 1) + 1) % 1) * W * 1.4 - W * 0.2, cy = hz - r - H * 0.035;
  if (x < -r * 2 || x > W + r * 2) return;
  ctx.strokeStyle = "#f2f5fa"; ctx.lineWidth = Math.max(1.5, H * 0.006);
  ctx.beginPath(); ctx.moveTo(x - r * 0.55, hz); ctx.lineTo(x, cy); ctx.lineTo(x + r * 0.55, hz); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, cy, r, 0, Math.PI * 2); ctx.stroke();
  const cols = ["#e8262b", "#ffd400", "#1f6fff", "#2fbf3a"], a0 = t * 0.25;
  ctx.lineWidth = Math.max(1, H * 0.003); ctx.beginPath();
  for (let k = 0; k < 8; k++) { const a = a0 + k * Math.PI / 4; ctx.moveTo(x, cy); ctx.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r); }
  ctx.stroke();
  for (let k = 0; k < 8; k++) { const a = a0 + k * Math.PI / 4, px = x + Math.cos(a) * r, py = cy + Math.sin(a) * r; ctx.fillStyle = cols[k % 4]; rr(ctx, px - H * 0.014, py, H * 0.028, H * 0.022, H * 0.006); }
  ctx.fillStyle = "#f2f5fa"; ell(ctx, x, cy, H * 0.01, H * 0.01);
}
/* 🦇 Haunted Hill: little bats flapping across the evening sky */
function bats(ctx, W, H, hz, skyX, t) {
  ctx.fillStyle = "#1a0d26";
  for (let i = 0; i < 5; i++) {
    const bx = (((t * 0.03 * (1 + i * 0.25) + i * 0.21 + skyX * 0.4) % 1.2) - 0.1) * W, by = hz * (0.18 + 0.1 * (i % 3)) + Math.sin(t * 2 + i * 1.7) * H * 0.02;
    const s = H * (0.016 + 0.004 * (i % 2)), f = Math.sin(t * 14 + i * 2) * s * 0.6;
    poly(ctx, [bx, by - s * 0.15, bx - s * 0.5, by - s * 0.3 - f, bx - s * 1.2, by - f * 1.2, bx - s * 0.7, by + s * 0.2, bx - s * 0.3, by + s * 0.1, bx, by + s * 0.3, bx + s * 0.3, by + s * 0.1, bx + s * 0.7, by + s * 0.2, bx + s * 1.2, by - f * 1.2, bx + s * 0.5, by - s * 0.3 - f]);
  }
}
/* 🤖 Robot Factory: saw-tooth roofs and smokestacks puffing on the horizon */
function factory(ctx, W, H, hz, col, off, t) {
  const bw = W / 8, sh = (((off * 8) % 1) + 1) % 1;
  for (let k = -1; k <= 9; k++) {
    const n = k + Math.floor(off * 8), x = (k - sh) * bw, h = H * (0.05 + 0.04 * Math.abs(Math.sin(n * 1.7))), w = bw * 0.8;
    ctx.fillStyle = col; ctx.fillRect(x, hz - h, w, h);
    for (let s = 0; s < 3; s++) poly(ctx, [x + s * w / 3, hz - h, x + s * w / 3, hz - h - H * 0.025, x + (s + 1) * w / 3, hz - h]);
    if (Math.abs(n) % 2 === 0) {
      const sx = x + w * 0.7, top = hz - h - H * 0.11; ctx.fillRect(sx, top, w * 0.09, H * 0.11);
      for (let p = 0; p < 3; p++) { const u = (t * 0.2 + p / 3 + Math.abs(n) * 0.13) % 1; ctx.fillStyle = `rgba(235,230,225,${0.5 * (1 - u)})`; ell(ctx, sx + w * 0.045 + u * W * 0.03, top - u * H * 0.08, H * (0.012 + u * 0.025), H * (0.01 + u * 0.02)); }
    }
  }
}
/* ✨ Crystal Caves: a rock ceiling with hanging stalactites; some hold twinkling gems */
function caveRoof(ctx, W, H, hz, off, t) {
  ctx.fillStyle = "#33265a"; ctx.fillRect(0, 0, W, H * 0.05);
  const n = 12, sh = (((off * n) % 1) + 1) % 1, base = Math.floor(off * n), wd = W / n * 0.75;
  for (let k = -1; k <= n + 1; k++) {
    const id = k + base, x = (k - sh) / n * W, len = H * (0.06 + 0.12 * Math.abs(Math.sin(id * 2.3)));
    ctx.fillStyle = Math.abs(id) % 2 ? "#33265a" : "#3d2e6a"; poly(ctx, [x - wd / 2, 0, x + wd / 2, 0, x + wd * 0.12, H * 0.04 + len * 0.6, x, H * 0.04 + len, x - wd * 0.15, H * 0.04 + len * 0.5]);
    if (Math.abs(id) % 3 === 0) {
      const g = 0.6 + 0.4 * Math.sin(t * 3 + id), gy = H * 0.04 + len * 0.35, s = H * 0.012;
      ctx.fillStyle = Math.abs(id) % 2 ? `rgba(60,242,255,${g})` : `rgba(255,110,235,${g})`;
      poly(ctx, [x, gy - s, x + s * 0.7, gy, x, gy + s, x - s * 0.7, gy]);
    }
  }
}
function hills(ctx, W, H, hz, col, off, amp, freq, seed) {
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(0, H);
  const step = W / 48;
  for (let x = 0; x <= W + step; x += step) {
    const u = (x / W + off) * Math.PI * 2 * freq;
    const y = hz - amp * (0.55 + 0.3 * Math.sin(u + seed) + 0.15 * Math.sin(u * 2.3 + seed * 2));
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
}

/* Power-up box: a spinning, color-changing block with a question mark and a soft glow. */
export function drawBox(ctx, x, y, w, t, ph = x * 0.01) {
  if (w < 2) return;
  ctx.fillStyle = "rgba(255,255,255,0.28)"; ell(ctx, x, y, w * 0.72, w * 0.72);
  const sx = 0.6 + 0.4 * Math.abs(Math.cos(t * 2.2 + ph)), s = w * 0.5;
  ctx.fillStyle = `hsl(${(t * 60) % 360}, 90%, 58%)`;   // a slow, gentle color cycle (never flashing)
  rr(ctx, x - s * sx, y - s, s * 2 * sx, s * 2, s * 0.35);
  ctx.strokeStyle = "#fff"; ctx.lineWidth = Math.max(1, w * 0.06); ctx.stroke();
  if (w > 14) { ctx.fillStyle = "#fff"; ctx.font = `900 ${Math.round(w * 0.7)}px system-ui,sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", x, y + w * 0.04); }
}

/* A boost ring floating in the sky (low-gravity worlds): fly through it for a speed boost. */
export function drawRing(ctx, x, y, w, t) {
  if (w < 3) return;
  const pulse = 1 + 0.06 * Math.sin(t * 6);
  ctx.lineWidth = Math.max(2, w * 0.09);
  ctx.strokeStyle = "rgba(60,242,255,0.35)"; ctx.beginPath(); ctx.ellipse(x, y, w * 0.55 * pulse, w * 0.62 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = Math.max(1.5, w * 0.05);
  ctx.strokeStyle = "#3cf2ff"; ctx.beginPath(); ctx.ellipse(x, y, w * 0.45, w * 0.52, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(x, y, w * 0.45, w * 0.52, 0, -2.4, -1.6); ctx.stroke();
}
