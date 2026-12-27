// v1.61 crazy races (M13, the fourth week). Now and then a race on an Earth track the player has already won comes with a twist: giant rivals, Moon jumps, coins all
// over the road. It comes from the races, never from a chance: after three races in a row with nothing new (S.gifts.quiet, src/surprise.js), in turns with the rivals' hats
// while hats are left (src/hats.js). Eight twists, and then two at once, on every Earth road are more than 400 different races, so it does not run out as a pile of things to find does.
// Only on a track won on that level before, so a twist never opens a track or makes a first win easy.
// Pure rules and one drawing: the race engine, the card before the race and the career run use these (scripts/test-crazy.mjs).
import { HATS } from "./hats.js";

/* rival, me: how big the rivals and the player's car are. gravity: 1 is Earth's. fill: how fast Turbo fills. road: what lies all over it. pace: the
   fastest rival's speed as a share of the player's own top speed. A player at Rank 8 wins every race on an Earth road, so a crazy race is a close one again. Read by
   scripts/probes/twists.mjs: the newcomer bot wins about 7 in 10 and the kid bot 9 in 10 */
export const TWISTS = [
  { id: "giant", name: "Giant rivals!", say: "Find a way past them", word: "GIANT RIVALS!", rival: 2.1, pace: 1.17 },
  { id: "coins", name: "Coin road!", say: "Grab all you can", word: "COIN ROAD!", road: "coins", pace: 1.18 },
  { id: "moon", name: "Moon jumps!", say: "Every ramp throws you high", word: "MOON JUMPS!", gravity: 0.32, pace: 1.17 },
  { id: "pads", name: "Boost road!", say: "Yellow stripes make you fast", word: "BOOST ROAD!", road: "pads", pace: 1.21 },
  { id: "tiny", name: "Tiny cars!", say: "Lots of room to pass", word: "TINY CARS!", rival: 0.55, me: 0.55, pace: 1.17 },
  { id: "jumps", name: "Jump road!", say: "How far can you fly?", word: "JUMP ROAD!", road: "jumps", pace: 1.25 },
  { id: "turbo", name: "Turbo party!", say: "Press Turbo again and again", word: "TURBO PARTY!", fill: 4, pace: 1.19 },
  { id: "boxes", name: "Box road!", say: "What will you get?", word: "BOX ROAD!", road: "boxes", pace: 1.18 },
];
export const CRAZY = { rank: 8, quiet: 3 };
/* two twists at once ("giant+moon"), for a road that had all the single ones: not two that change the road, and not giant and tiny */
export const DOUBLES = TWISTS.flatMap((a, i) => TWISTS.slice(i + 1).filter(b => !(a.road && b.road) && !(a.rival && b.rival)).map(b => ({ ...a, ...b, id: a.id + "+" + b.id, two: [a, b], name: "Double crazy!", say: `${a.name.slice(0, -1)} and ${b.name[0].toLowerCase()}${b.name.slice(1, -1)}`, word: "DOUBLE CRAZY!", pace: a.id === "moon" && b.id === "jumps" ? 1.17 : +(a.pace + b.pace - 1.18).toFixed(3) })));   // in long Moon jumps a car misses the next ramps, so many ramps are no help there
export const twistOf = id => TWISTS.find(q => q.id === id) || DOUBLES.find(q => q.id === id) || null;
const key = (twist, track) => twist + ":" + track.id;

