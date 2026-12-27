// v1.61 crazy races (M13, the fourth week), on the Moon too since v1.62. Now and then a race on a track the player has already won comes with a twist: giant rivals, Moon jumps, coins all
// over the road. It comes from the races, never from a chance: after three races in a row with nothing new (S.gifts.quiet, src/surprise.js), in turns with the rivals' hats
// while hats are left (src/hats.js). Eight twists, and then two at once, on every Earth road are more than 400 different races (and 160 more on the Moon), so it does not run out as a pile of things to find does.
// Only on a track won on that level before, so a twist never opens a track or makes a first win easy.
// Pure rules and one drawing: the race engine, the card before the race and the career run use these (scripts/test-crazy.mjs).
import { HATS } from "./hats.js";

/* rival, me: how big the rivals and the player's car are. gravity: 1 is Earth's. fill: how fast Turbo fills. road: what lies all over it. worlds: where it comes when not on Earth's roads alone */
export const TWISTS = [
  { id: "giant", name: "Giant rivals!", say: "Find a way past them", word: "GIANT RIVALS!", rival: 2.1 },
  { id: "coins", name: "Coin road!", say: "Grab all you can", word: "COIN ROAD!", road: "coins" },
  { id: "moon", name: "Moon jumps!", say: "Every ramp throws you high", word: "MOON JUMPS!", gravity: 0.32 },
  { id: "pads", name: "Boost road!", say: "Yellow stripes make you fast", word: "BOOST ROAD!", road: "pads" },
  { id: "tiny", name: "Tiny cars!", say: "Lots of room to pass", word: "TINY CARS!", rival: 0.55, me: 0.55 },
  { id: "jumps", name: "Jump road!", say: "How far can you fly?", word: "JUMP ROAD!", road: "jumps" },
  { id: "turbo", name: "Turbo party!", say: "Press Turbo again and again", word: "TURBO PARTY!", fill: 4 },
  { id: "boxes", name: "Box road!", say: "What will you get?", word: "BOX ROAD!", road: "boxes" },
  { id: "stars", name: "Star road!", say: "Drive into the fallen stars", word: "STAR ROAD!", road: "stars" },   // 🌙 v1.62
];
/* The worlds with crazy races, the twists each one has, and their pace: the fastest rival's speed as a share of the player's own top speed. A player who has won a road wins it
   again every time, so a crazy race is a close one again. Read by scripts/probes/twists.mjs, one world at a time: the newcomer bot wins about 7 in 10 on Earth and the kid bot 9 in 10. On the Moon the kid bot is
   the one to read (Rank 20 is three months in): 9 in 10 there in a Moon car, and the newcomer 4.
   Moon jumps are nothing new on the Moon, and its long flights would miss the next ramps of a Jump road, so it has a Star road in their place (v1.62) */
export const PACES = {
  earth: { giant: 1.17, coins: 1.18, moon: 1.17, pads: 1.21, tiny: 1.17, jumps: 1.25, turbo: 1.19, boxes: 1.18, "moon+jumps": 1.17 },   // in long Moon jumps a car misses the next ramps, so many ramps are no help there
  moon: { giant: 1.28, coins: 1.28, pads: 1.29, tiny: 1.28, turbo: 1.3, boxes: 1.29, stars: 1.29 },   // at Earth's numbers the Moon's own rivals were as fast already, and a crazy race was the plain one. At 1.32 the kid bot wins 6 in 10
};
const TWO = { earth: 1.18, moon: 1.285 };   // two at once: what each adds over this
export const paceFor = (q, world) => { const P = PACES[world] || PACES.earth; return P[q.id] ?? (q.two ? +(P[q.two[0].id] + P[q.two[1].id] - TWO[world]).toFixed(3) : TWO[world]); };
export const CRAZY = { rank: 8, quiet: 3 };
/* two twists at once ("giant+moon"), for a road that had all the single ones: not two that change the road, and not giant and tiny */
export const DOUBLES = TWISTS.flatMap((a, i) => TWISTS.slice(i + 1).filter(b => !(a.road && b.road) && !(a.rival && b.rival)).map(b => ({ ...a, ...b, id: a.id + "+" + b.id, two: [a, b], name: "Double crazy!", say: `${a.name.slice(0, -1)} and ${b.name[0].toLowerCase()}${b.name.slice(1, -1)}`, word: "DOUBLE CRAZY!" })));
/* a world's own twists, one at a time or two at once */
export const singlesIn = world => TWISTS.filter(q => q.id in (PACES[world] || {}));
export const doublesIn = world => DOUBLES.filter(q => q.two.every(t => t.id in (PACES[world] || {})));
export const twistOf = id => TWISTS.find(q => q.id === id) || DOUBLES.find(q => q.id === id) || null;
const key = (twist, track) => twist + ":" + track.id;

