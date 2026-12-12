// 🎨 The car painter's rules (src/paint.js) and its drawing: a paint per part, stickers placed freely. In `npm test`.
import { PARTS, MAX_STAMPS, STAMP_R, STAMP_X, STAMP_Y0, STAMP_Y1, SPOTS, PATTERN, portLook, freeSpot, addStamp, moveStamp, stampAt, applyLook, place } from "../src/paint.js";
import { PAINTS, STICKERS, CARS } from "../src/data.js";
import { drawCar, stamp } from "../src/draw.js";

let failed = 0, n = 0;
const check = (name, ok, msg = "") => { n++; if (!ok) { failed++; console.log(`  ✖ ${name}${msg ? ": " + msg : ""}`); } };
const ids = { paintIds: new Set(PAINTS.map(p => p.id)), stickerIds: new Set(STICKERS.map(p => p.id)) };
const all = { ...ids, paints: PAINTS.map(p => p.id), stickers: STICKERS.map(p => p.id) };
const kinds = STICKERS.filter(k => k.id !== "none").map(k => k.id);
const onPanel = s => Math.abs(s.x) <= STAMP_X && s.y >= STAMP_Y0 && s.y <= STAMP_Y1;

// 1. a look from before v1.35 keeps its body paint, and its one sticker becomes the marks its pattern drew
{
  const l = portLook({ paint: "rainbow", sticker: "flames" }, { ...ids, paints: ["stock", "rainbow"], stickers: ["none", "flames"] });
  check("old look: body paint kept", l.paint === "rainbow" && l.roof === "stock" && l.wheels === "stock", JSON.stringify(l));
  check("old look: the pattern becomes its stamps", JSON.stringify(l.stamps) === JSON.stringify(PATTERN.flames.map(([x, y]) => ({ k: "flames", x, y }))), JSON.stringify(l.stamps));
  for (const k of kinds) check("every old sticker has a pattern on the panel", PATTERN[k]?.length && PATTERN[k].every(([x, y]) => onPanel({ x, y })), k);
  const none = portLook({ paint: "red", sticker: "none" }, all);
  check("old look with no sticker has none", none.stamps.length === 0 && none.paint === "red");
}
// 2. a look is repaired: only owned paints and stickers, stamps on the panel, at most MAX_STAMPS
{
  const own = { ...ids, paints: ["stock", "red", "gold"], stickers: ["none", "stars", "bolt"] };
  const l = portLook({ paint: "blue", roof: "gold", wheels: "nope", stamps: [
    { k: "stars", x: 0.9, y: -3 }, { k: "flames", x: 0, y: 0.5 }, { k: "bolt", x: NaN, y: 0.5 }, null, { k: "none", x: 0, y: 0.5 },
    ...Array.from({ length: 9 }, (_, i) => ({ k: "bolt", x: i / 30, y: 0.5 }))] }, own);
  check("an unowned body paint is the car's own", l.paint === "stock");
  check("an owned roof paint is kept", l.roof === "gold");
  check("an unknown wheel paint is the car's own", l.wheels === "stock");
  check("at most MAX_STAMPS stickers", l.stamps.length === MAX_STAMPS, String(l.stamps.length));
  check("an unowned, unknown or broken sticker is dropped", !l.stamps.some(s => s.k === "flames" || s.k === "none"));
  check("a sticker off the panel is put back on it", l.stamps[0].x === STAMP_X && l.stamps[0].y === STAMP_Y0, JSON.stringify(l.stamps[0]));
  check("every sticker is on the panel", l.stamps.every(onPanel));
  check("porting twice changes nothing", JSON.stringify(portLook(l, own)) === JSON.stringify(l));
  check("a broken look is an empty one", JSON.stringify(portLook("x", own)) === JSON.stringify({ paint: "stock", roof: "stock", wheels: "stock", stamps: [] }));
  check("the body keeps the old key", PARTS[0] === "paint" && PARTS.length === 3);
}
// 3. a new sticker goes to a free spot, never on top of another, until the car has MAX_STAMPS
{
  let l = { stamps: [] };
  for (let i = 0; i < MAX_STAMPS; i++) l = addStamp(l, kinds[i % kinds.length]);
  check("six taps put six stickers on", l.stamps.length === MAX_STAMPS);
  check("each new sticker is on the panel", l.stamps.every(onPanel));
  let near = 0; for (let i = 0; i < l.stamps.length; i++) for (let j = i + 1; j < l.stamps.length; j++) if (Math.hypot(l.stamps[i].x - l.stamps[j].x, (l.stamps[i].y - l.stamps[j].y) * 0.3) < 0.12) near++;
  check("no new sticker lands on another", near === 0, `${near} pairs close`);
  check("the seventh tap changes nothing", addStamp(l, "stars") === l);
  check("the first sticker goes to the first spot", JSON.stringify(addStamp({ stamps: [] }, "bolt").stamps[0]) === JSON.stringify({ k: "bolt", x: SPOTS[0][0], y: SPOTS[0][1] }));
  // a car whose stickers were dragged over every spot still takes a new one, on the panel
  const crowd = { stamps: SPOTS.slice(0, 5).map(([x, y]) => ({ k: "stars", x, y })).concat([{ k: "bolt", x: 0, y: 0.74 }]).slice(0, 5) };
  const more = addStamp({ stamps: [...crowd.stamps, { k: "bolt", x: 0, y: 0.74 }].slice(0, 5) }, "one");
  check("a crowded car still takes a sticker", more.stamps.length === 6 && onPanel(more.stamps[5]));
  check("freeSpot is null when full", freeSpot(l.stamps) === null);
}
// 4. dragging moves a sticker and keeps it on the panel; dragged well off the car it comes off
{
  const l = { stamps: [{ k: "stars", x: 0, y: 0.5 }, { k: "bolt", x: 0.3, y: 0.7 }] };
  const m = moveStamp(l, 0, -0.2, 0.4);
  check("a drag moves the sticker", m.stamps[0].x === -0.2 && m.stamps[0].y === 0.4 && m.stamps.length === 2);
  const e = moveStamp(l, 0, 0.47, 0.5);
  check("a drag just past the edge stops at the edge", e.stamps.length === 2 && e.stamps[0].x === STAMP_X);
  for (const [x, y] of [[0.8, 0.5], [-0.8, 0.5], [0, -0.3], [0, 1.4]]) check("a drag off the car takes the sticker off", moveStamp(l, 0, x, y).stamps.length === 1 && moveStamp(l, 0, x, y).stamps[0].k === "bolt", `${x}, ${y}`);
  check("the old look is not changed", l.stamps[0].x === 0 && l.stamps.length === 2);
  check("a drag of a sticker that is not there changes nothing", moveStamp(l, 5, 0, 0.5) === l);
  check("a tap finds the sticker under it", stampAt(l.stamps, 0.02, 0.52) === 0 && stampAt(l.stamps, 0.3, 0.7) === 1);
  check("a tap beside every sticker finds none", stampAt(l.stamps, -0.3, 0.4) === -1);
  check("the sticker on top wins", stampAt([{ k: "a", x: 0, y: 0.5 }, { k: "b", x: 0.01, y: 0.5 }], 0, 0.5) === 1);
  check("a place is rounded to hundredths", JSON.stringify(place(0.123456, 0.456789)) === JSON.stringify([0.12, 0.46]));
}
// 5. what drawCar gets: each part's color, the car's own where unpainted
{
  const zippy = CARS.find(c => c.id === "zippy");
  const a = applyLook(zippy, { paint: "stock", roof: "stock", wheels: "stock", stamps: [] }, PAINTS);
  check("an unpainted car keeps its colors", a.body === zippy.body && !a.roof && !a.rims && a.stamps.length === 0);
  const b = applyLook(zippy, { paint: "blue", roof: "gold", wheels: "rainbow", stamps: [{ k: "stars", x: 0, y: 0.5 }] }, PAINTS);
  check("each part gets its paint", b.body === "#1f6fff" && b.roof === "#f5b301" && b.rims === "#ff3fa4" && b.rimsRainbow && !b.roofRainbow && b.stamps.length === 1);
  check("a look from no save is the car itself", applyLook(zippy, undefined, PAINTS).body === zippy.body);
}
// 6. the drawing: every sticker at every corner of its area stays on the car's back; the parts are drawn in their colors
{
  // a canvas stand-in that keeps every point drawn and every fill color used
  const pts = [], fills = [];
  let fill = "";
  const ctx = new Proxy({}, { get(t, k) {
    if (k === "fillStyle") return fill;
    if (["moveTo", "lineTo"].includes(k)) return (x, y) => pts.push([x, y]);
    if (k === "fillRect") return (x, y, w, h) => { pts.push([x, y], [x + w, y + h]); fills.push(fill); };
    if (k === "ellipse") return (x, y, rx, ry) => pts.push([x - rx, y - ry], [x + rx, y + ry]);
    if (k === "fill") return () => fills.push(fill);
    if (k === "fillText") return (s, x, y) => pts.push([x, y]);
    if (k === "createLinearGradient") return () => ({ addColorStop() {} });
    return t[k] ?? (() => {});
  }, set(t, k, v) { if (k === "fillStyle") fill = v; else t[k] = v; return true; } });
  const w = 200, bh = w * 0.3, top = 0;
  for (const k of kinds) for (const [x, y] of [[-STAMP_X, STAMP_Y0], [STAMP_X, STAMP_Y0], [-STAMP_X, STAMP_Y1], [STAMP_X, STAMP_Y1]]) {
    pts.length = 0; stamp(ctx, k, x * w, top + y * bh, w * STAMP_R);
    const out = pts.filter(([px, py]) => Math.abs(px) > w * 0.5 + 0.5 || py < top - 0.5 || py > top + bh * 1.1);
    check("a sticker at the edge of its area stays on the back", pts.length > 0 && out.length === 0, `${k} at ${x}, ${y}: ${JSON.stringify(out.slice(0, 2))}`);
  }
  const zippy = CARS.find(c => c.id === "zippy");
  fills.length = 0; drawCar(ctx, 0, 0, w, { ...zippy, roof: "#123456", rims: "#654321", stamps: [] }, { t: 0, flat: true });
  check("a painted roof is drawn in its color", fills.includes("#123456"));
  check("painted wheels are drawn in their color", fills.includes("#654321"));
  fills.length = 0; drawCar(ctx, 0, 0, w, { ...CARS.find(c => c.id === "monster"), rims: "#654321", stamps: [] }, { t: 0, flat: true });
  check("a monster's painted wheels are drawn too", fills.includes("#654321"));
  fills.length = 0; drawCar(ctx, 0, 0, w, { ...zippy, stamps: kinds.map((k, i) => ({ k, x: SPOTS[i][0], y: SPOTS[i][1] })) }, { t: 0, flat: true });
  check("every kind of sticker is drawn", ["#ff7a00", "#fff6a8", "#ffe600", "#111", "#ffffff"].every(c => fills.includes(c)), JSON.stringify([...new Set(fills)]));
  fills.length = 0; drawCar(ctx, 0, 0, w, { ...zippy, dirt: 5, stamps: [{ k: "stars", x: 0, y: 0.5 }] }, { t: 0, flat: true });
  check("a sticker is drawn on top of the mud", fills.lastIndexOf("#fff6a8") > fills.lastIndexOf("rgba(112,74,38,0.88)") && fills.includes("rgba(112,74,38,0.88)"));
  fills.length = 0; drawCar(ctx, 0, 0, w, { ...zippy, roof: "#123456", stamps: [] }, { t: 0, flat: true });
  check("a painted roof gets a cap above the spoiler", fills.lastIndexOf("#123456") > fills.lastIndexOf(zippy.accent));
  fills.length = 0; drawCar(ctx, 0, 0, w, { ...zippy, stamps: [] }, { t: 0, flat: true });
  check("an unpainted car draws no sticker", !fills.includes("#ff7a00") && !fills.includes("#fff6a8"));
}

