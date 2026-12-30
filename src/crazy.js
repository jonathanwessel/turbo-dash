// v1.61 crazy races (M13, the fourth week), on the Moon too since v1.62, in Deep Blue and Glacier Rink since v1.63, in Toy Track World since v1.64, in Cloud Kingdom since v1.65, in Dino Jungle since v1.66. Now and then a race on a track the player has already won comes with a twist: giant rivals, Moon jumps, coins all
// over the road. It comes from the races, never from a chance: after three races in a row with nothing new (S.gifts.quiet, src/surprise.js), in turns with the rivals' hats
// while hats are left (src/hats.js). Eight twists, and then two at once, on every Earth road are more than 400 different races (and 600 more in the three worlds after it), so it does not run out as a pile of things to find does.
// Only on a track won on that level before, so a twist never opens a track or makes a first win easy.
// Pure rules and one drawing: the race engine, the card before the race and the career run use these (scripts/test-crazy.mjs).
import { DARES, daresWon } from "./hats.js";

/* rival, me: how big the rivals and the player's car are. gravity: 1 is Earth's. fill: how fast Turbo fills. road: what lies all over it. worlds: where it comes when not on Earth's roads alone. short: its word on the card of three at once */
export const TWISTS = [
  { id: "giant", short: "giants", name: "Giant rivals!", say: "Find a way past them", word: "GIANT RIVALS!", rival: 2.1 },
  { id: "coins", short: "coins", name: "Coin road!", say: "Grab all you can", word: "COIN ROAD!", road: "coins" },
  { id: "moon", short: "moon jumps", name: "Moon jumps!", say: "Every ramp throws you high", word: "MOON JUMPS!", gravity: 0.32 },
  { id: "pads", short: "fast stripes", name: "Boost road!", say: "Yellow stripes make you fast", word: "BOOST ROAD!", road: "pads" },
  { id: "tiny", short: "tiny cars", name: "Tiny cars!", say: "Lots of room to pass", word: "TINY CARS!", rival: 0.55, me: 0.55 },
  { id: "jumps", short: "ramps", name: "Jump road!", say: "How far can you fly?", word: "JUMP ROAD!", road: "jumps" },
  { id: "turbo", short: "Turbo", name: "Turbo party!", say: "Press Turbo again and again", word: "TURBO PARTY!", fill: 4 },
  { id: "boxes", short: "boxes", name: "Box road!", say: "What will you get?", word: "BOX ROAD!", road: "boxes" },
  { id: "stars", short: "stars", name: "Star road!", say: "Drive into the fallen stars", word: "STAR ROAD!", road: "stars" },   // 🌙 v1.62
  { id: "bubbles", short: "bubbles", name: "Bubble road!", say: "Float up to the pearls", word: "BUBBLE ROAD!", road: "bubbles" },   // 🌊 v1.63
  { id: "balls", short: "snowballs", name: "Snowball road!", say: "Steer around them or use Turbo", word: "SNOWBALLS!", road: "balls" },   // ❄️ v1.63
  { id: "blocks", short: "blocks", name: "Block road!", say: "Smash the blocks to go faster", word: "BLOCK ROAD!", road: "blocks" },   // 🧸 v1.64
  { id: "pillows", short: "pillows", name: "Pillow road!", say: "Bounce up to the coins", word: "PILLOW ROAD!", road: "pillows" },   // 🧸 v1.64
  { id: "balloons", short: "balloons", name: "Balloon road!", say: "Pop three to zoom", word: "BALLOON ROAD!", road: "balloons" },   // ☁️ v1.65
  { id: "rainbows", short: "a rainbow", name: "Rainbow ride!", say: "Stay on the rainbow to go faster", word: "RAINBOW RIDE!", road: "rainbows" },   // ☁️ v1.65
  { id: "eggs", short: "eggs", name: "Egg road!", say: "Drive into the eggs to go faster", word: "EGG ROAD!", road: "eggs" },   // 🦕 v1.66
  { id: "vines", short: "vines", name: "Vine road!", say: "Swing from vine to vine", word: "VINE ROAD!", road: "vines" },   // 🦕 v1.66
];
/* v1.64 how big cars are in the 3D worlds, whose road is narrower. A giant holds a player up for half a second a race, less than plain rivals do */
export const SIZE3D = { giant: 2.2, tiny: 0.6, beside: 0.75 };   // beside: the player's own car beside giants, since the camera sits right behind it and it looked as big as they did
export const sizeIn3d = k => !k || k === 1 ? 1 : k > 1 ? SIZE3D.giant : SIZE3D.tiny;
/* The worlds with crazy races, the twists each one has, and their pace: the fastest rival's speed as a share of the player's own top speed. A player who has won a road wins it
   again every time, so a crazy race is a close one again. Read by scripts/probes/twists.mjs, one world at a time: the newcomer bot wins about 7 in 10 on Earth and the kid bot 9 in 10. On the Moon the kid bot is
   the one to read (Rank 20 is three months in): 9 in 10 there in a Moon car, and the newcomer 4.
   Moon jumps are nothing new on the Moon, and its long flights would miss the next ramps of a Jump road, so it has a Star road in their place (v1.62) */
