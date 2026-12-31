// 🍦 The ice cream run's bot (v1.77), shared by scripts/icerun.mjs (the target) and scripts/test-icecream.mjs. One whole run on an Earth road, every random source pinned per run.
//   none : never steers. hold: keeps to one side of the road all the way
//   kid  : steers to a friend 45 pieces away as loosely as the kid of scripts/racebot.mjs steers to a chest, but starts a third of a second late, and looks somewhere else for 1 friend in 4. Around a cone the same way
//   taps : the kid who has learned to steer with short taps after some weeks (v1.82, for the tower of the baby penguin run): turns to a friend as soon as the bubble can be seen (100 pieces away), still a third of a second late, and looks somewhere else for 1 in 10
//   mash : holds ◀ or ▶ at random, for a moment each
//   good : steers to every friend's side as soon as the one before is passed, and around every cone
//   node scripts/icebot.mjs [runs] [ice|fish|chick|bear] [garage]   prints how often friends come, and what each bot serves
import { CARS, PACE, TRACKS } from "../src/data.js";
import { rng } from "../src/physics-common.js";
import { statsFor } from "../src/stats.js";
import { Race, SEG as PIECE } from "../src/engine.js";
import { ToyRace } from "../src/toy/race.js";
import { ICE, jobOf } from "../src/icecream.js";
import { pathToFileURL } from "node:url";

