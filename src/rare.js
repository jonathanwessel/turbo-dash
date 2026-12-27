// 🦌 v1.41 rare friends: now and then an Earth race has a special friend beside the road (a deer, a hot-air balloon...).
// It waits by the road, runs along with the car for a few seconds, and is a sticker in the book (src/book.js).
// Pure: no save and no screen. The game and the career run ask rareFor() before a race and give the race its answer
// (opts.rare), the race places the friend with rareRun(), and the drawing is drawRare(). The book's pictures
// (public/emoji/) are made from the same drawing by scripts/rare-pics.mjs, so a sticker is what the player saw.
import { rng, strSeed } from "./physics-common.js";
import { rankShare } from "./data.js";

/* from: the rank a friend arrives at. One at a time between Big Bruno (Rank 9) and the Moon, the long stretch where no
   new track, boss or world opens. home: the themes it lives in. w and top: how wide and how tall it is drawn (world
   units, and its top in widths), up: how high over the ground it flies. x: how far beside the road (road half-widths) */
export const RARE = [
  { id: "deer", icon: "🦌", name: "Deer", word: "A DEER!", from: 10, home: ["sunny", "farm", "autumn", "river", "snow"], w: 1700, top: 1.35, up: 0, x: 1.62 },
  { id: "hotair", icon: "🪂", name: "Hot-air balloon", word: "A BALLOON!", from: 12, home: ["sunny", "beach", "farm", "desert", "fair", "river", "candy", "pirate"], w: 1900, top: 1.5, up: 700, x: 1.75 },
  { id: "owl", icon: "🦉", name: "Owl", word: "AN OWL!", from: 14, home: ["autumn", "haunted", "night", "factory", "river", "snow"], w: 1500, top: 1.1, up: 650, x: 1.55 },
  { id: "elephant", icon: "🐘", name: "Elephant", word: "AN ELEPHANT!", from: 16, home: ["desert", "fair", "beach", "pirate", "farm"], w: 2300, top: 1, up: 0, x: 1.8 },
  { id: "dino", icon: "🦕", name: "Dinosaur", word: "A DINOSAUR!", from: 18, home: ["desert", "lava", "caves", "beach", "river"], w: 2700, top: 1.1, up: 0, x: 1.9 },
  { id: "unicorn", icon: "🦄", name: "Unicorn", word: "A UNICORN!", from: 20, home: ["candy", "space", "night", "snow", "fair"], w: 1800, top: 1.35, up: 0, x: 1.65 },
  // 🌙 🌊 🧊 v1.47 the Moon's, Deep Blue's and Glacier Rink's, in the longest wait each world had (the one before the next world's
  // kit). They come like the 3D worlds' friends below: a part of the way (`at`) into their rank, and then soon
  { id: "alien", icon: "👽", name: "Alien", word: "AN ALIEN!", from: 23, at: 0.4, world: "moon", home: ["moon", "moondark"], not: "bigcrater", w: 1700, top: 1.35, up: 0, x: 1.65 },
  { id: "astronaut", icon: "👾", name: "Astronaut", word: "AN ASTRONAUT!", from: 24, at: 0.35, world: "moon", home: ["moon", "moondark"], w: 1700, top: 1.25, up: 0, x: 1.65 },
  { id: "crab", icon: "🦀", name: "Crab", word: "A CRAB!", from: 27, at: 0.5, world: "ocean", home: ["ocean", "oceandark"], w: 2100, top: 0.85, up: 0, x: 1.75 },
  { id: "dolphin", icon: "🐬", name: "Dolphin", word: "A DOLPHIN!", from: 28, at: 0.6, world: "ocean", home: ["ocean", "oceandark"], not: "reef", w: 2300, top: 0.75, up: 650, x: 1.8 },
  { id: "seahorse", icon: "🦐", name: "Seahorse", word: "A SEAHORSE!", from: 29, at: 0.4, world: "ocean", home: ["ocean", "oceandark"], w: 1700, top: 1.35, up: 450, x: 1.65 },
  { id: "seal", icon: "🦭", name: "Seal", word: "A SEAL!", from: 32, at: 0.5, world: "glacier", home: ["glacier", "glacierstorm"], not: "aurora", w: 2000, top: 1.15, up: 0, x: 1.7 },
  { id: "yeti", icon: "🐨", name: "Yeti", word: "A YETI!", from: 33, at: 0.6, world: "glacier", home: ["glacier", "glacierstorm"], not: "snowball", w: 1900, top: 1.3, up: 0, x: 1.7 },
  { id: "mammoth", icon: "🦣", name: "Mammoth", word: "A MAMMOTH!", from: 34, at: 0.4, world: "glacier", home: ["glacier", "glacierstorm"], not: "snowball", w: 2400, top: 1, up: 0, x: 1.8 },
];
/* 🌴 v1.45 The 3D worlds' own friends (v1.46: not only Dino Jungle's), in the ranks where little else new opens. Each comes when the
   player is a part of the way (`at`) from its rank to the next: a rank there takes 30 to 48 days on the career, and a
   friend at its start left the rest empty. Then it shows soon (WILD_NEW), so luck does not move it far. home: the tracks each
   lives on. Their shapes are 3D (src/toy/wild.js), and the race runs them along a stretch the track keeps clear (T.stroll). */
