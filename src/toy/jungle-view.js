// 🦕 Dino Jungle's look (M8): the ground, the trees, the volcano and the long-necked dinosaurs around the track, the mud
// on its road and the vines over it. ToyView (src/toy/view.js) builds these for a jungle track in place of the playroom.
// Bright flat colors and chunky shapes, like the rest of the game. Trees and bushes are instanced, so a whole jungle is
// a handful of draw calls.
import { isOut } from "../knock.js";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { std, canvasTex, rng, mergeStatic, balloonSize } from "./view.js";
import { toyPoint, BLOCKS, EGGS, DS, HW, VINE, LOGS, HERD, LIMIT, CAR_HW, limitAt, swingAt, herdAt, strollAt, strollBase, strollX, STROLL } from "./track.js";
import { SHAPES, reach } from "./wild.js";
import { wildOf } from "../rare.js";

const V = (a = 0, b = 0, c = 0) => new THREE.Vector3(a, b, c);
export const JUNGLE_BG = "#aee9f5", JUNGLE_NIGHT = "#2a2358";
const GATE_X = HW + 9;   // how far from the road's middle a vine's two trees stand (at HW + 6 a trunk filled the tilted view of a swing)

export function jungleland(scene, T) {
  const land = new THREE.Group(), r = rng(T.track.seed * 31);
  // the places kept clear: the herd's run, the river under each log bridge, and the view of a swing (no trunk close by)
  const lane = []; if (T.herd) for (let s = T.herd.s0; s < T.herd.s1; s += 5) { const p = toyPoint(T, s, T.herd.side * 8.8, 0); lane.push([p[0], p[2], 7]); }
  if (T.stroll) for (let s = T.stroll.s0; s < T.stroll.s1; s += 5) { const p = toyPoint(T, s, T.stroll.side * STROLL.x, 0); lane.push([p[0], p[2], 9]); }   // 🌴 v1.45 the rare friend's
  for (const b of T.bridges) { const c = toyPoint(T, (b.s0 + b.s1) / 2, 0, 0); for (let x = -90; x <= 90; x += 8) { const i = Math.floor((b.s0 + b.s1) / 2 / DS) % T.N, l = Math.hypot(T.fx[i], T.fz[i]); lane.push([c[0] - T.fz[i] / l * x, c[2] + T.fx[i] / l * x, (b.s1 - b.s0) / 2 + 2]); } }
  const near = (x, z, pad) => { for (const [lx, lz, w] of lane) if (Math.hypot(lx - x, lz - z) < w) return true; for (let i = 0; i < T.N; i += 12) if (Math.hypot(T.px[i] - x, T.pz[i] - z) < pad) return true; return false; };
  const swing = s => T.vines.some(v => s > v.s0 - 5 && s < v.s0 + VINE.reach + 30);
  // the ground: grass with darker round patches
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2200, 2200), std("#ffffff", { roughness: 0.95, map: canvasTex(256, 256, (c, w) => {
    c.fillStyle = "#6cc94f"; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#5fbb45" : "#79d45c"; c.beginPath(); c.arc(24 + (i * 83) % (w - 48), 24 + (i * 137) % (w - 48), 10 + (i * 7) % 13, 0, 7); c.fill(); }
  }, 26) }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; land.add(ground);

  // round trees and palms, many of them in a band beside the track so the road runs through the jungle, the rest far off
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const trunks = [], crowns = [[], []], leaves = [], bushes = [];
  const tree = (x, z, k) => {
    trunks.push([x, z, 1.5 * k, 17 * k]);
    crowns[r() < 0.5 ? 0 : 1].push([x, 19 * k, z, 8.5 * k, 6 * k], [x + 5 * k, 15.5 * k, z + 2 * k, 5.6 * k, 4.2 * k], [x - 4.5 * k, 16 * k, z - 3 * k, 6 * k, 4.4 * k]);
  };
  const palm = (x, z, k) => { trunks.push([x, z, 1.1 * k, 20 * k]); const a0 = r() * 6; for (let j = 0; j < 7; j++) leaves.push([x, 20 * k, z, a0 + j * Math.PI * 2 / 7, 9.5 * k]); };
  for (let s = 10; s < T.L; s += 13) for (const side of [-1, 1]) {
    const d = (swing(s) ? 25 : 17) + r() * 20, p = toyPoint(T, s, side * d, 0); if (near(p[0], p[2], 14)) continue;
    (r() < 0.62 ? tree : palm)(p[0], p[2], 0.75 + r() * 0.5);
  }
  for (let k = 0, tries = 0; k < 120 && tries < 900; tries++) { const x = (r() - 0.5) * 1100, z = (r() - 0.5) * 900; if (near(x, z, 34)) continue; (r() < 0.6 ? tree : palm)(x, z, 1 + r() * 0.9); k++; }
  for (let s = 4; s < T.L; s += 6) for (const side of [-1, 1]) { const p = toyPoint(T, s, side * (9 + r() * 6), 0); if (r() < 0.6 && !near(p[0], p[2], 7.5)) bushes.push([p[0], p[2], 1.3 + r() * 1.3]); }
  const inst = (geo, mat, list, put, shadow) => {
    if (!list.length) return; const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((it, k) => { put(it); im.setMatrixAt(k, m4); }); im.castShadow = shadow; im.receiveShadow = false; land.add(im);
  };
  inst(new THREE.CylinderGeometry(0.7, 1, 1, 8), std("#8a5a30", { roughness: 0.9 }), trunks, ([x, z, w, h]) => m4.compose(V(x, h / 2, z), q.identity(), V(w, h, w)), false);
  const ball = new THREE.SphereGeometry(1, 12, 9);
  crowns.forEach((list, k) => inst(ball, std(k ? "#2f9e44" : "#46b84e", { roughness: 0.9 }), list, ([x, y, z, w, h]) => m4.compose(V(x, y, z), q.identity(), V(w, h, w)), false));
  inst(ball, std("#3fae3a", { roughness: 0.9 }), bushes, ([x, z, w]) => m4.compose(V(x, w * 0.4, z), q.identity(), V(w * 1.3, w, w * 1.3)), false);
  // a palm leaf: a long flat diamond that hangs down from the top of its trunk
  const leaf = new THREE.BufferGeometry();
  leaf.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0.45, 0.12, 0.16, 0.45, 0.12, -0.16, 1, -0.45, 0], 3)); leaf.setIndex([0, 1, 2, 1, 3, 2]); leaf.computeVertexNormals();
  inst(leaf, std("#59c73f", { roughness: 0.8, side: THREE.DoubleSide }), leaves, ([x, y, z, a, len]) => m4.compose(V(x, y, z), q.setFromEuler(e.set(0, a, 0)), V(len, len, len)), false);

  { // a volcano far off, with a glowing top
    // on Volcano Night it is dark with bright lava running down it, and throws glowing rocks (jungleTick)
    const big = !!T.track.volcano, R = big ? 640 : 560, keep = big ? 380 : 240;
    let at = null; if (big) {   // where the most of the lap drives toward it, the first stretch above all
      let top = -1;
      for (let k = 0; k < 72; k++) {
        const x = Math.cos(k / 72 * Math.PI * 2) * R, z = Math.sin(k / 72 * Math.PI * 2) * R; if (near(x, z, keep)) continue;
        let n = 0; for (let i = 0; i < T.N; i += 10) { const dx = x - T.px[i], dz = z - T.pz[i]; if ((dx * T.fx[i] + dz * T.fz[i]) / Math.hypot(dx, dz) > 0.9) n += i * DS < 90 ? 5 : 1; }
        if (n > top) { top = n; at = [x, z]; }
      }
    } else for (let k = 0; k < 80 && !at; k++) { const a = r() * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R; if (!near(x, z, keep)) at = [x, z]; }
    if (big) { at ||= [0, -R]; land.userData.lava = lavaShow(land, at, r); }
    else if (at) {
      const hill = new THREE.Mesh(new THREE.CylinderGeometry(34, 190, 200, 24, 1, true), std("#8d6a55", { roughness: 1 })); hill.position.set(at[0], 98, at[1]); land.add(hill);
      const lava = new THREE.Mesh(new THREE.CylinderGeometry(35, 62, 36, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#ff7a1a", fog: false })); lava.position.set(at[0], 181, at[1]); land.add(lava);
      for (const [dx, y, w] of [[0, 214, 26], [16, 240, 34], [-8, 270, 42]]) { const puff = new THREE.Mesh(ball, std("#ffffff", { roughness: 1 })); puff.position.set(at[0] + dx, y, at[1]); puff.scale.set(w, w * 0.7, w); land.add(puff); }
    }
  }
  const lavaRocks = land.userData.lava?.rocks; if (lavaRocks) land.remove(lavaRocks);   // it moves, so it stays out of the merge
  mergeStatic(land);
  if (lavaRocks) land.add(lavaRocks);
  const dinos = [];   // long-necked dinosaurs that look over the trees at the race; their necks sway (jungleTick)
  const cols = [["#4aa3df", "#bfe6ff"], ["#ff9a3d", "#ffe0b0"], ["#b06be0", "#ecd3ff"]];
  for (let s = 60, k = 0; s < T.L - 30 && k < 6; s += T.L / 6.5) {
    let put = null;
    for (let d = 0; d < 60 && !put; d += 6) for (const side of k % 2 ? [1, -1] : [-1, 1]) { const p = toyPoint(T, s + d, side * 21, 0); if (!put && !near(p[0], p[2], 18)) put = [p, s + d]; }
    if (!put) continue;
    const g = longNeck(...cols[k % 3]), look = toyPoint(T, put[1] - 30, 0, 0);   // it faces the cars that come
    g.position.set(put[0][0], 0, put[0][2]); g.lookAt(look[0], 0, look[2]); land.add(g); dinos.push(g); k++;
  }
  land.userData.dinos = dinos;
  scene.add(land);
  return land;
}

/* 🗻 v1.43 the volcano of Volcano Night: a dark hill with lava running down it and rocks of lava flying from its top */
function lavaShow(land, [x, z], r) {
  const glow = c => new THREE.MeshBasicMaterial({ color: c, fog: false, toneMapped: false }), H = 210, R0 = 36, R1 = 190;
  const hill = new THREE.Mesh(new THREE.CylinderGeometry(R0, R1, H, 28, 1, true), new THREE.MeshBasicMaterial({ color: "#4a2f55", fog: false })); hill.position.set(x, H / 2 - 2, z); land.add(hill);
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(R0 + 1, R0 + 11, 14, 28, 1, true), glow("#ffb52e")); lip.position.set(x, H - 8, z); land.add(lip);
  // streams of lava: wavy bands that lie on the hill's side, wider toward the ground
  const pos = [], n = 9;
  for (let k = 0; k < n; k++) {
    const a0 = k / n * Math.PI * 2 + r() * 0.4, end = 0.45 + r() * 0.5, w0 = 0.09 + r() * 0.05, at = (u, side) => { const a = a0 + 0.12 * Math.sin(u * 9 + k) + side * w0 * (1 - 0.45 * u), rad = R0 + (R1 - R0) * u + 1.5; return [x + Math.cos(a) * rad, H - 2 - H * u, z + Math.sin(a) * rad]; };
    for (let j = 0; j < 14; j++) { const u = j / 14 * end, v = (j + 1) / 14 * end, a = at(u, -1), b = at(u, 1), c = at(v, -1), d = at(v, 1); pos.push(...a, ...b, ...c, ...b, ...d, ...c); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  const streams = new THREE.Mesh(geo, glow("#ff6a1a")); streams.material.side = THREE.DoubleSide; land.add(streams);
  const rocks = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), glow("#ffa726"), 26); rocks.frustumCulled = false; land.add(rocks);
  return { rocks, x, z, top: H, seeds: Array.from({ length: 26 }, () => [r() * Math.PI * 2, 14 + r() * 34, 44 + r() * 34, r(), 3 + r() * 4]) };
}

