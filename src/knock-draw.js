// 💥 Last Car Out (v1.48): the sign over each line, and the pictures of its first card. The rules are in src/knock.js.
// The sign is red and white slanted stripes with a burst in its middle, so it never reads as the finish line (checkers).
import { drawEmojiText } from "./emoji.js";

export function drawOutSign(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = "#ffffff"; ctx.fillRect(x, y, w, h);
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = "#e8262b";
  for (let k = -h; k < w + h; k += h * 1.1) { ctx.beginPath(); ctx.moveTo(x + k, y + h); ctx.lineTo(x + k + h * 0.55, y + h); ctx.lineTo(x + k + h * 1.25, y); ctx.lineTo(x + k + h * 0.7, y); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = "#10142a"; ctx.lineWidth = Math.max(1, h * 0.1); ctx.strokeRect(x, y, w, h);
  burst(ctx, x + w / 2, y + h / 2, h * 1.05);
}
export function burst(ctx, x, y, r) {
  for (const [c, k] of [["#10142a", 1.12], ["#ffd400", 1], ["#ff6b1a", 0.66], ["#ffffff", 0.32]]) {
    ctx.fillStyle = c; ctx.beginPath();
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2 - Math.PI / 2, q = r * k * (i % 2 ? 0.6 : 1); ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    ctx.closePath(); ctx.fill();
  }
}
/* one picture of the first card. kind: "line" (cars racing to the sign), "out" (the last car bursts), "win" (one car left, with the trophy) */
export function drawOutTip(ctx, W, H, kind, me, rivals, drawCar) {
  ctx.fillStyle = "#7fd0ff"; ctx.fillRect(0, 0, W, H * 0.45); ctx.fillStyle = "#5fd068"; ctx.fillRect(0, H * 0.45, W, H);
  ctx.fillStyle = "#6b6f78"; ctx.beginPath(); ctx.moveTo(W * 0.36, H * 0.45); ctx.lineTo(W * 0.64, H * 0.45); ctx.lineTo(W * 1.04, H); ctx.lineTo(-W * 0.04, H); ctx.closePath(); ctx.fill();
  const car = (def, x, y, w) => drawCar(ctx, W * x, H * y, W * w, def, { t: 0 });
  if (kind === "line") {
    ctx.fillStyle = "#10142a"; ctx.fillRect(W * 0.17, H * 0.1, 6, H * 0.62); ctx.fillRect(W * 0.83 - 6, H * 0.1, 6, H * 0.62);
    drawOutSign(ctx, W * 0.15, H * 0.08, W * 0.7, H * 0.2);
    car(rivals[0], 0.5, 0.58, 0.15); car(me, 0.4, 0.78, 0.25); car(rivals[2], 0.68, 0.98, 0.32);
  } else if (kind === "out") {
    car(rivals[0], 0.52, 0.56, 0.14); car(me, 0.3, 0.7, 0.24);
    drawOutSign(ctx, W * 0.3, H * 0.12, W * 0.4, H * 0.12); ctx.fillStyle = "#10142a"; ctx.fillRect(W * 0.31, H * 0.22, 4, H * 0.3); ctx.fillRect(W * 0.69 - 4, H * 0.22, 4, H * 0.3);
    burst(ctx, W * 0.68, H * 0.72, H * 0.4); car(rivals[2], 0.68, 0.98, 0.32);
  } else {
    ctx.font = `${Math.round(H * 0.42)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    drawEmojiText(ctx, "🏆", W * 0.5, H * 0.27); car(me, 0.5, 0.95, 0.42);
  }
}
