// 📷 v1.36 probe: Photo mode driven by real input (dev server on 5184 first), on the classic road and in 3D.
//   node scripts/probes/photo.mjs <out folder> [WxH ...]
// A race is paused and 📷 opens the picture. Then one finger drags (touch events), two fingers spread (a pinch), and
// the mouse drags, each read back as the shot it made. Pictures of each step land in the out folder.
import fs from "node:fs";
import { chromium } from "../cdp.mjs";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const out = process.argv[2] || ".", sizes = (process.argv.slice(3).length ? process.argv.slice(3) : ["740x360"]).map(s => s.split("x").map(Number));
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
let bad = 0;
try {
  for (const [W, H] of sizes) for (const track of ["sunny", "bedroom"]) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    await p.cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await p.goto("http://127.0.0.1:5184/");
    for (let i = 0; i < 100 && !(await p.evaluate("!!window.__td && !document.getElementById('splash')")); i++) await sleep(200);
    const shot = async name => { await sleep(400); await p.screenshot({ path: `${out}/${W}x${H}-${track}-${name}.png` }); };
    await p.evaluate(`(async () => { const td = window.__td; await td.loadToy(); Object.assign(td.S, window.__mid()); td.S.rank = 40; localStorage.setItem("turbodash.tips", JSON.stringify({ horn: 1, photo: 1 })); td.goHub(); td.startRace(td.TRACKS.find(t => t.id === "${track}")); })()`);
    await sleep(track === "bedroom" ? 9000 : 6500);
    await p.evaluate("(window.__td.pause(), document.getElementById('btn-photo').click())"); await sleep(300);
    const shotNow = () => p.evaluate("JSON.stringify(window.__td.photo.shot)").then(JSON.parse);
    const s0 = await shotNow(); await shot("open");
    const cx = W * 0.45, cy = H * 0.5;
    const touch = (type, pts) => p.cdp("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
    // one finger: a fifth of the screen right and a tenth up
    await touch("touchStart", [[cx, cy]]); for (let k = 1; k <= 8; k++) await touch("touchMove", [[cx + W * 0.2 * k / 8, cy - H * 0.1 * k / 8]]); await touch("touchEnd", []);
    const s1 = await shotNow(); await shot("dragged");
    // two fingers spread from 100 px apart to 160
    await touch("touchStart", [[cx - 50, cy], [cx + 50, cy]]); for (let k = 1; k <= 8; k++) await touch("touchMove", [[cx - 50 - 30 * k / 8, cy], [cx + 50 + 30 * k / 8, cy]]); await touch("touchEnd", []);
    const s2 = await shotNow(); await shot("pinched");
    // the mouse: a drag back left
    const m = (type, x, y) => p.cdp("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1 });
    await m("mousePressed", cx, cy); for (let k = 1; k <= 8; k++) await m("mouseMoved", cx - W * 0.1 * k / 8, cy); await m("mouseReleased", cx - W * 0.1, cy);
    const s3 = await shotNow(); await shot("mouse");
    const say = [`${W}x${H} ${track}`, `drag turn ${s0.turn.toFixed(3)}->${s1.turn.toFixed(3)} up ${s0.up.toFixed(3)}->${s1.up.toFixed(3)}`, `pinch far ${s1.far.toFixed(3)}->${s2.far.toFixed(3)}`, `mouse turn ${s2.turn.toFixed(3)}->${s3.turn.toFixed(3)}`];
    const ok = s1.turn !== s0.turn && s1.up !== s0.up && s2.far < s1.far && s3.turn !== s2.turn;
    if (!ok) bad++;
    console.log((ok ? "✔ " : "✖ ") + say.join("  "));
    await p.close();
  }
} finally { await b.close(); }
process.exit(bad ? 1 : 0);
