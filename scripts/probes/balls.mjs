// ❄️ v1.63 Snowball road (src/crazy.js): how often each car hits a snowball, and how much of their own speed the rivals reach (5 s).
//   node scripts/probes/balls.mjs [twist] [bot] [pace]
import { pinRaces, race, runRace } from "../racebot.mjs"; import { CARS, TRACKS } from "../../src/data.js"; import { PACES } from "../../src/crazy.js"; import { rng } from "../../src/physics-common.js";
const [tw = "balls", bot = "kid", pace] = process.argv.slice(2); if (pace) PACES.glacier[tw] = +pace;
const up = { engine: 5, turbo: 5, tires: 5, magnet: 5 }, LAB = { headStart: 5, turboTanks: 10, bigRamps: 5, bumper: 5, snowChains: 3, driftMaster: 3, snowplow: 3, iceStuds: 1 };
for (const [car, t] of [["frost", "icecave"], ["snowcat", "snowball"], ["polar", "aurora"]]) {
  let hits = 0, share = 0, n = 0, mine = 0, last = null; Math.random = rng(7); pinRaces(1); const real = race.update;
  race.update = function (dt) { real.call(this, dt); if (this.state !== "race") return; for (const c of this.rivals) { if (c.snowAt !== c.was) { hits++; c.was = c.snowAt; } share += c.speed / c.base; n++; } if (this.snowHit !== last) { mine++; last = this.snowHit; } };
  const r = runRace(TRACKS.find(q => q.id === t), CARS.find(c => c.id === car), up, "normal", bot, LAB, 0, null, false, null, null, null, { crazy: tw === "plain" ? null : tw }); delete race.update;
  console.log(`${t}: ${race.T.segs.filter(s => s.snow != null).length} snowballs a lap, a rival hits ${(hits / 5).toFixed(1)}, the player ${mine}, rivals at ${(100 * share / n).toFixed(0)}% of their speed (${race.rivals.map(c => (c.base / 1e4).toFixed(2)).join(" ")}), place ${r.place}, ${r.time.toFixed(1)} s`);
}