export const WILD = [
  // 🧸 v1.46 Toy Track World: nothing new opened from Major Wind-Up's day to Cloud Kingdom's, 78 to 82 days (Ranks 38 and 39).
  // The plane flies over the road itself (x: how far from its middle, road: its height is counted from the road), on the tracks
  // that bend too soon for an upright phone to see a friend beside them
  { id: "horse", icon: "🐎", name: "Rocking horse", word: "A ROCKING HORSE!", from: 37, at: 0.5, home: ["bedroom", "blocks", "kitchen", "grandprix"], world: "toy" },
  { id: "soldier", icon: "💂", name: "Toy soldier", word: "A TOY SOLDIER!", from: 38, at: 0.4, home: ["bedroom", "blocks", "kitchen", "grandprix"], world: "toy" },
  { id: "frog", icon: "🦎", name: "Jumping frog", word: "A JUMPING FROG!", from: 39, at: 0.1, home: ["bedroom", "blocks", "kitchen", "grandprix"], world: "toy" },
  { id: "plane", icon: "🛩️", name: "Toy plane", word: "A TOY PLANE!", from: 39, at: 0.5, home: ["double", "toybox", "choochoo", "bedtime"], world: "toy", x: 1.8, road: true },
  // ☁️ v1.46 Cloud Kingdom: the same from Queen Nimbus to Dino Jungle, 90 to 98 days (Ranks 43 and 44)
  { id: "pig", icon: "🐖", name: "Flying pig", word: "A FLYING PIG!", from: 42, at: 0.5, home: ["rainbow", "bounce", "windy"], world: "cloud" },
  { id: "butterfly", icon: "🦋", name: "Butterfly", word: "A BUTTERFLY!", from: 43, at: 0.5, home: ["rainbow", "bounce", "storm"], world: "cloud" },
  { id: "whale", icon: "🐡", name: "Sky whale", word: "A SKY WHALE!", from: 44, at: 0, home: ["rainbow", "windy", "storm"], world: "cloud" },
  { id: "dragon", icon: "🐉", name: "Dragon", word: "A DRAGON!", from: 44, at: 0.4, home: ["bounce", "windy", "storm"], world: "cloud" },
  { id: "trike", icon: "🐂", name: "Triceratops", word: "A TRICERATOPS!", from: 46, at: 0.5, home: ["stampede", "logs", "volcano"], world: "jungle" },
  { id: "ptero", icon: "🦅", name: "Flying dino", word: "A FLYING DINO!", from: 47, at: 0.55, home: ["vines", "stampede", "logs"], world: "jungle" },
  { id: "monkey", icon: "🐒", name: "Monkey", word: "A MONKEY!", from: 48, at: 0.5, home: ["vines", "logs", "volcano"], world: "jungle" },
  { id: "egg", icon: "🐣", name: "Running egg", word: "AN EGG!", from: 49, at: 0.55, home: ["vines", "stampede", "volcano"], world: "jungle" },
];
export const WILD_NEW = 1 / 2;
const wildOpen = (f, rank, share) => rank > f.from || (rank === f.from && share >= f.at);
export const wildOf = id => WILD.find(f => f.id === id) || null;
export const rareOf = id => RARE.find(f => f.id === id) || null;

/* The friend this race shows, or null. S: the save (rank, races raced so far, the book). Each friend at home on the
   track has its own chance, better while it is not in the book yet. The luck comes from the track and the number of
   races raced, so leaving a race and starting it again shows the same thing. Every world has them since v1.47. */
