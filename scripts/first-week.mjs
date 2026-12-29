// 📅 The first 120 visits of a new save (M13, v1.56, 14 since v1.57, 25 since v1.60, 40 since v1.61, 60 since 2026-12-28, 120 since v1.67): the newcomer bot of scripts/first-hour.mjs plays one visit of 15 minutes a day, and this prints for each visit
// what was new, what was bought, the races won and what the player was close to when it ended.
//   node scripts/first-week.mjs             -> 12 seeds, 120 visits, 15 minutes each (a minute). CAREER_FARM=1 races one favorite road every second time (gated at 60 visits)
//   node scripts/first-week.mjs 12 21 20    -> 12 seeds, 21 visits, 20 minutes each
// New is counted as in the first hour: a track, car, pet, paint, boss or sticker, a surprise in a gift, and what a Racer Rank opens. Left out, as there: school laps and
// Main Street. WEEK_FULL=1 prints every visit of every seed.
// It fails when a visit has nothing new, or a stretch inside one with nothing new is longer than gapOf(visit) minutes (part of npm run check since v1.56). Before the horns in the gifts
// (src/surprise.js) 12 seeds read up to 16.6 minutes from visit 5 on. With them 24 seeds read 6.8 at most: three races, or two and a Time Trial, which has no gift.
// Visits 8 to 14 read 15 minutes and more until the running treasure chests (v1.57, src/treasure.js), and 7.0 at most on 24 seeds with them.
// Visits 17 to 25 read 15 minutes until the hats of the rivals (v1.60, src/hats.js), with none new in some. Their line is 10 minutes: a hat comes in the race after four quiet ones.
// Visits 26 to 40 read 15 minutes and more until the crazy races (v1.61, src/crazy.js). Their line is 14 minutes: a cup is three races in a row and has no twist.
// A lost race for a hat, or two cups in a row, can carry one visit over its line by a minute: 1 of 24 seeds in 40 visits with the bot of v1.66, 2 in 60 with the bot after it. So 1 visit in 200 may run
// over, by 2 minutes at most, and the last line names them. A visit with nothing new at all is always red.
// v1.69 CAREER_FAV=farm:0.9 races one road 9 times in 10 (gated at 90 visits). Its first empty visits came at 48 to 53, and 14 to 18 of the next 25 were empty, until the dress-up races (LOOKS in src/crazy.js).
// With them they start at about 108. Three cups can fill one visit of that bot, so there 1 visit in 200 may have nothing new, and the last line names it.
// v1.70 CAREER_FAV=crater:0.9 is the child with one favorite road on the Moon, which is won at about visit 130 (gated on 6 seeds, 230 visits). Its first empty visits came 15 visits after that, and none came
// in the 100 after it since the Moon's roads wear Earth's looks. The 1 in 200 is counted from the visit that won the road, and a seed that raced it for fewer than 85 visits is red: it read too little.
// v1.71 WEEK_START=<file> plays on from a save the bot wrote (CAREER_SNAP=v512:<file> in scripts/career.mjs), and the visits asked for are the ones after it: the child whose favorite road is in Toy Track World
// is read in seconds, not after 500 visits (gated on 6 seeds, 105 visits). Its first empty visits came 7 visits after the road was won, and 106 to 111 after it since the 3D roads wear Earth's looks.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
const WEEKS = 14, GAP = 7, LATER = 10, HATS_TO = 25, LAST = 14, gapOf = visit => visit <= WEEKS ? GAP : visit <= HATS_TO ? LATER : LAST;
const FILE = process.env.WEEK_START ? resolve(process.env.WEEK_START) : "", FROM = FILE ? JSON.parse(readFileSync(FILE, "utf8")).day : 0;
const root = resolve(import.meta.dirname, ".."), SEEDS = +(process.argv[2] || 12), DAYS = +(process.argv[3] || (process.env.CAREER_FARM === "1" ? 60 : process.env.CAREER_FAV ? 90 : 120)), MIN = +(process.argv[4] || 15), dir = mkdtempSync(join(tmpdir(), "td-week-"));
const runs = await Promise.all(Array.from({ length: SEEDS }, (_, i) => new Promise((ok, no) => {
  const file = join(dir, i + ".json");
  spawn(process.execPath, [join(root, "scripts/career.mjs"), "200", String(FROM + DAYS + 1), "0"], { cwd: root, stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, CAREER_HOUR: String(MIN), CAREER_VISITS: String(FROM + DAYS), CAREER_START: FILE, CAREER_SEED: String(i + 1), CAREER_JSON: file } })
    .on("close", code => code ? no(new Error("seed " + (i + 1) + " stopped with exit " + code)) : ok(JSON.parse(readFileSync(file, "utf8"))));
})));
rmSync(dir, { recursive: true, force: true });
/* one visit's own part of a run (the career writes the day beside each race, new thing and buy) */
const part = (r, i) => {
  const v = r.visits[i], races = r.races.filter(q => q[3] === FROM + i + 1), news = r.news.filter(q => q[2] === FROM + i + 1), buys = r.buys.filter(q => q[0] === FROM + i + 1);
  const stops = [v.from, ...news.map(q => q[1]), v.to];
  return { v, races, news, buys, wins: races.filter(q => q[2] === 1).length, gap: Math.max(...stops.slice(1).map((m, k) => m - stops[k])), big: news.filter(q => !/^(gift|sticker):/.test(q[0])) };
};
const tell = p => `${p.races.length} races, ${p.wins} won, Rank ${p.v.rank}, ${p.v.coins} coins. New: ${p.news.map(q => q[0]).join(", ") || "nothing"}. Bought: ${p.buys.map(q => q[1] === "up" ? q[2] : q[1] + " " + q[2]).join(", ") || "nothing"}. `
  + `At the end: ${p.v.bars.filter(b => b[1] < b[2]).map(b => `${b[0]} ${b[1]}/${b[2]}`).join(", ")}${p.v.unlock ? " to " + p.v.unlock : ""}, ${p.v.car ? `next car ${p.v.car[0]} ${p.v.coins}/${p.v.car[1]}` : "no car to buy"}, open and not won: ${p.v.left.join(" ") || "none"} (${p.v.open} open)`;
