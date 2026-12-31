// The game's reward rules in one place: what a race, chest, boss, cup, Time Trial, rank-up, gift, treat or lap pays.
// No page and no storage here: every function takes the save (S), changes it, and returns what happened so the
// screen can show it. The game (src/main.js) and the career simulator (scripts/career.mjs) both use these, so the
// simulator checks the same rules the game plays by. Numbers live in REWARDS (src/data.js).
import { iceHatNext, iceMedal, jobOf } from "./icecream.js";
import { stuntGoals, stuntMedal } from "./stunt.js";
import { KNOCK, knockLevel, knockPay, nextLevel } from "./knock.js";
import { CHASE, chaseLevel, chaseNext, chasePay } from "./chase.js";
import { modeBeaten, modeTwist, modeTwists, modeWon } from "./mode-crazy.js";
import { bossTwist, crazyBoss, crazyPrize, crazyWins, twistsBeaten, twistsOf } from "./boss-crazy.js";
import { CARS, earnHave, REWARDS, UPGRADES, CUP_POINTS, TRACKS, PAINTS, BOSS_ROUNDS, prizeFor, diffOf, starsFor, trialMedal, trialPay, trackOpen, inSeason, GOOD_STUDENT, WORLDS } from "./data.js";

export const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const coinBoost = S => 1 + REWARDS.coinBoost * (S.research.coinBoost || 0);
/* v1.74 what a win pays, with the player's Coin Boost, for the cards before a race: they left it out, and a race that said 4430 paid 6645 */
export const trackPrize = (S, track, diff, place = 1) => Math.round(prizeFor(track, place, diff) * coinBoost(S));
export const modePrize = (S, mode) => Math.round((mode === "chase" ? chasePay(chaseLevel(S), CHASE.bumps) : knockPay(knockLevel(S), 1)) * coinBoost(S));

/* one-time Brain Chips (each key pays once) */
export function chip(S, key) { if (S.chipLog[key]) return false; S.chipLog[key] = 1; S.chips++; return true; }
export function museumAdd(S, icon, text, day) { if (!S.museum) return; S.museum.unshift({ d: day, icon, text }); S.museum.length = Math.min(S.museum.length, 200); }
/* a car joins the garage with fresh upgrades; false if it was already there */
export function grantCar(S, id) {
  if (S.owned.includes(id)) return false;
  S.owned.push(id); S.ups[id] ||= Object.fromEntries(UPGRADES.map(u => [u.id, 0])); return true;
}
/* 🌟 special cars (v1.19): a car with `earn` joins the garage once its world's counter (rings, pearls, drifts,
   loops, cloud bounces, vine swings) reaches the goal. Called after every race and when a save loads, so an old save that already collected
   enough gets the car too. Returns the cars newly earned. */
export function earnCars(S, day) {
  const got = [];
  for (const c of CARS) if (c.earn && earnHave(S, c) >= c.earn.goal && grantCar(S, c.id)) { got.push(c); museumAdd(S, "🚗", `Earned the ${c.name}`, day); }
  return got;
}
export function addRaceStats(S, r) {
  const st = S.stats, rs = r.stats || {};
  for (const k of ["stunts", "turbos", "bams", "powers", "rings", "pearls", "drifts", "loops", "bounces", "swings"]) st[k] = (st[k] || 0) + (rs[k] || 0);
  st.roadCoins = (st.roadCoins || 0) + (r.coins || 0);
}

/* a normal race (also each cup race and a boss race). opts: { diff, boss, cup, day, now (ms, for the Good Student bonus) }
   A boss race that isn't won pays half its place's prize (still something). returns { prize, sparkle, starUp, firstWin, student } */
