// 🔧 v1.31 the track builder's rules (part of npm test): src/toy/build.js and the built-track path of src/toy/track.js.
// 1. a rectangle of pieces closes, and builds into a smooth closed track with no bend past MAX_BEND
// 2. every piece lands in the square it was put on (each ramp's gap, loop and booster inside its own square)
// 3. a crossing, an open end, a run off the floor, a wrong start and a short track are refused, naming the piece
// 4. the "kid" race bot finishes hand-made tracks with every piece, in the starter car and in a full one
// 6. the tray offers only pieces after which the track can still close (600 random builds never get stuck), and the
//    glowing square lies on the next square
// 5. a built track is cached by its pieces (two tracks with other pieces are two tracks), and the game's own tracks
//    never come from pieces
//   node scripts/test-build.mjs
import { TRACKS, CARS } from "../src/data.js";
import { buildToyTrack, toyPoint, MAX_BEND, CELL, DS } from "../src/toy/track.js";
import { checkTrack, walkPieces, builtTrack, closable, GRID, START, MIN_PIECES, PIECES, KEEP, keepTrack, isPieces, openPieces } from "../src/toy/build.js";
import { openEnd, drawBoard, drawPiece } from "../src/build-draw.js";
import { runRace, pinRaces } from "./racebot.mjs";

let fails = 0, checks = 0;
const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } };
// the middle of a square of the floor, in the room's units (the floor's middle is 0, 0)
const mid = c => [(c.x - (GRID.w - 1) / 2) * CELL, (c.y - (GRID.h - 1) / 2) * CELL];
const inside = (p, c, pad = 0) => { const [x, z] = mid(c); return Math.abs(p[0] - x) <= CELL / 2 + pad && Math.abs(p[2] - z) <= CELL / 2 + pad; };

