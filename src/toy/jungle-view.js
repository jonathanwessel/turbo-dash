// 🦕 Dino Jungle's look (M8): the ground, the trees, the volcano and the long-necked dinosaurs around the track, the mud
// on its road and the vines over it. ToyView (src/toy/view.js) builds these for a jungle track in place of the playroom.
// Bright flat colors and chunky shapes, like the rest of the game. Trees and bushes are instanced, so a whole jungle is
// a handful of draw calls.
import * as THREE from "three";
import { std, canvasTex, rng, mergeStatic } from "./view.js";
import { toyPoint, DS, HW, VINE, swingAt } from "./track.js";

const V = (a = 0, b = 0, c = 0) => new THREE.Vector3(a, b, c);
export const JUNGLE_BG = "#aee9f5";

export function jungleland(scene, T) {
  const land = new THREE.Group(), r = rng(T.track.seed * 31);
  const near = (x, z, pad) => { for (let i = 0; i < T.N; i += 12) if (Math.hypot(T.px[i] - x, T.pz[i] - z) < pad) return true; return false; };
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
    const d = 17 + r() * 20, p = toyPoint(T, s, side * d, 0); if (near(p[0], p[2], 14)) continue;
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
    let at = null; for (let k = 0; k < 80 && !at; k++) { const a = r() * Math.PI * 2, x = Math.cos(a) * 560, z = Math.sin(a) * 560; if (!near(x, z, 240)) at = [x, z]; }
    if (at) {
      const hill = new THREE.Mesh(new THREE.CylinderGeometry(34, 190, 200, 24, 1, true), std("#8d6a55", { roughness: 1 })); hill.position.set(at[0], 98, at[1]); land.add(hill);
      const lava = new THREE.Mesh(new THREE.CylinderGeometry(35, 62, 36, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#ff7a1a", fog: false })); lava.position.set(at[0], 181, at[1]); land.add(lava);
      for (const [dx, y, w] of [[0, 214, 26], [16, 240, 34], [-8, 270, 42]]) { const puff = new THREE.Mesh(ball, std("#ffffff", { roughness: 1 })); puff.position.set(at[0] + dx, y, at[1]); puff.scale.set(w, w * 0.7, w); land.add(puff); }
    }
  }
  mergeStatic(land);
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

/* the mud: brown puddles painted on the road, each a wobbly blob inside the box the race slows a car in, with a wet shine */
export function mudPatches(T) {
  if (!T.muds?.length) return null;
  const pos = [], col = [], c1 = new THREE.Color("#a06c38"), c2 = new THREE.Color("#7c4c22"), c3 = new THREE.Color("#c79a63");   // a wet mid brown: a dark one read as a hole
  const tri = (c, ...pts) => { for (const [s, x, h] of pts) { pos.push(...toyPoint(T, s, x, h)); col.push(c.r, c.g, c.b); } };
  for (const m of T.muds) {
    const mid = (m.s0 + m.s1) / 2, half = (m.s1 - m.s0) / 2, r = rng(m.id * 97 + T.track.seed), n = 28;
    const wob = Array.from({ length: n }, () => 0.86 + r() * 0.14);
    // a rounded box, so a pool as wide as the road fills it to its walls
    const at = (k, sc) => { const a = k / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = wob[k % n] * sc, sq = v => Math.sign(v) * Math.pow(Math.abs(v), 0.55); return [mid + sq(c) * half * f, m.x + sq(s) * m.half * Math.min(1, f + 0.04)]; };
    // rings of small triangles, so the mud follows the road's bends and hills
    for (const [from, to, c, h] of [[0.86, 1, c1, 0.05], [0, 0.86, c2, 0.05]]) {
      const steps = from ? 1 : 8;
      for (let j = 0; j < steps; j++) for (let k = 0; k < n; k++) {
        const a = from + (to - from) * j / steps, b = from + (to - from) * (j + 1) / steps, p = at(k, a), q = at(k + 1, a), u = at(k, b), v = at(k + 1, b);
        tri(c, [...p, h], [...u, h], [...v, h]); if (a) tri(c, [...p, h], [...v, h], [...q, h]);
      }
    }
    for (let k = 0; k < Math.max(5, Math.round(half * m.half / 3)); k++) {   // bubbles: small pale rounds on the mud
      const s = mid + (r() - 0.5) * half * 1.3, x = m.x + (r() - 0.5) * m.half * 1.3, w = 0.18 + r() * 0.24;
      for (let a = 0; a < 8; a++) tri(c3, [s, x, 0.08], [s + Math.cos(a * Math.PI / 4) * w, x + Math.sin(a * Math.PI / 4) * w, 0.08], [s + Math.cos((a + 1) * Math.PI / 4) * w, x + Math.sin((a + 1) * Math.PI / 4) * w, 0.08]);
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
}

/* the vines: over each mud pool two trees hold a big branch, and a vine hangs from it toward the cars that come, with a
   yellow ring at its end in the lane that grabs it. While the player swings, the ring is at the car (placeVines). */
export const VINE_TOP = 15, VINE_BITS = 12;
export function vineMeshes(T) {
  if (!T.vines?.length) return null;
  const grp = new THREE.Group(), wood = std("#8a5a30", { roughness: 0.9 }), green = std("#2f9e44", { roughness: 0.9 }), leafy = std("#8be04e", { roughness: 0.8, side: THREE.DoubleSide }), rope = std("#5d8a2a", { roughness: 0.8 }), gold = std("#ffd400", { roughness: 0.4, emissive: "#ffb000", emissiveIntensity: 0.35 });
  const ropeGeo = new THREE.CylinderGeometry(0.16, 0.16, 1, 6), leafGeo = new THREE.SphereGeometry(0.62, 8, 6), ringGeo = new THREE.TorusGeometry(0.95, 0.24, 10, 20), ball = new THREE.SphereGeometry(1, 12, 9);
  const vines = T.vines.map(v => {
    const s = v.s0 + VINE.reach / 2, i = Math.floor(s / DS) % T.N, fw = V(T.fx[i], 0, T.fz[i]).normalize(), rt = V(-fw.z, 0, fw.x), mid = V(...toyPoint(T, s, 0, 0)), top = mid.y + VINE_TOP;
    const gate = new THREE.Group();
    for (const side of [-1, 1]) {
      const p = mid.clone().addScaledVector(rt, side * (HW + 6)), h = top + 2, tk = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, h, 10), wood);
      tk.position.set(p.x, h / 2, p.z); tk.castShadow = true; gate.add(tk);
      for (const [dx, dy, w] of [[0, 1.5, 4.6], [2.4, -0.5, 3.2], [-2.2, 0, 3.4]]) { const c = new THREE.Mesh(ball, green); c.position.set(p.x + rt.x * dx * side, top + 2 + dy, p.z + rt.z * dx * side); c.scale.set(w, w * 0.7, w); gate.add(c); }
    }
    const bough = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 2 * (HW + 6.2), 10), wood); bough.position.set(mid.x, top, mid.z); bough.quaternion.setFromUnitVectors(V(0, 1, 0), rt); bough.castShadow = true; gate.add(bough);
    mergeStatic(gate); grp.add(gate);
    // the vine is a row of short pieces along a wavy line with big leaves (one straight piece read as a pole), and two straps
    // that hold the car by its sides while it swings (without them the car seemed to jump, not to hang)
    const line = new THREE.InstancedMesh(ropeGeo, rope, VINE_BITS + 2), ring = new THREE.Mesh(ringGeo, gold), lv = new THREE.InstancedMesh(leafGeo, leafy, VINE_BITS);
    line.frustumCulled = lv.frustumCulled = false; ring.castShadow = true; grp.add(line, ring, lv);
    return { id: v.id, v, from: mid.clone().addScaledVector(rt, v.x).setY(top), ring, line, lv, fw, rest: V(...toyPoint(T, v.s0 + 1.5, v.x, 2.7)) };
  });
  return { grp, vines };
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
    k.ring.scale.setScalar(mine ? 0.5 : 1);   // smaller over the car, or it fills the picture
    k.ring.position.copy(vA); k.ring.quaternion.setFromUnitVectors(V(0, 0, 1), k.fw);
    vB.subVectors(k.from, vA); const len = vB.length(), r0 = mine ? 0.5 : 1; vB.divideScalar(len);
    // the wave is widest in the middle, and nearly pulled straight by the car
    const spot = (u, out) => out.copy(vA).addScaledVector(vB, r0 + (len - r0) * u).addScaledVector(side, (mine ? 0.12 : 0.5) * Math.sin(u * 11 + k.id) * Math.sin(Math.PI * u));
    for (let j = 0; j < VINE_BITS; j++) {
      const a = spot(j / VINE_BITS, vE), b = spot((j + 1) / VINE_BITS, vF); bit(k.line, j, a, b);
      const s = j % 2 ? 1 : -1; k.lv.setMatrixAt(j, vM.compose(vS.copy(b).addScaledVector(side, 0.6 * s), vQ.setFromAxisAngle(k.fw, -0.5 * s), vC.set(1.1, 0.32, 0.7)));
    }
    for (const s of [0, 1]) if (mine) bit(k.line, VINE_BITS + s, vE.copy(vA).addScaledVector(vUp, -0.4), vF.set(...toyPoint(T, p.dist, p.x + (s ? 0.95 : -0.95), p.air + 0.75)), 0.45); else k.line.setMatrixAt(VINE_BITS + s, vM.makeScale(0, 0, 0));
    k.line.instanceMatrix.needsUpdate = k.lv.instanceMatrix.needsUpdate = true;
  }
}
/* the dinosaurs' necks sway, each in its own time */
export function jungleTick(land, t) { (land.userData.dinos || []).forEach((g, k) => { g.userData.neck.rotation.z = 0.12 * Math.sin(t * 1.3 + k * 2); g.userData.neck.rotation.x = 0.08 * Math.sin(t * 0.9 + k); }); }
