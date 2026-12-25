// ⏱️ The first hour of a new save (M12, v1.52), by the minute: a newcomer bot plays one sitting on six seeds, and this prints its races, the minute
// of each new thing, and the longest stretch with nothing new.
//   node scripts/first-hour.mjs           -> 6 seeds, 60 minutes (a few seconds)
//   node scripts/first-hour.mjs 12 30     -> 12 seeds, 30 minutes
// New here: a track, car, pet, paint, boss or sticker, and what a Racer Rank opens. A first card, a first upgrade and an easier or harder race are not
// counted, so a stretch can feel shorter than it reads. School laps and Main Street are left out: a new player may never tap them.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
const root = resolve(import.meta.dirname, ".."), SEEDS = +(process.argv[2] || 6), MIN = +(process.argv[3] || 60), dir = mkdtempSync(join(tmpdir(), "td-hour-"));
const runs = await Promise.all(Array.from({ length: SEEDS }, (_, i) => new Promise((ok, no) => {
  const file = join(dir, i + ".json");
  spawn(process.execPath, [join(root, "scripts/career.mjs"), "200", "1", "0"], { cwd: root, stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, CAREER_HOUR: String(MIN), CAREER_SEED: String(i + 1), CAREER_JSON: file } })
    .on("close", code => code ? no(new Error("seed " + (i + 1) + " stopped with exit " + code)) : ok(JSON.parse(readFileSync(file, "utf8"))));
})));
rmSync(dir, { recursive: true, force: true });
for (const r of runs) {
  const news = r.news.filter(([, m]) => m <= MIN), stops = [0, ...news.map(q => q[1]), MIN], gaps = stops.slice(1).map((m, i) => ({ gap: m - stops[i], from: stops[i], to: m })).sort((a, b) => b.gap - a.gap);
  const win = r.races.find(q => q[2] === 1); let lost = 0, worst = 0; for (const q of r.races) { lost = q[2] === 1 ? 0 : lost + 1; worst = Math.max(worst, lost); }
  console.log(`Seed ${r.seed}: ${r.races.length} races, Rank ${r.rank}, first win at minute ${win ? win[0].toFixed(0) : "never"}, ${r.races.filter(q => q[2] === 1).length} wins, ${worst} losses in a row at most. Longest with nothing new: ${gaps.slice(0, 4).map(g => `${g.gap.toFixed(1)} min (${g.from.toFixed(0)} to ${g.to.toFixed(0)})`).join(", ")}`);
  if (r === runs[0]) {
    console.log("  Places: " + r.races.map(q => `${q[1]} ${q[2]}`).join(", "));
    const by = {}; for (const [k, m] of news) (by[m.toFixed(0)] ||= []).push(k); console.log("  New by the minute: " + Object.entries(by).map(([m, k]) => m + ": " + k.join(" + ")).join(" | "));
  }
}
