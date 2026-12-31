// Career simulator: a bot plays the WHOLE game day by day and reports when each stage gate falls.
//   npm run career                 -> 12 races a day, up to 1200 days
//   npm run career -- 20 600       -> 20 races a day, up to 600 days
// It pays exactly what the game pays (src/rules.js: races, chests, bosses, cups, trials, rank-ups, gifts, treats,
// missions, the Math/Word Lap Good Student bonus) and races with the real engine. Bank interest is modelled too.
// The bot plays like a kid: steers late, fires Turbo at random, uses power-ups, and buys as soon as it can.
import { runRace } from "./racebot.mjs";
import { rng } from "../src/physics-common.js";
import { bestCar, paceOn } from "../src/best.js";
import { UPS } from "../src/stats.js";
import { readFileSync, writeFileSync } from "node:fs";
import { trackLen } from "../src/engine.js";
import { GOOD_STUDENT, lapsDone, REWARDS, bankMax, bankSettle, bankDeposit, bankWithdraw, BANK_DAY, WORLDS } from "../src/data.js";
import { weekRivalRace, weekRivalResult } from "../src/rival-week.js";
import { addStickers, bookCount, petSticker, sticker } from "../src/book.js";
import { RARE, rareFor } from "../src/rare.js";
import { treasureFor } from "../src/treasure.js";
import { DARES, dareFor, daresWon, dareResult } from "../src/hats.js";
import { crazyDone, crazyFor } from "../src/crazy.js";
import { bossTwist, twistsBeaten, twistsOf } from "../src/boss-crazy.js";
import { modeBeaten, modeDiff, modeTwist, modeTwists } from "../src/mode-crazy.js";
import { KNOCK, knockLevel, knockTrack, levelDiff } from "../src/knock.js";
import { bearRoad, chickRoad, fishRoad, iceRoad, iceMedal, jobOf } from "../src/icecream.js";
import { iceRun, luckOf } from "./icebot.mjs";
import { surpriseAfter, surpriseBefore, surpriseTrial, takeSurprise } from "../src/surprise.js";
import { easierRace, goalTrack } from "../src/ways.js";
import { CHASE, chaseLevel, chaseTrack } from "../src/chase.js";
import { PETS, petPrice, petsOpen, petHere, adoptPet } from "../src/pet.js";
import { dayKey, knockReward, chaseReward, raceReward, chestValues, bossReward, bossLevel, bossSpeed, trialReward, iceReward, cupEndReward, rankUp, claimGift, treat, claimMission, missionsBonus, lapBonus, grantCar, earnCars, keepOpens, seasonUnlock } from "../src/rules.js";
const LAPS_PER_DAY = +(process.argv[4] || 2), PERFECT = 0.6;   // Math/Word Laps a day, and how often one is perfect
const BANK = process.argv[5] !== "nobank";   // npm run career -- 12 1000 2 nobank: leave the bank out
// 🍂 seasonal tracks open on their calendar dates (the career starts on 1 January); "season" opens them on day 1,
// "noseason" never: npm run career -- 12 1000 2 bank season
const SEASON = process.argv[6] || "calendar";
import {
  OPEN_RANK, CARS, TRACKS, CUPS, DIFFS, UPGRADES, UPGRADE_MAX, GOALS, FRONTS, RESEARCH, DEVICE, shown, rankCap,
  upgradeCost, trackOpen, worldOpen, BOSSES, rankNeeds, diffOf, researchCost, researchTime, researchChips, researchRank, benchesFor, rankTitle, rankUnlock, PACE,
} from "../src/data.js";

const RACES_PER_DAY = +(process.argv[2] || 12), MAX_DAYS = +(process.argv[3] || 1200);   // v1.43: 1200, it was 1000 with the cap at Rank 45
// 🧸 v1.28.1 CAREER_NO3D=1 plays the career on a device that cannot show 3D: the 3D worlds and all they give are
// hidden (DEVICE in src/data.js) and the cap is the first 3D world's rank. `npm run check` runs it too, so a gauge
// that waits on a hidden world fails the check.
if (process.env.CAREER_NO3D === "1") DEVICE.no3d = true;
const RANK_CAP = rankCap(), LIVE_CARS = CARS.filter(shown), LIVE_TRACKS = TRACKS.filter(shown);
// v1.71 CAREER_SNAP=v512:<file> writes it at the end of visit 512, and CAREER_START=<file> plays on from there (scripts/first-week.mjs reads the visits after it without the 500 before them)
const START = process.env.CAREER_START ? JSON.parse(readFileSync(process.env.CAREER_START, "utf8")) : null;
const SNAP = process.env.CAREER_SNAP ? { day: +(/^v(\d+)/.exec(process.env.CAREER_SNAP)?.[1] || 0), rank: +process.env.CAREER_SNAP.split(":")[0] || 99, file: process.env.CAREER_SNAP.split(":").slice(1).join(":") } : null;
const NO_UPS = () => ({ engine: 0, turbo: 0, tires: 0, magnet: 0 });

/* 🤖 Strategy bots (v1.20). CAREER_BOT picks how the bot spends and which car it drives; CAREER_SEED seeds every
   random number (races, chests, picks), so a run can be played again exactly. `npm run bots` runs each strategy over
   several seeds and compares them (scripts/bots.mjs). "kid" (the default) is the bot the release gate has always used.
   - speed: Engine and Turbo first, speed research first, and it drives the fastest car it owns on each track.
   - grip:  Tires first, and it drives its best Grippy car unless another car is more than 5% faster there.
   - coins: Magnet first, coin research first (Coin Boost, Lucky Gifts, Magnet Field, Pit Crew).
   - auto:  the Robot Brain and Auto Steer before anything else in the Lab; from Auto Steer level 20 it lets the car
            steer itself and only taps Turbo and power-ups (the idle player). */
const BOT = process.env.CAREER_BOT || "kid";
const BOTS = {
  kid:   { ups: {}, lab: [] },
  speed: { ups: { engine: 1, turbo: 1.2, tires: 1.6, magnet: 3 }, lab: ["headStart", "turboTanks", "pitCrew"], drive: "fast" },
  grip:  { ups: { tires: 1, engine: 1.3, turbo: 1.5, magnet: 3 }, lab: ["bumper", "pitCrew", "headStart"], drive: "grippy" },
  coins: { ups: { magnet: 1, engine: 1.4, turbo: 1.6, tires: 1.6 }, lab: ["coinBoost", "luckyChests", "magnetField", "pitCrew"], drive: "fast" },
  auto:  { ups: { engine: 1, tires: 1.1, turbo: 1.3, magnet: 3 }, lab: ["rbEyes", "rbEars", "rbMap", "rbReflex", "rbSocket", "autoSteer"], drive: "fast", hands: 20 },
};
const STRAT = BOTS[BOT];
if (!STRAT) { console.error(`Unknown CAREER_BOT "${BOT}". Pick one of: ${Object.keys(BOTS).join(", ")}`); process.exit(2); }
if (process.env.CAREER_SEED) Math.random = rng(+process.env.CAREER_SEED * 7919 + 1);
// what the bot bought and what did the work, for the variety report
const used = {}, boughtUps = { engine: 0, turbo: 0, tires: 0, magnet: 0 }, labSpent = {};