// v1.48: 1 in 5 for one not met yet (it was 1 in 10): with Last Car Out among the races the dinosaur came up to 10 days after its rank
export const RARE_NEW = 1 / 5, RARE_AGAIN = 1 / 30;
/* does a friend live on this track? home: themes or tracks of its world. not: the one track where an upright phone hardly sees it */
export const livesOn = (f, track) => (f.world || "earth") === track.world && f.not !== track.id && (f.home.includes(track.id) || f.home.includes(track.theme));
const IN = {}; for (const f of [...RARE, ...WILD]) (IN[f.world || "earth"] ||= []).push(f);
export function rareFor(track, S, share = track.world !== "earth" ? rankShare(S) : 0) {
  const list = IN[track.world], wild = track.world !== "earth";   // past Earth a friend comes by the way to the next rank
  if (!list || track.built) return null;
  const luck = rng(strSeed("rare:" + track.id) + (S.races || 0) * 7919), got = S.book?.got || [];
  luck();
  const open = list.map(f => ({ f, roll: luck(), fresh: !got.includes("f:" + f.id) })).filter(q => (wild ? wildOpen(q.f, S.rank, share) : S.rank >= q.f.from) && livesOn(q.f, track));
  return open.filter(q => q.roll < (q.fresh ? wild ? WILD_NEW : RARE_NEW : RARE_AGAIN)).sort((a, b) => b.fresh - a.fresh)[0]?.f.id || null;
}

/* How it runs along: it stands GAP road pieces past `from` until the car reaches `from`. Then the car drives RUN pieces
   while the space between them shrinks from GAP to nothing, so it stays in view about five times as long as a tree. */
export const GAP = 70, RUN = 350, TELL = 52, TOLD = 17;   // its name shows over it from TELL to TOLD pieces ahead
/* how many road pieces ahead of the car it is, `u` pieces after `from` (negative: before it); null once it is passed */
export const rareAhead = u => u < 0 ? GAP - u : u < RUN ? GAP * (1 - u / RUN) : null;

/* where on this track it runs: { from, side }, the stretch and side of the road where most of the run is really seen.
   It looks from the car at the friend every few pieces: not in a tunnel, not behind a hill crest, not past the edge
   of the picture. luck: 0 to 1, where the search starts, so two friends on one track do not share a spot. */
export function rareRun(segs, f, luck, { depth, camH, roadW, seg }) {
  const N = segs.length, first = 60, tries = [];
  const spots = []; for (let i = first; i + RUN + 30 < N; i += 20) spots.push(i);
  const h = f.up + f.w * f.top * 0.6;
  for (const from of spots) {
    const seen = { "-1": 0, "1": 0 }; let n = 0;
    for (let u = 0; u < RUN - 45; u += 10) {   // the last 45 pieces it is under the car's nose or past the picture's edge
      n++;
      const at = from + u, gap = Math.round(rareAhead(u)), spot = segs[(at + gap) % N], y0 = segs[at % N].p1.world.y + camH;
      if (spot.tunnel || segs[at % N].tunnel) continue;
      let x = 0, dx = 0, crest = -Infinity;
      for (let k = 0; k < gap; k++) { const s = segs[(at + k) % N]; dx += s.curve; x += dx; if (k > 2) crest = Math.max(crest, (s.p2.world.y - y0) / ((k + 5) * seg)); }
      const z = (gap + 4) * seg;
      if ((spot.p1.world.y + h - y0) / z < crest) continue;
      for (const side of [-1, 1]) if (Math.abs(side * f.x * roadW + x) * depth / z < 1.25) seen[side]++;
    }
    for (const side of [-1, 1]) tries.push({ from, side, seen: seen[side] / n });
  }
  let best = Math.max(...tries.map(q => q.seen)), good = tries.filter(q => q.seen >= best - 0.05);
  // 🔑 v1.57 the treasure chest is driven into, so of the stretches where it is seen well it takes the ones that end on the straightest road
  if (f.calm) {
    const bend = q => { let m = 0; for (let k = RUN - 70; k <= RUN; k++) m = Math.max(m, Math.abs(segs[(q.from + k) % N].curve)); return m; };
    good = tries.filter(q => q.seen >= best - 0.08).map(q => ({ ...q, bend: bend(q) })); best = Math.min(...good.map(q => q.bend)); good = good.filter(q => q.bend <= best + 0.5);
  }
  return good[Math.floor(luck * good.length) % good.length];
}

/* ---------- the drawing ---------- */
const INK = "#2b1b12";
/* The shapes of each friend, facing right, on a sheet 100 wide with its feet at 0 and up being negative. pen: o an
   oval, p a closed shape, l a thick round line. leg: -1 to 1, the swing of its legs or wings. fire: the balloon's flame. */
