// ⏱️ The first hour of a new save (M12, v1.52), by the minute: a newcomer bot plays one sitting on six seeds, and this prints its races, the minute
// of each new thing, and the longest stretch with nothing new.
//   node scripts/first-hour.mjs           -> 12 seeds, 60 minutes (a few seconds, part of npm run check since v1.53)
//   node scripts/first-hour.mjs 12 30     -> 12 seeds, 30 minutes
// It fails when a stretch with nothing new is longer than GAP minutes, or a first win comes after minute WIN. GAP is two races in a row: a race and its cards take
// 1.7 to 1.9 minutes, so "about 3 minutes" is one race and part of the next, and nothing can come in the middle of a race.
// It also fails on more than LOST races in a row without a win (v1.54). The bot taps the result card's Easier button when it shows (src/ways.js). On 48 seeds the longest
// run is 4 with it and 8 without (CAREER_WAYS=0).
// Before the surprise in the gift (src/surprise.js) six seeds read 13 to 24 minutes, with it 12 seeds read 3.4 to 3.7.
// New here: a track, car, pet, paint, boss or sticker, a surprise in a gift, and what a Racer Rank opens. A first card, a first upgrade and an easier or harder race are not
// counted, so a stretch can feel shorter than it reads. School laps and Main Street are left out: a new player may never tap them.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
const root = resolve(import.meta.dirname, ".."), GAP = 4, WIN = 15, LOST = 4, SEEDS = +(process.argv[2] || 12), MIN = +(process.argv[3] || 60), dir = mkdtempSync(join(tmpdir(), "td-hour-"));
const runs = await Promise.all(Array.from({ length: SEEDS }, (_, i) => new Promise((ok, no) => {
  const file = join(dir, i + ".json");
  spawn(process.execPath, [join(root, "scripts/career.mjs"), "200", "1", "0"], { cwd: root, stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, CAREER_HOUR: String(MIN), CAREER_SEED: String(i + 1), CAREER_JSON: file } })
    .on("close", code => code ? no(new Error("seed " + (i + 1) + " stopped with exit " + code)) : ok(JSON.parse(readFileSync(file, "utf8"))));
})));
rmSync(dir, { recursive: true, force: true });
const red = [], longest = [], wins = [], runsLost = [];
for (const r of runs) {
  const news = r.news.filter(([, m]) => m <= MIN), stops = [0, ...news.map(q => q[1]), MIN], gaps = stops.slice(1).map((m, i) => ({ gap: m - stops[i], from: stops[i], to: m })).sort((a, b) => b.gap - a.gap);
  const win = r.races.find(q => q[2] === 1); let lost = 0, worst = 0; for (const q of r.races) { lost = q[2] === 1 ? 0 : lost + 1; worst = Math.max(worst, lost); }
  console.log(`Seed ${r.seed}: ${r.races.length} races, Rank ${r.rank}, first win at minute ${win ? win[0].toFixed(0) : "never"}, ${r.races.filter(q => q[2] === 1).length} wins, ${worst} losses in a row at most. Longest with nothing new: ${gaps.slice(0, 4).map(g => `${g.gap.toFixed(1)} min (${g.from.toFixed(0)} to ${g.to.toFixed(0)})`).join(", ")}`);
  runsLost.push(worst); if (worst > LOST) red.push(`seed ${r.seed}: ${worst} races in a row without a win (${LOST} at most)`);
  longest.push(gaps[0].gap); wins.push(win ? win[0] : Infinity);
  if (!(gaps[0].gap <= GAP)) red.push(`seed ${r.seed}: ${gaps[0].gap.toFixed(1)} minutes with nothing new, from minute ${gaps[0].from.toFixed(0)} (${GAP} at most)`);
  if (!(win && win[0] <= WIN)) red.push(`seed ${r.seed}: the first win came at minute ${win ? win[0].toFixed(0) : "never"} (${WIN} at the latest)`);
  if (r === runs[0]) {
    console.log("  Places: " + r.races.map(q => `${q[1]} ${q[2]}`).join(", "));
    const by = {}; for (const [k, m] of news) (by[m.toFixed(0)] ||= []).push(k); console.log("  New by the minute: " + Object.entries(by).map(([m, k]) => m + ": " + k.join(" + ")).join(" | "));
  }
}
if (red.length) { console.log("\n✖ " + red.join("\n✖ ")); process.exit(1); }
console.log(`\n✔ The first ${MIN} minutes on ${SEEDS} seeds: the longest with nothing new is ${Math.max(...longest).toFixed(1)} minutes (${GAP} at most), the latest first win at minute ${Math.max(...wins).toFixed(0)} (${WIN} at the latest), the most races in a row without a win ${Math.max(...runsLost)} (${LOST} at most).`);