/* The twist of this race, or null. rare and treasure: a race with a rare friend or a treasure chest has enough to look at */
export function crazyFor(track, S, diff, { rare = null, treasure = null } = {}) {
  if (track.world !== "earth" || track.built || rare || treasure || S.rank < CRAZY.rank || (S.gifts?.quiet || 0) < CRAZY.quiet || S.bestD?.[track.id + ":" + diff] !== 1) return null;
  if (S.hats.length < HATS.length && (S.hats.length + S.crazy.n) % 2 === 0) return null;   // a hat's turn
  // the twist met least often so far that this road has not had yet. With every one met here, they start over
  const met = id => S.crazy.met.filter(k => k.startsWith(id + ":")).length, left = list => list.filter(q => !S.crazy.met.includes(key(q.id, track))), one = left(TWISTS), fresh = one.length ? one : left(DOUBLES);
  return fresh.length ? fresh.reduce((a, q) => met(q.id) < met(a.id) ? q : a).id : TWISTS[S.crazy.n % TWISTS.length].id;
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
  const LANES = [-0.55, 0, 0.55, 0], free = (i, n) => { for (let k = i - 2; k < i + n; k++) { const s = segs[k]; if (!s || s.ramp || s.gap || s.boxes || s.boost !== null || s.coins.length || s.finish) return false; } return true; };
  const end = segs.length - 30; let n = 0;
  if (road === "coins") { for (const s of segs) if (s.coins.length) s.coins = s.coins.filter(c => c.h); }   // its own rows take the place of the road's (the ones over a ramp stay)
  if (road === "coins") for (let i = start + 12; i < end; i += 6) if (free(i, 2)) for (const s of [-1, 1]) segs[i].coins.push({ offset: s * (0.38 + 0.24 * Math.sin(i * 0.045)), taken: false, big: 1.6 });   // two rows that weave, one on each side
  if (road === "pads") for (let i = start + 25; i < end; i += 34) { if (!free(i, 8)) continue; for (let j = 0; j < 6; j++) { segs[i + j].boost = LANES[n % 4]; segs[i + j].padId = 1000 + n; } n++; }
  if (road === "boxes") for (let i = start + 25; i < end; i += 34) if (free(i, 3)) segs[i].boxes = [-0.6, 0, 0.6].map(offset => ({ offset, until: 0 }));
  if (road === "jumps") for (let i = start + 30; i < end; i += 46) {
    let k = i; while (k < i + 40 && !(free(k, rampLen + 2) && Math.abs(segs[k].curve) < 1.2)) k++;
    if (k >= i + 40 || k >= end) continue;
    segs[k].rampStart = true; for (let j = 0; j < rampLen; j++) segs[k + j].ramp = true; i = k;
  }
}

