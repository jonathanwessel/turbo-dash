// Pictures of a race's countdown (3, then GO!) at some sizes, in half a minute (v1.78): is the big word clear of the player's car and of the faces on the start grid?
//   PORT=5230 node scripts/probes/go.mjs <folder> 360x740 740x360
import { chromium } from "../cdp.mjs"; import { spawn, spawnSync } from "node:child_process"; import { mkdirSync, writeFileSync } from "node:fs"; import { resolve } from "node:path";
const dir = resolve(import.meta.dirname, "../.."), U = `http://127.0.0.1:${process.env.PORT}/`, wait = ms => new Promise(r => setTimeout(r, ms)), [out, ...sizes] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const v = spawn(process.execPath, [dir + "/node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", process.env.PORT, "--strictPort"], { cwd: dir, stdio: "ignore" });
for (let i = 0; i < 100; i++) { try { if ((await fetch(U)).ok) break; } catch {} await wait(200); }
const b = await chromium.launch(); try {
  for (const z of sizes) { const [width, height] = z.split("x").map(Number), p = await b.newPage({ viewport: { width, height } }); await p.goto(U); for (let i = 0; i < 100 && !(await p.evaluate("!!window.__td && !!window.__mid")); i++) await wait(200); await wait(500);
    await p.evaluate(`(() => { Object.assign(__td.S, __mid(), { world: "earth", gifts: { n: 0, quiet: 0 } }); __td.goHub(); __td.startRace(__td.TRACKS.find(t => t.id === "farm")); return true; })()`);
    for (const word of ["3", "GO!"]) { let ok = false; for (let i = 0; i < 120 && !ok; i++) { await wait(50); ok = await p.evaluate(`!document.getElementById("countdown").hidden && document.getElementById("countdown").textContent === ${JSON.stringify(word)}`); } await wait(350); const png = await p.screenshot(); writeFileSync(`${out}/go-${z}-${word === "3" ? 3 : "go"}.png`, png); console.log(z, word, ok ? "ok" : "✖ never showed"); if (!ok) process.exitCode = 1; } }
} finally { await b.close(); spawnSync("taskkill", ["/pid", String(v.pid), "/T", "/F"], { stdio: "ignore" }); }
