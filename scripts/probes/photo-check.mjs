// 📷 v1.80 the sweep's own photo steps (window.__photoCheck in src/dev/audit.js) alone at one size, in under a minute. The full sweep takes 25 to say the same.
//   PORT=5280 node scripts/probes/photo-check.mjs 800x1280 [folder of another copy of the game]
import { chromium } from "../cdp.mjs"; import { spawn, spawnSync } from "node:child_process"; import { resolve } from "node:path";
const dir = resolve(import.meta.dirname, "../.."), [size, from = dir] = process.argv.slice(2), U = `http://127.0.0.1:${process.env.PORT}/`, wait = ms => new Promise(r => setTimeout(r, ms)), [width, height] = size.split("x").map(Number);
const v = spawn(process.execPath, [dir + "/node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", process.env.PORT, "--strictPort"], { cwd: from, stdio: "ignore" });
for (let i = 0; i < 100; i++) { try { if ((await fetch(U)).ok) break; } catch {} await wait(200); }
const b = await chromium.launch(); try { const p = await b.newPage({ viewport: { width, height } }); await p.goto(U); for (let i = 0; i < 100 && !(await p.evaluate("!!window.__td && !!window.__photoCheck && !!window.__mid")); i++) await wait(200); await wait(500);
  const r = JSON.parse(await p.evaluate("(async () => { Object.assign(__td.S, __mid()); __td.goHub(); const out = await __photoCheck(); return JSON.stringify(out); })()"));
  const bad = Object.entries(r).filter(([, x]) => x.length); console.log(size, bad.length ? "✖ " + JSON.stringify(Object.fromEntries(bad)) : "ok"); if (bad.length) process.exitCode = 1;
} finally { await b.close(); spawnSync("taskkill", ["/pid", String(v.pid), "/T", "/F"], { stdio: "ignore" }); }
