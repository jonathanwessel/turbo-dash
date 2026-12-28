// 🧸 Toy Track World: the Next Gen track builder. A toy track is a closed loop of plastic track with side
// walls, laid out on the floor of a giant playroom: banked curves, hills on stilts, loop-the-loops, jumps over
// gaps and booster stations. Everything here is plain math (no 3D library), so the race simulators can use it.
//
// The track is a list of evenly spaced samples (every DS units). Each sample has a position, a forward
// direction, an "up" direction (tilted on banked curves, pointing to the middle inside a loop) and a "right"
// direction. A car is placed by distance along the track (s) and sideways offset (x, 0 = middle).
import { WILD } from "../rare.js";

export const DS = 0.5;          // spacing between samples
export const HW = 4;            // half the track width (walls at ±HW)
export const WALL_H = 1.2;      // wall height
export const BASE_Y = 1.6;      // the track floats a little above the floor on short stilts
export const CAR_HW = 0.8;      // half a car's width
export const LIMIT = HW - CAR_HW - 0.1;   // the farthest sideways a car can go before it touches a wall
export const FLOOR_GAP = 0.3;   // the track's underside stays at least this far above the floor

function rng(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* A closed Catmull-Rom curve through the points, sampled every DS: returns x, z, heading arrays. */
function planCurve(pts) {
  const n = pts.length, dense = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < 80; k++) {
      const t = k / 80, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      dense.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  // resample evenly by arc length
  const cum = [0];
  for (let i = 1; i <= dense.length; i++) { const a = dense[i - 1], b = dense[i % dense.length]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const L = cum[cum.length - 1], N = Math.floor(L / DS), X = new Float64Array(N), Z = new Float64Array(N);
  let j = 0;
  for (let i = 0; i < N; i++) {
    const s = i * L / N;
    while (cum[j + 1] < s) j++;
    const a = dense[j], b = dense[(j + 1) % dense.length], u = (s - cum[j]) / (cum[j + 1] - cum[j] || 1);
    X[i] = a[0] + (b[0] - a[0]) * u; Z[i] = a[1] + (b[1] - a[1]) * u;
  }
  const H = new Float64Array(N);
  for (let i = 0; i < N; i++) { const a = (i - 1 + N) % N, b = (i + 1) % N; H[i] = Math.atan2(Z[b] - Z[a], X[b] - X[a]); }
  return { X, Z, H, N, step: L / N };
}

const RAMP = 12, GAPL = 16, LAND = 14, RAMP_H = 2.6, LAND_H = 1.4;   // a jump: ramp, gap and landing lengths, ramp and landing heights
// 📦 v1.27: Toy Box Jump's big jump. A longer, higher ramp with a steeper lip, and a gap over an open toy box. It
// throws the car up at kick x its speed + 2.5, never less than vy[0] or more than vy[1] (on the usual formula the
// fastest cars flew for five seconds), so a car the booster flung clears it and a slow car without it drops in.
export const BIG = { ramp: 18, gap: 26, land: 18, rampH: 4.2, landH: 1.6, lip: 0.35, kick: 0.32, vy: [9, 17] }, BIG_ARC = 4;   // BIG_ARC: how far the big gap's coins climb
// 🚆 v1.27: Choo-Choo Chase's toy train. Its rail runs on the floor beside the track (RAIL_X from the middle) for
// RAIL_LEN. It waits at its start until the car is TRAIN_LEAD behind it, then rolls along at TRAIN_PACE of the car's
// pace, so the car catches it and passes it beside the rail (always near the car, never only far ahead).
export const RAIL_X = 11, RAIL_LEN = 120, TRAIN_LEAD = 24, TRAIN_PACE = 0.6, TRAIN_CARS = 3, WAGON = 7.4, TRAIN_SCALE = 1.5;   // a wagon's spacing, and the train drawn 1.5x (small, it read as floor toys)
// ☁️ v1.29 Cloud Kingdom. A rainbow stretch: a band RAINBOW.half wide each way that weaves across the track (amp, one
// wave every RAINBOW.wave), and a car that stays on it gets RAINBOW.top more top speed and speeds up RAINBOW.acc times
// faster. A bouncy cloud: CLOUD.len long in one lane (CLOUD.half each way); a car that drives onto it is thrown up at
// CLOUD.base + CLOUD.kick x its speed, never less than vy[0] or more than vy[1] (a ceiling, so the fastest car does not
// fly for seconds), and lands with a boost. A wind stretch pushes cars sideways at WIND.push units a second, eased in
// and out over WIND.ramp; on a track with gusts the push comes and goes along the stretch.
export const RAINBOW = { half: 1.4, top: 1.08, acc: 1.5, amp: 1.3, wave: 160 };   // amp + half stays clear of the walls, and the weave is slower sideways than the slowest car steers
// vy was [9, 13]: the hop read as no hop from the chase camera. reach caps how far a flight goes (a faster car hops a
// little lower): a full Storm Crown with a boost flew about 90 on the ceiling alone, past the next loop. A cloud keeps
// clear + 12 (the gap kept to the next thing) free after it, more than reach.
export const CLOUD = { len: 4, half: 1.5, kick: 0.22, base: 6, vy: [11, 15], reach: 56, clear: 46 };
export const WIND = { push: 1.5, ramp: 8, gust: 30 };
export const rainbowX = (rb, s) => rb.amp * Math.sin(2 * Math.PI * (s - rb.s0) / rb.wave);
/* the wind's push here (units a second, + toward the right), for a car at race distance dist */
export function windAt(T, dist) {
  if (!T.winds?.length) return 0;
  const s = ((dist % T.L) + T.L) % T.L, w = T.winds.find(w => s >= w.s0 && s <= w.s1);
  if (!w) return 0;
  const ease = Math.min(1, (s - w.s0) / WIND.ramp, (w.s1 - s) / WIND.ramp);
  return w.dir * WIND.push * ease * (T.track.gusts ? 0.55 + 0.45 * Math.sin(2 * Math.PI * (s - w.s0) / WIND.gust) : 1);
}
// 🦕 M8 Dino Jungle: grab the vine to swing over the mud. A puddle lies in one lane (MUD.half each way, MUD.len long) and
// a car in it has only MUD.top of its top speed and drops to it at MUD.drag starter speeds a second. A vine hangs in one lane (VINE.half
// each way) before a mud pool as wide as the road (from pool[0] to pool[1] after the vine). A car that drives into the
// vine swings VINE.reach along the track whatever its speed, up to VINE.high above the road, and lands with a boost.
export const MUD = { half: 1.45, len: [9, 14], top: 0.62, drag: 3, rival: 0.85 };
export const VINE = { len: 3, half: 1.5, reach: 42, high: 4.5, pool: [8, 34], clear: 46 };
/* how far through its swing a car is (0 to 1), or null when it holds no vine */
export const swingAt = p => p.vine >= 0 ? clamp((p.dist - p.vineFrom) / VINE.reach, 0, 1) : null;
// 🪵 v1.43 a log bridge: two big logs lie on the road's edges over a river, so a car can go only LOGS.lim from the middle.
// The road gets narrow over LOGS.ease units at each end, so no car is pushed sideways at once.
export const LOGS = { len: [34, 46], lim: 1.6, ease: 12, bump: 0.16 };   // bump: the speed a log takes (a plain wall takes 0.1)
/* the farthest sideways a car can go here (LIMIT, less on a log bridge) */
export function limitAt(T, dist) {
  if (!T.bridges?.length) return LIMIT;
  const s = ((dist % T.L) + T.L) % T.L, b = T.bridges.find(b => s > b.s0 - LOGS.ease && s < b.s1 + LOGS.ease);
  if (!b) return LIMIT;
  const k = Math.min(1, (s - b.s0 + LOGS.ease) / LOGS.ease, (b.s1 + LOGS.ease - s) / LOGS.ease);
  return LIMIT + (LOGS.lim - LIMIT) * k;
}
// 👣 v1.43 a herd of small dinosaurs beside the road. It waits HERD.gap ahead of the car, then runs along while the car
// drives HERD.run and slowly comes past it, so it stays near the car and in view (like the rare friends in src/rare.js).
export const HERD = { gap: 36, run: 170, n: 6, x: [6.6, 11], back: 3.6, len: 206 }, HERD_RUN = HERD;
// 🌴 v1.45 a jungle track's rare friend (src/rare.js WILD) runs the same way, on its own stretch (T.stroll), x from the middle
export const STROLL = { gap: 48, run: 90, len: 139, x: 8.6, pow: 4 };
/* what the friend's height is counted from: the ground, or in the sky (where there is none) and for one that flies over the
   road, the middle of the road beside it. f: the friend (src/rare.js), or none for the world's usual */
export const strollBase = (T, s, f = null) => T.track.world === "cloud" || f?.road ? toyPoint(T, s, 0, 0)[1] : 0;
export const strollX = f => f?.x ?? STROLL.x;
export const strollAt = (T, dist) => herdAt(T, dist, T.stroll, STROLL);
/* where the herd is for a car at race distance dist: { ahead (of the car, along the track), s (its first dinosaur), going } */
export function herdAt(T, dist, h = T.herd, HERD = HERD_RUN) {
  if (!h) return null;
  let u = (((dist - h.s0) % T.L) + T.L) % T.L; if (u > T.L - 120) u -= T.L;   // still on the way to it
  const run = clamp(u, 0, HERD.run), ahead = HERD.gap * (1 - (run / HERD.run) ** (HERD.pow || 2));   // far ahead for longer, where an upright phone sees it
  return { u, going: u > 0 && u < HERD.run, s: h.s0 + run + ahead, ahead: run + ahead - u };
}
/* the mud under a car at race distance dist, x across the road, or null */
export function mudAt(T, dist, x) {
  if (!T.muds?.length) return null;
  const s = ((dist % T.L) + T.L) % T.L;
  return T.muds.find(m => s >= m.s0 && s <= m.s1 && Math.abs(x - m.x) < m.half) || null;
}
/* curvature of a plan (smoothed so banking doesn't jitter): positive = turning right */
function curvature(P) {
  const NP = P.N, step = P.step, K = new Float64Array(NP);
  for (let i = 0; i < NP; i++) { let dh = P.H[(i + 1) % NP] - P.H[(i - 1 + NP) % NP]; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); K[i] = dh / (2 * step); }
  const KS = new Float64Array(NP), W = 14;
  for (let i = 0; i < NP; i++) { let a = 0; for (let k = -W; k <= W; k++) a += K[(i + k + NP) % NP]; KS[i] = a / (2 * W + 1); }
  return { K, KS };
}
/* the most curve a plan may have (the track can't bend tighter) */
export const MAX_BEND = 0.055;

// 🔧 v1.31 a built track (src/toy/build.js) is cached by its pieces, a game's track by its id. Only the last few
// built tracks are kept, so building many in one sitting does not fill the memory.
const cache = new Map(), BUILT_KEEP = 8;
const cacheKey = track => track.pieces ? "built:" + track.pieces : track.id;
/* road: what a crazy race (src/crazy.js) puts all over it, on a copy, so the plain track stays as it is */
export function buildToyTrack(track, road = "") {
  if (road) { const key = cacheKey(track) + "~" + road; if (!cache.has(key)) cache.set(key, crazyToy(buildToyTrack(track), road)); return cache.get(key); }
  const key = cacheKey(track);
  if (cache.has(key)) return cache.get(key);
  const r = rng(track.seed * 7919);
  // 1) and 2): the plan seen from above and the features on it (a built track's come from its pieces)
  const { P, NP, step, KS, loops, jumps, big, boosts, hills, rainbows, clouds, winds, muds, vines, bridges, used, nC } = track.pieces ? pieceLayout(track) : randomLayout(track, r);
  const T = finishTrack(track, r, { P, NP, step, KS, loops, jumps, big, boosts, hills, rainbows, clouds, winds, muds, vines, bridges, used, nC });
  if (track.pieces) { const built = [...cache.keys()].filter(k => k.startsWith("built:")); if (built.length >= BUILT_KEEP) cache.delete(built[0]); }
  cache.set(key, T);
  return T;
}

// 🧱 v1.64 Block road: towers of toy blocks in the lanes. A car that drives into one smashes it: it flies off, gives BLOCKS.kick seconds
// of more top speed (on top of Turbo, which burns most of a race by then), and stands there again BLOCKS.back seconds later. half: how far from its middle a car still hits it. It never slows a car
export const BLOCKS = { kick: 0.7, back: 5, half: 1.5, size: 1.55, high: 2 };
// 🎈 v1.65 Balloon road: balloons in threes, one behind the other in a lane. A car pops them by driving into them, and every third one gives BALLOONS.kick seconds of more
// top speed. They are kept in T.blocks, so a hit goes on the tape as a smashed tower does. Rivals leave them alone. high: a car above this flies over them
export const BALLOONS = { of: 3, step: 9, gap: 26, kick: 1.6, high: 3.2 };
// 🌈 v1.65 Rainbow ride: one rainbow all along the road, weaving wider than a plain one, so a car that only holds the middle leaves it at every bend of it
export const RIDE = { amp: 1.7, wave: 170, least: 30 };
// 🥚 v1.66 Egg road: dinosaur eggs on the road, one at a time. A car that drives into one hatches it: a baby dinosaur hops out and runs ahead of the car
// for EGGS.kick seconds, and the car has more top speed for just as long. They are kept in T.blocks as the balloons are, and rivals leave them alone. high: a car above this flies over them
export const EGGS = { gap: 24, kick: 1.5, high: 2.6 };
// 🪢 v1.66 Vine road: vine after vine, every VINES.gap units where the road is free for a swing, in place of the road's own vines and mud.
// kick: seconds of more top speed after each swing (with Mud Flaps a missed vine cost next to nothing, and then a caught one was worth nothing)
export const VINES = { kick: 1.2, gap: 60, before: 14, after: 48 };
/* v1.64 a copy of a built track with coins, ? boxes or towers of blocks all over it. No luck in it: the same road each time. The road
   itself (its shape, loops, gaps and boosters) is shared with the plain track */
export function crazyToy(T0, road) {
  const T = { ...T0, road, coins: T0.coins.map(c => ({ ...c, taken: false })), boxes: T0.boxes.map(b => ({ ...b, until: [0, 0, 0] })), blocks: [] }, { N } = T;
  // clear road from a units before s to b units after it: no loop, gap or booster, and none of its own boxes
  const clear = (s, a, b) => { for (let q = s - a; q <= s + b; q += DS) if (T.flag[sampleAt(T, q)] & (3 | 4 | 16 | 64 | 128)) return false; return T.boxes.every(x => Math.abs(x.s - s) > 7) && !T.vines.some(v => s + b > v.s0 - 4 && s - a < v.s0 + VINE.reach + 4) && !T.bridges.some(q => s + b > q.s0 - LOGS.ease && s - a < q.s1 + LOGS.ease); };   // v1.66: no mud, no swing and no log bridge either
  const end = T.L - 24;
  if (road === "coins") {   // two rows that weave, one on each side, in place of the road's own rows (the ones on a loop or over a gap stay)
    T.coins = T.coins.filter(c => c.loop || c.air);
    for (let s = 30; s < end; s += 8) if (clear(s, 1, 1)) for (const side of [-1, 1]) T.coins.push({ s, x: side * (1.6 + 0.8 * Math.sin(s * 0.06)), h: 0, taken: false, big: 1.1 });
    T.coins.sort((a, b) => a.s - b.s); for (const c of T.coins) c.i = Math.floor(c.s / DS) % N;
  }
  if (road === "boxes") for (let s = 45; s < end; s += 40) { let q = s; while (q < s + 24 && !clear(q, 8, 4)) q += 2; if (q >= s + 24 || q >= end) continue; T.boxes.push({ s: q, i: sampleAt(T, q), xs: [-2.4, 0, 2.4], until: [0, 0, 0] }); }
  if (road === "blocks") { const rows = [[-2.2], [0, 2.2], [0], [-2.2, 2.2], [2.2], [-2.2, 0]]; let n = 0;
    for (let s = 45; s < end; s += 20) { let q = s; while (q < s + 12 && !clear(q, 8, 5)) q += 2; if (q >= s + 12 || q >= end) continue; for (const x of rows[n % rows.length]) T.blocks.push({ s: q, i: sampleAt(T, q), x, hitAt: -99, dir: 0, v: 0 }); n++; } }
  if (road === "balloons") { const lanes = [-2.2, 0, 2.2, 0], { of, step, gap } = BALLOONS, len = (of - 1) * step; let n = 0;
    for (let s = 45; s + len < end; s += 2) { if (!clear(s, 8, len + 5)) continue; for (let j = 0; j < of; j++) T.blocks.push({ s: s + j * step, i: sampleAt(T, s + j * step), x: lanes[n % 4], n, hitAt: -99, dir: 0, v: 0 }); n++; s += len + gap - 2; }
    T.coins = T.coins.filter(c => c.h || c.loop || !T.blocks.some(b => Math.abs(b.s - c.s) < 3 && Math.abs(b.x - c.x) < 1.6)); }
  if (road === "eggs") { const lanes = [-2.2, 0, 2.2, -2.2, 2.2, 0]; let n = 0;
    // side: where its baby runs, never in the next egg's lane
    for (let s = 40; s < end; s += 2) { if (!clear(s, 5, 4)) continue; T.blocks.push({ s, i: sampleAt(T, s), x: lanes[n % 6], side: -Math.sign(lanes[(n + 1) % 6]) || Math.sign(lanes[n % 6]) || 1, n, hitAt: -99, dir: 0, v: 0 }); n++; s += EGGS.gap - 2; }
    T.coins = T.coins.filter(c => c.h || c.loop || !T.blocks.some(b => Math.abs(b.s - c.s) < 3 && Math.abs(b.x - c.x) < 1.6)); }
  if (road === "vines") {   // its own vines and mud go, and new vines come wherever a swing has room
    T.flag = T0.flag.map(f => f & ~(64 | 128)); T.vines = []; T.muds = []; const lanes = [0, 0, -2.2, -2.2, 0, 2.2, 2.2];
    const room = s => { for (let q = s - VINES.before; q <= s + VINES.after; q += DS) { const i = sampleAt(T, q); if (T.flag[i] & (3 | 4) || Math.abs(T.k[i]) > 0.02 || limitAt(T, q) < LIMIT) return false; }
      return true; };
    for (let s = 52; s + VINES.after < end; s += 2) { if (!room(s)) continue; const id = T.vines.length; T.vines.push({ s0: s, s1: s + VINE.len, x: lanes[id % lanes.length], id }); T.muds.push({ s0: s + VINE.pool[0], s1: s + VINE.pool[1], x: 0, half: HW, pool: true, id }); s += VINES.gap - 2; }
    const mark = (a, b, bit) => { for (let i = Math.floor(a / DS); i <= Math.floor(b / DS); i++) T.flag[i % N] |= bit; }; for (const m of T.muds) mark(m.s0, m.s1, 64); for (const v of T.vines) mark(v.s0, v.s1, 128);
    const under = (s, a) => T.vines.some(v => s > v.s0 - a && s < v.s0 + VINE.reach + 4); T.boxes = T.boxes.filter(b => !under(b.s, 8)); for (let s = 60; s < end; s += 2) if (clear(s, 10, 8) && T.boxes.every(b => Math.abs(b.s - s) > 150)) T.boxes.push({ s, i: sampleAt(T, s), xs: [-2.4, 0, 2.4], until: [0, 0, 0] });
    T.coins = T.coins.filter(c => c.loop || (c.air ? T.flag[c.i] & 2 : !under(c.s, 18)));
    for (const v of T.vines) { for (let s = v.s0 - 12; s < v.s0 - 3; s += 4) T.coins.push({ s, x: v.x, h: 0, taken: false }); for (let j = 0; j < 6; j++) { const u = (j + 1) / 7; T.coins.push({ s: v.s0 + VINE.reach * u, x: v.x, h: VINE.high * Math.sin(Math.PI * u), air: true, taken: false }); } }
    T.coins.sort((a, b) => a.s - b.s); for (const c of T.coins) c.i = Math.floor(c.s / DS) % N;
  }
  if (road === "rainbows") {   // between the loops, gaps, boosters and clouds, in place of the road's own rainbows, with its coins down its middle
    T.flag = T0.flag.map(f => f & ~8); T.rainbows = []; const open = s => !(T.flag[sampleAt(T, s)] & (3 | 4 | 16));
    for (let s = 20; s < T.L - 12; s += DS) { if (!open(s)) continue; let e = s; while (e < T.L - 12 && open(e + DS)) e += DS; if (e - s > RIDE.least) T.rainbows.push({ s0: s + 2, s1: e - 2, amp: RIDE.amp, wave: RIDE.wave }); s = e; }
    T.coins = T.coins.filter(c => c.h || c.loop);
    for (const rb of T.rainbows) { for (let i = Math.floor(rb.s0 / DS); i <= Math.floor(rb.s1 / DS); i++) T.flag[i % N] |= 8; for (let s = rb.s0 + 6; s < rb.s1 - 4; s += 11) T.coins.push({ s, x: rainbowX(rb, s), h: 0, taken: false }); }
    T.coins.sort((a, b) => a.s - b.s); for (const c of T.coins) c.i = Math.floor(c.s / DS) % N;
  }
  if (road === "pillows") {   // the bouncy clouds of Cloud Kingdom as pillows, on both sides or in the middle, with an arc of coins over each
    T.flag = T0.flag.slice(); T.clouds = []; const rows = [[-2.2, 2.2], [0]]; let n = 0;   // never side by side: two in one read as an open book
    for (let s = 40; s < T.L - CLOUD.reach - 14; s += 4) { if (!clear(s, 22, CLOUD.reach + 10)) continue;   // (22: a car that lands from a gap would fly over it)
      for (const x of rows[n % 2]) { T.clouds.push({ s0: s, s1: s + CLOUD.len, x, id: T.clouds.length }); for (let j = 0; j < 4; j++) { const u = (j + 0.5) / 4; T.coins.push({ s: s + CLOUD.len + 32 * u, x, h: 12 * u * (1 - u), air: true, taken: false }); } }
      for (let i = Math.floor(s / DS); i <= Math.floor((s + CLOUD.len) / DS); i++) T.flag[i % N] |= 16; n++; s += CLOUD.reach + 6; }
    T.coins = T.coins.filter(c => c.h || c.loop || !T.clouds.some(q => c.s > q.s0 - 3 && c.s < q.s1 + 2)).sort((a, b) => a.s - b.s); for (const c of T.coins) c.i = Math.floor(c.s / DS) % N;
  }
  T.coinsAt = new Map(); for (const c of T.coins) { if (!T.coinsAt.has(c.i)) T.coinsAt.set(c.i, []); T.coinsAt.get(c.i).push(c); }
  T.boxAt = new Map(T.boxes.map(b => [b.i, b]));
  T.blockAt = new Map(); for (const b of T.blocks) { if (!T.blockAt.has(b.i)) T.blockAt.set(b.i, []); T.blockAt.get(b.i).push(b); }
  return T;
}

/* 🔧 v1.31 the plan and features of a built track: each piece lands in its own square of the floor (src/toy/build.js) */
function pieceLayout(track) {
  const P = piecePlan(track.pieces, track.start), NP = P.N, step = P.step, { KS } = curvature(P);
  const loops = [], jumps = [], boosts = [], used = [], hills = [], clouds = [], rainbows = [];
  const at = (i, u) => P.index(i, u);   // the plan index u units into piece i
  // the stretch from u0 to u1 units into piece i, kept clear of coin rows and boxes (its end may pass NP, never wraps)
  const keep = (i, u0, u1) => used.push([at(i, u0), at(i, u0) + Math.round((u1 - u0) / step)]);
  for (let i = 0; i < track.pieces.length; i++) {
    const p = track.pieces[i];
    // a ramp: the ramp from +4, the gap from +16 (its plan spot), the landing to +46, all inside its square
    if (p === "J") { jumps.push(at(i, 4 + RAMP)); keep(i, 0, CELL); }
    // a loop: the circle at the middle, its sideways drift in its own square, and a booster at its start for speed
    if (p === "O") { loops.push(at(i, CELL / 2)); boosts.push(at(i, 3)); keep(i, 0, CELL); }
    // a booster: 6 long, in the middle of its square
    if (p === "B") { boosts.push(at(i, CELL / 2 - 3)); keep(i, CELL / 2 - 10, CELL / 2 + 10); }
    // 🔧 v1.33 a hill: one hump from +3 to +47, BUILT.hill high at the middle (the race keeps a car on a hill; nothing
    // launches from its top)
    if (p === "H") { hills.push({ c: at(i, CELL / 2), half: (CELL / 2 - 3) / step, h: BUILT.hill }); keep(i, 0, CELL); }
    // a bouncy cloud: three side by side across the road at +3, so every car bounces; the flight's ceiling
    // (CLOUD.reach) lands it in the next square's first few units, before any ramp's gap or loop there
    if (p === "C") { for (const x of BUILT.cloudX) clouds.push({ c: at(i, BUILT.cloudAt), x }); keep(i, 0, CELL); }
    // a rainbow: a band from +4 to +46, weaving as on Cloud Kingdom's own rainbows
    if (p === "W") { rainbows.push({ c: at(i, CELL / 2), half: (CELL / 2 - 4) / step }); keep(i, 0, CELL); }
  }
  return { P, NP, step, KS, loops, jumps, big: -1, boosts, hills, rainbows, clouds, winds: [], used, nC: 1 };
}

/* The plan of a built track: straights and quarter turns through the middle of each square, sampled every DS (a
   little more or less, so the samples close the loop), starting at the middle of the first piece (the start line).
   index(i, u): the plan sample u units into piece i. */
export const CELL = 50;   // a square of the floor: a quarter turn through it bends 1/25, under MAX_BEND
// 🔧 v1.33 the new pieces: a hill's height, and where a cloud piece's three clouds sit (units into the square, and
// across the road: three lanes of CLOUD.half each way cover the whole road between the walls)
export const BUILT = { hill: 8, cloudAt: 3, cloudX: [-2.2, 0, 2.2] };
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];   // east, south, west, north (a right turn is the next one)
export const turnOf = p => p === "L" ? -1 : p === "R" ? 1 : 0;
export const pieceLen = p => turnOf(p) ? Math.PI * CELL / 4 : CELL;
export function piecePlan(pieces, start = { x: 0, y: 0, dir: 0 }) {
  const segs = []; let x = start.x * CELL, z = start.y * CELL, dir = start.dir, len = 0;
  for (const p of pieces) {
    const t = turnOf(p), h0 = dir * Math.PI / 2, [dx, dz] = DIRS[dir];
    const ex = x - dx * CELL / 2, ez = z - dz * CELL / 2;   // where the piece starts: the middle of the square's edge
    segs.push({ p, t, h0, ex, ez, s0: len, len: pieceLen(p), cx: ex + t * (CELL / 2) * -Math.sin(h0), cz: ez + t * (CELL / 2) * Math.cos(h0) });
    len += pieceLen(p);
    dir = (dir + t + 4) % 4; x += DIRS[dir][0] * CELL; z += DIRS[dir][1] * CELL;
  }
  const s0 = CELL / 2, N = Math.floor(len / DS), step = len / N, X = new Float64Array(N), Z = new Float64Array(N), H = new Float64Array(N);
  let k = 0;
  for (let i = 0; i < N; i++) {
    const s = (s0 + i * step) % len;
    while (k < segs.length - 1 && segs[k + 1].s0 <= s) k++;
    while (k > 0 && segs[k].s0 > s) k--;
    const g = segs[k], u = s - g.s0, r = CELL / 2;
    if (!g.t) { X[i] = g.ex + Math.cos(g.h0) * u; Z[i] = g.ez + Math.sin(g.h0) * u; H[i] = g.h0; }
    else { const h = g.h0 + g.t * u / r; X[i] = g.cx + g.t * r * Math.sin(h); Z[i] = g.cz - g.t * r * Math.cos(h); H[i] = h; }
  }
  const index = (i, u) => Math.round(((((segs[i].s0 + u - s0) % len) + len) % len) / step) % N;
  return { X, Z, H, N, step, L: len, index };
}

