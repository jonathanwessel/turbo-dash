// Some audit steps at one screen size, in about a minute (v1.45): a change to a card is tried here at every size it can touch before
// the full sweep, which found two such faults only after 25 minutes each. One process per size, side by side, each on its own port:
//   PORT=5201 node scripts/probes/sizes.mjs s-tracks,s-tracks:boss-lock 1000x448
import { chromium } from "../cdp.mjs"; import { spawn, spawnSync } from "node:child_process"; import { resolve } from "node:path";
const dir = resolve(import.meta.dirname, "../.."), U = "http://127.0.0.1:" + process.env.PORT + "/", wait = ms => new Promise(r => setTimeout(r, ms)), [steps, ...sizes] = process.argv.slice(2);
if (sizes.length !== 1) { console.log("✖ one size per process: a second page in one browser runs hidden and hangs"); process.exit(1); }
const v = spawn(process.execPath, [dir + "/node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", process.env.PORT, "--strictPort"], { cwd: dir, stdio: "ignore" });
for (let i = 0; i < 100; i++) { try { if ((await fetch(U)).ok) break; } catch {} await wait(200); }
const b = await chromium.launch(); try { await Promise.all(sizes.map(async z => { const [width, height] = z.split("x").map(Number), p = await b.newPage({ viewport: { width, height } }); await p.goto(U); await wait(3000);
  const r = await p.evaluate(`(async () => { const out = {}, keep = JSON.stringify(__td.S); for (const s of ["now", "mid", "earth"]) { Object.assign(__td.S, JSON.parse(keep), s === "mid" ? __mid() : {}, s === "earth" ? {} : { rank: 50, world: "jungle" }); __td.S.research = { ...__td.S.research, mudTires: 1 }; __td.goHub(); const r = await __sweep(${JSON.stringify(steps.split(","))}); for (const k in r) out[s + " " + k] = r[k]; } return out; })()`);
  console.log(z, Object.keys(r).length ? JSON.stringify(r).slice(0, 500) : "ok"); })); } finally { await b.close(); spawnSync("taskkill", ["/pid", String(v.pid), "/T", "/F"], { stdio: "ignore" }); }