/* 🪵 v1.43 the log bridges: planks across the road, a big log along each edge that narrows it (where limitAt stops a car),
   and a river with stones on the ground under it */
export function logBridges(T) {
  if (!T.bridges?.length) return null;
  const grp = new THREE.Group(), bark = std("#8a5a30", { roughness: 0.9 }), cut = std("#f0cf98", { roughness: 0.8 }), plank = [std("#c08a4e", { roughness: 0.9 }), std("#a97439", { roughness: 0.9 })], stone = std("#9aa3ad", { roughness: 0.9 });
  const LR = 0.85, UP = V(0, 1, 0);
  for (const b of T.bridges) {
    const r = rng(b.id * 71 + T.track.seed), a = b.s0 - LOGS.ease, e = b.s1 + LOGS.ease, P = (s, x, h) => V(...toyPoint(T, s, x, h));
    for (let s = b.s0 - 1, k = 0; s < b.s1 + 1; s += 1.7, k++) {   // round planks, side by side
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 2 * HW - 0.1, 8), plank[k % 2]), i = Math.floor(s / DS) % T.N;
      m.position.copy(P(s, 0, -0.68)); m.quaternion.setFromUnitVectors(UP, V(T.rx[i], T.ry[i], T.rz[i])); m.receiveShadow = true; grp.add(m);
    }
    for (const side of [-1, 1]) {   // each edge's log: pieces along the line a car's wheels touch
      const x = s => side * (limitAt(T, s) + CAR_HW + 0.15 + LR), pts = []; for (let s = a + 3; s <= e - 3; s += 3) pts.push(P(s, x(s), LR * 0.75));
      for (let k = 0; k + 1 < pts.length; k++) {
        const d = pts[k + 1].clone().sub(pts[k]), len = d.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(LR, LR, len * 1.03, 12), bark);
        m.position.copy(pts[k]).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); m.castShadow = true; grp.add(m);
      }
      for (const [q, w] of [[0, 1], [pts.length - 1, pts.length - 2]]) {   // the pale cut ends
        const d = pts[q].clone().sub(pts[w]).normalize(), m = new THREE.Mesh(new THREE.CylinderGeometry(LR * 1.02, LR * 1.02, 0.3, 14), cut);   // as wide as the log, or its end read as a hollow pipe
        m.position.copy(pts[q]).addScaledVector(d, 0.05); m.quaternion.setFromUnitVectors(UP, d); grp.add(m);
      }
    }
    // the river: a wavy blue band across, under the bridge, with a pale edge
    const i = Math.floor((b.s0 + b.s1) / 2 / DS) % T.N, l = Math.hypot(T.fx[i], T.fz[i]), fw = V(T.fx[i] / l, 0, T.fz[i] / l), rt = V(-fw.z, 0, fw.x), mid = P((b.s0 + b.s1) / 2, 0, 0).setY(0), half = (b.s1 - b.s0) / 2 - 4;
    for (const [w, h, c] of [[half + 1.6, 0.05, "#e8d49a"], [half, 0.09, "#3fb4ee"], [half * 0.25, 0.12, "#8fdcff"]]) {
      const pos = []; for (let k = -12; k < 12; k++) { const at = (u, s) => mid.clone().addScaledVector(rt, u * 8).addScaledVector(fw, s * w + 2.4 * Math.sin(u * 0.8 + b.id)).setY(h).toArray(); pos.push(...at(k, -1), ...at(k + 1, -1), ...at(k, 1), ...at(k + 1, -1), ...at(k + 1, 1), ...at(k, 1)); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
      grp.add(new THREE.Mesh(g, std(c, { roughness: 0.3, side: THREE.DoubleSide })));
    }
    for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 7), stone), w = 0.9 + r() * 1.1; m.position.copy(mid).addScaledVector(rt, (k % 2 ? 1 : -1) * (8 + r() * 24)).addScaledVector(fw, (r() - 0.5) * half * 1.4); m.scale.set(w * 1.3, w * 0.8, w); grp.add(m); }
  }
  mergeStatic(grp);
  return grp;
}