// a rectangle, five squares by three, around the start: S S S L / S L / S S S L / S L
const RECT = "SSSLSLSSSLSL";
// 1. it closes and builds into a smooth loop
{
  check(checkTrack(RECT).ok, `the rectangle ${RECT} is a track (${JSON.stringify(checkTrack(RECT))})`);
  const w = walkPieces(RECT);
  check(w.closed && w.cells.length === RECT.length && w.cells[0].x === START.x && w.cells[0].y === START.y, "the rectangle closes back on the start square");
  const T = buildToyTrack(builtTrack(RECT));
  let jump = 0, bend = 0;
  for (let i = 0; i < T.N; i++) { const j = (i + 1) % T.N; jump = Math.max(jump, Math.hypot(T.px[j] - T.px[i], T.pz[j] - T.pz[i])); bend = Math.max(bend, Math.abs(T.k[i])); }
  check(jump < DS * 1.05, `the built track has no gap or step anywhere, the end meeting the start too (largest step ${jump.toFixed(3)}, samples are ${DS} apart)`);
  check(bend < MAX_BEND, `no bend past the limit (${bend.toFixed(4)} against ${MAX_BEND})`);
  const s0 = toyPoint(T, 0);
  check(Math.hypot(s0[0] - mid(START)[0], s0[2] - mid(START)[1]) < 0.5, `the start line is in the middle of the start square (${s0[0].toFixed(1)}, ${s0[2].toFixed(1)})`);
  check(T.gaps.length === 0 && T.loops.length === 0 && T.boosts.length === 0, "a track of plain pieces has no ramp, loop or booster");
  check(T.coins.length > 0 && T.boxes.length > 0, `a built track has coins and power-up boxes (${T.coins.length} coins, ${T.boxes.length} boxes)`);
}
// 2. each piece lands where it was put: a ramp, a loop and a booster on the rectangle's long sides
{
  const code = "SJBLSLSOSLSL", w = walkPieces(code), T = buildToyTrack(builtTrack(code));
  check(checkTrack(code).ok, `${code} is a track (${JSON.stringify(checkTrack(code))})`);
  const sq = p => w.cells[code.indexOf(p)];
  check(T.gaps.length === 1 && T.loops.length === 1 && T.boosts.length === 2, `one gap, one loop and two boosters (its own and the loop's): ${T.gaps.length}, ${T.loops.length}, ${T.boosts.length}`);
  const g = T.gaps[0];
  check(inside(toyPoint(T, g.s0 - 12), sq("J")) && inside(toyPoint(T, g.s1 + 14), sq("J")), "the ramp, its gap and its landing all lie in the ramp's square");
  const lp = T.loops[0];
  check(inside(toyPoint(T, lp.s0), sq("O")) && inside(toyPoint(T, (lp.s0 + lp.s1) / 2), sq("O")) && inside(toyPoint(T, lp.s1), sq("O")), "the loop stands in the loop's square");
  const own = T.boosts.find(b => inside(toyPoint(T, b.s0), sq("B")) && inside(toyPoint(T, b.s1), sq("B")));
  const pre = T.boosts.find(b => inside(toyPoint(T, b.s0), sq("O")) && b.s1 <= lp.s0);
  check(!!own, "the booster lies in the booster's square");
  check(!!pre, "the loop's own booster lies in its square, before the circle");
  // and on a track with a zigzag (a right turn between lefts), every piece lands in its square too
  for (const c of ["SSLSLSSSLSLS", "SSLRLJLSOSLSSL"]) {
    const ck = checkTrack(c);
    if (!ck.ok) { check(false, `${c} should be a track (${JSON.stringify(ck)})`); continue; }
    const W = walkPieces(c), TT = buildToyTrack(builtTrack(c));
    // the middle of every piece's stretch lies in its square
    let s = -CELL / 2, ok = true;
    for (const cell of W.cells) { const len = cell.piece === "L" || cell.piece === "R" ? Math.PI * CELL / 4 : CELL; const sPlan = s + len / 2; s += len;
      if (cell.piece === "O") continue;   // the loop's circle sits on top of the plan; checked above
      const extra = TT.loops.filter(l => l.s0 < sPlan + 1e-6).reduce((a, l) => a + l.s1 - l.s0, 0);
      if (!inside(toyPoint(TT, ((sPlan + extra) % TT.L + TT.L) % TT.L), cell, 0.5)) ok = false; }
    check(ok, `every piece of ${c} lies in its own square`);
  }
}
// 3. refusals, each naming the piece to change
{
  const want = [
    ["SLLLS", "cross", 4, "the fifth piece lands on the start square"],
    ["SLLL", "cross", 3, "the last piece leads into the track from the side"],
    ["SSSL", "open", 3, "an open end is the last piece"],
    ["SR", "edge", 1, "a right turn on the near row leads off the floor"],
    ["SRS", "edge", 2, "the piece off the floor"],
    ["LSSL", "start", 0, "the first piece must be the start straight"],
    ["", "start", 0, "no pieces"],
    ["SLLSLL", "short", 5, "a closed track of six pieces is too short"],
    ["SSXL", "piece", 2, "a piece the builder doesn't know"],
  ];
  for (const [code, why, at, what] of want) {
    const r = checkTrack(code);
    check(!r.ok && r.why === why && r.at === at, `${what}: "${code}" should be refused as ${why} at piece ${at} (got ${JSON.stringify(r)})`);
  }
  check(MIN_PIECES === 8 && PIECES.join("") === "SLRJOB", "eight pieces at least, and the six piece types");
  // a closed track never uses a square twice and never leaves the floor, for every track a random walk closes
  let tried = 0, good = 0, badSeen = 0;
  for (let seed = 1; seed <= 3000; seed++) {
    let a = seed; const rnd = () => (a = (a * 1103515245 + 12345) % 2147483648) / 2147483648;
    let code = "S"; for (let k = 0; k < 6 + Math.floor(rnd() * 22); k++) code += "SSLRLRJOB"[Math.floor(rnd() * 9)];
    tried++; const r = checkTrack(code), W = walkPieces(code);
    if (r.ok) { good++; const sq = new Set(W.cells.map(c => c.x + "," + c.y)); if (sq.size !== code.length || W.cells.some(c => c.x < 0 || c.y < 0 || c.x >= GRID.w || c.y >= GRID.h)) badSeen++; }
    else if (!(r.at >= 0 && r.at < Math.max(1, code.length))) badSeen++;
  }
  check(badSeen === 0, `${tried} random rows of pieces: every accepted one uses each square once on the floor, every refused one names a piece (${badSeen} bad, ${good} accepted)`);
}
// 4. the kid race bot finishes hand-made tracks, in the starter car with nothing and in a full Toy Racer
{
  const NONE = { engine: 0, turbo: 0, tires: 0, magnet: 0 }, FULL = { engine: 20, turbo: 20, tires: 20, magnet: 0 };
  const zippy = CARS.find(c => c.id === "zippy"), toy = CARS.find(c => c.id === "toyRacer");
  // a big one with every piece: up the left, along the back, a ramp, two loops, boosters, turns both ways
  const BIG = "SSJSBLSOSSLSSJSLRLSOSL";
  for (const code of [RECT, "SJBLSLSOSLSL", "SSLRLJLSOSLSSL", BIG]) {
    const ck = checkTrack(code); check(ck.ok, `${code} is a track (${JSON.stringify(ck)})`); if (!ck.ok) continue;
    const tr = builtTrack(code);
    for (const [car, ups] of [[zippy, NONE], [toy, FULL]]) {
      pinRaces(0);
      const r = runRace(tr, car, ups, "normal", "kid");
      check(r.time < 400 && r.place >= 1 && r.place <= 6, `the kid bot finishes ${code} in ${car.name} (${r.time.toFixed(1)} s, place ${r.place}, ${tr.laps} laps)`);
    }
  }
}
// 5. the cache: built tracks by their pieces, and the game's tracks are never built from pieces
{
  const a = buildToyTrack(builtTrack(RECT)), b = buildToyTrack(builtTrack("SJBLSLSOSLSL"));
  check(a !== b && a === buildToyTrack(builtTrack(RECT)), "two built tracks with other pieces are two tracks, the same pieces the same track");
  check(TRACKS.every(t => !t.pieces), "no game track has pieces");
}
// 6. the tray: it offers only pieces after which the track can still close, so tapping what is on offer never gets stuck,
//    and every track it closes is one the rules accept. The glowing square sits on the square the next piece goes on.
{
  let closed = 0, stuck = 0, refused = 0, steps = 0, longest = 0;
  for (let seed = 1; seed <= 600; seed++) {
    let a = seed; const rnd = () => (a = (a * 1103515245 + 12345) % 2147483648) / 2147483648;
    let code = "S";
    for (let k = 0; k < GRID.w * GRID.h; k++) {
      const e = openEnd(code); if (e.closed) break;
      const offer = PIECES.filter(p => e.can[p]); if (!offer.length) break;
      code += offer[Math.floor(rnd() * offer.length)]; steps++;
    }
    const t0 = Date.now(), e = openEnd(code); longest = Math.max(longest, Date.now() - t0);
    if (e.closed) { closed++; if (!checkTrack(code).ok) refused++; } else stuck++;
  }
  check(stuck === 0 && closed === 600 && refused === 0, `600 random builds that tap only what the tray offers: all close and all are accepted (${closed} closed, ${stuck} stuck, ${refused} refused)`);
  check(closable("S") && !closable("SLLSL") && closable("SSSLSLSSSLSL") && !closable("SLLSLL"), "a lone start can close, a track boxed in by the start cannot, a closed track of 12 can, one of 6 cannot");
  const e = openEnd("SSSLSL");
  check(e.next && e.next.x === 4 && e.next.y === 3 && e.next.dir === 2, `the next square after SSSLSL is the one west of the turn, heading west (${JSON.stringify(e.next)})`);
  const calls = [], cx = new Proxy({}, { get: (t, k) => k in t ? t[k] : (...a) => calls.push(k), set: (t, k, v) => (t[k] = v, true) });
  const b = drawBoard(cx, 800, 600, "SSSLSL").box;
  check(b && b.x === 400 && b.y === 300 && b.q === 100, `on an 800 x 600 board the glowing square is drawn on square 4, 3 (${JSON.stringify(b)})`);
  check(!drawBoard(cx, 800, 600, "SSSLSLSSSLSL").box, "a closed track has no glowing square");
  // a turn's road is a quarter of a circle drawn the short way (v1.31's first picture drew three quarters of one)
  for (const p of ["L", "R"]) {
    const arcs = [], mock = new Proxy({}, { get: (o, k) => k in o ? o[k] : (...v) => { if (k === "arc") arcs.push(v); }, set: (o, k, v) => (o[k] = v, true) });
    drawPiece(mock, p, 0, 0, 100, 0);
    const road = arcs.filter(v => v[2] === 0.5 && Math.abs(v[0]) === 0.5), span = v => { let d = v[4] - v[3]; if (v[5]) d = -d; return ((d % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); };
    check(road.length >= 3 && road.slice(0, 3).every(v => Math.abs(span(v) - Math.PI / 2) < 1e-9), `the ${p} turn's road spans a quarter circle (${road.slice(0, 3).map(v => (span(v) / Math.PI).toFixed(2) + "π").join(", ")})`);
  }
}
// 7. 💾 v1.32 My tracks: the shelf keeps KEEP tracks, the one raced last first; a good kept track opens whole, a refused
//    one opens cut back to the piece its refusal names, never left where the tray offers nothing
{
  let list = [];
  for (let i = 0; i < 12; i++) list = keepTrack(list, "S".repeat(i + 1));
  check(list.length === KEEP && KEEP === 10 && list[0] === "S".repeat(12) && list[9] === "SSS", `twelve tracks raced: the last ten stay, newest first (${list.length}, first ${list[0].length}, last ${list.at(-1).length})`);
  const again = keepTrack(list, "SSS");
  check(again.length === KEEP && again[0] === "SSS" && again.filter(p => p === "SSS").length === 1 && again.includes("SSSS"), "a track raced again moves to the front once, and the rest stay");
  check(isPieces(RECT) && !isPieces("") && !isPieces("SSXL") && !isPieces(5) && !isPieces("S".repeat(GRID.w * GRID.h + 1)), "isPieces takes rows of known pieces that fit the floor");
  const good = openPieces(RECT);
  check(good.pieces === RECT && good.cut === null, "a good kept track opens whole");
  const cases = [["SSSL", 3], ["SLLLS", 3], ["SRS", 1], ["SLLSLL", 4], ["LSSL", 1], ["SSXLSL", 2]];   // SLLL and SR and SLLSL cannot close, so they go back one more
  for (const [code, len] of cases) {
    const o = openPieces(code), r = checkTrack(code);
    check(o.cut && o.cut.why === r.why && o.pieces.length <= Math.max(1, r.at) && o.pieces.length === len && closable(o.pieces), `refused ${code} (${r.why} at ${r.at}) opens as ${o.pieces}, cut at the piece it names and still closable (want ${len} pieces)`);
  }
  // every refused random row opens on something the tray can finish
  let bad = 0;
  for (let seed = 1; seed <= 2000; seed++) {
    let a = seed; const rnd = () => (a = (a * 1103515245 + 12345) % 2147483648) / 2147483648;
    let code = "S"; for (let k = 0; k < 4 + Math.floor(rnd() * 24); k++) code += "SSLRLRJOB"[Math.floor(rnd() * 9)];
    const o = openPieces(code);
    if (!o.pieces.startsWith("S") || !closable(o.pieces) || (!o.cut && o.pieces !== code) || (o.cut && !code.startsWith(o.pieces))) bad++;
  }
  check(bad === 0, `2000 random kept rows open on a start the tray can finish (${bad} bad)`);
}
console.log(fails ? `test-build: ${fails} of ${checks} checks FAILED`: `test-build: all ${checks} checks pass`);
process.exit(fails ? 1 : 0);