// a save-shaped state, so the game's own FRONTS/GOALS functions work on it
const S = {
  coins: 0, owned: ["zippy"], car: "zippy", ups: { zippy: NO_UPS() }, best: {}, bestD: {}, research: {}, lab: { benches: [] },
  cups: {}, chips: 0, chipLog: {}, claimed: [], stats: { roadCoins: 0, stunts: 0, turbos: 0, bams: 0, powers: 0, rings: 0, pearls: 0, drifts: 0, loops: 0, bounces: 0, swings: 0 }, trials: {}, trialMedals: {},
  bosses: {}, bossCrazy: {}, knock: { lvl: 0, best: 0, wins: 0, races: 0, crazy: {} }, chase: { lvl: 0, best: 0, wins: 0, races: 0, crazy: {} }, wins: 0, races: 0, rank: 1, giftStreak: 0, diff: "normal", paints: ["stock"], stickers: ["none"], mastery: {},
  school: { earned: 0, log: [], capT: 6, boosts: [], math: { laps: 0 }, word: { laps: 0 } }, parent: {},
  museum: [], days: {}, history: [], dirt: {}, sparkle: "", gifts: { n: 0, quiet: 0 }, horns: ["classic"], horn: "classic", hats: [], hat: "", dareLost: 0, crazy: { n: 0, met: [] }, ice: { best: {}, served: 0, runs: 0 }, fish: { best: {}, served: 0, runs: 0 }, chick: { best: {}, served: 0, runs: 0 }, bear: { best: {}, served: 0, runs: 0 }, daily: {}, lastGift: "", pets: [], pet: "", bank: { bal: 0, low: 0, t: 0, paid: 0, news: 0 },
};
// ⏱️ v1.52 CAREER_HOUR=60 plays the first minutes of a new save in one sitting and prints them by the minute (scripts/first-hour.mjs). A minute here is
// a real one: the race's own seconds at the game's pace, and 35 seconds of cards and menus after each race
// v1.56 CAREER_VISITS=7 plays that many days of CAREER_HOUR minutes each, and writes each visit's own numbers (scripts/first-week.mjs)
const HOUR = +process.env.CAREER_HOUR || 0, VISITS = +process.env.CAREER_VISITS || 0, hourRaces = [], hourNew = [], hourBuys = [], visits = [];
let hourSecs = 0, visitFrom = 0;
const bought = (kind, id, cost) => { if (HOUR) hourBuys.push([day, kind, id, cost]); };
const seenNew = (k, at = hourSecs) => { if (HOUR) hourNew.push([k, at / 60, day]); };
const surprises = [], dares = [];   // 🎩 v1.60 dares: [day, rank, track, won], one for each race a rival brought a hat to
let dareNow = null, crazyNow = null; const crazies = [];   // 🤪 v1.61 crazies: [day, rank, track, twist, first time here, place], one for each crazy race
const today = () => dayKey(new Date(2027, 0, 1 + day)), yesterday = () => dayKey(new Date(2027, 0, day));
let day = 0, clock = 0, raceNo = 0, lastRankDay = 0;
const gates = [], bestDay = {}, closest = {}, placeDays = {};
const gate = (key, text) => { if (gates.some(g => g.key === key)) return; gates.push({ key, text, day, race: raceNo }); if (/^(open|car|pet|paint):|^boss:[a-z]+$/.test(key)) seenNew(key); };
const lv = id => S.research[id] || 0;

function rankUps() {
  while (S.rank < RANK_CAP && FRONTS.every(f => f.have(S) >= rankNeeds(S.rank, S)[f.id])) {
    rankUp(S, today(), rankTitle(S.rank + 1));
    gate("rank" + S.rank, `Rank ${S.rank}`); lastRankDay = day;
    if (rankUnlock(S.rank)) seenNew("rank:" + rankUnlock(S.rank).text);
  }
}
function claimGoals() {
  for (const c of earnCars(S, today())) gate("car:" + c.id, `Earned the ${c.name} (${c.earn.goal} ${c.earn.stat})`);   // 🌟 v1.19
  for (const g of GOALS) if (shown(g) && !S.claimed.includes(g.id) && g.have(S) >= g.goal) { S.claimed.push(g.id); S.coins += g.reward; } }

// 📖 v1.38 the sticker book: what each race showed (the race code's own `seen`), and the day each sticker was found
const stickerDay = [];
function stickers(r) { for (const id of addStickers(S, r.seen, shown)) { stickerDay.push([id, day]); seenNew("sticker:" + sticker(id).name); } }
function reward(track, r, diff, opts = {}) {
  raceNo++; clock += 75 + 35; stickers(r);
  if (r.place === 1 && !opts.boss) gate("gold:" + track.id + ":" + diff, `First ${diffOf(diff).icon} win on ${track.name}`);
  raceReward(S, track, r, { diff, day: today(), now: clock * 1000, ...opts });   // clock: race seconds, so the 30-minute Good Student bonus covers the first races of the day
  const chests = chestValues(S, track, diff); S.coins += chests[Math.floor(Math.random() * 3)];   // he picks one of three
  for (const t of TRACKS) if (trackOpen(S, t)) gate("open:" + t.id, `Opened ${t.name}`);
  // 🎩 v1.60 a rival came with a hat, and the bot was ahead of it or not
  if (dareNow && r.standings) { const won = dareResult(S, dareNow, r.standings); dares.push([day, S.rank, track.id, won]); if (won) { seenNew("hat:" + dareNow.hat); if (daresWon(S) === DARES.length) gate("hats", `Won all ${DARES.length} hats of the rivals`); } } dareNow = null;
  // 🤪 v1.61 a crazy race counts as something new when this twist was never on this road before
  if (crazyNow) { const first = crazyDone(S, track, crazyNow); crazies.push([day, S.rank, track.id, crazyNow, first, r.place, r.coins]); if (first) seenNew("crazy:" + crazyNow + " " + track.id); } crazyNow = null;
  // 🎁 v1.53 the surprise in the gift. Its paints and stickers count in the first hour's reading, not in the waits of days below
  const gift = surpriseAfter(S); if (gift && takeSurprise(S, gift)) { surprises.push([gift.id, raceNo, S.rank, day]); seenNew("gift:" + gift.name); }
}

const carOf = () => CARS.find(c => c.id === S.car);
const mine = () => CARS.filter(c => S.owned.includes(c.id));
const upsOf = id => S.ups[id] || NO_UPS();
/* the car a strategy bot drives on this track: the fastest it owns (the game's own Best rule), or for "grip" its
   best Grippy car unless another is more than 5% faster there. The kid bot keeps the car spend() picked. */
function driveOn(track) {
  if (!STRAT.drive) return S.car;
  const fast = bestCar(track, mine(), upsOf, S.research, S.car);
  if (STRAT.drive === "grippy") {
    const g = bestCar(track, mine().filter(c => c.trait === "grippy"), upsOf, S.research);
    if (g && paceOn(g, upsOf(g.id), track, S.research) * 1.05 >= paceOn(fast, upsOf(fast.id), track, S.research)) return g.id;
  }
  return fast.id;
}
const driver = () => HOUR ? "new" : STRAT.hands && lv("autoSteer") >= STRAT.hands ? "none" : "kid";
function drive(track, run) {
  surpriseBefore(S);
  const keep = S.car; S.car = driveOn(track);
  used[S.car] = (used[S.car] || 0) + 1;
  try { const r = run(carOf()); hourSecs += r.time / PACE + 35; hourRaces.push([hourSecs / 60, track.id, r.place, day, lastPick?.track === track ? lastPick.diff : ""]); return r; } finally { S.car = keep; }
}
// weather like the game: about a quarter of Earth races (from Rank 2) have rain or snow
const weatherFor = t => t.world === "earth" && S.rank >= 2 && Math.random() < 0.25 ? (t.theme === "snow" ? "snow" : ["sunny", "beach", "farm", "river", "autumn", "candy", "pirate", "fair"].includes(t.theme) ? "rain" : null) : null;
// 🎯 the rival of the week (v1.13) is in every race and cup race, on the career's own calendar
const date = () => new Date(2027, 0, 1 + day, 12);
let weekBonus = 0, weekBeats = 0, rematchWins = 0, twistWins = 0;
// the world the bot is racing in today: the world of its hardest open track (v1.44: it read the last one in the list, which is
// Glacier's, so no boss of a later world ever got a rematch)
const carWorld = () => TRACKS.reduce((a, t) => trackOpen(S, t) && t.diff > (a?.diff ?? -1) ? t : a, null)?.world;
const CRAZY_ON = process.env.CAREER_CRAZY !== "0";   // CAREER_CRAZY=0 plays without the crazy races
const race = (track, diff, cup = false) => {
  const week = weekRivalRace(S, "race", date());
  const r = drive(track, car => { const rare = rareFor(track, S), treasure = treasureFor(track, S, rare); crazyNow = CRAZY_ON && !cup ? crazyFor(track, S, diff, { rare, treasure }) : null; dareNow = crazyNow ? null : dareFor(track, S, { rare, treasure, week }); return runRace(track, car, S.ups[car.id], diff, driver(), S.research, lv("autoSteer"), null, false, weatherFor(track), week, rare, { treasure, dare: dareNow, crazy: crazyNow }); });
  if (week && r.standings) { const w = weekRivalResult(S, track, r.standings, diff, date()); weekBonus += w.bonus; weekBeats += w.up; }
  return r;
};

const bossLog = [];   // v1.73 the garage that won each boss's fourth crown (CAREER_BOSS=<file>): the one that meets his crazy races (scripts/boss-garages.mjs)
function playBoss(b) {
  const t = TRACKS.find(x => x.id === b.track);
  const r = drive(t, car => runRace(t, car, S.ups[car.id], "normal", "kid", S.research, 0, { ...b, def: CARS.find(c => c.id === b.car), speed: bossSpeed(b, bossLevel(S, b)) }, false, null, null, null, { crazy: bossTwist(S, b) }));
  reward(t, r, "normal", { boss: true });
  if (r.place === 1) { const w = bossReward(S, b, today()); gate("boss:" + b.id + (w.round > 1 ? ":" + w.round : ""), w.round > 1 ? `Won Round ${w.round} against ${b.name}` : `Beat ${b.name}`); if (w.round > 1 && w.round <= 4) rematchWins++; if (w.fresh) { twistWins++; seenNew("bosscrazy:" + b.id + " " + w.twist); } if (w.round === 4) bossLog.push({ boss: b.id, day, rank: S.rank, car: S.car, ups: { ...S.ups[S.car] }, lab: { ...S.research } }); }
}