export const PACES = {
  earth: { giant: 1.17, coins: 1.18, moon: 1.17, pads: 1.21, tiny: 1.17, jumps: 1.25, turbo: 1.19, boxes: 1.18, "moon+jumps": 1.17 },   // in long Moon jumps a car misses the next ramps, so many ramps are no help there
  moon: { giant: 1.28, coins: 1.28, pads: 1.29, tiny: 1.28, turbo: 1.3, boxes: 1.29, stars: 1.29 },   // at Earth's numbers the Moon's own rivals were as fast already, and a crazy race was the plain one. At 1.32 the kid bot wins 6 in 10
  // v1.63: a car floats half the way in Deep Blue already, so no Moon jumps and no Jump road there. The bots never steer around a snowball, so Snowball road is easier for a player who does
  ocean: { giant: 1.27, coins: 1.27, pads: 1.27, tiny: 1.27, turbo: 1.27, boxes: 1.27, bubbles: 1.27 },
  glacier: { giant: 1.35, coins: 1.36, moon: 1.34, pads: 1.36, tiny: 1.35, jumps: 1.35, turbo: 1.36, boxes: 1.37, balls: 1.36 },
  // v1.64: no Turbo party in Toy Track World (by its ranks Turbo burns 87% of a race already, so more of it changed nothing). No Moon jumps, Jump road or Boost road in the 3D worlds (a long flight would cross the next loop, and a booster there is a whole gateway)
  toy: { giant: 1.265, coins: 1.265, tiny: 1.265, boxes: 1.265, blocks: 1.42, pillows: 1.265 },
  // v1.65: no Pillow road in Cloud Kingdom, whose own clouds bounce a car already
  cloud: { giant: 1.262, coins: 1.257, tiny: 1.257, boxes: 1.257, balloons: 1.375, rainbows: 1.27 },
  // v1.66: no Pillow, Balloon or Rainbow road in Dino Jungle, which has vines of its own
  jungle: { giant: 1.205, coins: 1.205, tiny: 1.2, boxes: 1.2, eggs: 1.32, vines: 1.225 },
};
const TWO = { earth: 1.18, moon: 1.285, ocean: 1.27, glacier: 1.355, toy: 1.265, cloud: 1.257, jungle: 1.203 };   // two at once: what each adds over this
export const paceFor = (q, world) => {
  if (q.base) return paceFor(q.base, world);   // a look changes no speed
  const P = PACES[world] || PACES.earth, base = TWO[world], add = (from, ids) => +ids.reduce((a, id) => a + P[id] - base, from).toFixed(3);
  if (P[q.id]) return P[q.id]; if (q.two) return add(base, q.two.map(t => t.id)); if (!q.three) return base;
  const ids = q.three.map(t => t.id), own = Object.keys(P).find(k => k.includes("+") && k.split("+").every(id => ids.includes(id)));   // v1.67 three: a pair with a number of its own (Moon jumps on a Jump road) keeps it
  return own ? add(P[own], ids.filter(id => !own.split("+").includes(id))) : add(base, ids);
};
/* v1.64 in the 3D worlds a car drives boosted for most of a race, so the pace also follows how long its Turbo burns and its Booster Tune. Without it the car bought
   first there lost 9 in 10 at the number the last one always won at (scripts/probes/toy-even.mjs). Loop Grip and the Wind-Up Motor are worth nothing here. v1.65: Rainbow Shine is, on a road that is one long rainbow, and so is the Cloud Puff's zoom at every landing */
// v1.66 wild: the car's home bonus in Dino Jungle, which is worth more there than the top speed it gives (a car speeds up again after every puddle and swing). On a Vine road the cars that mud does not stop lose less at a missed vine
export const lift3d = (stats, road = "", wild = 0) => (wild ? 0.6 * (wild - 1) + (stats.mudder ? 0.012 : 0) + (road === "vines" ? 0.08 * (stats.mudFlaps || 0) + (stats.mudder ? 0.04 : 0) : 0) : 0) + (road === "rainbows" ? 0.55 * (stats.rainbowShine || 0) : 0) + (stats.zoom ? 0.045 : 0) + 0.3 * ((stats.boosterTune || 1) - 1) + 0.025 * (stats.nitroTime - 6.5);
export const CRAZY = { rank: 8, quiet: 3 };
/* two twists at once ("giant+moon"), for a road that had all the single ones: not two that change the road, and not giant and tiny */
export const DOUBLES = TWISTS.flatMap((a, i) => TWISTS.slice(i + 1).filter(b => !(a.road && b.road) && !(a.rival && b.rival)).map(b => ({ ...a, ...b, id: a.id + "+" + b.id, two: [a, b], name: "Double crazy!", say: `${a.name.slice(0, -1)} and ${b.name[0].toLowerCase()}${b.name.slice(1, -1)}`, word: "DOUBLE CRAZY!" })));
/* v1.67 three at once ("giant+coins+moon"), for a road that had every pair too: a child who races one favorite road had met all 29 of its twists after about 200 races there. The 3D worlds have none, since each pair there is a size and a road already */
export const TRIPLES = DOUBLES.flatMap(d => TWISTS.slice(TWISTS.indexOf(d.two[1]) + 1).filter(c => d.two.every(a => !(a.road && c.road) && !(a.rival && c.rival))).map(c => { const [a, b] = d.two, up = a.short[0].toUpperCase() + a.short.slice(1); return { ...a, ...b, ...c, id: d.id + "+" + c.id, three: [a, b, c], name: "Triple crazy!", say: `${up}, ${b.short} and ${c.short}`, word: "TRIPLE CRAZY!" }; }));
/* v1.69 dress-up races: an Earth road wears the look of another Earth road the player has raced: its sky, its hills, the things beside it and its song. The bends, coins and ramps are the road's
   own, so a favorite road stays the favorite one. look: the theme it wears (src/data.js THEMES), which is its track's id too. Alone, in turns with the pairs, and with one twist each (base) after the threes:
   The looks least like a plain green road come first. 135 more races on every Earth road, for a child who had met all 51 of the others on a favorite one after about 390 races there */
export const LOOKS = [
  ["space", "Space trip!", "Your road in space"], ["candy", "Candy day!", "Your road in Candy Land"], ["snow", "Snow day!", "Your road in the snow"], ["pirate", "Pirate day!", "Your road at the pirate port"],
  ["lava", "Lava trip!", "Your road by the volcano"], ["beach", "Beach day!", "Your road by the sea"], ["haunted", "Spooky night!", "Your road with the ghosts"], ["fair", "Fair day!", "Your road at the fair"],
  ["caves", "Crystal cave!", "Your road with the crystals"], ["desert", "Desert trip!", "Your road in the hot desert"], ["night", "City night!", "Your road in the city at night"], ["autumn", "Fall day!", "Your road in the fall forest"],
  ["factory", "Robot day!", "Your road at the robot factory"], ["river", "River trip!", "Your road by the river"], ["farm", "Farm day!", "Your road on the farm"], ["sunny", "Sunny day!", "Your road in the green hills"],
].map(([look, name, say]) => ({ id: "like" + look, look, name, say, word: name.toUpperCase() }));
const inTwo = (a, b) => `${a.name.slice(0, -1)} and ${b.name[0].toLowerCase()}${b.name.slice(1, -1)}`;
/* v1.70 the roads of the Moon, Deep Blue and Glacier Rink wear Earth's looks too, each look with that world's own twists. The gaps, currents, bubbles, ice and snowbanks are the road's own and stay.
   less: the look that is no news in a world (the Moon is in space, and Glacier Rink is all snow) */
