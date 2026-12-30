// 📸 v1.37 Photo album: the last 12 pictures 📸 took hang on a wall in the Trophy Room, newest first, and a tap opens
// one big. Pure rules, no screen: the node tests (scripts/test-photo.mjs) read the same code the game runs.
// A small copy of each picture is kept under its own key, never in the save, so a full album never stops the save
// from writing. When the device's storage is full, the oldest pictures go first until the rest fit.
//   an entry = { t (the time it was taken, ms), src (a data: URL of a JPEG or PNG), w, h (its size in pixels) }
export const ALBUM_KEY = "turbodash.photos";
export const ALBUM_MAX = 12;
// the small copy's longest side in pixels (big enough to fill a phone's screen, about 50 KB each as a JPEG)
export const ALBUM_SIDE = 640;

const DATA = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;
// a broken entry (another shape, a cut-off picture, a time that is not a number) is skipped, never shown
export const okPhoto = e => !!e && typeof e === "object" && Number.isFinite(e.t) && typeof e.src === "string" && e.src.length > 64 && DATA.test(e.src)
  && Number.isFinite(e.w) && Number.isFinite(e.h) && e.w > 0 && e.h > 0;
const newestFirst = (a, b) => b.t - a.t;

// what is kept under the key, read back: the good entries, newest first, at most 12
export function readAlbum(raw) {
  let a;
  try { a = JSON.parse(raw || "[]"); } catch (e) { return []; }
  return Array.isArray(a) ? a.filter(okPhoto).sort(newestFirst).slice(0, ALBUM_MAX) : [];
}
// a new picture goes first; a 13th pushes the oldest off the wall. v1.76 also when the clock was set back: its time was before every picture on a full wall, so each new
// one was dropped
export function addPhoto(list, entry) {
  const last = Math.max(0, ...list.filter(okPhoto).map(p => p.t)); if (okPhoto(entry) && entry.t <= last) entry = { ...entry, t: last + 1 };
  return [entry, ...list].filter(okPhoto).sort(newestFirst).slice(0, ALBUM_MAX);
}
// the small copy's size: the picture's shape, its longest side at most ALBUM_SIDE
export function albumSize(w, h, side = ALBUM_SIDE) {
  const k = Math.min(1, side / Math.max(w, h, 1));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}
// store: { getItem, setItem, removeItem } (localStorage). loadAlbum never throws; storeAlbum keeps as many of the
// newest pictures as fit and returns how many it kept.
export function loadAlbum(store) {
  try { return readAlbum(store.getItem(ALBUM_KEY)); } catch (e) { return []; }
}
export function storeAlbum(store, list) {
  for (let n = Math.min(list.length, ALBUM_MAX); n > 0; n--) {
    try { store.setItem(ALBUM_KEY, JSON.stringify(list.slice(0, n))); return n; } catch (e) { /* full: one fewer */ }
  }
  try { store.removeItem(ALBUM_KEY); } catch (e) { /* storage blocked */ }
  return 0;
}
