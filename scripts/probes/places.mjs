// 🏆 Every car's place over many careers (M7, v1.42): the kid bot's whole career on each seed, side by side, then one line
// per car with the seeds where it was never the best pick (and by how much it was short), and the fewest days it held
// a track on any seed. A car that holds one for only a few days has its place by luck. `npm run bots` gates the seeds.
//   node scripts/probes/places.mjs            -> seeds 1 to 12, to day 150 (Earth and the Moon, about a minute)
//   node scripts/probes/places.mjs 12 1000    -> whole careers (minutes)
// Cars no seed owns yet by the last day are left out, and named at the end.
import { spawn } from "node:child_process";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { CARS } from "../../src/data.js";

const root = resolve(import.meta.dirname, "../.."), SEEDS = +(process.argv[2] || 12), DAYS = process.argv[3] || "150";
const dir = mkdtempSync(join(tmpdir(), "td-places-")), runs = Array.from({ length: SEEDS }, (_, i) => ({ seed: i + 1, file: join(dir, i + 1 + ".json") }));
const queue = [...runs];
await Promise.all(Array.from({ length: 12 }, async () => {
  for (let r; (r = queue.shift());) {
    await new Promise(done => spawn(process.execPath, [join(root, "scripts/career.mjs"), "12", DAYS], { cwd: root, stdio: "ignore", env: { ...process.env, CAREER_SEED: String(r.seed), CAREER_JSON: r.file } }).on("close", done));
    r.out = JSON.parse(readFileSync(r.file, "utf8"));
  }
}));
rmSync(dir, { recursive: true, force: true });
const pct = x => (100 * x).toFixed(1) + "%";
let bad = 0;
const later = CARS.filter(c => runs.every(r => r.out.never.includes(c.id) && !r.out.closest[c.id]));
for (const c of CARS) {
  if (later.includes(c)) continue;
  const days = runs.map(r => r.out.placeDays[c.id] || 0), miss = runs.filter(r => r.out.never.includes(c.id));
  bad += miss.length;
  console.log(`${c.name.padEnd(24)} fewest days ${String(Math.min(...days)).padStart(4)}  days per seed ${days.join(" ")}${miss.length ? `  ✖ never on ${miss.map(r => { const g = r.out.closest[c.id]; return `seed ${r.seed} (${g ? `${pct(g.gap)} short on ${g.track} behind ${g.by}` : "not owned"})`; }).join(", ")}` : ""}`);
}
console.log(`\n${bad} misses over ${SEEDS} seeds to day ${DAYS}${later.length ? `. Not owned yet on any seed: ${later.map(c => c.name).join(", ")}` : ""}`);