/* a game's track: a wobbly loop with its features placed at random (seeded), the way every track before v1.31 is made */
function randomLayout(track, r) {
  const d = track.diff || 12;

  // 1) the plan seen from above: a wobbly closed loop around the playroom floor
  // (try a few layouts and keep the first one with no curve tighter than the track can bend around)
  let P, NP, step, K, KS;
  for (let tries = 0; tries < 40; tries++) {
    const n = 9 + Math.floor(r() * 4), RX = 160 + r() * 50, RZ = 110 + r() * 35;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.3, rad = 0.72 + r() * 0.42;
      pts.push([Math.cos(a) * RX * rad, Math.sin(a) * RZ * rad]);
    }
    P = planCurve(pts); NP = P.N; step = P.step;
    ({ K, KS } = curvature(P));
    if (Math.max(...K.map(Math.abs)) < MAX_BEND) break;
  }

  // 2) features, placed on straight-ish stretches of the plan, never too close to each other or to the start line
  const used = [];
  const free = (a, b) => a > 40 / step && b < NP - 40 / step && used.every(([u, v]) => b < u - 30 / step || a > v + 30 / step);
  const straight = (a, b) => { for (let i = a; i <= b; i++) if (Math.abs(KS[(i + NP) % NP]) > 0.009) return false; return true; };
  const find = (before, after, tries = 400) => {
    for (let t = 0; t < tries; t++) {
      const c = Math.floor(r() * NP), a = c - Math.ceil(before / step), b = c + Math.ceil(after / step);
      if (free(a, b) && straight(a, b)) { used.push([a, b]); return c; }
    }
    return -1;
  };
  const loops = [], jumps = [], hills = [], boosts = [];
  // ☁️ a Cloud Kingdom track keeps one loop and one jump, so its own new thing has room
  // (🦕 a Dino Jungle track the same)
  const sky = track.world === "cloud" || track.world === "jungle", nLoops = sky ? 1 : d >= 12.6 ? 2 : 1, nC = track.double ? 2 : 1;   // 🎢 v1.27: on Double Loop every loop is two in a row
  for (let k = 0; k < nLoops; k++) { const c = nC > 1 ? find(55, 40) : find(45, 30); if (c >= 0) loops.push(c); }
  // 📦 v1.27: on Toy Box Jump the first jump is a big one, over an open toy box, with a booster before its ramp
  let big = -1;
  // on Cloud Bounce the clouds are the jumps (with a plastic jump too, it had room for only two clouds)
  const nJumps = sky ? (track.clouds && !track.gusts ? 0 : 1) : 2;
  for (let k = 0; k < nJumps; k++) { const wide = track.bigJump && k === 0, c = wide ? find(46, 80) : find(20, 40); if (c >= 0) { jumps.push(c); if (wide) big = c; } }
  if (big >= 0) boosts.push(big - Math.round(BIG.ramp / step) - Math.round(14 / step));
  for (const c of loops) boosts.push(c - Math.round(32 / step));               // a booster right before every loop
  for (let k = 0; k < 2; k++) { const c = find(6, 10, 300); if (c >= 0) boosts.push(c); }
  // ☁️ v1.29: rainbow stretches and wind stretches (on curves too), and bouncy clouds on straights with room to land
  const rainbows = [], clouds = [], winds = [];
  // they may sit closer to each other (12 units) than the loops and jumps do (30)
  const near = (a, b) => a > 40 / step && b < NP - 40 / step && used.every(([u, v]) => b < u - 12 / step || a > v + 12 / step);
  const findAny = (half, tries = 300) => {
    for (let t = 0; t < tries; t++) { const c = Math.floor(r() * NP), a = c - Math.ceil(half / step), b = c + Math.ceil(half / step); if (near(a, b)) { used.push([a, b]); return c; } }
    return -1;
  };
  if (track.rainbow) for (let k = 0; k < (track.gusts ? 1 : 3); k++) { const half = 30 + r() * 15, c = findAny(half); if (c >= 0) rainbows.push({ c, half: half / step }); }
  // a cloud needs gentle curves only (straights are few once the loops and jumps have theirs) and room to land
  const gentle = (a, b) => { for (let i = a; i <= b; i++) if (Math.abs(KS[(i + NP) % NP]) > 0.02) return false; return true; };
  const findCloud = (tries = 400) => {
    for (let t = 0; t < tries; t++) { const c = Math.floor(r() * NP), a = c - Math.ceil(4 / step), b = c + Math.ceil(CLOUD.clear / step); if (near(a, b) && gentle(a, b)) { used.push([a, b]); return c; } }
    return -1;
  };
  if (track.clouds) for (let k = 0; k < (track.gusts ? 3 : 5); k++) { const c = findCloud(); if (c >= 0) clouds.push({ c, x: [-2.2, 0, 2.2][Math.floor(r() * 3)] }); }
  if (track.wind) for (let k = 0; k < (track.gusts ? 2 : 3); k++) { const half = 25 + r() * 15, c = findAny(half); if (c >= 0) winds.push({ c, half: half / step, dir: r() < 0.5 ? -1 : 1 }); }
  // 🦕 M8 vines (each with its mud pool) on gentle curves with room to land, then puddles in one lane, on curves too
  const muds = [], vines = [], lane = () => [-2.2, 0, 2.2][Math.floor(r() * 3)];
  const findVine = (tries = 400) => {
    for (let t = 0; t < tries; t++) { const c = Math.floor(r() * NP), a = c - Math.ceil(6 / step), b = c + Math.ceil(VINE.clear / step); if (near(a, b) && gentle(a, b)) { used.push([a, b]); return c; } }
    return -1;
  };
  // 🪵 v1.43 log bridges first: they are the longest, and need gentle curves
  const bridges = [];
  if (track.logs) for (let k = 0; k < track.logs; k++) for (let t = 0; t < 500; t++) {
    const len = LOGS.len[0] + r() * (LOGS.len[1] - LOGS.len[0]), c = Math.floor(r() * NP), h = (len / 2 + LOGS.ease) / step, a = c - Math.ceil(h), b = c + Math.ceil(h);
    if (near(a, b) && gentle(a, b)) { used.push([a, b]); bridges.push({ c, len }); break; }
  }
  if (track.vines) for (let k = 0; k < (track.vineN || 4); k++) { const c = findVine(); if (c >= 0) vines.push({ c, x: lane() }); }
  if (track.mud) for (let k = 0; k < (track.mudN || 6); k++) { const len = MUD.len[0] + r() * (MUD.len[1] - MUD.len[0]), c = findAny(len / 2 + 1); if (c >= 0) muds.push({ c, len, x: lane() }); }
  for (let k = 0; k < 4; k++) {
    const len = 50 + Math.floor(r() * 30), c = find(len / 2, len / 2, 200);
    if (c >= 0) hills.push({ c, half: len / 2 / step, h: 4 + r() * 5 });
  }
  return { P, NP, step, KS, loops, jumps, big, boosts, hills, rainbows, clouds, winds, muds, vines, bridges, used, nC };
}

