// 🎩 v1.60 funny hats. Now and then a rival comes to a race with a hat on its car. Finish ahead of that rival and the hat is the player's: it rides on their car, or on
// their pet's head. A dare comes from the races and never from a chance: after four races in a row with nothing new (S.gifts.quiet, src/surprise.js), so a player from
// Rank 6 on has something to win for weeks (M13, scripts/first-week.mjs). Only for fun: a hat changes no speed, no place and no coins (scripts/test-hats.mjs).
// Pure rules and one drawing: both race engines, the cards, the Garage and the career run use these.
import { drawBabyFish } from "./fish-draw.js";
import { drawChick } from "./chick-draw.js";
import { drawTeddy } from "./bear-draw.js";

/* in the order they come. The name reads after "New hat!" and on the card before the race */
export const HATS = [
  { id: "party", name: "Party hat" }, { id: "cowboy", name: "Cowboy hat" }, { id: "propeller", name: "Propeller hat" }, { id: "duck", name: "Rubber duck" }, { id: "pirate", name: "Pirate hat" },
  { id: "bunny", name: "Bunny ears" }, { id: "chef", name: "Chef hat" }, { id: "crown", name: "Crown" }, { id: "alien", name: "Alien eyes" }, { id: "top", name: "Top hat" },
  { id: "viking", name: "Viking hat" }, { id: "mushroom", name: "Mushroom" }, { id: "beanie", name: "Winter hat" }, { id: "wizard", name: "Wizard hat" }, { id: "pizza", name: "Pizza" },
  { id: "builder", name: "Builder hat" }, { id: "unicorn", name: "Unicorn horn" }, { id: "sun", name: "Sun hat" },
  // 🍦 v1.78 from the Ice Cream shop: after this many friends served in all its runs (src/icecream.js). No rival brings one
  { id: "cone", name: "Ice cream cone", ice: 50 }, { id: "sundae", name: "Sundae", ice: 150 },
  // 🐠 v1.80 from the baby fish run in Deep Blue: after this many fish home in all its runs
  { id: "bowl", name: "Fish bowl", fish: 50 }, { id: "octopus", name: "Octopus", fish: 150 },
  // 🐧 v1.82 from the baby penguin run on Glacier Rink: after this many penguins home in all its runs
  { id: "igloo", name: "Igloo", chick: 40 }, { id: "penguin", name: "Penguin", chick: 110 },
  // 🧸 v1.83 from the teddy run in Toy Track World: after this many teddies in bed in all its runs
  { id: "nightcap", name: "Sleepy hat", bear: 45 }, { id: "teddy", name: "Teddy bear", bear: 130 },
];
/* the hats the rivals bring, and how many of them the player has */
export const DARES = HATS.filter(h => !h.ice && !h.fish && !h.chick && !h.bear);
export const daresWon = S => DARES.filter(h => S.hats.includes(h.id)).length;
export const hatOf = id => HATS.find(h => h.id === id) || null;
export const DARE = { rank: 6, quiet: 4 };
/* which rival has it, by its number in RIVALS (0 is the fastest, 4 the slowest). After a lost dare it is a slow one, so nobody is stuck on a hat */
const TURNS = [3, 2, 4, 1, 0], SLOW = [4, 3];

/* The dare of this race, { hat, i }, or null. week: the rival of the week in it ({ i }), who wears a target and never a hat too. treasure and rare: a race with a treasure
   chest or a rare friend has enough to look at */
export function dareFor(track, S, { rare = null, treasure = null, week = null } = {}) {
  if (track.built || rare || treasure || S.rank < DARE.rank || (S.gifts?.quiet || 0) < DARE.quiet) return null;
  const next = DARES.find(h => !S.hats.includes(h.id)); if (!next) return null;
  const n = daresWon(S) % TURNS.length, order = S.dareLost ? SLOW : [...TURNS.slice(n), ...TURNS.slice(0, n)];
  return { hat: next.id, i: order.find(i => i !== week?.i) };
}
/* The race is over. standings: racer numbers in finishing order (0 the player, k rival k - 1). Ahead of the rival with the hat: it is the player's. Returns true when won */
export function dareResult(S, dare, standings) {
  const me = standings.indexOf(0), them = standings.indexOf(dare.i + 1), won = me >= 0 && them >= 0 && me < them;
  if (won) { if (!S.hats.includes(dare.hat)) S.hats.push(dare.hat); S.dareLost = 0; } else S.dareLost = Math.min(99, S.dareLost + 1);
  return won;
}
/* a tap on a hat the player has: on, or off again ("" is no hat) */
export function wearHat(S, id) { if (id && !S.hats.includes(id)) return false; S.hat = S.hat === id ? "" : id; return true; }

