// 🔧 v1.31 Make your own: the rules of the track builder (no screen code, so the node tests and bots use it too).
// A built track is a row of pieces, one letter each, laid on a grid of squares on the playroom floor:
//   S straight, L a quarter turn left, R a quarter turn right, J a ramp (a jump over a gap), O a loop-the-loop
//   (with its own booster at its start), B a booster, and since v1.33 H a hill, C a bouncy cloud (three across the
//   road) and W a rainbow. A cloud and a rainbow are Cloud Kingdom's, so the tray offers them once it is open (TRAY).
// The first piece is always the start (a straight, the start line in its middle) and sits on START, heading east.
// Each piece leads into the next square; a track is done when the last piece leads back into the start the way
// the start points. checkTrack says whether a row of pieces makes a track and, if not, which piece to change.
// builtTrack turns a good row into a track the Toy race and its 3D view drive like any other (src/toy/track.js
// builds it on the same path as the game's own tracks).
import { CELL, pieceLen } from "./track.js";
import { strSeed } from "../physics-common.js";

export const PIECES = ["S", "L", "R", "J", "O", "B", "H", "C", "W"];
/* the tray's pieces, in its order: Cloud Kingdom's cloud and rainbow only once that world is open (v1.33) */
export const SKY_PIECES = ["C", "W"];
export const trayPieces = cloudOpen => PIECES.filter(p => cloudOpen || !SKY_PIECES.includes(p));
export const GRID = { w: 8, h: 6 };                  // squares across and deep (8 x 6 x CELL fits the playroom rug)
export const START = { x: 2, y: 5, dir: 0 };         // the start square, on the near row, heading east
export const MIN_PIECES = 8;                         // a closed track needs at least this many pieces
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];      // east, south, west, north: a right turn is the next one
const turn = p => p === "L" ? -1 : p === "R" ? 1 : 0;
const inGrid = (x, y) => x >= 0 && y >= 0 && x < GRID.w && y < GRID.h;

/* Walk the pieces from the start. cells: each piece's square and the way it enters; end: the square the open end
   leads to and its heading; stop: the first piece that leaves the floor or lands on a square already used. */
export function walkPieces(pieces) {
  const cells = [], seen = new Set();
  let x = START.x, y = START.y, dir = START.dir, stop = null;
  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i];
    if (!PIECES.includes(p)) { stop = { why: "piece", at: i }; break; }
    if (!inGrid(x, y)) { stop = { why: "edge", at: i }; break; }
    if (seen.has(x + "," + y)) { stop = { why: "cross", at: i }; break; }
    seen.add(x + "," + y); cells.push({ x, y, dir, piece: p, out: (dir + turn(p) + 4) % 4 });
    dir = (dir + turn(p) + 4) % 4; x += DIRS[dir][0]; y += DIRS[dir][1];
  }
  const closed = !stop && pieces.length > 0 && x === START.x && y === START.y && dir === START.dir;
  return { cells, end: { x, y, dir }, closed, stop, seen };
}

/* Is this row of pieces a track the race can use? { ok: true }, or { ok: false, why, at } where at is the piece to
   change (its index) and why is one of:
   start  the first piece is not a straight (the start line sits on it)
   piece  a piece the builder does not know
   edge   a piece runs off the floor
   cross  a piece runs onto track already there (the last piece also, when it leads into the track)
   open   the track does not come back to the start (the last piece is the open end)
   short  the track closes with fewer than MIN_PIECES pieces (the last piece)
   No piece needs room from its neighbors: each holds its whole ramp, gap and landing, or loop and its booster, inside
   its own square (v1.31, measured: a ramp after a ramp and a loop after a ramp drop no car at any speed from 20 to 140,
   and a full car flying from a ramp onto a loop's climb is the same as on the game's own Bedtime Dash). */
export function checkTrack(pieces) {
  const n = pieces.length;
  if (!n || pieces[0] !== "S") return { ok: false, why: "start", at: 0 };
  const w = walkPieces(pieces);
  if (w.stop) return { ok: false, ...w.stop };
  if (!w.closed) {
    const { x, y } = w.end;
    return { ok: false, why: !inGrid(x, y) ? "edge" : w.seen.has(x + "," + y) ? "cross" : "open", at: n - 1 };
  }
  if (n < MIN_PIECES) return { ok: false, why: "short", at: n - 1 };
  return { ok: true };
}

