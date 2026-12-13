// probe (M5 target, 2026-12-13): how often the kid bot falls on the game's own 3D tracks, in the slowest and fastest car
import { TRACKS, CARS, UPGRADE_MAX, is3d } from "../../src/data.js";
import { runRace, pinRaces, toyRace } from "../racebot.mjs";
import { rng } from "../../src/physics-common.js";
let falls = 0; { const f = toyRace.fall; toyRace.fall = function (...a) { falls++; return f.apply(this, a); }; }
const none = { engine: 0, turbo: 0, tires: 0, magnet: 0 }, full = { engine: UPGRADE_MAX, turbo: UPGRADE_MAX, tires: UPGRADE_MAX, magnet: UPGRADE_MAX };
const LAB = { windUp: 5, skyEngine: 5, loopGrip: 5, boosterTune: 5, rainbowShine: 5, cloudSprings: 5, airCtl: 5, wallBumpers: 5 };
for (const t of TRACKS.filter(is3d)) {
  const row = [];
  for (const [c, u, l] of [["zippy", none, {}], ["stormCrown", full, LAB]]) {
    let n = 0; for (let k = 0; k < 5; k++) { pinRaces(k); Math.random = rng(k * 31 + 7); falls = 0; runRace(t, CARS.find(x => x.id === c), u, "normal", "kid", l); n += falls / t.laps; }
    row.push(`${c} ${(n / 5).toFixed(2)}`);
  }
  console.log(t.id.padEnd(12), row.join("  "), "falls a lap");
}