const DRESSED = { earth: {}, moon: { less: "space" }, ocean: {}, glacier: { less: "snow" }, toy: {}, cloud: {}, jungle: {} };
const worn = new Map(), wear = (a, b) => { const id = a.id + "+" + b.id; if (!worn.has(id)) worn.set(id, { ...b, id, look: a.look, base: b, name: "Double crazy!", say: inTwo(a, b), word: "DOUBLE CRAZY!" }); return worn.get(id); };
const WORN = Object.fromEntries(Object.keys(DRESSED).map(w => { const own = TWISTS.filter(b => b.id in PACES[w]); return [w, own.flatMap((_, k) => LOOKS.map((a, i) => wear(a, own[(i + k) % own.length])))]; }));   // each next one is another look with another twist, not one look eight times in a row
export const LOOK_TWOS = [...worn.values()];
/* v1.70 and last a look with a pair, where a world has few pairs (14 on the Moon and in Deep Blue): with the ones above a favorite Moon road had nothing new 69 visits after it was won */
const PAIRED = Object.fromEntries(["moon", "ocean", "toy", "cloud", "jungle"].map(w => { const own = DOUBLES.filter(q => q.two.every(t => t.id in PACES[w])); return [w, own.flatMap((_, k) => LOOKS.map((a, i) => { const b = own[(i + k) % own.length], id = a.id + "+" + b.id; return { ...b, two: undefined, id, look: a.look, base: b, name: "Triple crazy!", say: `${a.name.slice(0, -1)}, ${b.two[0].short} and ${b.two[1].short}`, word: "TRIPLE CRAZY!" }; }))]; }));
export const LOOK_THREES = [...new Map(Object.values(PAIRED).flat().map(q => [q.id, q])).values()];
const raced = (S, id) => !!S.best?.[id] || ["easy", "normal", "hard"].some(d => S.bestD?.[id + ":" + d]);
/* the looks this road can wear: every other Earth road the player has raced, so none shows a road still to be found */
export const looksOn = (track, S) => DRESSED[track.world] ? LOOKS.filter(q => q.look !== track.theme && q.look !== DRESSED[track.world].less && raced(S, q.look)) : [];
export const lookTwosOn = (track, S) => { const on = new Set(looksOn(track, S).map(q => q.look)); return (WORN[track.world] || []).filter(q => on.has(q.look)); };
export const lookThreesOn = (track, S) => { const on = new Set(looksOn(track, S).map(q => q.look)); return (PAIRED[track.world] || []).filter(q => on.has(q.look)); };
/* a world's own twists, one at a time, two at once or three */
export const singlesIn = world => TWISTS.filter(q => q.id in (PACES[world] || {}));
export const doublesIn = world => DOUBLES.filter(q => q.two.every(t => t.id in (PACES[world] || {})));
export const triplesIn = world => TRIPLES.filter(q => q.three.every(t => t.id in (PACES[world] || {})));
const BY_ID = new Map([...TWISTS, ...DOUBLES, ...TRIPLES, ...LOOKS, ...LOOK_TWOS, ...LOOK_THREES].map(q => [q.id, q]));
export const twistOf = id => BY_ID.get(id) || null;
const key = (twist, track) => twist + ":" + track.id;

