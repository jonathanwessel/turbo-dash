// The race bot shared by sim.mjs and career.mjs: runs one whole race headless.
import { Race } from "../src/engine.js";
import { statsFor } from "../src/stats.js";
import { ToyRace } from "../src/toy/race.js";
import { LIMIT } from "../src/toy/track.js";
import { PACE, is3d } from "../src/data.js";
import { CHEST } from "../src/treasure.js";

const canvas = { getContext: () => null, width: 1, height: 1 };
export const race = new Race(canvas, { sfx() {}, engine() {}, onFinish() {} });
const classicRace = race;
export const toyRace = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {} });
/* pin the race counter (it seeds each race's luck) on both engines. 2026-12-09: the Best gate and its probes pinned
   only `race.raceSeq`, the classic engine's, so a Toy or Cloud race's luck hung on every 3D race before it (12 of 12 3D
   tracks gave another time after four other races; scripts/test-pace.mjs checks this now). */
export function pinRaces(k) { classicRace.raceSeq = k; toyRace.raceSeq = k; }

/* One race. bot: "kid" steers late and fires Turbo whenever; "good" holds the middle and saves nothing; "none"
   never steers but presses Turbo and power-ups at random; "hands" touches nothing at all; "new" (v1.52, a first-day player) sees the road a third
   of a second late, steers only near the edge, and presses Turbo and power-ups a third as often as the kid. */
export const NEW_LATE = 0.35;
// the step the game really uses (v1.6 calmer races: 3/4 of a 60th); scripts/test-pace.mjs compares both
export let STEP = PACE / 60;
export const setStep = s => { STEP = s; };
// more: other race options, as the game gives them ({ knock: { diff } } for 💥 Last Car Out)
// week: the rival of the week in this race ({ i, boost } from src/rival-week.js), or null
export function runRace(track, car, ups, diff = "normal", bot = "kid", lab = {}, autoSteer = 0, boss = null, trial = false, weather = null, week = null, rare = null, more = {}) {
  let res = null, boosts = 0;
  const race = is3d(track) ? toyRace : classicRace;
  race.hooks = { sfx(n) { if (n === "boost") boosts++; }, engine() {}, onFinish: r => { res = r; } };
  race.setup(track, "race", car, statsFor(car, ups, lab), { diff, autoSteer, boss, trial, weather, weekRival: week, rare, ...more });
  const late = [], fresh = bot === "new" ? 1 / 3 : 1;
  for (let t = 0; !res && t < 400; t += STEP) {
    const p = race.player, edge = bot === "good" ? 0.25 : 0.7;
    if (bot === "hands") { race.update(STEP); continue; }
    // 🚚 in a Coin Truck chase the bot steers at the truck once it is near, as loosely as it steers at all
    // 🔑 v1.57 and at the running treasure chest: the newcomer a third of a second late, as it sees everything
    const chest = race.chestNow?.(), lane = chest && chest.ahead < 45 ? race.chest.side * CHEST.x : null;
    const c = race.chase && race.rivals[0], aim = lane !== null ? lane : c && Math.abs(c.dist - p.dist) < 30 * race.chase.u ? c.offset ?? c.x / LIMIT : null, off = bot === "good" ? 0.1 : 0.22;
    if (bot === "new") late.push(p.offset);
    const o = bot !== "new" ? p.offset : late.length > NEW_LATE / STEP ? late.shift() : 0;
    if (aim !== null && bot !== "none") { race.input.left = o > Math.max(-0.8, aim) + off; race.input.right = o < Math.min(0.8, aim) - off; }
    else if (bot === "new") { race.input.left = o > 0.8; race.input.right = o < -0.8; }
    else if (bot !== "none") { race.input.left = p.offset > edge; race.input.right = p.offset < -edge; }
    if (bot === "good" || Math.random() < 0.6 * fresh * STEP) race.useNitro();
    if (race.power && Math.random() < 1.2 * fresh * STEP) race.usePower();
    race.update(STEP);
  }
  race.input.left = race.input.right = false;
  if (res) res.boosts = boosts;
  return res || { place: 6, coins: 0, time: 400, boosts, stats: { stunts: 0, turbos: 0, bams: 0 } };
}

