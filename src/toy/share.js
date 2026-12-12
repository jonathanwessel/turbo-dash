// 🔧 v1.34 Share a track: a built track as a short code a grown-up can type, and as a link a phone's camera opens from a
// picture code (a QR code). No server and no accounts: the whole track is in the code.
// A code is the track's pieces, one letter each (the same letters as src/toy/build.js), then one check letter, shown in
// groups of four: "SSSL-SLSS-SLSL-W". The check letter catches a mistyped letter or two letters swapped, so a typo
// never quietly gives another track. Reading a code takes small or capital letters, any spaces or dashes, and a zero
// for the loop's O.
// A link is the game's public address with the code after "#t=": opening it puts the track on the player's shelf
// (My tracks). The public address, so a link works from anywhere, as the title screen's "Scan to share!" code does.
import { PIECES, checkTrack } from "./build.js";

export const SITE = "https://jonathanwessel.github.io/turbo-dash/";
const GROUP = 4;

/* the check letter: each letter's place in PIECES, weighted 1, 2, 1, 2 ... along the whole code (the check letter
   too), adds up to a multiple of nine. A weight of 1 or 2 shares no factor with 9, so one wrong letter always changes
   the sum, and two letters next to each other swapped change it by their difference (weights 1 and 2 differ by 1),
   the check letter and the last piece swapped too. */
const weight = i => i % 2 ? 2 : 1;
const INV = [0, 1, 5];   // 1 x 1 and 2 x 5 are 1, counted round nine
export function checkLetter(pieces) {
  let sum = 0;
  for (let i = 0; i < pieces.length; i++) sum += PIECES.indexOf(pieces[i]) * weight(i);
  return PIECES[((9 - sum % 9) * INV[weight(pieces.length)]) % 9];
}
/* the code with no dashes (the link's form) and in groups of four (the screen's form) */
export const plainCode = pieces => pieces + checkLetter(pieces);
export const trackCode = pieces => plainCode(pieces).match(new RegExp(`.{1,${GROUP}}`, "g")).join("-");
export const shareLink = pieces => SITE + "#t=" + plainCode(pieces);

/* Read a typed code. { ok: true, pieces } or { ok: false, why }:
   empty   nothing typed yet (or a single letter)
   letter  a letter that is not a piece
   check   the check letter does not fit (a typo)
   track   the pieces are not a track the race can use (checkTrack refuses them) */
export function readCode(text) {
  const t = String(text ?? "").toUpperCase().replace(/0/g, "O").replace(/[\s\-_.,·]+/g, "");
  if (t.length < 2) return { ok: false, why: "empty" };
  if (![...t].every(c => PIECES.includes(c))) return { ok: false, why: "letter" };
  const pieces = t.slice(0, -1);
  if (checkLetter(pieces) !== t.at(-1)) return { ok: false, why: "check" };
  if (!checkTrack(pieces).ok) return { ok: false, why: "track" };
  return { ok: true, pieces };
}

/* the track in a link's "#t=" part (the page's location.hash), or null */
export function readLink(hash) {
  const m = /[#&]t=([^&]*)/.exec(String(hash ?? ""));
  if (!m) return null;
  let raw = m[1]; try { raw = decodeURIComponent(raw); } catch { /* keep it as it came */ }
  const r = readCode(raw);
  return r.ok ? r.pieces : null;
}
/* the page's hash with the "t=" part taken out (so a reload does not add the track again) */
export const dropLink = hash => String(hash ?? "").replace(/^#/, "").split("&").filter(p => p && !p.startsWith("t=")).join("&");
