// 🎪 v1.71 every look a 3D road can wear, on one sheet, in half a minute: the race's own 3D view, stood still at one place of the lap.
//   PORT=5210 node scripts/probes/dress.mjs <out.png> kitchen 60 640x360          -> all 16 looks on Cookie Jar Dash, 60 along the road
//   PORT=5210 node scripts/probes/dress.mjs <out.png> kitchen,windy,vines 60,300 640x360 likecandy,likespace+giant
import { chromium } from "../cdp.mjs"; import { spawn, spawnSync } from "node:child_process"; import { writeFileSync } from "node:fs"; import { resolve } from "node:path";
const dir = resolve(import.meta.dirname, "../.."), U = `http://127.0.0.1:${process.env.PORT}/`, wait = ms => new Promise(r => setTimeout(r, ms)), [out, tracks, ats, size = "640x360", ids = ""] = process.argv.slice(2), [W, H] = size.split("x").map(Number);
const v = spawn(process.execPath, [dir + "/node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", process.env.PORT, "--strictPort"], { cwd: dir, stdio: "ignore" });
for (let i = 0; i < 100; i++) { try { if ((await fetch(U)).ok) break; } catch {} await wait(200); }
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); await p.goto(U); await wait(2000);
  const got = await p.evaluate(`(async () => {
    const { ToyRace } = await import("/src/toy/race.js"), { ToyView } = await import("/src/toy/view.js"), { statsFor } = await import("/src/stats.js"), { CARS, TRACKS } = await import("/src/data.js"), { LOOKS } = await import("/src/crazy.js");
    const W = ${W}, H = ${H}, mk = () => Object.assign(document.createElement("canvas"), { width: W, height: H }), gl = mk(), ov = mk(); gl.style.cssText = ov.style.cssText = "position:fixed;left:0;top:0;width:" + W + "px;height:" + H + "px"; document.body.append(gl, ov);
    const view = new ToyView(gl, ov, { tier: ${JSON.stringify(process.env.TIER || "full")} }); view.setLite(false);
    const ids = ${JSON.stringify(ids)} ? ${JSON.stringify(ids)}.split(",") : LOOKS.map(q => q.id), cases = [], errors = []; for (const t of ${JSON.stringify(tracks)}.split(",")) for (const at of ${JSON.stringify(ats)}.split(",").map(Number)) for (const id of ids) cases.push([t, at, id]);
    const cols = Math.ceil(Math.sqrt(cases.length)), sheet = Object.assign(document.createElement("canvas"), { width: cols * W, height: Math.ceil(cases.length / cols) * H }), cx = sheet.getContext("2d"), ms = [];
    for (let i = 0; i < cases.length; i++) { const [tid, at, id] = cases[i], t = TRACKS.find(q => q.id === tid), car = CARS.find(c => c.id === { toy: "toyRacer", cloud: "glider", jungle: "digger" }[t.world]);
      try { const r = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {}, onPower() {} }); r.view = view; const t0 = performance.now(); r.setup(t, "race", car, statsFor(car, { engine: 0, turbo: 0, tires: 0, magnet: 0 }, {}), { diff: "normal", crazy: id === "plain" ? null : id }); ms.push(Math.round(performance.now() - t0));
        r.state = "race"; r.count = 0; r.player.dist = at; r.player.x = 0; r.prevIdx = Math.floor(at / 0.5); r.rivals.forEach((c, k) => { c.dist = at + 14 + k * 9; c.x = c.lane = [1.6, -1.6, 0.6, 2, -1.8][k]; c.speed = 50; }); r.player.speed = 50; r.update(1 / 60); r.popups = []; view.snapCam = true; view.draw(r); view.snapCam = true; view.draw(r);
        const x = (i % cols) * W, y = (i / cols | 0) * H; cx.drawImage(gl, x, y); cx.drawImage(ov, x, y); cx.fillStyle = "#000"; cx.fillRect(x, y + H - 20, 260, 20); cx.fillStyle = "#fff"; cx.font = "15px sans-serif"; cx.fillText(tid + " " + at + " " + id, x + 5, y + H - 5);
      } catch (e) { errors.push(id + " on " + tid + ": " + e.stack); } }
    return { png: sheet.toDataURL("image/jpeg", 0.85), errors, ms, calls: view.renderer.info.render.calls, tris: view.renderer.info.render.triangles };
  })()`);
  writeFileSync(out, Buffer.from(got.png.split(",")[1], "base64")); console.log("setup ms", got.ms.join(" "), "last picture:", got.calls, "draw calls,", got.tris, "triangles"); if (got.errors.length) { console.log("✖ " + got.errors.join("\n✖ ")); process.exitCode = 1; }
} finally { await b.close(); spawnSync("taskkill", ["/pid", String(v.pid), "/T", "/F"], { stdio: "ignore" }); }
