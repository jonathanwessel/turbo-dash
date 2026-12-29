// v1.69 the dress-up races (LOOKS in src/crazy.js) beside a plain crazy race of the same pace: wins in 100 and seconds, for each look over six Earth roads. A look should change nothing but the picture.
//   node scripts/probes/looks.mjs [races each]   (half a minute)
import { runRace, pinRaces } from "../racebot.mjs"; import { CARS, TRACKS } from "../../src/data.js"; import { LOOKS, PACES, TWISTS } from "../../src/crazy.js"; import { rng } from "../../src/physics-common.js";
const n = +(process.argv[2] || 12), roads = ["farm", "fair", "snow", "candy", "lava", "space"].map(id => TRACKS.find(t => t.id === id)), car = CARS.find(c => c.id === "champX"), up = { engine: 3, turbo: 3, tires: 3, magnet: 3 };
for (const bot of ["new", "kid"]) for (const q of LOOKS) { let win = 0, time = 0, k = 0;
  for (const t of roads) if (t.theme !== q.look) for (let i = 0; i < n; i++) { Math.random = rng(i * 131 + 7); pinRaces(i); const r = runRace(t, car, up, "normal", bot, {}, 0, null, false, "rain", null, null, { crazy: q.id }); win += r.place === 1; time += r.time; k++; }
  console.log(`${bot} ${q.id.padEnd(12)} wins ${Math.round(100 * win / k)} in 100, ${(time / k).toFixed(2)} s`); }