export function raceReward(S, track, r, { diff = S.diff, boss = false, cup = null, day, now = 0 } = {}) {
  const prize = Math.round(prizeFor(track, r.place, diff) * coinBoost(S) * (boss && r.place !== 1 ? REWARDS.bossLoss : 1)), dk = track.id + ":" + diff;
  S.races++; if (r.place === 1) S.wins++;
  if (S.days && day) { S.days[day] = (S.days[day] || 0) + 1; for (const old of Object.keys(S.days).sort().reverse().slice(30)) delete S.days[old]; }
  const firstWin = r.place === 1 && !boss && S.best[track.id] !== 1;
  if (firstWin) museumAdd(S, track.icon, `First win on ${track.name}`, day);
  let starUp = 0;
  if (!boss) {
    S.best[track.id] = Math.min(S.best[track.id] || 99, r.place);
    S.bestD[dk] = Math.min(S.bestD[dk] || 99, r.place);
    if (r.place === 1) { const before = starsFor(S.mastery[dk] || 0); S.mastery[dk] = (S.mastery[dk] || 0) + 1; if (starsFor(S.mastery[dk]) > before) starUp = starsFor(S.mastery[dk]); }
  }
  S.coins += prize + r.coins;
  const gs = now ? goodStudentPct(S, now) : 0, student = Math.round((prize + r.coins) * gs / 100);   // 📚 the lap bonus
  S.coins += student;
  let sparkle = 0;
  if (S.sparkle && !boss) { sparkle = Math.max(5, Math.round(prize * REWARDS.sparkle)); S.coins += sparkle; S.sparkle = ""; }
  if (S.history) { S.history.unshift({ d: day, t: track.id, df: diff, p: r.place, c: prize + r.coins + student + sparkle }); S.history.length = Math.min(S.history.length, 30); }
  if (S.dirt) S.dirt[S.car] = Math.min(5, (S.dirt[S.car] || 0) + 1);
  if (diff === "hard" && r.place === 1) chip(S, "hard:" + track.id);
  if (cup && r.standings) r.standings.forEach((k, n) => { cup.pts[k] += CUP_POINTS[n]; });
  addRaceStats(S, r);
  return { prize, sparkle, starUp, firstWin, student };
}
/* the three treasure chests after a race (one is picked) */
export function chestValues(S, track, diff = S.diff, rnd = Math.random) {
  const base = Math.round(REWARDS.chestBase(track.diff) * diffOf(diff).pay * (1 + REWARDS.luckyChests * (S.research.luckyChests || 0)));
  return [base, base * 2, base * 4].sort(() => rnd() - 0.5);
}
/* 👑 boss rounds (v1.15). S.bosses[id] counts the wins over that boss. The next race is Round wins + 1; the boss is
   BOSS_ROUNDS.speed faster for each win, up to BOSS_ROUNDS.max wins. */
export const bossWins = (S, b) => S.bosses[b.id] || 0;
export const bossRound = (S, b) => bossWins(S, b) + 1;
export const bossLevel = (S, b) => Math.min(bossWins(S, b), BOSS_ROUNDS.max);
export const bossSpeed = (b, level) => b.speed * (1 + BOSS_ROUNDS.speed * level);
/* the coins the next win pays: 5000 the first time, then 2000, 3000 and 4000, then a crazy race's (v1.73, src/boss-crazy.js) */
export const bossPrize = (S, b) => { const w = bossWins(S, b); return crazyBoss(S, b) ? crazyPrize(S, b) : !w ? REWARDS.bossFirst : BOSS_ROUNDS.prize[w]; };
export const bossPaint = b => PAINTS.find(p => p.boss === b.id) || null;
/* the next win's paint: the boss's own paint, for the first rematch win (Round 2) if not owned yet */
export const bossPaintNext = (S, b) => { const p = bossPaint(b); return p && bossWins(S, b) === 1 && !S.paints.includes(p.id) ? p : null; };
/* a boss race won: the round's coins, the boss's car and a chip the first time, its paint in Round 2 */
export function bossReward(S, b, day) {
  const wins = bossWins(S, b), first = !wins, bonus = bossPrize(S, b), paint = bossPaintNext(S, b), twist = bossTwist(S, b), had = twistsBeaten(S, b);
  if (twist) S.bossCrazy = { ...S.bossCrazy, [b.id]: crazyWins(S, b) + 1 };
  S.bosses[b.id] = wins + 1; S.coins += bonus;
  if (first) museumAdd(S, b.icon, `Beat ${b.name}`, day);
  else if (wins <= BOSS_ROUNDS.max) museumAdd(S, b.icon, `Won Round ${wins + 1} against ${b.name}`, day);
  const beaten = twistsBeaten(S, b), full = beaten > had && beaten === twistsOf(b).length;   // full: his last twist is beaten
  if (full) museumAdd(S, b.icon, `Won every crazy race against ${b.name}`, day);
  if (paint) S.paints.push(paint.id);
  const car = grantCar(S, b.car);
  const gotChip = chip(S, "boss:" + b.id);
  return { first, round: wins + 1, bonus, car, chip: gotChip, paint, twist, fresh: beaten > had, full };
}
/* a Time Trial finished (len = track length); the ghost is saved by the game, not here.
   now (ms): the Good Student bonus is paid on medal coins and road coins, the same as a race. */