/* 🚚 v1.49 the Coin Truck, about one race in ten from its rank on. It has no Auto Steer, so every bot steers it by hand. chaseLog: [rank, level, bumps] */
const CHASE_SHARE = +(process.env.CAREER_CHASE ?? 0.1), chaseLog = [];
let chaseCoins = 0, chaseSecs = 0, race14Coins = 0, race14Secs = 0;
function playChase() {
  const t = chaseTrack(S, carWorld()); let twist = null; if (!t) return false;
  const lvl = chaseLevel(S), r = drive(t, car => runRace(t, car, S.ups[car.id], "normal", "kid", S.research, 0, null, false, null, null, rareFor(t, S), { chase: { diff: modeDiff(S, "chase", t.world) }, crazy: twist = modeTwist(S, "chase", t.world) }));
  raceNo++; clock += 75 + 35; stickers(r); chaseLog.push([S.rank, lvl, r.bumps, twist]);
  const before = S.coins, w = chaseReward(S, t, r, { day: today(), now: clock * 1000 }); chaseCoins += S.coins - before - w.student; chaseSecs += r.time + 35;
  if (w.fresh) seenNew(`crazychase:${t.world} ${twist}`);
  if (w.won) gate("chase", "First caught the Coin Truck");
  if (w.paint) gate("paint:chocolate", `Won the ${w.paint.name} paint from the Coin Truck`);
  return true;
}

/* 💥 v1.48 Last Car Out, about one race in ten once it is open, in the bot's own world. knockLog: [rank, level, place] */
const KNOCK_SHARE = +(process.env.CAREER_KNOCK ?? 0.1), knockLog = [];
let knockCoins = 0, knockSecs = 0, raceCoins = 0, raceSecs = 0;   // coins and seconds, beside the normal races from the same ranks
function playKnock() {
  const t = knockTrack(S, carWorld()); let twist = null; if (!t) return false;
  const lvl = knockLevel(S), r = drive(t, car => runRace(t, car, S.ups[car.id], "normal", driver(), S.research, lv("autoSteer"), null, false, null, null, rareFor(t, S), { knock: { diff: modeDiff(S, "knock", t.world) }, crazy: twist = modeTwist(S, "knock", t.world) }));
  raceNo++; clock += 75 + 35; stickers(r); knockLog.push([S.rank, lvl, r.place, twist]);
  const before = S.coins, w = knockReward(S, t, r, { day: today(), now: clock * 1000 }); knockCoins += S.coins - before - w.student; knockSecs += r.time + 35;
  if (w.fresh) seenNew(`crazyknock:${t.world} ${twist}`);
  if (w.won) gate("out1", "First win in Last Car Out");
  if (w.paint) gate("paint:blaze", `Won the ${w.paint.name} paint in Last Car Out`);
  return true;
}
/* one Time Trial a day: the newest open track still missing gold */
function playTrial() {
  const t = [...TRACKS].reverse().find(x => trackOpen(S, x) && (S.trialMedals[x.id] || 0) < 3); if (!t) return false;
  const r = drive(t, car => runRace(t, car, S.ups[car.id], "normal", "kid", S.research, 0, null, true));
  raceNo++; clock += 75 + 35; stickers(r);
  const { medal } = trialReward(S, t, r, trackLen(t)); surpriseTrial(S);
  if (medal === 3) gate("trialgold:" + t.id, `Gold Time Trial on ${t.name}`);
  return true;
}
/* 🍦 v1.77 one ice cream run a day once the shop is open: the road with the smallest medal. In the readings by the minute only with CAREER_ICE=1 (v1.79), since their lines were set without: a run is minutes with nothing new but the shop's hats */
const JOB_DAILY = 40, jobDays = [];
function playIce() {
  // 🐠 v1.79 the same with the baby fish run once Deep Blue is open, and 🐧 v1.82 the baby penguin run on Glacier Rink: the newest world's roads come first until each has silver, then each job has its day of the week
  const medalOn = t => iceMedal(S[jobOf(t).key].best[t.id] || 0), left = road => TRACKS.filter(t => road(t) && trackOpen(S, t) && medalOn(t) < 3).sort((a, b) => medalOn(a) - medalOn(b)), DAY = { bear: 6, chick: 5, fish: 3, ice: 0 };
  const daily = t => medalOn(t) < 2 && S[jobOf(t).key].runs < JOB_DAILY;   // v1.82 and at most 40 of them: silver on every road is hard with the tower on the roof, and a run a day for two years put Rank 50 35 days later (v1.77's habit again)
  const roads = (DEVICE.no3d ? [chickRoad, fishRoad] : [bearRoad, chickRoad, fishRoad]).map(left).find(q => q.length && process.env.CAREER_NOJOB !== jobOf(q[0]).key && (daily(q[0]) || day % 7 === DAY[jobOf(q[0]).key])) || left(iceRoad); if (!roads.length) return false;
  const job = jobOf(roads[0]).key, SAY = { ice: ["ice cream run", "Ice Cream shop", "Earth"], fish: ["baby fish run", "baby fish run", "Deep Blue"], chick: ["baby penguin run", "baby penguin run", "Glacier Rink"], bear: ["teddy run", "teddy run", "Toy Track World"] }[job];
  if (!daily(roads[0]) && day % 7 !== DAY[job]) return false;   // once every road has silver, the gold ones come once a week: a run a day until the last gold (day 745) was one race in twelve less for two years, and Rank 50 came 43 days later
  const { res } = iceRun(roads[0], { car: S.car, ups: upsOf(S.car), lab: S.research }, "kid", luckOf(day * 31 + 7)); if (!res) return false;
  if (HOUR) { hourSecs += res.time / PACE + 35; hourRaces.push([hourSecs / 60, roads[0].id, 0, day, "ice"]); }
  raceNo++; clock += 75 + 35; stickers(res); const w = iceReward(S, roads[0], res);
  jobDays.push([day, job]); if (w.fresh) gate(job + w.medal, "First " + ["", "bronze", "silver", "gold"][w.medal] + " " + SAY[0]);
  if (w.hat) { gate("hat:" + w.hat.id, `${w.hat.name} hat from the ${SAY[1]} (${S[job].runs} runs)`); seenNew("hat:" + w.hat.id); }
  if (roads.length === 1 && w.medal === 3) gate(job + "all", `Gold ${SAY[0]} on every open ${SAY[2]} road`);
  return true;
}
function playCup(cup, diff) {
  const run = { pts: [0, 0, 0, 0, 0, 0] };
  for (const id of cup.tracks) { const t = TRACKS.find(x => x.id === id); reward(t, race(t, diff, true), diff, { cup: run }); }
  const res = cupEndReward(S, cup, diff, run.pts, today());
  if (res.car) gate("car:" + cup.car, `Won the ${CARS.find(c => c.id === cup.car).name}`);
  if (res.place === 1) gate("cup:" + cup.id + ":" + diff, `Won the ${cup.name} on ${diffOf(diff).name}`);
}

