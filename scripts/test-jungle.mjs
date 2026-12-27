// 🦕 Dino Jungle physics checks (M8, part of npm test): the mud and the vines in the pure race code (src/toy/race.js and
// src/toy/track.js), with the slowest car that can reach them (a stock Zippy) and the fastest full car (Storm Crown).
//   node scripts/test-jungle.mjs
import { TRACKS, CARS, UPGRADE_MAX, WORLDS, is3d, shown } from "../src/data.js";
import { statsFor } from "../src/stats.js";
import { ToyRace } from "../src/toy/race.js";
import { runRace } from "./racebot.mjs";
import { buildToyTrack, toyPoint, mudAt, limitAt, herdAt, MUD, VINE, LOGS, HERD, LIMIT, HW, DS } from "../src/toy/track.js";
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { PICS, svgOf, fileOf } from "./jungle-pics.mjs";
import { BOOK } from "../src/book.js";
import { PERKS } from "../src/data.js";

let fails = 0, checks = 0;
const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } };
const tr = id => TRACKS.find(t => t.id === id), car = id => CARS.find(c => c.id === id);
const none = { engine: 0, turbo: 0, tires: 0, magnet: 0 }, full = { engine: UPGRADE_MAX, turbo: UPGRADE_MAX, tires: UPGRADE_MAX, magnet: UPGRADE_MAX };
const SLOW = { name: "a stock Zippy", s: statsFor(car("zippy"), none, {}), c: car("zippy") };
const FAST = { name: "a full Storm Crown", s: statsFor(car("stormCrown"), full, {}), c: car("stormCrown") };
const hooks = () => ({ sfx() {}, engine() {}, onFinish() {}, onPower() {} });
/* a race on a jungle track (Vine Swing) with the car placed at distance s, sideways x, at its own top speed, alone */
function at(who, s, x = 0, id = "vines") {
  const r = new ToyRace(null, hooks()); r.setup(tr(id), "race", who.c, who.s, { diff: "normal", trial: true });
  r.state = "race"; r.count = 0;
  const p = r.player; p.dist = s; p.x = x; p.speed = r.topSpeed(); r.prevIdx = Math.floor(((s % r.T.L) + r.T.L) % r.T.L / DS) % r.T.N;
  return r;
}
const T = buildToyTrack(tr("vines")), jungle = TRACKS.filter(t => t.world === "jungle"), puddles = T.muds.filter(m => !m.pool);

