// 💥 🚚 v1.74 are the crazy races of Last Car Out and the Coin Truck (src/mode-crazy.js) as close as the plain ones? The kid bot finds the level it holds with plain races, then races each
// twist on that level. One process for each mode and world, side by side.
//   node scripts/modecrazy.mjs                      -> the gate (in npm run check): with the garage that meets each world's boss and with the last one, every twist is won at least LOW and at most HIGH
//                                                      times in 100, and within NEAR of the plain races. A close call is raced 400 more times before it is red
//   node scripts/modecrazy.mjs [races] [knock,chase] [world,world]
import { spawn } from "node:child_process";
import { TRACKS } from "../src/data.js"; import { KNOCK, levelDiff } from "../src/knock.js"; import { CHASE } from "../src/chase.js"; import { EASE, modeTwists } from "../src/mode-crazy.js";
import { rng, strSeed } from "../src/physics-common.js"; import { BOSSES, garagesOf } from "./boss-garages.mjs"; import { pinRaces, runRace } from "./racebot.mjs";
const [n = "100", modes = "knock,chase", worlds = "", one] = process.argv.slice(2), N = +n, LOW = 10, HIGH = 80, NEAR = 25, MORE = 400, SETTLE = 160;
if (!one) {
  const all = await Promise.all(modes.split(",").flatMap(m => BOSSES.map(b => b.world).filter(w => !worlds || worlds.split(",").includes(w)).map(w => new Promise(ok => { let s = ""; const p = spawn(process.execPath, [import.meta.filename, n, m, w, "1"], { stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", d => s += d); p.on("close", c => { console.log(s.trimEnd()); ok([c, +/(\d+) twists read, (\d+) off/.exec(s)?.[1] || 0, +/worst (\d+)/.exec(s)?.[1] || 0]); }); }))));
  const read = all.reduce((a, q) => a + q[1], 0), want = modes.split(",").reduce((a, m) => a + BOSSES.filter(b => !worlds || worlds.split(",").includes(b.world)).reduce((k, b) => k + modeTwists(b.world).length, 0), 0);
  if (all.some(q => q[0]) || read !== want) { console.log(`\n✖ a crazy race is too hard or too easy on its level (${read} of ${want} twists read)`); process.exit(1); }
  console.log(`\n✔ ${read} twists: each is won ${LOW} to ${HIGH} times in 100 on the level the bot holds with plain races. The farthest from the plain races is ${Math.max(...all.map(q => q[2]))} in 100 (${NEAR} allowed)`);
} else {
  const b = BOSSES.find(q => q.world === worlds), G = garagesOf(b), open = TRACKS.filter(t => t.world === worlds && !t.season), keep = Math.random; let red = 0, read = 0, worst = 0;
  const go = (g, lvl, twist, k) => { const t = open[k % open.length], add = twist && EASE[modes][worlds]?.[twist] || 0; Math.random = rng(strSeed(modes + twist + t.id) + k * 977 + 5); pinRaces(k * 13 + 1);
    const r = runRace(t, g.car, g.ups, "normal", "kid", g.lab, 0, null, false, null, null, null, { [modes]: { diff: Math.max(0, levelDiff(lvl + add)) }, crazy: twist }); Math.random = keep; return r; };
  const wins = (g, lvl, twist, m, from = 0) => { let w = 0; for (let k = from; k < from + m; k++) w += go(g, lvl, twist, k).place === 1; return w; };
  const at = {}; for (const k of ["first", "last"]) { let lvl = 45, sum = 0, m = 0; for (let i = 0; i < SETTLE; i++) { const r = go(G[k], lvl, null, i); if (i >= SETTLE / 2) { sum += lvl; m++; } lvl = Math.max(1, Math.min(KNOCK.max, lvl + (r.place === 1 ? 1 : modes === "knock" && r.place === 2 ? 0 : -1) * (i < 40 ? 2 : 1))); } const L = sum / m;   // not a whole level: rounded, the plain races were won 69 times in 100 on one and 50 on the next
    at[k] = { lvl: L, plain: 100 * wins(G[k], L, null, 300, 5000) / 300 }; }
  console.log(`${modes} ${worlds}: ${["first", "last"].map(k => `${G[k].car.name} holds level ${at[k].lvl.toFixed(1)} and wins ${at[k].plain.toFixed(0)} in 100`).join(", ")}`);
  for (const q of modeTwists(worlds)) { const notes = [], row = ["first", "last"].map(k => { const { lvl, plain } = at[k]; let w = 100 * wins(G[k], lvl, q.id, N) / N; const off = () => w < LOW || w > HIGH || Math.abs(w - plain) > NEAR; if (off()) { const was = w; w = (was * N + 100 * wins(G[k], lvl, q.id, MORE, N)) / (N + MORE); notes.push(`${k} raced again: ${Math.round(was)} is ${w.toFixed(1)}${off() ? " ✖" : ""}`); red += off(); } worst = Math.max(worst, Math.round(Math.abs(w - plain))); return String(Math.round(w)).padStart(4); }); read++; console.log(`  ${q.id.padEnd(9)}${row.join("")}  ${notes.join(", ")}`); }
  console.log(`  ${read} twists read, ${red} off, worst ${worst}`); if (red) process.exitCode = 1;
}
