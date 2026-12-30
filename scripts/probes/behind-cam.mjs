// 📷 v1.76 one rival set at every distance along the road in a 3D photo, and what the picture does with it: where it is hidden though the camera looks at it, away from the car.
//   PORT=5270 node scripts/probes/behind-cam.mjs [WxH]
import { chromium } from "../cdp.mjs"; import { spawn, spawnSync } from "node:child_process"; import { resolve } from "node:path";
const dir = resolve(import.meta.dirname, "../.."), U = `http://127.0.0.1:${process.env.PORT}/`, wait = ms => new Promise(r => setTimeout(r, ms)), [width, height] = (process.argv[2] || "1280x800").split("x").map(Number);
const v = spawn(process.execPath, [dir + "/node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", process.env.PORT, "--strictPort"], { cwd: dir, stdio: "ignore" });
for (let i = 0; i < 100; i++) { try { if ((await fetch(U)).ok) break; } catch {} await wait(200); }
const b = await chromium.launch(); try { const p = await b.newPage({ viewport: { width, height } }); await p.goto(U); await wait(3000);
  const rows = JSON.parse(await p.evaluate(`(async () => { const td = __td, w = ms => new Promise(r => setTimeout(r, ms)), $ = i => document.getElementById(i); Object.assign(td.S, __mid(), { rank: 40 }); localStorage.setItem("turbodash.tips", JSON.stringify({ photo: 1, horn: 1, traits: 1, kinds: 1, best: 1 }));
    await td.loadToy(); td.goHub(); td.startRace(td.TRACKS.find(t => t.id === "bedroom")); await w(9000); td.pause(); await w(200); $("btn-photo").click(); await w(400); const cam = td.toyView.camera, r = td.race, out = [];
    for (const x of [-2.2, 0, 2.2]) for (let d = -30; d <= 30; d += 0.5) { r.rivals.forEach((c, i) => { c.dist = r.player.dist + 200 + i * 20; }); const c = r.rivals[2]; c.dist = r.player.dist + d; c.x = r.player.x + x; c.air = 0; td.photo.set(td.photo.shot); await w(35);
      const cars = td.toyView.cars, mid = g => g.position.clone().setY(g.position.y + 0.8), pm = mid(cars.get("p")), g = cars.get("r2"), m = mid(g), sc = m.clone().project(cam), ps = pm.clone().project(cam), off = Math.hypot((sc.x - ps.x) * innerWidth / innerHeight, sc.y - ps.y), near = m.distanceTo(cam.position), pd = pm.distanceTo(cam.position);
      out.push({ x, d, off: +off.toFixed(2), z: +sc.z.toFixed(3), near: +near.toFixed(1), pd: +pd.toFixed(1), shown: g.visible, fade: g.userData.fade ?? 1, sx: +sc.x.toFixed(2), sy: +sc.y.toFixed(2) }); }
    return JSON.stringify(out); })()`));
  const bad = rows.filter(q => !(q.near < q.pd - 1.5 && q.z < 1 && (q.off < 0.5 || Math.abs(q.sx) > 1 || Math.abs(q.sy) > 1)) && !(q.near < 3.5 && q.near < q.pd - 1.5) && q.off > 0.8 && q.near > 5 && (q.fade < 0.99 || !q.shown));
  console.log(`${rows.length} places, ${rows.filter(q => !q.shown).length} hidden, ${bad.length} the audit's old rule calls wrong: ${bad.filter(q => q.z >= 1).length} behind the camera, ${bad.filter(q => q.z < 1).length} in front of it`); for (const q of bad.slice(0, 8)) console.log(JSON.stringify(q));
} finally { await b.close(); spawnSync("taskkill", ["/pid", String(v.pid), "/T", "/F"], { stdio: "ignore" }); }
