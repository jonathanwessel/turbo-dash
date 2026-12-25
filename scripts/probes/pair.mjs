// 🏆 One Best badge miss, looked at closely (2026-12-25): races a garage's pick and another car on one track in sets of 12 on
// different luck, and prints each set's gap, so a gap that is only the gate's own 12 races shows. `speed` also races both cars with
// their engines a little faster and slower, to show a gap that hangs on where a jump lands.
//   node scripts/probes/pair.mjs <seed> <garage name> <track> <other car> [sets, default 12]
import { TRACKS, CARS } from "../../src/data.js";
import { rng } from "../../src/physics-common.js";
import { bestGarages } from "../best-garages.mjs";
import { pinRaces, runRace } from "../racebot.mjs";
import { bestCar, paceOn } from "../../src/best.js";
const [, , sd, name, tid, other, sets = "12"] = process.argv;
const G = bestGarages(+sd).find(g => g.name === name), t = TRACKS.find(x => x.id === tid);
const pick = bestCar(t, G.owned, id => G.ups[id], G.lab, G.car), oth = CARS.find(c => c.id === other);
const mean = (c, base, from, scale = 1) => { let s = 0, r = 0; for (let k = 0; k < 12; k++) { pinRaces(from + k); Math.random = rng(base + k); const q = runRace(t, { ...c, speed: (1 + c.speed) * scale - 1 }, G.ups[c.id], "normal", "kid", G.lab, 0, null, true); s += q.time; r += q.stats?.rings || 0; } return { t: s / 12, r: r / 12 }; };
for (const c of [pick, oth]) console.log(c.id, c.trait, JSON.stringify(G.ups[c.id]), "rule", paceOn(c, G.ups[c.id], t, G.lab).toFixed(0));
const gaps = [];
for (let k = 0; k < +sets; k++) { const a = mean(pick, 1000 + 500 * k, 12 * k), b = mean(oth, 1000 + 500 * k, 12 * k); gaps.push(a.t / b.t - 1); console.log(`  set ${k}: pick ${a.t.toFixed(2)}s (${a.r.toFixed(1)} rings)  other ${b.t.toFixed(2)}s (${b.r.toFixed(1)} rings)  pick is ${(100 * gaps[k]).toFixed(1)}% slower`); }
console.log(`  mean ${(100 * gaps.reduce((a, b) => a + b) / gaps.length).toFixed(2)}%`);
for (const s of [0.98, 0.985, 0.99, 0.995, 1, 1.005, 1.01, 1.015, 1.02]) { const a = mean(pick, 1000, 0, s), b = mean(oth, 1000, 0, s); console.log(`  top speed x${s}: time x speed, pick ${(a.t * s).toFixed(2)} (${a.r.toFixed(1)} rings)  other ${(b.t * s).toFixed(2)} (${b.r.toFixed(1)})`); }