/* 3) and on: everything after the plan and its features, the same for every track (the path with its loops, the
   heights, coins, power-up boxes and the lookups the race uses). r is the track's random numbers, after its layout. */
function finishTrack(track, r, { P, NP, step, KS, loops, jumps, big, boosts, hills, rainbows, clouds, winds, muds = [], vines = [], bridges = [], used, nC }) {
  const R = 7;   // a loop's radius
  // elevation of the plan (above BASE_Y), and the jump gaps
  const E = new Float64Array(NP), GAP = new Uint8Array(NP);
  for (const hl of hills) for (let i = -Math.ceil(hl.half); i <= hl.half; i++) { const u = (i + hl.half) / (2 * hl.half); E[(hl.c + i + NP) % NP] += hl.h * (1 - Math.cos(2 * Math.PI * u)) / 2; }
  const gapLen = c => c === big ? BIG.gap : GAPL;
  for (const c of jumps) {
    const J = c === big ? BIG : { ramp: RAMP, gap: GAPL, land: LAND, rampH: RAMP_H, landH: LAND_H, lip: 0 };
    const a = Math.round(J.ramp / step), g = Math.round(J.gap / step), l = Math.round(J.land / step);
    // the big ramp ends steeper (lip), so it throws the car higher and farther
    for (let i = 0; i < a; i++) { const u = i / a; E[(c - a + i + NP) % NP] += J.rampH * ((1 - J.lip) * smooth(u) + J.lip * u * u); }
    for (let i = 0; i < g; i++) { E[(c + i) % NP] += J.rampH + (J.landH - J.rampH) * i / g; GAP[(c + i) % NP] = 1; }
    for (let i = 0; i < l; i++) E[(c + g + i) % NP] += J.landH * (1 - smooth(i / l));
  }

  // 3) the final path: walk the plan, and at each loop spot insert a full vertical circle
  const loopAt = new Map(loops.map(c => [c, true]));
  const lat = new Float64Array(NP);   // sideways shift so the loop's way out passes beside its way in
  // a double loop drifts twice as far sideways (each circle passes beside the one before it)
  const SH = 8.4, SHT = SH * nC, BL = Math.round((nC > 1 ? 36 : 25) / step);
  for (const c of loops) for (let i = 0; i < BL; i++) {
    lat[(c - BL + i + NP) % NP] += -SHT / 2 * smooth(i / BL);
    lat[(c + i) % NP] += SHT / 2 * (1 - smooth(i / BL));
  }
  const out = { px: [], py: [], pz: [], fx: [], fy: [], fz: [], ux: [], uy: [], uz: [], rx: [], ry: [], rz: [], k: [], bank: [], flag: [] };
  // flag bits: 1 loop, 2 gap, 4 booster
  const push = (p, f, u, rt, k, bank, flag) => {
    out.px.push(p[0]); out.py.push(p[1]); out.pz.push(p[2]); out.fx.push(f[0]); out.fy.push(f[1]); out.fz.push(f[2]);
    out.ux.push(u[0]); out.uy.push(u[1]); out.uz.push(u[2]); out.rx.push(rt[0]); out.ry.push(rt[1]); out.rz.push(rt[2]);
    out.k.push(k); out.bank.push(bank); out.flag.push(flag);
  };
  const planS = [];        // final index -> plan index (for mapping features)
  const finalOf = new Int32Array(NP);
  const loopsOut = [], gapsOut = [];
  for (let i = 0; i < NP; i++) {
    const h = P.H[i], fwd = [Math.cos(h), 0, Math.sin(h)], right = [-Math.sin(h), 0, Math.cos(h)];
    if (loopAt.has(i)) {
      // the way in ends on the left (-SH/2) and the way out starts on the right (+SH/2), so the loop drifts sideways
      const g0 = [P.X[i], BASE_Y + E[i], P.Z[i]], M = Math.round(2 * Math.PI * R / DS), group = [];
      for (let n = 0; n < nC; n++) {
        const start = out.px.length;
        for (let m = 0; m < M; m++) {
          const ph = (m / M) * 2 * Math.PI, side = SHT * ((n * M + m) / (nC * M) - 0.5);
          const pos = [g0[0] + fwd[0] * R * Math.sin(ph) + right[0] * side, g0[1] + R * (1 - Math.cos(ph)), g0[2] + fwd[2] * R * Math.sin(ph) + right[2] * side];
          const f = [fwd[0] * Math.cos(ph), Math.sin(ph), fwd[2] * Math.cos(ph)], u = [-fwd[0] * Math.sin(ph), Math.cos(ph), -fwd[2] * Math.sin(ph)];
          push(pos, f, u, right, 0, 0, 1); planS.push(i);
        }
        // n: which circle of its group, first / last: the group's ends (the loop stands go there), end: where the
        // whole group ends (a car that falls off any circle is put back after all of them)
        const lp = { s0: start * DS, s1: out.px.length * DS, R, n, first: n === 0, last: n === nC - 1 };
        group.push(lp); loopsOut.push(lp);
      }
      for (const lp of group) lp.end = group[group.length - 1].s1;
    }
    finalOf[i] = out.px.length;
    const slope = (E[(i + 1) % NP] - E[(i - 1 + NP) % NP]) / (2 * step);
    const bank = clamp(KS[i] * 22, -0.45, 0.45);
    let f = [fwd[0], slope, fwd[2]]; const fl = Math.hypot(...f); f = f.map(v => v / fl);
    // up: world up tilted toward the inside of the curve, then made square to the forward direction
    let u = [right[0] * Math.sin(bank), Math.cos(bank), right[2] * Math.sin(bank)];
    const dot = u[0] * f[0] + u[1] * f[1] + u[2] * f[2]; u = [u[0] - dot * f[0], u[1] - dot * f[1], u[2] - dot * f[2]]; const ul = Math.hypot(...u); u = u.map(v => v / ul);
    const rt = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]];
    const pos = [P.X[i] + right[0] * lat[i], BASE_Y + E[i], P.Z[i] + right[2] * lat[i]];
    push(pos, f, u, rt, KS[i], bank, GAP[i] ? 2 : 0); planS.push(i);
  }
  const N = out.px.length, L = N * DS;
  const T = { track, N, L, R };
  for (const k of Object.keys(out)) T[k] = Float32Array.from(out[k]);
  // the low side of a banked corner must not dip through the playroom floor (v1.11): find the lowest point of the
  // track's underside and lift the whole track if needed (the race only uses height differences, so nothing changes)
  { let low = Infinity; const O = HW + 0.35;
    for (let i = 0; i < T.py.length; i++) for (const x of [-O, O]) low = Math.min(low, T.py[i] + T.ry[i] * x - T.uy[i] * 0.35);
    if (low < FLOOR_GAP) for (let i = 0; i < T.py.length; i++) T.py[i] += FLOOR_GAP - low; }
  const fi = c => finalOf[(c + NP) % NP];
  for (const c of jumps) { const a = fi(c), b = fi(c + Math.round(gapLen(c) / step)); gapsOut.push({ s0: a * DS, s1: b * DS, i0: a, i1: b, big: c === big }); }
  T.loops = loopsOut; T.gaps = gapsOut;
  // booster stations: 6 units long, the whole width of the track
  T.boosts = boosts.map((c, id) => { const a = fi(c); for (let j = 0; j < Math.round(6 / DS); j++) T.flag[(a + j) % N] |= 4; return { s0: a * DS, s1: (a + Math.round(6 / DS)) * DS, id }; });
  // ☁️ v1.29: flag bits 8 rainbow, 16 cloud, 32 wind (what the race checks under each car)
  const mark = (s0, s1, bit) => { for (let i = Math.floor(s0 / DS); i <= Math.floor(s1 / DS); i++) T.flag[i % N] |= bit; };
  T.rainbows = rainbows.map(({ c, half }) => ({ s0: fi(c - Math.round(half)) * DS, s1: fi(c + Math.round(half)) * DS, amp: RAINBOW.amp, wave: RAINBOW.wave }));
  T.clouds = clouds.sort((a, b) => a.c - b.c).map(({ c, x }, id) => ({ s0: fi(c) * DS, s1: fi(c) * DS + CLOUD.len, x, id }));
  T.winds = winds.map(({ c, half, dir }) => ({ s0: fi(c - Math.round(half)) * DS, s1: fi(c + Math.round(half)) * DS, dir }));
  for (const rb of T.rainbows) mark(rb.s0, rb.s1, 8);
  for (const cl of T.clouds) mark(cl.s0, cl.s1, 16);
  for (const w of T.winds) mark(w.s0, w.s1, 32);
  // 🦕 M8: flag bits 64 mud, 128 vine
  T.vines = vines.sort((a, b) => a.c - b.c).map(({ c, x }, id) => ({ s0: fi(c) * DS, s1: fi(c) * DS + VINE.len, x, id }));
  T.muds = [...muds.map(({ c, len, x }) => ({ s0: fi(c) * DS - len / 2, s1: fi(c) * DS + len / 2, x, half: MUD.half })),
    ...T.vines.map(v => ({ s0: v.s0 + VINE.pool[0], s1: v.s0 + VINE.pool[1], x: 0, half: HW, pool: true }))].sort((a, b) => a.s0 - b.s0).map((m, id) => ({ ...m, id }));
  for (const m of T.muds) mark(m.s0, m.s1, 64);
  for (const v of T.vines) mark(v.s0, v.s1, 128);
  T.bridges = bridges.sort((a, b) => a.c - b.c).map(({ c, len }, id) => ({ s0: fi(c) * DS - len / 2, s1: fi(c) * DS + len / 2, id }));
  // 👣 the herd's run: the stretch and side where the road is low (a high road hides the ground beside it), no loop or gap
  // is near, and no other piece of the track stands in the way
  T.herd = null;
  if (track.herd) {
    let best = null; const n = Math.round(HERD.len / DS);
    for (let a = Math.round(60 / DS); a + n < N - Math.round(30 / DS); a += 10) for (const side of [-1, 1]) {
      let bad = 0;
      for (let i = a; i <= a + n; i += 4) {
        if (T.flag[i] & 3) bad += 4;
        bad += Math.max(0, T.py[i] + T.ry[i] * side * HW - 2.1) * 1.5;   // the road's edge on that side is up high
        const m = side * 8.8, x = T.px[i] + T.rx[i] * m, z = T.pz[i] + T.rz[i] * m;
        for (let j = 0; j < N; j += 6) if (Math.hypot(T.px[j] - x, T.pz[j] - z) < 6.4) { bad += 3; break; }
      }
      if (!best || bad < best.bad) best = { bad, a, side };
    }
    T.herd = { s0: best.a * DS, s1: (best.a + n) * DS, side: best.side, bad: best.bad };
  }
  // 🚆 the toy train's rail: the first stretch of RAIL_LEN with no loop or gap on it and only gentle curves, on the
  // inside of those curves, well clear of the start line. v1.27: the inside is where the chase camera looks as the
  // track turns (on the outside the train hid behind the track's edge), and the outside came within 3.4 of another
  // stretch of track (a check keeps the rail clear of every piece)
  T.train = null;
  if (track.train) {
    const n = Math.round(RAIL_LEN / DS), ok = i => !(T.flag[i % N] & 3) && Math.abs(T.k[i % N]) < 0.02;
    for (let a = Math.round(80 / DS); a + n < N - Math.round(60 / DS) && !T.train; a += 4) {
      let fine = true; for (let i = a - Math.round(12 / DS); i <= a + n + Math.round(12 / DS) && fine; i++) fine = ok(i);
      if (!fine) continue;
      let turn = 0; for (let i = a; i <= a + n; i++) turn += T.k[i];
      T.train = { s0: a * DS, s1: (a + n) * DS, side: turn > 0 ? 1 : -1 };   // k > 0 turns right: the inside is the right
    }
  }

  T.stroll = WILD.some(f => f.home.includes(track.id)) && !track.built ? findStroll(T) : null;   // 🌴 v1.45, after the train's rail

  // coins: rows down the straights, a ring of coins around each loop, and an arc of coins over each gap
  const coins = [];
  for (let i = Math.round(50 / step); i < NP - 30 / step; i += Math.round((40 + r() * 35) / step)) {
    if (GAP[i] || used.some(([u, v]) => i >= u && i <= v)) continue;
    let x = [-2.3, 0, 2.3][Math.floor(r() * 3)]; const drift = r() < 0.4 ? (r() < 0.5 ? -0.5 : 0.5) : 0;
    for (let j = 0; j < 6; j++) { coins.push({ s: fi(i + Math.round(j * 3 / step)) * DS, x: clamp(x, -2.6, 2.6), h: 0 }); x += drift; }
  }
  for (const lp of loopsOut) for (let j = 1; j < 8; j++) coins.push({ s: lp.s0 + (lp.s1 - lp.s0) * j / 8, x: 0, h: 0, loop: true });
  // over the big gap the coins climb in a line, the way a car flies over it (it lands lower than it takes off)
  for (const g of gapsOut) { const n = g.big ? 11 : 7; for (let j = 0; j < n; j++) { const u = (j + 0.5) / n; coins.push({ s: g.s0 + (g.s1 - g.s0) * u, x: 0, h: g.big ? 1.8 + BIG_ARC * u : 2.2 + 5 * Math.sin(Math.PI * u), air: true }); } }
  // ☁️ coins down the middle of each rainbow, and an arc of coins over each cloud where a bounced car flies
  for (const rb of T.rainbows) for (let s = rb.s0 + 4; s < rb.s1 - 4; s += 6) coins.push({ s, x: rainbowX(rb, s), h: 0 });
  for (const cl of T.clouds) for (let j = 0; j < 5; j++) { const u = (j + 0.5) / 5; coins.push({ s: cl.s1 + 32 * u, x: cl.x, h: 12 * u * (1 - u), air: true }); }
  // 🦕 an arc of coins along each vine's swing
  // (v1.43: and a row on the road that leads to it, since a bar alone read as a barrier to a fresh pair of eyes)
  for (const v of T.vines) for (let s = v.s0 - 21; s < v.s0 - 3; s += 4) if (!(T.flag[((Math.floor(s / DS) % N) + N) % N] & (3 | 64))) coins.push({ s, x: v.x, h: 0 });
  for (const v of T.vines) for (let j = 0; j < 6; j++) { const u = (j + 1) / 7; coins.push({ s: v.s0 + VINE.reach * u, x: v.x, h: VINE.high * Math.sin(Math.PI * u), air: true }); }
  // 🪵 coins down the middle of each log bridge, 👣 and a row on the herd's side while it runs
  for (const b of T.bridges) for (let s = b.s0 + 3; s < b.s1 - 2; s += 5) coins.push({ s, x: 0, h: 0 });
  if (T.herd) for (let s = T.herd.s0 + 30; s < T.herd.s0 + HERD.run - 10; s += 7) { const i = Math.floor(s / DS) % N; if (!(T.flag[i] & (3 | 64 | 128)) && limitAt(T, s) === LIMIT) coins.push({ s, x: T.herd.side * 2.2, h: 0 }); }
  T.coins = coins.sort((a, b) => a.s - b.s).map(c => ({ ...c, i: Math.floor(c.s / DS) % N, taken: false }));
  // power-up boxes: three across the track, a few times a lap
  const boxes = [];
  for (let i = Math.round(120 / step); i < NP - 60 / step; i += Math.round((160 + r() * 80) / step)) {
    let k = i; while (k < NP - 60 / step && (GAP[k] || Math.abs(KS[k]) > 0.02 || used.some(([u, v]) => k >= u - 4 && k <= v + 4))) k++;
    if (k >= NP - 60 / step) break;
    boxes.push({ s: fi(k) * DS, i: fi(k), xs: [-2.4, 0, 2.4], until: [0, 0, 0] });
    i = k;
  }
  T.boxes = boxes;
  // per-sample lookups so the race can check "what did I drive over" quickly
  T.coinsAt = new Map(); for (const c of T.coins) { if (!T.coinsAt.has(c.i)) T.coinsAt.set(c.i, []); T.coinsAt.get(c.i).push(c); }
  T.boxAt = new Map(boxes.map(b => [b.i, b]));
  T.loopEnd = new Map(loopsOut.map(lp => [Math.round(lp.s1 / DS) % N, lp]));
  return T;
}

