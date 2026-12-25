// 🌴 The 3D worlds' friends' pictures in public/emoji/ (v1.45), made from the 3D animals' own shapes (src/toy/wild.js), seen from
// the front and a little to the side. An oval in 3D is an oval on paper from any side, so nothing is drawn twice.
// They wear codes nothing else in the game uses (src/rare.js WILD).
//   node scripts/wild-pics.mjs   -> writes the pictures (then npm run emoji lists them)
//   scripts/test-wild.mjs checks each file is still the animal
import { readFileSync, writeFileSync } from "node:fs";
import { WILD } from "../src/rare.js";
import { SHAPES, tip } from "../src/toy/wild.js";

const INK = "#2b1b12", n = v => String(Math.round(v * 10) / 10);
const VIEW = { trike: [1, 0.1], ptero: [1.05, 0.55], monkey: [0.45, 0.05], egg: [0.45, 0.1],
  horse: [1.05, 0.1], soldier: [0.4, 0.05], frog: [0.6, 0.3], plane: [0.75, 0.3], pig: [0.85, 0.2], butterfly: [0.3, -0.95], whale: [1.2, 0.2], dragon: [1.05, 0.3] };   // turned to the side, seen from above (radians)
export const fileOf = f => new URL(`../public/emoji/${f.icon.codePointAt(0).toString(16)}.svg`, import.meta.url);
/* the outside corners of a cloud of points */
function hull(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (a, b, q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
  const half = list => { const h = []; for (const q of list) { while (h.length > 1 && turn(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  return [...half(p), ...half([...p].reverse())];
}
export function svgOf(f) {
  const [yaw, pitch] = VIEW[f.id], ca = Math.cos(yaw), sa = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  // to the picture: across, down, and how near
  const see = ([x, y, z]) => { const u = x * ca + z * sa, w = z * ca - x * sa; return [u, -(y * cp - w * sp), y * sp + w * cp]; };
  const shapes = [], box = [Infinity, Infinity, -Infinity, -Infinity], grow = pts => { for (const [x, y] of pts) { box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); } };
  SHAPES[f.id].groups.forEach((g, gi) => { for (const p of g.parts) {
    const at = q => see(q.map((v, i) => v + g.at[i])), arm = v => see(tip(v, p.tx, p.tz));
    if (p.k === "f") { const pts = p.pts.map(at); grow(pts); shapes.push({ gi, d: pts.reduce((a, q) => a + q[2], 0) / pts.length, col: p.col, pts }); continue; }
    const mid = at(p.at);
    if (p.k === "c") {
      const pts = [arm([0, p.r[1], 0]), ...Array.from({ length: 12 }, (_, k) => arm([Math.cos(k * Math.PI / 6) * p.r[0], 0, Math.sin(k * Math.PI / 6) * p.r[0]]))].map(q => [mid[0] + q[0], mid[1] + q[1]]);
      grow(pts); shapes.push({ gi, d: mid[2] + arm([0, p.r[1] / 3, 0])[2], col: p.col, pts: hull(pts) }); continue;
    }
    const A = [[p.r[0], 0, 0], [0, p.r[1], 0], [0, 0, p.r[2]]].map(arm), xx = A.reduce((a, q) => a + q[0] * q[0], 0), yy = A.reduce((a, q) => a + q[1] * q[1], 0), xy = A.reduce((a, q) => a + q[0] * q[1], 0);
    const m = (xx + yy) / 2, r = Math.hypot((xx - yy) / 2, xy), rx = Math.sqrt(m + r), ry = Math.sqrt(Math.max(0, m - r)), rot = Math.atan2(2 * xy, xx - yy) / 2;
    grow([[mid[0] - Math.sqrt(xx), mid[1] - Math.sqrt(yy)], [mid[0] + Math.sqrt(xx), mid[1] + Math.sqrt(yy)]]);
    // its nearest point decides what covers what: an eye sits on a face
    shapes.push({ gi, d: mid[2] + 0.8 * Math.hypot(...A.map(q => q[2])), col: p.col, o: [mid[0], mid[1], rx, ry, rot * 180 / Math.PI] });
  } });
  const side = Math.max(box[2] - box[0], box[3] - box[1]) * 1.1, k = 100 / side, ox = 50 - k * (box[0] + box[2]) / 2, oy = 50 - k * (box[1] + box[3]) / 2;
  const draw = (s, ink) => { const pen = ink ? `fill="${INK}" stroke="${INK}" stroke-width="5"` : `fill="${s.col}"`;
    return s.pts ? `<polygon points="${s.pts.map(q => n(q[0] * k + ox) + "," + n(q[1] * k + oy)).join(" ")}" ${pen}/>` : `<ellipse cx="${n(s.o[0] * k + ox)}" cy="${n(s.o[1] * k + oy)}" rx="${n(s.o[2] * k)}" ry="${n(s.o[3] * k)}" transform="rotate(${n(s.o[4])} ${n(s.o[0] * k + ox)} ${n(s.o[1] * k + oy)})" ${pen}/>`; };
  // each group is outlined as a whole, the far ones first, so a leg stands out from the body and an eye has no thick rim
  const near = gi => { const g = shapes.filter(s => s.gi === gi); return g.reduce((a, s) => a + s.d, 0) / g.length; };
  const order = SHAPES[f.id].groups.map((g, gi) => [gi, g.over ? 100 : g.move === "head" ? 99 : near(gi)]).sort((a, b) => a[1] - b[1]);
  const body = order.map(([gi]) => { const g = shapes.filter(s => s.gi === gi).sort((a, b) => a.d - b.d); return g.map(s => draw(s, true)).join("") + g.map(s => draw(s, false)).join(""); }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 104 104"><g stroke-linejoin="round">${body}</g></svg>\n`;
}
if (process.argv[1]?.endsWith("wild-pics.mjs")) for (const f of WILD) {
  let old = ""; try { old = readFileSync(fileOf(f), "utf8"); } catch {}
  if (old !== svgOf(f)) { writeFileSync(fileOf(f), svgOf(f)); console.log("wrote", f.id); }
}
