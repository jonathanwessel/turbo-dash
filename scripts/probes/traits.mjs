// 🏆 What a car's trait is worth on each track beyond the Best rule (2026-12-25): every car without a power is raced as Fast, Grippy
// and Tough (+3, no Lab) and its time x the rule's pace is compared. Prints the mean over the cars, and the spread from car to car.
//   node scripts/probes/traits.mjs [world, default all] [races, default 12]
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { CARS, TRACKS } from "../../src/data.js";
import { rng } from "../../src/physics-common.js";
const [, , world = "all", races = "12", only] = process.argv, KINDS = ["fast", "grippy", "tough"];
if (only) {
  const { pinRaces, runRace } = await import("../racebot.mjs"), { paceOn } = await import("../../src/best.js");
  const t = TRACKS.find(x => x.id === only), rows = [];
  for (const c0 of CARS.filter(c => !c.perk)) for (const n of [1, 3, 5]) {
    const u = { engine: n, turbo: n, tires: n, magnet: 0 };
    rows.push(KINDS.map(trait => { const c = { ...c0, trait }; let s = 0; for (let k = 0; k < +races; k++) { pinRaces(k); Math.random = rng(3000 + k); s += runRace(t, c, u, "normal", "kid", {}, 0, null, true).time; } return 1 / (s * paceOn(c, u, t)); }));
  }
  const cmp = (a, b) => { const v = rows.map(r => r[a] / r[b] - 1), m = v.reduce((x, y) => x + y) / v.length; return [m, Math.sqrt(v.reduce((x, y) => x + (y - m) ** 2, 0) / v.length)].map(x => +(100 * x).toFixed(2)); };
  console.log("json " + JSON.stringify({ gt: cmp(1, 2), gf: cmp(1, 0), ft: cmp(0, 2) }));
} else {
  const tracks = TRACKS.filter(t => world === "all" || t.world === world), todo = [...tracks], got = {};
  await Promise.all(Array.from({ length: 12 }, async () => { for (let t; (t = todo.shift());) await new Promise(done => {
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url), world, races, t.id]); let out = "";
    p.stdout.on("data", d => out += d); p.stderr.on("data", d => out += d);
    p.on("close", () => { const m = out.match(/^json (.*)$/m); got[t.id] = m ? JSON.parse(m[1]) : null; if (!m) console.log(out); done(); }); }); }));
  for (const t of tracks) { const g = got[t.id], f = ([m, s]) => `${m.toFixed(1).padStart(5)}% ±${s.toFixed(1)}`; if (g) console.log(`${t.world.padEnd(8)} ${t.id.padEnd(11)} ${(t.kind || "").padEnd(7)} grippy over tough ${f(g.gt)}   grippy over fast ${f(g.gf)}   fast over tough ${f(g.ft)}`); }
}
