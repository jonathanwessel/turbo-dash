// 🦌 The rare friends' pictures in public/emoji/ (v1.41), made from the race's own drawing (src/rare.js), so the sticker in
// the book is the friend the player saw. They take the place of the Twemoji picture with the same code. The hot-air
// balloon has no emoji of its own, so it wears the parachute's code (🪂), which nothing else in the game uses.
//   node scripts/rare-pics.mjs           -> writes the pictures (then npm run emoji lists them)
//   scripts/test-rare.mjs checks each file is still the drawing
import { readFileSync, writeFileSync } from "node:fs";
import { RARE, shapes } from "../src/rare.js";

const n = v => String(Math.round(v * 100) / 100), INK = "#2b1b12", EDGE = 2.4;
export const fileOf = f => new URL(`../public/emoji/${f.icon.codePointAt(0).toString(16)}.svg`, import.meta.url);
export function svgOf(f) {
  const out = [], pts = a => a.map(n).join(" ");
  shapes(f.id, {
    o(cx, cy, rx, ry, c, rot = 0, rim = 1) { out.push(`<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${c}"${rot ? ` transform="rotate(${n(rot * 180 / Math.PI)} ${n(cx)} ${n(cy)})"` : ""}${rim ? ` stroke="${INK}" stroke-width="${EDGE * 2}" paint-order="stroke"` : ""}/>`); },
    p(a, c, rim = 1) { out.push(`<polygon points="${pts(a)}" fill="${c}"${rim ? ` stroke="${INK}" stroke-width="${EDGE * 2}" paint-order="stroke"` : ""}/>`); },
    l(a, w, c, rim = 1) { if (rim) out.push(`<polyline points="${pts(a)}" fill="none" stroke="${INK}" stroke-width="${n(w + EDGE * 2)}"/>`); out.push(`<polyline points="${pts(a)}" fill="none" stroke="${c}" stroke-width="${n(w)}"/>`); },
  });
  const tall = f.top * 100 + 6, side = Math.max(116, tall + 4);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(-side / 2)} ${n(-(tall + side) / 2 + 3)} ${n(side)} ${n(side)}"><g stroke-linecap="round" stroke-linejoin="round">${out.join("")}</g></svg>\n`;
}
if (process.argv[1]?.endsWith("rare-pics.mjs")) for (const f of RARE) {
  let old = ""; try { old = readFileSync(fileOf(f), "utf8"); } catch {}
  if (old !== svgOf(f)) { writeFileSync(fileOf(f), svgOf(f)); console.log("wrote", f.id); }
}
