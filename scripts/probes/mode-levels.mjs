// 💥 🚚 v1.74 what each twist is worth in Last Car Out and the Coin Truck, in levels: the kid bot goes up and down the levels as a player does, plain and with each twist, and the probe prints
// how much higher (or lower) it settles with the twist. src/mode-crazy.js holds these numbers. The levels here have no top and no floor, so a twist's worth is not cut off.
// One process for each mode and world, side by side.
//   node scripts/probes/mode-levels.mjs [races a twist, default 240] [knock,chase] [world,world]
import { spawn } from "node:child_process";
import { TRACKS } from "../../src/data.js"; import { singlesIn } from "../../src/crazy.js"; import { KNOCK, levelDiff } from "../../src/knock.js"; import { CHASE } from "../../src/chase.js";
import { rng, strSeed } from "../../src/physics-common.js"; import { BOSSES, garagesOf } from "../boss-garages.mjs"; import { pinRaces, runRace } from "../racebot.mjs";
const [n = "240", modes = "knock,chase", worlds = "", one] = process.argv.slice(2), N = +n;
if (!one) {
  await Promise.all(modes.split(",").flatMap(m => BOSSES.map(b => b.world).filter(w => !worlds || worlds.split(",").includes(w)).map(w => new Promise(ok => { let s = ""; const p = spawn(process.execPath, [import.meta.filename, n, m, w, "1"]); p.stdout.on("data", d => s += d); p.stderr.pipe(process.stderr); p.on("close", () => { console.log(s.trimEnd()); ok(); }); }))));
} else {
  const b = BOSSES.find(q => q.world === worlds), G = garagesOf(b), open = TRACKS.filter(t => t.world === worlds && !t.season), keep = Math.random;
  const settle = (g, twist, lvl) => { let sum = 0, k2 = 0, win = 0, sub = 0; const skip = N / 4 | 0;
    for (let k = 0; k < N + skip; k++) { const t = open[k % open.length]; Math.random = rng(strSeed(modes + twist + t.id) + k * 977 + 5); pinRaces(k * 13 + 1);
      const r = runRace(t, g.car, g.ups, "normal", "kid", g.lab, 0, null, false, null, null, null, { [modes]: { diff: Math.max(0, levelDiff(lvl)) }, crazy: twist });
      if (k >= skip) { sum += lvl; k2++; win += r.place === 1; sub += modes === "chase" ? r.bumps : r.place; } lvl += modes === "chase" ? (r.bumps >= CHASE.bumps ? 1 : -1) : r.place === 1 ? 1 : r.place > 2 ? -1 : 0; }
    Math.random = keep; return { lvl: sum / k2, win: 100 * win / k2, sub: sub / k2 }; };
  const base = Object.fromEntries(["first", "last"].map(k => [k, settle(G[k], null, 30)]));
  console.log(`${modes} ${worlds}: plain settles at level ${base.first.lvl.toFixed(0)} (${G.first.car.name}, ${base.first.win.toFixed(0)}% won) and ${base.last.lvl.toFixed(0)} (${G.last.car.name}, ${base.last.win.toFixed(0)}% won)`);
  for (const q of singlesIn(worlds)) { const r = ["first", "last"].map(k => [settle(G[k], q.id, base[k].lvl), base[k]]); console.log(`  ${q.id.padEnd(9)} ${r.map(([a, c]) => `${a.lvl - c.lvl >= 0 ? "+" : ""}${(a.lvl - c.lvl).toFixed(1)} (${a.win.toFixed(0)}%, ${a.sub.toFixed(1)})`).join("   ")}`); }
}