/* Can this row of pieces still become a track? True when it is closed with MIN_PIECES pieces or more, or when a path of
   free squares leads from its open end to the square before the start, long enough for MIN_PIECES. The builder's tray
   only offers pieces that keep this true, so a child who taps only the pieces on offer can never get stuck. A path
   never needs a U-turn (it would land on the square it came from), so any path of free squares can be laid with
   straights and quarter turns. First a search for the shortest way (exact), and only when that is too short a search
   for a longer one, which stops after `budget` steps and then says yes. */
export function closable(pieces, budget = 20000) {
  const w = walkPieces(pieces);
  if (w.stop) return false;
  if (w.closed) return pieces.length >= MIN_PIECES;
  const hx = START.x - DIRS[START.dir][0], hy = START.y - DIRS[START.dir][1], need = MIN_PIECES - pieces.length;   // the square before the start
  const { x, y } = w.end, used = new Set(w.seen), key = (a, b) => a + "," + b;
  const free = (a, b) => inGrid(a, b) && !used.has(key(a, b));
  if (!free(x, y)) return false;
  // the shortest way, counted in squares (this one too)
  const dist = new Map([[key(x, y), 1]]), queue = [[x, y]];
  while (queue.length && !dist.has(key(hx, hy))) {
    const [a, b] = queue.shift();
    for (const [dx, dy] of DIRS) { const c = a + dx, d = b + dy; if (free(c, d) && !dist.has(key(c, d))) { dist.set(key(c, d), dist.get(key(a, b)) + 1); queue.push([c, d]); } }
  }
  if (!dist.has(key(hx, hy))) return false;
  if (dist.get(key(hx, hy)) >= need) return true;
  // too short: look for a longer way around (need is at most MIN_PIECES - 1 squares, so this ends fast)
  const walk = (a, b, n) => {
    if (--budget < 0) return true;
    if (a === hx && b === hy) return n >= need;
    used.add(key(a, b));
    const ok = DIRS.some(([dx, dy]) => free(a + dx, b + dy) && walk(a + dx, b + dy, n + 1));
    used.delete(key(a, b));
    return ok;
  };
  return walk(x, y, 1);
}

/* 💾 v1.32 My tracks: the save keeps up to KEEP tracks, as their pieces, the one raced last first. A track raced again
   moves to the front, and when the shelf is full the one raced longest ago makes room (so a favorite raced often is
   never pushed off, and there is no delete button for a child to tap by mistake). */
export const KEEP = 10;
export const isPieces = p => typeof p === "string" && p.length >= 1 && p.length <= GRID.w * GRID.h && /^[SLRJOBHCW]+$/.test(p);
export const keepTrack = (list, pieces) => [pieces, ...list.filter(p => p !== pieces)].slice(0, KEEP);

/* A kept track as the builder opens it: a good one whole (closed, ready to race), and a refused one (from an older or
   damaged save) cut back to the piece checkTrack names, so the glowing square sits where that piece was. The cut goes
   back further while the tray could not close it (closable), so the child is never left with every piece grayed out.
   { pieces, cut }: cut is the refusal, or null for a good track. */
export function openPieces(pieces) {
  const c = checkTrack(pieces);
  if (c.ok) return { pieces, cut: null };
  let p = pieces.slice(0, Math.max(1, c.at));
  if (p[0] !== "S" || walkPieces(p).stop) p = "S";
  while (p.length > 1 && !closable(p)) p = p.slice(0, -1);
  return { pieces: p, cut: c };
}

/* the length of the plan (a loop's circle comes on top), and laps: three on a short track, two on a long one */
export const planLength = pieces => [...pieces].reduce((a, p) => a + pieceLen(p), 0);
export const lapsFor = pieces => planLength(pieces) < 600 ? 3 : 2;

/* A race track from a good row of pieces (a string like "SSLLSSLL"). It is a Toy track as easy as the first one,
   with no coins or rank to win (it is for play), so nothing about prizes lives here. */
export function builtTrack(pieces) {
  const code = Array.isArray(pieces) ? pieces.join("") : String(pieces);
  return { id: "built:" + code, name: "My Track", icon: "🔧", diff: 12.2, laps: lapsFor(code), seed: strSeed(code) % 9973 + 1,
    theme: "toy", world: "toy", pal: ["#ff7a1a", "#ff9b45"], built: true, pieces: code,
    // the start square, counted from the middle of the floor (the plan's 0,0 is the room's middle)
    start: { x: START.x - (GRID.w - 1) / 2, y: START.y - (GRID.h - 1) / 2, dir: START.dir } };
}