/* What a kid would race next: the hardest open track without a win yet; after 3 losses in a row there, farm the best-paying win. */
// v1.43: the newest world does not count while it is locked. Counting it, the bot raced no Hard before Rank 45 any more, and
// reached that rank 46 days later than in v1.42.1 with nothing before it changed
const LAST_WORLD = "jungle", LAST_FROM = 45;
let fails = {}, lastPick = null;
// 🐢 v1.54 the newcomer taps the result card's green button when it offers an easier race (src/ways.js). CAREER_WAYS=0 plays without it
const WAYS_ON = process.env.CAREER_WAYS !== "0";
// 🎯 v1.56 half the newcomer's races are on the track with the gold frame, as Main Street's sign says, and it upgrades the car it drives before the others.
// Without the first it raced Candy Land 190 times in seven visits for 12 wins, and without the second it sat on 3000 coins (CAREER_GOAL, CAREER_MAIN)
const GOAL_SHARE = +(process.env.CAREER_GOAL ?? 0.5), OWN_FIRST = process.env.CAREER_MAIN !== "0";
const FAV = process.env.CAREER_FAV ? process.env.CAREER_FAV.split(":") : null;   // v1.67 CAREER_FAV=farm:0.9 races that road 9 times in 10 once it is won (a child with one favorite road)
function pickRace() {
  if (FAV && S.bestD[FAV[0] + ":normal"] === 1 && Math.random() < +FAV[1]) return { track: TRACKS.find(t => t.id === FAV[0]), diff: "normal" };
  const way = HOUR && WAYS_ON && lastPick?.track && easierRace(S, lastPick.track, lastPick.diff); if (way) return way;
  const goal = HOUR && GOAL_SHARE && Math.random() < GOAL_SHARE && goalTrack({ ...S, world: "earth" }); if (goal) return { track: goal.track, diff: "normal" };
  // v1.29: only the tracks the player can see (a world still coming soon has tracks no one can win yet)
  const main = S.rank >= 3 && LIVE_TRACKS.every(t => S.bestD[t.id + ":normal"] === 1 || (t.season && !trackOpen(S, t)) || (t.world === LAST_WORLD && !worldOpen(S, t.world))) ? "hard" : "normal";
  const diffs = ["easy", "normal"].concat(S.rank >= 3 ? ["hard"] : []);
  const diff = Math.random() < 0.6 ? main : diffs[Math.floor(Math.random() * diffs.length)];
  const cup = S.rank >= OPEN_RANK.cups && CUPS.find(c => S.rank >= (c.rank || OPEN_RANK.cups) && c.tracks.every(id => trackOpen(S, TRACKS.find(t => t.id === id))) && S.cups[c.id + ":" + diff] !== 1 && (fails["cup:" + c.id] || 0) < 2);
  if (cup && Math.random() < 0.35) return { cup, diff };
  const open = TRACKS.filter(t => trackOpen(S, t));
  const target = [...open].reverse().find(t => S.bestD[t.id + ":" + diff] !== 1);
  if (target && (fails[target.id] || 0) < 3) return { track: target, diff };
  if (target) fails[target.id] = (fails[target.id] || 0) - 1;   // try it again later
  const won = open.filter(t => S.bestD[t.id + ":" + diff] === 1);
  if (won.length && Math.random() < 0.5) return { track: won[Math.floor(Math.random() * won.length)], diff };
  // v1.66.1 a newcomer who has won everything open races any of it, not the last track every second time: that habit alone gave Space Road all of its 29 crazy races by visit 48 and left
  // whole visits after it with nothing new, where any won track gives none to visit 75 (scripts/first-week.mjs 12 75, CAREER_FARM=1 plays the old way)
  if (HOUR && !target && won.length && process.env.CAREER_FARM !== "1") return { track: won[Math.floor(Math.random() * won.length)], diff };
  return { track: won.length ? won[won.length - 1] : open[0], diff };
}

function benches() { const n = benchesFor(S.rank); while (S.lab.benches.length < n) S.lab.benches.push({ p: null, end: 0 }); return S.lab.benches.slice(0, n); }
function collectLab() {
  for (const b of benches()) if (b.p && b.end <= clock) {
    S.research[b.p] = lv(b.p) + 1;
    if (b.p === "autoSteer" && [1, 2, 5, 10, 15, 20, 22, 25, 50, 100].includes(lv(b.p))) gate("as" + lv(b.p), `Auto Steer level ${lv(b.p)}`);
    if (b.p === "rbSocket") gate("socket", "Robot Brain finished");
    b.p = null;
  }
}
const LAB_ORDER = ["mudTires", "mudFlaps", "vineCatcher", "logRollers", "vineSprings", "jungleEngine", "skyBalloon", "windShield", "rainbowShine", "cloudSprings", "skyEngine", "shrinkRay", "loopGrip", "boosterTune", "wallBumpers", "windUp", "iceStuds", "snowChains", "driftMaster", "snowplow", "warmEngine", "snorkel", "propellers", "fins", "pearlDiver", "moonTires", "thrusters", "ringMagnet", "autoSteer", "rbSocket", "rbReflex", "rbMap", "rbEars", "rbEyes", "coinBoost", "headStart", "turboTanks", "pitCrew", "luckyChests", "magnetField", "bumper", "bigRamps", "superPaint"];
// a strategy's own projects come first; world kits stay at the front so no strategy walls a world off
const KITS = ["mudTires", "skyBalloon", "shrinkRay", "iceStuds", "snorkel", "moonTires"];
const labOrder = [...LAB_ORDER.filter(id => KITS.includes(id)), ...STRAT.lab, ...LAB_ORDER.filter(id => !KITS.includes(id) && !STRAT.lab.includes(id))];
function spend() {
  // 🐾 v1.40 a pet as soon as the coins cover it (a child wants the pet first)
  for (let p; petsOpen(S) && (p = PETS.find(q => !S.pets.includes(q.id) && petHere(S, q))) && S.coins >= petPrice(S);) { bought("pet", p.id, petPrice(S)); S.coins -= petPrice(S); adoptPet(S, p.id); stickers({ seen: [petSticker(p.id)] }); gate("pet:" + S.pets.length, `Bought pet ${S.pets.length}`); }
  // lab first when it's cheap compared with savings, then the next car, then the cheapest upgrade
  for (const b of benches()) {
    if (b.p) continue;
    for (const id of labOrder) {
      const r = RESEARCH.find(x => x.id === id), l = lv(id);
      if (!shown(r) || l >= r.max || S.rank < researchRank(r, l) || (r.needs || []).some(n => lv(n) < 1) || benches().some(x => x.p === id)) continue;
      const cost = researchCost(r, l), chips = researchChips(r, l);
      if (S.coins >= cost && S.chips >= chips && (id === "autoSteer" || id.startsWith("rb") || STRAT.lab.includes(id) || KITS.includes(id) /* v1.52: a child buys the key to a new world the day it can */ || cost <= S.coins * +(process.env.CAREER_LAB_SHARE || 0.5))) {
        bought("lab", id, cost); S.coins -= cost; S.chips -= chips; b.p = id; b.end = clock + researchTime(r, l); labSpent[id] = (labSpent[id] || 0) + cost; break;
      }
    }
  }
  for (let more = true; more;) {
    more = false;
    const next = CARS.find(c => c.price != null && (!c.world || worldOpen(S, c.world)) && !S.owned.includes(c.id));
    if (next && S.coins >= next.price) { S.coins -= next.price; S.owned.push(next.id); S.car = next.id; S.ups[next.id] = NO_UPS(); bought("car", next.id, next.price); gate("car:" + next.id, `Bought ${next.name}`); more = true; continue; }
    // drive the fastest car owned (its speed plus its engine upgrades)
    const pace = id => { const c = CARS.find(x => x.id === id); return c.speed + UPS.top * (S.ups[id]?.engine || 0); };
    S.car = [...S.owned].sort((a, b) => pace(b) - pace(a))[0];
    // strategy bots: the main car (the one that gets upgrades first) is the car they drive on their newest track
    if (STRAT.drive) { const t = [...TRACKS].reverse().find(x => trackOpen(S, x)); if (t) S.car = driveOn(t); }
    const opts = [];
    for (const id of S.owned) for (const u of UPGRADES) if (S.ups[id][u.id] < UPGRADE_MAX) opts.push({ id, u: u.id, real: upgradeCost(id, S.ups[id][u.id], lv("pitCrew")), cost: upgradeCost(id, S.ups[id][u.id], lv("pitCrew")) * (id === S.car ? 1 : 1.6) * (STRAT.ups[u.id] || 1) });
    opts.sort((a, b) => a.cost - b.cost);
    const o = (HOUR && OWN_FIRST && opts.find(q => q.id === S.car)) || opts[0];
    if (o && S.coins >= o.real * (o.id === S.car ? 1 : 1.6) && (!next || S.coins - o.real * (o.id === S.car ? 1 : 1.6) >= next.price * 0.3 || o.id === S.car)) { S.coins -= o.real; S.ups[o.id][o.u]++; boughtUps[o.u]++; bought("up", o.id + " " + o.u, o.real); more = true; }
  }
}