// 1. the track has its things, and no other 3D track has any. The world is hidden until it opens
{
  check(T.vines.length >= 2 && puddles.length >= 3 && T.muds.filter(m => m.pool).length === T.vines.length, `Vine Swing has ${T.vines.length} vines (2 or more, a pool each) and ${puddles.length} puddles (3 or more)`);
  for (const t of TRACKS.filter(t => is3d(t) && t.world !== "jungle")) { const o = buildToyTrack(t); check(!o.muds.length && !o.vines.length && !o.bridges.length && !o.herd, `${t.id}: another world's track got mud, vines, logs or a herd`); }
  for (const t of jungle) { const o = buildToyTrack(t); check(o.vines.length >= 1 && o.muds.length >= 3 && o.bridges.length === (t.logs || 0) && !!o.herd === !!t.herd, `${t.id}: ${o.vines.length} vines, ${o.muds.length} muds, ${o.bridges.length} log bridges (${t.logs || 0}), herd ${!!o.herd}`); }
  check(jungle.length === 4 && jungle.every((t, i) => !i || (t.after === jungle[i - 1].id && t.diff > jungle[i - 1].diff)), "four jungle tracks, each opened by a win on the one before and a step harder");
  check(jungle.every(t => shown(t)) && jungle.filter(t => t.night).map(t => t.id).join() === "volcano", "the jungle is open, and Volcano Night is its one night track");
}
// 2. every vine has room to land (no loop or gap inside its swing), and its pool lies inside the swing and across the road
for (const t of jungle) { const T = buildToyTrack(t); for (const v of T.vines) {
  let bad = false; for (let s = v.s0; s < v.s0 + VINE.reach + VINE.len + 4; s += DS) if (T.flag[Math.floor(s / DS) % T.N] & 3) bad = true;
  const m = T.muds.find(q => q.pool && q.s0 > v.s0 && q.s0 < v.s0 + VINE.reach);
  check(!bad && m && m.s1 < v.s0 + VINE.reach - 2 && m.half >= HW, `vine ${v.id}: loop or gap in its swing ${bad}, its pool ${m ? (m.s0 - v.s0) + " to " + (m.s1 - v.s0) : "missing"}`);
} }
// ... on any layout, not only by luck on this one: forty more seeds of the same track
{
  let bad = 0, n = 0;
  for (const t of jungle) for (let seed = 1; seed <= 40; seed++) { const o = buildToyTrack({ ...t, id: t.id + "-" + seed, seed }); for (const v of o.vines) { n++; for (let s = v.s0; s < v.s0 + VINE.reach + VINE.len; s += DS) if (o.flag[Math.floor(s / DS) % o.N] & 3) { bad++; break; } } }
  check(n > 240 && !bad, `${bad} of ${n} vines on 40 other layouts of each track have a loop or a gap inside their swing`);
}
for (const m of puddles) check(m.x - m.half < 2.2 && 2 * m.half < 2 * LIMIT - 2, `puddle ${m.id} leaves room to drive around it`);
// 3. a car in a vine's lane swings over the pool: a fixed length, never too high or long, no mud, a landing boost. One
// beside the vine drives into the pool and slows down
for (const who of [SLOW, FAST]) {
  const v = T.vines[0], run = x => {
    const r = at(who, v.s0 - 6, x), p = r.player, v0 = p.speed; let top = 0, from = null, to = null, boost = 0, low = v0, fell = false;
    for (let t = 0; t < 4 && p.dist < v.s0 + VINE.reach + 12; t += 1 / 60) {
      r.input.left = p.x > x + 0.2; r.input.right = p.x < x - 0.2;
      r.update(1 / 60); if (p.vine >= 0 && from === null) from = p.dist; if (from !== null && to === null && p.vine < 0) { to = p.dist; boost = r.boostT; }
      if (p.fly) top = Math.max(top, p.air); low = Math.min(low, p.speed); if (p.fallT > 0) fell = true;
    }
    return { r, top, len: to - from, air: p.airT, boost, low: low / v0, fell, time: r.t };
  };
  const on = run(v.x), off = run(v.x > 0 ? v.x - 3.9 : v.x + 3.9);
  check(on.r.runStats.swings === 1 && on.r.runStats.muds === 0 && !on.fell, `${who.name}: one swing, no mud, no fall (${on.r.runStats.swings}, ${on.r.runStats.muds}, ${on.fell})`);
  check(Math.abs(on.len - VINE.reach) < 3 && on.top <= VINE.high + 0.01 && on.top > VINE.high * 0.95 && on.air < 1.8 && on.boost > 0.5, `${who.name}: swings ${on.len.toFixed(1)} (${VINE.reach}), ${on.top.toFixed(1)} high, ${on.air.toFixed(2)} s, boost ${on.boost.toFixed(2)}`);
  const keep = 1 - (1 - MUD.top) * who.s.tough;
  check(off.r.runStats.swings === 0 && off.r.runStats.muds === 1 && off.low < keep + 0.12 && off.low > keep * 0.9, `${who.name}: beside the vine it slows to ${(100 * off.low).toFixed(0)}% in the pool (its mud speed is ${(100 * keep).toFixed(0)}%)`);
  check(on.time < off.time - 0.1, `${who.name}: the vine is faster than the pool (${on.time.toFixed(2)} s against ${off.time.toFixed(2)} s)`);
}
// 4. a puddle slows only a car in it, a Tough car half as much, a shield not at all
{
  const m = puddles.find(q => q.s0 > 60), beside = m.x > 0 ? m.x - 3.6 : m.x + 3.6;
  check(mudAt(T, (m.s0 + m.s1) / 2 + T.L, m.x) === m && !mudAt(T, (m.s0 + m.s1) / 2, beside), "the mud is where its puddle is, on the second lap too, and not beside it");
  const low = (who, x, shield) => { const r = at(who, m.s0 - 3, x), p = r.player, v0 = p.speed; let l = 1; if (shield) r.shieldT = 5; while (p.dist < m.s1) { r.input.left = p.x > x + 0.2; r.input.right = p.x < x - 0.2; r.update(1 / 60); l = Math.min(l, p.speed / v0); } return l; };
  const plain = low(SLOW, m.x), tough = low({ c: SLOW.c, s: { ...SLOW.s, tough: 0.5 } }, m.x), side = low(SLOW, beside), shield = low(SLOW, m.x, true);
  check(plain < side - 0.15 && tough > plain + 0.08 && shield > plain + 0.15, `speed left in a puddle: ${plain.toFixed(2)}, Tough ${tough.toFixed(2)}, shield ${shield.toFixed(2)}, beside it ${side.toFixed(2)}`);
}
// 🪵 v1.43 the log bridges: nothing else on them (on 40 other layouts too), the road gets narrow bit by bit, the logs stop
// a car and slow it, a car in the middle is never touched, and rivals stay between the logs
{
  let bad = 0, n = 0;
  for (const t of jungle.filter(t => t.logs)) for (let seed = 0; seed <= 40; seed++) {
    const o = buildToyTrack(seed ? { ...t, id: t.id + "-b" + seed, seed } : t);
    for (const b of o.bridges) { n++; for (let s = b.s0 - LOGS.ease; s < b.s1 + LOGS.ease; s += DS) if (o.flag[Math.floor(s / DS) % o.N] & (3 | 64 | 128)) { bad++; break; } }
  }
  check(n > 100 && !bad, `${bad} of ${n} log bridges have a loop, a gap, mud or a vine on them`);
  const o = buildToyTrack(tr("logs")), b = o.bridges[0]; let jump = 0;
  for (let s = 0; s < o.L; s += 0.5) jump = Math.max(jump, Math.abs(limitAt(o, s + 0.5) - limitAt(o, s)));
  check(jump < 0.1 && Math.abs(limitAt(o, (b.s0 + b.s1) / 2) - LOGS.lim) < 1e-9 && limitAt(o, b.s0 - LOGS.ease - 1) === LIMIT && limitAt(o, (b.s0 + b.s1) / 2 + o.L) === LOGS.lim, `the road narrows by ${jump.toFixed(3)} a step at most, to ${LOGS.lim} on the logs, on the second lap too`);
  for (const who of [SLOW, FAST]) {
    const drive = x => { const r = at(who, b.s0 - LOGS.ease - 4, x, "logs"), p = r.player; let far = 0, bumps = 0; const v0 = p.speed; r.hooks.sfx = q => { if (q === "bump") bumps++; }; while (p.dist < b.s1) { r.input.left = p.x > x + 0.2; r.input.right = p.x < x - 0.2; r.update(1 / 60); if (p.dist > b.s0) far = Math.max(far, Math.abs(p.x)); } return { far, bumps, keep: p.speed / v0 }; };
    const mid = drive(0), edge = drive(2.6);
    check(mid.bumps === 0 && edge.bumps > 0 && edge.far <= LOGS.lim + 0.15 && edge.keep < mid.keep, `${who.name}: ${mid.bumps} bumps in the middle, ${edge.bumps} along a log (at most ${edge.far.toFixed(2)} from the middle), speed kept ${mid.keep.toFixed(2)} and ${edge.keep.toFixed(2)}`);
  }
  const r = new ToyRace(null, hooks()); r.setup(tr("logs"), "race", FAST.c, SLOW.s, { diff: "normal" }); let out = 0, on = 0;
  for (let t = 0; t < 30; t += 1 / 60) { r.update(1 / 60); for (const c of r.rivals) { const lim = limitAt(r.T, c.dist); if (lim < LIMIT) { on++; if (Math.abs(c.x) > lim + 0.41) out++; } } }
  check(on > 500 && !out, `rivals were on the bridges for ${on} steps, ${out} of them outside the logs`);
}
// 👣 v1.43 the herd: it runs beside the road on the ground, clear of the track (on 40 other layouts too), and it is in the
// picture and big enough for about two seconds at three screen sizes, for a full car on a boost
{
  const herds = jungle.filter(t => t.herd); let near = 9, high = 0;
  for (const t of herds) for (let seed = 0; seed <= 40; seed++) {
    const o = buildToyTrack(seed ? { ...t, id: t.id + "-h" + seed, seed } : t);
    for (let s = o.herd.s0; s < o.herd.s1; s += 4) { const p = toyPoint(o, s, o.herd.side * 8.8, 0), e = toyPoint(o, s, o.herd.side * HW, 0); high = Math.max(high, seed ? 0 : e[1]); for (let j = 0; j < o.N; j += 4) near = Math.min(near, Math.hypot(o.px[j] - p[0], o.pz[j] - p[2])); }
  }
  check(near > 5 && high < 3.4, `the herd's middle stays ${near.toFixed(1)} from every piece of track (5 or more), the road's edge beside it ${high.toFixed(1)} high at most`);
  for (const t of herds) for (const [w, h] of [[740, 360], [360, 740], [1280, 800]]) {
    const o = buildToyTrack(t), v = FAST.s.maxSpeed / 10000 * 26 * 1.25, cam = new THREE.PerspectiveCamera(62, w / h, 0.3, 2000), P = (s, x, u) => new THREE.Vector3(...toyPoint(o, s, x, u)); let seen = 0, wait = null;
    for (let d = o.herd.s0 - 40; d < o.herd.s1; d += v / 30) {
      cam.position.copy(P(d - 7, 0, 3)); cam.up.set(0, 1, 0); cam.lookAt(P(d + 8, 0, 1)); cam.updateMatrixWorld();
      const at = herdAt(o, d), big = [0, 2, 4].some(k => { const f = P(at.s - k * HERD.back, o.herd.side * HERD.x[0], 0), a = f.clone().setY(0.5).project(cam), b = f.clone().setY(5).project(cam); return b.z < 1 && Math.abs(b.x) < 0.95 && Math.abs(b.y) < 1 && (b.y - a.y) / 2 > 0.07; });
      if (big) { seen += 1 / 30; wait ??= at.ahead; }
    }
    const want = w < h ? 0.8 : 1.5;   // an upright phone sees less to the side
    check(seen >= want, `${t.id} at ${w}x${h}: the herd is in the picture and big for ${seen.toFixed(1)} s (${want} or more)`);
  }
}
// 🔬 v1.43 the jungle's Lab projects each do their thing, and the Jungle Jeep zooms out of mud
{
  const j = CARS.find(c => c.id === "digger"), S0 = statsFor(j, none, {}), lab = k => ({ c: j, s: statsFor(j, none, { [k]: 5 }) }), plain = { c: j, s: S0 }, m = puddles.find(q => q.s0 > 60);
  const low = who => { const r = at(who, m.s0 - 3, m.x), p = r.player, v0 = p.speed; let l = 9, top = 0; while (p.dist < m.s1 + 20) { r.input.left = p.x > m.x + 0.2; r.input.right = p.x < m.x - 0.2; r.update(1 / 60); l = Math.min(l, p.speed / v0); top = Math.max(top, p.speed / v0); } return { l, top }; };
  check(low(lab("mudFlaps")).l > low(plain).l + 0.1, `Mud Flaps keep more speed in mud (${low(lab("mudFlaps")).l.toFixed(2)} against ${low(plain).l.toFixed(2)})`);
  const v = T.vines[0], grabs = (who, off) => { const x = v.x > 0 ? v.x - off : v.x + off, r = at(who, v.s0 - 4, x); for (let t = 0; t < 0.5; t += 1 / 60) { r.input.left = r.player.x > x + 0.1; r.input.right = r.player.x < x - 0.1; r.update(1 / 60); } return r.runStats.swings; };
  check(grabs(lab("vineCatcher"), 1.85) === 1 && grabs(plain, 1.85) === 0, "Monkey Grip catches a vine a plain car misses");
  const boost = who => { const r = at(who, v.s0 - 6, v.x); let b = 0; for (let t = 0; t < 4; t += 1 / 60) { r.input.left = r.player.x > v.x + 0.2; r.input.right = r.player.x < v.x - 0.2; const f = r.player.vine; r.update(1 / 60); if (f >= 0 && r.player.vine < 0) { b = r.boostT; break; } } return b; };
  check(boost(lab("vineSprings")) > boost(plain) * 1.5, `Vine Springs make the boost after a swing longer (${boost(lab("vineSprings")).toFixed(2)} against ${boost(plain).toFixed(2)})`);
  const b = buildToyTrack(tr("logs")).bridges[0], bonk = who => { const r = at(who, (b.s0 + b.s1) / 2 - 8, 1.5, "logs"), p = r.player, v0 = p.speed; r.input.right = true; let l = 1; for (let t = 0; t < 0.5 && l === 1; t += 1 / 60) { r.update(1 / 60); if (p.speed < v0 * 0.99) l = p.speed / v0; } return l; };
  check(bonk(plain) < 0.9 && bonk(lab("logRollers")) > bonk(plain) + 0.08, `Log Rollers keep more speed at a log (${bonk(lab("logRollers")).toFixed(2)} against ${bonk(plain).toFixed(2)})`);
  const go = who => { const r = at(who, 10, 0); r.player.speed = 5; for (let t = 0; t < 1; t += 1 / 60) r.update(1 / 60); return r.player.speed; };
  check(go(lab("jungleEngine")) > go(plain) * 1.1, "the Jungle Engine speeds up faster");
  const jeep = CARS.find(c => c.id === "jeep"), on = low({ c: jeep, s: statsFor(jeep, none, {}) }), off = low({ c: jeep, s: statsFor({ ...jeep, perk: undefined }, none, {}) });
  check(on.l > 0.98 && on.top > off.top + 0.08 && off.l < on.l - 0.05 && PERKS.mudder.mudder > 0, `the Jungle Jeep never slows in mud and zooms (${on.l.toFixed(2)} to ${on.top.toFixed(2)}, without its power ${off.l.toFixed(2)} to ${off.top.toFixed(2)})`);
}
// 🏁 v1.43 difficulty counts: the kid with a stock Dino Digger loses most races on Volcano Night, and with every upgrade wins them
// (with the other worlds' slow rivals it won 12 of 12 at any difficulty)
{
  const { RESEARCH } = await import("../src/data.js"), { pinRaces } = await import("./racebot.mjs"), lab = Object.fromEntries(RESEARCH.filter(r => r.id !== "autoSteer" && r.world !== "jungle").map(r => [r.id, r.max])), real = Math.random;
  const wins = u => { let w = 0; for (let k = 0; k < 8; k++) { let s = k * 977 + 5; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; pinRaces(k * 13 + 1); if (runRace(tr("volcano"), car("digger"), u, "normal", "kid", lab).place === 1) w++; } Math.random = real; return w; };
  const a = wins(none), b = wins(full); check(a <= 2 && b >= 7, `Volcano Night on Normal: a stock Dino Digger wins ${a} of 8 (2 at most), a full one ${b} (7 or more)`);
}
// 🌴 v1.43 the world's and its tracks' pictures are this game's own drawings, and no other sticker or track wears them
{
  const pics = Object.keys(PICS), W = WORLDS.find(w => w.id === "jungle");
  for (const ch of pics) check(readFileSync(fileOf(ch), "utf8").replace(/\r\n/g, "\n") === svgOf(ch), `${ch}: its picture is not its drawing (node scripts/jungle-pics.mjs)`);
  check([W, ...jungle].every(q => pics.includes(q.icon)) && new Set([W, ...jungle].map(q => q.icon)).size === 5, "the world and each track wear their own picture");
  check(TRACKS.filter(t => t.world !== "jungle").every(t => !pics.includes(t.icon)) && BOOK.filter(k => k.icon === W.icon).length === 1, "no other track or sticker wears one of them");
  const view = readFileSync(new URL("../src/toy/view.js", import.meta.url), "utf8");
  check(["logBridges(T)", "herdMeshes(T)", "placeHerd(this.herd", "vineMeshes(T)", "mudPatches(T)"].every(k => view.includes(k)), "the view builds the jungle's things");
}
// 👑 v1.44 King Chomp: the car a player has by Rank 48 wins a good share of the first round, the right car (the Tough Jungle
// Jeep, on a Tough track) wins most, a new car with no upgrades wins none, and Round 4 is still winnable. Turned both ways: much
// slower everyone wins, much faster no one does
{
  const { RESEARCH, BOSSES, BOSS_ROUNDS } = await import("../src/data.js"), { pinRaces } = await import("./racebot.mjs"), { bossSpeed } = await import("../src/rules.js"), real = Math.random;
  const lab = Object.fromEntries(RESEARCH.filter(r => r.id !== "autoSteer").map(r => [r.id, r.max])), b = BOSSES.find(x => x.id === "chomp"), def = car(b.car);
  const wins = (id, u, speed, n = 16) => { let w = 0; for (let k = 0; k < n; k++) { let s = k * 977 + 5; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; pinRaces(k * 13 + 1); if (runRace(tr(b.track), car(id), u, "normal", "kid", lab, 0, { ...b, speed, def }).place === 1) w++; } Math.random = real; return w; };
  const r1 = bossSpeed(b, 0), r4 = bossSpeed(b, BOSS_ROUNDS.max), got = { raptor: wins("raptor", full, r1, 40), jeep: wins("jeep", full, r1), stock: wins("raptor", none, r1), last: wins("chomper", full, r4), slow: wins("digger", full, r1 * 0.75), fast: wins("chomper", full, r1 * 1.4) };
  console.log("  King Chomp", JSON.stringify(got)); check(got.raptor >= 10 && got.raptor <= 30 && got.jeep >= 14 && got.stock === 0 && got.last >= 5 && got.slow === 16 && got.fast === 0, `King Chomp, wins of 16 (the Raptor of 40, a quarter to three quarters): ${JSON.stringify(got)}`);
  // his car is a dinosaur in both drawings: its own parts, on the one car that has them
  const ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => ({ addColorStop() {}, width: 5, data: [] }), set: (o, k, v) => (o[k] = v, true) });
  globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, addEventListener() {} }) };
  const { carMesh } = await import("../src/toy/view.js"), { drawCar } = await import("../src/draw.js"), size = d => new THREE.Box3().setFromObject(carMesh(d).userData.body), bare = { ...def, dino: false };
  check(size(def).max.y > size(bare).max.y + 0.3 && size(def).max.x > size(bare).max.x + 0.2, "3D: the Chomper's spikes stand over the roof and its tail beside the body");
  const calls = d => { let n = 0; drawCar(new Proxy({}, { get: (o, k) => k in o ? o[k] : (...a) => { if (k === "fill") n++; return k.startsWith("create") ? { addColorStop() {} } : undefined; }, set: (o, k, v) => (o[k] = v, true) }), 0, 0, 100, d, {}); return n; };
  check(calls(def) >= calls(bare) + 10 && CARS.filter(c => c.dino).map(c => c.id).join() === "chomper", `2D: the Chomper has its own parts (${calls(def)} shapes, ${calls(bare)} without)`);
  check(Object.keys(PICS).includes(b.icon) && BOOK.filter(k => k.icon === b.icon).length === 1, "King Chomp wears his own picture, on one sticker");
}
// 5. the menu demo drives through it all with no swing and no mud
{ const r = new ToyRace(null, hooks()); r.setup(tr("vines"), "demo", car("zippy"), SLOW.s, {}); for (let t = 0; t < 40; t += 1 / 60) r.update(1 / 60);
  check(r.runStats.swings === 0 && r.runStats.muds === 0 && r.player.dist > 500, `the demo drives on (${r.player.dist.toFixed(0)}), ${r.runStats.swings} swings`); }
// 6. winning is earned: hands-off driving finishes last, in the best car a player has when the jungle opens, with no upgrades
for (const t of jungle) {
  const real = Math.random; let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const places = []; for (let k = 0; k < 4; k++) places.push(runRace(t, car("stormCrown"), none, "normal", "hands").place);
  Math.random = real;
  check(places.every(p => p === 6), `${t.id}: hands-off Storm Crown finishes ${places.join(" ")} (should be last every time)`);
}
console.log(fails ? `\n✖ ${fails} of ${checks} Dino Jungle checks failed` : `✔ ${checks} Dino Jungle checks passed`);
process.exit(fails ? 1 : 0);
