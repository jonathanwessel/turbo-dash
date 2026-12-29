// 🎪 v1.71 a 3D road in an Earth road's look (src/toy/dress.js): where the standing cutouts are. None on the road or so close that it hides the way ahead, and some always beside it.
import { THEMES, TRACKS } from "../src/data.js"; import { LOOKS } from "../src/crazy.js"; import { SPRITES } from "../src/draw.js";
import { HW, buildToyTrack, toyPoint } from "../src/toy/track.js"; import { DARK, cutouts, dressTick } from "../src/toy/dress.js";
let failed = 0, n = 0; const check = (ok, msg) => { n++; if (!ok) { failed++; console.log("  ✖ " + msg); } };
let hidden = [0, ""], bare = [1, ""], most = 0;
for (const t of TRACKS.filter(q => ["toy", "cloud", "jungle"].includes(q.world))) { const T = buildToyTrack(t);
  for (const { look } of LOOKS) { const { kinds, out } = cutouts(T, look), at = `${t.id} as ${look}`, things = out.map(([k, x, z, size]) => ({ x, z, half: SPRITES[kinds[k]].w / 125 * size / 2, top: SPRITES[kinds[k]].w / 125 * size * SPRITES[kinds[k]].top }));
    most = Math.max(most, out.length);
    check(kinds.every((_, k) => out.some(q => q[0] === k)) && kinds.every(k => THEMES[look].sprites.includes(k)), `${at}: one of its things is nowhere`);
    let close = Infinity; for (const q of things) for (let i = 0; i < T.N; i += 4) close = Math.min(close, Math.hypot(T.px[i] - q.x, T.pz[i] - q.z) - q.half); check(close > HW + 1, `${at}: a thing stands ${close.toFixed(1)} from the road's middle (the edge is at ${HW})`);
    // from the chase camera to the road 15, 30 and 45 ahead: how often something stands in between, and how often two or more things are in the picture
    let block = 0, seen = 0, m = 0;
    for (let s = 0; s < T.L; s += 5) { const c = toyPoint(T, s - 7, 0, 3.5); m++; let hit = false, near = 0;
      for (const d of [15, 30, 45]) { const e = toyPoint(T, s + d, 0, 0.5), dx = e[0] - c[0], dz = e[2] - c[2], l = Math.hypot(dx, dz) || 1; for (const q of things) { const u = ((q.x - c[0]) * dx + (q.z - c[2]) * dz) / l; if (u < 1 || u > l - 1) continue; const off = Math.abs((q.x - c[0]) * dz - (q.z - c[2]) * dx) / l; if (off < q.half * 0.8 && c[1] + (e[1] - c[1]) * u / l < q.top) hit = true; } }
      const f = toyPoint(T, s + 5, 0, 0), dx = f[0] - c[0], dz = f[2] - c[2], l = Math.hypot(dx, dz) || 1; for (const q of things) { const u = ((q.x - c[0]) * dx + (q.z - c[2]) * dz) / l, off = Math.abs((q.x - c[0]) * dz - (q.z - c[2]) * dx) / l; if (u > 5 && u < 130 && off < u * 0.9) near++; }
      if (hit) block++; if (near >= 2) seen++; }
    if (block / m > hidden[0]) hidden = [block / m, at]; if (seen / m < bare[0]) bare = [seen / m, at]; } }
check(hidden[0] <= 0.1, `${hidden[1]}: something hides a part of the way ahead at ${(hidden[0] * 100).toFixed(1)}% of the lap (10% at most)`); check(bare[0] >= 0.9, `${bare[1]}: the land is bare at ${(100 - bare[0] * 100).toFixed(1)}% of the lap (10% at most)`); check(most <= 400, `${most} cutouts on one road (400 at most)`);
check([...DARK].every(k => LOOKS.some(q => q.look === k)), "a dark look that is not there");
{ // the cutouts turn to the camera, keep their place and size, and rest while the camera only rolls or moves
  const im = () => ({ instanceMatrix: { array: Float32Array.from([2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 5, 0, 7, 1]), needsUpdate: false } }), a = im(), land = { userData: { yaw: 0, cut: [{ im: a, sizes: [2] }] } }, cam = (x, z) => ({ matrixWorld: { elements: [1, 0, 0, 0, 0, 1, 0, 0, x, 0, z, 0, 0, 0, 0, 1] } }), M = a.instanceMatrix.array;
  dressTick(land, cam(1, 0)); check(a.instanceMatrix.needsUpdate && Math.abs(M[8] - 2) < 1e-6 && Math.abs(M[10]) < 1e-6 && Math.abs(M[2] + 2) < 1e-6 && M[5] === 2 && M[12] === 5 && M[14] === 7, "a cutout does not face the camera, or moved");
  a.instanceMatrix.needsUpdate = false; dressTick(land, cam(1, 0)); dressTick(land, cam(0.1, 0.1)); check(!a.instanceMatrix.needsUpdate, "the cutouts are written again with the camera standing still, or spin at the top of a loop"); }
console.log(failed ? `\n${failed} of ${n} dress-up land checks FAILED` : `All ${n} dress-up land checks passed (the way ahead is hidden in part at ${(hidden[0] * 100).toFixed(1)}% of a lap at most, on ${hidden[1]}. ${most} cutouts at most)`); process.exit(failed ? 1 : 0);
