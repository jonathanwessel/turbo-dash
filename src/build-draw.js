// 🔧 v1.31 the track builder's pictures: the playroom floor from above as a grid of squares, the pieces on it, and
// the pictures on the tray's buttons. Plain 2D canvas, drawn only when something changed (no frame loop). The rules
// (which square, which way) come from src/toy/build.js, so the picture and the race always agree.
import { walkPieces, closable, GRID, START, PIECES } from "./toy/build.js";

export const ROAD = "#ff7a1a", WALL = "#ffb06b", LINE = "#fff3c4";
const GAP = "#5a3a22", LOOP = "#ff3fa4", BOOST = "#3cf2ff", FLOOR = ["#e9c48f", "#dfb57c"];
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

/* What the open end of a row of pieces does next. next: the square the next piece goes on and its heading (null when
   the track is closed), closed, and for each piece type whether the tray offers it: only when the track can still close
   after it (closable in src/toy/build.js), so tapping what is offered never gets stuck. tray: the pieces the tray has
   (trayPieces: v1.33's cloud and rainbow once Cloud Kingdom is open). */
export function openEnd(pieces, tray = PIECES) {
  const w = walkPieces(pieces);
  if (w.stop) return { next: null, closed: false, can: {}, cells: w.cells };
  if (closable(pieces) && w.closed) return { next: null, closed: true, can: {}, cells: w.cells };
  const { x, y, dir } = w.end, free = x >= 0 && y >= 0 && x < GRID.w && y < GRID.h && !w.seen.has(x + "," + y);
  const can = {};
  if (free) for (const p of tray) can[p] = closable(pieces + p);
  return { next: free ? { x, y, dir } : null, closed: false, can, cells: w.cells };
}

/* one piece in a square: the square's top-left at (x, y), q its size, entering heading dir (0 east, 1 south, 2 west,
   3 north). start: the start straight (a checkered line across it). */
