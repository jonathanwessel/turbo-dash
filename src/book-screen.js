// 📖 v1.38 the sticker book's pictures: the book's pages and the shelf's book (as HTML), and its first card's drawings.
// The rules (what a race shows, keeping new ones) are in src/book.js.
import { BOOK_ROWS } from "./book.js";
import { drawEmojiText } from "./emoji.js";

/* the book's pages: one row per group, a found sticker in color on its white sticker shape, an empty spot as the
   sticker's gray shape. fresh: the ones found since the book was last opened (they pop on). */
export function bookPages(S, shown) {
  const got = new Set(S.book?.got || []), fresh = new Set(S.book?.fresh || []);
  return BOOK_ROWS.map(r => {
    const live = r.stickers.filter(shown);
    if (!live.length) return "";
    return `<div class="bk-row ${r.id}"><b>${r.name}</b><div class="bk-slots">` + live.map(k => got.has(k.id)
      ? `<button class="bk-s got${fresh.has(k.id) ? " fresh" : ""}" data-bk="${k.id}" aria-label="${k.name}"><i>${k.icon}</i></button>`
      : `<span class="bk-s empty" aria-label="Not found yet"><i>${k.icon}</i></span>`).join("") + `</div></div>`;
  }).join("");
}

/* the book on the Trophy Room's shelf: a book, the newest stickers on its cover and how many of all */
export function bookTile(S, shown, have, all) {
  const live = new Set(BOOK_ROWS.flatMap(r => r.stickers).filter(shown).map(k => k.id));
  const newest = (S.book?.got || []).filter(id => live.has(id)).slice(-3).reverse();
  const icon = id => BOOK_ROWS.flatMap(r => r.stickers).find(k => k.id === id).icon;
  return `<span class="bt-book">📖</span><span class="bt-cover">${newest.map(id => `<i>${icon(id)}</i>`).join("")}</span><small class="bt-n">${have} / ${all}</small>`;
}

/* 📖 the book's first card: a thing beside the road becomes a sticker, and the book shows the ones still to find */
export function drawBookTip(cx, W, H, kind) {
  cx.clearRect(0, 0, W, H);
  cx.textAlign = "center"; cx.textBaseline = "middle";
  const stick = (x, y, r, emoji, empty = false, rot = 0) => {   // a sticker: a white round shape with its picture
    cx.save(); cx.translate(x, y); cx.rotate(rot);
    if (empty) { cx.setLineDash([5, 4]); cx.strokeStyle = "rgba(255,255,255,.7)"; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.stroke(); cx.setLineDash([]); }
    else { cx.fillStyle = "rgba(0,0,0,.3)"; cx.beginPath(); cx.arc(2, 3, r, 0, 7); cx.fill(); cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fill(); }
    cx.font = `${Math.round(r * 1.25)}px sans-serif`;
    if (empty) cx.filter = "grayscale(1) opacity(0.45)";
    drawEmojiText(cx, emoji, 0, 2); cx.filter = "none"; cx.restore();
  };
  if (kind === "find") {   // a race: a road through the grass with a cow beside it, an arrow, the cow as a sticker
    const bx = 4, by = 10, bw = 90, bh = H - 20;
    cx.save(); cx.beginPath(); cx.roundRect(bx, by, bw, bh, 10); cx.clip();
    cx.fillStyle = "#8fd3ff"; cx.fillRect(bx, by, bw, bh * 0.38);
    cx.fillStyle = "#5fd068"; cx.fillRect(bx, by + bh * 0.38, bw, bh);
    const hz = by + bh * 0.38;
    cx.fillStyle = "#6b6f78"; cx.beginPath(); cx.moveTo(bx + 2, by + bh); cx.lineTo(bx + 50, by + bh); cx.lineTo(bx + 30, hz); cx.lineTo(bx + 25, hz); cx.closePath(); cx.fill();
    cx.strokeStyle = "#fff"; cx.lineWidth = 2.5; cx.setLineDash([6, 6]); cx.beginPath(); cx.moveTo(bx + 26, by + bh); cx.lineTo(bx + 27, hz + 2); cx.stroke(); cx.setLineDash([]);
    cx.restore();
    cx.strokeStyle = "#fff"; cx.lineWidth = 3; cx.beginPath(); cx.roundRect(bx, by, bw, bh, 10); cx.stroke();
    cx.font = "36px sans-serif"; drawEmojiText(cx, "🐄", bx + 68, by + bh * 0.66);
    cx.strokeStyle = "#fff"; cx.lineWidth = 4; cx.lineCap = "round";
    const ay = H / 2;
    cx.beginPath(); cx.moveTo(98, ay); cx.lineTo(110, ay); cx.moveTo(105, ay - 5); cx.lineTo(110, ay); cx.lineTo(105, ay + 5); cx.stroke();
    stick(W - 24, ay, 21, "🐄", false, -0.12);
  }
  if (kind === "all") {    // the book open: three stickers in color and three gray shapes still to find
    cx.fillStyle = "#fff7e6"; cx.strokeStyle = "#a8743f"; cx.lineWidth = 4;
    cx.beginPath(); cx.roundRect(8, 10, W - 16, H - 20, 10); cx.fill(); cx.stroke();
    cx.beginPath(); cx.moveTo(W / 2, 12); cx.lineTo(W / 2, H - 12); cx.stroke();
    const xs = [W * 0.2, W * 0.36, W * 0.64, W * 0.8], r = 16;
    stick(xs[0], H * 0.36, r, "🐄", false, -0.1); stick(xs[1], H * 0.36, r, "🦜", false, 0.08); stick(xs[2], H * 0.36, r, "🛸");
    stick(xs[3], H * 0.36, r, "🐢", true); stick(xs[0], H * 0.68, r, "🦆", false, 0.06); stick(xs[1], H * 0.68, r, "👻", true); stick(xs[2], H * 0.68, r, "🐧", true); stick(xs[3], H * 0.68, r, "🐠", true);
  }
}
