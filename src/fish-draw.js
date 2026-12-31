// 🐠 v1.79 The baby fish run's pictures: a baby fish that waits beside the road, the ones that swim along around the car, a sea urchin, and the pictures of the first card. The rules are FISH in src/icecream.js.
const INK = "#10142a", COLORS = [["#ff8a1f", "#ffffff"], ["#ffd93b", "#ff8a1f"], ["#ff6fb5", "#ffe1f0"], ["#9be36a", "#f4ffe0"], ["#ff6a5a", "#ffe08a"]], MUM = ["#2f6fe0", "#bfe4ff"];   // MUM: blue as no baby fish is, or the one at home looked like one more to catch
/* a baby fish, its middle at (x, y), w long. dir: 1 looks right. k: which color. sad: a mouth turned down (it is lost) */
export function drawBabyFish(ctx, x, y, w, k, { t = 0, dir = 1, sad = false } = {}) {
  const [body, stripe] = k < 0 ? MUM : COLORS[k % COLORS.length], wag = Math.sin(t * 11 + k * 1.7) * 0.12;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * w, w); ctx.lineJoin = "round"; ctx.lineWidth = 0.085; ctx.strokeStyle = INK; ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(-0.22, 0); ctx.lineTo(-0.52, -0.24 + wag); ctx.lineTo(-0.44, wag); ctx.lineTo(-0.52, 0.24 + wag); ctx.closePath(); ctx.stroke(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-0.12, -0.24); ctx.lineTo(0.02, -0.44); ctx.lineTo(0.2, -0.24); ctx.closePath(); ctx.stroke(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0.08, 0, 0.38, 0.3, 0, 0, 7); ctx.stroke(); ctx.fill();
  if (w > 9) {
    ctx.fillStyle = stripe; ctx.beginPath(); ctx.ellipse(-0.06, 0, 0.07, 0.27, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(0.25, -0.07, 0.115, 0, 7); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0.28, -0.06, 0.06, 0, 7); ctx.fill();
    ctx.lineWidth = 0.04; ctx.beginPath(); if (sad) ctx.arc(0.31, 0.19, 0.07, Math.PI * 1.1, Math.PI * 1.9); else ctx.arc(0.31, 0.08, 0.08, 0.2, Math.PI * 0.85); ctx.stroke();
  }
  ctx.restore();
}
/* a little house in a bubble: this one wants to go home */
function drawHome(ctx, x, y, r) {
  const p = (c, ...P) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + P[0] * r, y + P[1] * r); for (let i = 2; i < P.length; i += 2) ctx.lineTo(x + P[i] * r, y + P[i + 1] * r); ctx.closePath(); ctx.fill(); };
  p("#ffd98a", -0.46, 0, 0.46, 0, 0.46, 0.6, -0.46, 0.6); p("#e8453c", -0.72, 0.06, 0, -0.66, 0.72, 0.06); p("#7a4a2a", -0.15, 0.2, 0.15, 0.2, 0.15, 0.6, -0.15, 0.6);
}
/* home, beside the finish: the house of the bubbles, h high, and their mother, big and blue, before its door */
export function drawFishHome(ctx, x, yb, h, side, t = 0) {
  ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(x, yb, h * 0.6, h * 0.07, 0, 0, 7); ctx.fill();
  drawHome(ctx, x, yb - h * 0.47, h * 0.78); drawBabyFish(ctx, x - side * h * 0.05, yb - h * 0.3 - Math.sin(t * 4) * h * 0.04, h * 0.85, -1, { t, dir: -side });
}
/* one that waits beside the road, h high in all with the sand under it at (x, yb). want: it is the next one, with its bubble (never smaller than `min`, and beside the fish when it would reach above `top`, where the race's own signs are) */
export function drawLostFish(ctx, x, yb, h, k, { t = 0, want = false, side = 1, min = 0, top = 0 } = {}) {
  const y = yb - h * 0.55 - Math.sin(t * 3 + k) * h * 0.05, w = Math.max(h * 0.85, min * 1.3);
  ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(x, yb, h * 0.32, h * 0.05, 0, 0, 7); ctx.fill();
  drawBabyFish(ctx, x, y, w, k, { t, dir: -side, sad: true });
  if (!want) return;
  const r = Math.max(min, h * 0.3), hop = Math.abs(Math.sin(t * 5)) * r * 0.2; let cy = y - w * 0.45 - r * 1.35 - hop; const low = cy - r < top; if (low) { cy = y; x += side * (w * 0.6 + r * 1.2 + hop); }
  ctx.lineJoin = "round"; ctx.lineWidth = Math.max(1.5, r * 0.16); ctx.strokeStyle = INK; ctx.fillStyle = "#ffffff";
  ctx.beginPath(); if (low) { ctx.moveTo(x - side * r * 0.8, cy - r * 0.35); ctx.lineTo(x - side * r * 1.35, cy); ctx.lineTo(x - side * r * 0.8, cy + r * 0.35); } else { ctx.moveTo(x - r * 0.35, cy + r * 0.8); ctx.lineTo(x, cy + r * 1.35); ctx.lineTo(x + r * 0.35, cy + r * 0.8); } ctx.closePath(); ctx.stroke(); ctx.fill();
  ctx.beginPath(); ctx.arc(x, cy, r, 0, 7); ctx.stroke(); ctx.fill(); drawHome(ctx, x, cy, r);
}
/* where fish i swims beside a car pw wide that stands at (cx, yb): left and right in turns, three near and two farther out on each side. Never over the car: as an arch the ninth lay over the next fish to drive to */
const SPOTS = [[0.74, 4], [0.74, 22], [0.76, 41], [1, 13], [1, 29]];
export const schoolSpot = (i, cx, yb, pw, t = 0) => { const [r, d] = SPOTS[i >> 1], a = d * Math.PI / 180, s = i % 2 ? -1 : 1; return [cx + s * Math.cos(a) * pw * r + Math.sin(t * 2.3 + i) * pw * 0.012, yb - pw * 0.24 - Math.sin(a) * pw * r + Math.sin(t * 3.1 + i * 2) * pw * 0.02, -s]; };
export const SCHOOL_W = 0.2;   // how long a fish there is, in car widths
export function drawSchool(ctx, cx, yb, pw, n, t = 0) { for (let i = 0; i < n; i++) { const [x, y, dir] = schoolSpot(i, cx, yb, pw, t); drawBabyFish(ctx, x, y, pw * SCHOOL_W, i, { t, dir }); } }
/* a sea urchin on the road, w wide. turn: how far it has rolled as it flies off */
export function drawUrchin(ctx, x, yb, w, turn = 0) {
  ctx.save(); ctx.translate(x, yb - w * 0.45); ctx.rotate(turn); ctx.lineJoin = "round";
  const star = (R, r, c) => { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, q = (i % 2 ? r : R) * w; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fill(); };
  star(0.7, 0.36, "#ffffff"); star(0.63, 0.32, "#5a1f9e"); ctx.fillStyle = "#a24be0"; ctx.beginPath(); ctx.arc(0, 0, w * 0.31, 0, 7); ctx.fill();
  if (w > 12) for (const s of [-1, 1]) { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(s * w * 0.12, -w * 0.02, w * 0.09, 0, 7); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(s * w * 0.11, 0, w * 0.045, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = w * 0.045; ctx.beginPath(); ctx.moveTo(s * w * 0.22, -w * 0.18); ctx.lineTo(s * w * 0.04, -w * 0.1); ctx.stroke(); }
  ctx.restore();
}
/* one picture of the first card. kind: "want" (one waits), "near" (the car beside the road, fish around it), "cone" (the car at an urchin, and a sad fish swims off) */
export function drawFishTip(ctx, W, H, kind, me, drawCar) {
  ctx.fillStyle = "#1f8fc8"; ctx.fillRect(0, 0, W, H * 0.45); ctx.fillStyle = "#e6d29a"; ctx.fillRect(0, H * 0.45, W, H);
  ctx.fillStyle = "#4d6a80"; ctx.beginPath(); ctx.moveTo(W * 0.38, H * 0.45); ctx.lineTo(W * 0.56, H * 0.45); ctx.lineTo(W * 0.8, H); ctx.lineTo(-W * 0.1, H); ctx.closePath(); ctx.fill();
  const car = (x, w, n) => { drawCar(ctx, W * x, H * 0.97, W * w, me, { t: 0 }); drawSchool(ctx, W * x, H * 0.97, W * w, n); };
  if (kind === "want") drawLostFish(ctx, W * 0.7, H * 0.97, H * 0.5, 0, { want: true });
  else if (kind === "near") { car(0.36, 0.36, 4); drawBabyFish(ctx, W * 0.82, H * 0.66, H * 0.34, 4, { dir: -1 }); }
  else { car(0.64, 0.36, 4); drawUrchin(ctx, W * 0.3, H * 0.97, W * 0.23); drawBabyFish(ctx, W * 0.2, H * 0.32, H * 0.36, 0, { dir: -1, sad: true }); }
}