if (START) {   // what the save has already is no news
  const { day: from, ...had } = START; Object.assign(S, structuredClone(had)); day = from;
  const old = [...TRACKS.filter(t => trackOpen(S, t)).map(t => "open:" + t.id), ...S.owned.map(id => "car:" + id), ...S.pets.map((_, i) => "pet:" + (i + 1)), ...S.paints.map(id => "paint:" + id), ...Object.keys(S.bosses).filter(id => S.bosses[id]).map(id => "boss:" + id)];
  for (const key of old) gates.push({ key, text: "", day, race: 0 });
}
for (day = (START?.day || 0) + 1; day <= MAX_DAYS; day++) {
  clock = day * 86400; visitFrom = hourSecs;
  if (SEASON !== "noseason") for (const t of seasonUnlock(S, SEASON === "season" ? new Date(2027, 9, 1) : new Date(2027, 0, 1 + day))) gate("open:" + t.id, `Opened ${t.name} (seasonal)`);
  keepOpens(S);
  // the bank pays overnight; he takes it all out to go shopping (put back in at the end of the day)
  if (BANK) { bankSettle(S.bank, S.rank, day * BANK_DAY); S.coins += bankWithdraw(S.bank, S.bank.bal); }
  // Main Street treats (the kid taps them every day once open)
  if (S.rank >= 12) treat(S, "icecream", today());
  if (S.rank >= 20) treat(S, "park", today(), day);
  if (S.rank >= 15 && treat(S, "fire", today())) gate("car:firetruck", "Got Fire Dash from the Fire Station");
  if (day % 7 === 0) for (const k of Object.keys(fails)) if (k.startsWith("cup:")) fails[k] = 0;   // try cups again each week
  collectLab();
  claimGift(S, today(), yesterday());
  if (S.rank >= 7) {   // assume he finishes the 3 daily missions
    const M = { day: today(), bonus: false, list: [0, 1, 2].map(() => ({ reward: REWARDS.mission(S.rank), goal: 1, have: 1, claimed: false })) };
    for (const m of M.list) claimMission(S, m);
    missionsBonus(S, M);
  }
  // Math and Word Laps before racing: each adds a Good Student coin bonus for 30 minutes (and 20 laps earn the car)
  for (let k = 0; k < LAPS_PER_DAY; k++) { const kind = k % 2 ? "word" : "math"; S.school[kind].laps++; lapBonus(S, kind, Math.random() < PERFECT, 5, today(), clock * 1000); }
  if (lapsDone(S) >= GOOD_STUDENT.patrolLaps && grantCar(S, "patrol")) gate("car:patrol", "Earned the School Resource Officer car");
  let trialToday = false;
  for (let n = 0; n < RACES_PER_DAY && !(HOUR && hourSecs - visitFrom > HOUR * 60); n++) {
    if (!trialToday && n === 3 && !(HOUR && S.rank < OPEN_RANK.trial)) { trialToday = true; if (playTrial()) { collectLab(); claimGoals(); rankUps(); spend(); continue; } }
    if ((!HOUR || process.env.CAREER_ICE === "1") && n === 5 && S.rank >= 12 && playIce()) { claimGoals(); rankUps(); spend(); continue; }
    const boss = BOSSES.find(b => !S.bosses[b.id] && S.rank >= b.rank && trackOpen(S, TRACKS.find(t => t.id === b.track)));
    if (boss && Math.random() < 0.15) { playBoss(boss); collectLab(); claimGoals(); rankUps(); spend(); continue; }
    // 👑 v1.15: now and then a rematch against a beaten boss (Rounds 2 to 4, then v1.73 his crazy races), on that boss's world
    const again = !boss && BOSSES.find(b => S.bosses[b.id] >= 1 && twistsBeaten(S, b) < twistsOf(b).length && b.world === carWorld());
    if (again && Math.random() < 0.04) { playBoss(again); collectLab(); claimGoals(); rankUps(); spend(); continue; }
    if (S.rank >= OPEN_RANK.knock && Math.random() < KNOCK_SHARE && playKnock()) { collectLab(); claimGoals(); rankUps(); spend(); continue; }
    if (S.rank >= OPEN_RANK.chase && Math.random() < CHASE_SHARE && playChase()) { collectLab(); claimGoals(); rankUps(); spend(); continue; }
    const pick = lastPick = pickRace();
    if (pick.cup) {
      const before = S.cups[pick.cup.id + ":" + pick.diff];
      playCup(pick.cup, pick.diff); n += 2;
      if (S.cups[pick.cup.id + ":" + pick.diff] !== 1) fails["cup:" + pick.cup.id] = (fails["cup:" + pick.cup.id] || 0) + 1;
      else fails["cup:" + pick.cup.id] = 0;
      void before;
    } else {
      const r = race(pick.track, pick.diff), before = S.coins;
      reward(pick.track, r, pick.diff);
      if (S.rank >= OPEN_RANK.knock) { raceCoins += S.coins - before; raceSecs += r.time + 35; }
      if (S.rank >= OPEN_RANK.chase) { race14Coins += S.coins - before; race14Secs += r.time + 35; }
      if (r.place === 1) fails[pick.track.id] = 0; else fails[pick.track.id] = (fails[pick.track.id] || 0) + 1;
    }
    collectLab(); claimGoals(); rankUps(); spend();
  }
  if (VISITS) {   // what the player had and was close to when the visit ended
    const next = CARS.find(c => c.price != null && (!c.world || worldOpen(S, c.world)) && !S.owned.includes(c.id)), need = rankNeeds(S.rank, S);
    visits.push({ from: visitFrom / 60, to: hourSecs / 60, rank: S.rank, coins: S.coins, bars: FRONTS.map(f => [f.id, f.have(S), need[f.id]]), unlock: rankUnlock(S.rank + 1)?.text || "", car: next ? [next.id, next.price] : null,
      left: TRACKS.filter(t => trackOpen(S, t) && S.bestD[t.id + ":normal"] !== 1 && S.bestD[t.id + ":hard"] !== 1).map(t => t.id), open: TRACKS.filter(t => trackOpen(S, t)).length, lab: S.lab.benches.map(b => b.p).filter(Boolean) });
    if (day >= VISITS) break;
  }
  // whatever wasn't spent goes in the bank, up to its limit
  if (BANK) { const n = Math.min(S.coins, Math.max(0, bankMax(S.rank) - S.bank.bal)); bankDeposit(S.bank, n, day * BANK_DAY); S.coins -= n; }
  if (S.rank >= RANK_CAP && !gates.some(g => g.key === "cap")) gate("cap", `Reached the rank cap (${RANK_CAP})`);
  // 🏆 v1.21 "Every car has a place": the first day each car is the Best pick (src/best.js) of the bot's own garage on
  // an open track
  const held = new Set();
  for (const t of TRACKS) if (trackOpen(S, t)) { const b = bestCar(t, mine(), upsOf, S.research); held.add(b.id); if (!(b.id in bestDay)) bestDay[b.id] = day; }
  for (const id of held) placeDays[id] = (placeDays[id] || 0) + 1;   // v1.42: how long each car holds a track (scripts/probes/places.mjs)
  // how close a car that is not the best pick yet comes: the smallest gap to the best car on any open track (the
  // "never" line prints it, so a fix can aim at the car's real shortfall)
  for (const c of mine()) if (!(c.id in bestDay)) for (const t of TRACKS) if (trackOpen(S, t)) {
    const b = bestCar(t, mine(), upsOf, S.research), gap = paceOn(b, upsOf(b.id), t, S.research) / paceOn(c, upsOf(c.id), t, S.research) - 1;
    if (!closest[c.id] || gap < closest[c.id].gap) closest[c.id] = { gap, track: t.id, by: b.id, day };
  }
  // CAREER_SNAP=16:src/dev/mid-save.json writes the bot's save the evening it first reaches Rank 16 (the sweep's
  // pictures use it, so they show a save a real player could have, not made-up numbers)
  if (SNAP && (SNAP.day ? day >= SNAP.day : S.rank >= SNAP.rank) && !SNAP.done) { SNAP.done = true; writeFileSync(SNAP.file, JSON.stringify({ ...(SNAP.day ? { day } : {}), ...S, v: 24, name: "Racer", rivalWeek: { w: -1, lvl: 0, seen: -1 }, world: "earth", lab: { benches: [] }, savedAt: 0 }, null, SNAP.day ? 0 : 1) + "\n"); console.log(`(saved the Rank ${S.rank} save of day ${day} to ${SNAP.file})`); }
  if (day - lastRankDay > 60 && S.rank < RANK_CAP && !gates.some(g => g.key === "stuck" + S.rank)) {
    const need = rankNeeds(S.rank, S);
    gate("stuck" + S.rank, `⚠ STUCK at Rank ${S.rank} for 60 days: ` + FRONTS.map(f => `${f.name} ${f.have(S)}/${need[f.id]}`).join(", "));
  }
  if (lv("autoSteer") >= 2 * (RANK_CAP - 9) && S.rank >= RANK_CAP) { gate("done", "Everything currently reachable is done"); break; }
}

