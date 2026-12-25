// 🎨 The car painter (v1.35): the Garage's Paint opens it for a car the player owns. The car stands big and still,
// three part buttons pick what to paint (the body, the roof, the wheels), the swatches paint that part, a sticker tap
// puts one on the car, and a sticker is dragged anywhere on the car's back (dragged off the car, it comes off).
// The rules are in src/paint.js; this file is the screen. The canvas is drawn only when something changes.
import { PAINTS, STICKERS, BOSSES, shown } from "./data.js";
import { drawCar, carFit, backPanel, shade, stamp } from "./draw.js";
import { drawEmojiText } from "./emoji.js";
import { S, save } from "./save.js";
import { lookOf } from "./garage.js";
import { addStamp, moveStamp, stampAt, STAMP_R, STAMP_X, STAMP_Y0, STAMP_Y1 } from "./paint.js";

// the part pictures: the car in gray with the part to paint lit
const GRAY = { body: "#c3c8d0", roof: "#9aa1ab", rims: "#8d939c", accent: "#aeb4bd" }, LIT = "#14e1ff";
export const PART_ICONS = { paint: "body", roof: "roof", wheels: "wheels" };
export function drawPartPic(cx, W, H, car, part) {
  cx.clearRect(0, 0, W, H);
  const def = { ...car, body: GRAY.body, accent: GRAY.accent, roof: GRAY.roof, rims: GRAY.rims, rainbow: false, shiny: false, stamps: [], dirt: 0 };
  if (part === "paint") def.body = LIT; else if (part === "roof") def.roof = LIT; else def.rims = LIT;
  const yb = H * 0.97, w = carFit(cx, W / 2, yb, Math.min(W * 0.9, H * 1.2), car);
  drawCar(cx, W / 2, yb, w, def, { t: 0, noShadow: true, flat: true });
  if (part === "wheels") {   // the wheels are small from behind: a ring around each says which part this is
    const monster = car.type === "monster" || car.type === "rover", wh = monster ? w * 0.42 : w * 0.21, ww = monster ? w * 0.27 : w * 0.18;
    cx.strokeStyle = LIT; cx.lineWidth = Math.max(2, w * 0.035);
    for (const s of [-1, 1]) { cx.beginPath(); cx.ellipse(W / 2 + s * (w * 0.52 - ww / 2), yb - wh / 2, ww * 0.85, wh * 0.68, 0, 0, 7); cx.stroke(); }
  }
  if (part === "roof") {   // from behind the roof is a thin frame over the window: a ring around the cabin, as the wheels
    // have, so the roof's button does not read as the body's (the v1.35.0 picture review mixed the two up)
    const lw = Math.max(2, w * 0.035), ch = w * 0.22, my = yb + backPanel(w, car).top - ch * 0.5;
    cx.strokeStyle = LIT; cx.lineWidth = lw;
    cx.beginPath(); cx.ellipse(W / 2, my, w * 0.4, Math.min(ch * 0.95, my - lw), 0, 0, 7); cx.stroke();
  }
}
/* where the car stands on the painter's canvas, and its back panel (the stickers' place) in canvas pixels */
export function carSpot(W, H, car) {
  const x = W / 2, yb = H * 0.95, w = carFit({ canvas: { width: W } }, x, yb, Math.min(W * 0.8, H * 1.08), car), p = backPanel(w, car);
  return { x, yb, w, top: yb + p.top, bh: p.bh };
}