for (const r of process.env.WEEK_FULL ? runs : runs.slice(0, 2)) { console.log(`Seed ${r.seed}:`); r.visits.forEach((_, i) => console.log(`  Visit ${FROM + i + 1}: ` + tell(part(r, i)))); }
const mid = a => [...a].sort((x, y) => x - y)[a.length >> 1], span = a => `${Math.min(...a)} to ${Math.max(...a)} (middle ${mid(a)})`, one = n => +n.toFixed(1);
console.log(`\nEach visit on ${SEEDS} seeds, least to most:`);
const red = [], over = [], empty = [], worst = [0, 0, 0];
for (let i = 0; i < DAYS; i++) {
  const p = runs.map(r => part(r, i));
  p.forEach((q, k) => { const n = FROM + i + 1, late = n > HATS_TO ? 2 : n > WEEKS ? 1 : 0; worst[late] = Math.max(worst[late], q.gap); if (!q.news.length) { empty.push(`seed ${k + 1}: nothing new in visit ${n}`); if (process.env.CAREER_FAV) return; } if (!(q.gap <= gapOf(n))) (q.gap <= gapOf(n) + 2 ? over : red).push(`seed ${k + 1}: ${q.gap.toFixed(1)} minutes with nothing new in visit ${n} (${gapOf(n)} at most)`); });
  console.log(`  Visit ${FROM + i + 1}: won ${span(p.map(q => q.wins))} of ${span(p.map(q => q.races.length))}, new ${span(p.map(q => q.news.length))}, new and not a gift or a sticker ${span(p.map(q => q.big.length))}, none of those on ${p.filter(q => !q.big.length).length} seeds, bought ${span(p.map(q => q.buys.length))}, longest with nothing new ${span(p.map(q => one(q.gap)))} min, Rank ${span(p.map(q => q.v.rank))}`);
}
const fav = process.env.CAREER_FAV?.split(":")[0], since = runs.map(r => fav ? r.races.find(q => q[1] === fav && q[4] === "normal" && q[2] === 1)?.[3] ?? FROM + DAYS : 1), read = since.map(v => FROM + DAYS + 1 - v);   // the visits with the road to race
if (fav && Math.min(...read) < 85) red.push(`${fav} was won in visit ${since.join(", ")}, so it was read for ${Math.min(...read)} visits only (85 at least)`);
const may = Math.floor(DAYS * SEEDS / 200), none = fav ? Math.floor(read.reduce((a, b) => a + b, 0) / 200) : 0;   // none: how many visits may have nothing new
if (empty.length > none) red.push(...empty); if (over.length > may) red.push(`${over.length} visits over their line (${may} may be, by 2 minutes at most)`, ...over);
if (red.length) { console.log("\n✖ " + red.join("\n✖ ")); process.exit(1); }
console.log(`\n✔ ${FROM ? `Visits ${FROM + 1} to ${FROM + DAYS}` : `The first ${DAYS} visits`} on ${SEEDS} seeds: something new in ${empty.length ? `all but ${empty.length} (${none} may be, ${empty.join(", ")})` : "every one"}, ${worst[0].toFixed(1)} minutes at most with nothing new in the first ${WEEKS} (${GAP} at most) and ${worst[1].toFixed(1)} to visit ${HATS_TO} (${LATER} at most) and ${worst[2].toFixed(1)} after it (${LAST} at most). Crazy races: ${span(runs.map(r => r.crazies.length))}, won ${runs.flatMap(r => r.crazies).filter(q => q[5] === 1).length} of ${runs.flatMap(r => r.crazies).length}. Hats won: ${span(runs.map(r => r.dares.filter(q => q[3]).length))}, dares lost ${runs.flatMap(r => r.dares).filter(q => !q[3]).length} of ${runs.flatMap(r => r.dares).length}. ${fav ? `${fav} won in visit ${span(since)}, ${span(read)} visits read with it. ` : ""}Over their line: ${over.length} of ${DAYS * SEEDS} visits (${may} may be)${over.length ? ", " + over.join(", ") : ""}.`);
