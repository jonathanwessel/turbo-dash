// 🎁 v1.53 a surprise in the gift: when a new player has raced twice with nothing new, the gift they pick holds a paint or a car sticker besides
// its coins. It comes from the races, never from a chance, so it falls exactly where nothing else does (M12, scripts/first-hour.mjs).
// Pure rules: the game and the career run both use them (scripts/test-surprise.mjs).
import { CARS, PAINTS, STICKERS, TRACKS, trackOpen } from "./data.js";
import { addStamp } from "./paint.js";

// quiet races in a row before a surprise: every second one until SURPRISE.rank, then rarer, so the last ones last a while
export const SURPRISE = { early: 2, later: 5, rank: 4, price: 300 };
/* what a gift can hold: the cheap paints and every car sticker. Chrome, Gold and Rainbow stay things to save up for */
export const POOL = [...PAINTS.filter(p => p.price > 0 && p.price < SURPRISE.price && !p.lab).map(p => ({ kind: "paint", ...p })), ...STICKERS.filter(k => k.price > 0).map(k => ({ kind: "sticker", ...k }))];
const has = (S, q) => (q.kind === "paint" ? S.paints : S.stickers).includes(q.id);

/* how many things the player has found, opened, won or bought. A race with a higher count than the one before had something new */
export const newCount = S => S.owned.length + (S.pets?.length || 0) + S.paints.length + S.stickers.length + (S.book?.got.length || 0) + S.rank
  + Object.keys(S.bosses || {}).length + TRACKS.filter(t => trackOpen(S, t)).length;

/* a race starts: what came since the last one (a rank, a car, a pet) was new too, and the quiet races count from here */
export function surpriseBefore(S) { const g = S.gifts, n = newCount(S); if (n !== g.n) { g.n = n; g.quiet = 0; } }
/* a race with gifts has ended, and all it won is in the save: what its gift holds besides coins, or null. The surprise is only the
   player's once the gift is picked (takeSurprise), so a game closed before the pick offers it again after the next race */
export function surpriseAfter(S) {
  const g = S.gifts, n = newCount(S);
  if (n !== g.n) { g.n = n; g.quiet = 0; return null; }
  g.quiet++;
  if (g.quiet < (S.rank < SURPRISE.rank ? SURPRISE.early : SURPRISE.later)) return null;
  // a paint, then a sticker, and so on. A paint the car already has as its own color would show nothing, so it waits for another car
  const body = CARS.find(c => c.id === S.car)?.body, left = POOL.filter(q => !has(S, q) && !(q.kind === "paint" && q.color === body));
  const kind = (POOL.length - POOL.filter(q => !has(S, q)).length) % 2 ? "sticker" : "paint", list = left.some(q => q.kind === kind) ? left.filter(q => q.kind === kind) : left;
  return list[(S.races * 7) % list.length] || null;
}
export function takeSurprise(S, q) {
  if (!q || has(S, q)) return false;
  (q.kind === "paint" ? S.paints : S.stickers).push(q.id); S.gifts = { n: newCount(S), quiet: 0 }; return true;
}
/* the car's look with the surprise on it: the paint on its body, or the sticker at the next free spot. null: the car has all the stickers it can hold */
export function wearSurprise(look, q) {
  const l = { paint: "stock", roof: "stock", wheels: "stock", stamps: [], ...look };
  if (q.kind === "paint") return { ...l, paint: q.id };
  const next = addStamp(l, q.id); return next === l ? null : next;
}
