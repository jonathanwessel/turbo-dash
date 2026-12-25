// 🚚 The Coin Truck (v1.49): its load of coins on the classic road, and the pictures of its first card. The rules are in src/chase.js.
import { drawEmojiText } from "./emoji.js";

const coin = (ctx, x, y, r) => { for (const [c, k] of [["#8a5a00", 1.14], ["#ffd400", 1], ["#fff0a0", 0.5]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, r * k, r * k, 0, 0, Math.PI * 2); ctx.fill(); } };
/* the places of the coins in the truck, in truck widths from the middle of its box's rim: 3 for each part of the load */
export const HEAP = [[-0.3, 0.02], [0, 0.03], [0.3, 0.02], [-0.16, 0.09], [0.16, 0.09], [0, 0.13], [-0.36, 0.05], [0.36, 0.05], [0, 0.17], [-0.25, 0.14], [0.25, 0.14], [0.01, 0.2], [-0.13, 0.21], [0.12, 0.22], [0, 0.27]];
export const heapOf = load => HEAP.slice(0, Math.max(0, load) * 3);
/* how far a truck's highest coin (or its rim) stands over the ground, in truck widths: 0.6 to the top of its body, 0.3 to the rim */
export const truckTall = load => 0.9 + Math.max(0.02, ...heapOf(load).map(q => q[1] + 0.1));
/* the box's color: the roof's paint, or a shade of the car's own paint (v1.50, a truck the player owns can be painted). shade: from src/draw.js,
   which reads this file */
export const BOX = "#6a28d9", BOX_DARK = "#4c17a8", TRUCK_BODY = "#8a3cff";
export const boxColors = (def, shade) => def.roof ? [def.roof, shade(def.roof, -0.35)] : def.body === TRUCK_BODY ? [BOX, BOX_DARK] : [shade(def.body, -0.22), shade(def.body, -0.45)];
/* the box on the truck's back and what is left in it. top: the top of the body (0 is the ground, up is less) */
export function drawLoad(ctx, w, top, load, [box, dark] = [BOX, BOX_DARK]) {
  const rim = top - w * 0.3, bw = w * 0.52;
  ctx.fillStyle = "#2b1650"; ctx.fillRect(-bw, rim - w * 0.02, bw * 2, w * 0.1);
  for (const [x, y] of heapOf(load)) coin(ctx, x * w, rim - y * w + w * 0.02, w * 0.105);
  ctx.fillStyle = box; ctx.fillRect(-bw, rim + w * 0.03, bw * 2, w * 0.31);
  ctx.fillStyle = "#ffffff"; ctx.fillRect(-bw, rim + w * 0.03, bw * 2, w * 0.045);
  if (w > 20) { ctx.fillStyle = dark; for (const x of [-0.5, 0.44]) ctx.fillRect(x * w, rim + w * 0.075, w * 0.06, w * 0.265); coin(ctx, 0, rim + w * 0.2, w * 0.1); }
}
/* the coins that fly out of the truck after a bump, on both roads. (x, y): the truck's box on the screen, w: the truck's width there, age: race
   seconds since the bump. Each coin has its own way up and out, and falls */
export const SPILL = 0.9;
export function drawSpill(ctx, x, y, w, age) {
  if (!(age >= 0 && age < SPILL)) return 0;
  ctx.save(); ctx.globalAlpha *= Math.min(1, (SPILL - age) * 5);
  for (let i = 0; i < 12; i++) { const side = i % 2 ? 1 : -1, out = (0.35 + (i * 0.618 % 1) * 1.5) * side, up = 2.1 + (i * 0.381 % 1) * 1.3; coin(ctx, x + out * w * age * 1.5, y - (up * age - 3.1 * age * age) * w, w * 0.1); }
  ctx.restore(); return 12;
}
/* one picture of the first card. kind: "catch" (the truck ahead), "bump" (coins fly out), "win" (an empty truck and the trophy) */
export function drawChaseTip(ctx, W, H, kind, me, truck, drawCar) {
  ctx.fillStyle = "#7fd0ff"; ctx.fillRect(0, 0, W, H * 0.45); ctx.fillStyle = "#5fd068"; ctx.fillRect(0, H * 0.45, W, H);
  ctx.fillStyle = "#6b6f78"; ctx.beginPath(); ctx.moveTo(W * 0.36, H * 0.45); ctx.lineTo(W * 0.64, H * 0.45); ctx.lineTo(W * 1.04, H); ctx.lineTo(-W * 0.04, H); ctx.closePath(); ctx.fill();
  const car = (def, x, y, w) => drawCar(ctx, W * x, H * y, W * w, def, { t: 0 });
  if (kind === "catch") { car({ ...truck, load: 5 }, 0.6, 0.66, 0.26); car(me, 0.34, 0.97, 0.36); }
  else if (kind === "bump") {
    car({ ...truck, load: 3 }, 0.56, 0.78, 0.34);
    for (const [x, y, r] of [[0.14, 0.2, 9], [0.27, 0.42, 7], [0.3, 0.13, 7], [0.8, 0.13, 8], [0.92, 0.3, 9], [0.86, 0.52, 7], [0.1, 0.5, 6]]) coin(ctx, W * x, H * y, r * W / 160);
    car(me, 0.46, 0.99, 0.32);
  } else {   // the finish arch still ahead: the bumps must come before it
    ctx.fillStyle = "#10142a"; ctx.fillRect(W * 0.5, H * 0.14, 4, H * 0.36); ctx.fillRect(W * 0.94, H * 0.14, 4, H * 0.36);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = (i + j) % 2 ? "#10142a" : "#ffffff"; ctx.fillRect(W * 0.5 + i * (W * 0.44 + 4) / 12, H * (0.08 + j * 0.055), (W * 0.44 + 4) / 12 + 0.5, H * 0.055 + 0.5); }
    car({ ...truck, load: 0 }, 0.76, 0.84, 0.3); car(me, 0.28, 0.96, 0.4);
    ctx.font = `${Math.round(H * 0.36)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; drawEmojiText(ctx, "🏆", W * 0.24, H * 0.25);
  }
}
