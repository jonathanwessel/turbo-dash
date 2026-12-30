// 🎢 The Stunt Show bot (2026-11-30), shared by scripts/probes/stunt-medals.mjs (which writes src/stunt-table.js) and
// the medal checks in scripts/test-toy.mjs and scripts/test-stunt.mjs. One whole stunt run on a Toy track or (v1.75) a Moon road, with the race bot's steering. Every
// random source is pinned per run (Math.random and the race counter), so the same bot twice scores the same.
//   ride : the kid's steering, Turbo on the ground now and then, never a flip
//   kid  : the kid's steering, and in the air taps the button now and then (some flips land, some wobble)
//   mash : (v1.75) the kid's steering, and in the air the button all the time, so where the last flip stands at the landing is luck
//   flip : the good steering, Turbo on the ground when full, and in the air a flip whenever one fits before landing
import { CARS, PHYSICS, RESEARCH, UPGRADE_MAX, PACE } from "../src/data.js";
import { rng } from "../src/physics-common.js";
import { statsFor } from "../src/stats.js";
import { Race } from "../src/engine.js";
import { ToyRace } from "../src/toy/race.js";
import { STUNT } from "../src/stunt.js";

const STEP = PACE / 60, G = 30;
const toyRace = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {} }), moonRace = new Race({ getContext: () => null, width: 1, height: 1 }, { sfx() {}, engine() {}, onFinish() {} });
const MOON_G = 9000 * PHYSICS.moon.gravity;
// an early Toy garage (+3, no Lab, the way the Best gate's probes measure) and a full one
export const GARAGES = {
  early: { car: "toyRacer", ups: { engine: 3, turbo: 3, tires: 3, magnet: 0 }, lab: {} },
  full: { car: "windup", ups: { engine: UPGRADE_MAX, turbo: UPGRADE_MAX, tires: UPGRADE_MAX, magnet: UPGRADE_MAX }, lab: Object.fromEntries(RESEARCH.map(r => [r.id, r.max])) },
};
// 🌙 v1.75 the same for the Moon: a new Lunar Rover with only the Moon Tires, and a full Comet. open: the career bot's own garage two days after the Moon opens (3 of 4 seeds, 2026-12-30), which the target is read on
export const MOON_GARAGES = {
  early: { car: "rover", ups: { engine: 3, turbo: 3, tires: 3, magnet: 0 }, lab: { moonTires: 1 } },
  full: { car: "comet", ups: GARAGES.full.ups, lab: GARAGES.full.lab },
};
export const MOON_OPEN = { car: "rover", ups: { engine: 5, turbo: 5, tires: 5, magnet: 4 }, lab: { headStart: 5, turboTanks: 9, magnetField: 9, bumper: 5, bigRamps: 5, moonTires: 1, thrusters: 1 } };
export const BOTS = ["ride", "kid", "flip"];
// seconds until the car is back on the track, from its height and climb (the floor below is taken as level)
const airLeft = (p, g) => (p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * g * Math.max(0, p.air)))) / g;

export function stuntRun(track, garage, bot, seed) {
  const moon = track.world === "moon", race = moon ? moonRace : toyRace;
  const g = typeof garage === "string" ? (moon ? MOON_GARAGES : GARAGES)[garage] : garage, car = CARS.find(c => c.id === g.car), random = Math.random;
  let res = null;
  race.hooks = { sfx() {}, engine() {}, onPower() {}, onFinish: r => { res = r; } };
  race.raceSeq = seed; Math.random = rng(900 + seed);
  race.setup(track, "race", car, statsFor(car, g.ups, g.lab), { diff: "normal", stunt: true });
  try {
    for (let t = 0; !res && t < 400; t += STEP) {
      const p = race.player, edge = bot === "flip" ? 0.25 : 0.7;
      race.input.left = p.offset > edge; race.input.right = p.offset < -edge;
      const fly = moon ? p.air > 0 && p.airT >= 0 : p.fly;
      if (moon && p.air > 0 && !fly) { race.update(STEP); continue; }   // on the tractor beam
      if (!fly) { if (bot === "flip" ? race.nitro >= 1 : Math.random() < 0.6 * STEP) race.useNitro(); }
      else if (bot === "mash") race.useNitro();
      else if (bot === "kid") { if (Math.random() < 1.5 * STEP) race.useNitro(); }
      else if (bot === "flip") { if (airLeft(p, moon ? MOON_G : G) > (p.flipTo - p.flipA + 1) * STUNT.flipTime + 0.08) race.useNitro(); }
      if (race.power && Math.random() < 1.2 * STEP) race.usePower();
      race.update(STEP);
    }
  } finally { race.input.left = race.input.right = false; Math.random = random; }
  return { points: res ? res.points : 0, flips: res ? res.flips : 0, wobbles: res ? res.wobbles : 0, loops: res ? res.stats.loops : 0, rings: res ? res.stats.rings : 0, jumps: res ? res.stats.stunts : 0, time: res ? res.time : 400 };
}

/* every bot on every garage, N runs each: { "early-ride": [points...], ... } sorted low to high */
export function stuntTable(track, N = 8) {
  const row = {};
  for (const garage of Object.keys(GARAGES)) for (const bot of track.world === "moon" ? [...BOTS, "mash"] : BOTS)
    row[`${garage}-${bot}`] = Array.from({ length: N }, (_, k) => stuntRun(track, garage, bot, k)).sort((a, b) => a.points - b.points);
  if (track.world === "moon") for (const bot of ["flip", "mash"]) row["open-" + bot] = Array.from({ length: N }, (_, k) => stuntRun(track, MOON_OPEN, bot, k)).sort((a, b) => a.points - b.points);
  return row;
}

/* the three medal scores from the runs: bronze for driving it through (70% of the lowest run with no flips), silver for
   more than any run with no flips (at least one flip), gold for flips on most jumps (90% of the lowest run that flips
   on every jump), on whichever garage scores less, so upgrades never lock a medal away.
   🌙 v1.75 On the Moon a jump holds four flips, so the kid bot never came near 90%: gold is 70% of the lowest run that flips all it can (about two jumps in three; at 75% the middle kid bot needed 17 shows for one),
   and silver is a quarter of the way from the best run that taps all the time to gold, so it takes stopping in time */
export function medalsFrom(row) {
  const pts = k => row[k].map(r => r.points), all = ks => ks.flatMap(pts);
  const rideMin = Math.min(...all(["early-ride", "full-ride"])), rideMax = Math.max(...all(["early-ride", "full-ride"]));
  const flipMin = Math.min(...all(["early-flip", "full-flip"]));
  const down = x => Math.floor(x / 50) * 50, up = x => Math.ceil(x / 50) * 50;
  if (row["early-mash"]) {
    const past = Math.max(rideMax, ...all(["early-mash", "full-mash", "open-mash"])) + 50, gold = up(Math.min(flipMin, ...pts("open-flip")) * 0.7);
    return [down(rideMin * 0.7), up(past + (gold - past) * 0.25), gold];
  }
  const bronze = down(rideMin * 0.7), silver = up(rideMax + 50), gold = Math.max(silver + 50, down(flipMin * 0.9));
  return [bronze, silver, gold];
}