export function createPainter({ $, sfx, spend, celebrate }) {
  const cv = $("pt-canvas");
  let car = null, part = "paint", drag = null, size = { w: 0, h: 0 };
  const look = () => (S.look[car.id] = { paint: "stock", roof: "stock", wheels: "stock", stamps: [], ...S.look[car.id] });

  function open(c) { car = c; part = "paint"; drag = null; renderSide(); paint(); }

  /* the big car: its paints and stickers, the sticker being dragged under the finger, and while a drag runs the
     sticker area as a dashed box, so it shows where a sticker stays on */
  function paint() {
    if (!car || cv.width < 2) return;
    const cx = cv.getContext("2d"), W = cv.width, H = cv.height, s = carSpot(W, H, car);
    cx.clearRect(0, 0, W, H);
    const g = cx.createRadialGradient(W / 2, s.yb, 10, W / 2, s.yb, s.w * 0.7);
    g.addColorStop(0, "rgba(255,212,0,0.5)"); g.addColorStop(1, "rgba(255,212,0,0)");
    cx.fillStyle = g; cx.beginPath(); cx.ellipse(W / 2, s.yb, s.w * 0.7, H * 0.1, 0, 0, 7); cx.fill();
    const def = lookOf(car);
    if (drag) def.stamps = def.stamps.filter((_, i) => i !== drag.i);
    drawCar(cx, s.x, s.yb, s.w, { ...def, dirt: 0 }, { t: 0.4 });
    if (drag) {
      cx.save(); cx.setLineDash([s.w * 0.025, s.w * 0.02]); cx.lineWidth = Math.max(2, s.w * 0.008); cx.strokeStyle = "rgba(255,255,255,0.85)";
      const r = s.w * STAMP_R; cx.strokeRect(s.x - s.w * STAMP_X - r, s.top + s.bh * STAMP_Y0 - r, s.w * STAMP_X * 2 + r * 2, s.bh * (STAMP_Y1 - STAMP_Y0) + r * 2); cx.restore();
      const off = drag.off; cx.globalAlpha = off ? 0.45 : 1;
      stamp(cx, drag.k, s.x + drag.x * s.w, s.top + drag.y * s.bh, s.w * STAMP_R * (off ? 1 : 1.15));
      cx.globalAlpha = 1;
    }
  }

  const swatch = p => p.rainbow ? "conic-gradient(#ff3d3d,#ff9d00,#ffe600,#3ddc5a,#2fa8ff,#8a3cff,#ff3d3d)"
    : p.color || (part === "paint" ? car.body : part === "roof" ? shade(car.body, -0.12) : "#2b2b2b");
  const price = (has, p) => has ? "" : `<small class="${S.coins >= p ? "" : "poor"}">🪙${p}</small>`;
  function renderSide() {
    const l = look(), on = new Set(l.stamps.map(s => s.k));
    for (const b of $("pt-parts").children) b.classList.toggle("on", b.dataset.part === part);
    // 👑 a boss paint is never sold: a crown until it is won; a Lab paint waits for its research
    $("pt-paints").innerHTML = PAINTS.filter(p => !p.boss || shown(BOSSES.find(b => b.id === p.boss))).map(p => {
      const has = S.paints.includes(p.id), lab = p.lab && !S.research[p.lab], boss = (p.boss || p.knock) && !has;
      return `<button class="sw ${l[part] === p.id ? "on" : ""} ${has ? "" : "locked"} ${lab || boss ? "lablock" : ""}" data-paint="${p.id}" aria-label="${p.name}"><i style="background:${swatch(p)}">${lab ? "🔬" : boss ? (p.knock ? "💥" : "👑") : ""}</i>${lab ? "<small>Lab</small>" : boss ? `<small>${p.knock ? "Win" : "Boss"}</small>` : price(has, p.price)}</button>`;
    }).join("");
    $("pt-stickers").innerHTML = STICKERS.filter(k => k.id !== "none").map(k => { const has = S.stickers.includes(k.id);
      return `<button class="sw st ${on.has(k.id) ? "on" : ""} ${has ? "" : "locked"}" data-sticker="${k.id}" aria-label="${k.name}"><i>${k.icon}</i>${price(has, k.price)}</button>`; }).join("")
      + `<button class="sw st pt-clear" id="pt-clear" aria-label="Take the stickers off" ${l.stamps.length ? "" : "disabled"}><i>🧹</i></button>`;
  }

  $("pt-parts").addEventListener("click", e => { const b = e.target.closest("[data-part]"); if (!b) return; sfx("click"); part = b.dataset.part; renderSide(); });
  $("pt-paints").addEventListener("click", e => {
    const b = e.target.closest("[data-paint]"); if (!b) return;
    const p = PAINTS.find(x => x.id === b.dataset.paint);
    if ((p.lab && !S.research[p.lab]) || (p.price == null && !S.paints.includes(p.id))) { sfx("nope"); return; }
    if (!S.paints.includes(p.id)) { if (!spend(p.price)) return; S.paints.push(p.id); sfx("buy"); celebrate(); } else sfx("click");
    look()[part] = p.id; save(); renderSide(); paint();
  });
  $("pt-stickers").addEventListener("click", e => {
    const b = e.target.closest("[data-sticker],#pt-clear"); if (!b) return;
    const l = look();
    if (b.id === "pt-clear") { if (!l.stamps.length) return; sfx("click"); l.stamps = []; save(); renderSide(); paint(); return; }
    const k = STICKERS.find(x => x.id === b.dataset.sticker), next = addStamp(l, k.id);
    if (next === l) { sfx("nope"); return; }   // six stickers already: drag one off first
    if (!S.stickers.includes(k.id)) { if (!spend(k.price)) return; S.stickers.push(k.id); sfx("buy"); celebrate(); } else sfx("click");
    S.look[car.id] = next; save(); renderSide(); paint();
  });

  // drag a sticker: the finger's place on the canvas, as a place on the car's back panel
  const at = e => { const r = cv.getBoundingClientRect(), k = cv.width / r.width, s = carSpot(cv.width, cv.height, car);
    return [((e.clientX - r.left) * k - s.x) / s.w, ((e.clientY - r.top) * k - s.top) / s.bh]; };
  cv.addEventListener("pointerdown", e => {
    if (!car) return;
    const [x, y] = at(e), i = stampAt(look().stamps, x, y, 0.11); if (i < 0) return;
    e.preventDefault(); cv.setPointerCapture?.(e.pointerId);
    drag = { i, id: e.pointerId, k: look().stamps[i].k, x, y, off: false }; sfx("click"); paint();
  });
  cv.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const [x, y] = at(e), gone = moveStamp(look(), drag.i, x, y).stamps.length < look().stamps.length;
    Object.assign(drag, { x, y, off: gone }); paint();
  });
  const drop = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const before = look().stamps.length, next = moveStamp(look(), drag.i, drag.x, drag.y);
    S.look[car.id] = next; drag = null; save();
    sfx(next.stamps.length < before ? "bonk" : "click"); renderSide(); paint();
  };
  cv.addEventListener("pointerup", drop); cv.addEventListener("pointercancel", drop);

  new ResizeObserver(([e]) => {
    const r = e.contentRect, dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr)); size = { w: r.width, h: r.height }; paint();
  }).observe($("pt-car"));

  return { open, paint, renderSide, get car() { return car; }, get part() { return part; }, get size() { return size; } };
}