/* 👣 v1.43 the herd: small dinosaurs that run on two legs beside the road (placeHerd puts them where herdAt says) */
export function herdMeshes(T) {
  if (!T.herd) return null;
  const grp = new THREE.Group(), r = rng(T.track.seed * 13), looks = [["#ff8a2a", "#ffe0a8", "#c2410c"], ["#3fb0e8", "#d2f1ff", "#1f5fae"], ["#a65be0", "#ecd3ff", "#6a2fa8"], ["#ffd21a", "#fff6c8", "#d97a00"], ["#ff6fa8", "#ffe0ee", "#b8336a"], ["#28c4a0", "#d0fff0", "#0f7a63"]];
  const runners = Array.from({ length: HERD.n }, (_, k) => {
    const g = runner(...looks[k % looks.length]); g.scale.setScalar(k % 3 === 2 ? 1.4 : 1.9); grp.add(g);
    return { g, x: HERD.x[0] + (HERD.x[1] - HERD.x[0]) * (k % 2 ? 0.75 + r() * 0.25 : r() * 0.3), back: k * HERD.back, ph: r() * 6 };
  });
  return { grp, runners };
}
function runner(col, belly, spots) {
  const g = new THREE.Group(), body = new THREE.Group(), skin = std(col, { roughness: 0.7 }), pale = std(belly, { roughness: 0.7 }), dark = std(spots, { roughness: 0.7 }), ink = std("#1b1b22"), white = std("#ffffff"), ball = new THREE.SphereGeometry(1, 12, 9);
  const add = (x, y, z, a, b, c, m = skin, rx = 0) => { const o = new THREE.Mesh(ball, m); o.position.set(x, y, z); o.scale.set(a, b, c); o.rotation.x = rx; o.castShadow = true; body.add(o); };
  add(0, 1.55, 0, 0.62, 0.68, 0.95); add(0, 1.42, 0.24, 0.48, 0.55, 0.78, pale);
  for (let k = 0; k < 5; k++) add(0, 1.6 + k * 0.1, -0.8 - k * 0.42, 0.44 - k * 0.075, 0.42 - k * 0.07, 0.42);   // the tail, held up
  add(0, 2.15, 0.72, 0.36, 0.62, 0.38, skin, 0.35); add(0, 2.78, 1.05, 0.5, 0.46, 0.55); add(0, 2.66, 1.55, 0.36, 0.28, 0.48); add(0, 2.52, 1.5, 0.3, 0.16, 0.42, pale);
  for (const s of [-1, 1]) { add(s * 0.36, 3.02, 1.2, 0.2, 0.24, 0.2, white); add(s * 0.42, 3.04, 1.34, 0.11, 0.14, 0.1, ink); add(s * 0.5, 1.75, 0.85, 0.11, 0.11, 0.34, skin, 0.5); }
  for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.2 - k * 0.015, 0.42, 4), dark); c.position.set(0, [3.3, 2.75, 2.35, 2.1, 1.98][k], [0.85, 0.42, 0.05, -0.5, -1.05][k]); c.rotation.x = -0.4; body.add(c); }
  mergeStatic(body); g.add(body);
  const legs = [-1, 1].map(s => { const leg = new THREE.Group(); leg.position.set(s * 0.42, 1.35, -0.05); const th = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.17, 1.25, 8), skin), ft = new THREE.Mesh(ball, dark); th.position.y = -0.55; ft.position.set(0, -1.2, 0.2); ft.scale.set(0.24, 0.14, 0.42); th.castShadow = true; leg.add(th, ft); g.add(leg); return leg; });
  g.userData = { body, legs };
  return g;
}
const hP = V(), hQ = V();
/* where runner k's feet are on the ground, for a car at race distance dist (null while the herd is far away) */
export function runnerAt(T, dist, o, out = V()) {
  const h = herdAt(T, dist); if (!h || h.ahead > 190 || h.ahead < -60) return null;
  const s = h.s - o.back, at = toyPoint(T, s, T.herd.side * o.x, 0); return out.set(at[0], 0, at[2]);
}
export function placeHerd(hm, T, race, t) {
  const p = race.player, h = herdAt(T, p.dist);
  for (const o of hm.runners) {
    const at = runnerAt(T, p.dist, o, hP); o.g.visible = !!at; if (!at) continue;
    const go = h.going || h.u >= HERD.run && race.state === "race" && h.u < HERD.run + 60, w = t * 15 + o.ph, step = Math.sin(w);
    const next = toyPoint(T, h.s - o.back + 2, T.herd.side * o.x, 0);
    o.g.position.set(at.x, go ? 0.55 * Math.abs(Math.cos(w)) : 0.05 * Math.sin(t * 3 + o.ph) + 0.05, at.z); o.g.lookAt(hQ.set(next[0], o.g.position.y, next[2]));
    const [a, b] = o.g.userData.legs; a.rotation.x = go ? step * 1.05 : 0; b.rotation.x = go ? -step * 1.05 : 0; o.g.userData.body.rotation.x = go ? 0.1 + 0.07 * Math.cos(w * 2) : 0;
  }
}

