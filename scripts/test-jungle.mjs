// 🦕 Dino Jungle physics checks (M8, part of npm test): the mud and the vines in the pure race code (src/toy/race.js and
// src/toy/track.js), with the slowest car that can reach them (a stock Zippy) and the fastest full car (Storm Crown).
//   node scripts/test-jungle.mjs
import { TRACKS, CARS, UPGRADE_MAX, WORLDS, is3d, shown } from "../src/data.js";
import { statsFor } from "../src/stats.js";
import { ToyRace } from "../src/toy/race.js";
import { runRace } from "./racebot.mjs";
import { buildToyTrack, mudAt, MUD, VINE, LIMIT, HW, DS } from "../src/toy/track.js";

let fails = 0, checks = 0;
const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } };
const tr = id => TRACKS.find(t => t.id === id), car = id => CARS.find(c => c.id === id);
const none = { engine: 0, turbo: 0, tires: 0, magnet: 0 }, full = { engine: UPGRADE_MAX, turbo: UPGRADE_MAX, tires: UPGRADE_MAX, magnet: UPGRADE_MAX };
const SLOW = { name: "a stock Zippy", s: statsFor(car("zippy"), none, {}), c: car("zippy") };
const FAST = { name: "a full Storm Crown", s: statsFor(car("stormCrown"), full, {}), c: car("stormCrown") };
const hooks = () => ({ sfx() {}, engine() {}, onFinish() {}, onPower() {} });
/* a race on Vine Swing with the car placed at distance s, sideways x, at its own top speed, alone */
function at(who, s, x = 0) {
  const r = new ToyRace(null, hooks()); r.setup(tr("vines"), "race", who.c, who.s, { diff: "normal", trial: true });
  r.state = "race"; r.count = 0;
  const p = r.player; p.dist = s; p.x = x; p.speed = r.topSpeed(); r.prevIdx = Math.floor(((s % r.T.L) + r.T.L) % r.T.L / DS) % r.T.N;
  return r;
}
const T = buildToyTrack(tr("vines")), jungle = TRACKS.filter(t => t.world === "jungle"), puddles = T.muds.filter(m => !m.pool);

// 1. the track has its things, and no other 3D track has any. The world is hidden until it opens
{
  check(T.vines.length >= 2 && puddles.length >= 3 && T.muds.filter(m => m.pool).length === T.vines.length, `Vine Swing has ${T.vines.length} vines (2 or more, a pool each) and ${puddles.length} puddles (3 or more)`);
  for (const t of TRACKS.filter(t => is3d(t) && t.world !== "jungle")) { const o = buildToyTrack(t); check(!o.muds.length && !o.vines.length, `${t.id}: another world's track got mud or vines`); }
  if (WORLDS.find(w => w.id === "jungle").soon) check(jungle.every(t => !shown(t)), "the jungle's tracks are hidden while the world is being built");
}
// 2. every vine has room to land (no loop or gap inside its swing), and its pool lies inside the swing and across the road
for (const v of T.vines) {
  let bad = false; for (let s = v.s0; s < v.s0 + VINE.reach + VINE.len + 4; s += DS) if (T.flag[Math.floor(s / DS) % T.N] & 3) bad = true;
  const m = T.muds.find(q => q.pool && q.s0 > v.s0 && q.s0 < v.s0 + VINE.reach);
  check(!bad && m && m.s1 < v.s0 + VINE.reach - 2 && m.half >= HW, `vine ${v.id}: loop or gap in its swing ${bad}, its pool ${m ? (m.s0 - v.s0) + " to " + (m.s1 - v.s0) : "missing"}`);
}
// ... on any layout, not only by luck on this one: forty more seeds of the same track
{
  let bad = 0, n = 0;
  for (let seed = 1; seed <= 40; seed++) { const o = buildToyTrack({ ...tr("vines"), id: "vines-" + seed, seed }); for (const v of o.vines) { n++; for (let s = v.s0; s < v.s0 + VINE.reach + VINE.len; s += DS) if (o.flag[Math.floor(s / DS) % o.N] & 3) { bad++; break; } } }
  check(n > 80 && !bad, `${bad} of ${n} vines on 40 other layouts have a loop or a gap inside their swing`);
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
