// 🐾 The pets' pictures in public/emoji/ (v1.42), made from the game's own drawing (src/pet.js drawPet), so a pet's sticker
// in the book is the pet on the car. They take the place of the Twemoji faces with the same codes (🐶 🐱 🐰), which Word
// Laps shows too.
//   node scripts/pet-pics.mjs           -> writes the pictures
//   scripts/test-pet.mjs checks each file is still the drawing
import { readFileSync, writeFileSync } from "node:fs";
import { PETS, drawPet } from "../src/pet.js";

const n = v => String(Math.round(v * 100) / 100);
export const fileOf = p => new URL(`../public/emoji/${p.icon.codePointAt(0).toString(16)}.svg`, import.meta.url);
/* a canvas that writes SVG: only the calls drawPet makes with no scale or hop (100 units high, sitting) */
export function svgOf(p) {
  const out = []; let d = "";
  const arc = (x, y, rx, ry, rot, a, b) => {
    const at = t => { const u = Math.cos(t) * rx, v = Math.sin(t) * ry; return `${n(x + u * Math.cos(rot) - v * Math.sin(rot))} ${n(y + u * Math.sin(rot) + v * Math.cos(rot))}`; };
    const turn = n(rot * 180 / Math.PI), whole = b - a > Math.PI * 1.999, mid = (a + b) / 2;
    d += `${d ? "L" : "M"}${at(a)}` + (whole ? `A${n(rx)} ${n(ry)} ${turn} 0 1 ${at(mid)}A${n(rx)} ${n(ry)} ${turn} 0 1 ${at(b)}Z` : `A${n(rx)} ${n(ry)} ${turn} ${b - a > Math.PI ? 1 : 0} 1 ${at(b)}`);
  };
  const ctx = {
    save() {}, restore() {}, translate(x, y) { if (x || y) throw new Error("the picture is drawn at 0, 0"); }, scale(k) { if (k !== 1) throw new Error("the picture is drawn at full size"); },
    beginPath() { d = ""; }, closePath() { d += "Z"; },
    moveTo(x, y) { d += `M${n(x)} ${n(y)}`; }, lineTo(x, y) { d += `L${n(x)} ${n(y)}`; }, quadraticCurveTo(a, b, x, y) { d += `Q${n(a)} ${n(b)} ${n(x)} ${n(y)}`; },
    ellipse: arc, arc: (x, y, r, a, b) => arc(x, y, r, r, 0, a, b),
    fill() { out.push(`<path d="${d}" fill="${ctx.fillStyle}"/>`); }, stroke() { out.push(`<path d="${d}" fill="none" stroke="${ctx.strokeStyle}" stroke-width="${n(ctx.lineWidth)}"/>`); },
    fillRect(x, y, w, h) { out.push(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${ctx.fillStyle}"/>`); },
    strokeRect(x, y, w, h) { out.push(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="none" stroke="${ctx.strokeStyle}" stroke-width="${n(ctx.lineWidth)}"/>`); },
  };
  drawPet(ctx, 0, 0, 100, p.id, { t: 1, cheer: 0 });
  const top = { puppy: 88, kitten: 102, bunny: 117, panda: 93, chick: 97 }[p.id], side = top + 3;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(-side / 2)} ${n(-top)} ${side} ${side}"><g stroke-linecap="round" stroke-linejoin="round">${out.join("")}</g></svg>\n`;
}
if (process.argv[1]?.endsWith("pet-pics.mjs")) for (const p of PETS) {
  let old = ""; try { old = readFileSync(fileOf(p), "utf8"); } catch {}
  if (old !== svgOf(p)) { writeFileSync(fileOf(p), svgOf(p)); console.log("wrote", p.id); }
}
