// 📅 The first 14 visits of a new save (M13, v1.56, 14 since v1.57): the newcomer bot of scripts/first-hour.mjs plays one visit of 15 minutes a day, and this prints for each visit
// what was new, what was bought, the races won and what the player was close to when it ended.
//   node scripts/first-week.mjs             -> 12 seeds, 14 visits, 15 minutes each (a few seconds)
//   node scripts/first-week.mjs 12 21 20    -> 12 seeds, 21 visits, 20 minutes each
// New is counted as in the first hour: a track, car, pet, paint, boss or sticker, a surprise in a gift, and what a Racer Rank opens. Left out, as there: school laps and
// Main Street. WEEK_FULL=1 prints every visit of every seed.
// It fails when a visit has nothing new, or a stretch inside one with nothing new is longer than GAP minutes (part of npm run check since v1.56). Before the horns in the gifts
// (src/surprise.js) 12 seeds read up to 16.6 minutes from visit 5 on. With them 24 seeds read 6.8 at most: three races, or two and a Time Trial, which has no gift.
// Visits 8 to 14 read 15 minutes and more until the running treasure chests (v1.57, src/treasure.js), and 7.0 at most on 24 seeds with them.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
const GAP = 7;
const root = resolve(import.meta.dirname, ".."), SEEDS = +(process.argv[2] || 12), DAYS = +(process.argv[3] || 14), MIN = +(process.argv[4] || 15), dir = mkdtempSync(join(tmpdir(), "td-week-"));
const runs = await Promise.all(Array.from({ length: SEEDS }, (_, i) => new Promise((ok, no) => {
  const file = join(dir, i + ".json");
  spawn(process.execPath, [join(root, "scripts/career.mjs"), "200", String(DAYS + 1), "0"], { cwd: root, stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, CAREER_HOUR: String(MIN), CAREER_VISITS: String(DAYS), CAREER_SEED: String(i + 1), CAREER_JSON: file } })
    .on("close", code => code ? no(new Error("seed " + (i + 1) + " stopped with exit " + code)) : ok(JSON.parse(readFileSync(file, "utf8"))));
})));
rmSync(dir, { recursive: true, force: true });
/* one visit's own part of a run (the career writes the day beside each race, new thing and buy) */
const part = (r, i) => {
  const v = r.visits[i], races = r.races.filter(q => q[3] === i + 1), news = r.news.filter(q => q[2] === i + 1), buys = r.buys.filter(q => q[0] === i + 1);
  const stops = [v.from, ...news.map(q => q[1]), v.to];
  return { v, races, news, buys, wins: races.filter(q => q[2] === 1).length, gap: Math.max(...stops.slice(1).map((m, k) => m - stops[k])), big: news.filter(q => !/^(gift|sticker):/.test(q[0])) };
};
const tell = p => `${p.races.length} races, ${p.wins} won, Rank ${p.v.rank}, ${p.v.coins} coins. New: ${p.news.map(q => q[0]).join(", ") || "nothing"}. Bought: ${p.buys.map(q => q[1] === "up" ? q[2] : q[1] + " " + q[2]).join(", ") || "nothing"}. `
  + `At the end: ${p.v.bars.filter(b => b[1] < b[2]).map(b => `${b[0]} ${b[1]}/${b[2]}`).join(", ")}${p.v.unlock ? " to " + p.v.unlock : ""}, ${p.v.car ? `next car ${p.v.car[0]} ${p.v.coins}/${p.v.car[1]}` : "no car to buy"}, open and not won: ${p.v.left.join(" ") || "none"} (${p.v.open} open)`;
for (const r of process.env.WEEK_FULL ? runs : runs.slice(0, 2)) { console.log(`Seed ${r.seed}:`); r.visits.forEach((_, i) => console.log(`  Visit ${i + 1}: ` + tell(part(r, i)))); }
const mid = a => [...a].sort((x, y) => x - y)[a.length >> 1], span = a => `${Math.min(...a)} to ${Math.max(...a)} (middle ${mid(a)})`, one = n => +n.toFixed(1);
console.log(`\nEach visit on ${SEEDS} seeds, least to most:`);
const red = []; let worst = 0;
for (let i = 0; i < DAYS; i++) {
  const p = runs.map(r => part(r, i));
  p.forEach((q, k) => { worst = Math.max(worst, q.gap); if (!q.news.length) red.push(`seed ${k + 1}: nothing new in visit ${i + 1}`); if (!(q.gap <= GAP)) red.push(`seed ${k + 1}: ${q.gap.toFixed(1)} minutes with nothing new in visit ${i + 1} (${GAP} at most)`); });
  console.log(`  Visit ${i + 1}: won ${span(p.map(q => q.wins))} of ${span(p.map(q => q.races.length))}, new ${span(p.map(q => q.news.length))}, new and not a gift or a sticker ${span(p.map(q => q.big.length))}, none of those on ${p.filter(q => !q.big.length).length} seeds, bought ${span(p.map(q => q.buys.length))}, longest with nothing new ${span(p.map(q => one(q.gap)))} min, Rank ${span(p.map(q => q.v.rank))}`);
}
if (red.length) { console.log("\n✖ " + red.join("\n✖ ")); process.exit(1); }
console.log(`\n✔ The first ${DAYS} visits on ${SEEDS} seeds: something new in every one, and ${worst.toFixed(1)} minutes at most with nothing new (${GAP} at most).`);