const STEP = PACE / 60, classic = new Race({ getContext: () => null, width: 1, height: 1 }, { sfx() {}, engine() {}, onFinish() {} });
export const ICE_GARAGES = {
  week: { car: "zippy", ups: { engine: 2, turbo: 2, tires: 2, magnet: 1 }, lab: {} },
  // the career bot's own garage as it reaches Rank 12 and the shop opens (3 of 3 seeds, 2026-12-30)
  shop: { car: "champX", ups: { engine: 5, turbo: 5, tires: 5, magnet: 5 }, lab: { coinBoost: 8, pitCrew: 7, headStart: 5, luckyChests: 5, turboTanks: 5, magnetField: 5, bumper: 5, bigRamps: 5, superPaint: 1 } },
  full: { car: "champX", ups: { engine: 12, turbo: 12, tires: 12, magnet: 12 }, lab: { headStart: 10, turboTanks: 10, magnetField: 10, bumper: 10, bigRamps: 10 } },
};
/* 🐠 v1.79 the baby fish run in Deep Blue: the career bot's garage on the day that world opens (Rank 25), the first car, and a full one */
const SEA = { snorkel: 1 };
export const FISH_GARAGES = {
  week: { car: "zippy", ups: ICE_GARAGES.week.ups, lab: SEA },
  open: { car: "champX", ups: ICE_GARAGES.full.ups, lab: { ...ICE_GARAGES.full.lab, ...SEA } },
  full: { car: "kraken", ups: ICE_GARAGES.full.ups, lab: { ...ICE_GARAGES.full.lab, ...SEA, propellers: 5, fins: 5, pearlDiver: 5 } },
};
/* 🐧 v1.82 the penguin chick run on Glacier Rink: the same three on the day that world opens (Rank 30) */
export const CHICK_GARAGES = {
  week: { car: "zippy", ups: ICE_GARAGES.week.ups, lab: { iceStuds: 1 } },
  open: { car: "champX", ups: ICE_GARAGES.full.ups, lab: { ...ICE_GARAGES.full.lab, ...SEA, iceStuds: 1 } },
  full: { car: "snowcat", ups: ICE_GARAGES.full.ups, lab: { ...ICE_GARAGES.full.lab, ...SEA, iceStuds: 1, snowChains: 5, warmEngine: 5, driftMaster: 5 } },
};
/* 🧸 v1.83 the teddy run in Toy Track World: the same three on the day that world opens (Rank 35) */
const TOYS = { ...SEA, iceStuds: 1, shrinkRay: 1 };
export const BEAR_GARAGES = {
  week: { car: "zippy", ups: ICE_GARAGES.week.ups, lab: TOYS },
  open: { car: "champX", ups: ICE_GARAGES.full.ups, lab: { ...ICE_GARAGES.full.lab, ...TOYS } },
  full: { car: "windup", ups: ICE_GARAGES.full.ups, lab: { ...ICE_GARAGES.full.lab, ...TOYS, loopGrip: 5, boosterTune: 5, wallBumpers: 5, windUp: 5 } },
};
export const BEAR_ROADS = TRACKS.filter(t => t.world === "toy");
const toy = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {} });
export const CHICK_ROADS = TRACKS.filter(t => t.world === "glacier");
export const FISH_ROADS = TRACKS.filter(t => t.world === "ocean");
export const ICE_BOTS = ["none", "hold", "mash", "kid", "good"];
export const ICE_ROADS = TRACKS.filter(t => t.world === "earth");
export function iceRun(track, garage, bot, seed) {
  const g = typeof garage === "string" ? ({ ocean: FISH_GARAGES, glacier: CHICK_GARAGES, toy: BEAR_GARAGES }[track.world] || ICE_GARAGES)[garage] : garage, car = CARS.find(c => c.id === g.car), random = Math.random, luck = rng(seed * 7919 + 13); let res = null, at = [], n = 0; const on3d = track.world === "toy", race = on3d ? toy : classic, SEG = on3d ? 1 : PIECE, SEE = on3d ? 40 : 45;   // SEE: in road pieces, or on a toy road in its own units, 1.4 seconds of driving there (a teddy is bigger than the car and can be seen from 100)
  race.hooks = { sfx() {}, engine() {}, onPower() {}, onFinish: r => { res = r; } }; race.raceSeq = seed; Math.random = rng(900 + seed);
  race.setup(track, "race", car, statsFor(car, g.ups, g.lab), { diff: "normal", ice: true });
  const taps = bot === "taps", stops = race.ice.stops, minds = stops.map(() => luck() >= (taps ? 0.1 : 0.25)), NOTICE = 0.33 * PACE, heeds = race.ice.cones.map(() => luck() >= 0.25); const J = jobOf(track), bear = !!J.bear, holds = stops.map(() => bear && luck() < 0.3); let seen = 0, spied = 0,   // holds: 🧸 v1.83 at 3 teddies in 10 the kid holds the button until the teddy hops, and may be on the wall by then
    hold = 0, until = 0; const side = seed % 2 ? 1 : -1;
  try {
    for (let t = 0; !res && t < 400; t += STEP) {
      const p = race.player, next = stops[race.ice.next], ahead = next ? next.at - p.dist / SEG : Infinity; let aim = null, loose = 0.1;
      const o = p.offset; seen = ahead < (taps ? 100 : SEE) ? seen + STEP : 0;
      if (bot === "good" && next) aim = next.side * (bear ? 0.85 : 0.7);
      if (bot === "hold") aim = side * (bear ? 0.85 : 0.7);
      if ((bot === "kid" || bot === "taps") && seen > NOTICE && minds[race.ice.next]) { aim = next.side * (bear ? 0.86 : 0.8); loose = bear ? 0.12 : 0.22; if (bot === "kid" && holds[race.ice.next]) aim = next.side * 9; }
      // around a cone: past it on the side with more road, or the one the car is on
      const cone = race.ice.cones[race.ice.cone], to = cone ? cone.at - p.dist / SEG : Infinity; spied = to < 45 ? spied + STEP : 0;
      if (cone && (bot === "good" ? to < 60 : bot === "kid" && spied > NOTICE && heeds[race.ice.cone]) && Math.abs(o - cone.x) < 0.5) { aim = cone.x + (cone.x > 0 || (!cone.x && o < 0) ? -0.6 : 0.6); loose = 0.08; }
      if (bot === "mash") { if (t > until) { hold = [-1, 0, 1][Math.floor(luck() * 3)]; until = t + 0.2 + luck() * 0.6; } race.input.left = hold < 0; race.input.right = hold > 0; }
      else if (bot === "none") race.input.left = race.input.right = false;
      else if (aim !== null) { 
        // 🐧 with a tower on the roof a careful player taps: lets go while it leans, and lets the car slide the last bit
        const soft = (bot === "good" || bot === "taps") && race.ice.chick, at = soft ? o + p.slideV * 0.25 : o, to = soft && bot === "good" ? Math.max(-0.62, Math.min(0.62, aim)) : aim, calm = dir => soft && (race.sway * dir > 0.5 || p.slideV * dir > (bot === "good" ? 1.5 : 1.9));
        race.input.left = at > to + loose && !calm(-1); race.input.right = at < to - loose && !calm(1); }
      else { race.input.left = o > 0.7; race.input.right = o < -0.7; }
      if (bot !== "none" && Math.random() < 0.6 * STEP) race.useNitro();
      if (race.power && Math.random() < 1.2 * STEP) race.usePower();
      if (process.env.TRACE && race.state === "race" && Math.floor(race.t * 10) !== Math.floor((race.t - STEP) * 10)) console.log(race.t.toFixed(1), "piece", (p.dist / SEG).toFixed(0), "off", o.toFixed(2), "slide", (p.slideV || 0).toFixed(2), "sway", (race.sway || 0).toFixed(2), "aim", aim, race.input.left ? "L" : race.input.right ? "R" : "-", "curve", (on3d ? race.T.k[Math.floor(p.dist / 0.5) % race.T.N] * 100 : race.segAt(p.dist).curve).toFixed(1), "n", race.ice.scoops, "drop", race.ice.dropped, "air", p.air.toFixed(0), "kmh", p.speed.toFixed(0));
      race.update(STEP); if (race.ice.next > n) { n = race.ice.next; at.push(race.raceTime / PACE); }
    }
  } finally { race.input.left = race.input.right = false; Math.random = random; }
  return { res, served: res?.served ?? 0, dropped: res?.dropped ?? 0, tipped: race.ice.tipped, left: race.ice.scoops, secs: race.raceTime / PACE, at, coins: res?.coins ?? 0 };
}
/* scrambled seeds: numbers in a row are not separate luck (v1.75) */
export const luckOf = n => { let x = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); x = Math.imul(x ^ x >>> 12, 0x297a2d39); return (x ^ x >>> 15) >>> 1; };

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const N = +(process.argv[2] || 6), t0 = Date.now(), kind = process.argv[3], sea = kind === "fish", chick = kind === "chick", bear = kind === "bear";   // fish: Deep Blue, chick: Glacier Rink
  for (const g of Object.keys(sea ? FISH_GARAGES : chick ? CHICK_GARAGES : bear ? BEAR_GARAGES : ICE_GARAGES).filter(k => !process.argv[4] || k === process.argv[4])) for (const bot of ICE_BOTS) {
    const rows = (sea ? FISH_ROADS : chick ? CHICK_ROADS : bear ? BEAR_ROADS : ICE_ROADS).map((t, i) => Array.from({ length: N }, (_, k) => iceRun(t, g, bot, luckOf(1000 * i + k)))), all = rows.flat(), mean = f => all.reduce((a, r) => a + f(r), 0) / all.length;
    const gaps = all.flatMap(r => r.at.slice(1).map((s, i) => s - r.at[i])).sort((a, b) => a - b), per = rows.map(rs => rs.reduce((a, r) => a + r.served, 0) / rs.length);
    console.log(`${g.padEnd(5)} ${bot.padEnd(5)} served ${(100 * mean(r => r.served) / ICE.friends).toFixed(0).padStart(3)} in 100 (road by road ${Math.min(...per).toFixed(1)} to ${Math.max(...per).toFixed(1)} of 10), dropped ${mean(r => r.dropped).toFixed(1)}, run ${mean(r => r.secs).toFixed(0)} s, a friend every ${gaps[Math.floor(gaps.length * 0.05)]?.toFixed(1)} to ${gaps[Math.floor(gaps.length * 0.95)]?.toFixed(1)} s, first after ${mean(r => r.at[0] ?? 0).toFixed(1)} s, coins ${mean(r => r.coins).toFixed(0)}`);
  }
  console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