/* 🌴 v1.45 a rare friend, built from its shapes (src/toy/wild.js): a mesh per color for each group that moves on its own */
export function wildMesh(id, night = false) {
  const g = new THREE.Group(), S = SHAPES[id], ball = new THREE.SphereGeometry(1, 16, 12), mats = new Map(), moving = [];
  const mat = (c, flat) => { const k = c + flat; if (!mats.has(k)) mats.set(k, std(c, { roughness: 0.7, side: flat ? THREE.DoubleSide : THREE.FrontSide, emissive: night ? c : "#000000", emissiveIntensity: night ? 0.75 : 0 })); return mats.get(k); };
  for (const q of S.groups) {
    const grp = new THREE.Group(); grp.position.set(...q.at);
    for (const p of q.parts) {
      let m;
      if (p.k === "f") {
        const pos = []; for (let k = 1; k + 1 < p.pts.length; k++) pos.push(...p.pts[0], ...p.pts[k], ...p.pts[k + 1]);
        const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); m = new THREE.Mesh(geo, mat(p.col, true));
      } else {
        m = new THREE.Mesh(p.k === "o" ? ball : new THREE.ConeGeometry(p.r[0], p.r[1], 10).translate(0, p.r[1] / 2, 0), mat(p.col, false));
        m.position.set(...p.at); if (p.k === "o") m.scale.set(...p.r); m.rotation.set(p.tx, 0, p.tz, "ZYX");   // over x first, then z, like tip()
      }
      m.castShadow = true; grp.add(m);
    }
    mergeStatic(grp); g.add(grp); if (q.move) moving.push({ g: grp, move: q.move, side: q.side || 1 });
  }
  g.userData = { up: S.up, gait: S.gait, lean: S.lean || 0.32, foot: reach(id)[0] * WILD_SIZE - (S.lean > 0.6 ? 2.5 : 0), top: Math.max(S.up ? 3.5 : 7.8, reach(id)[1] * WILD_SIZE + 0.6 + (S.gait === "hop" ? 1.5 : 0)), moving, id }; g.scale.setScalar(WILD_SIZE * (S.size || 1));
  return g;
}
export const WILD_SIZE = 1.5;
const wP = V(), wQ = V();
/* it waits and looks at the car, then runs along with its side to the player and its head turned to them */
export function placeWild(g, T, race, t) {
  const p = race.player, h = strollAt(T, p.dist), side = T.stroll.side, on = h.ahead < 190 && h.ahead > -40; g.visible = on; if (!on) return;
  const go = h.going, d = g.userData, w = t * (d.gait === "hop" ? 6 : d.gait === "march" ? 9 : d.id === "trike" ? 11 : 15), k = go ? Math.min(1, h.u / 10) : h.u > 0 ? 1 : 0;   // k: how far it has turned from the car to the road ahead
  const me = wildOf(d.id), x = strollX(me), at = toyPoint(T, h.s, side * x, 0), next = toyPoint(T, h.s + 2, side * x, 0);
  const lift = d.gait === "hop" ? 2.6 * Math.abs(Math.sin(w)) : d.gait === "rock" ? 0 : (d.gait === "march" ? 0.25 : 0.5) * Math.abs(Math.cos(w));
  const y = strollBase(T, h.s, me) + (d.up ? d.up + 0.5 * Math.sin(t * 2.4) : go ? lift : 0);
  g.position.set(at[0], y, at[2]); g.lookAt(wQ.set(next[0], y, next[2]));
  g.rotateY(side * (Math.PI - 0.35 - (Math.PI - 1.35) * k));   // from facing the car to half across the road
  if (d.up) { g.rotateZ(-side * d.lean * k); g.rotateX(0.55 * (1 - k)); }   // the flying one leans, so its wings show and not only their edge
  if (d.gait === "rock") g.rotateX(0.24 * Math.sin(t * (go ? 8 : 3)));   // on its rockers, a little while it waits too
  for (const m of d.moving) {
    if (m.move === "spin") m.g.rotation.z = t * 22;
    else if (m.move === "tail") m.g.rotation.x = 0.4 * Math.sin(t * 5);
    else if (m.move === "spout") m.g.scale.setScalar(0.8 + 0.3 * Math.sin(t * 6));
    else if (m.move === "leg" && d.gait === "hop") m.g.rotation.x = go ? 0.7 * m.side * Math.abs(Math.sin(w)) : 0;
    else if (m.move === "leg") m.g.rotation.x = go ? Math.sin(w) * m.side * 0.95 : 0;
    else if (m.move === "arm") m.g.rotation.x = go ? -Math.sin(w) * m.side * 0.9 : m.side > 0 ? -2.6 + 0.35 * Math.sin(t * 7) : 0;   // it waves while it waits
    else if (m.move === "wing") m.g.rotation.z = m.side * (0.12 + 0.55 * Math.sin(t * 8));
    else m.g.rotation.y = side * (["trike", "frog", "pig"].includes(d.id) ? 0.95 : 1.35) * k;
  }
}
/* where its name goes, over its head */
export const wildTop = (g, out = wP) => out.copy(g.position).setY(g.position.y + g.userData.top);

