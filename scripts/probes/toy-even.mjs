// The pace at which the kid bot wins half its crazy races in a 3D world, for many garages (v1.64): it shows what the pace number has to follow. A few seconds.
//   node scripts/probes/toy-even.mjs [world] [twist] [bot]      each garage: car:upgrades:turboTanks:loopGrip:boosterTune:windUp
import { spawn } from "node:child_process"; import { rng } from "../../src/physics-common.js"; import { PACES } from "../../src/crazy.js"; import { CARS, TRACKS } from "../../src/data.js"; import { pinRaces, runRace, toyRace } from "../racebot.mjs"; import { lapTop } from "../../src/physics-common.js";
const [world = "toy", tw = "tiny", bot = "kid", one] = process.argv.slice(2);
const GARAGES = (process.env.GARAGES || "toyRacer:3:8:0:0:0 toyRacer:5:8:0:0:0 toyRacer:5:10:0:0:0 toyRacer:5:10:5:0:0 toyRacer:5:10:0:5:0 toyRacer:5:10:0:0:5 toyRacer:5:10:5:5:5 blizzard:5:10:0:0:0 buggy:5:10:3:0:0 loopLegend:5:10:3:3:0 windup:5:10:4:4:3 windup:5:10:5:5:5 glider:5:10:5:5:5 chomper:5:10:5:5:5").split(" ");
if (one === undefined) { process.stderr.setMaxListeners(0); console.log((await Promise.all(GARAGES.map(g => new Promise(ok => { let s = ""; const p = spawn(process.execPath, [import.meta.filename, world, tw, bot, g]); p.stdout.on("data", d => s += d); p.stderr.pipe(process.stderr); p.on("close", () => ok(s)); })))).join("")); }
else {
  const [id, u, tanks, loopGrip, boosterTune, windUp] = one.split(":"), car = CARS.find(c => c.id === id), lab = { headStart: 5, bigRamps: 5, bumper: 5, turboTanks: +tanks, loopGrip: +loopGrip, boosterTune: +boosterTune, windUp: +windUp }, tracks = TRACKS.filter(t => t.world === world);
  const wins = p => { PACES[world][tw] = p; let w = 0; for (const t of tracks) for (let i = 0; i < 4; i++) { Math.random = rng(i * 131 + 7); pinRaces(i); if (runRace(t, car, { engine: +u, turbo: +u, tires: +u, magnet: +u }, "normal", bot, lab, 0, null, false, null, null, null, { crazy: tw }).place === 1) w++; } return w / tracks.length / 4; };
  let lo = 1, hi = 1.8; for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (wins(m) >= 0.5) lo = m; else hi = m; }
  console.log(`${one.padEnd(26)} even at ${lo.toFixed(3)}   own top ${lapTop(toyRace.stats).toFixed(0)}, home ${toyRace.home}, nitroTime ${toyRace.stats.nitroTime.toFixed(1)}, booster ${toyRace.stats.boosterTune ?? 1}`);
}
