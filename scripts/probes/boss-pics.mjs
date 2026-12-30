// 👑 v1.73 every crazy boss's picture on one sheet, in a few seconds: as his card on the Boss tab has it (600x480), or as the card before the race (640x340).
//   PORT=5211 node scripts/probes/boss-pics.mjs <out.jpg> [tab|intro] [boss,boss]
import { chromium } from "../cdp.mjs"; import { spawn, spawnSync } from "node:child_process"; import { writeFileSync } from "node:fs"; import { resolve } from "node:path";
const dir = resolve(import.meta.dirname, "../.."), U = `http://127.0.0.1:${process.env.PORT}/`, wait = ms => new Promise(r => setTimeout(r, ms)), [out, kind = "tab", ids = ""] = process.argv.slice(2), [W, H] = kind === "tab" ? [600, 480] : [640, 340];
const v = spawn(process.execPath, [dir + "/node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", process.env.PORT, "--strictPort"], { cwd: dir, stdio: "ignore" });
for (let i = 0; i < 100; i++) { try { if ((await fetch(U)).ok) break; } catch {} await wait(200); }
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); await p.goto(U); await wait(2000);
  const png = await p.evaluate(`(async () => { const { drawBossTwist } = await import("/src/boss-scene.js"), { twistsOf } = await import("/src/boss-crazy.js"), { BOSSES, CARS, TRACKS } = await import("/src/data.js"), W = ${W}, H = ${H};
    const cases = BOSSES.filter(b => ${JSON.stringify(ids)} === "" || ${JSON.stringify(ids)}.split(",").includes(b.id)).flatMap(b => twistsOf(b).map(q => [b, q.id])), cols = Math.ceil(Math.sqrt(cases.length)), k = 0.5, sheet = Object.assign(document.createElement("canvas"), { width: cols * W * k, height: Math.ceil(cases.length / cols) * H * k }), cx = sheet.getContext("2d");
    const one = ([b, id]) => { const c = Object.assign(document.createElement("canvas"), { width: W, height: H }); drawBossTwist(c.getContext("2d"), W, H, id, { track: TRACKS.find(t => t.id === b.track), icon: b.icon, def: CARS.find(c => c.id === b.car), me: CARS.find(c => c.id === "shark") }); return c; };
    cases.forEach(one); await new Promise(r => setTimeout(r, 2500));   // the emoji pictures load at their first drawing
    cases.forEach((q, i) => { const x = (i % cols) * W * k, y = (i / cols | 0) * H * k; cx.drawImage(one(q), x, y, W * k, H * k); cx.strokeStyle = "#fff"; cx.strokeRect(x, y, W * k, H * k); if (${kind === "tab"}) { cx.strokeStyle = "rgba(255,0,0,.6)"; cx.strokeRect(x + W * k * 0.13, y, W * k * 0.74, H * k); } cx.fillStyle = "#000"; cx.fillRect(x, y, 110, 16); cx.fillStyle = "#fff"; cx.font = "12px sans-serif"; cx.fillText(q[0].id + " " + q[1], x + 4, y + 12); });
    return sheet.toDataURL("image/jpeg", 0.88); })()`);
  writeFileSync(out, Buffer.from(png.split(",")[1], "base64"));
} finally { await b.close(); spawnSync("taskkill", ["/pid", String(v.pid), "/T", "/F"], { stdio: "ignore" }); }