if (HOUR) {   // its own short report, and no gate of the long career
  writeFileSync(process.env.CAREER_JSON, JSON.stringify({ seed: process.env.CAREER_SEED, races: hourRaces, news: hourNew, rank: S.rank, coins: S.coins, ups: boughtUps, owned: S.owned, visits, buys: hourBuys, dares, crazies }) + "\n");
  process.exit(0);
}
if (process.env.CAREER_BOSS) writeFileSync(process.env.CAREER_BOSS, JSON.stringify({ log: bossLog, last: { car: S.car, ups: S.ups[S.car], lab: S.research, owned: S.owned, all: S.ups }, days: S.days }) + "\n");
const months = d => d < 60 ? `day ${d}` : `day ${d} (~${(d / 30).toFixed(1)} months)`;
console.log(`\nCareer: ${RACES_PER_DAY} races a day (${Math.round(RACES_PER_DAY * 75 / 60)} min), rank cap ${RANK_CAP}${DEVICE.no3d ? " (a device with no 3D)" : ""}\n`);
for (const g of gates) console.log(`  ${months(g.day).padEnd(24)} race ${String(g.race).padStart(5)}  ${g.text}`);
console.log(`\nAfter ${Math.min(day, MAX_DAYS)} days: rank ${S.rank}, Auto Steer ${lv("autoSteer")}, coins ${S.coins}, chips ${S.chips}, research levels ${Object.values(S.research).reduce((a, b) => a + b, 0)}, cars ${S.owned.length}/${CARS.length}`);
console.log(`Rival of the week: beaten ${weekBeats} times below the cap, bonus coins ${weekBonus}`);
console.log(`Crazy bosses: ${twistWins} twists beaten of ${BOSSES.reduce((n, b) => n + twistsOf(b).length, 0)}, per boss ${BOSSES.map(b => b.id + " " + twistsBeaten(S, b)).join(", ")}`);
{ const all = m => WORLDS.reduce((n, w) => n + modeTwists(w.id).length, 0), got = m => WORLDS.reduce((n, w) => n + modeBeaten(S, m, w.id), 0), won = L => { const C = L.filter(q => q[3]); return C.length ? (10 * C.filter(L === chaseLog ? q => q[2] >= CHASE.bumps : q => q[2] === 1).length / C.length).toFixed(1) : "-"; };
  console.log(`Crazy Last Car Out: ${got("knock")} of ${all()} twists won (${won(knockLog)} in 10 races). Crazy Coin Truck: ${got("chase")} of ${all()} (${won(chaseLog)} in 10)`); }
console.log(`Boss rematches: ${rematchWins} round wins, rounds won per boss ${BOSSES.map(b => b.id + " " + Math.max(0, Math.min(4, S.bosses[b.id] || 0) - 1)).join(", ")}`);
const need = rankNeeds(S.rank, S); console.log("Fronts for next rank: " + FRONTS.map(f => `${f.name} ${f.have(S)}/${need[f.id]}`).join(", "));
// 🤖 what did the work (v1.20): races per car, upgrades bought by kind, Lab coins by project
const share = Object.entries(used).sort((a, b) => b[1] - a[1]), races = share.reduce((a, [, n]) => a + n, 0);
console.log(`Bot ${BOT}${process.env.CAREER_SEED ? " seed " + process.env.CAREER_SEED : ""}. Races per car: ` + share.slice(0, 8).map(([id, n]) => `${id} ${Math.round(100 * n / races)}%`).join(", "));
console.log("Upgrades bought: " + Object.entries(boughtUps).map(([k, n]) => `${k} ${n}`).join(", ") + ". Lab coins: " + Object.entries(labSpent).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${k} ${Math.round(n / 1000)}k`).join(", "));

const at = key => gates.find(g => g.key === key)?.day;
// 🏆 v1.21 the M2 target, read by the game's own Best rule: every car is the best pick of the bot's garage on an open
// track at some point, and at the end (every car the bot owns, as upgraded as it got them) no car is the best pick
// on more than a third of the tracks
const never = LIVE_CARS.filter(c => !(c.id in bestDay)), endBest = {};
for (const t of LIVE_TRACKS) { const b = bestCar(t, mine(), upsOf, S.research); endBest[b.name] = (endBest[b.name] || 0) + 1; }
const endTop = Math.max(...Object.values(endBest)), place = [];
console.log(`Best pick at some point: ${LIVE_CARS.length - never.length} of ${LIVE_CARS.length} cars${never.length ? " (never: " + never.map(c => c.name + (closest[c.id] ? ` ${(100 * closest[c.id].gap).toFixed(1)}% short on ${closest[c.id].track} day ${closest[c.id].day} (${closest[c.id].by})` : " not owned")).join(", ") + ")" : ""}. At the end: ` + Object.entries(endBest).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(", ") + ` of ${LIVE_TRACKS.length} tracks`);
// the first half is not met yet (PLAN.md, M2 "Side cars have a place"). Its count changes from run to run (20 to 24
// of 29 over six seeds), so `npm run bots` holds a floor on its seeded kid runs, where it repeats exactly
// v1.28.1: the no-3D run gates only the gauges and the cap. Its end is the Glacier's, where Snow Cat leads (15 of 40
// tracks on its first run), and the variety at the end is the full game's gate, held by the main run and the bots
if (!DEVICE.no3d && endTop * 3 > LIVE_TRACKS.length) place.push(`at the end one car is the best pick on ${endTop} of ${LIVE_TRACKS.length} tracks (a third at most)`);
const worlds = [...new Set(LIVE_TRACKS.map(t => t.world))].filter(w => w !== "earth");
const opened = w => Math.min(...gates.filter(g => g.key.startsWith("open:") && TRACKS.find(t => "open:" + t.id === g.key)?.world === w).map(g => g.day));
// 🏆 v1.28.2 the M3 target: each world past Earth lasts the player at least WORLD_DAYS days, from the day it opens to
// the day the next one opens (the last world: to the day of the rank cap). The bot buys every upgrade it can afford
// as it goes, so this is the most upgraded player the game paces for.
const WORLD_DAYS = 7;
const lasts = worlds.map((w, i) => [w, (i + 1 < worlds.length ? opened(worlds[i + 1]) : at("cap") ?? Infinity) - opened(w)]);
for (const [w, d] of lasts) if (!(d >= WORLD_DAYS)) place.push(`${w} lasts ${d} days (at least ${WORLD_DAYS})`);
// CAREER_JSON=<file> writes the run's numbers for scripts/bots.mjs
const report = ok => { if (process.env.CAREER_JSON) writeFileSync(process.env.CAREER_JSON, JSON.stringify({ bot: BOT, seed: process.env.CAREER_SEED || null, ok, rank: S.rank, cap: at("cap") || null, worlds: Object.fromEntries(worlds.map(w => [w, opened(w)])), used, boughtUps, labSpent, everBest: LIVE_CARS.length - never.length, no3d: DEVICE.no3d, never: never.map(c => c.id), placeDays, closest, endTop, gates: gates.map(g => [g.key, g.day, g.race]), why: place, book: globalThis.BOOK_READ || null, long: globalThis.LONG_READ || null, mid: globalThis.MID_READ || null, crazies, raced: hourRaces.map(q => [q[3], q[1]]) }) + "\n"); };

// 📖 v1.38 the M6 target (PLAN.md), read here from the race code's own stickers: the first sticker on its first day;
// while Earth opens (to the day Big Bruno is raced) a new one at least every BOOK_GAP days; each world past Earth gives
// a sticker the day the bot first races there; the book full (every sticker this device shows) by the day of the rank
// cap. Measured on v1.37.0's career before the lines were set: no new track, boss or world opens between Big Bruno
// (day 25) and the Moon (day 104), so the guess of "one every 3 days in the first 60" could not be met by any sticker
// for a thing seen; the longest wait while Earth opened was 9 to 11 days on unseeded runs, and 7 to 17 (mean 10) on
// seeds 1 to 10, since Earth's tracks open in clumps (days 1, 3, 13 and 17 to 18). The line sits above that luck.
const BOOK_GAP = 21;
{
  const bk = bookCount(S, shown), days = stickerDay.map(([, d]) => d), first = days[0] ?? null, dayOf = id => stickerDay.find(([k]) => k === id)?.[1];
  const full = bk.have === bk.all ? days[days.length - 1] : null, earthEnd = dayOf("b:bruno") ?? Infinity;
  let gap = 0, from = 1;
  for (let i = 0, last = 1; i < days.length && days[i] <= earthEnd; i++) { if (days[i] - last > gap) { gap = days[i] - last; from = last; } last = days[i]; }
  const late = worlds.filter(w => !(dayOf("w:" + w) <= opened(w) + 1)).map(w => `${w} (opened day ${opened(w)}, sticker day ${dayOf("w:" + w) ?? "never"})`);
  console.log(`Sticker book: ${bk.have} of ${bk.all}, the first on day ${first ?? "never"} (day 1 at the latest), full on day ${full ?? "never"} (by the rank cap, day ${at("cap") ?? "never"}). Longest wait for a new sticker while Earth opens (to Big Bruno, day ${isFinite(earthEnd) ? earthEnd : "never"}): ${gap} days from day ${from} (${BOOK_GAP} at most). Each world's own sticker on the day it opens (a day later at most): ${late.length ? "late: " + late.join(", ") : "all " + worlds.length}.`);
  globalThis.BOOK_READ = { first, full, gap, from, have: bk.have, all: bk.all, earthEnd: isFinite(earthEnd) ? earthEnd : null };
  console.log("  Found: " + stickerDay.map(([id, d]) => `${sticker(id).icon} ${d}`).join(", "));
  // the kid bot's career is the one the target reads (the strategy bots play for their own lines in scripts/bots.mjs)
  const fail = BOT === "kid" ? place : [];
  if (first !== 1) fail.push(`the first sticker came on day ${first} (day 1)`);
  if (!isFinite(earthEnd) || gap > BOOK_GAP) fail.push(`a wait of ${gap} days for a new sticker while Earth opens, from day ${from} (${BOOK_GAP} at most)${isFinite(earthEnd) ? "" : ", and Big Bruno's sticker never came"}`);
  if (late.length) fail.push(`a world's sticker came late: ${late.join(", ")}`);
  if (full == null || (at("cap") != null && full > at("cap"))) fail.push(`the sticker book was ${full == null ? `not full (${bk.have} of ${bk.all})` : `full only on day ${full}`} by the rank cap (day ${at("cap") ?? "never"})`);
}

