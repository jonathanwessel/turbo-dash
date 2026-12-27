// 🧱 How often each early Earth track is won, by garage and by driver (M13, 2026-12-26). Every garage races every track N times on the same luck, split over child
// processes by garage, so it takes seconds.   node scripts/probes/newcomer-wall.mjs [races] [bots]     e.g. 60 new,kid
// One line for each garage: wins in 100 on each track, the middle place in ( ), and how many seconds behind the winner the middle lost race was (v1.58).
// WALL_GARAGES="bolt:111 bolt:211" reads garages one upgrade apart (engine, turbo, tires, no magnet): a level here is four things bought at once.
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { CARS, TRACKS } from "../../src/data.js";
import { rng } from "../../src/physics-common.js";
import { pinRaces, runRace } from "../racebot.mjs";
const IDS = (process.env.WALL_TRACKS || "beach farm desert fair pirate snow autumn river candy night factory lava").split(" "), DIFF = process.env.WALL_DIFF || "normal";
const G = process.env.WALL_GARAGES ? process.env.WALL_GARAGES.split(" ").map(g => g.split(":")) : [["zippy", 2], ["bolt", 1], ["bolt", 2], ["monster", 0], ["monster", 1], ["monster", 2], ["monster", 3], ["shark", 1], ["shark", 3]];
const upsOf = l => typeof l === "string" ? { engine: +l[0], turbo: +l[1], tires: +l[2], magnet: 0 } : { engine: l, turbo: l, tires: l, magnet: l };
const N = +(process.argv[2] || 60), BOTS = (process.argv[3] || "new,kid").split(",");
if (process.env.WALL_ONE) {
  const [bot, gi] = process.env.WALL_ONE.split(":"), [id, l] = G[gi], car = CARS.find(c => c.id === id), out = [];
  for (const t of IDS) {
    const places = [], behind = [];
    for (let k = 0; k < N; k++) { Math.random = rng(k * 7919 + 17); pinRaces(k * 13 + 1); const r = runRace(TRACKS.find(q => q.id === t), car, upsOf(l), DIFF, bot); places.push(r.place); if (r.place > 1) behind.push(r.behind); }
    out.push(`${String(Math.round(100 * places.filter(p => p === 1).length / N)).padStart(3)} (${places.sort((a, b) => a - b)[N >> 1]}) ${behind.length ? behind.sort((a, b) => a - b)[behind.length >> 1].toFixed(1) : "-"}`);
  }
  console.log(`${bot} ${id} ${l}`.padEnd(16) + out.map(q => q.padEnd(13)).join(""));
} else {
  const jobs = BOTS.flatMap(b => G.map((_, i) => b + ":" + i)), out = {}; let next = 0;
  await Promise.all(Array.from({ length: Math.min(jobs.length, Math.max(2, availableParallelism() - 4)) }, async () => { while (next < jobs.length) { const j = jobs[next++]; out[j] = await new Promise((ok, no) => {
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url), String(N)], { env: { ...process.env, WALL_ONE: j }, stdio: ["ignore", "pipe", "inherit"] }); let s = "";
    p.stdout.on("data", d => s += d); p.on("close", c => c ? no(new Error(j + " exit " + c)) : ok(s)); }); } }));
  console.log(`${DIFF}, ${N} races each`.padEnd(16) + "\n" + "".padEnd(16) + IDS.map(q => q.padEnd(13)).join("")); for (const j of jobs) process.stdout.write(out[j]);
}
