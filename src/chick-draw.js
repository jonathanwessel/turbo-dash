// 🐧 v1.82 The baby penguin run's pictures: a chick, one that waits beside the ice, the tower on the car's roof, home at the finish, and the pictures of the first card. The rules are CHICK in src/icecream.js.
const INK = "#10142a", SCARF = ["#ff3b4e", "#ffd400", "#2fbf5b", "#ff7a1f", "#b04be0"];
const oval = (ctx, x, y, rx, ry, c, rot = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, 7); ctx.fill(); };
/* a penguin chick, h high, its feet at (x, yb): gray and fluffy with a bright scarf, so it is never one of the grown black ones beside the road. k: which scarf. up: flippers up and round eyes (it wobbles). rot: how far it leans */
export function drawChick(ctx, x, yb, h, k, { t = 0, up = false, sad = false, rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, yb); ctx.rotate(rot); ctx.scale(h, h);
  const flap = up ? 0.9 + Math.sin(t * 26 + k) * 0.35 : 0.15 + Math.sin(t * 5 + k) * 0.08;
  if (h > 9) for (const s of [-1, 1]) oval(ctx, s * 0.14, -0.03, 0.13, 0.06, "#ff9d00");
  const body = (grow, c, head) => { oval(ctx, 0, -0.36, 0.33 + grow, 0.35 + grow, c); oval(ctx, 0, -0.73, 0.26 + grow, 0.25 + grow, head); for (const s of [-1, 1]) oval(ctx, s * (0.33 + (up ? 0.07 : 0)), up ? -0.5 : -0.38, 0.09 + grow, 0.2 + grow, c, -s * flap * (up ? -1 : 1)); };
  body(0.045, INK, INK); body(0, "#a9b7cb", "#26324f");
  oval(ctx, 0, -0.31, 0.22, 0.24, "#e3eaf3");
  for (const s of [-1, 1]) oval(ctx, s * 0.105, -0.7, 0.13, 0.15, "#ffffff");
  if (h > 9) {
    ctx.fillStyle = SCARF[k % SCARF.length]; ctx.beginPath(); ctx.roundRect(-0.27, -0.56, 0.54, 0.11, 0.05); ctx.fill(); ctx.fillRect(0.08, -0.5, 0.11, 0.2);
    for (const s of [-1, 1]) oval(ctx, s * 0.1, -0.71, up ? 0.065 : 0.05, up ? 0.075 : 0.06, INK);
    ctx.fillStyle = "#ffb01f"; ctx.beginPath(); if (sad) { ctx.moveTo(-0.06, -0.59); ctx.lineTo(0, -0.67); ctx.lineTo(0.06, -0.59); } else { ctx.moveTo(-0.07, -0.66); ctx.lineTo(0.07, -0.66); ctx.lineTo(0, up ? -0.54 : -0.57); } ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
/* an igloo, w wide, the middle of its foot at (x, yb): home */
export function drawIgloo(ctx, x, yb, w) {
  const dome = (r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, yb, r, Math.PI, 0); ctx.closePath(); ctx.fill(); };
  dome(w * 0.54, INK); dome(w * 0.5, "#8fd0f5"); dome(w * 0.44, "#cdeaf9");
  ctx.strokeStyle = "#4a9bd8"; ctx.lineWidth = Math.max(1, w * 0.03); for (const f of [0.17, 0.32]) { const hw = Math.sqrt(0.2 - f * f) * w; ctx.beginPath(); ctx.moveTo(x - hw, yb - f * w); ctx.lineTo(x + hw, yb - f * w); ctx.stroke(); }
  ctx.fillStyle = "#12305c"; ctx.beginPath(); ctx.arc(x, yb, w * 0.2, Math.PI, 0); ctx.closePath(); ctx.fill();
}
/* home, beside the finish: an igloo h high with a grown penguin before it, arms up */
export function drawChickHome(ctx, x, yb, h, side, t = 0, drawSprite) {
  oval(ctx, x, yb, h * 0.75, h * 0.07, "rgba(0,0,0,0.2)"); drawIgloo(ctx, x, yb, h * 1.3); drawSprite(ctx, "penguin", x - side * h * 0.62, yb + h * 0.03 - Math.abs(Math.sin(t * 6)) * h * 0.06, h * 0.55, t, 0);
}
/* one that waits beside the ice, h high. want: it is the next one, with an igloo in a bubble (never smaller than `min`, and beside the chick when it would reach above `top`, where the race's own signs are) */
export function drawLostChick(ctx, x, yb, h, k, { t = 0, want = false, side = 1, min = 0, top = 0 } = {}) {
  const H = Math.max(h * 0.85, min * 1.3), hop = want ? Math.abs(Math.sin(t * 6)) * H * 0.14 : 0;
  oval(ctx, x, yb, H * 0.36, H * 0.06, "rgba(0,0,0,0.22)"); drawChick(ctx, x, yb - hop, H, k, { t, up: want, sad: true });
  if (!want) return;
  const r = Math.max(min, h * 0.3); let cy = yb - H * 1.12 - r * 1.35 - Math.abs(Math.sin(t * 5)) * r * 0.2; const low = cy - r < top; if (low) { cy = yb - H * 0.55; x += side * (H * 0.5 + r * 1.35); }
  ctx.lineJoin = "round"; ctx.lineWidth = Math.max(1.5, r * 0.16); ctx.strokeStyle = INK; ctx.fillStyle = "#ffe14d";   // yellow: a white bubble was lost on the snow
  ctx.beginPath(); if (low) { ctx.moveTo(x - side * r * 0.8, cy - r * 0.35); ctx.lineTo(x - side * r * 1.35, cy); ctx.lineTo(x - side * r * 0.8, cy + r * 0.35); } else { ctx.moveTo(x - r * 0.35, cy + r * 0.8); ctx.lineTo(x, cy + r * 1.35); ctx.lineTo(x + r * 0.35, cy + r * 0.8); } ctx.closePath(); ctx.stroke(); ctx.fill();
  ctx.beginPath(); ctx.arc(x, cy, r, 0, 7); ctx.stroke(); ctx.fill(); drawIgloo(ctx, x, cy + r * 0.38, r * 1.45);
}
/* the tower: chick i stands in row ROW[i], as wide as a car's roof below and one alone on top. Each row leans farther than the one under it. (cx, yb): the middle of the roof, pw: the car's width, sway: race.sway, 1 falls */
const ROW = [[0, -1], [0, 0], [0, 1], [1, -0.5], [1, 0.5], [2, -0.5], [2, 0.5], [3, -0.5], [3, 0.5], [4, 0]];
export const CHICK_H = 0.2;   // how high a chick there is, in car widths
export const towerSpot = (i, cx, yb, pw, sway) => { const [r, c] = ROW[i], a = -sway * 0.17 * r; return [cx + (c * 0.17 * Math.cos(a) + -sway * 0.032 * (r + 0.4) ** 1.7) * pw, yb - (r * 0.135 - c * 0.17 * Math.sin(-a)) * pw, a]; };
export function drawTower(ctx, cx, yb, pw, n, sway, t = 0) { const up = Math.abs(sway) > 0.55; for (let i = 0; i < n; i++) { const [x, y, rot] = towerSpot(i, cx, yb, pw, sway); drawChick(ctx, x, y - (up ? 0 : Math.abs(Math.sin(t * 4 + i)) * pw * 0.006), pw * CHICK_H, i, { t, up, rot }); } }
/* the race's own ▶ button with a finger that taps it (the short lines around it), r its radius */
function drawPress(ctx, x, y, r) {
  ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.fillStyle = "#4a6076"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = r * 0.16; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(x - r * 0.32, y - r * 0.5); ctx.lineTo(x + r * 0.55, y); ctx.lineTo(x - r * 0.32, y + r * 0.5); ctx.closePath(); ctx.fill();
  for (const a of [-2.5, -1.95, -1.4, -0.85, -0.3]) for (const [c, w] of [[INK, 0.3], ["#ffd400", 0.17]]) { ctx.strokeStyle = c; ctx.lineWidth = r * w; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4); ctx.lineTo(x + Math.cos(a) * r * 1.8, y + Math.sin(a) * r * 1.8); ctx.stroke(); }
  ctx.save(); ctx.translate(x + r * 0.15, y + r * 0.25); ctx.rotate(-0.35); for (const [c, g] of [[INK, r * 0.1], ["#ffd9b0", 0]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(-r * 0.24 - g, -g, r * 0.48 + g * 2, r * 1.2 + g * 2, r * 0.26); ctx.fill(); ctx.beginPath(); ctx.roundRect(-r * 0.3 - g, r * 0.75 - g, r * 1.05 + g * 2, r * 0.85 + g * 2, r * 0.3); ctx.fill(); } ctx.restore();
}
/* one picture of the first card. kind: "want" (one waits), "near" (the car beside one, three on the roof), "cone" (a tall tower that stands, and a finger that taps) */
export function drawChickTip(ctx, W, H, kind, me, drawCar, roof) {
  ctx.fillStyle = "#3f7fd0"; ctx.fillRect(0, 0, W, H * 0.45); ctx.fillStyle = "#f4faff"; ctx.fillRect(0, H * 0.45, W, H);
  ctx.fillStyle = "#8cc4e6"; ctx.beginPath(); ctx.moveTo(W * 0.38, H * 0.45); ctx.lineTo(W * 0.56, H * 0.45); ctx.lineTo(W * 0.8, H); ctx.lineTo(-W * 0.1, H); ctx.closePath(); ctx.fill();
  const def = { ...me, hat: "" }, car = (x, w, n, sway) => { drawCar(ctx, W * x, H * 0.97, W * w, def, { t: 0 }); drawTower(ctx, W * x, H * 0.97 - roof(def) * W * w, W * w, n, sway, 0); };
  if (kind === "want") drawLostChick(ctx, W * 0.72, H * 0.97, H * 0.5, 0, { want: true });
  else if (kind === "near") { car(0.34, 0.44, 3, 0); drawChick(ctx, W * 0.82, H * 0.95, H * 0.42, 3, { t: 0.1, up: true }); }
  else { car(0.32, 0.46, 9, 0); drawPress(ctx, W * 0.77, H * 0.56, H * 0.2); }   // the right way: a tall tower that stands, and a tap. With one falling beside the finger, a reader saw a picture to copy that was the mistake
}
