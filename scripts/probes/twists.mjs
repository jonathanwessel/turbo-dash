// How each crazy race (v1.61, src/crazy.js) compares with the same race without it: wins in 100, the middle place, coins from the road and seconds.
// One process per twist, side by side (about a minute). It is where TWISTS' pace numbers come from.
//   node scripts/probes/twists.mjs [races each] [bot,bot] [pace,pace]   -> each twist at these paces instead of its own
import { spawn } from "node:child_process"; import { availableParallelism } from "node:os";
import { pinRaces, runRace } from "../racebot.mjs"; import { CARS, TRACKS } from "../../src/data.js"; import { DOUBLES, TWISTS } from "../../src/crazy.js"; import { rng } from "../../src/physics-common.js";
const [n = "30", bots = "new,kid", paces = "own", one] = process.argv.slice(2);
// garages of Rank 8 to 12, each on roads it wins and on ones it almost wins
const CASES = [["shark", 3, ["farm", "fair", "snow"]], ["champX", 3, ["river", "autumn", "candy"]], ["champX", 5, ["night", "lava", "space"]]];
if (one === undefined) {
  const jobs = ["", ...(process.env.TWO ? DOUBLES : TWISTS).flatMap(q => paces.split(",").map(p => q.id + "@" + p))], out = {}; let k = 0;
  await Promise.all(Array.from({ length: Math.min(jobs.length, availableParallelism() - 4) }, async () => { while (k < jobs.length) { const id = jobs[k++]; out[id] = await new Promise((ok, no) => { let s = ""; const p = spawn(process.execPath, [import.meta.filename, n, bots, paces, id || "-"]); p.stdout.on("data", d => s += d); p.stderr.pipe(process.stderr); p.on("close", c => c ? no(new Error(id + " stopped")) : ok(JSON.parse(s))); }); } }));
  for (const b of bots.split(",")) for (const id of jobs) { const q = out[id][b]; console.log(`${b} ${(id || "plain").padEnd(11)} wins ${q.win.toFixed(0).padStart(3)} in 100, place ${q.place.toFixed(1)}, coins ${q.coins.toFixed(0)}, ${q.time.toFixed(1)} s, by case ${q.by.join(" ")}`); }
} else {
  const res = {}, [tw, pace] = one.split("@"); if (pace && pace !== "own") [...TWISTS, ...DOUBLES].find(q => q.id === tw).pace = +pace;
  for (const bot of bots.split(",")) { const all = [], by = [];
    for (const [car, up, tracks] of CASES) for (const t of tracks) { const w = [], c = CARS.find(x => x.id === car), T = TRACKS.find(x => x.id === t); if (!c || !T) throw new Error("no " + car + " or " + t);
      for (let i = 0; i < +n; i++) { Math.random = rng(i * 131 + 7); pinRaces(i); w.push(runRace(T, c, { engine: up, turbo: up, tires: up, magnet: up }, "normal", bot, {}, 0, null, false, null, null, null, { crazy: one === "-" ? null : tw })); }
      by.push(Math.round(100 * w.filter(r => r.place === 1).length / w.length)); all.push(...w); }
    const m = f => all.reduce((a, r) => a + f(r), 0) / all.length; res[bot] = { win: 100 * m(r => r.place === 1 ? 1 : 0), place: m(r => r.place), coins: m(r => r.coins), time: m(r => r.time), by }; }
  console.log(JSON.stringify(res));
}