export const wildFoot = (g, out = wP) => out.copy(g.position).setY(g.position.y + g.userData.foot);

/* a friendly long-necked dinosaur, about as tall as the trees, facing +z */
function longNeck(col, belly) {
  const g = new THREE.Group(), skin = std(col, { roughness: 0.7 }), pale = std(belly, { roughness: 0.7 }), dark = std("#1b1b22"), white = std("#ffffff");
  const ball = new THREE.SphereGeometry(1, 16, 12);
  const add = (to, x, y, z, a, b, c, m = skin) => { const o = new THREE.Mesh(ball, m); o.position.set(x, y, z); o.scale.set(a, b, c); o.castShadow = true; to.add(o); };
  const body = new THREE.Group(); g.add(body);
  add(body, 0, 7, 0, 4, 3.8, 5.6); add(body, 0, 6, 0.8, 3.5, 3.2, 4.8, pale);
  for (const [x, z] of [[-2.4, 3], [2.4, 3], [-2.4, -3], [2.4, -3]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 5.4, 12), skin); leg.position.set(x, 2.7, z); leg.castShadow = true; body.add(leg); }
  for (let k = 0; k < 7; k++) add(body, 0, 6.6 - k * 0.75, -5 - k * 1.5, 2 - k * 0.25, 1.9 - k * 0.24, 1.9 - k * 0.15);
  mergeStatic(body);
  const neck = new THREE.Group(); neck.position.set(0, 8.4, 4); g.add(neck);
  for (let k = 0; k < 9; k++) add(neck, 0, k * 1.35, k * 0.42 + Math.sin(k / 8 * Math.PI) * 0.7, 1.75 - k * 0.09, 1.5, 1.7 - k * 0.08);
  add(neck, 0, 12.2, 5, 1.9, 1.55, 2.7); add(neck, 0, 11.7, 6.4, 1.5, 1.05, 1.5, pale);
  for (const x of [-1.35, 1.35]) { add(neck, x, 13.2, 5.6, 0.75, 0.85, 0.75, white); add(neck, x * 1.12, 13.3, 6.15, 0.4, 0.5, 0.35, dark); }
  mergeStatic(neck);
  g.userData.neck = neck;
  return g;
}

/* the mud: brown puddles painted on the road, each a wobbly blob inside the box the race slows a car in, with a wet shine.
   v1.43: a pool under a vine is a green swamp with lily pads, so it does not look like a puddle to drive around */