// 🐾 v1.40 the pets: the first within the first days, and the first three before the Moon opens (they are the new thing to get
// in the stretch after Big Bruno). Measured on seeds 1 to 4: day 1, days 26 to 41, days 61 to 63, the Moon from day 101.
const PET_FIRST = 3, petDay = [1, 2, 3].map(n => at("pet:" + n) ?? Infinity), moonDay = opened("moon");
console.log(`Pets: bought on days ${petDay.map(d => isFinite(d) ? d : "never").join(", ")} (the first by day ${PET_FIRST}, the last before the Moon opens on day ${isFinite(moonDay) ? moonDay : "never"}).`);
if (BOT === "kid" && (petDay[0] > PET_FIRST || !(petDay[2] < moonDay))) place.push(`the pets came on days ${petDay.join(", ")} (the first by day ${PET_FIRST}, the last before the Moon opens, day ${moonDay})`);

// 🦌 v1.41 the M7 reading: the longest wait for something new (a sticker, a pet, a car, a track or a boss beaten for the
// first time) from day 1 to the day the Moon opens, and the wait for a new sticker after Big Bruno
const NEW_GAP = 28;
{
  const isNew = k => /^(open|car|pet):/.test(k) || /^boss:[a-z]+$/.test(k);
  const things = [...stickerDay.map(([id, d]) => [sticker(id).icon, d]), ...gates.filter(g => isNew(g.key)).map(g => [g.key, g.day])].filter(([, d]) => d <= moonDay).sort((a, b) => a[1] - b[1]);
  const widest = (list, from, to) => { let last = from, best = { gap: 0, from, to: from }; for (const d of [...list, to]) { if (d - last > best.gap) best = { gap: d - last, from: last, to: d }; last = d; } return best; };
  const all = widest(things.map(q => q[1]), 1, isFinite(moonDay) ? moonDay : day), icons = RARE.map(f => f.icon), bare = widest(things.filter(q => !icons.includes(q[0])).map(q => q[1]), 1, isFinite(moonDay) ? moonDay : day), b0 = at("boss:bruno") ?? 1;
  const st = widest(stickerDay.map(q => q[1]).filter(d => d > b0 && d <= moonDay), b0, isFinite(moonDay) ? moonDay : day);
  const rare = RARE.filter(f => !f.world).map(f => `${f.icon} ${stickerDay.find(([id]) => id === "f:" + f.id)?.[1] ?? "never"} (Rank ${f.from} on day ${at("rank" + f.from) ?? "never"})`);
  console.log(`Something new: the longest wait from day 1 to the Moon is ${all.gap} days (day ${all.from} to ${all.to}; ${NEW_GAP} at most, ${bare.gap} without the rare friends). A new sticker after Big Bruno (day ${b0}): ${st.gap} days at most (day ${st.from} to ${st.to}). Rare friends found: ${rare.join(", ")}.`);
  if (BOT === "kid" && all.gap > NEW_GAP) place.push(`a wait of ${all.gap} days for something new, day ${all.from} to ${all.to} (${NEW_GAP} at most before the Moon opens)`);
  globalThis.NEW_READ = { gap: all.gap, from: all.from, to: all.to, sticker: st.gap };
}

// 🦖 v1.44 the M8 reading: the longest wait for something new from the day of LAST_FROM (the newest world's rank) to the cap.
// New here: what counts above, a cup won, a boss's paint, and a Lab project the player can start for the first time. The
// Racer Rank itself is not counted (it is the wait).
// v1.45 the M8 target's line: LAST_GAP days at most. Without the jungle's rare friends it read 46 to 48 days on kid seeds 1 to 6.
// With them, arriving in the middle of a rank (src/rare.js), 26 to 35 on seeds 1 to 12: a rank there takes 31 to 47 days. Also read
// here: every track of the newest world is won on Normal by the cap
const LAST_GAP = 38;
// v1.46 one list of what is new, for this reading and the whole career's below: [name, day], in order
const newThings = (() => {
  const isNew = k => /^(open|car|pet|paint):/.test(k) || /^boss:[a-z]+(:2)?$/.test(k) || /^cup:/.test(k), cups = new Set();
  const labs = RESEARCH.filter(shown).map(r => ["lab:" + r.id, r.rank <= 1 ? 1 : at("rank" + r.rank)]).filter(([, d]) => d != null);
  const once = gates.filter(g => isNew(g.key)).sort((a, b) => a.day - b.day).filter(g => { const c = g.key.startsWith("cup:") && g.key.split(":")[1]; return !c || (!cups.has(c) && cups.add(c)); });
  return [...stickerDay, ...once.map(g => [g.key, g.day]), ...labs].sort((a, b) => a[1] - b[1]);
})();
/* the waits between new things from one day to another, in order: { gap, from, to, k: what ends it } */
function waitsIn(from, end) {
  const waits = []; let last = from;
  for (const [k, d] of [...newThings.filter(([, d]) => d >= from && d <= end), ["the end", end]]) { if (d > last) waits.push({ gap: d - last, from: last, to: d, k }); last = d; }
  return waits;
}
if (!DEVICE.no3d) {
  const from = at("rank" + LAST_FROM) ?? day, end = at("cap") ?? day, things = newThings.filter(([, d]) => d >= from && d <= end), waits = waitsIn(from, end);
  waits.sort((a, b) => b.gap - a.gap);
  console.log(`From Rank ${LAST_FROM} (day ${from}) to the cap (day ${end}): the longest waits for something new are ${waits.slice(0, 4).map(w => `${w.gap} days (day ${w.from} to ${w.to}, then ${w.k})`).join(", ")}. New there: ${things.map(([k, d]) => `${k} ${d}`).join(", ")}. (${LAST_GAP} days at most)`);
  const unwon = LIVE_TRACKS.filter(t => t.world === LAST_WORLD && S.bestD[t.id + ":normal"] !== 1).map(t => t.name);
  if (BOT === "kid" && !(waits[0]?.gap <= LAST_GAP)) place.push(`a wait of ${waits[0]?.gap} days for something new, day ${waits[0]?.from} to ${waits[0]?.to} (${LAST_GAP} at most from Rank ${LAST_FROM} to the cap)`);
  if (BOT === "kid" && unwon.length) place.push(`never won on Normal in the newest world: ${unwon.join(", ")}`);
}

// 🗺️ v1.46 the M9 reading: the same count over the whole career, day 1 to the cap, and which world each wait falls in (the
// newest world open when it starts). LONG_GAP: the M9 target (v1.47), the most days
// anywhere. Before the rare friends of v1.46 and v1.47 (kid seeds 1 to 8) Glacier Rink read 49 to 55 days, Toy Track World 78 to 82 and
// Cloud Kingdom 90 to 98. With them the longest of all is 31 to 45: a rank there takes 30 to 50 days, and luck moves a friend by up to 20
const LONG_GAP = 50;
{
  const end = at("cap") ?? day, all = waitsIn(1, end), worldOn = d => worlds.filter(w => opened(w) <= d).at(-1) || "earth", tell = w => `${w.gap} days (day ${w.from} to ${w.to}, then ${w.k})`;
  const long = [...all].sort((a, b) => b.gap - a.gap), by = ["earth", ...worlds].map(w => [w, long.find(q => worldOn(q.from) === w)]);
  console.log(`The whole career: the longest waits for something new are ${long.slice(0, 6).map(w => worldOn(w.from) + " " + tell(w)).join(", ")}. The longest in each world: ${by.map(([w, q]) => w + " " + (q ? tell(q) : "none")).join(", ")}. (${LONG_GAP} days at most)`);
  if (BOT === "kid") for (const [w, q] of by) if (q && q.gap > LONG_GAP) place.push(`a wait of ${tell(q)} in ${w} (${LONG_GAP} days at most)`);
  globalThis.LONG_READ = by.map(([w, q]) => [w, q || null]);
}

