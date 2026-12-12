// 🔧 v1.34 the picture code (a QR code) for a shared track's link. The squares come from the qrcode package's core,
// bundled with the game (no request to another host), so the node tests read the same squares the screen draws.
import QR from "qrcode/lib/core/qrcode.js";

/* { size, get(row, col), text }: the QR code's squares for this text, medium error correction (a smudge or a glare on
   a tablet's screen still scans) */
export function qrModules(text) {
  const q = QR.create(text, { errorCorrectionLevel: "M" }), m = q.modules;
  return { size: m.size, get: (r, c) => !!m.get(r, c), text: q.segments.map(s => typeof s.data === "string" ? s.data : new TextDecoder().decode(s.data)).join("") };
}

/* draw it on a canvas: white with a quiet border of QUIET squares (a phone's camera finds the code by its white
   border; the card around it is dark), dark squares in the game's deep purple */
export const QUIET = 4;
export function drawQR(cx, x, y, px, mods) {
  const n = mods.size + 2 * QUIET, s = px / n;
  cx.fillStyle = "#fff"; cx.fillRect(x, y, px, px);
  cx.fillStyle = "#1a0b3d";
  for (let r = 0; r < mods.size; r++) for (let c = 0; c < mods.size; c++) if (mods.get(r, c)) cx.fillRect(Math.floor(x + (c + QUIET) * s), Math.floor(y + (r + QUIET) * s), Math.ceil(s), Math.ceil(s));
}
