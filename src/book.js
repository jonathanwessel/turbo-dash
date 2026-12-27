// 📖 v1.38 the sticker book: a book in the Trophy Room that fills as the player sees new things in races. Each sticker
// is a picture: every world, each kind of weather, each boss, and the friends beside the road (animals and the like).
// The empty spots show as gray shapes, so there is always one more to find.
// Pure (no screen code): both race engines put `seen: raceStickers(track, opts)` on a finished race, the game and the
// career run keep them with addStickers(), and the save's port fills an old save's book with fillBook().
// scripts/test-book.mjs checks the rules, and that each friend a track claims is really drawn there.
import { WORLDS, BOSSES, TRACKS, THEMES } from "./data.js";
import { RARE, WILD } from "./rare.js";
import { PETS } from "./pet.js";
import { TREASURES, treasureSticker } from "./treasure.js";

/* Friends: what a race must hold for each. `sprites`: a roadside thing of that kind (src/draw.js SPRITES); `flag`: a
   track flag (the turtles of Turtle Cove, the sliding penguins of Penguin Slide); `sky`: a theme the background draws
   it on (src/draw.js drawBackground: birds on a bright day sky, bats on Haunted Hill, fish under the sea). Only the
   classic road has friends: the 3D worlds' tracks have none. */
const BIRD_SKY = th => !th.stars && !th.water && !th.aurora && !th.night && !th.cave;   // the same test drawBackground uses
const FRIENDS = [
  { id: "bird", icon: "🐦", name: "Birds", sky: BIRD_SKY },
  { id: "cow", icon: "🐄", name: "Cow", sprites: ["cow"] },
  { id: "parrot", icon: "🦜", name: "Parrot", sprites: ["parrot"] },
  { id: "snowman", icon: "⛄", name: "Snowman", sprites: ["snowman"] },
  { id: "ufo", icon: "🛸", name: "Flying saucer", sprites: ["ufo"] },
  { id: "duck", icon: "🦆", name: "Duck", sprites: ["duck"] },
  { id: "ghost", icon: "👻", name: "Ghost", sprites: ["ghost"] },
  { id: "bat", icon: "🦇", name: "Bats", sky: th => !!th.haunted },
  { id: "fish", icon: "🐠", name: "Fish", sky: th => !!th.water, world: "ocean" },
  { id: "jelly", icon: "🪼", name: "Jellyfish", sprites: ["jelly"], world: "ocean" },
  { id: "turtle", icon: "🐢", name: "Sea turtle", flag: "turtles", world: "ocean" },
  { id: "penguin", icon: "🐧", name: "Penguin", sprites: ["penguin"], flag: "penguins", world: "glacier" },
];
/* Weather: rain and snow come with the game's weather (an Earth race now and then); the rest belong to a track. The
   pictures are ones no other sticker wears: ☔ for rain, since Queen Nimbus wears 🌧️. */
const WEATHER = [
  { id: "rain", icon: "☔", name: "Rain", when: (t, o) => o.weather === "rain" },
  { id: "snow", icon: "❄️", name: "Snow", when: (t, o) => o.weather === "snow" || !!THEMES[t.theme]?.storm },
  { id: "stars", icon: "💫", name: "Shooting stars", when: t => !!t.stars, world: "moon" },
  { id: "wind", icon: "💨", name: "Wind", when: t => !!t.wind, world: "cloud" },
  { id: "rainbow", icon: "🌈", name: "Rainbow", when: t => !!t.rainbow, world: "cloud" },
];

export function petSticker(id) { return "p:" + id; }
/* A save from before v1.42 has pets with no sticker: they join the book as new ones, so it glows once. */
export const petStickers = (S, shown) => addStickers(S, S.pets.map(petSticker), shown);

/* The book, in the order it shows: one row per group. Every sticker carries its `world`, so shown() in src/data.js
   hides the 3D worlds' stickers on a device that cannot show them (no Robot Factory robot: Major Wind-Up wears 🤖). */
