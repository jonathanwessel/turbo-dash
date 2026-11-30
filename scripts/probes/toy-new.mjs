// 🧸 v1.27 probe: the Toy tracks' loops, gaps, boosters and train rail, what speed clears the big jump, a real run-up
// to it for a slow and a fast car, and how far ahead the train's engine is as the car comes.   node scripts/probes/toy-new.mjs
import { TRACKS, CARS } from "../../src/data.js";
import { buildToyTrack, trainAt, DS } from "../../src/toy/track.js";
import { ToyRace, V0 } from "../../src/toy/race.js";
import { statsFor } from "../../src/stats.js";
for (const t of TRACKS.filter(t => t.world === "toy")) {
  const T = buildToyTrack(t);
  console.log(t.id.padEnd(10), "L", T.L.toFixed(0), "loops", T.loops.map(l => `${l.s0.toFixed(0)}-${l.s1.toFixed(0)}${l.n ? "b" : ""}`).join(" "), "gaps", T.gaps.map(g => `${g.s0.toFixed(0)}-${g.s1.toFixed(0)}${g.big ? "BIG" : ""}`).join(" "), "boosts", T.boosts.map(b => b.s0.toFixed(0)).join(" "), "train", JSON.stringify(T.train));
}
// big jump: what speed clears the big gap?
const t = TRACKS.find(x => x.id === "toybox"), T = buildToyTrack(t), g = T.gaps.find(g => g.big);
const car = CARS.find(c => c.id === "toyRacer");
for (const k of [0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.4, 1.6]) {
  const r = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {} });
  r.setup(t, "race", car, statsFor(car, { engine: 0, turbo: 0, tires: 0, magnet: 0 }, {}), { diff: "normal" }); r.state = "race"; r.count = 0;
  for (const c of r.rivals) { c.dist = -1e6; c.base = 0; c.speed = 0; }
  const p = r.player; p.dist = g.s0 - 6; p.x = 0; p.speed = V0 * k; r.prevIdx = Math.floor(p.dist / DS);
  r.stats = { ...r.stats, maxSpeed: r.stats.maxSpeed * 0 + 1e-9 + r.stats.maxSpeed };
  let fell = false, landAt = null, maxAir = 0;
  const orig = r.fall.bind(r); r.fall = (...a) => { fell = true; orig(...a); };
  for (let n = 0; n < 240 && !fell && landAt === null; n++) { const wasFly = p.fly; r.update(1 / 60); maxAir = Math.max(maxAir, p.air); if (wasFly && !p.fly) landAt = p.dist; p.speed = V0 * k; }
  console.log(`speed ${k.toFixed(1)}xV0`, fell ? "FELL" : `lands ${(landAt - g.s1).toFixed(1)} past the gap end`, "top air", maxAir.toFixed(1));
}
const tr = TRACKS.find(x => x.id === "choochoo"), TT = buildToyTrack(tr);
if (TT.train) for (const d of [-60, -24, 0, 20, 40, 60, 80, 100, 140, 200]) console.log("car at d", d, "engine ahead by", (trainAt(TT, TT.train.s0 + d) - (TT.train.s0 + d)).toFixed(1));
// a real run up to the big jump: from before its booster, holding nothing, for a toy car with no and with full upgrades
for (const [name, ups] of [["no upgrades", { engine: 0, turbo: 0, tires: 0, magnet: 0 }], ["full", { engine: 20, turbo: 20, tires: 20, magnet: 0 }]]) for (const id of ["toyRacer", "zippy"]) {
  const c = CARS.find(x => x.id === id) || CARS[0];
  const r = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {} });
  r.setup(t, "race", c, statsFor(c, ups, {}), { diff: "normal" }); r.state = "race"; r.count = 0;
  for (const q of r.rivals) { q.dist = -1e6; q.base = 0; q.speed = 0; }
  const p = r.player; p.dist = g.s0 - 70; p.x = 0; p.speed = r.topSpeed(); r.prevIdx = Math.floor(p.dist / DS);
  let fell = false; const orig = r.fall.bind(r); r.fall = (...a) => { fell = true; orig(...a); };
  const airs = []; let lip = 0;
  for (let n = 0; n < 600 && !fell; n++) { r.update(1 / 60); const u = (p.dist - g.s0) / (g.s1 - g.s0); if (!lip && u >= 0) lip = p.speed / V0; if (u >= 0 && u <= 1) airs.push([u, p.air]); if (u > 1.5) break; }
  const at = f => (airs.find(a => a[0] >= f) || [0, NaN])[1];
  console.log(`${id} ${name}: top ${(r.topSpeed() / V0).toFixed(2)}xV0, at the lip ${lip.toFixed(2)}xV0, ${fell ? "FELL" : "cleared"}, air at 1/4 ${at(0.25).toFixed(1)} 1/2 ${at(0.5).toFixed(1)} 3/4 ${at(0.75).toFixed(1)}`);
}
