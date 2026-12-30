// 💥 🚚 v1.74 every crazy race of Last Car Out and the Coin Truck on one sheet, as boss-pics.mjs does it for the bosses.
//   PORT=5211 node scripts/probes/mode-pics.mjs <out.jpg> [tab|intro] [knock|chase] [world,world]
import { chromium } from "../cdp.mjs"; import { spawn, spawnSync } from "node:child_process"; import { writeFileSync } from "node:fs"; import { resolve } from "node:path";
const dir = resolve(import.meta.dirname, "../.."), U = `http://127.0.0.1:${process.env.PORT}/`, wait = ms => new Promise(r => setTimeout(r, ms)), [out, kind = "tab", mode = "knock", ids = ""] = process.argv.slice(2), [W, H] = kind === "tab" ? [600, 480] : [640, 340];
const v = spawn(process.execPath, [dir + "/node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", process.env.PORT, "--strictPort"], { cwd: dir, stdio: "ignore" });
for (let i = 0; i < 100; i++) { try { if ((await fetch(U)).ok) break; } catch {} await wait(200); }
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); await p.goto(U); await wait(2000);
  const png = await p.evaluate(`(async () => { const { drawModeTwist } = await import("/src/boss-scene.js"), { modeTwists } = await import("/src/mode-crazy.js"), { truckDef } = await import("/src/chase.js"), { BOSSES, CARS, RIVALS, TRACKS, WORLDS } = await import("/src/data.js"), W = ${W}, H = ${H};
    const cases = WORLDS.filter(w => ${JSON.stringify(ids)} === "" || ${JSON.stringify(ids)}.split(",").includes(w.id)).flatMap(w => { const open = TRACKS.filter(t => t.world === w.id && !t.season); return modeTwists(w.id).map((q, i) => [open[i % open.length], q.id]); }), cols = Math.ceil(Math.sqrt(cases.length)), k = 0.5, sheet = Object.assign(document.createElement("canvas"), { width: cols * W * k, height: Math.ceil(cases.length / cols) * H * k }), cx = sheet.getContext("2d");
    const one = ([track, id]) => { const c = Object.assign(document.createElement("canvas"), { width: W, height: H }); drawModeTwist(c.getContext("2d"), W, H, "${mode}", id, { track, me: CARS.find(c => c.id === "shark"), rivals: RIVALS, truck: truckDef() }); return c; };
    cases.forEach(one); await new Promise(r => setTimeout(r, 2500));   // the emoji pictures load at their first drawing
    cases.forEach((q, i) => { const x = (i % cols) * W * k, y = (i / cols | 0) * H * k; cx.drawImage(one(q), x, y, W * k, H * k); cx.strokeStyle = "#fff"; cx.strokeRect(x, y, W * k, H * k); if (${kind === "tab"}) { cx.strokeStyle = "rgba(255,0,0,.6)"; cx.strokeRect(x + W * k * 0.13, y, W * k * 0.74, H * k); } cx.fillStyle = "#000"; cx.fillRect(x, y, 110, 16); cx.fillStyle = "#fff"; cx.font = "12px sans-serif"; cx.fillText(q[0].world + " " + q[1], x + 4, y + 12); });
    return sheet.toDataURL("image/jpeg", 0.88); })()`);
  writeFileSync(out, Buffer.from(png.split(",")[1], "base64"));
} finally { await b.close(); spawnSync("taskkill", ["/pid", String(v.pid), "/T", "/F"], { stdio: "ignore" }); }