/* ---------- in a race: both engines call these ---------- */
/* the rival with the hat wears it. Its car is a copy, so the hat is gone in the next race */
export function startDare(race, dare) {
  race.dare = null; const c = dare && race.rivals.length > 1 && race.rivals[dare.i]; if (!c) return;
  c.def = { ...c.def, hat: dare.hat }; c.dare = true; race.dare = { c, name: c.def.name, past: false };
}
/* the end of a step: the first time the player is past that rival, a word says so */
export function tickDare(race) {
  const D = race.dare; if (!D || D.past || race.state !== "race" || race.raceTime < 3 || race.player.dist <= D.c.dist) return;
  D.past = true; race.popup("PAST " + D.name.toUpperCase() + "!", "#ffd400"); race.hooks.sfx("coin");
}

/* ---------- the drawing ---------- */
const INK = "#10142a";
/* how wide a hat is beside its car, and beside the pet that wears it (shares of the car's width) */
export const HAT_W = 0.44, HAT_PET = 0.27;
/* the tallest hat, in hat widths (scripts/test-hats.mjs measures them all) */
export const HAT_TALL = 0.95;
/* each hat on a sheet 100 wide, standing on 0 with up being negative. o an oval, p a closed shape, l a thick line, c a closed curve (corners, then the points it bends to) */
const LOOK = {
  party(g) { g.p([-27, -4, 27, -4, 3, -72, -3, -72], "#ff3fa4"); g.p([-20, -24, 20, -24, 15, -38, -15, -38], "#ffd400", 0); g.p([-10, -52, 10, -52, 6, -64, -6, -64], "#3cf2ff", 0); g.o(0, -5, 30, 6, "#ffffff"); g.o(0, -77, 11, 11, "#ffffff"); },
  cowboy(g) { g.c([-22, -14, -30, -62, -8, -56, 0, -48, 8, -56, 30, -62, 22, -14], "#b5702e"); g.p([-24, -26, 24, -26, 23, -14, -23, -14], "#e8262b"); g.c([-50, -26, -30, -2, 0, -1, 30, -2, 50, -26, 26, -13, 0, -12, -26, -13], "#c98744"); },
  propeller(g, t) {
    const s = Math.cos(t * 14); g.l([0, -44, 0, -62], 5, "#59606b"); g.o(s * 20, -63, Math.abs(s) * 20 + 3, 6, "#e8262b"); g.o(-s * 20, -63, Math.abs(s) * 20 + 3, 6, "#3ddc5a"); g.o(0, -63, 5, 5, "#ffd400");
    g.dome(30, 44, "#ffd400"); g.p([-10, -43, 10, -43, 13, -6, -13, -6], "#1f8cff", 0); g.o(0, -5, 36, 7, "#e8262b");
  },
  duck(g) { g.p([26, -34, 48, -50, 42, -20], "#ffd92e"); g.o(4, -22, 36, 21, "#ffd92e"); g.o(12, -24, 17, 11, "#ffb300"); g.o(-18, -52, 21, 20, "#ffd92e"); g.o(-39, -48, 12, 6.5, "#ff7a1f"); g.o(-24, -57, 4.5, 5.5, INK, 0); g.o(-22.5, -59, 1.8, 1.8, "#fff", 0); },
  pirate(g) { g.c([-50, -14, -38, -44, 0, -66, 38, -44, 50, -14, 24, -22, 0, -24, -24, -22], "#2b2b36"); g.c([-50, -14, -24, -22, 0, -24, 24, -22, 50, -14, 26, -6, 0, -4, -26, -6], "#ffd400"); g.l([-14, -30, 14, -40], 5, "#fff"); g.l([14, -30, -14, -40], 5, "#fff"); g.o(0, -42, 11, 10, "#fff", 0); g.o(-4, -42, 3, 3.5, "#2b2b36", 0); g.o(4, -42, 3, 3.5, "#2b2b36", 0); },
  bunny(g) { for (const s of [-1, 1]) { g.o(s * 17, -48, 12, 34, "#ffffff", 1, s * 0.2); g.o(s * 17, -47, 6, 24, "#ff9dbb", 0, s * 0.2); } g.l([-34, -4, -24, -14, 0, -18, 24, -14, 34, -4], 8, "#ff5fa8"); },
  chef(g) { g.o(-23, -48, 19, 17, "#ffffff"); g.o(23, -48, 19, 17, "#ffffff"); g.o(0, -56, 24, 20, "#ffffff"); g.p([-26, -42, 26, -42, 24, -2, -24, -2], "#ffffff"); g.p([-30, -48, 30, -48, 25, -34, -25, -34], "#ffffff", 0); g.p([-25, -15, 25, -15, 24, -2, -24, -2], "#1f8cff"); },
  crown(g) { g.p([-36, -4, -42, -54, -20, -32, 0, -64, 20, -32, 42, -54, 36, -4], "#ffd400"); g.p([-36, -14, 36, -14, 35, -4, -35, -4], "#ff9d00", 0); for (const [x, y, c] of [[-42, -56, "#e8262b"], [0, -66, "#1f8cff"], [42, -56, "#e8262b"]]) g.o(x, y, 7, 7, c); g.o(0, -26, 7, 9, "#e8262b"); },
  alien(g, t) { const w = Math.sin(t * 7) * 4; for (const s of [-1, 1]) { g.l([s * 12, -8, s * 18 + w * 0.4, -30, s * 26 + w, -52], 6, "#2fbf3a"); g.o(s * 27 + w, -62, 17, 17, "#ffffff"); g.o(s * 27 + w, -62, 8, 9, INK, 0); g.o(s * 27 + w + 3, -66, 3, 3, "#fff", 0); } g.o(0, -7, 30, 9, "#7dff6a"); },
  top(g) { g.p([-25, -8, -29, -74, 29, -74, 25, -8], "#2b2b36"); g.o(0, -74, 29, 7, "#4a4a5e"); g.p([-26, -26, 26, -26, 25, -9, -25, -9], "#e8262b"); g.o(0, -6, 46, 8, "#2b2b36"); },
  viking(g) { for (const s of [-1, 1]) g.c([s * 24, -36, s * 42, -36, s * 50, -72, s * 30, -54, s * 20, -46], "#fff0c9"); g.dome(34, 48, "#9aa4b1"); g.p([-5, -47, 5, -47, 6, -8, -6, -8], "#ffd400"); g.p([-36, -16, 36, -16, 36, -2, -36, -2], "#ffd400"); for (const x of [-24, 24]) g.o(x, -9, 3.5, 3.5, "#8a5a2b", 0); },
  mushroom(g) { g.p([-15, -32, 15, -32, 20, -1, -20, -1], "#fff0d8"); g.c([-46, -26, -40, -70, 0, -76, 40, -70, 46, -26, 20, -20, -20, -20], "#e8262b"); for (const [x, y, r] of [[-24, -42, 9], [2, -56, 11], [27, -40, 8]]) g.o(x, y, r, r * 0.9, "#ffffff", 0); },
  beanie(g) { g.o(0, -62, 13, 12, "#ffffff"); g.dome(33, 54, "#1f8cff"); g.p([-31, -30, 31, -30, 25, -42, -25, -42], "#ffffff", 0); g.p([-37, -20, 37, -20, 37, -2, -37, -2], "#e8262b"); for (const x of [-22, -7, 8, 23]) g.l([x, -17, x, -6], 3, "#ffffff", 0); },
  wizard(g) { g.c([-28, -8, -14, -44, 16, -88, 8, -50, 28, -8], "#5a34c9"); for (const [x, y, r] of [[-8, -24, 7], [8, -40, 6], [6, -62, 4.5]]) g.star(x, y, r, "#ffd400"); g.o(0, -6, 46, 8, "#5a34c9"); g.p([-28, -20, 27, -20, 28, -9, -28, -9], "#ffd400", 0); },
  pizza(g) { g.p([-42, -58, 42, -58, 0, -1], "#ffcf4a"); g.l([-42, -60, 0, -66, 42, -60], 13, "#c67a3a"); for (const [x, y, r] of [[-17, -46, 8], [14, -44, 8], [-1, -26, 7]]) g.o(x, y, r, r, "#e8262b", 0); g.o(1, -52, 4, 3, "#2f9e44", 0); g.o(9, -30, 3, 4, "#2f9e44", 0); },
  builder(g) { g.dome(34, 48, "#ffb300"); g.p([-7, -51, 7, -51, 9, -10, -9, -10], "#ffd84d"); for (const s of [-1, 1]) g.l([s * 20, -38, s * 23, -14], 4, "#d98a00", 0); g.o(0, -7, 45, 8, "#ffb300"); },
  unicorn(g) { for (const s of [-1, 1]) g.p([s * 16, -12, s * 38, -40, s * 36, -8], "#ffffff"); g.p([-11, -12, 11, -12, 2, -84, -2, -84], "#ffd400"); g.l([-7, -30, 8, -36], 4, "#ff9d00", 0); g.l([-5, -48, 6, -54], 4, "#ff9d00", 0); for (const [x, c] of [[-26, "#ff5fa8"], [-9, "#3cc8ff"], [9, "#b06bff"], [26, "#3ddc5a"]]) g.o(x, -9, 11, 9, c); },
  sun(g) { g.dome(27, 42, "#ffe28a"); g.p([-28, -22, 28, -22, 28, -10, -28, -10], "#ff5fa8"); g.o(0, -7, 49, 9, "#ffe28a"); for (let k = 0; k < 5; k++) g.o(18 + Math.cos(k * 1.257) * 8, -23 + Math.sin(k * 1.257) * 8, 6, 6, "#ffffff", 0); g.o(18, -23, 5, 5, "#ff9d00", 0); },
  // 🍦 v1.78 dropped on the roof upside down, and melting
  cone(g) {
    g.p([-21, -36, 21, -36, 0, -92], "#e8a04a"); for (const s of [-1, 1]) { g.l([s * 15, -44, s * -5, -76], 3, "#b8712a", 0); g.l([s * 2, -42, s * -9, -62], 3, "#b8712a", 0); }
    g.o(0, -6, 42, 9, "#ff8fcb"); g.dome(33, 38, "#ff8fcb"); g.o(-30, -4, 11, 6, "#ff8fcb", 0); g.o(27, -4, 13, 6, "#ff8fcb", 0); g.o(-14, -30, 7, 5, "#ffd3ec", 0, -0.5);
    for (const [x, y, c, a] of [[-19, -17, "#ffd400", 0.6], [-4, -20, "#1f8cff", -0.5], [9, -31, "#ffffff", 0.4], [14, -14, "#3ddc5a", 0.9], [23, -22, "#ffd400", -0.4]]) g.o(x, y, 5, 2.4, c, 0, a);
  },
  sundae(g) {
    g.l([3, -86, 10, -94], 3, "#2f9e44", 0); g.o(-19, -48, 19, 18, "#ff8fcb"); g.o(19, -48, 19, 18, "#fff3d6"); g.o(0, -61, 19, 18, "#8a5230"); g.o(-6, -68, 5, 4, "#c08a62", 0); g.o(0, -82, 8, 8, "#e8262b"); g.o(-3, -85, 2.4, 2.4, "#ffffff", 0);
    g.o(0, -5, 25, 6, "#4fc3ff"); g.p([-41, -41, 41, -41, 18, -9, -18, -9], "#4fc3ff"); g.p([-31, -36, -21, -36, -11, -14, -16, -14], "#c9f0ff", 0);
  },
  // 🐠 v1.80 one of the baby fish swims in it, drawn as in the run. The water and the sand are the lower part of the round glass
  bowl(g, t) {
    const low = (from, rx, ry) => { const P = [], a0 = Math.asin((from + 38) / ry); for (let k = 0; k <= 14; k++) { const a = a0 + (Math.PI - 2 * a0) * k / 14; P.push(Math.cos(a) * rx, -38 + Math.sin(a) * ry); } return P; };
    g.o(0, -38, 44, 37, "#e4f8ff"); g.p(low(-54, 41, 34), "#4fc3ff", 0); g.p(low(-14, 41, 34), "#ffe08a", 0); g.l([-24, -12, -26, -26, -22, -36], 4, "#2f9e44", 0);
    g.fish(Math.sin(t * 1.4) * 7 + 3, -34 + Math.sin(t * 3) * 2, 50, t, Math.cos(t * 1.4) >= 0 ? 1 : -1); g.o(27, -44, 3.5, 3.5, "#ffffff", 0); g.o(22, -52, 2.4, 2.4, "#ffffff", 0);
    g.o(0, -73, 29, 7, "#ffffff"); g.o(0, -73, 22, 3.6, "#9fdcf5", 0); g.l([-33, -50, -28, -60], 5, "#ffffff", 0);
  },
  // it holds on to the roof with its arms. Orange: purple is the color of the spiky balls
  octopus(g, t) {
    for (const s of [-1, 1]) for (const [x, y, u, v, k] of [[20, -20, 42, -22, 0], [14, -14, 27, -5, 1]]) { const w = Math.sin(t * 4 + k * 2 + s) * 2; g.l([s * x * 0.6, -26, s * x, y, s * (u - 6), v + 14 * (1 - k), s * u, v + w], 11, "#ff7a2f"); }
    g.o(0, -50, 33, 33, "#ff7a2f"); g.o(-13, -72, 8, 5, "#ffc08a", 0, -0.5); for (const [x, y] of [[-6, -9], [6, -9]]) g.o(x, y, 8, 7, "#ff7a2f");
    for (const s of [-1, 1]) { g.o(s * 12, -48, 10, 12, "#ffffff", 0); g.o(s * 11, -46, 5, 6.5, INK, 0); g.o(s * 11 + 2, -49, 2, 2, "#ffffff", 0); g.o(s * 23, -34, 5, 3, "#ff4f6a", 0); } g.l([-7, -30, 0, -26, 7, -30], 3.5, INK, 0);
  },
  // 🐧 v1.82 blue lines between the blocks: all white, it read as a snowball. One of the chicks looks out of the door
  igloo(g, t) {
    g.dome(44, 58, "#f2fbff"); for (const [x0, y0, x1, y1] of [[-41, -24, 41, -24], [-31, -43, 31, -43], [-14, -62, -14, -44], [14, -62, 14, -44], [-27, -42, -27, -25], [27, -42, 27, -25]]) g.l([x0, y0, x1, y1], 3, "#5fb4ea", 0);
    g.dome(20, 32, "#17335e"); g.chick(0, -4, 27, t); g.l([-46, -3, 46, -3], 6, "#ffffff");
  },
  // a grown one with a red scarf, on its feet
  penguin(g, t) {
    for (const s of [-1, 1]) { g.o(s * 11, -4, 10, 5, "#ff9d00"); g.o(s * 27, -34 + Math.sin(t * 5) * 2, 7, 18, "#22304f", 1, s * -0.35); }
    g.o(0, -44, 27, 41, "#22304f"); g.o(0, -33, 19, 28, "#ffffff", 0); for (const s of [-1, 1]) { g.o(s * 8, -64, 9, 9, "#ffffff", 0); g.o(s * 7, -63, 4, 5, INK, 0); g.o(s * 7 + 1.5, -65, 1.6, 1.6, "#ffffff", 0); }
    g.p([-8, -57, 8, -57, 0, -48], "#ffb01f"); g.l([-22, -43, 0, -39, 22, -43], 8, "#ff3b4e"); g.l([13, -40, 17, -22], 8, "#ff3b4e");
  },
  // 🧸 v1.83 a sleeping cap: its tip hangs down on one side with a white ball
  nightcap(g, t) { const w = Math.sin(t * 3) * 2; g.c([-34, -4, -28, -48, 0, -76, 30, -64, 38 + w, -34, 26, -42, 24, -26, 34, -4], "#3f6fe8"); for (const [x, y, r] of [[-12, -30, 7], [8, -52, 6], [14, -26, 5]]) g.star(x, y, r, "#ffe14d"); g.l([-31, -7, 31, -7], 14, "#ffffff"); g.o(37 + w, -30, 9, 9, "#ffffff"); },
  teddy(g, t) { g.teddy(0, -3, 84, t); },
};
/* one hat: (x, yb) is the middle of where it sits, w how wide its sheet is */
export function drawHat(ctx, x, yb, w, id, t = 0) {
  const draw = LOOK[id]; if (!draw || w < 3) return;
  const k = w / 100, lw = Math.max(4, 1.1 / k);
  ctx.save(); ctx.translate(x, yb); ctx.scale(k, k); ctx.lineJoin = "round"; ctx.lineCap = "round";
  const done = (fill, edge) => { if (edge) { ctx.strokeStyle = INK; ctx.lineWidth = lw * 2; ctx.stroke(); } ctx.fillStyle = fill; ctx.fill(); };
  draw({
    o(cx, cy, rx, ry, fill, edge = 1, rot = 0) { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); done(fill, edge); },
    p(P, fill, edge = 1) { ctx.beginPath(); ctx.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) ctx.lineTo(P[i], P[i + 1]); ctx.closePath(); done(fill, edge); },
    l(P, wide, fill, edge = 1) { ctx.beginPath(); ctx.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) ctx.lineTo(P[i], P[i + 1]); if (edge) { ctx.strokeStyle = INK; ctx.lineWidth = wide + lw * 2; ctx.stroke(); } ctx.strokeStyle = fill; ctx.lineWidth = wide; ctx.stroke(); },
    // a closed soft shape: it bends at each point and passes the middle between two of them
    c(P, fill) { const n = P.length / 2, at = i => [P[(i % n) * 2], P[(i % n) * 2 + 1]], mid = i => { const a = at(i), b = at(i + 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }; ctx.beginPath(); ctx.moveTo(...mid(n - 1)); for (let i = 0; i < n; i++) ctx.quadraticCurveTo(...at(i), ...mid(i)); ctx.closePath(); done(fill, 1); },
    dome(rx, h, fill) { ctx.beginPath(); ctx.ellipse(0, -5, rx, h, 0, Math.PI, Math.PI * 2); ctx.closePath(); done(fill, 1); },
    teddy(cx, yb, h, t) { drawTeddy(ctx, cx, yb, h, 0, { t, up: true }); },
    chick(cx, yb, h, t) { drawChick(ctx, cx, yb, h, 0, { t }); },
    fish(cx, cy, w, t, dir) { drawBabyFish(ctx, cx, cy, w, 0, { t, dir }); },
    star(cx, cy, r, fill) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } ctx.closePath(); done(fill, 0); },
  }, t);
  ctx.restore();
}
/* the mark over the rival with the hat, for when it is far up the road (the rival of the week wears no target in that race, or there are two cars to chase): the hat on a gold round with a tail down to the car. (x, y) is the tip of the tail, r its radius */
export function drawDareBadge(ctx, x, y, r, id) {
  const cy = y - r * 1.5; ctx.save(); ctx.lineJoin = "round"; ctx.lineWidth = Math.max(2, r * 0.16); ctx.strokeStyle = INK; ctx.fillStyle = "#ffd400";
  ctx.beginPath(); ctx.moveTo(x - r * 0.35, cy + r * 0.8); ctx.lineTo(x, y); ctx.lineTo(x + r * 0.35, cy + r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, cy, r, 0, Math.PI * 2); ctx.stroke(); ctx.fill(); ctx.fillStyle = "#e6f6ff"; ctx.beginPath(); ctx.arc(x, cy, r * 0.82, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  drawHat(ctx, x, cy + r * 0.6, r * 1.5, id, 0);
}
