// 🌴 v1.45 the 3D worlds' rare friends (Dino Jungle's, and from v1.46 Toy Track World's and Cloud Kingdom's): the shapes of
// each (src/rare.js WILD says who comes when). Pure, no 3D library:
// src/toy/jungle-view.js builds the animal beside the road from this list, and scripts/wild-pics.mjs draws its sticker
// from the same list, so the book shows the friend the player saw.
// Each friend faces +z with its feet at y 0 (the flying one is lifted by `up`, over the ground or, in the sky, over the road's height). It is a list of groups that move on their
// own: { at, move, side, parts }. move: "leg" and "arm" swing, "wing" flaps, "head" turns to look at the player, "spin" turns
// round, "tail" and "spout" beat up and down. gait: how the whole friend goes ("rock", "hop", "march", or a run).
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
  // 🧸 v1.46 Toy Track World's four. A brown rocking horse with a red saddle, on two blue rockers
  horse: { up: 0, gait: "rock", groups: [
    ...both(s => [{ at: [s * 0.95, 0, 0], parts: Array.from({ length: 19 }, (_, k) => (k - 9) * 0.078).map(a => o(0, 5 - 4.75 * Math.cos(a), 5 * Math.sin(a), 0.26, 0.24, 0.62, "#2f7fe0", -a)) }]),
    ...both(s => [-1, 1].map(z => ({ at: [s * 0.8, 2.2, z * 1.35], parts: [o(0, -0.85, z * 0.22, 0.4, 1.3, 0.42, "#8a4a20", -z * 0.22), o(0, -1.75, z * 0.45, 0.42, 0.3, 0.5, "#4a2814")] }))),
    { at: [0, 0, 0], parts: [o(0, 3.35, 0, 1.12, 1.08, 2.1, "#b5652a"), o(0, 4.75, 1.75, 0.68, 1.5, 0.8, "#b5652a", 0.5), o(0, 3.95, -0.15, 1.02, 0.62, 0.95, "#e8262b"), o(0, 4.5, -0.85, 0.75, 0.36, 0.24, "#e8262b"),
      ...[0, 1, 2, 3, 4].map(k => o(0, 4.35 + k * 0.5, 0.85 + k * 0.2, 0.3, 0.46, 0.5, "#ffd54a")), o(0, 3.4, -2.35, 0.34, 1.15, 0.42, "#ffd54a", 0.5)] },
    { at: [0, 6.1, 2.5], move: "head", parts: [o(0, 0.1, 0, 0.82, 0.86, 0.9, "#b5652a"), o(0, -0.3, 0.95, 0.6, 0.56, 0.85, "#f0cf9e"), ...both(s => [c(s * 0.45, 0.72, -0.2, 0.26, 0.75, "#8a4a20", 0, -s * 0.2), o(s * 0.24, -0.2, 1.72, 0.1, 0.1, 0.08, INK)]), o(0, 0.95, 0.25, 0.32, 0.42, 0.5, "#ffd54a"), ...eyes(0.6, 0.28, 0.5, 0.32)] },
  ] },
  // a toy soldier who marches: a red coat, a tall black hat and a yellow wind-up key on his back
  soldier: { up: 0, size: 1.05, gait: "march", groups: [
    { at: [0, 0, 0], parts: [o(0, 3.15, 0, 1.12, 1.35, 0.85, "#e8262b"), o(0, 2.25, 0, 1.02, 0.42, 0.82, WHITE), ...[2.9, 3.4, 3.9].map(y => o(0, y, 0.82 - Math.abs(y - 3.15) * 0.18, 0.17, 0.17, 0.12, "#ffd400")),
      o(0, 3.2, -1.05, 0.14, 0.14, 0.5, "#ffb000"), ...both(s => [o(s * 0.5, 3.2, -1.5, 0.5, 0.42, 0.14, "#ffd400")])] },
    ...both(s => [{ at: [s * 0.5, 1.95, 0], move: "leg", side: s, parts: [o(0, -0.7, 0, 0.44, 1, 0.46, "#2b55c4"), o(0, -1.62, 0.2, 0.48, 0.32, 0.72, INK)] }]),
    ...both(s => [{ at: [s * 1.1, 4, 0], move: "arm", side: s, parts: [o(s * 0.12, -0.75, 0, 0.36, 1, 0.38, "#e8262b", 0, s * 0.12), o(0, -0.05, 0, 0.5, 0.26, 0.46, "#ffd400"), o(s * 0.24, -1.75, 0, 0.36, 0.36, 0.36, WHITE)] }]),
    { at: [0, 4.7, 0], move: "head", parts: [o(0, 0.5, 0, 0.9, 0.86, 0.86, "#ffcfa3"), o(0, 2.05, -0.05, 1.02, 1.15, 0.98, "#23232e"), o(0, 1.22, 0.36, 0.96, 0.13, 0.66, "#ffd400"), ...both(s => [o(s * 0.55, 0.25, 0.62, 0.2, 0.17, 0.12, "#ff8f8f")]), o(0, 0.4, 0.88, 0.15, 0.15, 0.14, "#f0a878"), ...[-1, 0, 1].map(k => o(k * 0.17, 0.04 + Math.abs(k) * 0.08, 0.84 - Math.abs(k) * 0.03, 0.12, 0.07, 0.08, "#8a2b2b")), ...eyes(0.36, 0.62, 0.72, 0.27)] },
  ] },
  // a toy plane with a face: a red body, blue wings and a turning propeller
  plane: { up: 3.8, size: 1.1, groups: [
    { at: [0, 0, 0], parts: [o(0, 0, -0.2, 0.98, 0.95, 2.5, "#ff3d3d"), o(0, -0.3, 0.1, 0.8, 0.7, 2, "#ffe9d6"), o(0, 0.82, -0.35, 0.62, 0.55, 0.85, "#bfe9ff"), o(0, 0.25, -2.45, 1.6, 0.16, 0.5, "#1f7cf0"), o(0, 0.95, -2.5, 0.16, 0.95, 0.55, "#ffd400"),
      ...both(s => [o(s * 0.6, -1.15, 0.7, 0.18, 0.45, 0.45, INK)])] },
    { at: [0, 0.1, 0.35], parts: [o(0, 0, 0, 4.1, 0.2, 0.85, "#1f7cf0"), ...both(s => [o(s * 3.3, 0.04, 0, 0.55, 0.22, 0.87, "#ffd400")])] },
    { at: [0, 0, 1.7], over: true, parts: [o(0, 0, 0, 0.88, 0.85, 0.7, "#ff3d3d"), ...eyes(0.5, 0.42, 0.42, 0.36), o(0, -0.42, 0.6, 0.34, 0.09, 0.1, "#8a1f1f")] },
    { at: [0, 0, 2.55], move: "spin", over: true, parts: [o(0, 0, 0, 0.2, 1.65, 0.1, "#ffb000", 0, 1.35), o(0, 0, 0.1, 0.28, 0.28, 0.3, "#ffd400")] },
  ] },
  // a green frog that jumps, with a yellow wind-up key on its back
  frog: { up: 0, size: 1.55, gait: "hop", groups: [
    { at: [0, 0, 0], parts: [o(0, 1.75, -0.2, 1.5, 1.25, 1.75, "#35b44a"), o(0, 1.45, 0.35, 1.2, 0.98, 1.4, "#d9f7a6"), ...[[-0.6, -0.7], [0.55, -0.9], [0, -0.1]].map(([x, z]) => o(x, 2.75, z, 0.34, 0.2, 0.34, "#1f8a35")), o(0, 3.2, -0.9, 0.14, 0.55, 0.14, "#ffb000"), ...both(s => [o(s * 0.46, 3.85, -0.9, 0.46, 0.42, 0.15, "#ffd400")])] },
    ...both(s => [{ at: [s * 1.35, 1.35, -1], move: "leg", side: 1, parts: [o(0, 0, 0, 0.55, 0.8, 1.05, "#2aa040", -0.5), o(s * 0.2, -1.05, 0.55, 0.55, 0.24, 0.95, "#ff9a2e")] }]),
    ...both(s => [{ at: [s * 1.05, 1.3, 1], move: "leg", side: -1, parts: [o(0, -0.35, 0, 0.32, 0.75, 0.34, "#2aa040"), o(s * 0.1, -1.05, 0.25, 0.46, 0.2, 0.52, "#ff9a2e")] }]),
    { at: [0, 2.7, 1], move: "head", parts: [o(0, 0, 0.1, 1.45, 0.9, 1.15, "#35b44a"), o(0, -0.3, 0.42, 1.22, 0.5, 0.95, "#d9f7a6"), ...both(s => [o(s * 0.78, 0.85, 0.25, 0.56, 0.58, 0.54, "#35b44a")]), o(0, -0.12, 1.28, 0.75, 0.08, 0.12, "#1c6b2b"), ...eyes(0.8, 0.98, 0.62, 0.42)] },
  ] },
  // ☁️ v1.46 Cloud Kingdom's four, which all fly. A pink pig with yellow wings (white ones read as clouds)
  pig: { up: 3.2, size: 1.05, groups: [
    { at: [0, 0, 0], parts: [o(0, 0, 0, 1.5, 1.35, 1.95, "#ff8fb8"), o(0, -0.35, 0.1, 1.2, 1.05, 1.6, "#ffc4da"), ...Array.from({ length: 9 }, (_, k) => k / 8).map(u => o(Math.sin(u * 8) * 0.32, 0.35 + Math.cos(u * 8) * 0.32, -1.95 - u * 0.75, 0.15, 0.15, 0.18, "#f0608f"))] },
    ...both(s => [-0.95, 0.95].map(z => ({ at: [s * 0.75, -0.95, z], move: "leg", side: s * Math.sign(z), parts: [o(0, -0.4, 0, 0.4, 0.62, 0.42, "#ff8fb8"), o(0, -0.88, 0.05, 0.38, 0.22, 0.4, "#b8446e")] }))),
    ...both(s => [{ at: [s * 0.9, 0.85, -0.75], move: "wing", side: s, parts: [o(s * 1.1, 0.35, 0, 1.35, 0.2, 0.75, "#ffe066", 0, s * 0.3), o(s * 1.75, 0.45, -0.55, 0.95, 0.17, 0.5, "#ffc23c", 0, s * 0.3), o(s * 1.0, 0.2, -0.75, 0.8, 0.16, 0.45, "#ffc23c", 0, s * 0.3)] }]),
    { at: [0, 0.55, 1.6], move: "head", parts: [o(0, 0.2, 0.1, 1.15, 1.05, 1, "#ff8fb8"), o(0, -0.02, 1.05, 0.56, 0.44, 0.4, "#f0608f"), ...both(s => [o(s * 0.2, 0, 1.42, 0.12, 0.17, 0.08, "#8a2b50"), c(s * 0.7, 0.85, 0.05, 0.42, 0.85, "#f0608f", 0.35, -s * 0.45)]), ...eyes(0.55, 0.52, 0.82, 0.3)] },
  ] },
  // a butterfly with four big orange and purple wings
  butterfly: { up: 5.4, lean: 0.9, size: 1.35, groups: [
    { at: [0, 0, 0], parts: [o(0, 0, -0.1, 0.4, 0.4, 1.45, "#5b2a86")] },
    ...both(s => [{ at: [s * 0.25, 0.15, 0.2], move: "wing", side: s, parts: [o(s * 1.35, 0, -1.15, 1.35, 0.1, 1.05, "#c23bd6"), o(s * 1.95, 0.05, 0.75, 1.95, 0.1, 1.25, "#ff7a1a"),
      o(s * 2.6, 0.05, 0.95, 0.62, 0.17, 0.55, "#ffe14d"), o(s * 1.25, 0.05, 0.6, 0.42, 0.17, 0.38, "#ffe14d"), o(s * 1.5, 0, -1.4, 0.5, 0.17, 0.46, "#ffd0f5")] }]),
    { at: [0, 0.2, 1.5], move: "head", parts: [o(0, 0.1, 0, 0.62, 0.6, 0.6, "#7a3fb5"), ...both(s => [...[0, 1, 2, 3].map(k => o(s * (0.25 + k * 0.14), 0.7 + k * 0.28, 0.1 + k * 0.1, 0.08, 0.2, 0.09, "#5b2a86")), o(s * 0.72, 1.75, 0.45, 0.2, 0.2, 0.2, "#ffd400")]), ...eyes(0.32, 0.22, 0.42, 0.24), o(0, -0.18, 0.56, 0.24, 0.07, 0.08, "#ffb3d9")] },
  ] },
  // a big blue whale that swims in the sky, with a white belly
  whale: { up: 3.6, size: 1.15, groups: [
    { at: [0, 0, 0], parts: [o(0, 0, 0.3, 1.75, 1.5, 2.5, "#2f49c8"), o(0, -0.45, 0.6, 1.5, 1.15, 2.2, "#f4f7ff"), ...[0, 1, 2].map(k => o(0, 0.15 + k * 0.22, -1.9 - k * 0.65, 1.05 - k * 0.28, 0.85 - k * 0.22, 0.9, "#2f49c8")),
      ...[-0.7, 0, 0.7].map(x => o(x * 1.2, -1.2, 1, 0.07, 0.35, 1.4, "#b9c6ea"))] },
    { at: [0, 0.75, -3.6], move: "tail", parts: both(s => [o(s * 0.85, 0.25, -0.35, 1.1, 0.22, 0.55, "#2438a0", 0, s * 0.3)]) },
    ...both(s => [{ at: [s * 1.55, -0.45, 0.7], move: "wing", side: s, parts: [o(s * 0.85, -0.2, -0.3, 1.15, 0.2, 0.6, "#2438a0", 0, -s * 0.2)] }]),
    { at: [0, 0, 0], over: true, parts: [...eyes(1.2, 0.25, 1.8, 0.34), o(0, 1.45, 0.7, 0.28, 0.12, 0.28, "#1b2a80")] },
    { at: [0, 1.55, 0.7], move: "spout", parts: [o(0, 0.45, 0, 0.16, 0.6, 0.16, "#8fe3ff"), ...both(s => [o(s * 0.35, 1.05, 0, 0.42, 0.18, 0.2, "#8fe3ff", 0, s * 0.4), o(s * 0.78, 0.85, 0, 0.18, 0.32, 0.18, "#8fe3ff")])] },
  ] },
  // a friendly green dragon with orange wings
  dragon: { up: 2.8, lean: 0.5, size: 1, groups: [
    { at: [0, 0, 0], parts: [o(0, 0, 0, 1.15, 1.15, 1.7, "#2fae5a"), o(0, -0.25, 0.2, 0.9, 0.95, 1.4, "#ffe98a"), ...[0, 1, 2, 3, 4].map(k => o(0, -0.1 + k * k * 0.07, -1.6 - k * 0.62, 0.72 - k * 0.12, 0.66 - k * 0.11, 0.62, "#2fae5a")), c(0, 1.1, -4.35, 0.5, 1, "#ff8a1f", -0.9),
      ...[0.7, -0.1, -0.9].map(z => c(0, 1 - Math.abs(z) * 0.12, z, 0.3, 0.75, "#ff8a1f", -0.2)), ...[0, 1, 2].map(k => c(0, 0.45 + k * 0.12, -1.8 - k * 0.7, 0.24, 0.55, "#ff8a1f", -0.3)), o(0, 0.95, 1.35, 0.62, 1.05, 0.66, "#2fae5a", 0.4)] },
    ...both(s => [-0.8, 0.9].map(z => ({ at: [s * 0.8, -0.7, z], move: "leg", side: s * Math.sign(z), parts: [o(0, -0.4, 0, 0.36, 0.62, 0.42, "#26984d"), o(0, -0.85, 0.2, 0.38, 0.2, 0.52, "#ffe98a")] }))),
    ...both(s => [{ at: [s * 0.7, 0.75, 0.1], move: "wing", side: s, parts: [f([[0, 0, 0.7], [s * 1.7, 0.1, 1.3], [s * 3.7, 0, 0.3], [s * 2.9, 0, -0.5], [s * 2.2, 0, -1.3], [s * 1.3, 0, -0.9], [0, 0, -1.2]], "#ff9a2e"), o(s * 1.0, 0.08, 1.02, 1.05, 0.15, 0.17, "#26984d", 0, 0), o(s * 2.7, 0.06, 0.82, 1.05, 0.13, 0.16, "#26984d")] }]),
    { at: [0, 1.95, 1.85], move: "head", parts: [o(0, 0.25, 0, 0.95, 0.88, 0.92, "#2fae5a"), o(0, -0.05, 0.9, 0.68, 0.5, 0.75, "#7fdc8f"), ...both(s => [o(s * 0.26, 0.2, 1.55, 0.1, 0.1, 0.08, INK), c(s * 0.45, 0.9, -0.35, 0.2, 0.95, "#ffe98a", -0.5, -s * 0.2)]), ...eyes(0.55, 0.62, 0.6, 0.36)] },
  ] },
};

