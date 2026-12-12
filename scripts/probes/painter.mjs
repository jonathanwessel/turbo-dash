// 🎨 v1.35 probe: the car painter at a size, driven the way a finger does (dev server on 5184 first).
//   node scripts/probes/painter.mjs <out folder> [WxH ...]
// Shoots the first card, the painter, a sticker dragged with real mouse events (and dragged off), and the Garage after.
import fs from "node:fs";
import { chromium } from "../cdp.mjs";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const out = process.argv[2] || ".", sizes = (process.argv.slice(3).length ? process.argv.slice(3) : ["740x360"]).map(s => s.split("x").map(Number));
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
try {
  for (const [W, H] of sizes) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    await p.goto("http://127.0.0.1:5184/");
    for (let i = 0; i < 100 && !(await p.evaluate("!!window.__td && !document.getElementById('splash')")); i++) await sleep(200);
    await p.evaluate(() => { localStorage.removeItem("turbodash.save"); });
    const shot = async name => { await sleep(500); await p.screenshot({ path: `${out}/${W}x${H}-${name}.png` }); };
    await p.evaluate(() => { const td = window.__td; Object.assign(td.S, { rank: 12, name: "Test", coins: 5000, owned: ["zippy", "monster"], car: "zippy", paints: ["stock", "red", "gold", "rainbow"], stickers: ["none", "stars", "flames"] });
      td.S.look = {}; td.refreshCoins();
      localStorage.setItem("turbodash.tips", JSON.stringify({ traits: 1 })); td.goHub(); document.querySelector('[data-go="garage"]').dispatchEvent(new MouseEvent("click", { bubbles: true })); document.querySelector('[data-gtab="paint"]').click(); });
    await shot("tip");
    const tip = await p.evaluate(() => !document.getElementById("s-painttip").hidden);
    await p.evaluate(() => document.getElementById("ptt-ok").click());
    await p.evaluate(() => { document.querySelector('#pt-stickers [data-sticker="stars"]').click(); document.querySelector('#pt-stickers [data-sticker="flames"]').click(); document.querySelector('[data-part="roof"]').click(); document.querySelector('#pt-paints [data-paint="gold"]').click(); document.querySelector('[data-part="wheels"]').click(); document.querySelector('#pt-paints [data-paint="red"]').click(); });
    await shot("painter");
    // a real drag: press on the first sticker, move, let go
    const at = await p.evaluate(() => { const td = window.__td, cv = document.getElementById("pt-canvas"), r = cv.getBoundingClientRect(), k = r.width / cv.width, st = td.S.look.zippy.stamps[0];
      const w = Math.min(cv.width * 0.8, cv.height * 1.08), yb = cv.height * 0.95, top = yb - w * 0.21 * 0.42 - w * 0.3;
      return { x: r.left + (cv.width / 2 + st.x * w) * k, y: r.top + (top + st.y * w * 0.3) * k, w: w * k }; });
    const m = (type, x, y) => p.cdp("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons: type === "mouseReleased" ? 0 : 1, clickCount: 1 });
    await m("mousePressed", at.x, at.y);
    for (let i = 1; i <= 8; i++) await m("mouseMoved", at.x + at.w * 0.25 * i / 8, at.y - at.w * 0.02 * i / 8);
    await shot("dragging");
    await m("mouseReleased", at.x + at.w * 0.25, at.y - at.w * 0.02);
    const moved = await p.evaluate(() => JSON.stringify(window.__td.S.look.zippy));
    await shot("dragged");
    // drag the moved sticker off the car
    const at2 = { x: at.x + at.w * 0.25, y: at.y - at.w * 0.02 };
    await m("mousePressed", at2.x, at2.y);
    for (let i = 1; i <= 8; i++) await m("mouseMoved", at2.x, at2.y + at.w * 0.6 * i / 8);
    await m("mouseReleased", at2.x, at2.y + at.w * 0.6);
    const off = await p.evaluate(() => JSON.stringify(window.__td.S.look.zippy.stamps));
    await p.evaluate(() => document.querySelector("#s-paint [data-back]").click());
    await shot("garage");
    const garage = await p.evaluate(() => [document.getElementById("s-garage").hidden ? "hidden" : "shown", document.getElementById("g-name").textContent].join(" "));
    console.log(`${W}x${H} tip:${tip} after drag:${moved}\n  after drag off:${off}\n  back: garage ${garage}`);
    await p.close();
  }
} finally { await b.close(); }