const LOOK = {
  // 🔑 v1.57 the running treasure chest (src/treasure.js), looking back at the car as it runs away
  chest(pen, leg) {
    for (const s of [-1, 1]) { const up = Math.max(0, s * leg) * 13; pen.l([s * 19, -28, s * 21, -8 - up], 9, "#f2b36b"); pen.o(s * 23, -5 - up, 13, 7, "#e8262b"); }
    for (const s of [-1, 1]) { pen.l([s * 44, -52, s * 58, -60 - s * leg * 9], 7, "#f2b36b"); pen.o(s * 59, -62 - s * leg * 9, 7, 7, "#ffffff"); }
    pen.p([-44, -66, 44, -66, 40, -24, -40, -24], "#a8602c");
    pen.p([-46, -66, -40, -94, -24, -106, 24, -106, 40, -94, 46, -66], "#c67a3a");
    for (const s of [-1, 1]) pen.p([s * 35, -98, s * 25, -105, s * 26, -25, s * 35, -25], "#ffd400");
    pen.p([-46, -70, 46, -70, 45, -60, -45, -60], "#ffd400");
    for (const s of [-1, 1]) { pen.o(s * 12, -86, 10, 12, "#ffffff"); pen.o(s * 12, -84, 4.6, 6, INK, 0, 0); }
    pen.o(0, -56, 9, 10, "#fff3b0"); pen.o(0, -56, 3, 5, INK, 0, 0);
  },
  deer(pen, leg) {
    const legs = (x, s, c) => pen.l([x, -46, x + s * 13, -24, x + s * 20 - 2, -2], 7, c);
    legs(-22, -leg, "#8a5228"); legs(20, leg, "#8a5228");
    pen.o(-37, -62, 7, 9, "#fff", -0.5);
    pen.o(0, -56, 34, 19, "#b87333"); pen.o(2, -46, 24, 8, "#f1d3a8", 0, 0);
    for (const [x, y] of [[-20, -64], [-8, -68], [4, -65], [-14, -56], [-1, -58]]) pen.o(x, y, 3, 3, "#fff3dc", 0, 0);
    legs(-15, leg, "#b87333"); legs(26, -leg, "#b87333");
    pen.p([14, -66, 30, -92, 46, -82, 33, -48], "#b87333");   // a short neck and big branched antlers: with a long neck it read as a giraffe
    for (const [a, b] of [[34, -1], [44, 1]]) {
      pen.l([a, -96, a + b * 11, -110, a + b * 9, -132], 5, "#f0dcb0");
      pen.l([a + b * 11, -111, a + b * 23, -119], 4.5, "#f0dcb0"); pen.l([a + b * 10, -121, a - b * 1, -131], 4.5, "#f0dcb0");
    }
    pen.o(24, -92, 11, 5, "#8a5228", 0.3);
    pen.o(41, -88, 17, 12, "#b87333", 0.2); pen.o(53, -81, 9, 7, "#f1d3a8", 0.2); pen.o(60, -83, 4, 3.4, INK, 0, 0);
    pen.o(41, -91, 3.8, 4.8, INK, 0, 0); pen.o(42.3, -92.7, 1.5, 1.5, "#fff", 0, 0);
  },
  hotair(pen, leg, fire) {
    pen.l([-16, -34, -11, -16], 2.5, "#7a4a22"); pen.l([16, -34, 11, -16], 2.5, "#7a4a22");
    pen.p([-22, -50, 22, -50, 13, -31, -13, -31], "#e8262b");
    pen.o(0, -96, 48, 50, "#e8262b");
    pen.o(0, -96, 33, 49, "#ffd400", 0, 0); pen.o(0, -96, 18, 49, "#1f8cff", 0, 0); pen.o(0, -96, 6.5, 49, "#ffffff", 0, 0);
    pen.o(-24, -118, 7, 13, "rgba(255,255,255,0.55)", 0.5, 0);
    pen.p([0, -40 - fire * 9, 5, -28, -5, -28], "#ff9d00", 0);
    pen.p([-13, -18, 13, -18, 10, 0, -10, 0], "#a8682f"); pen.l([-13, -18, 13, -18], 4, "#7a4a22");
  },
  owl(pen, leg) {
    const flap = leg * 26;
    pen.p([-14, -58, -50, -66 - flap, -47, -42 - flap * 0.6, -34, -34 - flap * 0.2, -14, -28], "#8a5a34"); pen.p([14, -58, 50, -66 - flap, 47, -42 - flap * 0.6, 34, -34 - flap * 0.2, 14, -28], "#8a5a34");
    pen.p([-9, -14, 9, -14, 6, 2, -6, 2], "#6e4426");
    pen.o(0, -42, 23, 32, "#a8713f"); pen.o(0, -32, 14, 20, "#f1d9b0", 0, 0);
    for (const [x, y] of [[-6, -38], [6, -38], [0, -30], [-6, -22], [6, -22]]) pen.o(x, y, 2.6, 3.4, "#a8713f", 0, 0);
    pen.p([-23, -96, -5, -82, -19, -70], "#8a5a34"); pen.p([23, -96, 5, -82, 19, -70], "#8a5a34");
    pen.o(0, -70, 25, 20, "#a8713f");
    for (const s of [-1, 1]) { pen.o(s * 11, -71, 11.5, 11.5, "#fff6d8"); pen.o(s * 10, -71, 6.5, 6.5, INK, 0, 0); pen.o(s * 10 + 2.2, -73.5, 2.3, 2.3, "#fff", 0, 0); }
    pen.p([-4.5, -65, 4.5, -65, 0, -55], "#ff9d00");
    for (const s of [-1, 1]) pen.l([s * 8, -13, s * 8, -7], 5, "#ff9d00");
  },
  elephant(pen, leg) {
    const legs = (x, s, c) => { pen.l([x, -34, x + s * 9, -7], 15, c); };
    legs(-24, -leg, "#6d7a90"); legs(12, leg, "#6d7a90");
    pen.l([-38, -52, -47, -36, -46, -26], 3.5, "#6d7a90");
    pen.o(-8, -50, 33, 27, "#8d9bb3");
    legs(-16, leg, "#8d9bb3"); legs(20, -leg, "#8d9bb3");
    pen.l([35, -58, 44, -44, 43, -26, 49, -18 - leg * 3], 10, "#8d9bb3");
    pen.p([30, -46, 42, -40, 45, -45, 36, -52], "#ffffff");
    pen.o(26, -64, 19, 20, "#8d9bb3");
    pen.o(10, -65, 16, 21, "#7c8aa3", 0.1); pen.o(10, -64, 10, 14, "#f0a9b8", 0.1, 0);
    pen.o(32, -69, 3.6, 4.4, INK, 0, 0); pen.o(33.2, -70.6, 1.4, 1.4, "#fff", 0, 0);
  },
  dino(pen, leg) {
    const legs = (x, s, c) => pen.l([x, -26, x + s * 8, -6], 12, c);
    legs(-20, -leg, "#3f9a4a"); legs(12, leg, "#3f9a4a");
    pen.p([-26, -46, -49, -20 - leg * 3, -47, -15 - leg * 3, -14, -22], "#5fc46a");
    for (const [x, y] of [[-26, -52], [-12, -59], [3, -58]]) pen.p([x - 7, y + 6, x, y - 8, x + 7, y + 6], "#ff9d00");
    pen.p([4, -52, 22, -96, 34, -90, 27, -36], "#5fc46a");
    pen.o(-7, -38, 28, 20, "#5fc46a"); pen.o(-5, -29, 20, 9, "#d9f5b0", 0, 0);
    legs(-13, leg, "#5fc46a"); legs(19, -leg, "#5fc46a");
    pen.o(35, -97, 15, 10, "#5fc46a", 0.1); pen.o(24, -84, 6, 8, "#5fc46a", 0, 0);
    for (const [x, y] of [[-14, -46], [-1, -48], [17, -66]]) pen.o(x, y, 3.6, 3, "#3f9a4a", 0, 0);
    pen.o(33, -101, 3.8, 4.6, INK, 0, 0); pen.o(34.2, -102.6, 1.5, 1.5, "#fff", 0, 0);
    pen.l([38, -92, 43, -91, 47, -94], 2, INK, 0);
  },
  unicorn(pen, leg) {
    const legs = (x, s, c) => { pen.l([x, -44, x + s * 13, -24, x + s * 20 - 2, -5], 8, c); pen.l([x + s * 19 - 2, -6, x + s * 20 - 2, -3], 8.5, "#b06bff"); };
    legs(-22, -leg, "#d5cfe8"); legs(18, leg, "#d5cfe8");
    pen.l([-32, -62, -46, -50, -45, -30], 8, "#ff5fa8"); pen.l([-32, -57, -40, -46, -38, -28], 6, "#3cc8ff");
    pen.o(-1, -55, 33, 18, "#ffffff");
    legs(-15, leg, "#ffffff"); legs(25, -leg, "#ffffff");
    pen.p([14, -62, 24, -98, 42, -92, 34, -48], "#ffffff");
    pen.p([33, -108, 48, -134, 42, -105], "#ffd400");
    pen.p([23, -104, 30, -120, 33, -104], "#ffffff");
    pen.o(36, -97, 15, 11, "#ffffff", 0.25); pen.o(46, -91, 8, 7, "#ffd9ea", 0.25);
    for (const [x, y, c] of [[24, -105, "#ff5fa8"], [17, -92, "#ffb000"], [12, -78, "#3cc8ff"], [8, -66, "#b06bff"]]) pen.o(x, y, 8, 9.5, c, 0.5);
    pen.o(37, -100, 3.6, 4.4, INK, 0, 0); pen.o(38.2, -101.6, 1.4, 1.4, "#fff", 0, 0); pen.o(48, -92, 1.5, 1.8, INK, 0, 0);
  },
  alien(pen, leg) {
    pen.l([-9, -26, -9 - leg * 10, -5], 10, "#3fae4a"); pen.l([10, -26, 10 + leg * 10, -5], 10, "#5fd35a");
    pen.o(-9 - leg * 10 + 3, -4, 9, 5, "#8a3ce0"); pen.o(10 + leg * 10 + 3, -4, 9, 5, "#8a3ce0");
    pen.l([-14, -44, -32, -36 + leg * 6], 8, "#3fae4a");
    pen.o(0, -38, 19, 21, "#5fd35a"); pen.o(4, -34, 11, 13, "#c9f7a8", 0, 0);
    pen.l([15, -46, 33, -62 - leg * 8], 8, "#5fd35a"); pen.o(35, -65 - leg * 8, 6, 6, "#5fd35a");
    for (const s of [-1, 1]) { pen.l([s * 13 + 3, -98, s * 20 + 3, -120], 4, "#3fae4a"); pen.o(s * 20 + 3, -123, 6.5, 6.5, "#ffd400"); }
    pen.o(3, -80, 33, 26, "#5fd35a");
    for (const [x, r] of [[-8, 9.5], [17, 11]]) { pen.o(x, -84, r, r * 1.2, "#ffffff"); pen.o(x + 3, -83, r * 0.52, r * 0.66, INK, 0, 0); pen.o(x + 4.5, -86, 1.9, 1.9, "#fff", 0, 0); }
    pen.l([-2, -64, 6, -61, 15, -64], 3, INK, 0);
  },
  astronaut(pen, leg) {
    pen.l([-8, -30, -8 - leg * 11, -8], 14, "#c9d3e6"); pen.o(-8 - leg * 11 + 4, -5, 11, 6, "#ff8a1f");
    pen.p([-32, -72, -14, -72, -14, -34, -32, -34], "#8d9bb3");
    pen.l([-12, -60, -26, -42 + leg * 8], 11, "#c9d3e6");
    pen.o(0, -48, 22, 25, "#ffffff"); pen.p([-4, -52, 14, -52, 14, -40, -4, -40], "#1f8cff", 0); pen.o(1, -46, 3, 3, "#ffd400", 0, 0); pen.o(9, -46, 3, 3, "#ff3d3d", 0, 0);
    pen.l([8, -30, 8 + leg * 11, -8], 14, "#ffffff"); pen.o(8 + leg * 11 + 4, -5, 11, 6, "#ff8a1f");
    pen.l([15, -60, 34, -66 - leg * 8], 11, "#ffffff"); pen.o(37, -67 - leg * 8, 7, 7, "#ff8a1f");
    pen.o(2, -92, 28, 27, "#ffffff"); pen.o(9, -91, 20, 18, "#25407a", 0, 1);
    pen.o(10, -89, 13, 12, "#ffcfa3", 0, 0); pen.o(6, -91, 2.6, 3.4, INK, 0, 0); pen.o(16, -91, 2.6, 3.4, INK, 0, 0); pen.l([6, -83.5, 11, -81.5, 16, -83.5], 2, INK, 0);
    pen.o(-1, -103, 5, 2.6, "rgba(255,255,255,0.75)", -0.5, 0);
  },
  crab(pen, leg) {
    for (const s of [-1, 1]) for (const k of [0, 1, 2]) pen.l([s * 22, -24 + k * 4, s * (41 - k * 5), -27 + k * 8, s * (45 - k * 9) + leg * (k % 2 ? 5 : -5), -3], 5.5, "#d63d1c");
    for (const s of [-1, 1]) {
      pen.l([s * 27, -38, s * 40, -52], 7, "#ff5a36");
      pen.o(s * 41, -64 - s * leg * 3, 11.5, 13, "#ff5a36", s * 0.2); pen.p([s * 41 - 4, -75 - s * leg * 3, s * 41 + 4, -75 - s * leg * 3, s * 41, -60 - s * leg * 3], "#8a1f10", 0);
      pen.l([s * 9, -46, s * 11, -62], 4.5, "#d63d1c"); pen.o(s * 11, -67, 8.5, 9, "#ffffff"); pen.o(s * 11 + 2.5, -66, 4.4, 5.4, INK, 0, 0); pen.o(s * 11 + 4, -68.5, 1.6, 1.6, "#fff", 0, 0);
    }
    pen.o(0, -32, 33, 20, "#ff5a36"); pen.o(0, -25, 23, 10, "#ffb38a", 0, 0); pen.o(-14, -42, 5, 3, "#ff8f6a", -0.4, 0);
    pen.l([-8, -31, 0, -27, 8, -31], 3, INK, 0);
  },
  dolphin(pen, leg) {
    pen.p([-34, -34, -50, -52 + leg * 8, -46, -36 + leg * 4, -52, -20 + leg * 8, -34, -26], "#5f86f5");
    pen.p([-8, -46, -10, -70, 12, -48], "#5f86f5");
    pen.o(0, -34, 38, 17, "#7ba0ff", -0.08); pen.o(6, -27, 28, 9, "#ffffff", -0.1, 0);
    pen.o(26, -40, 17, 14, "#7ba0ff"); pen.o(43, -34, 10, 5, "#7ba0ff", 0.12); pen.o(27, -32, 13, 6, "#ffffff", 0.05, 0);
    pen.p([0, -26, -9, -8 - leg * 5, 13, -24], "#5f86f5");
    pen.o(30, -43, 3.8, 4.8, INK, 0, 0); pen.o(31.3, -44.8, 1.5, 1.5, "#fff", 0, 0); pen.l([32, -33, 40, -32, 48, -34], 2.2, INK, 0);
  },
  seahorse(pen, leg) {   // one body that gets thinner down to a curled tail: in two pieces it read as a bird with a boot
    pen.p([-8, -72, -30, -80 - leg * 6, -33, -62 - leg * 3, -12, -52], "#ff5fa8");
    const body = [[-3, -84, 9.5], [-1, -74, 13], [2, -63, 16], [3, -52, 15.5], [0, -42, 12.5], [-5, -33, 10], [-9, -25, 8.2], [-10, -17, 7], [-6, -10, 6.2], [1, -6.5, 5.6], [8, -9, 5], [10, -15, 4.4], [6, -19, 3.8]];
    for (const [x, y, r] of body) pen.o(x, y, r, r, "#ffc93c");
    for (const [x, y, r] of body) pen.o(x, y, r, r, "#ffc93c", 0, 0);   // again with no rim, so the pieces read as one
    pen.o(8, -58, 8, 14, "#fff0a8", 0.1, 0); for (const [x, y, w] of [[1, -68, 15], [2, -58, 16], [1, -48, 14], [-4, -38, 9], [-10, -29, 7]]) pen.l([x, y, x + w, y + 1], 2.6, "#ff9a2e", 0);
    for (const [x, y] of [[-14, -104], [-10, -116], [1, -121], [11, -116]]) pen.p([x - 4, y + 9, x - 2, y - 6, x + 7, y + 7], "#ff5fa8");
    pen.l([16, -94, 33, -86], 8, "#ffc93c"); pen.o(35, -85, 3.6, 5, "#ff9a2e", 0.4);
    pen.o(3, -98, 18, 15.5, "#ffc93c"); pen.o(8, -101, 6.5, 7.5, "#ffffff"); pen.o(10, -100.5, 3.6, 4.6, INK, 0, 0); pen.o(11.2, -102.4, 1.4, 1.4, "#fff", 0, 0);
  },
  seal(pen, leg) {
    pen.p([-30, -18, -50, -30 + leg * 4, -47, -14 + leg * 2, -52, -2, -28, -5], "#4d5f8c");
    pen.p([-38, -6, -30, -24, -6, -40, 8, -66, 34, -64, 34, -30, 22, -5], "#6d83b8"); pen.o(14, -26, 14, 21, "#dbe4fa", 0.1, 0);
    pen.p([2, -20, -14, -2 - leg * 3, 10, -1 - leg * 3, 14, -16], "#4d5f8c");
    pen.o(22, -68, 19, 16, "#6d83b8"); pen.o(35, -63, 10, 7.5, "#dbe4fa"); pen.o(42, -67, 4, 3.2, INK, 0, 0);
    pen.l([33, -60, 22, -56], 1.6, INK, 0); pen.l([33, -62, 21, -61], 1.6, INK, 0);
    pen.o(26, -73, 3.8, 4.8, INK, 0, 0); pen.o(27.3, -74.7, 1.5, 1.5, "#fff", 0, 0);
    pen.o(38, -88 - Math.abs(leg) * 7, 14, 14, "#ff3d3d"); pen.o(38, -88 - Math.abs(leg) * 7, 5.5, 14, "#ffd400", 0.3, 0);
  },
  yeti(pen, leg) {
    pen.l([-13, -26, -13 - leg * 9, -8], 17, "#5a4fd0"); pen.o(-13 - leg * 9 + 4, -5, 13, 6, "#f4d9c0");
    pen.l([-24, -66, -40, -46 + leg * 8], 14, "#5a4fd0");
    pen.o(0, -48, 31, 33, "#8076f2"); pen.o(5, -42, 19, 21, "#b9b2ff", 0, 0);
    pen.l([13, -26, 13 + leg * 9, -8], 17, "#8076f2"); pen.o(13 + leg * 9 + 4, -5, 13, 6, "#f4d9c0");
    pen.l([24, -66, 41, -88 - leg * 6], 14, "#8076f2"); pen.o(42, -92 - leg * 6, 8.5, 8.5, "#f4d9c0");
    for (const s of [-1, 1]) pen.p([s * 19 - 5, -108, s * 27, -127, s * 19 + 7, -106], "#fff3d6");
    pen.p([-9, -116, -5, -129, 1, -119, 8, -130, 12, -115], "#8076f2"); pen.o(1, -95, 29, 24, "#8076f2"); pen.o(6, -91, 20, 16, "#f4d9c0", 0, 0);
    for (const x of [-2, 15]) { pen.o(x, -96, 5, 6, "#ffffff", 0, 0); pen.o(x + 1.6, -95.5, 3, 4, INK, 0, 0); }
    pen.o(8, -84, 8, 4.5, "#8a2b2b", 0, 0); pen.p([3, -88, 7, -88, 5, -83], "#ffffff", 0); pen.p([10, -88, 14, -88, 12, -83], "#ffffff", 0);
  },
  mammoth(pen, leg) {
    const legs = (x, s, c) => { pen.l([x, -34, x + s * 8, -7], 16, c); };
    legs(-24, -leg, "#6b3f22"); legs(12, leg, "#6b3f22");
    pen.l([-38, -54, -47, -38, -45, -28], 4, "#6b3f22");
    pen.o(-8, -52, 34, 27, "#9a5f34"); for (const x of [-34, -23, -12, -1, 10]) pen.p([x - 6, -36, x + 7, -36, x - 1, -19], "#9a5f34", 0);
    legs(-16, leg, "#9a5f34"); legs(20, -leg, "#9a5f34");
    pen.l([34, -62, 40, -47, 37, -30, 42, -23 - leg * 2, 48, -30 - leg * 3], 10, "#9a5f34");
    pen.o(24, -68, 20, 22, "#9a5f34"); pen.o(22, -91, 15, 8, "#6b3f22", -0.1); pen.o(34, -86, 8, 7, "#6b3f22", 0.5, 0);
    pen.o(9, -64, 10, 14, "#7d4a29", 0.15);
    pen.l([28, -50, 30, -40, 37, -35, 45, -38], 6, "#fff3d6");
    pen.o(31, -70, 3.8, 4.8, INK, 0, 0); pen.o(32.3, -71.8, 1.5, 1.5, "#fff", 0, 0);
  },
};
const SLOW = new Set(["elephant", "dino", "mammoth", "yeti", "astronaut", "seal"]), SWIM = new Set(["dolphin", "seahorse"]);
export const shapes = (id, pen, leg = 0.55, fire = 0.6) => LOOK[id](pen, leg, fire);