/* turn a point of a part the way it is tipped: forward over x, then sideways over z */
export function tip([x, y, z], tx, tz) {
  const a = Math.cos(tx), b = Math.sin(tx), y1 = y * a - z * b, z1 = y * b + z * a, p = Math.cos(tz), q = Math.sin(tz);
  return [x * p - y1 * q, x * q + y1 * p, z1];
}
/* how tall a friend stands, from its shapes (its feet, or its lowest part, to its top) */
export const tallness = id => { const [lo, hi] = reach(id); return hi - lo; };
/* its lowest and its highest part, from where it stands or flies */
export function reach(id) {
  let lo = Infinity, hi = -Infinity;
  for (const g of SHAPES[id].groups) for (const p of g.parts) {
    const ys = p.k === "f" ? p.pts.map(q => q[1]) : p.k === "o" ? (() => { const h = Math.hypot(...[0, 1, 2].map(i => tip([0, 1, 2].map(j => j === i ? p.r[i] : 0), p.tx, p.tz)[1])); return [p.at[1] - h, p.at[1] + h]; })() : [p.at[1], p.at[1] + tip([0, p.r[1], 0], p.tx, p.tz)[1]];
    for (const y of ys) { lo = Math.min(lo, y + g.at[1]); hi = Math.max(hi, y + g.at[1]); }
  }
  const k = SHAPES[id].size || 1; return [lo * k, hi * k];
}
