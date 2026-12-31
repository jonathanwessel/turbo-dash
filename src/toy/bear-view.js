// 🧸 v1.83 The teddy run in 3D: ten teddies on the walls, on the car, in the air between the two, and a bed on each side of the finish. All of it follows from the race's own numbers, so a replay shows it too.
// The rules are BEAR in src/icecream.js, where they sit is src/toy/bears.js. All the teddies are three meshes: the bodies, the arms and the bows.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BEAR_H, BOWS, FUR, SEATS } from "../bear-draw.js";
import { SEAT } from "./bears.js";
import { HW, WALL_H, sampleAt, toyPoint } from "./track.js";

const V = (a = 0, b = 0, c = 0) => new THREE.Vector3(a, b, c), std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.65, ...o });
const HOP = 0.45, FALL = 0.9, BIG = 2.2;   // BIG: how high one on a wall is. A car is 1.3
const tint = (g, c) => { const k = new THREE.Color(c), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = k.r; a[i + 1] = k.g; a[i + 2] = k.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; };
const ball = (c, x, y, z, rx, ry = rx, rz = rx, w = 12, h = 9) => tint(new THREE.SphereGeometry(1, w, h).scale(rx, ry, rz).translate(x, y, z), c);
/* the teddies of one run. A teddy is 1 high, sits on 0 and looks along +z. night: the room is dark, so they glow a little */
export function bearMeshes(race, night = false) {
  const both = f => [-1, 1].map(f), N = 20, glow = night ? 0.45 : 0.12;
  const body = mergeGeometries([ball(FUR.fur, 0, 0.27, 0, 0.26, 0.27, 0.22), ball(FUR.pale, 0, 0.27, 0.09, 0.17, 0.18, 0.15), ball(FUR.fur, 0, 0.7, 0, 0.3, 0.27, 0.25), ball(FUR.pale, 0, 0.63, 0.19, 0.14, 0.11, 0.11), ball(FUR.ink, 0, 0.68, 0.29, 0.055, 0.04, 0.04, 8, 6),
    ...both(s => ball(FUR.fur, s * 0.23, 0.92, 0, 0.11, 0.11, 0.07)), ...both(s => ball(FUR.pale, s * 0.23, 0.92, 0.045, 0.065, 0.065, 0.04, 8, 6)), ...both(s => ball(FUR.ink, s * 0.12, 0.76, 0.225, 0.045, 0.055, 0.035, 8, 6)), ...both(s => ball(FUR.fur, s * 0.2, 0.1, 0.16, 0.11, 0.1, 0.18)), ...both(s => ball(FUR.pale, s * 0.21, 0.1, 0.31, 0.085, 0.085, 0.05, 8, 6))]);
  const arm = ball(FUR.fur, 0, -0.15, 0, 0.08, 0.18, 0.08, 10, 8), bow = mergeGeometries([...both(s => new THREE.ConeGeometry(0.1, 0.17, 8).rotateZ(s * Math.PI / 2).translate(s * 0.09, 0.47, 0.22)), new THREE.SphereGeometry(0.05, 8, 6).translate(0, 0.47, 0.24)]);
  const fur = std("#ffffff", { vertexColors: true, emissive: FUR.fur, emissiveIntensity: glow }), M = { grp: new THREE.Group(), bodies: new THREE.InstancedMesh(body, fur, N), arms: new THREE.InstancedMesh(arm, fur, N * 2), bows: new THREE.InstancedMesh(bow, std("#ffffff"), N) }, c = new THREE.Color();
  for (let i = 0; i < N; i++) M.bows.setColorAt(i, c.set(BOWS[i % 10 % BOWS.length]));
  for (const m of [M.bodies, M.arms, M.bows]) { m.frustumCulled = false; m.castShadow = true; M.grp.add(m); }
  for (const side of [-1, 1]) { const b = bedMesh(), p = toyPoint(race.T, 7, side * (HW + 7.6), 0), q = toyPoint(race.T, 12, side * (HW + 7.6), 0); b.position.set(p[0], Math.max(0, toyPoint(race.T, 7, side * HW, 0)[1] - 0.6), p[2]); b.rotation.y = Math.atan2(q[0] - p[0], q[2] - p[2]) + (side < 0 ? Math.PI : 0); M.grp.add(b); }   // across the road's way, so the driver sees its long side, with the pillow end far from the road
  return M;
}
/* a wooden bed with a pillow and a blue blanket, its head at +x. Its posts go down to the floor, or below it, where nobody sees them. About as long as five cars are wide */
function bedMesh() {
  const g = new THREE.Group(), box = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(c, { emissive: c, emissiveIntensity: 0.15 })); m.position.set(x, y, z); m.castShadow = true; g.add(m); };
  box(0.7, 14.2, 4.4, "#a8662c", 4, -0.9, 0); box(0.7, 11.6, 4.4, "#a8662c", -4, -2.2, 0); box(8, 1, 4, "#a8662c", 0, 1.4, 0); box(7.4, 1, 3.8, "#ffffff", 0, 2.3, 0); box(4.8, 1.2, 4.2, "#2f7fe0", -1.2, 2.45, 0); box(0.7, 1.24, 4.24, "#ffe14d", -0.4, 2.46, 0); box(0.7, 1.24, 4.24, "#ffe14d", -2.4, 2.46, 0);
  const p = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10).scale(1.1, 0.6, 1.6), std("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.15 })); p.position.set(2.6, 3.1, 0); g.add(p); return g;
}
const m4 = new THREE.Matrix4(), mA = new THREE.Matrix4(), mB = new THREE.Matrix4(), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), E = new THREE.Euler(), pA = V(), pB = V(), sA = V(), X = V(), Y = V(), Z = V(), at = [0, 0, 0], ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const wallAt = (T, s, side, pos, q) => { const i = sampleAt(T, s); toyPoint(T, s, side * SEAT, WALL_H, at); pos.set(...at); q.setFromRotationMatrix(mA.makeBasis(X.set(T.rx[i], T.ry[i], T.rz[i]), Y.set(T.ux[i], T.uy[i], T.uz[i]), Z.set(-T.fx[i], -T.fy[i], -T.fz[i]))); };
/* where the roof is over a 3D car's own zero (as in carMesh of ./view.js) */
export const roofY = def => (def.type === "monster" || def.type === "rover" ? 0.62 : 0.3) + (def.load != null ? 1.45 : def.type === "fire" || def.type === "patrol" ? 1.12 : 1.02);
/* put them all where they are now. car: the player's 3D car, already in its place */
export function placeBears(M, race, car, t) {
  const I = race.ice, T = race.T, p = race.player, roof = roofY(p.def); car.updateMatrixWorld(true); const seatOf = i => car.userData.body.matrixWorld.clone().multiply(mB.makeTranslation(SEATS[i][0], roof + (p.def.load != null ? Math.max(0, SEATS[i][1]) : SEATS[i][1]), SEATS[i][2]));
  const set = (i, arms, wave) => { M.bodies.setMatrixAt(i, m4); M.bows.setMatrixAt(i, m4); for (const s of [0, 1]) { const d = s ? 1 : -1; mA.compose(pB.set(d * 0.24, 0.45, 0.03), qB.setFromEuler(E.set(0, 0, d * (0.5 + arms * 1.75 + (arms ? Math.sin(t * 9 + i) * wave : 0)))), sA.setScalar(1)); M.arms.setMatrixAt(i * 2 + s, mA.premultiply(m4)); } };
  const hide = i => { M.bodies.setMatrixAt(i, ZERO); M.bows.setMatrixAt(i, ZERO); M.arms.setMatrixAt(i * 2, ZERO); M.arms.setMatrixAt(i * 2 + 1, ZERO); };
  const next = I.stops.find(s => !s.got); let fly = null;
  I.stops.forEach((s, i) => {   // on the walls: from far ahead until the car is well past
    const ahead = s.at - p.dist; if (s.got === 1 && t - s.when < HOP && t >= s.when) fly = { s, i, u: (t - s.when) / HOP };
    if (s.got === 1 || ahead > 230 || ahead < -30) { hide(i); return; }
    wallAt(T, s.at, s.side, pA, qA); if (s === next) pA.addScaledVector(Y, Math.abs(Math.sin(t * 6)) * 0.35); m4.compose(pA, qA, sA.setScalar(BIG)); set(i, s === next ? 1 : 0, 0.4);
  });
  const fell = t - I.fellAt, drop = fell >= 0 && fell < FALL && I.scoops < 10;
  for (let i = 0; i < 10; i++) {
    const k = 10 + i;
    if (i < I.scoops - (fly ? 1 : 0)) { m4.copy(seatOf(i)).multiply(mA.compose(pB.set(0, 0, 0), qB.identity(), sA.setScalar(BEAR_H))); set(k, p.fly ? 1 : 0, 0.3); }
    else if (fly && i === I.scoops - 1) {   // it hops from its wall to its seat
      const u = fly.u, e = u * u * (3 - 2 * u); wallAt(T, fly.s.at, fly.s.side, pA, qA); seatOf(i).decompose(pB, qB, sA); X.copy(pA).lerp(pB, e); Y.set(T.ux[sampleAt(T, p.dist)], T.uy[sampleAt(T, p.dist)], T.uz[sampleAt(T, p.dist)]); X.addScaledVector(Y, Math.sin(Math.PI * e) * 1.6);
      m4.compose(X, qA.slerp(qB, e), sA.setScalar(BIG + (BEAR_H - BIG) * e)); set(k, 1, 0.2);
    } else if (drop && i === I.scoops) {   // knocked off: up, over to the other side of the car and away, head over heels
      const u = fell / FALL, d = -I.fellTo; m4.copy(seatOf(i)).multiply(mA.compose(pB.set(d * 4.6 * u, 1 + 4.2 * u - 5.4 * u * u, 1.6 * u * u), qB.setFromEuler(E.set(u * 3, 0, -d * u * 5)), sA.setScalar(BEAR_H * (1 + 0.5 * u) * Math.min(1, (1 - u) * 5)))); set(k, 1, 0.3);
    } else hide(k);
  }
  for (const m of [M.bodies, M.arms, M.bows]) m.instanceMatrix.needsUpdate = true;
}
/* where the bubble over the next teddy points (in the world), or null: none is left, it is too far to see, or the car is there already */
export function bearMark(race, out) { const s = race.ice.stops.find(q => !q.got), d = s && s.at - race.player.dist; if (!s || d > 150 || d < 9) return null; toyPoint(race.T, s.at, s.side * SEAT, WALL_H + BIG + 0.5, at); out.set(...at); return s; }
