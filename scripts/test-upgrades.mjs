// 🔧 v1.59 every upgrade is worth its coins, and no car from an older save got slower.   node scripts/test-upgrades.mjs   (part of npm test, about 10 seconds)
// Races are timed alone on the road with every random number pinned, so only the car moves the time.
import { CARS, TRACKS, UPGRADES } from "../src/data.js";
import { UPS, statsFor } from "../src/stats.js";
import { freeLevel } from "../src/save.js";
import { rng } from "../src/physics-common.js";
import { curveOf } from "./track-curve.mjs";
import { TRACK_CURVE } from "../src/best-table.js";
import { pinRaces, race, runRace, toyRace } from "./racebot.mjs";
let fails = 0, checks = 0; const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } };
const NOW = { ...UPS }, BEFORE = { top: 0.06, accel: 0.04, curve: 0, handling: 0.07, grip: 0.06, fill: 0.01, time: 0.3 };   // BEFORE: v1.58's numbers
const car = id => CARS.find(c => c.id === id), T = id => TRACKS.find(t => t.id === id), ups = (engine, turbo, tires) => ({ engine, turbo, tires, magnet: 0 });
const time = (ts, c, u, bot, n) => { let s = 0; for (const t of ts) for (let k = 0; k < n; k++) { Math.random = rng(k * 7919 + 17); pinRaces(k * 13 + 1); s += runRace(T(t), car(c), u, "normal", bot, {}, 0, null, true).time; } return s; };
const said = [];
{ // two levels of one upgrade, each alone: Tires and Turbo give a real part of what Engine gives, for a newcomer and for a kid, and none makes a car slower
  // (v1.58 read Turbo 17% and Tires -5% to 0% of an Engine level)
  const ts = ["beach", "fair", "pirate", "snow", "autumn", "river"];
  for (const [bot, n] of [["kid", 6], ["new", 10]]) for (const c of ["bolt", "monster", "shark"]) {
    const t0 = time(ts, c, ups(2, 2, 2), bot, n), [e, tu, ti] = [ups(4, 2, 2), ups(2, 4, 2), ups(2, 2, 4)].map(u => 100 * (1 - time(ts, c, u, bot, n) / t0) / 2);
    said.push(`${bot} ${c} ${e.toFixed(1)}/${tu.toFixed(1)}/${ti.toFixed(1)}`);
    for (const [name, v] of [["Turbo", tu], ["Tires", ti]]) check(v >= e * 0.2, `${bot} in ${c}: a level of ${name} saves ${v.toFixed(2)}% of a race, under a fifth of a level of Engine (${e.toFixed(2)}%)`);
    check(tu + ti >= e * 0.55, `${bot} in ${c}: Turbo and Tires together (${(tu + ti).toFixed(2)}%) are under 55% of one Engine level (${e.toFixed(2)}%)`);
  }
}
{ // a car from an older save, with the free levels port() gives it, against its old self: never slower. The lopsided cars are the ones at risk
  let worst = [Infinity, ""];
  for (const [c, ts] of [["zippy", ["farm", "snow", "autumn"]], ["shark", ["fair", "snow", "autumn"]], ["galaxy", ["snow", "autumn", "space"]], ["rover", ["asteroid", "moonbase"]], ["toyRacer", ["toybox", "kitchen"]], ["digger", ["volcano", "vines"]]]) for (const [e, tu, ti] of [[1, 0, 0], [2, 0, 0], [3, 0, 0], [4, 0, 0], [5, 0, 0], [5, 5, 0], [5, 0, 5], [3, 1, 1]]) {
    Object.assign(UPS, BEFORE); const was = time(ts, c, ups(e, tu, ti), "kid", 4);
    Object.assign(UPS, NOW); const f = freeLevel(e); let v = 100 * (1 - time(ts, c, ups(e, Math.max(tu, f), Math.max(ti, f)), "kid", 4) / was);
    if (v < 0) { Object.assign(UPS, BEFORE); const was2 = time(ts, c, ups(e, tu, ti), "kid", 24); Object.assign(UPS, NOW); v = 100 * (1 - time(ts, c, ups(e, Math.max(tu, f), Math.max(ti, f)), "kid", 24) / was2); }   // a close call is raced more
    if (v < worst[0]) worst = [v, `${c} ${e}${tu}${ti}`];
    check(v >= -0.5, `${c} with Engine ${e}, Turbo ${tu}, Tires ${ti} is ${(-v).toFixed(1)}% slower than in v1.58`);
  }
  said.push(`an older car is ${worst[0].toFixed(1)}% faster at worst (${worst[1]})`);
}
{ // Tires: both engines go faster in a turn and not on a straight, and the Best rule's table is the road's own
  for (const [r, id] of [[race, "snow"], [toyRace, "toybox"]]) {
    const top = (tires, turn) => { r.setup(T(id), "race", car("zippy"), statsFor(car("zippy"), ups(0, 0, tires)), { trial: true }); r.state = "race"; r.count = 0;
      if (r === race) for (const s of r.T.segs) { s.curve = turn ? 1.5 : 0; s.boost = null; s.boxes = null; s.ramp = false; s.hill = 0; }
      const k = r === race ? null : r.T.k; if (k) for (let i = 0; i < k.length; i++) k[i] = turn ? 0.01 : 0; if (k) { r.T.flag.fill(0); r.T.fy.fill(0); }
      let best = 0; for (let i = 0; i < 400; i++) { r.nitro = 0; r.boostT = 0; r.player[r === race ? "offset" : "x"] = 0; r.update(1 / 60); if (i > 200 && r.boostT <= 0) best = Math.max(best, r.player.speed); } return best; };
    const gain = turn => top(5, turn) / top(0, turn) - 1;
    const g1 = gain(true), g0 = gain(false);
    check(g1 > 0.08, `${id}: five levels of Tires give ${(100 * g1).toFixed(1)}% in a turn`); check(Math.abs(g0) < 0.02, `${id}: Tires give ${(100 * g0).toFixed(1)}% on a straight`);
  }
}
for (const t of TRACKS.filter(q => !["snow", "toybox"].includes(q.id))) check(Math.abs((TRACK_CURVE[t.id] ?? -1) - curveOf(t)) <= 0.01, `${t.name}: its share of turns is ${curveOf(t)}, the Best table says ${TRACK_CURVE[t.id]} (run node scripts/probes/best-table.mjs tough)`);
check(UPGRADES.length === 4, "a new upgrade has no place in this test");
console.log("  (Engine/Turbo/Tires, % of a race a level: " + said.join(", ") + ")");
if (fails) { console.log(`\n✖ ${fails} of ${checks} upgrade checks failed`); process.exit(1); }
console.log(`All ${checks} upgrade checks passed`);