export const BOOK_ROWS = [
  { id: "worlds", name: "Worlds", stickers: WORLDS.map(w => ({ id: "w:" + w.id, icon: w.icon, name: w.name, world: w.id })) },
  { id: "weather", name: "Weather", stickers: WEATHER.map(w => ({ id: "x:" + w.id, icon: w.icon, name: w.name, world: w.world || "earth" })) },
  { id: "bosses", name: "Bosses", stickers: BOSSES.map(b => ({ id: "b:" + b.id, icon: b.icon, name: b.name, world: b.world })) },
  { id: "friends", name: "Friends", stickers: FRIENDS.map(f => ({ id: "f:" + f.id, icon: f.icon, name: f.name, world: f.world || "earth" })) },
  // 🦌 v1.41: a race shows one now and then (src/rare.js), and tells the finish
  { id: "rare", name: "Rare", stickers: [...RARE, ...WILD].map(f => ({ id: "f:" + f.id, icon: f.icon, name: f.name, world: f.world || "earth" })) },
  // 🔑 v1.57: what the running treasure chest held, one for each time it is caught (src/treasure.js)
  { id: "treasures", name: "Treasure", stickers: TREASURES.map(q => ({ id: treasureSticker(q.id), icon: q.icon, name: q.name, world: "earth" })) },
  // 🐾 v1.42: each pet the player has. It comes with the pet, not from a race
  { id: "pets", name: "Pets", stickers: PETS.map(p => ({ id: petSticker(p.id), icon: p.icon, name: p.name, world: "earth" })) },
];
export const BOOK = BOOK_ROWS.flatMap(r => r.stickers);
const BY_ID = new Map(BOOK.map(s => [s.id, s]));
export const sticker = id => BY_ID.get(id) || null;

/* The friends a classic track shows: from its theme's roadside things, its flags and its sky. A 3D track has none. */
export function trackFriends(track) {
  const th = THEMES[track.theme];
  if (!th || track.world === "toy" || track.world === "cloud" || track.world === "jungle" || track.built) return [];
  return FRIENDS.filter(f => (f.sprites || []).some(k => th.sprites.includes(k)) || (f.flag && track[f.flag]) || (f.sky && f.sky(th))).map(f => "f:" + f.id);
}

/* What a finished race showed the player: its world, its weather, its boss and the friends beside its road.
   opts: { weather, boss, rare } as the race was set up, and the treasure it caught. */
export function raceStickers(track, opts = {}) {
  const out = [];
  if (track.world) out.push("w:" + track.world);
  for (const w of WEATHER) if (w.when(track, opts)) out.push("x:" + w.id);
  if (opts.boss?.id && BY_ID.has("b:" + opts.boss.id)) out.push("b:" + opts.boss.id);
  out.push(...trackFriends(track));
  if (opts.rare) out.push("f:" + opts.rare);
  if (opts.treasure) out.push(treasureSticker(opts.treasure));
  return out.filter(id => BY_ID.has(id));
}

/* Keep the new ones: S.book.got (in the order found) and S.book.fresh (found since the book was last opened).
   shown: the game's shown() (src/data.js), so a hidden world's sticker never counts. Returns the new ids. */
export function addStickers(S, ids, shown = () => true) {
  const book = S.book || (S.book = { got: [], fresh: [] });
  const fresh = [];
  for (const id of ids || []) { const k = sticker(id); if (k && shown(k) && !book.got.includes(id) && !fresh.includes(id)) fresh.push(id); }
  book.got.push(...fresh); book.fresh.push(...fresh);
  return fresh;
}

/* How full the book is, on this device: { have, all } */
export function bookCount(S, shown = () => true) {
  const live = BOOK.filter(shown), got = new Set(S.book?.got || []);
  return { have: live.filter(k => got.has(k.id)).length, all: live.length };
}

/* An old save's book (save v28): everything it had already seen, so nothing is lost. The worlds it raced in, the
   friends and track weather of every track it raced, and every boss it beat. Rain and snow are not in an old save,
   so they wait to be found. Nothing is fresh: the player saw all of it before. */
export function fillBook(s) {
  const got = new Set();
  const raced = TRACKS.filter(t => s.best?.[t.id] || Object.keys(s.bestD || {}).some(k => k.startsWith(t.id + ":")));
  if (raced.length || (s.races || 0) > 0 || (s.rank || 1) > 1) got.add("w:earth");   // a save past Rank 1 has raced on Earth
  for (const t of raced) for (const id of raceStickers(t)) got.add(id);
  for (const w of WORLDS) if (s.seen?.["w:" + w.id]) got.add("w:" + w.id);
  for (const b of BOSSES) if (s.bosses?.[b.id]) got.add("b:" + b.id);
  return { got: BOOK.map(k => k.id).filter(id => got.has(id)), fresh: [] };
}
