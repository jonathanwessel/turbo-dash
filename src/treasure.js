// 🔑 v1.57 the running treasure chest: now and then a chest on two legs runs down an Earth road ahead of the car. The player steers into it, and it opens on one of
// the treasures below, each a sticker in the book (src/book.js). It comes from the races, never from a chance: after two races in a row with nothing new
// (S.gifts.quiet, src/surprise.js), two for each funny horn, so a new player has something to find for weeks (M13, scripts/first-week.mjs).
// Pure: the game and the career run ask treasureFor() before a race and give the race its answer (opts.treasure). The race runs it with rareRun() (src/rare.js), like a rare friend.
import { MY_HORNS } from "./horn.js";

/* track: the road that gives it first. The ones with no track come on any Earth road whose own treasure is found already */
export const TREASURES = [
  { id: "kite", icon: "🪁", name: "Kite", word: "A KITE!", track: "sunny" },
  { id: "boat", icon: "⛵", name: "Toy boat", word: "A TOY BOAT!", track: "beach" },
  { id: "carrot", icon: "🥕", name: "Giant carrot", word: "A GIANT CARROT!", track: "farm" },
  { id: "snake", icon: "🐍", name: "Toy snake", word: "A TOY SNAKE!", track: "desert" },
  { id: "ticket", icon: "🎟️", name: "Fair ticket", word: "A FAIR TICKET!", track: "fair" },
  { id: "key", icon: "🔑", name: "Pirate key", word: "A PIRATE KEY!", track: "pirate" },
  { id: "sock", icon: "🧦", name: "Warm socks", word: "WARM SOCKS!", track: "snow" },
  { id: "pumpkin", icon: "🎃", name: "Pumpkin", word: "A PUMPKIN!", track: "autumn" },
  { id: "mask", icon: "🤿", name: "Diving mask", word: "A DIVING MASK!", track: "river" },
  { id: "cake", icon: "🎂", name: "Cake", word: "A CAKE!", track: "candy" },
  { id: "firework", icon: "🎆", name: "Fireworks", word: "FIREWORKS!", track: "night" },
  { id: "gear", icon: "⚙️", name: "Robot gear", word: "A ROBOT GEAR!", track: "factory" },
  { id: "egg", icon: "🥚", name: "Dragon egg", word: "A DRAGON EGG!", track: "lava" },
  { id: "crown", icon: "👑", name: "Lost crown", word: "A LOST CROWN!", track: "caves" },
  { id: "star", icon: "⭐", name: "Fallen star", word: "A FALLEN STAR!", track: "space" },
  { id: "ball", icon: "⚽", name: "Soccer ball", word: "A SOCCER BALL!" },
  { id: "hat", icon: "🎩", name: "Magic hat", word: "A MAGIC HAT!" },
  { id: "banana", icon: "🍌", name: "Banana", word: "A BANANA!" },
  { id: "drum", icon: "🥁", name: "Drum", word: "A DRUM!" },
  { id: "pizza", icon: "🍕", name: "Pizza", word: "A PIZZA!" },
  { id: "wand", icon: "🪄", name: "Magic wand", word: "A MAGIC WAND!" },
  { id: "game", icon: "🎮", name: "Game", word: "A GAME!" },
  { id: "shoe", icon: "👟", name: "Fast shoe", word: "A FAST SHOE!" },
  { id: "icecream", icon: "🍦", name: "Ice cream", word: "AN ICE CREAM!" },
];
export const TREASURE = { rank: 4, quiet: 2, each: 2 };
export const treasureOf = id => TREASURES.find(q => q.id === id) || null;
export const treasureSticker = id => "t:" + id;
const has = (S, q) => !!S.book?.got.includes(treasureSticker(q.id));

/* The treasure in this race's chest, or null when no chest runs. rare: the race's rare friend, which has the road to itself */
export function treasureFor(track, S, rare = null) {
  if (track.world !== "earth" || track.built || rare || S.rank < TREASURE.rank || (S.gifts?.quiet || 0) < TREASURE.quiet) return null;
  const horns = MY_HORNS.length - S.horns.length, found = TREASURES.filter(q => has(S, q)).length;
  // two chests, then a horn's turn (everyone starts with one horn, so the chests come first). So both last to the end, and a horn waits in the gift when a chest is missed
  if (horns > 0 && found >= S.horns.length * TREASURE.each) return null;
  const own = TREASURES.find(q => q.track === track.id && !has(S, q)); if (own) return own.id;
  // then the ones of no track, then any still to find, so none waits on a road the player does not pick
  const left = TREASURES.filter(q => !has(S, q)), any = left.filter(q => !q.track), list = any.length ? any : left;
  return list.length ? list[(S.races * 7) % list.length].id : null;
}
/* the treasure chest as it runs: how wide it is drawn, its top in widths, and its lane (road half-widths) */
export const CHEST = { w: 1100, top: 1.2, up: 0, x: 0.5, reach: 0.45, calm: true };
