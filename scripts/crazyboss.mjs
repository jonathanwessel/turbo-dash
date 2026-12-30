// 👑 v1.73 how fast a crazy boss is (src/boss-crazy.js): the kid bot's wins in 100 against each boss with each of his twists, for the three garages of scripts/boss-garages.mjs.
// One process per boss, side by side (half a minute).
//   node scripts/crazyboss.mjs                                 -> the gate (in npm run check, M16's target): on the garage that meets him the bot wins 40 to 90 in 100 of every twist, and at least
//                                                                 25 in 100 with another car of that day and with the last garage. A close call is raced 400 more times before it is red
//   node scripts/crazyboss.mjs [races each] [pace,pace] [boss,boss] -> the wins at other paces, for tuning (much lower and much higher first)
import { spawn } from "node:child_process";
import { BOSSES, crazyRaces, garagesOf } from "./boss-garages.mjs"; import { BOSS_PACE, bossPace, twistsOf } from "../src/boss-crazy.js";
const [n = "100", paces = "own", ids = "", one] = process.argv.slice(2), LOW = 40, HIGH = 90, FLOOR = 25, MORE = 400;
if (!one) {
  const codes = await Promise.all(BOSSES.filter(b => !ids || ids.split(",").includes(b.id)).map(b => new Promise(ok => { let s = ""; const p = spawn(process.execPath, [import.meta.filename, n, paces, b.id, "1"]); p.stdout.on("data", d => s += d); p.stderr.pipe(process.stderr); p.on("close", c => { console.log(s.trimEnd()); ok([c, +/(\d+) twists read/.exec(s)?.[1] || 0]); }); })));
  if (codes.some(q => q[0])) { console.log("\n✖ a crazy boss is too hard or too easy"); process.exit(1); }
  if (paces === "own") console.log(`\n✔ ${codes.reduce((a, q) => a + q[1], 0)} twists of ${codes.length} bosses: the kid bot wins ${LOW} to ${HIGH} in 100 on the garage that meets each one, and ${FLOOR} at least on the other two`);
} else {
  const b = BOSSES.find(q => q.id === ids), G = garagesOf(b); let red = 0, read = 0; console.log(`${b.name}: first ${G.first.car.name}, other ${G.other.car.name}, last ${G.last.car.name}`);
  for (const q of twistsOf(b)) { const own = bossPace(b.id, q.id), notes = [];
    const row = paces.split(",").map(p => { BOSS_PACE[b.id][q.id] = p === "own" ? own : +p;
      const w = Object.entries(G).map(([k, g]) => { let win = 100 * crazyRaces(b, g, q.id, +n).wins / n; const out = () => k === "first" ? win < LOW || win > HIGH : win < FLOOR; if (p === "own" && out()) { const was = win; win = (was * n + 100 * crazyRaces(b, g, q.id, MORE, +n).wins) / (+n + MORE); notes.push(`${k} raced again: ${Math.round(was)} is ${win.toFixed(1)}${out() ? " ✖" : ""}`); red += out(); } return String(Math.round(win)).padStart(3); });
      return `${p === "own" ? own : p}: ${w.join(" ")}`; });
    BOSS_PACE[b.id][q.id] = own; read++; console.log(`  ${q.id.padEnd(9)} ${row.join("   ")}  ${notes.join(", ")}`); }
  console.log(`  ${read} twists read`); if (red) process.exitCode = 1;
}