/* The twist of this race, or null. rare and treasure: a race with a rare friend or a treasure chest has enough to look at */
export function crazyFor(track, S, diff, { rare = null, treasure = null } = {}) {
  if (!PACES[track.world] || track.built || rare || treasure || S.rank < CRAZY.rank || (S.gifts?.quiet || 0) < CRAZY.quiet || S.bestD?.[track.id + ":" + diff] !== 1) return null;
  if (S.hats.length < HATS.length && (S.hats.length + S.crazy.n) % 2 === 0) return null;   // a hat's turn
  // the twist met least often so far that this road has not had yet. With every one met here, they start over
  const met = id => S.crazy.met.filter(k => k.startsWith(id + ":")).length, left = list => list.filter(q => !S.crazy.met.includes(key(q.id, track))), singles = singlesIn(track.world), one = left(singles), fresh = one.length ? one : left(doublesIn(track.world));
  return fresh.length ? fresh.reduce((a, q) => met(q.id) < met(a.id) ? q : a).id : singles[S.crazy.n % singles.length].id;
}
/* the race is over: it counts as something new, and is not the same again until every twist was on this road. Returns true the first time this twist is met here */
export function crazyDone(S, track, id) {
  const k = key(id, track), first = !S.crazy.met.includes(k);
  S.crazy.n++; if (first) S.crazy.met.push(k); return first;
}
/* the player picked the normal race: the next one comes after some more races */
export const crazyNo = S => { S.gifts.quiet = 0; };
/* a twist and a track, as the save keeps them */
export const crazyKey = k => typeof k === "string" && !!twistOf(k.split(":")[0]) && /^[a-z+]+:[a-zA-Z0-9_-]{1,24}$/.test(k);

/* ---------- the road ---------- */
/* Puts coins, boost stripes, ramps or boxes all over a road just built (its own copy, see buildTrack). start: the segment of the start line. No luck in it: the same road each time */
export function crazyRoad(segs, road, start, rampLen) {
  const LANES = [-0.55, 0, 0.55, 0], free = (i, n) => { for (let k = i - 2; k < i + n; k++) { const s = segs[k]; if (!s || s.ramp || s.gap || s.boxes || s.boost !== null || s.coins.length || s.star != null || s.finish) return false; } return true; };
  const end = segs.length - 30; let n = 0;
  if (road === "coins") { for (const s of segs) if (s.coins.length) s.coins = s.coins.filter(c => c.h); }   // its own rows take the place of the road's (the ones over a ramp stay)
  if (road === "coins") for (let i = start + 12; i < end; i += 6) if (free(i, 2)) for (const s of [-1, 1]) segs[i].coins.push({ offset: s * (0.38 + 0.24 * Math.sin(i * 0.045)), taken: false, big: 1.6 });   // two rows that weave, one on each side
  if (road === "pads") for (let i = start + 25; i < end; i += 34) { if (!free(i, 8)) continue; for (let j = 0; j < 6; j++) { segs[i + j].boost = LANES[n % 4]; segs[i + j].padId = 1000 + n; } n++; }
  if (road === "stars") for (let i = start + 25; i < end; i += 26) if (free(i, 3)) segs[i].star = LANES[n++ % 4];   // 🌙 v1.62 they fall as the car comes, as on Meteor Shower
  if (road === "boxes") for (let i = start + 25; i < end; i += 34) if (free(i, 3)) segs[i].boxes = [-0.6, 0, 0.6].map(offset => ({ offset, until: 0 }));
  if (road === "jumps") for (let i = start + 30; i < end; i += 46) {
    let k = i; while (k < i + 40 && !(free(k, rampLen + 2) && Math.abs(segs[k].curve) < 1.2)) k++;
    if (k >= i + 40 || k >= end) continue;
    segs[k].rampStart = true; for (let j = 0; j < rampLen; j++) segs[k + j].ramp = true; i = k;
  }
}

