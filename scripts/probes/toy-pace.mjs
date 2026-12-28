// What holds the rivals of a 3D race back (v1.64): the player's and the fastest rival's top speed, their mean speed, and the rival's speed each few seconds.
//   node scripts/probes/toy-pace.mjs [twist or -] [pace] [track] [car]
import { ToyRace, V0 } from "../../src/toy/race.js"; import { statsFor } from "../../src/stats.js"; import { CARS, TRACKS } from "../../src/data.js"; import { PACES } from "../../src/crazy.js"; import { rng } from "../../src/physics-common.js";
const [tw = "-", pace = "1.2", track = "kitchen", car = "loopLegend"] = process.argv.slice(2), T = TRACKS.find(t => t.id === track), c = CARS.find(q => q.id === car);
if (tw !== "-") PACES[T.world][tw] = +pace;
Math.random = rng(7); let res = null; const r = new ToyRace(null, { sfx() {}, engine() {}, onFinish: q => { res = q; } });
r.setup(T, "race", c, statsFor(c, { engine: 5, turbo: 5, tires: 5, magnet: 5 }, { turboTanks: 10, loopGrip: 3, boosterTune: 3 }), { diff: "normal", crazy: tw === "-" ? null : tw });
const top = r.topSpeed(), fast = r.rivals[0], line = []; let next = 0, sum = 0, n = 0;
for (let i = 0; !res && i < 20000; i++) { const p = r.player; r.input.left = p.offset > 0.7; r.input.right = p.offset < -0.7; if (Math.random() < 0.01) r.useNitro(); r.update(1 / 80); if (r.state === "race") { sum += fast.speed; n++; if (r.raceTime >= next) { line.push(`${next}s me ${p.speed.toFixed(0)} rival ${fast.speed.toFixed(0)} gap ${(fast.dist - p.dist).toFixed(0)}`); next += 3; } } }
console.log(`V0 ${V0}, player's top ${top.toFixed(1)}, rival's own speed ${fast.base.toFixed(1)}, player's mean ${(r.finishDist / res.time).toFixed(1)}, rival's mean ${(sum / n).toFixed(1)}, place ${res.place}, ${res.time.toFixed(1)} s\n` + line.join("\n"));