export function mudPatches(T) {
  if (!T.muds?.length) return null;
  const pos = [], col = [], c1 = new THREE.Color("#a06c38"), c2 = new THREE.Color("#7c4c22"), c3 = new THREE.Color("#c79a63");   // a wet mid brown: a dark one read as a hole
  const g1 = new THREE.Color("#7a5a2c"), g2 = new THREE.Color("#3f9a86"), g3 = new THREE.Color("#8fd9c4"), pad = new THREE.Color("#7ee04a"), pink = new THREE.Color("#ff8ac4");
  const tri = (c, ...pts) => { for (const [s, x, h] of pts) { pos.push(...toyPoint(T, s, x, h)); col.push(c.r, c.g, c.b); } };
  for (const m of T.muds) {
    const mid = (m.s0 + m.s1) / 2, half = (m.s1 - m.s0) / 2, r = rng(m.id * 97 + T.track.seed), n = 28;
    const wob = Array.from({ length: n }, () => 0.86 + r() * 0.14);
    // a rounded box, so a pool as wide as the road fills it to its walls
    const at = (k, sc) => { const a = k / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = wob[k % n] * sc, sq = v => Math.sign(v) * Math.pow(Math.abs(v), 0.55); return [mid + sq(c) * half * f, m.x + sq(s) * m.half * Math.min(1, f + 0.04)]; };
    // rings of small triangles, so the mud follows the road's bends and hills
    for (const [from, to, c, h] of [[0.86, 1, m.pool ? g1 : c1, 0.05], [0, 0.86, m.pool ? g2 : c2, 0.05]]) {
      const steps = from ? 1 : 8;
      for (let j = 0; j < steps; j++) for (let k = 0; k < n; k++) {
        // the middle is 7 wide pieces (28 thin ones let the road flicker through)
        if (!from && !j) { if (k % 4 === 0) tri(c, [mid, m.x, h], [...at(k, to * 1.12 / steps), h], [...at(k + 4, to * 1.12 / steps), h]); continue; }
        const a = from + (to - from) * j / steps, b = from + (to - from) * (j + 1) / steps, p = at(k, a), q = at(k + 1, a), u = at(k, b), v = at(k + 1, b);
        tri(c, [...p, h], [...u, h], [...v, h]); if (a) tri(c, [...p, h], [...v, h], [...q, h]);
      }
    }
    if (m.pool) for (let k = 0; k < 9; k++) {   // lily pads, each a round leaf with a notch, some with a pink flower
      const s = mid + ((k + 0.5) / 9 - 0.5) * half * 1.55, x = (k % 2 ? 1 : -1) * (0.7 + r() * 1.9), w = 0.55 + r() * 0.35, a0 = r() * 6;
      for (let a = 0; a < 9; a++) { const u = a0 + a * 0.62, v = a0 + (a + 1) * 0.62; tri(pad, [s, x, 0.09], [s + Math.cos(u) * w, x + Math.sin(u) * w, 0.09], [s + Math.cos(v) * w, x + Math.sin(v) * w, 0.09]); }
      if (k % 3 === 0) for (let a = 0; a < 6; a++) tri(pink, [s, x, 0.12], [s + Math.cos(a * 1.047) * 0.26, x + Math.sin(a * 1.047) * 0.26, 0.12], [s + Math.cos(a * 1.047 + 1.047) * 0.26, x + Math.sin(a * 1.047 + 1.047) * 0.26, 0.12]);
    }
    for (let k = 0; k < Math.max(5, Math.round(half * m.half / (m.pool ? 6 : 3))); k++) {   // bubbles: small pale rounds on the mud
      const s = mid + (r() - 0.5) * half * 1.3, x = m.x + (r() - 0.5) * m.half * 1.3, w = 0.18 + r() * 0.24;
      for (let a = 0; a < 8; a++) tri(m.pool ? g3 : c3, [s, x, 0.08], [s + Math.cos(a * Math.PI / 4) * w, x + Math.sin(a * Math.PI / 4) * w, 0.08], [s + Math.cos((a + 1) * Math.PI / 4) * w, x + Math.sin((a + 1) * Math.PI / 4) * w, 0.08]);
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: T.track.night ? "#8a86b8" : "#ffffff", vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
}

/* the vines: over each mud pool two trees hold a big branch, and a vine hangs from it toward the cars that come, with a
   red bar at its end in the lane that grabs it (a yellow ring read as a coin). While the player swings, the bar is over the
   car (placeVines). */
export const VINE_TOP = 15, VINE_BITS = 12, BAR = 1.15, BAR_UP = 1.5;   // half the bar's width, and how far over it its two ropes meet
export function vineMeshes(T) {
  if (!T.vines?.length) return null;
  const grp = new THREE.Group(), wood = std("#8a5a30", { roughness: 0.9 }), green = std("#2f9e44", { roughness: 0.9 }), leafy = std("#8be04e", { roughness: 0.8, side: THREE.DoubleSide }), rope = std("#5d8a2a", { roughness: 0.8 }), red = std("#ff2f3c", { roughness: 0.35, emissive: "#ff2f3c", emissiveIntensity: 0.3 }), white = std("#ffffff", { roughness: 0.4, emissive: "#ffffff", emissiveIntensity: 0.2 });
  const ropeGeo = new THREE.CylinderGeometry(0.16, 0.16, 1, 6), leafGeo = new THREE.SphereGeometry(0.62, 8, 6), ball = new THREE.SphereGeometry(1, 12, 9);
  const vines = T.vines.map(v => {
    const s = v.s0 + VINE.reach / 2, i = Math.floor(s / DS) % T.N, fw = V(T.fx[i], 0, T.fz[i]).normalize(), rt = V(-fw.z, 0, fw.x), mid = V(...toyPoint(T, s, 0, 0)), top = mid.y + VINE_TOP;
    const gate = new THREE.Group();
    for (const side of [-1, 1]) {
      const p = mid.clone().addScaledVector(rt, side * GATE_X), h = top + 2, tk = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, h, 10), wood);
      tk.position.set(p.x, h / 2, p.z); tk.castShadow = true; gate.add(tk);
      for (const [dx, dy, w] of [[0, 1.5, 4.6], [2.4, -0.5, 3.2], [-2.2, 0, 3.4]]) { const c = new THREE.Mesh(ball, green); c.position.set(p.x + rt.x * dx * side, top + 2 + dy, p.z + rt.z * dx * side); c.scale.set(w, w * 0.7, w); gate.add(c); }
    }
    const bough = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 2 * (GATE_X + 0.2), 10), wood); bough.position.set(mid.x, top, mid.z); bough.quaternion.setFromUnitVectors(V(0, 1, 0), rt); bough.castShadow = true; gate.add(bough);
    mergeStatic(gate); grp.add(gate);
    // the vine is a row of short pieces along a wavy line with big leaves (one straight piece read as a pole), and two straps
    // that hold the car by its sides while it swings (without them the car seemed to jump, not to hang)
    const line = new THREE.InstancedMesh(ropeGeo, rope, VINE_BITS + 4), ring = handle(red, white), lv = new THREE.InstancedMesh(leafGeo, leafy, VINE_BITS);
    line.frustumCulled = lv.frustumCulled = false; grp.add(line, ring, lv);
    return { id: v.id, v, from: mid.clone().addScaledVector(rt, v.x).setY(top), ring, line, lv, fw, rest: V(...toyPoint(T, v.s0 + 1.5, v.x, 2.7)) };
  });
  return { grp, vines };
}
/* the bar a car holds: red with white ends, lying across the road (along x) */
function handle(red, white) {
  const g = new THREE.Group(), bar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2 * BAR, 10).rotateZ(Math.PI / 2), red); bar.castShadow = true; g.add(bar);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 9), white); e.position.x = s * BAR; g.add(e); }
  return g;
}
const vA = V(), vB = V(), vE = V(), vF = V(), vRt = V(), vC = V(), vD = V(), vS = V(), vUp = V(0, 1, 0), vQ = new THREE.Quaternion(), vM = new THREE.Matrix4();
/* one piece of rope from a to b */
const bit = (im, k, a, b, thick = 1) => { vD.subVectors(b, a); const len = vD.length() || 0.001; vQ.setFromUnitVectors(vUp, vD.divideScalar(len)); im.setMatrixAt(k, vM.compose(vS.addVectors(a, b).multiplyScalar(0.5), vQ, vC.set(thick, len * 1.04, thick))); };
/* each frame: a vine the player holds ends at the car, any other hangs at its place and sways a little */
export function placeVines(vm, T, race, t) {
  const p = race.player, held = swingAt(p);
  for (const k of vm.vines) {
    const mine = held !== null && p.vine === k.id, side = vRt.set(-k.fw.z, 0, k.fw.x);
    if (mine) vA.set(...toyPoint(T, p.dist, p.x, p.air + 2.5)); else vA.copy(k.rest).addScaledVector(k.fw, 0.5 * Math.sin(t * 2 + k.id));
    k.ring.position.copy(vA); k.ring.quaternion.setFromUnitVectors(V(1, 0, 0), side);
    const knot = vA.clone(); knot.y += BAR_UP;   // the two ropes from the bar's ends meet here, at the vine's end
    vB.subVectors(k.from, knot); const len = vB.length(), r0 = 0; vB.divideScalar(len);
    for (const s of [0, 1]) bit(k.line, VINE_BITS + 2 + s, vE.copy(vA).addScaledVector(side, s ? BAR : -BAR), knot, 0.6);
    // the wave is widest in the middle, and nearly pulled straight by the car
    const spot = (u, out) => out.copy(knot).addScaledVector(vB, r0 + (len - r0) * u).addScaledVector(side, (mine ? 0.12 : 0.5) * Math.sin(u * 11 + k.id) * Math.sin(Math.PI * u));
    for (let j = 0; j < VINE_BITS; j++) {
      const a = spot(j / VINE_BITS, vE), b = spot((j + 1) / VINE_BITS, vF); bit(k.line, j, a, b);
      const s = j % 2 ? 1 : -1; k.lv.setMatrixAt(j, vM.compose(vS.copy(b).addScaledVector(side, 0.6 * s), vQ.setFromAxisAngle(k.fw, -0.5 * s), vC.set(1.1, 0.32, 0.7)));
    }
    for (const s of [0, 1]) if (mine) bit(k.line, VINE_BITS + s, vE.copy(vA).addScaledVector(side, s ? BAR : -BAR), vF.set(...toyPoint(T, p.dist, p.x + (s ? 0.95 : -0.95), p.air + 0.75)), 0.45); else k.line.setMatrixAt(VINE_BITS + s, vM.makeScale(0, 0, 0));
    k.line.instanceMatrix.needsUpdate = k.lv.instanceMatrix.needsUpdate = true;
  }
}
/* 🥚 v1.66 Egg road: every egg with its colored spots, the two halves of a shell that flies open, and the baby dinosaur that hops out and runs ahead of the
   car. Eggs are instanced, and the shells and babies are a small pool, since only the last few eggs hatched have one */
