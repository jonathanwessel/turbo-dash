// How long the audit's steps take at one size (v1.53), so a sweep near its time limit is seen before it is over it. Prints the total, each
// save's share and the slowest steps. SECS stops it early and prints what has run.
//   PORT=5230 node scripts/probes/audit-time.mjs 1280x800 [SECS] [PART]
// PART is one of the sweep's parts (v1.76), and then the steps at each eighth of its time are printed too, to see where it can be cut in two.
import { chromium } from "../cdp.mjs"; import { spawn, spawnSync } from "node:child_process"; import { resolve } from "node:path";
const dir = resolve(import.meta.dirname, "../.."), U = `http://127.0.0.1:${process.env.PORT}/`, wait = ms => new Promise(r => setTimeout(r, ms)), [size, secs = "900", part = ""] = process.argv.slice(2);
const v = spawn(process.execPath, [dir + "/node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", process.env.PORT, "--strictPort"], { cwd: dir, stdio: "ignore" });
for (let i = 0; i < 100; i++) { try { if ((await fetch(U)).ok) break; } catch {} await wait(200); }
const b = await chromium.launch(); try {
  const [width, height] = size.split("x").map(Number), p = await b.newPage({ viewport: { width, height } }); await p.goto(U); await wait(3000);
  await p.evaluate(`(window.__T = [[0, "start"]], window.__t0 = performance.now(), window.__collect = k => { __T.push([performance.now() - __t0, k]); }, window.__D = null, __sweepAll(${part ? JSON.stringify(part) : ""}).then(r => { __D = r; }, e => { __D = { failed: String(e) }; }), true)`);
  const t = Date.now(); let done = null; while (!done && Date.now() - t < +secs * 1000) { await wait(2000); done = await p.evaluate("window.__D"); }
  const T = await p.evaluate("window.__T"), d = T.slice(1).map((q, i) => [q[0] - T[i][0], q[1], q[0]]);
  const starts = T.filter(q => q[1] === "s-title").map(q => (q[0] / 1000).toFixed(0));
  console.log(`${size}: ${done ? "done" : "stopped"} after ${((Date.now() - t) / 1000).toFixed(0)} s, ${d.length} steps, a save starts at ${starts.join(", ")} s, the last step ${T.at(-1)[1]} at ${(T.at(-1)[0] / 1000).toFixed(0)} s`);
  console.log("slowest: " + [...d].sort((a, b) => b[0] - a[0]).slice(0, 14).map(q => `${q[1]} ${(q[0] / 1000).toFixed(1)}`).join(", "));
  if (part) console.log("eighths: " + [1, 2, 3, 4, 5, 6, 7].map(k => T.find(q => q[0] >= T.at(-1)[0] * k / 8)).map(q => `${q[1]} at ${(q[0] / 1000).toFixed(0)} s`).join(", "));
  const mine = d.filter(q => /surprise/.test(q[1])); console.log(`surprise steps: ${mine.length}, ${(mine.reduce((a, q) => a + q[0], 0) / 1000).toFixed(1)} s`);
  if (part) console.log("tips seen: " + await p.evaluate("Object.keys(JSON.parse(localStorage.getItem(\"turbodash.tips\") || \"{}\")).join(\" \")"));   // v1.76
  if (done) console.log(Object.keys(done).length ? JSON.stringify(done).slice(0, 900) : "no problem found");
} finally { await b.close(); spawnSync("taskkill", ["/pid", String(v.pid), "/T", "/F"], { stdio: "ignore" }); }
