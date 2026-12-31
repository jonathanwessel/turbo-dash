// 🧸 v1.83 The teddy run's flat pictures: a teddy, a bed, the bubble over the next one, the card on the Stunts tab, and the pictures of the first card. In the race they are 3D (src/toy/bear-view.js). The rules are BEAR in src/icecream.js.
const INK = "#10142a";
export const BOWS = ["#ff3b4e", "#ffd400", "#2f8fff", "#2fbf5b", "#b04be0"];
export const FUR = { fur: "#c07a3a", pale: "#f3d3a2", ink: "#1b1b26" };
const oval = (ctx, x, y, rx, ry, c, rot = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, 7); ctx.fill(); };
/* a teddy sitting, h high, its bottom at (x, yb). k: which bow. up: both arms up */
export function drawTeddy(ctx, x, yb, h, k, { up = false, rot = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, yb); ctx.rotate(rot); ctx.scale(h, h);
  const wave = up ? Math.sin(t * 9 + k) * 0.18 : 0, all = (g, c, pale) => {
    for (const s of [-1, 1]) { oval(ctx, s * 0.23, -0.93, 0.115 + g, 0.115 + g, c); oval(ctx, s * (up ? 0.33 : 0.3), up ? -0.52 : -0.3, 0.085 + g, 0.19 + g, c, s * (up ? 0.75 + wave : -0.45)); }
    oval(ctx, 0, -0.28, 0.27 + g, 0.28 + g, c); oval(ctx, 0, -0.7, 0.31 + g, 0.28 + g, c); for (const s of [-1, 1]) oval(ctx, s * 0.23, -0.09, 0.14 + g, 0.11 + g, pale);
  };
  all(0.045, INK, INK); all(0, FUR.fur, FUR.pale);
  for (const s of [-1, 1]) oval(ctx, s * 0.23, -0.93, 0.06, 0.06, FUR.pale);
  oval(ctx, 0, -0.26, 0.17, 0.18, FUR.pale); oval(ctx, 0, -0.62, 0.15, 0.12, FUR.pale);
  for (const s of [-1, 1]) oval(ctx, s * 0.13, -0.76, 0.042, 0.052, INK);
  oval(ctx, 0, -0.67, 0.055, 0.04, INK);
  if (h > 14) { ctx.fillStyle = BOWS[k % BOWS.length]; ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(0, -0.46); ctx.lineTo(s * 0.17, -0.55); ctx.lineTo(s * 0.17, -0.37); ctx.closePath(); } ctx.fill(); oval(ctx, 0, -0.46, 0.05, 0.05, "#ffffff"); }
  ctx.restore();
}
/* a bed seen from its side, w wide, its feet at (x, yb) */
export function drawBed(ctx, x, yb, w) {
  const box = (g, c, X, Y, W, H, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x + (X - g) * w, yb + (Y - g) * w, (W + g * 2) * w, (H + g * 2) * w, r * w); ctx.fill(); };
  const parts = g => { const c = q => g ? INK : q; box(g, c("#a8662c"), -0.5, -0.62, 0.11, 0.62, 0.05); box(g, c("#a8662c"), 0.39, -0.4, 0.11, 0.4, 0.05); box(g, c("#ffffff"), -0.4, -0.42, 0.28, 0.17, 0.07); box(g, c("#2f7fe0"), -0.17, -0.38, 0.58, 0.22, 0.07); box(g, c("#a8662c"), -0.42, -0.2, 0.86, 0.1, 0.02); };
  parts(0.035); parts(0); box(0, "#ffe14d", 0.02, -0.38, 0.07, 0.18, 0.01); box(0, "#ffe14d", 0.22, -0.38, 0.07, 0.18, 0.01);
}
/* the bubble over the teddy that comes next: a bed. (x, y) the tip of its tail, r its radius. top: nothing goes above this */
export function drawBedBubble(ctx, x, y, r, side = 0, top = 0) {
  let cy = y - r * 1.4; const low = cy - r < top; if (low) { cy = y + r * 0.8; x -= side * r * 2.2; }
  ctx.lineJoin = "round"; ctx.lineWidth = Math.max(1.5, r * 0.16); ctx.strokeStyle = INK; ctx.fillStyle = "#ffe14d"; ctx.beginPath();
  if (low) { ctx.moveTo(x + side * r * 0.8, cy - r * 0.35); ctx.lineTo(x + side * r * 1.35, cy); ctx.lineTo(x + side * r * 0.8, cy + r * 0.35); } else { ctx.moveTo(x - r * 0.35, cy + r * 0.8); ctx.lineTo(x, cy + r * 1.35); ctx.lineTo(x + r * 0.35, cy + r * 0.8); }
  ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.beginPath(); ctx.arc(x, cy, r, 0, 7); ctx.stroke(); ctx.fill(); drawBed(ctx, x, cy + r * 0.42, r * 1.45);
}
/* how the ten sit on a car, in rows like in a cinema: [sideways, up, back] in the 3D car's own units, over the roof (0, 0, 0 is its middle). The first four sit on the back, under the rear window: all on the roof they were so high that they hid the next one to drive to. BEAR_H: how high a teddy there is */
export const SEATS = [[-0.25, -0.42, 1.14], [0.25, -0.42, 1.14], [-0.75, -0.42, 1.14], [0.75, -0.42, 1.14], [0, 0, 0.6], [-0.5, 0, 0.6], [0.5, 0, 0.6], [-0.25, 0.3, 0.15], [0.25, 0.3, 0.15], [0.72, 0.3, 0.15]], BEAR_H = 0.6;
const row = (ctx, cx, roof, pw, n) => { const k = pw / 1.62; for (let i = n - 1; i >= 0; i--) { const [x, y] = SEATS[i]; drawTeddy(ctx, cx + x * k, roof - y * k, BEAR_H * k, i); } };
/* one picture of the first card, each on the toy road between its two walls. kind: "want" (one sits on the wall), "near" (the car close to one, three on the roof), "cone" (the car beside the wall with a clear gap to it) */
export function drawBearTip(ctx, W, H, kind, me, drawCar, roof) {
  ctx.fillStyle = "#bfe4ff"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#e6c79a"; ctx.fillRect(0, H * 0.46, W, H);
  const quad = (c, ...p) => { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < p.length; i += 2) ctx.lineTo(W * p[i], H * p[i + 1]); ctx.closePath(); ctx.fill(); };
  quad("#ff9a4d", 0.28, 0.46, 0.5, 0.46, 0.82, 1, -0.35, 1);   // the road, then the wall on its right: its inner side, dark, and its thick white top
  quad("#b8470a", 0.5, 0.46, 0.5, 0.4, 0.82, 0.62, 0.82, 1); quad("#e0661a", 0.92, 0.62, 0.92, 1, 0.82, 1, 0.82, 0.62); quad("#ffffff", 0.5, 0.4, 0.54, 0.4, 0.98, 0.62, 0.82, 0.62); quad("#e0661a", 0.82, 0.62, 1, 0.62, 1, 1, 0.82, 1);
  const def = { ...me, hat: "", pet: "" }, car = (x, w, n) => { drawCar(ctx, W * x, H * 0.97, W * w, def, { t: 0 }); row(ctx, W * x, H * 0.97 - roof(def) * W * w, W * w, n); };
  if (kind === "want") { drawTeddy(ctx, W * 0.86, H * 0.64, H * 0.42, 0, { up: true }); drawBedBubble(ctx, W * 0.6, H * 0.44, H * 0.18); }
  else if (kind === "near") { car(0.47, 0.42, 4); drawTeddy(ctx, W * 0.86, H * 0.64, H * 0.42, 2, { up: true }); }
  else {   // the gap: a green arrow with two heads
    car(0.24, 0.42, 7); const y = H * 0.84, a = W * 0.48, b = W * 0.76, s = H * 0.12; ctx.lineJoin = ctx.lineCap = "round";
    for (const [c, w] of [[INK, 0.12], ["#5dff6a", 0.06]]) { ctx.strokeStyle = c; ctx.lineWidth = H * w; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); for (const [x, d] of [[a, 1], [b, -1]]) { ctx.moveTo(x + d * s, y - s); ctx.lineTo(x, y); ctx.lineTo(x + d * s, y + s); } ctx.stroke(); }
  }
}