export const BABIES = 10, EGG_COLORS = ["#ff8a2a", "#3fb0e8", "#b06be0", "#28c4a0", "#ff6fa8"], EGG_BIG = 1.12, EGG_UP = 1.22 * EGG_BIG;
export function eggMeshes(T) {
  if (T.road !== "eggs") return null;
  const grp = new THREE.Group(), n = T.blocks.length, night = !!T.track.night, ball = new THREE.SphereGeometry(1, 12, 9), glow = c => night ? { emissive: c, emissiveIntensity: 0.35 } : {};
  const eggy = g => { const pts = g.attributes.position; for (let k = 0; k < pts.count; k++) { const y = pts.getY(k), w = y > 0 ? 1 - 0.2 * y * y : 1; pts.setXYZ(k, pts.getX(k) * w * 1.02, y * (y > 0 ? 1.42 : 1.22), pts.getZ(k) * w * 1.02); } g.computeVertexNormals(); return g; };
  const put = (geo, x, y, z, a, b = a, c = a) => geo.clone().scale(a, b, c).translate(x, y, z), paint = (g, c) => { const k = new THREE.Color(c), m = g.attributes.position.count, a = new Float32Array(m * 3); for (let j = 0; j < m; j++) a.set([k.r, k.g, k.b], j * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; };
  // spots all around the egg, three sizes
  const dots = []; for (let k = 0; k < 13; k++) { const a = k * 2.4 + 0.5, y = 0.78 - 1.5 * k / 12, r = Math.sqrt(1 - y * y), w = y > 0 ? 1 - 0.2 * y * y : 1; dots.push(put(ball, Math.cos(a) * r * w * 0.93, y * (y > 0 ? 1.42 : 1.22) * 0.95, Math.sin(a) * r * w * 0.93, 0.19 + 0.06 * (k % 3))); }
  // half a shell with a jagged rim
  const half = new THREE.SphereGeometry(1, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2); { const pts = half.attributes.position; for (let k = 0; k < pts.count; k++) if (pts.getY(k) < 0.02) pts.setY(k, k % 2 ? 0.2 : -0.12); }
  // the baby, facing +z: a big head, a round body and a tail. Its skin takes the color of the egg's spots
  const skin = mergeGeometries([put(ball, 0, 1.1, 0, 0.62, 0.62, 0.78), put(ball, 0, 2.15, 0.42, 0.68, 0.6, 0.68), put(ball, 0, 1.98, 1.02, 0.42, 0.32, 0.42), put(ball, 0, 1.2, -0.75, 0.36, 0.34, 0.5), put(ball, 0, 1.4, -1.2, 0.22, 0.22, 0.42), put(ball, 0.6, 1.25, 0.5, 0.13, 0.13, 0.32), put(ball, -0.6, 1.25, 0.5, 0.13, 0.13, 0.32)]);
  const face = mergeGeometries([paint(put(ball, 0, 1.0, 0.2, 0.48, 0.5, 0.66), "#fff6dc"), ...[-1, 1].flatMap(s => [paint(put(ball, s * 0.4, 2.42, 0.82, 0.24, 0.28, 0.2), "#ffffff"), paint(put(ball, s * 0.45, 2.44, 0.98, 0.13, 0.17, 0.1), "#1b1b22")]), ...[0, 1, 2, 3].map(k => paint(new THREE.ConeGeometry(0.2 - k * 0.02, 0.44, 5).translate(0, [2.9, 2.55, 1.85, 1.72][k], [0.2, -0.2, -0.5, -0.95][k]), "#ffe14d"))]);
  const leg = mergeGeometries([new THREE.CylinderGeometry(0.2, 0.15, 0.7, 7).translate(0, -0.32, 0), put(ball, 0, -0.66, 0.14, 0.22, 0.13, 0.34)]);
  const im = (geo, mat, k) => { const m = new THREE.InstancedMesh(geo, mat, k); m.frustumCulled = false; grp.add(m); return m; }, tint = { roughness: 0.6, ...(night ? { emissive: "#ffffff", emissiveIntensity: 0.12 } : {}) };
  const M = { grp, egg: im(eggy(new THREE.SphereGeometry(1, 18, 14)), std("#fff1cf", { roughness: 0.45, ...glow("#fff1cf") }), n), dots: im(mergeGeometries(dots), std("#ffffff", tint), n), shell: im(eggy(half), std("#fff1cf", { roughness: 0.5, side: THREE.DoubleSide, ...glow("#fff1cf") }), BABIES * 2),
    skin: im(skin, std("#ffffff", tint), BABIES), face: im(face, std("#ffffff", { vertexColors: true, roughness: 0.5 }), BABIES), legs: im(leg, std("#ffffff", tint), BABIES * 2) };
  const tone = new THREE.Color(); for (let k = 0; k < n; k++) M.dots.setColorAt(k, tone.set(EGG_COLORS[T.blocks[k].n % 5])); for (let k = 0; k < BABIES; k++) { M.skin.setColorAt(k, tone.set("#ffffff")); M.legs.setColorAt(k * 2, tone); M.legs.setColorAt(k * 2 + 1, tone); }
  M.egg.castShadow = M.skin.castShadow = true; return M;
}
const gA = V(), gU = V(), gF = V(), gP = V(), gS = V(), gB = new THREE.Matrix4(), gM = new THREE.Matrix4(), gN = new THREE.Matrix4(), gQ = new THREE.Quaternion(), gR = new THREE.Quaternion(), gE = new THREE.Euler(), gC = new THREE.Color(), gAt = [0, 0, 0];
/* the road's own directions at s, as a turn: x to the left, y up, z ahead (the way a baby faces) */
const ahead = (T, s) => { const i = Math.floor((((s % T.L) + T.L) % T.L) / DS) % T.N; return gQ.setFromRotationMatrix(gB.makeBasis(gA.set(-T.rx[i], -T.ry[i], -T.rz[i]), gU.set(T.ux[i], T.uy[i], T.uz[i]), gF.set(T.fx[i], T.fy[i], T.fz[i]))); };
/* where the baby of egg b is, u seconds after it hatched, for a car at dist: { s, x, h, size }. It hops out, runs beside the wall a little ahead of the car, and jumps off the road
   at the end. From the moment of the hit and the car's place alone, so a replay shows it too */
export function babyAt(b, u, dist, out = {}) {
  const side = b.side, go = Math.min(1, u / 0.35), off = Math.max(0, (u - EGGS.kick + 0.4) / 0.4), at = 6 + (b.n % 3) * 2.4;
  out.s = dist + 1.5 + (at - 1.5) * go * (2 - go); out.x = b.x + (side * 3.05 - b.x) * go + side * 4 * off; out.h = (go < 1 ? 1.8 * Math.sin(Math.PI * go) : 0.5 * Math.abs(Math.sin(u * 13 + b.n))) + 3 * Math.sin(Math.PI * 0.75 * off); out.size = 0.88 * Math.min(1, 0.4 + go) * (off > 0.75 ? (1 - off) * 4 : 1); return out;
}
/* the eggs near the player, whole or hatched. An egg a rival drives at hops over it, since only the player hatches them */
export function placeEggs(M, T, race, t, all) {
  const dist = race.player.dist; let lo = Infinity, hi = -1, slot = 0; const o = {};
  for (let k = 0; k < T.blocks.length; k++) {
    const b = T.blocks[k], d = (((b.s - dist) % T.L) + T.L) % T.L, u = t - b.hitAt;
    if (u >= 0 && u < EGGS.kick && slot < BABIES) {
      gC.set(EGG_COLORS[b.n % 5]); babyAt(b, u, dist, o); toyPoint(T, o.s, o.x, o.h, gAt); ahead(T, o.s); gN.compose(gP.set(...gAt), gQ, gS.setScalar(o.size)); M.skin.setMatrixAt(slot, gN); M.face.setMatrixAt(slot, gN); M.skin.setColorAt(slot, gC);
      for (const s of [0, 1]) { gM.compose(gP.set(s ? 0.32 : -0.32, 0.72, 0), gR.setFromEuler(gE.set((s ? 1 : -1) * 0.9 * Math.sin(u * 26), 0, 0)), gS.setScalar(1)).premultiply(gN); M.legs.setMatrixAt(slot * 2 + s, gM); M.legs.setColorAt(slot * 2 + s, gC);
        // the shell's halves fly up and to the sides with the car, and shrink away
        const f = Math.max(0, 1 - u / 0.55), q = s ? 1 : -1; toyPoint(T, b.s + b.v * 0.95 * u, b.x + q * (0.5 + 5 * u), EGG_UP + 4.5 * u - 7 * u * u, gAt); ahead(T, b.s); gQ.multiply(gR.setFromEuler(gE.set(u * 5, 0, q * (0.5 + 6 * u)))); M.shell.setMatrixAt(slot * 2 + s, gM.compose(gP.set(...gAt), gQ, gS.setScalar(f * EGG_BIG))); }
      slot++;
    }
    if (!all && d > 230 && d < T.L - 40) continue; lo = Math.min(lo, k); hi = Math.max(hi, k);
    const gone = u >= 0 && u < BLOCKS.back, size = gone ? Math.max(0, (u - BLOCKS.back + 0.3) / 0.3) : balloonSize(d > T.L / 2 ? d - T.L : d); let hop = 0;
    for (const c of race.rivals) { if (isOut(c)) continue; const g = Math.abs(((c.dist - b.s) % T.L + T.L * 1.5) % T.L - T.L / 2); if (g < 6 && Math.abs(c.x - b.x) < 2) hop = Math.max(hop, 2.6 * (1 - (g / 6) ** 2)); }
    ahead(T, b.s).multiply(gR.setFromEuler(gE.set(0, b.n * 1.3, 0.1 * Math.sin(t * 5 + k * 1.7)))); toyPoint(T, b.s, b.x, EGG_UP * size + hop, gAt); gM.compose(gP.set(...gAt), gQ, gS.setScalar(size * EGG_BIG)); M.egg.setMatrixAt(k, gM); M.dots.setMatrixAt(k, gM);
  }
  if (hi >= 0) for (const m of [M.egg, M.dots]) { const im = m.instanceMatrix; im.clearUpdateRanges(); if (!all) im.addUpdateRange(lo * 16, (hi - lo + 1) * 16); im.needsUpdate = true; }
  M.skin.count = M.face.count = slot; M.shell.count = M.legs.count = slot * 2; for (const m of [M.skin, M.face, M.shell, M.legs]) m.instanceMatrix.needsUpdate = true; M.skin.instanceColor.needsUpdate = M.legs.instanceColor.needsUpdate = true;
}
/* the dinosaurs' necks sway, each in its own time, and Volcano Night's lava rocks fly up and fall */
export function jungleTick(land, t) {
  const L = land.userData.lava;
  if (L) { L.seeds.forEach(([a, out, up, ph, w], k) => { const u = (t * 0.32 + ph) % 1, d = u * out * 2.2; L.rocks.setMatrixAt(k, vM.compose(vS.set(L.x + Math.cos(a) * d, L.top + up * 4 * u * (1 - u) * 1.3 - 30 * u * u, L.z + Math.sin(a) * d), vQ.identity(), vC.setScalar(w * (1 - 0.5 * u)))); }); L.rocks.instanceMatrix.needsUpdate = true; }
  (land.userData.dinos || []).forEach((g, k) => { g.userData.neck.rotation.z = 0.12 * Math.sin(t * 1.3 + k * 2); g.userData.neck.rotation.x = 0.08 * Math.sin(t * 0.9 + k); }); }