export function drawPiece(cx, piece, x, y, q, dir, start = false) {
  cx.save(); cx.translate(x + q / 2, y + q / 2); cx.rotate((dir + 1) * Math.PI / 2); cx.scale(q, q);
  // in here the square runs from -0.5 to 0.5, the piece enters at the bottom (0, 0.5) heading up
  const w = 0.34, turn = piece === "L" ? -1 : piece === "R" ? 1 : 0;
  cx.lineCap = "butt";
  const band = (col, width) => {
    cx.strokeStyle = col; cx.lineWidth = width; cx.beginPath();
    if (!turn) { cx.moveTo(0, 0.5); cx.lineTo(0, -0.5); }
    else cx.arc(turn * 0.5, 0.5, 0.5, turn < 0 ? -Math.PI / 2 : Math.PI, turn < 0 ? 0 : Math.PI * 1.5);   // a quarter of a circle, the short way
    cx.stroke();
  };
  band(WALL, w + 0.1); band(ROAD, w);
  band(LINE, 0.03);
  if (start) {   // a checkered start line across the road
    const n = 6, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { cx.fillStyle = (i + j) % 2 ? "#222" : "#fff"; cx.fillRect(-w / 2 + i * s, -s + j * s, s, s); }
  }
  if (piece === "J") {   // a yellow ramp with black stripes, the dark gap, and a dashed arc where the car flies over it
    cx.fillStyle = "#ffd400"; cx.fillRect(-w / 2, 0.12, w, 0.32);
    cx.fillStyle = "#222"; for (let k = 0; k < 3; k++) { const y = 0.4 - k * 0.11; cx.beginPath(); cx.moveTo(-w / 2, y); cx.lineTo(w / 2, y - 0.07); cx.lineTo(w / 2, y - 0.03); cx.lineTo(-w / 2, y + 0.04); cx.fill(); }
    cx.fillStyle = GAP; cx.fillRect(-w / 2 - 0.06, -0.2, w + 0.12, 0.32);
    // the flight: a dashed arc from the ramp's lip, bulging to the side, landing past the gap, with an arrowhead
    cx.strokeStyle = "#fff"; cx.lineWidth = 0.045; cx.setLineDash?.([0.07, 0.05]); cx.beginPath(); cx.moveTo(0.02, 0.12); cx.bezierCurveTo(-0.34, 0.06, -0.34, -0.3, -0.02, -0.3); cx.stroke(); cx.setLineDash?.([]);
    cx.fillStyle = "#fff"; cx.beginPath(); cx.moveTo(0.1, -0.3); cx.lineTo(-0.04, -0.38); cx.lineTo(-0.04, -0.22); cx.fill();
  }
  if (piece === "O") {   // a loop seen from above: a tall ring standing on the road
    cx.strokeStyle = "#a8125e"; cx.lineWidth = 0.13; cx.beginPath(); cx.ellipse(0, 0, 0.3, 0.3, 0, 0, Math.PI * 2); cx.stroke();
    cx.strokeStyle = LOOP; cx.lineWidth = 0.09; cx.beginPath(); cx.ellipse(0, 0, 0.3, 0.3, 0, 0, Math.PI * 2); cx.stroke();
  }
  if (piece === "B") {   // a booster: three big bright arrows pointing ahead, outlined so they show on the orange road
    for (const y of [0.3, 0.06, -0.18]) { cx.beginPath(); cx.moveTo(-0.15, y + 0.1); cx.lineTo(0, y - 0.06); cx.lineTo(0.15, y + 0.1); cx.lineTo(0.15, y + 0.02); cx.lineTo(0, y - 0.14); cx.lineTo(-0.15, y + 0.02); cx.closePath();
      cx.fillStyle = BOOST; cx.fill(); cx.strokeStyle = "#00547a"; cx.lineWidth = 0.025; cx.stroke(); }
  }
  if (piece === "H") {   // 🔧 v1.33 a hill seen from the side: a wide round hump of earth with the orange road over its top and a
    // car on the crest (from above a green mound read as a bush or a pond; a narrow pointed hump read as a cone)
    cx.save(); cx.rotate(-(dir + 1) * Math.PI / 2);   // a side view stands upright on the screen whichever way the road runs
    const X = 0.47, base = 0.26, top = -0.16, hy = x => base - (base - top) * (1 + Math.cos(Math.PI * x / X)) / 2;
    const hump = () => { cx.beginPath(); for (let n = 0; n <= 24; n++) { const x = -X + 2 * X * n / 24; n ? cx.lineTo(x, hy(x)) : cx.moveTo(x, hy(x)); } };
    hump(); cx.lineTo(X, base + 0.08); cx.lineTo(-X, base + 0.08); cx.closePath(); cx.fillStyle = "#b5702f"; cx.fill();
    cx.lineJoin = "round"; cx.lineCap = "round";
    hump(); cx.strokeStyle = "#fff"; cx.lineWidth = 0.13; cx.stroke();
    hump(); cx.strokeStyle = ROAD; cx.lineWidth = 0.08; cx.stroke();
    // the car on the crest: a body, a roof and two wheels
    cx.fillStyle = "#e8262b"; cx.fillRect(-0.13, top - 0.17, 0.26, 0.09); cx.fillRect(-0.07, top - 0.23, 0.14, 0.07);
    cx.fillStyle = "#222"; for (const x of [-0.08, 0.08]) { cx.beginPath(); cx.arc(x, top - 0.08, 0.045, 0, Math.PI * 2); cx.fill(); }
    cx.restore();
  }
  if (piece === "C") {   // a bouncy cloud: a big white cloud across the road, and bounce lines above it (the ramp's dashed arc read
    // as a second jump button)
    const puffs = [[-0.2, 0.12, 0.14], [0.2, 0.12, 0.14], [0, 0.06, 0.19], [-0.1, 0.2, 0.12], [0.1, 0.2, 0.12]];
    cx.fillStyle = "#fff"; cx.strokeStyle = "#5d9fd6"; cx.lineWidth = 0.04;
    for (const [x, y, r] of puffs) { cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fill(); cx.stroke(); }
    for (const [x, y, r] of puffs) { cx.beginPath(); cx.arc(x, y, r - 0.03, 0, Math.PI * 2); cx.fill(); }
    cx.strokeStyle = "#fff"; cx.lineWidth = 0.05; cx.lineCap = "round";
    for (const [x, h] of [[-0.2, 0.1], [0, 0.14], [0.2, 0.1]]) { cx.beginPath(); cx.moveTo(x, -0.2); cx.lineTo(x, -0.2 - h); cx.stroke(); }
  }
  if (piece === "W") {   // a rainbow: six stripes down the road, weaving a little
    const cols = ["#ff3b3b", "#ff9b1a", "#ffe11a", "#3fd14a", "#2f8bff", "#a64dff"], sw = 0.046;
    cx.lineWidth = sw; cx.lineCap = "butt";
    cols.forEach((c, k) => {
      const off = (k - 2.5) * sw; cx.strokeStyle = c; cx.beginPath();
      for (let n = 0; n <= 20; n++) { const y = 0.5 - n / 20, x = off + 0.035 * Math.sin(n / 20 * Math.PI * 2); n ? cx.lineTo(x, y) : cx.moveTo(x, y); }
      cx.stroke();
    });
  }
  if (turn) {   // a turn shows its arrow along the bend, so a left and a right never look alike
    const ox = turn * 0.5, oy = 0.5, r = 0.5, a0 = turn < 0 ? -0.35 : Math.PI + 0.35, a1 = turn < 0 ? -Math.PI / 2 + 0.5 : Math.PI * 1.5 - 0.5;
    cx.strokeStyle = "#fff"; cx.lineWidth = 0.06; cx.lineCap = "round"; cx.beginPath(); cx.arc(ox, oy, r, a0, a1, turn < 0); cx.stroke();
    const px = ox + r * Math.cos(a1), py = oy + r * Math.sin(a1), tx = turn < 0 ? Math.sin(a1) : -Math.sin(a1), ty = turn < 0 ? -Math.cos(a1) : Math.cos(a1);
    cx.fillStyle = "#fff"; cx.beginPath(); cx.moveTo(px + tx * 0.14, py + ty * 0.14); cx.lineTo(px - ty * 0.09, py + tx * 0.09); cx.lineTo(px + ty * 0.09, py - tx * 0.09); cx.fill();
  }
  cx.restore();
}

