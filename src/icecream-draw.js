// 🍦 v1.77 The ice cream run's pictures: the scoops on the car's roof, a friend beside the road, a road cone, a scoop in the air, and the pictures of the first card. The rules are in src/icecream.js.
import { drawPet } from "./pet.js";
import { ICE } from "./icecream.js";

const INK = "#10142a", FLAVOR = ["#ff9ad5", "#fff3d6", "#8a5230", "#9fe8c8", "#ffd45c"];
const ball = (ctx, x, y, r, c) => { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, r * 1.14, 0, 7); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); if (r > 3) { ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.4, r * 0.24, 0, 7); ctx.fill(); } };
/* a tub with the scoops left in it: (x, yb) the middle of where it stands, w its width */
const SPOTS = [[-0.27, 0.34], [0.27, 0.34], [0, 0.36], [-0.14, 0.56], [0.14, 0.56]];
export const TUB_W = 0.62;
export function drawTub(ctx, x, yb, w, n) {
  for (let i = Math.min(n, ICE.show) - 1; i >= 0; i--) ball(ctx, x + SPOTS[i][0] * w, yb - SPOTS[i][1] * w, w * 0.15, FLAVOR[i]);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(x - w * 0.52, yb - w * 0.33); ctx.lineTo(x + w * 0.52, yb - w * 0.33); ctx.lineTo(x + w * 0.42, yb + w * 0.02); ctx.lineTo(x - w * 0.42, yb + w * 0.02); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? "#ffffff" : "#ff5fa8"; const a = -0.48 + i * 0.192, b = a + 0.193, k = 0.8; ctx.beginPath(); ctx.moveTo(x + a * w, yb - w * 0.3); ctx.lineTo(x + b * w, yb - w * 0.3); ctx.lineTo(x + b * k * w, yb - w * 0.01); ctx.lineTo(x + a * k * w, yb - w * 0.01); ctx.closePath(); ctx.fill(); }
}
/* an ice cream cone, its tip at (x, y), h high */
export function drawIceCone(ctx, x, y, h, flavor = 0) {
  ctx.lineJoin = "round"; ctx.lineWidth = Math.max(1.5, h * 0.09); ctx.strokeStyle = INK; ctx.fillStyle = "#e8a04a";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - h * 0.24, y - h * 0.56); ctx.lineTo(x + h * 0.24, y - h * 0.56); ctx.closePath(); ctx.stroke(); ctx.fill(); ball(ctx, x, y - h * 0.7, h * 0.28, FLAVOR[flavor % FLAVOR.length]);
}
/* a friend, h high, with feet at (x, yb). want: a bubble with an ice cream over the head (its radius is never under `min`, so it reads from far away). got: holds one and cheers */
export function drawIceFriend(ctx, x, yb, h, who, { t = 0, got = false, want = false, side = 1, min = 0, turn = 0 } = {}) {
  ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(x, yb, h * 0.36, h * 0.06, 0, 0, 7); ctx.fill();
  if (h < 8) { ctx.fillStyle = "#ffd9b3"; ctx.fillRect(x - h * 0.25, yb - h, h * 0.5, h); } else drawPet(ctx, x, yb, h, who, { t, cheer: 1 });
  if (got) drawIceCone(ctx, x - side * h * 0.44, yb - h * 0.3, h * 0.62, turn);
  if (!want) return;
  const r = Math.max(min, h * 0.34), tip = yb - h * 1.2, cy = tip - r * 1.35 - Math.abs(Math.sin(t * 5)) * r * 0.2;
  ctx.lineJoin = "round"; ctx.lineWidth = Math.max(1.5, r * 0.16); ctx.strokeStyle = INK; ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.moveTo(x - r * 0.35, cy + r * 0.8); ctx.lineTo(x, cy + r * 1.35); ctx.lineTo(x + r * 0.35, cy + r * 0.8); ctx.closePath(); ctx.stroke(); ctx.fill();
  ctx.beginPath(); ctx.arc(x, cy, r, 0, 7); ctx.stroke(); ctx.fill(); drawIceCone(ctx, x, cy + r * 0.72, r * 1.45, turn);
}
/* a road cone, w wide at its foot. turn: how far it has rolled over as it flies off */
export function drawRoadCone(ctx, x, yb, w, turn = 0) {
  ctx.save(); ctx.translate(x, yb - w * 0.6); ctx.rotate(turn); ctx.translate(0, w * 0.6);
  const p = (c, ...P) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(P[0] * w, P[1] * w); for (let i = 2; i < P.length; i += 2) ctx.lineTo(P[i] * w, P[i + 1] * w); ctx.closePath(); ctx.fill(); };
  p(INK, -0.56, 0.03, 0.56, 0.03, 0.56, -0.17, 0.38, -0.17, 0.13, -1.27, -0.13, -1.27, -0.38, -0.17, -0.56, -0.17);
  p("#ff6a00", -0.5, 0, 0.5, 0, 0.5, -0.12, -0.5, -0.12); p("#ff7a1a", -0.32, -0.14, 0.32, -0.14, 0.08, -1.22, -0.08, -1.22);
  p("#ffffff", -0.26, -0.42, 0.26, -0.42, 0.19, -0.7, -0.19, -0.7); ctx.restore();
}
/* a scoop on its way: from (x0, y0) to (x1, y1) in an arc, u 0 to 1 */
export function drawToss(ctx, x0, y0, x1, y1, u, r, flavor) { const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * r * 5; ball(ctx, x, y, r, FLAVOR[flavor % FLAVOR.length]); }

/* one picture of the first card. kind: "want" (a friend waits), "near" (the car beside a friend, who has one), "cone" (the car beside a road cone, all scoops still on it) */
export function drawIceTip(ctx, W, H, kind, me, drawCar) {
  ctx.fillStyle = "#7fd0ff"; ctx.fillRect(0, 0, W, H * 0.45); ctx.fillStyle = "#5fd068"; ctx.fillRect(0, H * 0.45, W, H);
  ctx.fillStyle = "#6b6f78"; ctx.beginPath(); ctx.moveTo(W * 0.38, H * 0.45); ctx.lineTo(W * 0.56, H * 0.45); ctx.lineTo(W * 0.8, H); ctx.lineTo(-W * 0.1, H); ctx.closePath(); ctx.fill();
  const car = (x, y, w, n = 5) => drawCar(ctx, W * x, H * y, W * w, { ...me, hat: "" }, { t: 0, scoops: n });
  if (kind === "want") drawIceFriend(ctx, W * 0.74, H * 0.97, H * 0.4, "kitten", { t: 0, want: true });
  else if (kind === "near") { car(0.36, 0.97, 0.38, 4); drawIceFriend(ctx, W * 0.82, H * 0.95, H * 0.5, "kitten", { t: 0.17, got: true, side: 1 }); }
  else { drawRoadCone(ctx, W * 0.2, H * 0.95, W * 0.2); car(0.58, 0.97, 0.4); }
}
