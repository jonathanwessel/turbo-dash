// 🌴 Dino Jungle's own pictures in public/emoji/ (v1.43): the world, its tracks and its special car's counter, each drawn
// from what the track shows (src/toy/jungle-view.js), in its colors. They wear codes nothing else in the game uses, so
// they take the place of a Twemoji picture:
//   🌴 the world (a long-necked dinosaur looks over the leaves), 🪢 a vine with its red bar, 👣 a dinosaur of the herd,
//   🪵 the log bridge over its river, 🗻 the volcano at night, 🦖 King Chomp, its boss (v1.44)
//   node scripts/jungle-pics.mjs   -> writes the pictures (then npm run emoji lists them)
//   scripts/test-jungle.mjs checks each file is still this drawing
import { readFileSync, writeFileSync } from "node:fs";

const INK = "#2b1b12";
/* shapes on a 100 by 100 sheet, each with a dark rim: o an oval, p a closed shape, l a thick round line */
const o = (cx, cy, rx, ry, c, rot = 0, rim = 1) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ""}${rim ? ` stroke="${INK}" stroke-width="5" paint-order="stroke"` : ""}/>`;
const p = (pts, c, rim = 1) => `<polygon points="${pts}" fill="${c}"${rim ? ` stroke="${INK}" stroke-width="5" paint-order="stroke"` : ""}/>`;
const l = (pts, w, c, rim = 1) => (rim ? `<polyline points="${pts}" fill="none" stroke="${INK}" stroke-width="${w + 5}"/>` : "") + `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const eye = (x, y, r = 5) => o(x, y, r, r * 1.15, "#ffffff", 0, 0) + o(x + r * 0.3, y, r * 0.55, r * 0.7, INK, 0, 0);

export const PICS = {
  "🌴": () => [
    o(50, 50, 47, 47, "#aee9f5"),
    l("34,92 38,66 50,42 56,30", 17, "#b06be0"), o(62, 26, 19, 13, "#b06be0", -6), o(73, 30, 10, 8, "#ecd3ff", -4, 0), eye(60, 20, 6),
    ...[[44, 58], [40, 72], [50, 45]].map(([x, y]) => o(x, y, 3.4, 3, "#8a44bd", 0, 0)),
    o(20, 84, 19, 14, "#2f9e44"), o(78, 82, 20, 15, "#46b84e"), o(50, 91, 24, 10, "#59c73f"),
  ],
  "🪢": () => [
    l("58,4 46,18 50,34", 10, "#5d8a2a"),
    o(30, 14, 15, 8, "#8be04e", 24), o(70, 24, 15, 8, "#8be04e", -24),
    l("50,36 18,76", 6, "#5d8a2a"), l("50,36 82,76", 6, "#5d8a2a"),
    l("14,80 86,80", 18, "#ff2f3c"), o(12, 80, 11, 11, "#ffffff"), o(88, 80, 11, 11, "#ffffff"),
  ],
  "👣": () => [
    p("40,56 12,46 3,30 10,58 34,74", "#ff8a2a"),
    l("40,72 28,82 34,94", 8, "#c2410c"), l("54,72 66,82 60,95", 8, "#ff8a2a"),
    p("22,46 29,34 34,47", "#c2410c"), p("36,42 44,29 48,42", "#c2410c"), p("46,24 53,9 60,20", "#c2410c"),
    o(44, 60, 19, 17, "#ff8a2a"), o(49, 64, 12, 11, "#ffe0a8", 0, 0),
    l("54,52 60,34", 15, "#ff8a2a"), o(66, 27, 17, 13, "#ff8a2a"), o(82, 32, 12, 8.5, "#ff8a2a"), eye(66, 23, 5.5),
    l("76,37 90,36", 2.5, INK, 0), l("60,56 70,61", 5, "#ff8a2a"),
  ],
  "🪵": () => [
    p("0,60 100,60 100,96 0,96", "#3fb4ee"), l("10,74 26,70 42,74", 4, "#d6f3ff", 0), l("60,86 76,82 92,86", 4, "#d6f3ff", 0),
    p("36,20 64,20 84,82 16,82", "#c08a4e"),
    ...[[31, 34], [27, 46], [23, 59], [19, 71]].map(([x, y]) => l(`${x},${y} ${100 - x},${y}`, 3, "#8a5a30", 0)),
    l("30,18 10,84", 13, "#8a5a30"), l("70,18 90,84", 13, "#8a5a30"),
    o(10, 86, 10, 9, "#f0cf98"), o(90, 86, 10, 9, "#f0cf98"), o(10, 86, 4.5, 4, "#c08a4e", 0, 0), o(90, 86, 4.5, 4, "#c08a4e", 0, 0),
  ],
  "🦖": () => [
    ...[[22, 46, 4, 40, 18, 62], [28, 30, 9, 20, 20, 46], [40, 18, 27, 4, 27, 32], [56, 12, 48, -1, 40, 18]].map(q => p(`${q[0]},${q[1]} ${q[2]},${q[3]} ${q[4]},${q[5]}`, "#ff8a2a")),
    p("20,98 18,52 26,26 48,12 70,14 94,30 97,48 66,56 60,62 92,66 90,80 66,86 60,98", "#4f9e3a"),
    p("60,60 96,50 92,68 64,72", "#8a1c2c", 0),
    ...[66, 75, 84].map(x => p(`${x - 4.5},${55.5 - (x - 66) * 0.25} ${x + 4.5},${53 - (x - 66) * 0.25} ${x + 1},${64 - (x - 66) * 0.2}`, "#ffffff", 0)), ...[70, 79, 87].map(x => p(`${x - 4},69 ${x + 4},68 ${x},60`, "#ffffff", 0)),
    p("30,98 32,78 48,74 58,84 56,98", "#d9ec9a", 0),
    o(58, 32, 9, 9, "#ffffff"), o(61, 33, 4.5, 5, INK, 0, 0), l("44,20 68,27", 6, "#2f6b22", 0), o(88, 33, 2.6, 2, INK, 0, 0),
  ],
  "🗻": () => [
    o(50, 50, 47, 47, "#2a2358"), ...[[22, 32], [80, 40], [70, 15]].map(([x, y]) => o(x, y, 2.4, 2.4, "#fff6a8", 0, 0)),
    p("38,42 62,42 90,88 10,88", "#74508a"),
    p("38,42 62,42 66,50 58,54 60,74 52,66 48,82 43,60 36,66 35,48", "#ff6a1a", 0), p("38,42 62,42 64,47 36,47", "#ffd23c", 0),
    o(50, 25, 6.5, 6.5, "#ffa726"), o(33, 18, 5, 5, "#ffa726"), o(65, 28, 4.5, 4.5, "#ffd23c"),
  ],
};
export const fileOf = ch => new URL(`../public/emoji/${ch.codePointAt(0).toString(16)}.svg`, import.meta.url);
export const svgOf = ch => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 104 104"><g stroke-linecap="round" stroke-linejoin="round">${PICS[ch]().join("")}</g></svg>\n`;

if (process.argv[1]?.endsWith("jungle-pics.mjs")) for (const ch of Object.keys(PICS)) {
  let old = ""; try { old = readFileSync(fileOf(ch), "utf8"); } catch {}
  if (old !== svgOf(ch)) { writeFileSync(fileOf(ch), svgOf(ch)); console.log("wrote", ch); }
}