/* the whole board: the floor's squares, every piece, the start's flag. Returns the open end (openEnd), with box: where
   the next square sits on the canvas (x, y, size), for the glowing marker the screen lays over it. crop: only the
   squares the track uses (a small picture of a track, as on the builder's first card). tray: the tray's pieces (openEnd) */
export function drawBoard(cx, W, H, pieces, { crop = false, tray } = {}) {
  const end = openEnd(pieces, tray), xs = end.cells.map(c => c.x), ys = end.cells.map(c => c.y);
  const [x0, y0, nx, ny] = crop && xs.length ? [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1] : [0, 0, GRID.w, GRID.h];
  const q = Math.min(W / nx, H / ny), ox = (W - q * nx) / 2 - x0 * q, oy = (H - q * ny) / 2 - y0 * q;
  cx.clearRect(0, 0, W, H);
  for (let y = y0; y < y0 + ny; y++) for (let x = x0; x < x0 + nx; x++) { cx.fillStyle = FLOOR[(x + y) % 2]; cx.fillRect(ox + x * q, oy + y * q, q, q); }
  cx.strokeStyle = "rgba(120,80,40,.25)"; cx.lineWidth = Math.max(1, q * 0.02);
  for (let x = x0; x <= x0 + nx; x++) { cx.beginPath(); cx.moveTo(ox + x * q, oy + y0 * q); cx.lineTo(ox + x * q, oy + (y0 + ny) * q); cx.stroke(); }
  for (let y = y0; y <= y0 + ny; y++) { cx.beginPath(); cx.moveTo(ox + x0 * q, oy + y * q); cx.lineTo(ox + (x0 + nx) * q, oy + y * q); cx.stroke(); }
  end.cells.forEach((c, i) => drawPiece(cx, c.piece, ox + c.x * q, oy + c.y * q, q, c.dir, i === 0));
  end.box = end.next ? { x: ox + end.next.x * q, y: oy + end.next.y * q, q, dir: end.next.dir } : null;
  end.start = { x: ox + START.x * q, y: oy + START.y * q, q };
  return end;
}

/* a tray button's picture: the piece alone in a square, heading up */
export function drawTrayPiece(cx, W, H, piece) {
  cx.clearRect(0, 0, W, H);
  const q = Math.min(W, H) * 0.96;
  drawPiece(cx, piece, (W - q) / 2, (H - q) / 2, q, 3);
}