export function trialReward(S, track, r, len, now = 0) {
  const time = Math.round(r.time * 100) / 100, before = S.trials[track.id], oldMedal = S.trialMedals[track.id] || 0;
  const medal = trialMedal(track, len, time), record = !before || time < before;
  let pay = 0; for (let m = oldMedal + 1; m <= medal; m++) pay += trialPay(track, m);
  if (record) S.trials[track.id] = time;
  if (medal > oldMedal) S.trialMedals[track.id] = medal;
  S.coins += pay + r.coins;
  const gs = now ? goodStudentPct(S, now) : 0, student = Math.round((pay + r.coins) * gs / 100);
  S.coins += student;
  addRaceStats(S, { ...r, stats: { ...r.stats, bams: 0 } });
  return { time, before, oldMedal, medal, record, pay, student };
}
/* 🎢 a Stunt Show run finished (src/stunt.js). Each new medal pays once, the same coins as that track's Time Trial
   medal, and the coins grabbed on the road count as in a race. now (ms): the Good Student bonus, as in a Time Trial. */
export function stuntReward(S, track, r, now = 0) {
  const points = Math.round(r.points || 0), before = S.stunts[track.id] || 0, oldMedal = S.stuntMedals[track.id] || 0;
  const goals = stuntGoals(track.id), medal = goals ? stuntMedal(goals, points) : 0, record = points > before;
  let pay = 0; for (let m = oldMedal + 1; m <= medal; m++) pay += trialPay(track, m);
  if (record) S.stunts[track.id] = points;
  if (medal > oldMedal) S.stuntMedals[track.id] = medal;
  S.coins += pay + r.coins;
  const gs = now ? goodStudentPct(S, now) : 0, student = Math.round((pay + r.coins) * gs / 100);
  S.coins += student;
  addRaceStats(S, { ...r, stats: { ...r.stats, bams: 0 } });
  return { points, before, oldMedal, medal, record, pay, student, goals };
}
/* 🍦 v1.77 an ice cream run finished (src/icecream.js): r.served friends of 10. Each new medal pays once, as a Time Trial's on that road, and the road's coins count.
   🐠 v1.79 on a Deep Blue road it was a baby fish run: r.served fish are home, kept in S.fish, and the hats are the sea's (v1.80). 🐧 v1.82 and on Glacier Rink the baby penguin run, kept in S.chick. 🧸 v1.83 and in Toy Track World the teddy run, kept in S.bear */
export function iceReward(S, track, r, now = 0) {
  const job = jobOf(track).key, I = S[job], served = Math.round(r.served || 0), before = I.best[track.id] ?? null, oldMedal = iceMedal(before || 0), medal = iceMedal(served), record = served > (before || 0);
  let pay = 0; for (let m = oldMedal + 1; m <= medal; m++) pay += trialPay(track, m);
  I.runs++; I.served += served; if (record || before === null) I.best[track.id] = served;
  const q = served ? iceHatNext(S, job) : null, hat = q && !q.left ? q.hat : null; if (hat) S.hats.push(hat.id);   // 🎩 v1.78 one a run, so each has its card
  S.coins += pay + r.coins;
  const gs = now ? goodStudentPct(S, now) : 0, student = Math.round((pay + r.coins) * gs / 100);
  S.coins += student;
  addRaceStats(S, { ...r, stats: { ...r.stats, bams: 0 } });
  return { hat, served, before, oldMedal, medal: Math.max(medal, oldMedal), fresh: medal > oldMedal, record, pay, student };
}
/* 💥 a Last Car Out race finished (src/knock.js): the coins of its level and place, the next level, and the paint at the
   5th win. It counts as a race (and a win) like any other, but never toward a track's medals or stars. */
