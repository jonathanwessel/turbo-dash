// Pictures of some sweep screens at some sizes, in under a minute (v1.48), so a new card is looked at before the full sweep. Each name is
// one of EXTRA's in scripts/sweep.mjs, run in the order given on the sweep's late save.
// "all" takes every one of them in the sweep's order (3 minutes), so a new step is seen not to spoil the ones after it (v1.51).
//   PORT=5210 node scripts/probes/shots.mjs <folder> s-tracks-knock,s-knocktip 740x360 1280x800
import { chromium } from "../cdp.mjs"; import { spawn, spawnSync } from "node:child_process"; import { readFileSync, mkdirSync, writeFileSync } from "node:fs"; import { resolve } from "node:path";
const dir = resolve(import.meta.dirname, "../.."), U = `http://127.0.0.1:${process.env.PORT}/`, wait = ms => new Promise(r => setTimeout(r, ms)), [out, names, ...sizes] = process.argv.slice(2);
const src = readFileSync(resolve(dir, "scripts/sweep.mjs"), "utf8"), a = src.indexOf("const tap = "), b = src.indexOf("\n};", src.indexOf("const EXTRA = {")) + 3;
const EXTRA = new Function(src.slice(a, b) + "\nreturn EXTRA;")();
mkdirSync(out, { recursive: true });
const v = spawn(process.execPath, [dir + "/node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", process.env.PORT, "--strictPort"], { cwd: dir, stdio: "ignore" });
for (let i = 0; i < 100; i++) { try { if ((await fetch(U)).ok) break; } catch {} await wait(200); }
const br = await chromium.launch();
try {
  await Promise.all(sizes.map(async z => {
    const [width, height] = z.split("x").map(Number), p = await br.newPage({ viewport: { width, height } }); await p.goto(U); await wait(2500);
    await p.evaluate(`(Object.assign(__td.S, __mid()), __td.goHub(), document.querySelector('[data-go="race"]').dispatchEvent(new MouseEvent("click", { bubbles: true })), document.getElementById("rw-ok").click(), localStorage.setItem("turbodash.tips", JSON.stringify({ traits: 1, kinds: 1, best: 1, horn: 1 })), true)`);
    for (const n of names === "all" ? Object.keys(EXTRA) : names.split(",")) { if (!(await p.evaluate(EXTRA[n]))) { process.exitCode = 1; console.log("✖", n, z, "did not open"); } await wait(+process.env.WAIT || 1300); const png = await p.screenshot(); if (png) writeFileSync(`${out}/${n}-${z}.png`, png); console.log(n, z); }
  }));
} finally { await br.close(); spawnSync("taskkill", ["/pid", String(v.pid), "/T", "/F"], { stdio: "ignore" }); }