/* 🌴 v1.45 can the race's camera, for a car at s, see the point h over the ground beside the road at sf? The road's own edge
   (its wall, lifted on the outside of a banked bend) may stand in between. Returns how far aside it is (sideways over ahead)
   or null when it is hidden */
// aim (v1.46): measured from where the camera really looks, a little into the bend, not straight ahead from the car
export function strollSeen(T, s, sf, side, h, aim = false, x = STROLL.x) {
  const cam = toyPoint(T, s - 7, 0, 3), i = sampleAt(T, s), to = aim ? toyPoint(T, s + 8, 0, 1) : null, ax = aim ? to[0] - cam[0] : T.fx[i], az = aim ? to[2] - cam[2] : T.fz[i], l = Math.hypot(ax, az) || 1, fx = ax / l, fz = az / l;
  const p = toyPoint(T, sf, side * x, 0), dx = p[0] - cam[0], dz = p[2] - cam[2], ahead = dx * fx + dz * fz; if (ahead < 2) return null;
  if (aim && ((h - cam[1]) / ahead - (to[1] - cam[1]) / l) / 0.6 > 0.72) return null;   // behind the lap counter at the top of the screen (0.6: half the camera's height of view)
  let last = null;
  for (let q = s - 5; q < sf + 8; q += 2) {   // where the line of sight crosses the edge, and how high the edge is there
    const e = toyPoint(T, q, side * HW, WALL_H), cross = (e[0] - cam[0]) * dz - (e[2] - cam[2]) * dx;
    if (last !== null && Math.sign(cross) !== Math.sign(last)) { const u = Math.hypot(e[0] - cam[0], e[2] - cam[2]) / Math.hypot(dx, dz); if (u < 1 && e[1] > cam[1] + (h - cam[1]) * u) return null; }
    last = cross;
  }
  return Math.abs(-dx * fz + dz * fx) / ahead;
}
/* the stretch and side where the friend is seen the longest, on an upright phone and on a wide screen: no loop, gap or booster
   gate, no river or vine tree, away from the herd and from every other piece of the track */
