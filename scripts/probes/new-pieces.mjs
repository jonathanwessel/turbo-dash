// 🔧 v1.33 probe: the new builder pieces (hill, cloud, rainbow) with the slowest car (a stock Zippy) and the fastest
// full cars (Toy Racer and Storm Crown with every upgrade and research). Prints what each piece does to each car.
//   node scripts/probes/new-pieces.mjs [hill height]
import { CARS, UPGRADE_MAX } from "../../src/data.js";
import { statsFor } from "../../src/stats.js";
import { ToyRace } from "../../src/toy/race.js";
import { buildToyTrack, DS, BUILT } from "../../src/toy/track.js";
import { builtTrack, walkPieces } from "../../src/toy/build.js";
if (process.argv[2]) BUILT.hill = +process.argv[2];
const car = id => CARS.find(c => c.id === id);
const none = { engine: 0, turbo: 0, tires: 0, magnet: 0 }, full = { engine: UPGRADE_MAX, turbo: UPGRADE_MAX, tires: UPGRADE_MAX, magnet: UPGRADE_MAX };
const LAB = { windUp: 5, skyEngine: 5, loopGrip: 5, boosterTune: 5, rainbowShine: 5, cloudSprings: 5, airCtl: 5, wallBumpers: 5 };
const WHO = [["stock Zippy", statsFor(car("zippy"), none, {}), car("zippy")], ["full Toy Racer", statsFor(car("toyRacer"), full, LAB), car("toyRacer")], ["full Storm Crown", statsFor(car("stormCrown"), full, LAB), car("stormCrown")]];
const hooks = () => ({ sfx() {}, engine() {}, onFinish() {}, onPower() {} });
// time to drive piece 1 to piece 3 of SxPS... (the car starts at its top speed at the start line)
function through(code, who, x = 0, boost = 1) {
  const r = new ToyRace(null, hooks()); r.setup(builtTrack(code), "race", who[2], who[1], { diff: "normal", trial: true });
  r.state = "race"; r.count = 0; const p = r.player; p.dist = 0; p.x = x; p.speed = r.topSpeed() * boost; r.prevIdx = 0;
  const T = r.T; let t = 0, fly = 0, minV = 1e9, maxAir = 0, fell = false, bounces = 0;
  const goal = 50 * 3;   // the end of piece 3 (the start line is in the middle of piece 0)
  for (; p.dist < goal - 25 && t < 20; t += 1 / 120) { r.update(1 / 120); if (p.fly) fly += 1 / 120; minV = Math.min(minV, p.speed); maxAir = Math.max(maxAir, p.air); if (p.fallT > 0) fell = true; }
  return { t, fly, minV, maxAir, fell, bounces: r.runStats.bounces, rainbows: r.runStats.rainbows, top: r.topSpeed() };
}
const base = "SSSSSLSLSSSSSLSL";   // a long rectangle; pieces 1 to 3 are straights
for (const P of ["S", "H", "C", "W"]) {
  const code = "S" + P + base.slice(2);
  for (const who of WHO) {
    const r = through(code, who), lanes = P === "C" ? [-3, -1, 1, 3].map(x => through(code, who, x).bounces).join("") : "";
    console.log(`${P} ${who[0].padEnd(17)} ${r.t.toFixed(2)} s over 2.5 squares, air ${r.fly.toFixed(2)} s up to ${r.maxAir.toFixed(1)}, slowest ${r.minV.toFixed(1)} of top ${r.top.toFixed(1)}${r.fell ? " FELL" : ""}${P === "C" ? " bounces by lane " + lanes : ""}${P === "W" ? " rainbows " + r.rainbows : ""}`);
  }
}