/* ---------- the picture on the card ---------- */
/* me: the player's car as it looks. draw: { car, coin, box, tank } from src/draw.js, handed in so the rules stay free of them */
export function drawTwist(ctx, W, H, id, me, rivals, draw) {
  const q = twistOf(id);
  if (q.two) {   // each in its own half, with a white line between them
    q.two.forEach((t, i) => { ctx.save(); ctx.beginPath(); ctx.rect(i * W / 2, 0, W / 2, H); ctx.clip(); ctx.translate(i * W / 2, 0); drawTwist(ctx, W / 2, H, t.id, me, rivals, draw); ctx.restore(); });
    ctx.fillStyle = "#ffffff"; ctx.fillRect(W / 2 - 3, 0, 6, H); return q;
  }
  const sky = H * 0.4, at = u => sky + (H - sky) * u, half = u => W * (0.05 + 0.37 * u);   // u: 0 at the horizon, 1 at the card's edge
  ctx.save(); ctx.fillStyle = "#7fd0ff"; ctx.fillRect(0, 0, W, sky); ctx.fillStyle = "#5fd068"; ctx.fillRect(0, sky, W, H);
  if (id === "moon") { ctx.fillStyle = "#fff6cf"; ctx.beginPath(); ctx.arc(W * 0.86, H * 0.2, H * 0.14, 0, 7); ctx.fill(); ctx.fillStyle = "#e6d9a0"; for (const [x, y, r] of [[0.84, 0.17, 0.03], [0.885, 0.23, 0.025]]) { ctx.beginPath(); ctx.arc(W * x, H * y, H * r, 0, 7); ctx.fill(); } }
  ctx.fillStyle = "#6b6f78"; ctx.beginPath(); ctx.moveTo(W / 2 - half(0), sky); ctx.lineTo(W / 2 + half(0), sky); ctx.lineTo(W / 2 + half(1), H); ctx.lineTo(W / 2 - half(1), H); ctx.closePath(); ctx.fill();
  const X = (lane, u) => W / 2 + lane * half(u);
  const stripes = (lane, u) => { for (let k = 0; k < 6; k++) { const a = u + k * 0.045 * (0.4 + u), b = u + (k + 1) * 0.045 * (0.4 + u); ctx.fillStyle = k % 2 ? "#ffd400" : "#ff7a00"; ctx.beginPath(); ctx.moveTo(X(lane, a) - half(a) * 0.3, at(a)); ctx.lineTo(X(lane, a) + half(a) * 0.3, at(a)); ctx.lineTo(X(lane, b) + half(b) * 0.3, at(b)); ctx.lineTo(X(lane, b) - half(b) * 0.3, at(b)); ctx.closePath(); ctx.fill(); } };   // as on the road
  // as on the road: red and yellow bands over the whole width, with white arrows
  const ramp = (u, up = 0.16) => { const h = half(u) * up * 2.2, w0 = half(u), w1 = half(u) * 0.86, y = at(u), L = k => W / 2 - (w0 + (w1 - w0) * k), Y = k => y - h * k; for (let b = 0; b < 6; b++) { const a = b / 6, c = (b + 1) / 6; ctx.fillStyle = b % 2 ? "#ffd400" : "#ff3d3d"; ctx.beginPath(); ctx.moveTo(L(a), Y(a)); ctx.lineTo(W - L(a), Y(a)); ctx.lineTo(W - L(c), Y(c)); ctx.lineTo(L(c), Y(c)); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = "#ffffff"; ctx.lineJoin = "round"; ctx.lineWidth = Math.max(2, h * 0.16); for (const k of [-0.5, 0, 0.5]) { const x = W / 2 + k * w0, s = w0 * 0.11; ctx.beginPath(); ctx.moveTo(x - s, y - h * 0.32); ctx.lineTo(x, y - h * 0.68); ctx.lineTo(x + s, y - h * 0.32); ctx.stroke(); } };
  const lift = (x, y, w) => { ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(x, y, w * 0.4, w * 0.07, 0, 0, 7); ctx.fill(); };
  const car = (def, lane, u, w, o = {}) => draw.car(ctx, X(lane, u), at(u) - (o.up || 0) * H, W * w, def, { road: true, t: 0.4, noShadow: !!o.up, ...o });
  if (id === "giant") { car(rivals[3], -0.5, 0.42, 0.27); car(rivals[0], 0.55, 0.52, 0.31); car(me, -0.1, 0.96, 0.15); }
  else if (id === "tiny") { car(rivals[1], -0.5, 0.42, 0.045); car(rivals[2], 0.3, 0.55, 0.055); car(rivals[0], -0.45, 0.74, 0.07); car(me, 0.1, 0.95, 0.09); }
  else if (id === "coins") { for (let k = 0; k < 9; k++) { const u = 0.12 + k * 0.095; draw.coin(ctx, X(0.6 * Math.sin(k * 0.8 + 0.6), u), at(u) - half(u) * 0.12, half(u) * 0.3 + 4, 0, 0); } car(me, -0.25, 0.97, 0.2); }
  else if (id === "pads") { for (const [l, u] of [[-0.55, 0.1], [0.5, 0.26], [-0.5, 0.46], [0.55, 0.68]]) stripes(l, u); car(me, -0.2, 0.97, 0.2, { nitro: true }); }
  else if (id === "moon") { ramp(0.88); lift(X(0, 0.45), at(0.45), W * 0.2); car(me, 0, 0.45, 0.22, { up: 0.2 }); }
  else if (id === "jumps") { ramp(0.2); ramp(0.5); ramp(0.98); lift(X(-0.55, 0.62), at(0.64), W * 0.17); car(me, -0.55, 0.62, 0.18, { up: 0.12 }); }
  else if (id === "turbo") { draw.tank(ctx, W * 0.86, H * 0.32, H * 0.42); car(rivals[1], 0.45, 0.4, 0.1); car(me, -0.05, 0.94, 0.23, { nitro: true }); }
  else if (id === "boxes") { for (const [u, t] of [[0.2, 0], [0.5, 2]]) for (const l of [-0.62, 0, 0.62]) draw.box(ctx, X(l, u), at(u) - half(u) * 0.2, half(u) * 0.36 + 4, t, l); car(me, 0.1, 0.98, 0.2); }
  ctx.restore(); return q;
}