function findStroll(T) {
  const sky = T.track.world === "cloud", toy = T.track.world === "toy", over1 = WILD.find(f => f.road && f.home.includes(T.track.id)), n = STROLL.len, over = (list, a, b, s) => list.some(q => q.s0 - b < s + n && (q.s1 ?? q.s0) + a > s); let best = null;
  for (let s = 60; s + n < T.L - 30; s += 5) for (const side of [-1, 1]) {
    let up = 0, wide = 0, bad = 0;
    if (T.herd && over([T.herd], 10, 20, s)) bad += 3; if (over(T.boosts, 4, 6, s)) bad += toy || sky ? 4 : 2; if (over(T.bridges, 6, 6, s)) bad += 2; if (over(T.gaps, 4, 4, s)) bad += 4; if (over(T.loops, 10, 4, s)) bad += 4;
    if (T.train && side === T.train.side && over([T.train], 10, 10, s)) bad += 3;   // 🚆 never on the toy train's rail
    if (sky && over(T.winds, 2, 2, s)) bad += 1; if (sky && over(T.clouds, 30, 4, s)) bad += 1;   // 💨 the wind's flags stood in front of a friend, and a bounce hid one behind the car
    for (const v of T.vines) if (v.s0 + VINE.reach / 2 > s - 4 && v.s0 + VINE.reach / 2 < s + n + 4) bad += 1;
    for (let q = s; q < s + n; q += 5) { const p = toyPoint(T, q, side * STROLL.x, 0); for (let j = 0; j < T.N; j += 5) if (Math.hypot(T.px[j] - p[0], T.pz[j] - p[2]) < 6.8) { bad += 0.5; break; } }
    for (let u = 0; u < STROLL.run; u += 7) { const at = strollAt({ L: T.L, stroll: { s0: s } }, s + u), k = strollSeen(T, s + u, at.s, side, sky || over1 ? strollBase(T, at.s, over1) + 7 : 2.8, toy || sky, strollX(over1)); if (k !== null) { if (k < 0.27) up += 7; if (k < 1) wide += 7; } }
    const score = 2 * Math.min(up, 65) + Math.min(wide, 90) - bad * 60; // more than long enough on one screen does not make up for the other
    if (!best || score > best.score) best = { s0: s, s1: s + n, side, score };
  }
  return best;
}
/* Where a point on the track is in the 3D world: s along the track, x sideways, h above the surface. */
export function toyPoint(T, s, x = 0, h = 0, out = [0, 0, 0]) {
  const L = T.L, ss = ((s % L) + L) % L, f = ss / DS, i = Math.floor(f) % T.N, j = (i + 1) % T.N, u = f - Math.floor(f);
  for (let a = 0; a < 3; a++) {
    const P = [T.px, T.py, T.pz][a], R = [T.rx, T.ry, T.rz][a], U = [T.ux, T.uy, T.uz][a];
    out[a] = P[i] + (P[j] - P[i]) * u + (R[i] + (R[j] - R[i]) * u) * x + (U[i] + (U[j] - U[i]) * u) * h;
  }
  return out;
}
/* the start arch (v1.11): two poles standing on the road's edges, their tops level, the banner hung between them */
export function startArch(T, height = 9) {
  const L = toyPoint(T, 0, -HW - 1, 0), R = toyPoint(T, 0, HW + 1, 0), top = Math.max(L[1], R[1]) + height;
  return { L, R, top, mid: [(L[0] + R[0]) / 2, top - 0.6, (L[2] + R[2]) / 2], width: Math.hypot(R[0] - L[0], R[2] - L[2]) + 0.6 };
}
/* the start line's four corners, lying on the road surface (banked or not): [near left, near right, far left, far right] */
export const startLine = (T, half = 0.6) => [toyPoint(T, -half, -HW, 0.03), toyPoint(T, -half, HW, 0.03), toyPoint(T, half, -HW, 0.03), toyPoint(T, half, HW, 0.03)];
export const sampleAt = (T, s) => Math.floor((((s % T.L) + T.L) % T.L) / DS) % T.N;
/* 🚆 where the toy train's engine is along the track (s) for a car at race distance dist. It waits at the rail's start,
   rolls once the car is TRAIN_LEAD behind it, stops at the rail's end, and is back at the start once the car is far past
   (out of sight behind the camera). */
const trainD = (T, dist) => { const tr = T.train; let d = (((dist - tr.s0) % T.L) + T.L) % T.L; if (d > T.L - TRAIN_LEAD) d -= T.L; return d; };
const TRAIN_HEAD = TRAIN_CARS * WAGON + 2;   // the engine starts this far along the rail, so the last wagon sits on it
export function trainAt(T, dist) {
  const tr = T.train; if (!tr) return null;
  const len = tr.s1 - tr.s0, d = trainD(T, dist);
  const go = d >= -TRAIN_LEAD && d <= len / TRAIN_PACE + 40 ? clamp((d + TRAIN_LEAD) * TRAIN_PACE, 0, len - TRAIN_HEAD) : 0;
  return tr.s0 + TRAIN_HEAD + go;
}
/* is the train rolling right now (it whistles when it starts) */
export function trainRolling(T, dist) {
  const tr = T.train; if (!tr) return false;
  const d = trainD(T, dist); return d >= -TRAIN_LEAD && (d + TRAIN_LEAD) * TRAIN_PACE < tr.s1 - tr.s0 - TRAIN_HEAD;
}