// 🐧 v1.82 the M20 target: on Glacier Rink, the most days in a row with nothing but races and their twists: no run of this world's own job, and nothing new to do or to drive. A friend beside the road and a thing in the Lab are not something else to do, and without the job it reads 51 days (the runs of the other two worlds do not count: with them it read 4 days with no job here at all). CAREER_NOJOB=chick reads it as it was
// 🧸 v1.83 and the same in Toy Track World, up to the day Cloud Kingdom opens
for (const [w, next, id, name, what] of [["glacier", "toy", "chick", "Glacier Rink", "penguin"], ["toy", "cloud", "bear", "Toy Track World", "teddy"]]) if (isFinite(opened(w)) && isFinite(opened(next))) {
  const JOB_GAP = 30, a = opened(w), b = opened(next), own = jobDays.filter(q => q[1] === id).map(q => q[0]), on = [a, ...newThings.filter(([k]) => /^(w|open|car|boss|cup|pet|paint):/.test(k)).map(([, d]) => d), ...own, b].filter(d => d >= a && d <= b).sort((x, y) => x - y), far = on.slice(1).map((d, i) => [d - on[i], on[i], d]).sort((x, y) => y[0] - x[0])[0];
  console.log(`${name} (day ${a} to ${b}): ${own.filter(d => d <= b).length} ${what} runs there, and at most ${far[0]} days in a row with nothing but races (day ${far[1]} to ${far[2]}, ${JOB_GAP} at most)`);
  if (BOT === "kid" && far[0] > JOB_GAP) place.push(`${far[0]} days in ${name} with nothing but races (${JOB_GAP} at most)`);
}

// 🐼 v1.52 the M11 target: from Rank MID_FROM to the day the Moon opens, the same count of new things. Seeds 1 to 12 read 7 to 13 days (10 to 16
// before the panda and the chick). It gates the seeded kid runs, which repeat exactly (npm run bots, seeds 1 to 6). A run with no seed only prints
// it, since luck could take one run past a line this near
const MID_FROM = 13, MID_GAP = 14;
if (at("rank" + MID_FROM) != null && isFinite(moonDay)) {
  const from = at("rank" + MID_FROM), waits = waitsIn(from, moonDay).sort((a, b) => b.gap - a.gap), top = waits[0];
  console.log(`From Rank ${MID_FROM} (day ${from}) to the Moon (day ${moonDay}): the longest waits for something new are ${waits.slice(0, 4).map(w => `${w.gap} days (day ${w.from} to ${w.to}, then ${w.k})`).join(", ")}. New there: ${newThings.filter(([, d]) => d >= from && d <= moonDay).map(([k, d]) => `${k} ${d}`).join(", ")}. (${MID_GAP} days at most)`);
  if (BOT === "kid" && process.env.CAREER_SEED && top.gap > MID_GAP) place.push(`a wait of ${top.gap} days for something new, day ${top.from} to ${top.to} (${MID_GAP} at most from Rank ${MID_FROM} to the Moon)`);
  globalThis.MID_READ = { gap: top.gap, from: top.from, to: top.to, k: top.k };
}

// 💥 v1.48 the M10 target: Last Car Out, won 3 to 7 times in 10 over the career and over its first 40 races (its first ranks hold 15 to 28, too few to read), and its coins
// a minute within 25% of the bot's normal races from the same day on
if (S.rank >= OPEN_RANK.knock + 3 && KNOCK_SHARE > 0) {
  const share = L => 10 * L.filter(q => q[2] === 1).length / Math.max(1, L.length), first = knockLog.slice(0, 40), out1 = knockLog.filter(q => q[2] === 6).length / knockLog.length;
  const pay = (knockCoins / knockSecs) / (raceCoins / raceSecs), lvls = [OPEN_RANK.knock, 20, 30, 40, 50].map(r => knockLog.find(q => q[0] >= r)).filter(Boolean).map(q => `${q[1]} at Rank ${q[0]}`);
  console.log(`Last Car Out: ${knockLog.length} races, won ${share(knockLog).toFixed(1)} in 10, ${share(first).toFixed(1)} in 10 over its first ${first.length} races (3 to 7 allowed), out at the first line ${(100 * out1).toFixed(1)}% (10% at most). Coins a minute ${(100 * pay).toFixed(0)}% of a normal race's (75 to 125% allowed). Level ${lvls.join(", ")}, the highest ${S.knock.best}.`);
  if (BOT === "kid") {
    for (const [name, L] of [["over the career", knockLog], ["over its first 40 races", first]]) if (!(share(L) >= 3 && share(L) <= 7)) place.push(`Last Car Out was won ${share(L).toFixed(1)} times in 10 ${name} (3 to 7)`);
    if (!(pay >= 0.75 && pay <= 1.25)) place.push(`Last Car Out pays ${(100 * pay).toFixed(0)}% of a normal race's coins a minute (75 to 125%)`);
    if (out1 > 0.1) place.push(`Last Car Out ends at the first line in ${(100 * out1).toFixed(1)}% of its races (10% at most)`);
  }
}

// 🚚 v1.49 the M11 target: the Coin Truck, caught 3 to 7 times in 10 over the career and over its first 40 chases, never without a bump more than 1 time in
// 50, and its coins a minute within 25% of the bot's normal races from the same rank on
if (S.rank >= OPEN_RANK.chase + 3 && CHASE_SHARE > 0) {
  const share = L => 10 * L.filter(q => q[2] >= CHASE.bumps).length / Math.max(1, L.length), first = chaseLog.slice(0, 40), none = chaseLog.filter(q => !q[2]).length / chaseLog.length;
  const pay = (chaseCoins / chaseSecs) / (race14Coins / race14Secs), lvls = [OPEN_RANK.chase, 20, 30, 40, 50].map(r => chaseLog.find(q => q[0] >= r)).filter(Boolean).map(q => `${q[1]} at Rank ${q[0]}`);
  console.log(`Coin Truck: ${chaseLog.length} chases, caught ${share(chaseLog).toFixed(1)} in 10, ${share(first).toFixed(1)} in 10 over the first ${first.length} (3 to 7 allowed), ${(chaseLog.reduce((a, q) => a + q[2], 0) / chaseLog.length).toFixed(1)} bumps a chase, none at all in ${(100 * none).toFixed(1)}% (2% at most). Coins a minute ${(100 * pay).toFixed(0)}% of a normal race's (75 to 125% allowed). Level ${lvls.join(", ")}, the highest ${S.chase.best}.`);
  if (BOT === "kid") {
    for (const [name, L] of [["over the career", chaseLog], ["over its first 40 chases", first]]) if (!(share(L) >= 3 && share(L) <= 7)) place.push(`the Coin Truck was caught ${share(L).toFixed(1)} times in 10 ${name} (3 to 7)`);
    if (!(pay >= 0.75 && pay <= 1.25)) place.push(`the Coin Truck pays ${(100 * pay).toFixed(0)}% of a normal race's coins a minute (75 to 125%)`);
    if (none > 0.02) place.push(`${(100 * none).toFixed(1)}% of the Coin Truck chases end with no bump (2% at most)`);
  }
}

// v1.11.2: a gate that never opens fails the run (exit 1), so `npm run check` stops: a STUCK rank, or the rank
// cap not reached within the days played. A short run (npm run career -- 12 100) fails on purpose: the cap is
// out of reach in 100 days.
const stuck = gates.filter(g => g.key.startsWith("stuck"));
if (stuck.length || S.rank < RANK_CAP || place.length) {
  report(false);
  console.log("\n✖ " + [...stuck.map(g => g.text), ...(S.rank < RANK_CAP ? [`Rank cap ${RANK_CAP} not reached in ${MAX_DAYS} days (rank ${S.rank})`] : []), ...place].join("\n✖ "));
  process.exit(1);
}
report(true);
console.log(`\n✔ No stuck gate. Rank ${RANK_CAP} on day ${at("cap")}. Worlds open on day: ` + worlds.map(w => `${w} ${opened(w)}`).join(", ") + ". Each lasts: " + lasts.map(([w, d]) => `${w} ${d}`).join(", ") + ` days (at least ${WORLD_DAYS}).`);