// 7. the painter's part buttons: each part's picture has its own mark, so the body's and the roof's do not read alike
// (the v1.35.0 picture review mixed them up when only the roof's thin frame was lit). The roof gets one ring around
// the cabin and the wheels one ring each. Seen red with no roof ring.
{
  const mem = {};
  globalThis.localStorage ??= { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  const { drawPartPic } = await import("../src/painter.js");
  let stroke = "", rings = [], path = [];   // a ring is an ellipse that is stroked (a filled one is part of the car)
  const ctx = new Proxy({}, { get(t, k) {
    if (k === "strokeStyle") return stroke;
    if (k === "beginPath") return () => { path = []; };
    if (k === "ellipse") return (x, y, rx, ry) => path.push({ x, y, rx, ry });
    if (k === "stroke") return () => { for (const e of path) rings.push({ ...e, c: stroke }); path = []; };
    if (k === "createLinearGradient") return () => ({ addColorStop() {} });
    return t[k] ?? (() => {});
  }, set(t, k, v) { if (k === "strokeStyle") stroke = v; else t[k] = v; return true; } });
  for (const id of ["zippy", "monster"]) {
    const car = CARS.find(c => c.id === id), lit = {};
    for (const part of ["paint", "roof", "wheels"]) { rings = []; drawPartPic(ctx, 74, 54, car, part); lit[part] = rings.filter(r => r.c === "#14e1ff"); }
    check(`${id}: the body's button has no ring, the roof's one, the wheels' two`, lit.paint.length === 0 && lit.roof.length === 1 && lit.wheels.length === 2, JSON.stringify(Object.fromEntries(Object.entries(lit).map(([k, v]) => [k, v.length]))));
    const r = lit.roof[0];
    check(`${id}: the roof's ring stays inside its picture and above the wheels' rings`, !!r && r.y - r.ry >= 0 && r.y + r.ry <= 54 && lit.wheels.every(q => q.y > r.y), JSON.stringify(r));
  }
}

console.log(failed ? `✖ paint: ${failed} of ${n} checks failed` : `✔ paint: ${n} checks`);
if (failed) process.exit(1);