/* The twist of this race, or null. rare and treasure: a race with a rare friend or a treasure chest has enough to look at */
export function crazyFor(track, S, diff, { rare = null, treasure = null } = {}) {
  if (!PACES[track.world] || track.built || rare || treasure || S.rank < CRAZY.rank || (S.gifts?.quiet || 0) < CRAZY.quiet || S.bestD?.[track.id + ":" + diff] !== 1) return null;
  if (daresWon(S) < DARES.length && (daresWon(S) + S.crazy.n) % 2 === 0) return null;   // a hat's turn
  // the twist met least often so far that this road has not had yet. With every one met here, they start over
  // v1.69 in this order: the single ones, then the pairs and the dress-ups in turns, the threes, a dress-up with a twist, and a dress-up with a pair (v1.70)
  const had = new Set(S.crazy.met), times = {}; for (const k of had) { const id = k.slice(0, k.indexOf(":")); times[id] = (times[id] || 0) + 1; }
  const met = id => times[id] || 0, left = list => list.filter(q => !had.has(key(q.id, track))), singles = singlesIn(track.world), first = (...lists) => { for (const f of lists) { const l = left(f()); if (l.length) return l; } return []; };
  const mix = [() => doublesIn(track.world), () => looksOn(track, S)]; if (S.crazy.n % 2) mix.reverse();
  const fresh = first(() => singles, ...mix, () => triplesIn(track.world), () => lookTwosOn(track, S), () => lookThreesOn(track, S));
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
/* Puts coins, boost stripes, ramps, boxes, stars, bubble vents or snowballs all over a road just built (its own copy, see buildTrack). start: the segment of the start line. No luck in it: the same road each time */
export function crazyRoad(segs, road, start, rampLen) {
  const LANES = [-0.55, 0, 0.55, 0], free = (i, n) => { for (let k = i - 2; k < i + n; k++) { const s = segs[k]; if (!s || s.ramp || s.gap || s.boxes || s.boost !== null || s.coins.length || s.star != null || s.vent != null || s.whirl != null || s.snow != null || s.finish) return false; } return true; };
  const end = segs.length - 30; let n = 0;
  if (road === "coins") { for (const s of segs) if (s.coins.length) s.coins = s.coins.filter(c => c.h); }   // its own rows take the place of the road's (the ones over a ramp stay)
  if (road === "coins") for (let i = start + 12; i < end; i += 6) if (free(i, 2)) for (const s of [-1, 1]) segs[i].coins.push({ offset: s * (0.38 + 0.24 * Math.sin(i * 0.045)), taken: false, big: 1.6 });   // two rows that weave, one on each side
  if (road === "pads") for (let i = start + 25; i < end; i += 34) { if (!free(i, 8)) continue; for (let j = 0; j < 6; j++) { segs[i + j].boost = LANES[n % 4]; segs[i + j].padId = 1000 + n; } n++; }
  if (road === "stars") for (let i = start + 25; i < end; i += 26) if (free(i, 3)) segs[i].star = LANES[n++ % 4];   // 🌙 v1.62 they fall as the car comes, as on Meteor Shower
  // 🌊 v1.63 bubble vents, each with one pearl at the top of the way up (a plain vent has five, and there are few of those: with three here a race paid four times as much)
  if (road === "bubbles") { const low = i => { for (let k = i - 3; k < i + 4; k++) { const s = segs[k]; if (!s || s.ramp || s.gap || s.boxes || s.boost !== null || s.vent != null || s.whirl != null || s.finish || s.coins.some(c => !c.h)) return false; } return true; };
    for (let i = start + 30; i < end - 45; i += 30) { let k = i; while (k < i + 24 && !low(k)) k++; if (k >= i + 24 || k >= end - 45) continue; const lane = LANES[n++ % 4]; segs[k].vent = segs[k + 1].vent = lane; segs[k].ventTop = true;
      segs[k + 30].coins.push({ offset: lane, taken: false, pearl: true, h: 585 }); i = k; } }
  // ❄️ v1.63 snowballs that roll in from beside the road, as on Snowball Roll. In a tunnel or on a bridge nothing can roll in, so a snowbank lies there. None right behind a boost stripe or a ramp, which would push the car into it
  if (road === "balls") for (let i = start + 40; i < end; i += 34) { let k = i; while (k < i + 20 && !free(k - 10, 14)) k++; if (k >= i + 20 || k >= end) continue; segs[k].snow = LANES[n % 4]; if (!segs[k].tunnel && !segs[k].bridge) segs[k].ball = n % 2 ? 1 : -1; n++; i = k; }
  if (road === "boxes") for (let i = start + 25; i < end; i += 34) if (free(i, 3)) segs[i].boxes = [-0.6, 0, 0.6].map(offset => ({ offset, until: 0 }));
  if (road === "jumps") for (let i = start + 30; i < end; i += 46) {
    let k = i; while (k < i + 40 && !(free(k, rampLen + 2) && Math.abs(segs[k].curve) < 1.2)) k++;
    if (k >= i + 40 || k >= end) continue;
    segs[k].rampStart = true; for (let j = 0; j < rampLen; j++) segs[k + j].ramp = true; i = k;
  }
}

/* ---------- the picture on the card ---------- */
/* the land of a card's picture: a world's sky, ground and things beside the road, with the horizon at 0.4 of its height. scene: paints a look of its own over it. Gives the road's color there */
const landAt = (W, H) => { const sky = H * 0.4; return { sky, at: u => sky + (H - sky) * u, half: u => W * (0.05 + 0.37 * u) }; };   // u: 0 at the horizon, 1 at the card's edge
const pens = ctx => ({ oval: (x, y, a, b, c, turn = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, a, b, turn, 0, 7); ctx.fill(); }, tri: (x, y, w, h, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x, y - h); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill(); } });
export function drawLand(ctx, W, H, world, scene = null) {
  const { sky, at, half } = landAt(W, H), { oval, tri } = pens(ctx);
  const base = world === "moon", sea = world === "ocean", ice = world === "glacier", toy = world === "toy", cloud = world === "cloud", wild = world === "jungle", [air, land, tar] = { moon: ["#141b40", "#8f95a3", "#3d4250"], ocean: ["#0e5f8c", "#d8c08a", "#3a5566"], glacier: ["#1c3f86", "#f4faff", "#8cc4e6"], toy: ["#bfe4ff", "#d9a066", "#ff8a2e"], cloud: ["#6cc0ff", "#a8dcff", "#8f74f0"], jungle: ["#8fe0f2", "#5fbb45", "#e0a63c"] }[world] || ["#7fd0ff", "#5fd068", "#6b6f78"];
  ctx.fillStyle = air; ctx.fillRect(0, 0, W, sky); ctx.fillStyle = land; ctx.fillRect(0, sky, W, H);
  if (scene) scene(ctx, W, H, sky, half);   // v1.69 the other road's own sky, hills and things beside it
  if (sea) {   // 🌊 v1.63 under water: kelp beside the road, two fish and a few bubbles
    for (const [x, u, h] of [[0.04, 0.12, 0.42], [0.12, 0.02, 0.3], [0.93, 0.04, 0.34], [0.98, 0.3, 0.5]]) { ctx.strokeStyle = "#2fa85a"; ctx.lineCap = "round"; ctx.lineWidth = H * 0.035; ctx.beginPath(); for (let k = 0; k <= 8; k++) ctx.lineTo(W * x + Math.sin(k * 1.1) * H * 0.025, at(u) - H * h * k / 8); ctx.stroke(); }
    for (const [x, y, c] of [[0.27, 0.13, "#ff8a3d"], [0.74, 0.24, "#ffd400"]]) { const r = H * 0.05; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(W * x - r * 1.1, H * y); ctx.lineTo(W * x - r * 2.1, H * y - r * 0.8); ctx.lineTo(W * x - r * 2.1, H * y + r * 0.8); ctx.closePath(); ctx.fill(); oval(W * x, H * y, r * 1.4, r * 0.85, c); oval(W * x + r * 0.7, H * y - r * 0.2, r * 0.2, r * 0.2, "#10142a"); }
  }
  if (ice) {   // ❄️ v1.63 northern lights, snowy mountains and pines
    ctx.lineCap = "round"; for (const [y, c] of [[0.09, "rgba(90,240,170,0.55)"], [0.16, "rgba(120,200,255,0.45)"]]) { ctx.strokeStyle = c; ctx.lineWidth = H * 0.05; ctx.beginPath(); for (let k = 0; k <= 12; k++) ctx.lineTo(W * k / 12, H * y + Math.sin(k * 0.9) * H * 0.03); ctx.stroke(); }
    for (const [x, w, h] of [[0.16, 0.2, 0.22], [0.82, 0.24, 0.26]]) { tri(W * x, sky, W * w, H * h, "#a9cdec"); tri(W * x, sky - H * h * 0.55, W * w * 0.45, H * h * 0.45, "#ffffff"); }
    for (const [x, u, h] of [[0.05, 0.28, 0.3], [0.95, 0.2, 0.26]]) for (const k of [0, 1, 2]) tri(W * x, at(u) - H * h * k * 0.27, H * h * (0.34 - k * 0.07), H * h * 0.45, k % 2 ? "#2f8f78" : "#257a68");
  }
  if (toy) {   // 🧸 v1.64 the playroom: stars on the wall, floor boards, a ball and a crayon
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; for (let k = 0; k < 9; k++) { const r = H * 0.035, x = W * (0.06 + k * 0.11), y = H * (0.09 + (k * 0.37 % 0.2)); ctx.fillStyle = "#ffffff"; ctx.beginPath(); for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5 - Math.PI / 2, d = q % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, sky - H * 0.04, W, H * 0.04); ctx.fillStyle = "#c08a52"; for (const u of [0.12, 0.32, 0.6]) ctx.fillRect(0, at(u), W, Math.max(1, H * 0.01));
    oval(W * 0.94, at(0.22), H * 0.1, H * 0.1, "#ff4f4f"); oval(W * 0.94, at(0.22), H * 0.045, H * 0.1, "#ffd400"); ctx.strokeStyle = "#1f6fff"; ctx.lineCap = "round"; ctx.lineWidth = H * 0.05; ctx.beginPath(); ctx.moveTo(W * 0.02, at(0.4)); ctx.lineTo(W * 0.1, at(0.3)); ctx.stroke();
  }
  if (cloud) {   // ☁️ v1.65 up in the sky: a pink castle far off, and clouds all around the road
    for (const [x, w, h] of [[0.78, 0.05, 0.2], [0.86, 0.07, 0.29], [0.94, 0.05, 0.2]]) { ctx.fillStyle = "#ffc4e4"; ctx.fillRect(W * x - H * w, sky - H * h, H * w * 2, H * h); tri(W * x, sky - H * h, H * w * 1.4, H * 0.11, "#8a5cff"); }
    for (const [x, y, r] of [[0.1, 0.12, 0.07], [0.42, 0.07, 0.05], [0.86, 0.42, 0.11], [0.14, 0.44, 0.1], [0.04, 0.66, 0.13], [0.97, 0.68, 0.14]]) for (const [a, b, q] of [[-1, 0.15, 0.7], [0, -0.2, 1], [1, 0.15, 0.7]]) oval(W * x + a * r * H, H * (y + b * r), r * q * H, r * q * H * 0.75, "#ffffff");
  }
  if (wild) {   // 🌴 v1.66 a volcano with lava on it far off, and round trees and palms beside the road
    tri(W * 0.8, sky, W * 0.2, H * 0.27, "#8d6a55"); ctx.fillStyle = "#ff7a1a"; ctx.beginPath(); ctx.moveTo(W * 0.768, sky - H * 0.226); ctx.lineTo(W * 0.8, sky - H * 0.29); ctx.lineTo(W * 0.832, sky - H * 0.226); ctx.lineTo(W * 0.815, sky - H * 0.17); ctx.lineTo(W * 0.8, sky - H * 0.21); ctx.lineTo(W * 0.785, sky - H * 0.15); ctx.closePath(); ctx.fill();
    for (const [x, u, h, palm] of [[0.2, 0.02, 0.24, 0], [0.33, 0, 0.18, 0], [0.62, 0, 0.17, 0], [0.96, 0.02, 0.26, 0], [0.06, 0.2, 0.42, 1], [0.95, 0.3, 0.44, 1]]) { const X = W * x, y = at(u), r = H * h; ctx.fillStyle = "#8a5a30"; ctx.fillRect(X - r * 0.07, y - r * 0.8, r * 0.14, r * 0.8);
      if (palm) { ctx.strokeStyle = "#2f9e44"; ctx.lineCap = "round"; ctx.lineWidth = r * 0.11; for (const [a, b] of [[-0.55, 0.12], [-0.4, -0.2], [0, -0.3], [0.4, -0.2], [0.55, 0.12]]) { ctx.beginPath(); ctx.moveTo(X, y - r * 0.8); ctx.quadraticCurveTo(X + a * r * 0.6, y - r * 1.12, X + a * r, y - r * (0.8 - b)); ctx.stroke(); } }
      else for (const [a, b, q] of [[-0.25, 0.72, 0.28], [0.25, 0.72, 0.28], [0, 0.95, 0.33]]) oval(X + a * r, y - b * r, q * r, q * r * 0.85, a ? "#2f9e44" : "#46b84e"); }
  }
  if (base) {   // 🌙 the Moon's own look: small stars, the Earth in the sky and a few craters
    ctx.fillStyle = "#ffffff"; for (let k = 0; k < 16; k++) { ctx.beginPath(); ctx.arc((k * 0.618 % 1) * W, (k * k * 0.383 % 0.93) * sky, H * 0.007, 0, 7); ctx.fill(); }
    const ex = Math.min(W * 0.16, H * 0.3), ey = H * 0.19, er = H * 0.12; ctx.fillStyle = "#2f8fff"; ctx.beginPath(); ctx.arc(ex, ey, er, 0, 7); ctx.fill(); ctx.fillStyle = "#4fd06a"; for (const [x, y, a, b] of [[-0.3, -0.25, 0.45, 0.32], [0.35, 0.35, 0.35, 0.28]]) { ctx.beginPath(); ctx.ellipse(ex + x * er, ey + y * er, a * er, b * er, 0.4, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#747a89"; for (const [x, u, r] of [[0.07, 0.3, 0.05], [0.9, 0.22, 0.04], [0.95, 0.62, 0.05], [0.03, 0.75, 0.035]]) { ctx.beginPath(); ctx.ellipse(W * x, at(u), W * r, W * r * 0.35, 0, 0, 7); ctx.fill(); }
  }
  return tar;
}
/* the road of a card's picture, with the white walls of a 3D track */
export function drawLandRoad(ctx, W, H, tar, walls) {
  const { sky, half } = landAt(W, H);
  ctx.fillStyle = tar; ctx.beginPath(); ctx.moveTo(W / 2 - half(0), sky); ctx.lineTo(W / 2 + half(0), sky); ctx.lineTo(W / 2 + half(1), H); ctx.lineTo(W / 2 - half(1), H); ctx.closePath(); ctx.fill();
  if (walls) for (const s of [-1, 1]) { ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(W / 2 + s * half(0), sky); ctx.lineTo(W / 2 + s * half(0) * 1.2, sky - H * 0.01); ctx.lineTo(W / 2 + s * half(1) * 1.09, H * 0.94); ctx.lineTo(W / 2 + s * half(1), H); ctx.closePath(); ctx.fill(); }   // the plastic track's white walls
}

/* where a boss's car stands on the card of his crazy race: lane, how near, how wide, how high. Giant and tiny bosses have the rivals' own places */
const BOSS_AT = { coins: [0.5, 0.42, 0.17], pads: [0.05, 0.42, 0.17], moon: [0.9, 0.4, 0.15], jumps: [0.5, 0.36, 0.16], turbo: [0, 0.4, 0.17], stars: [0.05, 0.4, 0.16], bubbles: [0.55, 0.36, 0.15], balls: [0.1, 0.36, 0.15], blocks: [0.75, 0.72, 0.17], pillows: [0.5, 0.6, 0.17], balloons: [0.35, 0.45, 0.17], rainbows: [0.55, 0.42, 0.16], eggs: [0.85, 0.32, 0.14], vines: [0.6, 0.55, 0.16], boxes: [-0.5, 0.72, 0.17] };
/* draw.land and draw.boss: v1.73 a boss's own road in place of the world's land, and his car (src/boss-scene.js).
   me: the player's car as it looks. draw: { car, coin, box, tank, scene } from src/draw.js, handed in so the rules stay free of them */
export function drawTwist(ctx, W, H, id, me, rivals, draw, world = "earth", two = null) {
  const q = twistOf(id), whole = q; const plastic = q.look && ["toy", "cloud", "jungle"].includes(world); if (q.look) { id = q.base?.id || "look"; world = "earth"; }   // v1.70 a dressed road shows its look, not its own world's sky over it. plastic: v1.71 a 3D road keeps its own color and white walls
  if (q.two) {   // each in its own half, with a white line between them
    q.two.forEach((t, i) => { ctx.save(); ctx.beginPath(); ctx.rect(i * W / 2, 0, W / 2, H); ctx.clip(); ctx.translate(i * W / 2, 0); drawTwist(ctx, W / 2, H, t.id, me, rivals, draw, world, q.two); ctx.restore(); });
    ctx.fillStyle = "#ffffff"; ctx.fillRect(W / 2 - 3, 0, 6, H);
    // v1.62 a big plus between them: the two halves read as two roads to pick from
    const r = H * 0.15, bar = (a, b, c) => { ctx.fillStyle = c; ctx.fillRect(W / 2 - a, H / 2 - b, a * 2, b * 2); ctx.fillRect(W / 2 - b, H / 2 - a, b * 2, a * 2); }; ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(W / 2, H / 2, r * 1.15, 0, 7); ctx.fill(); ctx.fillStyle = "#ffd400"; ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, 7); ctx.fill(); bar(r * 0.62, r * 0.17, "#10142a"); return q;   // not red on white, which is a first-aid sign
  }
  const { sky, at, half } = landAt(W, H), { oval, tri } = pens(ctx), ice = world === "glacier";
  ctx.save(); const tar = draw.land ? draw.land(ctx, W, H) : drawLand(ctx, W, H, world, q.look ? (cx, w, h, y, wide) => draw.scene(cx, w, h, y, q.look, wide) : null);   // v1.69 the other road's own sky, hills and things beside it
  const all = q.three || q.base?.two, has = k => id === k || !!all?.some(t => t.id === k);   // all: more than one thing on one road
  if (has("moon")) { ctx.fillStyle = ice ? "#ffdf6b" : "#fff6cf"; ctx.beginPath(); ctx.arc(W * 0.86, H * 0.2, H * 0.14, 0, 7); ctx.fill(); ctx.fillStyle = ice ? "#e0b63c" : "#e6d9a0"; for (const [x, y, r] of [[0.84, 0.17, 0.03], [0.885, 0.23, 0.025]]) { ctx.beginPath(); ctx.arc(W * x, H * y, H * r, 0, 7); ctx.fill(); } }
  if (!draw.land) drawLandRoad(ctx, W, H, plastic ? draw.road || "#ff8a2e" : q.look ? draw.tar(q.look) : tar, world === "toy" || world === "cloud" || plastic);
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
  // 🌊 as on the road: a dark grate with bubbles streaming up. ❄️ a big snowball with a blue rim, rolling in from the side with its puffs
  const vent = (x, y, r, up) => { oval(x, y, r, r * 0.24, "#7fd8ff"); oval(x, y, r * 0.88, r * 0.18, "#1c2a33"); for (let k = 0; k < 7; k++) { const q = r * (0.13 + (k % 3) * 0.06), bx = x + Math.sin(k * 2.1) * r * 0.45, by = y - up * (k + 0.6) / 7; oval(bx, by, q, q, "rgba(191,246,255,0.45)"); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1.5, r * 0.05); ctx.stroke(); } };
  const pearl = (x, y, r) => { oval(x, y, r, r, "#ff9ad8"); oval(x, y, r * 0.84, r * 0.84, "#ffe6f6"); oval(x - r * 0.28, y - r * 0.3, r * 0.26, r * 0.22, "#ffffff"); };
  const ball = (x, y, r, from) => { oval(x, y, r * 1.1, r * 0.18, "rgba(40,90,150,0.3)"); for (let k = 1; from && k < 4; k++) oval(x + from * r * (0.9 + k * 0.5), y - r * 0.3, r * (0.34 - k * 0.07), r * (0.34 - k * 0.07), "#ffffff"); oval(x, y - r, r * 1.08, r * 1.08, "#3a6fa8"); oval(x, y - r, r, r, "#ffffff"); for (const [a, b, q] of [[0.42, -0.6, 0.2], [-0.2, -0.88, 0.12], [-0.42, -1.5, 0.23]]) oval(x + a * r, y + b * r, r * q, r * q * 0.62, "#7fb0d8", a); };
  // 🧸 as on the toy track: a tower of two star blocks, one that flies off, and a soft pillow with a button
  const block = (x, y, r, c, a = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = "#ffffff"; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.fillStyle = c; ctx.fillRect(-r * 0.84, -r * 0.84, r * 1.68, r * 1.68); ctx.fillStyle = "#ffffff"; points(0, 0, r * 0.55); ctx.restore(); };
  const tower = (l, u, c, d) => { const r = half(u) * 0.17 + 3; block(X(l, u), at(u) - r, r, c); block(X(l, u), at(u) - r * 3, r, d); };
  const pillow = (l, u, c) => { const r = half(u) * 0.27 + 3, x = X(l, u), y = at(u) - r * 0.4, puff = (k, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - r * k, y - r * 0.42 * k); ctx.quadraticCurveTo(x, y - r * 0.75 * k, x + r * k, y - r * 0.42 * k); ctx.quadraticCurveTo(x + r * 0.86 * k, y, x + r * k, y + r * 0.42 * k); ctx.quadraticCurveTo(x, y + r * 0.6 * k, x - r * k, y + r * 0.42 * k); ctx.quadraticCurveTo(x - r * 0.86 * k, y, x - r * k, y - r * 0.42 * k); ctx.fill(); }; puff(1.1, "#ffffff"); puff(1, c); oval(x, y - r * 0.1, r * 0.13, r * 0.09, "#ffffff"); };
  // ☁️ v1.65 as on the road: a round balloon on its string, and the rainbow that weaves along the road
  const balloon = (l, u, c) => { const r = half(u) * 0.15 + 4, x = X(l, u), y = at(u) - r * 2.5; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1.5, r * 0.1); ctx.beginPath(); ctx.moveTo(x, y + r); ctx.lineTo(x, at(u)); ctx.stroke(); tri(x, y + r * 1.4, r * 0.25, r * 0.4, c); oval(x, y, r, r * 1.15, c); oval(x - r * 0.35, y - r * 0.45, r * 0.2, r * 0.3, "#ffffff", 0.5); };
  const band = u => 0.4 * Math.sin(u * 5.2 + 2.4), bow = () => ["#ff3b3b", "#ff9a1f", "#ffe11f", "#3fd65a", "#2f8fff", "#9a4dff"].forEach((c, k) => { const e = j => u => X(band(u) + (j - 3) * 0.15, u); ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i <= 24; i++) ctx.lineTo(e(k)(i / 24), at(i / 24)); for (let i = 24; i >= 0; i--) ctx.lineTo(e(k + 1)(i / 24), at(i / 24)); ctx.closePath(); ctx.fill(); });
  // 🦕 v1.66 as on the road: a big egg with spots, a baby dinosaur (seen from the side, running to the right, or left with dir -1), and a vine with its red bar
  const egg = (l, u, c) => { const r = half(u) * 0.17 + 4, x = X(l, u), y = at(u) - r * 1.2; oval(x, at(u), r * 1.05, r * 0.2, "rgba(0,0,0,0.25)"); const shell = (k, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - r * k, y + r * 0.25 * k); ctx.bezierCurveTo(x - r * k, y - r * 0.7 * k, x - r * 0.55 * k, y - r * 1.4 * k, x, y - r * 1.4 * k); ctx.bezierCurveTo(x + r * 0.55 * k, y - r * 1.4 * k, x + r * k, y - r * 0.7 * k, x + r * k, y + r * 0.25 * k); ctx.bezierCurveTo(x + r * k, y + r * 1.5 * k, x - r * k, y + r * 1.5 * k, x - r * k, y + r * 0.25 * k); ctx.fill(); }; shell(1.1, "#8a5a30"); shell(1, "#fff6dc"); for (const [a, b, q] of [[-0.4, 0.45, 0.24], [0.42, 0.05, 0.27], [-0.15, -0.6, 0.2]]) oval(x + a * r, y + b * r, r * q, r * q, c); };
  const baby = (x, y, r, c, dir = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(dir * r, r); oval(0, 0, 0.8, 0.12, "rgba(0,0,0,0.25)"); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-1.3, -1.05); ctx.quadraticCurveTo(-0.7, -0.6, -0.3, -0.4); ctx.lineTo(-0.1, -0.95); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = c; ctx.lineCap = "round"; ctx.lineWidth = 0.22; for (const [a, b] of [[-0.1, -0.35], [0.15, 0.5]]) { ctx.beginPath(); ctx.moveTo(a, -0.45); ctx.lineTo(b, -0.08); ctx.stroke(); } oval(0, -0.7, 0.5, 0.42, c, -0.3); oval(0.12, -0.6, 0.3, 0.27, "#fff6dc", -0.3); oval(0.42, -1.4, 0.5, 0.42, c); oval(0.8, -1.28, 0.3, 0.24, c); oval(0.5, -1.5, 0.17, 0.19, "#ffffff"); oval(0.56, -1.5, 0.09, 0.12, "#10142a"); ctx.restore(); };
  const vine = (x, y, w, sway = 0) => { ctx.strokeStyle = "#2f7a2a"; ctx.lineCap = "round"; ctx.lineWidth = Math.max(2, w * 0.09); ctx.beginPath(); ctx.moveTo(x + sway, 0); ctx.quadraticCurveTo(x + sway * 0.2, y * 0.5, x, y - w * 0.45); ctx.moveTo(x - w * 0.5, y); ctx.lineTo(x, y - w * 0.45); ctx.lineTo(x + w * 0.5, y); ctx.stroke(); for (let k = 1; k < 4; k++) oval(x + sway * (1 - k / 4) ** 2 + (k % 2 ? 1 : -1) * w * 0.14, (y - w * 0.45) * k / 4, w * 0.17, w * 0.08, "#8be04e", k % 2 ? 0.5 : -0.5); ctx.strokeStyle = "#ff2f3c"; ctx.lineWidth = Math.max(3, w * 0.17); ctx.beginPath(); ctx.moveTo(x - w * 0.5, y); ctx.lineTo(x + w * 0.5, y); ctx.stroke(); for (const s of [-1, 1]) oval(x + s * w * 0.55, y, w * 0.13, w * 0.13, "#ffffff"); };
  // in half a picture tiny cars were specks on a phone, so they are drawn bigger there, and the other half's car is tiny too
  const size = !two ? draw.boss && id === "tiny" ? 1.6 : 1 : id === "tiny" ? 1.7 : two.some(t => t.id === "tiny") ? 0.75 : 1;
  const car = (def, lane, u, w, o = {}) => { if (def === me && draw.boss && BOSS_AT[id]) { const [l, v, k] = BOSS_AT[id]; put(draw.boss, l, v, k); } if (def) put(def, lane, u, w, o); };   // his car stands behind the player's
  const put = (def, lane, u, w, o = {}) => draw.car(ctx, X(lane, u), at(u) - (o.up || 0) * H, W * w * size, def, { road: true, t: 0.4, noShadow: !!o.up, ...o });
  // what lies on each road, on its own card and on the card of three
  const lay = {
    coins: () => { for (let k = 0; k < 9; k++) { const u = 0.12 + k * 0.095; draw.coin(ctx, X(0.6 * Math.sin(k * 0.8 + 0.6), u), at(u) - half(u) * 0.12, half(u) * 0.3 + 4, 0, 0); } },
    pads: () => { for (const [l, u] of [[-0.55, 0.1], [0.5, 0.26], [-0.5, 0.46], [0.55, 0.68]]) stripes(l, u); },
    jumps: () => { ramp(0.2); ramp(0.5); ramp(0.98); },
    stars: () => { for (const [l, u] of [[0.5, 0.12], [-0.5, 0.32], [0.55, 0.62]]) star(X(l, u), at(u), half(u) * 0.34 + 4); falling(W * 0.62, H * 0.17, H * 0.075); },
    bubbles: () => { vent(X(-0.6, 0.25), at(0.25), half(0.25) * 0.36, H * 0.24); vent(X(0.62, 0.55), at(0.55), half(0.55) * 0.34, H * 0.36); vent(X(-0.3, 0.98), at(0.96), half(1) * 0.3, H * 0.3); },
    balls: (far = true) => { if (far) ball(X(-0.55, 0.2), at(0.2), half(0.2) * 0.42, -1); ball(X(0.6, 0.45), at(0.45), half(0.45) * 0.38, 1); ball(X(-0.62, 0.78), at(0.78), half(0.78) * 0.34, -1); },
    boxes: () => { for (const [u, t] of [[0.2, 0], [0.5, 2]]) for (const l of [-0.62, 0, 0.62]) draw.box(ctx, X(l, u), at(u) - half(u) * 0.2, half(u) * 0.36 + 4, t, l); },
    blocks: () => { tower(-0.6, 0.16, "#3f9dff", "#ff4f4f"); tower(0.1, 0.3, "#3fd65a", "#b46cff"); tower(0.62, 0.5, "#ff4f4f", "#3f9dff"); },
    flying: () => { const r = half(0.7) * 0.17 + 3; block(X(-0.95, 0.62), at(0.36), r, "#b46cff", -0.5); block(X(0.25, 0.7), at(0.55), r, "#3fd65a", 0.6); },
    pillows: () => { pillow(-0.6, 0.14, "#8a5cff"); pillow(0.55, 0.34, "#19b8d8"); pillow(-0.3, 0.92, "#ff5fa8"); },
    balloons: () => { for (const u of [0.02, 0.25, 0.55]) balloon(-0.55, u, "#1f8cff"); },
    rainbows: () => bow(),
    eggs: () => { egg(0.55, 0.14, "#b06be0"); egg(-0.8, 0.26, "#ff8a2a"); egg(0.62, 0.56, "#3fb0e8"); { const x = X(-0.12, 0.42), y = at(0.42), r = H * 0.105, rim = (s, x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-r, 0); for (let k = 1; k < 7; k++) ctx.lineTo(-r + k * r / 3.5, k % 2 ? -r * 0.35 * s : 0); ctx.lineTo(r, 0); ctx.quadraticCurveTo(r, r * 1.1 * s, 0, r * 1.15 * s); ctx.quadraticCurveTo(-r, r * 1.1 * s, -r, 0); ctx.closePath(); ctx.fillStyle = "#fff6dc"; ctx.fill(); ctx.strokeStyle = "#8a5a30"; ctx.lineWidth = Math.max(1.5, r * 0.1); ctx.stroke(); ctx.restore(); }; baby(x, y - r * 0.55, H * 0.15, "#28c4a0"); rim(1, x, y - r * 0.8, 0); rim(-1, x - r * 1.3, y - r * 3.5, -0.5); } },   // the baby stands in its broken egg, the top half flying off
    pools: () => { const pool = (u, v) => { ctx.fillStyle = "#3f9a86"; ctx.beginPath(); ctx.moveTo(X(-1, u), at(u)); ctx.lineTo(X(1, u), at(u)); ctx.lineTo(X(1, v), at(v)); ctx.lineTo(X(-1, v), at(v)); ctx.closePath(); ctx.fill(); for (const [l, q] of [[-0.7, 0.3], [0.75, 0.55], [-0.5, 0.8]]) { const w = u + (v - u) * q; oval(X(l, w), at(w), half(w) * 0.13, half(w) * 0.05, "#7ee04a"); } }; pool(0.16, 0.32); pool(0.55, 0.9); },
    vines: () => { lay.pools(); vine(W * 0.63, at(0.02), H * 0.17, W * 0.03); vine(W * 0.48, at(0.24), H * 0.32, -W * 0.05); },   // v1.71 on the card of a look with a pair
    pearls: () => { for (const [x, y] of [[0.47, 0.27], [0.56, 0.15], [0.66, 0.1]]) pearl(W * x, H * y, H * 0.055); },
  };
  if (all) {   // v1.67 all three in one road, so it does not read as three roads to pick from. In thirds of a phone's card each would be a speck
    const fly = has("moon");   // no ramp under the flying car: it hid what lies on the road
    if (q.road) lay[q.road](!fly);   // no far snowball, which the flying car hung over
    if (has("giant")) { const low = fly ? 0.26 : 0; car(rivals[3], -1.15 + low / 2, 0.34 + low, 0.2); car(rivals[0], 0.95, 0.5 + low, 0.25); }   // lower under a flying car, which was level with them and read as one that drives behind
    if (has("tiny")) { car(rivals[1], -0.5, 0.4, 0.07); car(rivals[2], 0.35, 0.5, 0.08); car(rivals[0], 0.62, 0.78, 0.1); }
    if (has("turbo")) draw.tank(ctx, W * (fly ? 0.12 : 0.88), H * 0.26, H * 0.38);
    const w = has("tiny") ? 0.11 : has("giant") ? 0.17 : 0.2, up = 0.54;
    if (fly) {   // its shadow, and white dashes from the road up to the car: high over the road between giants it read as one more tiny car
      const x = X(0, 0.9), y = at(0.9); lift(x, y, W * w * 1.3); ctx.save(); ctx.lineCap = "round"; ctx.setLineDash([H * 0.05, H * 0.065]);
      for (const [c, k] of [["#10142a", 0.055], ["#ffffff", 0.032]]) { ctx.strokeStyle = c; ctx.lineWidth = H * k; ctx.beginPath(); ctx.moveTo(x - W * 0.17, H * 0.97); ctx.quadraticCurveTo(x - W * 0.02, H * 0.9, x, y - H * up + H * 0.05); ctx.stroke(); }
      ctx.restore();
    }
    car(me, fly ? 0 : -0.15, fly ? 0.9 : 0.94, w, { nitro: has("turbo") || has("pads"), up: fly ? up : 0 });
    if (q.road === "bubbles") lay.pearls();
  }
  else if (id === "look") { car(rivals[1], 0.5, 0.3, 0.08); car(rivals[2], -0.45, 0.5, 0.12); car(me, 0.05, 0.96, 0.21); }
  else if (id === "giant") { car(rivals[3], -0.5, 0.42, 0.27); car(rivals[0], 0.55, 0.52, 0.31); car(me, -0.1, 0.96, 0.15); }
  else if (id === "tiny") { car(rivals[1], -0.5, 0.42, 0.045); car(rivals[2], 0.3, 0.55, 0.055); car(rivals[0], -0.45, 0.74, 0.07); car(me, 0.1, 0.95, 0.09); }
  else if (id === "coins") { lay.coins(); car(me, -0.25, 0.97, 0.2); }
  else if (id === "pads") { lay.pads(); car(me, -0.2, 0.97, 0.2, { nitro: true }); }
  else if (id === "moon") { ramp(0.88); lift(X(0, 0.45), at(0.45), W * 0.2); car(me, 0, 0.45, 0.22, { up: 0.2 }); }
  else if (id === "jumps") { lay.jumps(); lift(X(-0.55, 0.62), at(0.64), W * 0.17); car(me, -0.55, 0.62, 0.18, { up: 0.12 }); }
  else if (id === "turbo") { if (draw.boss) draw.tank(ctx, W * 0.74, H * 0.5, H * 0.3); else draw.tank(ctx, W * 0.86, H * 0.32, H * 0.42); car(rivals[1], 0.45, 0.4, 0.1); car(me, -0.05, 0.94, 0.23, { nitro: true }); }
  else if (id === "stars") { lay.stars(); car(me, -0.3, 0.97, 0.2, { nitro: true }); }
  else if (id === "bubbles") { lay.bubbles(); car(me, -0.35, 0.62, 0.19, { up: 0.14 }); lay.pearls(); }
  else if (id === "balls") { lay.balls(); car(me, 0.3, 0.97, 0.19, { nitro: true }); if (!two && !draw.boss) draw.tank(ctx, W * 0.9, H * 0.76, H * 0.34); }
  else if (id === "blocks") { lay.blocks(); car(me, -0.3, 0.97, 0.2, { nitro: true }); lay.flying(); }
  else if (id === "pillows") { lay.pillows(); lift(X(-0.3, 0.66), at(0.62), W * 0.17); car(me, -0.3, 0.62, 0.19, { up: 0.16 }); for (const [x, y] of [[0.52, 0.4], [0.6, 0.27], [0.69, 0.2]]) draw.coin(ctx, W * x, H * y, H * 0.12, 0, 0); }
  else if (id === "balloons") { lay.balloons(); car(me, -0.38, 0.97, 0.2, { nitro: true }); }
  else if (id === "rainbows") { bow(); car(me, band(0.8), 0.97, 0.2, { nitro: true }); }
  else if (id === "eggs") { lay.eggs();
    if (!two) baby(X(-0.78, 0.8), at(0.8), H * 0.17, "#ff6fa8"); car(me, -0.1, 0.97, 0.2, { nitro: true }); }
  else if (id === "vines") { lay.pools(); lift(X(-0.15, 0.72), at(0.74), W * 0.2);
    vine(X(0.5, 0.36), at(0.02), H * 0.17, W * 0.03); car(me, -0.15, 0.72, 0.2, { up: 0.13 }); vine(X(-0.15, 0.72), at(0.72) - H * 0.13 - W * 0.2 * size * 0.62, H * 0.26, -W * 0.05); }
  else if (id === "boxes") { lay.boxes(); car(me, 0.1, 0.98, 0.2); }
  ctx.restore(); return whole;
}
