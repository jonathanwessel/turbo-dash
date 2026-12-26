// Pictures of what a new player sees, in order, from an empty save (M12, "Fresh eyes on the first hour"). It taps the button on top as a child does: the green or big
// one of the card that is up. A race is ended by its result card, with the places the first hour's bot gets. One process per size, side by side, each on its own port:
//   PORT=5230 node scripts/probes/first-screens.mjs <folder> 1280x800
import { chromium } from "../cdp.mjs"; import { spawn, spawnSync } from "node:child_process"; import { mkdirSync, writeFileSync } from "node:fs"; import { resolve } from "node:path";
const dir = resolve(import.meta.dirname, "../.."), U = `http://127.0.0.1:${process.env.PORT}/`, wait = ms => new Promise(r => setTimeout(r, ms)), [out, size] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const v = spawn(process.execPath, [dir + "/node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", process.env.PORT, "--strictPort"], { cwd: dir, stdio: "ignore" });
for (let i = 0; i < 100; i++) { try { if ((await fetch(U)).ok) break; } catch {} await wait(200); }
const b = await chromium.launch(); let n = 0;
try {
  const [width, height] = size.split("x").map(Number), p = await b.newPage({ viewport: { width, height } }); await p.goto(U); await wait(3000);
  const seen = new Set(), up = () => p.evaluate(`[...document.querySelectorAll(".screen:not([hidden])")].map(e => e.id).join("+") || "race"`);
  const shot = async name => { const png = await p.screenshot(); if (png) writeFileSync(`${out}/${size}-${String(++n).padStart(2, "0")}-${name}.png`, png); console.log(n, name, await up()); };
  // the topmost button that a finger can reach, by name: the first of these that is on screen and on top
  const tap = sels => p.evaluate(`(() => { for (const s of ${JSON.stringify(sels)}) for (const e of document.querySelectorAll(s)) { const r = e.getBoundingClientRect(); if (!r.width) continue; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (t && (e === t || e.contains(t))) { e.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })); return s; } } return ""; })()`);
  const CARDS = [".screen.dim:not([hidden]) .big-btn.go", ".screen.dim:not([hidden]) .big-btn"];
  const cards = async () => { for (let i = 0; i < 8; i++) { const u = await up(), last = u.split("+").pop(); if (last === "s-result" || !(await p.evaluate(`!!document.querySelector(".screen.dim:not([hidden]):not(#s-result)")`))) return; if (!seen.has(u)) { seen.add(u); await shot(u.replaceAll("+", "_")); } if (last === "s-name") { await p.evaluate(`(() => { const i = document.getElementById("name-in"); i.value = "Racer"; i.dispatchEvent(new Event("input", { bubbles: true })); })()`); await tap(["#name-ok"]); await wait(900); continue; }
    if (!(await tap(CARDS))) return; await wait(900); } };
  const result = async (place, name) => { await p.evaluate(`(() => { const o = [1,2,3,4,5]; o.splice(${place - 1}, 0, 0); __td.showResult({ place: ${place}, coins: 60, time: 43, stats: { stunts: 1, turbos: 2, bams: 1, powers: 1, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: o }); })()`); await wait(1200); await shot(name + "-pick"); await tap([".chest"]); await wait(2300); await cards(); await wait(500); await shot(name); };
  await shot("title"); await tap(["#s-title .big-btn"]); await wait(1200); await cards();
  await shot("after-play");
  const places = [4, 5, 3, 1, 1, 2, 1];
  for (const [i, pl] of places.entries()) {
    if ((await up()).includes("s-hub")) { await tap(['[data-go="race"]']); await wait(1200); await cards(); await shot("tracks"); }
    if ((await up()) !== "race") { await tap([".track-card:not(.locked)"]); await wait(1200); await cards(); }
    if ((await up()) !== "race") throw new Error("race " + (i + 1) + " did not start: " + await up());
    if (!i) { await wait(1500); await shot("race1-start"); } await wait(i ? 1500 : 7000); await shot(`race${i + 1}-${await p.evaluate("__td.race.track?.id")}`);
    await result(pl, `result${i + 1}-place${pl}`);
    if (i < places.length - 1) { await tap(["#btn-way", "#btn-next", "#btn-again"]); await wait(1200); await cards(); }
  }
  await tap(["#btn-home"]); await wait(1500); await cards(); await shot("hub");
  for (const go of ["race", "garage", "rank", "trophy", "gift", "lab", "school", "missions"]) { await tap([`[data-go="${go}"]`]); await wait(1600); if (go === "gift") await shot("room-gift-card"); await cards(); await shot("room-" + go); await tap([".screen:not([hidden]) [data-back]"]); await wait(900); await cards(); }
} finally { await b.close(); spawnSync("taskkill", ["/pid", String(v.pid), "/T", "/F"], { stdio: "ignore" }); }
