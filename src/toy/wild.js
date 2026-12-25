// 🌴 v1.45 Dino Jungle's rare friends: the shapes of each (src/rare.js WILD says who comes when). Pure, no 3D library:
// src/toy/jungle-view.js builds the animal beside the road from this list, and scripts/wild-pics.mjs draws its sticker
// from the same list, so the book shows the friend the player saw.
// Each friend faces +z with its feet at y 0 (the flying one is lifted by `up`). It is a list of groups that move on their
// own: { at, move, side, parts }. move: "leg" and "arm" swing, "wing" flaps, "head" turns to look at the player.
// A part: o an oval [x, y, z, rx, ry, rz], c a cone that stands on [x, y, z] [r, h], f a flat shape (its corners). tx and
// tz tip an oval or a cone forward (over x) and then sideways (over z).
const o = (x, y, z, rx, ry, rz, col, tx = 0, tz = 0) => ({ k: "o", at: [x, y, z], r: [rx, ry, rz], col, tx, tz });
const c = (x, y, z, r, h, col, tx = 0, tz = 0) => ({ k: "c", at: [x, y, z], r: [r, h, r], col, tx, tz });
const f = (pts, col) => ({ k: "f", pts, col });
const both = fn => [-1, 1].flatMap(fn);
const INK = "#1b1b22", WHITE = "#ffffff";
const eyes = (x, y, z, r) => both(s => [o(s * x, y, z, r * 0.8, r, r * 0.8, WHITE), o(s * (x + r * 0.22), y, z + r * 0.5, r * 0.5, r * 0.62, r * 0.45, INK)]);

const rim = front => Array.from({ length: 10 }, (_, k) => (k + 0.5) / 10 * Math.PI * 2).filter(a => Math.cos(a) > -0.2 === front).map(a => c(Math.sin(a) * 1.02, 3, Math.cos(a) * 1.02, 0.44, 0.9, "#fff3d6"));