/* (x, yb) is the ground (or the bottom of its flight) under it, w its width on the screen, face 1 looks right */
export function drawRare(ctx, id, x, yb, w, t, face = 1) {
  if (w < 2) return;
  const k = w / 100, still = id === "hotair", leg = Math.sin(t * (SWIM.has(id) ? 5 : id === "owl" ? 9 : SLOW.has(id) ? 8 : 12)), hop = still ? Math.sin(t * 1.6) * 5 : id === "owl" || SWIM.has(id) ? leg * 4 : Math.abs(Math.cos(t * (SLOW.has(id) ? 8 : 12))) * 5;
  const edge = Math.max(2.4, 1.2 / k), lines = w > 14;
  ctx.save(); ctx.translate(x, yb - hop * k); ctx.scale(k * face, k); ctx.lineCap = "round"; ctx.lineJoin = "round";
  const path = pts => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); };
  const line = () => { ctx.strokeStyle = INK; ctx.lineWidth = edge * 2; ctx.stroke(); };
  shapes(id, {
    o(cx, cy, rx, ry, c, rot = 0, rim = 1) { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); if (rim && lines) line(); ctx.fillStyle = c; ctx.fill(); },
    p(pts, c, rim = 1) { path(pts); ctx.closePath(); if (rim && lines) line(); ctx.fillStyle = c; ctx.fill(); },
    l(pts, lw, c, rim = 1) { path(pts); if (rim && lines) { ctx.strokeStyle = INK; ctx.lineWidth = lw + edge * 2; ctx.stroke(); } ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke(); },
  }, leg, 0.5 + 0.5 * Math.sin(t * 14));
  ctx.restore();
}