/* ---------- the picture on the card ---------- */
/* me: the player's car as it looks. draw: { car, coin, box, tank } from src/draw.js, handed in so the rules stay free of them */
export function drawTwist(ctx, W, H, id, me, rivals, draw, world = "earth", two = null) {
  const q = twistOf(id);
  if (q.two) {   // each in its own half, with a white line between them
    q.two.forEach((t, i) => { ctx.save(); ctx.beginPath(); ctx.rect(i * W / 2, 0, W / 2, H); ctx.clip(); ctx.translate(i * W / 2, 0); drawTwist(ctx, W / 2, H, t.id, me, rivals, draw, world, q.two); ctx.restore(); });
    ctx.fillStyle = "#ffffff"; ctx.fillRect(W / 2 - 3, 0, 6, H);
    // v1.62 a big plus between them: the two halves read as two roads to pick from
    const r = H * 0.15, bar = (a, b, c) => { ctx.fillStyle = c; ctx.fillRect(W / 2 - a, H / 2 - b, a * 2, b * 2); ctx.fillRect(W / 2 - b, H / 2 - a, b * 2, a * 2); }; ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(W / 2, H / 2, r * 1.15, 0, 7); ctx.fill(); ctx.fillStyle = "#ffd400"; ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, 7); ctx.fill(); bar(r * 0.62, r * 0.17, "#10142a"); return q;   // not red on white, which is a first-aid sign
  }
  const sky = H * 0.4, at = u => sky + (H - sky) * u, half = u => W * (0.05 + 0.37 * u);   // u: 0 at the horizon, 1 at the card's edge
  ctx.save(); const base = world === "moon"; ctx.fillStyle = base ? "#141b40" : "#7fd0ff"; ctx.fillRect(0, 0, W, sky); ctx.fillStyle = base ? "#8f95a3" : "#5fd068"; ctx.fillRect(0, sky, W, H);
  if (base) {   // 🌙 the Moon's own look: small stars, the Earth in the sky and a few craters
    ctx.fillStyle = "#ffffff"; for (let k = 0; k < 16; k++) { ctx.beginPath(); ctx.arc((k * 0.618 % 1) * W, (k * k * 0.383 % 0.93) * sky, H * 0.007, 0, 7); ctx.fill(); }
    const ex = Math.min(W * 0.16, H * 0.3), ey = H * 0.19, er = H * 0.12; ctx.fillStyle = "#2f8fff"; ctx.beginPath(); ctx.arc(ex, ey, er, 0, 7); ctx.fill(); ctx.fillStyle = "#4fd06a"; for (const [x, y, a, b] of [[-0.3, -0.25, 0.45, 0.32], [0.35, 0.35, 0.35, 0.28]]) { ctx.beginPath(); ctx.ellipse(ex + x * er, ey + y * er, a * er, b * er, 0.4, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#747a89"; for (const [x, u, r] of [[0.07, 0.3, 0.05], [0.9, 0.22, 0.04], [0.95, 0.62, 0.05], [0.03, 0.75, 0.035]]) { ctx.beginPath(); ctx.ellipse(W * x, at(u), W * r, W * r * 0.35, 0, 0, 7); ctx.fill(); }
  }
  if (id === "moon") { ctx.fillStyle = "#fff6cf"; ctx.beginPath(); ctx.arc(W * 0.86, H * 0.2, H * 0.14, 0, 7); ctx.fill(); ctx.fillStyle = "#e6d9a0"; for (const [x, y, r] of [[0.84, 0.17, 0.03], [0.885, 0.23, 0.025]]) { ctx.beginPath(); ctx.arc(W * x, H * y, H * r, 0, 7); ctx.fill(); } }
  ctx.fillStyle = base ? "#3d4250" : "#6b6f78"; ctx.beginPath(); ctx.moveTo(W / 2 - half(0), sky); ctx.lineTo(W / 2 + half(0), sky); ctx.lineTo(W / 2 + half(1), H); ctx.lineTo(W / 2 - half(1), H); ctx.closePath(); ctx.fill();
  const X = (lane, u) => W / 2 + lane * half(u);
  const stripes = (lane, u) => { for (let k = 0; k < 6; k++) { const a = u + k * 0.045 * (0.4 + u), b = u + (k + 1) * 0.045 * (0.4 + u); ctx.fillStyle = k % 2 ? "#ffd400" : "#ff7a00"; ctx.beginPath(); ctx.moveTo(X(lane, a) - half(a) * 0.3, at(a)); ctx.lineTo(X(lane, a) + half(a) * 0.3, at(a)); ctx.lineTo(X(lane, b) + half(b) * 0.3, at(b)); ctx.lineTo(X(lane, b) - half(b) * 0.3, at(b)); ctx.closePath(); ctx.fill(); } };   // as on the road
  // as on the road: red and yellow bands over the whole width, with white arrows
  const ramp = (u, up = 0.16) => { const h = half(u) * up * 2.2, w0 = half(u), w1 = half(u) * 0.86, y = at(u), L = k => W / 2 - (w0 + (w1 - w0) * k), Y = k => y - h * k; for (let b = 0; b < 6; b++) { const a = b / 6, c = (b + 1) / 6; ctx.fillStyle = b % 2 ? "#ffd400" : "#ff3d3d"; ctx.beginPath(); ctx.moveTo(L(a), Y(a)); ctx.lineTo(W - L(a), Y(a)); ctx.lineTo(W - L(c), Y(c)); ctx.lineTo(L(c), Y(c)); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = "#ffffff"; ctx.lineJoin = "round"; ctx.lineWidth = Math.max(2, h * 0.16); for (const k of [-0.5, 0, 0.5]) { const x = W / 2 + k * w0, s = w0 * 0.11; ctx.beginPath(); ctx.moveTo(x - s, y - h * 0.32); ctx.lineTo(x, y - h * 0.68); ctx.lineTo(x + s, y - h * 0.32); ctx.stroke(); } };
  // 🌟 as on the road: a yellow star standing on its glow, and one still falling with its tail
  const points = (x, y, r) => { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, q = k % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); };
  const star = (x, y, r) => { ctx.fillStyle = "rgba(255,225,77,0.35)"; ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r * 0.35, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#ff9d1a"; points(x, y - r * 0.85, r); ctx.fillStyle = "#ffe14d"; points(x, y - r * 0.85, r * 0.7); };
  const falling = (x, y, r) => { ctx.strokeStyle = "#ffb04a"; ctx.lineCap = "round"; ctx.lineWidth = r * 0.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + r * 2.6, y - r * 1.6); ctx.stroke(); ctx.fillStyle = "#ffe14d"; points(x, y, r * 1.3); };
  const lift = (x, y, w) => { ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(x, y, w * 0.4, w * 0.07, 0, 0, 7); ctx.fill(); };
  // in half a picture tiny cars were specks on a phone, so they are drawn bigger there, and the other half's car is tiny too
  const size = !two ? 1 : id === "tiny" ? 1.7 : two.some(t => t.id === "tiny") ? 0.75 : 1;
  const car = (def, lane, u, w, o = {}) => draw.car(ctx, X(lane, u), at(u) - (o.up || 0) * H, W * w * size, def, { road: true, t: 0.4, noShadow: !!o.up, ...o });
  if (id === "giant") { car(rivals[3], -0.5, 0.42, 0.27); car(rivals[0], 0.55, 0.52, 0.31); car(me, -0.1, 0.96, 0.15); }
  else if (id === "tiny") { car(rivals[1], -0.5, 0.42, 0.045); car(rivals[2], 0.3, 0.55, 0.055); car(rivals[0], -0.45, 0.74, 0.07); car(me, 0.1, 0.95, 0.09); }
  else if (id === "coins") { for (let k = 0; k < 9; k++) { const u = 0.12 + k * 0.095; draw.coin(ctx, X(0.6 * Math.sin(k * 0.8 + 0.6), u), at(u) - half(u) * 0.12, half(u) * 0.3 + 4, 0, 0); } car(me, -0.25, 0.97, 0.2); }
  else if (id === "pads") { for (const [l, u] of [[-0.55, 0.1], [0.5, 0.26], [-0.5, 0.46], [0.55, 0.68]]) stripes(l, u); car(me, -0.2, 0.97, 0.2, { nitro: true }); }
  else if (id === "moon") { ramp(0.88); lift(X(0, 0.45), at(0.45), W * 0.2); car(me, 0, 0.45, 0.22, { up: 0.2 }); }
  else if (id === "jumps") { ramp(0.2); ramp(0.5); ramp(0.98); lift(X(-0.55, 0.62), at(0.64), W * 0.17); car(me, -0.55, 0.62, 0.18, { up: 0.12 }); }
  else if (id === "turbo") { draw.tank(ctx, W * 0.86, H * 0.32, H * 0.42); car(rivals[1], 0.45, 0.4, 0.1); car(me, -0.05, 0.94, 0.23, { nitro: true }); }
  else if (id === "stars") { for (const [l, u] of [[0.5, 0.12], [-0.5, 0.32], [0.55, 0.62]]) star(X(l, u), at(u), half(u) * 0.34 + 4); falling(W * 0.62, H * 0.17, H * 0.075); car(me, -0.3, 0.97, 0.2, { nitro: true }); }
  else if (id === "boxes") { for (const [u, t] of [[0.2, 0], [0.5, 2]]) for (const l of [-0.62, 0, 0.62]) draw.box(ctx, X(l, u), at(u) - half(u) * 0.2, half(u) * 0.36 + 4, t, l); car(me, 0.1, 0.98, 0.2); }
  ctx.restore(); return q;
}