export function knockReward(S, track, r, o = {}) {
  const from = knockLevel(S);
  return levelReward(S, S.knock, track, r, { ...o, from, to: nextLevel(from, r.place), pay: knockPay(from, r.place), wins: KNOCK.paint, paintOf: "knock", first: ["💥", "Won a Last Car Out race"], all: "Won every crazy Last Car Out race" });
}
/* 🚚 a Coin Truck chase finished (src/chase.js), counted in the same way: r.bumps says how often the truck was bumped */
export function chaseReward(S, track, r, o = {}) {
  const from = chaseLevel(S);
  return levelReward(S, S.chase, track, r, { ...o, from, to: chaseNext(from, r.bumps), pay: chasePay(from, r.bumps), wins: CHASE.paint, paintOf: "chase", first: ["🚚", "Caught the Coin Truck"], all: "Caught every crazy Coin Truck" });
}
/* what both modes with levels of their own do. K: the mode's part of the save */
function levelReward(S, K, track, r, { day, now = 0, from, to, pay, wins, paintOf, first, all }) {
  const prize = Math.round(pay * coinBoost(S)), won = r.place === 1;
  S.races++; if (won) S.wins++;
  if (S.days && day) S.days[day] = (S.days[day] || 0) + 1;
  if (S.dirt) S.dirt[S.car] = Math.min(5, (S.dirt[S.car] || 0) + 1);
  const twist = modeTwist(S, paintOf, track.world);   // 💥 🚚 v1.74 read before this win counts: the win that gives the last prize was a plain race
  K.races++; K.lvl = to; if (won) K.wins++;
  const fresh = won && !!twist && modeWon(S, paintOf, track.world);
  if (fresh && modeBeaten(S, paintOf, track.world) === modeTwists(track.world).length) museumAdd(S, first[0], `${all} ${track.world === "earth" ? "on" : "in"} ${WORLDS.find(w => w.id === track.world).name}`, day);
  if (won) K.best = Math.max(K.best, K.lvl);
  if (won && K.wins === 1) museumAdd(S, ...first, day);
  const p = PAINTS.find(q => q[paintOf]), paint = K.wins >= wins && !S.paints.includes(p.id) ? p : null;
  if (paint) S.paints.push(paint.id);
  S.coins += prize + r.coins;
  const gs = now ? goodStudentPct(S, now) : 0, student = Math.round((prize + r.coins) * gs / 100);
  S.coins += student;
  if (S.history) { S.history.unshift({ d: day, t: track.id, df: "normal", p: r.place, c: prize + r.coins + student }); S.history.length = Math.min(S.history.length, 30); }
  addRaceStats(S, r);
  return { prize, from, to: K.lvl, won, paint, student, twist, fresh };
}
/* every track open right now is written into S.opened, so it stays open for good (a grown-up changing the
   difficulty settings, or a season ending, never closes a track). Returns the tracks newly recorded. */