/* the first-time card's pictures: the three parts, three paints under a finger, a sticker dragged onto a car */
export function drawPaintTip(cx, W, H, kind, car) {
  cx.clearRect(0, 0, W, H);
  if (kind === "part") {   // two part buttons as they look on the painter, a finger on the wheels
    for (const [k, p] of ["paint", "wheels"].entries()) { cx.save(); cx.translate(4 + k * 78, 18); cx.fillStyle = "rgba(255,255,255,0.16)"; cx.fillRect(0, 0, 74, 54); drawPartPic(cx, 74, 54, car, p); cx.restore(); }
    cx.font = "40px sans-serif"; cx.textAlign = "center"; cx.textBaseline = "alphabetic"; drawEmojiText(cx, "👆", 128, 108);
  }
  if (kind === "color") {
    for (const [k, c] of ["#e8262b", "#ffd400", "#1f6fff"].entries()) { cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(30 + k * 50, 44, 21, 0, 7); cx.fill(); cx.fillStyle = c; cx.beginPath(); cx.arc(30 + k * 50, 44, 18, 0, 7); cx.fill(); }
    cx.font = "44px sans-serif"; cx.textAlign = "center"; cx.textBaseline = "alphabetic"; drawEmojiText(cx, "👆", 84, 106);
  }
  if (kind === "drag") {   // a star from the sticker buttons, a dashed trail onto the car's back, a finger on it there
    const x = 100, yb = 104, w = carFit(cx, x, yb, 104, car), p = backPanel(w, car), sx = x + w * 0.22, sy = yb + p.top + p.bh * 0.55;
    drawCar(cx, x, yb, w, { ...car, stamps: [], dirt: 0 }, { t: 0.4, noShadow: true });
    cx.fillStyle = "rgba(255,255,255,0.16)"; cx.fillRect(2, 6, 40, 40); stamp(cx, "stars", 22, 26, 14);
    cx.strokeStyle = "#fff"; cx.lineWidth = 3; cx.setLineDash([6, 5]); cx.beginPath(); cx.moveTo(30, 40); cx.quadraticCurveTo(70, 70, sx - 12, sy); cx.stroke(); cx.setLineDash([]);
    stamp(cx, "stars", sx, sy, 12);
    cx.font = "36px sans-serif"; cx.textAlign = "center"; cx.textBaseline = "alphabetic"; drawEmojiText(cx, "👆", sx + 8, H - 1);
  }
}