export const SHAPES = {
  // three horns and a big yellow collar
  trike: { up: 0, groups: [
    { at: [0, 0, 0], parts: [o(0, 2.35, 0, 1.4, 1.35, 2.2, "#e8553d"), o(0, 1.95, 0.1, 1.15, 1, 1.85, "#ffd9b8"), o(0, 2.15, -2.3, 0.65, 0.62, 1.2, "#e8553d", 0.15), o(0, 1.85, -3.4, 0.34, 0.32, 0.9, "#e8553d", 0.25),
      ...[-1.2, -0.3, 0.6].map(z => o(0, 3.55 - Math.abs(z + 0.2) * 0.18, z, 0.5, 0.22, 0.32, "#a8301f"))] },
    ...both(s => [-1.25, 1.2].map(z => ({ at: [s * 0.85, 1.7, z], move: "leg", side: s * Math.sign(z), parts: [o(0, -0.75, 0, 0.46, 0.95, 0.5, "#d1452f"), o(0, -1.45, 0.12, 0.5, 0.28, 0.58, "#a8301f")] }))),
    { at: [0, 2.9, 2], move: "head", parts: [o(0, 0.95, -0.1, 1.9, 1.65, 0.3, "#ffc93c", -0.3), o(0, 0.9, 0.08, 1.5, 1.3, 0.26, "#d96a1e", -0.3), ...[-1.2, -0.6, 0, 0.6, 1.2].map(a => c(Math.sin(a) * 1.75, 0.95 + Math.cos(a) * 1.5, -0.45, 0.26, 0.5, WHITE, -0.3, -a)),
      o(0, 0, 0.75, 0.95, 0.88, 1.15, "#e8553d"), o(0, -0.28, 1.75, 0.52, 0.45, 0.55, "#ffd9b8"), ...both(s => [c(s * 0.6, 0.55, 0.95, 0.3, 2.5, WHITE, 0.85)]), c(0, 0.3, 1.7, 0.28, 1.1, WHITE, 0.5), ...eyes(0.72, 0.22, 1.25, 0.32)] },
  ] },
  // it flies: wide pink wings, a long yellow beak and a crest
  ptero: { up: 6.5, groups: [
    { at: [0, 0, 0], parts: [o(0, 0, 0, 0.72, 0.7, 1.4, "#d6409f"), o(0, -0.18, 0.1, 0.56, 0.56, 1.15, "#ffd0ea"), ...both(s => [o(s * 0.35, -0.25, -1.6, 0.15, 0.15, 0.65, "#a52a78", -0.2)])] },
    ...both(s => [{ at: [s * 0.5, 0.2, 0.2], move: "wing", side: s, parts: [f([[0, 0, 0.8], [s * 2.5, 0.12, 1.1], [s * 4.3, 0, -0.5], [s * 3, 0, -1.1], [s * 1.7, 0, -2], [0, 0, -1.2]], "#ff8fd0"),
      o(s * 1.25, 0.08, 0.95, 1.35, 0.17, 0.2, "#d6409f"), o(s * 3.35, 0.06, 0.32, 1.15, 0.14, 0.18, "#d6409f", 0, 0), o(s * 2.45, 0.1, 1.1, 0.28, 0.26, 0.3, "#a52a78")] }]),
    { at: [0, 0.45, 1.2], move: "head", parts: [o(0, 0.3, 0.3, 0.82, 0.8, 0.92, "#d6409f"), c(0, 0.1, 0.9, 0.48, 2.3, "#ffc93c", 1.6), c(0, 0.75, -0.1, 0.42, 1.7, "#8a3ce0", -1), ...eyes(0.6, 0.55, 0.72, 0.4)] },
  ] },
  // a brown monkey with round ears and a curly tail
  monkey: { up: 0, size: 1.15, groups: [
    { at: [0, 0, 0], parts: [o(0, 1.95, 0, 0.88, 1.08, 0.78, "#9a5a2c"), o(0, 1.85, 0.34, 0.62, 0.82, 0.55, "#ffd9a8"),
      ...Array.from({ length: 15 }, (_, k) => k / 14).map(u => { const a = 0.4 + u * 4.6, r = 0.95 - 0.5 * u; return o(0, 2.05 - Math.cos(a) * r * 0.95, -1.5 - Math.sin(a - 1.2) * r, 0.17, 0.2, 0.2, "#7a4420"); }), o(0, 1.3, -0.85, 0.18, 0.2, 0.4, "#7a4420")] },
    ...both(s => [{ at: [s * 0.45, 1.15, 0], move: "leg", side: s, parts: [o(0, -0.5, 0, 0.32, 0.66, 0.34, "#7a4420"), o(0, -1, 0.2, 0.34, 0.18, 0.5, "#ffd9a8")] }]),
    ...both(s => [{ at: [s * 0.8, 2.6, 0.1], move: "arm", side: s, parts: [o(s * 0.3, -0.6, 0, 0.26, 0.85, 0.28, "#7a4420", 0, s * 0.3), o(s * 0.55, -1.35, 0, 0.3, 0.3, 0.3, "#ffd9a8")] }]),
    { at: [0, 3.2, 0.15], move: "head", parts: [o(0, 0.5, 0, 1.08, 0.98, 0.92, "#9a5a2c"), ...both(s => [o(s * 1.12, 0.6, -0.05, 0.42, 0.46, 0.24, "#9a5a2c"), o(s * 1.14, 0.6, 0.1, 0.26, 0.3, 0.18, "#ffb8a0")]),
      ...both(s => [o(s * 0.34, 0.66, 0.6, 0.42, 0.42, 0.4, "#ffd9a8")]), o(0, 0.2, 0.62, 0.72, 0.48, 0.52, "#ffd9a8"), o(0, 0.1, 1.08, 0.34, 0.1, 0.1, "#8a2b2b"), o(0, 0.4, 1.12, 0.14, 0.09, 0.08, INK), ...eyes(0.34, 0.74, 0.86, 0.25), o(0, 1.5, 0, 0.24, 0.3, 0.24, "#7a4420")] },
  ] },
  // a spotted egg on two legs, with a baby dinosaur looking out of its broken top and a bit of shell on its head
  egg: { up: 0, groups: [
    { at: [0, 0, 0], parts: [o(0, 2.3, 0, 1.4, 1.6, 1.4, "#fff3d6"), ...[[-0.75, 2.7, 1.0], [0.7, 1.9, 1.08], [1.22, 2.7, 0.25], [-1.28, 2, 0.2], [0.1, 2.95, 1.2], [-0.8, 2.6, -1], [0.75, 2, -1.1]].map(([x, y, z]) => o(x, y, z, 0.32, 0.36, 0.32, "#3cb4e8")), ...rim(false)] },
    { at: [0, 0, 0], over: true, parts: rim(true) },   // the front of the broken edge, before the baby's chin (the sticker draws it last)
    ...both(s => [{ at: [s * 0.6, 1.15, 0], move: "leg", side: s, parts: [o(0, -0.45, 0, 0.32, 0.62, 0.34, "#2fae5a"), o(0, -0.98, 0.25, 0.42, 0.2, 0.62, "#ff9a2e")] }]),
    { at: [0, 3.6, 0], move: "head", parts: [o(0, 0.45, 0.05, 0.86, 0.85, 0.86, "#4fce74"), o(0, 0.25, 0.75, 0.6, 0.44, 0.52, "#a8f0b4"), ...both(s => [o(s * 0.22, 0.42, 1.2, 0.07, 0.07, 0.06, INK)]), ...eyes(0.42, 0.78, 0.62, 0.32), c(0, 1.12, -0.15, 0.5, 0.55, "#e9cf96", -0.25, 0.2), ...[-0.35, 0.05, 0.45].map(q => c(0, 0.95 - q * 0.9, -0.62 - Math.abs(q) * 0.1, 0.2, 0.42, "#ff9a2e", -0.9 - q))] },
  ] },
};

/* turn a point of a part the way it is tipped: forward over x, then sideways over z */
export function tip([x, y, z], tx, tz) {
  const a = Math.cos(tx), b = Math.sin(tx), y1 = y * a - z * b, z1 = y * b + z * a, p = Math.cos(tz), q = Math.sin(tz);
  return [x * p - y1 * q, x * q + y1 * p, z1];
}
/* how tall a friend stands, from its shapes (its feet, or its lowest part, to its top) */
export function tallness(id) {
  let lo = Infinity, hi = -Infinity;
  for (const g of SHAPES[id].groups) for (const p of g.parts) {
    const ys = p.k === "f" ? p.pts.map(q => q[1]) : p.k === "o" ? (() => { const h = Math.hypot(...[0, 1, 2].map(i => tip([0, 1, 2].map(j => j === i ? p.r[i] : 0), p.tx, p.tz)[1])); return [p.at[1] - h, p.at[1] + h]; })() : [p.at[1], p.at[1] + tip([0, p.r[1], 0], p.tx, p.tz)[1]];
    for (const y of ys) { lo = Math.min(lo, y + g.at[1]); hi = Math.max(hi, y + g.at[1]); }
  }
  return (hi - lo) * (SHAPES[id].size || 1);
}
