// 🎢 The Stunt Show bot (2026-11-30), shared by scripts/probes/stunt-medals.mjs (which writes src/stunt-table.js) and
// the medal checks in scripts/test-toy.mjs. One whole stunt run on a Toy track with the race bot's steering. Every
// random source is pinned per run (Math.random and the race counter), so the same bot twice scores the same.
//   ride : the kid's steering, Turbo on the ground now and then, never a flip
//   kid  : the kid's steering, and in the air taps the button now and then (some flips land, some wobble)
//   flip : the good steering, Turbo on the ground when full, and in the air a flip whenever one fits before landing
import { CARS, RESEARCH, UPGRADE_MAX, PACE } from "../src/data.js";
import { rng } from "../src/physics-common.js";
import { statsFor } from "../src/stats.js";
import { ToyRace } from "../src/toy/race.js";
import { STUNT } from "../src/stunt.js";

const STEP = PACE / 60, G = 30;
const race = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {} });
// an early Toy garage (+3, no Lab, the way the Best gate's probes measure) and a full one
export const GARAGES = {
  early: { car: "toyRacer", ups: { engine: 3, turbo: 3, tires: 3, magnet: 0 }, lab: {} },
  full: { car: "windup", ups: { engine: UPGRADE_MAX, turbo: UPGRADE_MAX, tires: UPGRADE_MAX, magnet: UPGRADE_MAX }, lab: Object.fromEntries(RESEARCH.map(r => [r.id, r.max])) },
};
export const BOTS = ["ride", "kid", "flip"];
// seconds until the car is back on the track, from its height and climb (the floor below is taken as level)
const airLeft = p => (p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * G * Math.max(0, p.air)))) / G;

export function stuntRun(track, garage, bot, seed) {
  const g = GARAGES[garage], car = CARS.find(c => c.id === g.car), random = Math.random;
  let res = null, flips = 0, wobbles = 0;
  race.hooks = { sfx() {}, engine() {}, onFinish: r => { res = r; } };
  race.raceSeq = seed; Math.random = rng(900 + seed);
  race.setup(track, "race", car, statsFor(car, g.ups, g.lab), { diff: "normal", stunt: true });
  race.land = () => {   // counts the flips and wobbles the way landing() does
    const p = race.player, part = p.flipA - Math.floor(p.flipA + STUNT.nearly);
    if (!p.finished) { flips += Math.floor(p.flipA + STUNT.nearly); wobbles += part > STUNT.nearly && part < 1 - STUNT.nearly ? 1 : 0; }
    ToyRace.prototype.land.call(race);
  };
  try {
    for (let t = 0; !res && t < 400; t += STEP) {
      const p = race.player, edge = bot === "flip" ? 0.25 : 0.7;
      race.input.left = p.offset > edge; race.input.right = p.offset < -edge;
      if (!p.fly) { if (bot === "flip" ? race.nitro >= 1 : Math.random() < 0.6 * STEP) race.useNitro(); }
      else if (bot === "kid") { if (Math.random() < 1.5 * STEP) race.useNitro(); }
      else if (bot === "flip") { if (airLeft(p) > (p.flipTo - p.flipA + 1) * STUNT.flipTime + 0.08) race.useNitro(); }
      if (race.power && Math.random() < 1.2 * STEP) race.usePower();
      race.update(STEP);
    }
  } finally { delete race.land; race.input.left = race.input.right = false; Math.random = random; }
  return { points: res ? res.points : 0, flips, wobbles, loops: res ? res.stats.loops : 0, time: res ? res.time : 400 };
}

/* every bot on every garage, N runs each: { "early-ride": [points...], ... } sorted low to high */
export function stuntTable(track, N = 8) {
  const row = {};
  for (const garage of Object.keys(GARAGES)) for (const bot of BOTS)
    row[`${garage}-${bot}`] = Array.from({ length: N }, (_, k) => stuntRun(track, garage, bot, k)).sort((a, b) => a.points - b.points);
  return row;
}

/* the three medal scores from the runs: bronze for driving it through (70% of the lowest run with no flips), silver for
   more than any run with no flips (at least one flip), gold for flips on most jumps (90% of the lowest run that flips
   on every jump), on whichever garage scores less, so upgrades never lock a medal away */
export function medalsFrom(row) {
  const pts = k => row[k].map(r => r.points), all = ks => ks.flatMap(pts);
  const rideMin = Math.min(...all(["early-ride", "full-ride"])), rideMax = Math.max(...all(["early-ride", "full-ride"]));
  const flipMin = Math.min(...all(["early-flip", "full-flip"]));
  const down = x => Math.floor(x / 50) * 50, up = x => Math.ceil(x / 50) * 50;
  const bronze = down(rideMin * 0.7), silver = up(rideMax + 50), gold = Math.max(silver + 50, down(flipMin * 0.9));
  return [bronze, silver, gold];
}