export function keepOpens(S) {
  S.opened ||= {}; const added = [];
  for (const t of TRACKS) if (!S.opened[t.id] && trackOpen(S, t)) { S.opened[t.id] = 1; added.push(t); }
  return added;
}
/* 🍂 seasonal tracks whose window is on today's calendar open now (and stay open). Returns the newly opened ones. */
export function seasonUnlock(S, date = new Date()) {
  S.opened ||= {}; const got = [];
  for (const t of TRACKS) if (t.season && !S.opened[t.id] && inSeason(t.season, date)) { S.opened[t.id] = 1; got.push(t); }
  return got;
}
/* cup standings: most points first; on a tie the player goes ahead */
export const cupOrder = pts => [0, 1, 2, 3, 4, 5].sort((a, b) => pts[b] - pts[a] || (a === 0 ? -1 : b === 0 ? 1 : 0));
export function cupEndReward(S, cup, diff, pts, day) {
  const order = cupOrder(pts), place = order.indexOf(0) + 1, key = cup.id + ":" + diff;
  const coins = Math.round(cup.bonus * diffOf(diff).pay * REWARDS.cupShare[place - 1] * coinBoost(S));
  const wonBefore = ["easy", "normal", "hard"].some(df => S.cups[cup.id + ":" + df] === 1);
  S.cups[key] = Math.min(S.cups[key] || 99, place); S.coins += coins;
  let car = false, gotChip = false;
  if (place === 1) {
    if (!wonBefore) museumAdd(S, "🏆", `Won the ${cup.name}`, day);
    car = grantCar(S, cup.car); gotChip = chip(S, "cup:" + key);
  }
  return { order, place, coins, car, chip: gotChip };
}
/* one rank up (the caller checks the gauges are full) */
export function rankUp(S, day, title = "") {
  S.rank++;
  museumAdd(S, "⭐", `Reached Rank ${S.rank}${title ? ", " + title : ""}`, day);
  const coins = REWARDS.rankUp(S.rank); S.coins += coins;
  const gotChip = S.rank >= REWARDS.rankChipFrom && chip(S, "rank:" + S.rank);
  return { coins, chip: gotChip };
}
/* the daily gift: grows for 7 days in a row */
export function giftInfo(S, today, yesterday) { const streak = S.lastGift === yesterday ? S.giftStreak + 1 : 1; return { streak, amount: REWARDS.gift(streak) }; }
export function claimGift(S, today, yesterday) {
  if (S.lastGift === today) return null;
  const g = giftInfo(S, today, yesterday);
  S.lastGift = today; S.giftStreak = g.streak; S.coins += g.amount;
  return { ...g, chip: g.streak % 7 === 0 && chip(S, "gift7:" + today) };
}
/* Main Street treats, once a day each (fire station: once ever). dayNumber picks the park's chip days. */
export function treat(S, id, today, dayNumber) {
  if (id === "icecream") { if (S.daily.icecream === today) return null; S.daily.icecream = today; const coins = REWARDS.icecream(S.rank); S.coins += coins; return { coins }; }
  if (id === "park") { if (S.daily.park === today) return null; S.daily.park = today; const coins = REWARDS.park(S.rank); S.coins += coins; return { coins, chip: dayNumber % 3 === 0 && chip(S, "park:" + today) }; }
  if (id === "fire") { if (!grantCar(S, "firetruck")) return null; museumAdd(S, "🚒", "Got Fire Dash from the firefighters", today); return { car: "firetruck" }; }
  return null;
}
/* daily missions: one claimed, and the bonus for all three */
export const missionPay = (S, m) => m.reward;
export function claimMission(S, m) { if (m.claimed || m.have < m.goal) return 0; m.claimed = true; const c = missionPay(S, m); S.coins += c; return c; }
export function missionsBonus(S, M) {
  if (M.bonus || !M.list.every(m => m.claimed)) return null;
  M.bonus = true; const coins = REWARDS.missionsAll(S.rank); S.coins += coins;
  return { coins, chip: chip(S, "missions:" + M.day) };
}
/* Math and Word Laps: each lap adds a Good Student bonus (one step = +10% race coins, two for a perfect lap) that
   lasts 30 real minutes; bonuses stack. The grown-up's daily limit counts steps for both laps together. */
export const LAPS = ["math", "word"];
export const lapToday = (S, a, today) => S.school.log.find(e => e.a === a && e.d === today) || null;
export const bonusLeft = (S, today) => S.school.capT ? Math.max(0, S.school.capT - LAPS.map(a => lapToday(S, a, today)).filter(Boolean).reduce((n, e) => n + (e.t || 0), 0)) : Infinity;
export const activeBoosts = (S, now) => (S.school.boosts || []).filter(b => b.until > now).map(b => ({ p: b.p, until: Math.min(b.until, now + GOOD_STUDENT.mins * 60000) }));
export const goodStudentPct = (S, now) => activeBoosts(S, now).reduce((n, b) => n + b.p, 0);
export function lapBonus(S, kind, perfect, questions, today, now) {
  const sc = S.school, steps = Math.min(perfect ? 2 : 1, bonusLeft(S, today));
  let e = lapToday(S, kind, today);
  if (!e) { e = { d: today, a: kind, m: 0, t: 0 }; sc.log.unshift(e); sc.log.length = Math.min(sc.log.length, 60); }
  e.m += questions; e.t += steps; sc.earned += steps;
  sc.boosts = activeBoosts(S, now);
  if (steps) sc.boosts.push({ p: steps * GOOD_STUDENT.pct, until: now + GOOD_STUDENT.mins * 60000 });
  return { steps, pct: steps * GOOD_STUDENT.pct };
}
