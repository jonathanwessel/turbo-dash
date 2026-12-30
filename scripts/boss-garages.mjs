// 👑 v1.73 the garages a crazy boss (src/boss-crazy.js) is raced with, by the probe that sets his pace, by `npm run sim -- crazyboss` and by the tests.
//   first: the career bot's own garage on the day it won his fourth crown (CAREER_BOSS=<file> node scripts/career.mjs, 4 seeds, the same car on each)
//   other: the fastest other car of that day, for a player who does not drive the boss's own car
//   last:  the fastest car there is on his road, with every upgrade and all of the Lab
import { BOSSES, CARS, RESEARCH, TRACKS, UPGRADE_MAX, shown } from "../src/data.js";
import { bestCar } from "../src/best.js";
import { rng, strSeed } from "../src/physics-common.js";
import { pinRaces, runRace } from "./racebot.mjs";
const lvl = n => ({ engine: n, turbo: n, tires: n, magnet: n }), base = { headStart: 5, turboTanks: 10, magnetField: 10, bumper: 5, bigRamps: 5 }, moon = { moonTires: 1, thrusters: 5, ringMagnet: 5 }, sea = { snorkel: 1, propellers: 5, fins: 5, pearlDiver: 5 }, ice = { iceStuds: 1, snowChains: 5, driftMaster: 5, snowplow: 5, warmEngine: 5 };
const toy = { shrinkRay: 1, loopGrip: 5, boosterTune: 5, wallBumpers: 5, windUp: 5 }, cloud = { skyBalloon: 1, windShield: 4, rainbowShine: 4, cloudSprings: 3, skyEngine: 3 };
const DAY = {
  bruno: ["champX", 4, { headStart: 5, turboTanks: 5, magnetField: 4, bumper: 5, bigRamps: 4 }, "thunder"],
  luna: ["starfire", 5, { ...base, magnetField: 9, moonTires: 1, thrusters: 2, ringMagnet: 2 }, "comet"],
  kraken: ["kraken", 5, { ...base, moonTires: 1, thrusters: 4, ringMagnet: 4, snorkel: 1, propellers: 2, fins: 2, pearlDiver: 2 }, "manta"],
  fang: ["blizzard", 5, { ...base, ...moon, snorkel: 1, propellers: 4, fins: 4, pearlDiver: 4, iceStuds: 1, snowChains: 3, driftMaster: 3, snowplow: 3, warmEngine: 2 }, "polar"],
  windup: ["windup", 5, { ...base, ...moon, ...sea, ...ice, snowChains: 4, driftMaster: 4, snowplow: 4, warmEngine: 4, shrinkRay: 1, loopGrip: 3, boosterTune: 3, wallBumpers: 3, windUp: 2 }, "loopLegend"],
  nimbus: ["stormCrown", 5, { ...base, ...moon, ...sea, ...ice, ...toy, loopGrip: 4, boosterTune: 4, wallBumpers: 4, windUp: 4, skyBalloon: 1, windShield: 3, rainbowShine: 3, cloudSprings: 3, skyEngine: 1 }, "skyStreak"],
  chomp: ["chomper", 5, { ...base, ...moon, ...sea, ...ice, ...toy, ...cloud, mudTires: 1, mudFlaps: 5, vineCatcher: 4, vineSprings: 4, logRollers: 3 }, "raptor"],
};
const carOf = id => { const c = CARS.find(q => q.id === id); if (!c) throw new Error("no car " + id); return c; };
export const FULL_LAB = Object.fromEntries(RESEARCH.filter(r => r.id !== "autoSteer").map(r => [r.id, r.max]));
export function garagesOf(b) {
  const [car, up, lab, other] = DAY[b.id], t = TRACKS.find(q => q.id === b.track), full = lvl(UPGRADE_MAX);
  return { first: { car: carOf(car), ups: lvl(up), lab }, other: { car: carOf(other), ups: lvl(up), lab }, last: { car: bestCar(t, CARS.filter(shown), () => full, FULL_LAB), ups: full, lab: FULL_LAB } };
}
/* n races of the kid bot against this boss with this twist (the same luck for each pace and garage): how many it won. from: the first race's number */
export function crazyRaces(b, g, twist, n, from = 0, more = {}) {
  const t = TRACKS.find(q => q.id === b.track), def = carOf(b.car), keep = Math.random; let wins = 0, coins = 0, time = 0;
  for (let k = from; k < from + n; k++) { Math.random = rng(strSeed(b.id + twist) + k * 977 + 5); pinRaces(k * 13 + 1); const r = runRace(t, g.car, g.ups, "normal", "kid", g.lab, 0, { ...b, def, ...more }, false, null, null, null, { crazy: twist }); wins += r.place === 1; coins += r.coins; time += r.time; }
  Math.random = keep; return { wins, coins: coins / n, time: time / n };
}
export { BOSSES };
