// 🔧 v1.31 the track builder's rules (part of npm test): src/toy/build.js and the built-track path of src/toy/track.js.
// 1. a rectangle of pieces closes, and builds into a smooth closed track with no bend past MAX_BEND
// 2. every piece lands in the square it was put on (each ramp's gap, loop and booster inside its own square)
// 3. a crossing, an open end, a run off the floor, a wrong start and a short track are refused, naming the piece
// 4. the "kid" race bot finishes hand-made tracks with every piece, in the starter car and in a full one
// 6. the tray offers only pieces after which the track can still close (600 random builds never get stuck), and the
//    glowing square lies on the next square
// 5. a built track is cached by its pieces (two tracks with other pieces are two tracks), and the game's own tracks
//    never come from pieces
// 7. My tracks: the shelf keeps ten, and a refused kept track opens cut back to a start the tray can finish
// 8. 🔧 v1.33 the hill, the bouncy cloud and the rainbow: each in its own square, the tray offers the cloud and the
//    rainbow once Cloud Kingdom is open, and each is measured with the slowest car (a stock Zippy) and the fastest full
//    car (a full Storm Crown, every research): no launch from a hill, a cloud in every lane, landing before the next
//    piece's gap or loop at every speed from 20 to 140, and a rainbow that is faster than a straight
// 9. 🔧 v1.34 Share a track: a code and a link for every track the tray closes, typos refused, and the picture code
//   node scripts/test-build.mjs
import { TRACKS, CARS, UPGRADE_MAX } from "../src/data.js";
import { statsFor } from "../src/stats.js";
import { ToyRace } from "../src/toy/race.js";
import { buildToyTrack, toyPoint, MAX_BEND, CELL, DS, BUILT, CLOUD, RAINBOW, rainbowX } from "../src/toy/track.js";
import { checkTrack, walkPieces, builtTrack, closable, GRID, START, MIN_PIECES, PIECES, KEEP, keepTrack, isPieces, openPieces, trayPieces, SKY_PIECES } from "../src/toy/build.js";
import { openEnd, drawBoard, drawPiece } from "../src/build-draw.js";
import { runRace, pinRaces } from "./racebot.mjs";
import { trackCode, plainCode, checkLetter, readCode, readLink, dropLink, shareLink, SITE } from "../src/toy/share.js";
import { qrModules, drawQR, QUIET } from "../src/share-qr.js";
import QRCode from "qrcode";

let fails = 0, checks = 0;
const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } else if (process.env.VERBOSE) console.log("  ✔ " + msg); };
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
  check(MIN_PIECES === 8 && PIECES.join("") === "SLRJOBHCW", "eight pieces at least, and the nine piece types");
  // a closed track never uses a square twice and never leaves the floor, for every track a random walk closes
  let tried = 0, good = 0, badSeen = 0;
  for (let seed = 1; seed <= 3000; seed++) {
    let a = seed; const rnd = () => (a = (a * 1103515245 + 12345) % 2147483648) / 2147483648;
    let code = "S"; for (let k = 0; k < 6 + Math.floor(rnd() * 22); k++) code += "SSLRLRJOBHCW"[Math.floor(rnd() * 12)];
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
  // 🔧 v1.33 and one with every new piece, a cloud before a ramp, a rainbow before a loop, two clouds in a row
  const NEW = "SHJCBLWOCCLHCJWLRLSOSL";   // BIG with its straights swapped
  for (const code of [RECT, "SJBLSLSOSLSL", "SSLRLJLSOSLSSL", BIG, NEW]) {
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
      const e = openEnd(code, seed % 2 ? PIECES : trayPieces(false)); if (e.closed) break;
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
  check(isPieces(RECT) && isPieces("SHCWJOB") && !isPieces("") && !isPieces("SSXL") && !isPieces(5) && !isPieces("S".repeat(GRID.w * GRID.h + 1)), "isPieces takes rows of known pieces that fit the floor");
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
    let code = "S"; for (let k = 0; k < 4 + Math.floor(rnd() * 24); k++) code += "SSLRLRJOBHCW"[Math.floor(rnd() * 12)];
    const o = openPieces(code);
    if (!o.pieces.startsWith("S") || !closable(o.pieces) || (!o.cut && o.pieces !== code) || (o.cut && !code.startsWith(o.pieces))) bad++;
  }
  check(bad === 0, `2000 random kept rows open on a start the tray can finish (${bad} bad)`);
}
// 8. 🔧 v1.33 the new pieces
{
  const none = { engine: 0, turbo: 0, tires: 0, magnet: 0 }, full = { engine: UPGRADE_MAX, turbo: UPGRADE_MAX, tires: UPGRADE_MAX, magnet: UPGRADE_MAX };
  const LAB = { windUp: 5, skyEngine: 5, loopGrip: 5, boosterTune: 5, rainbowShine: 5, cloudSprings: 5, airCtl: 5, wallBumpers: 5 };
  const car = id => CARS.find(c => c.id === id);
  const SLOW = { name: "a stock Zippy", s: statsFor(car("zippy"), none, {}), c: car("zippy") };
  const FAST = { name: "a full Storm Crown", s: statsFor(car("stormCrown"), full, LAB), c: car("stormCrown") };
  const hooks = () => ({ sfx() {}, engine() {}, onFinish() {}, onPower() {} });
  // a race alone on a built track, the car at distance s, sideways x, at speed v (its own top speed when v is null)
  const at = (code, who, s, x = 0, v = null) => {
    const r = new ToyRace(null, hooks()); r.setup(builtTrack(code), "race", who.c, who.s, { diff: "normal", trial: true });
    r.state = "race"; r.count = 0; const p = r.player; p.dist = s; p.x = x; p.speed = v ?? r.topSpeed(); r.prevIdx = Math.floor(((s % r.T.L) + r.T.L) % r.T.L / DS) % r.T.N;
    return r;
  };
  // the tray: the cloud and the rainbow only once Cloud Kingdom is open
  check(trayPieces(false).join("") === "SLRJOBH" && trayPieces(true).join("") === PIECES.join("") && SKY_PIECES.every(p => !trayPieces(false).includes(p)), `the tray before Cloud Kingdom ${trayPieces(false).join("")}, after ${trayPieces(true).join("")}`);
  check(!("C" in openEnd("SSS", trayPieces(false)).can) && openEnd("SSS", trayPieces(true)).can.C === true, "the tray offers a cloud only once Cloud Kingdom is open");
  // each lies in its own square: a long rectangle with a hill, a cloud and a rainbow on its near side
  const code = "SHCWSLSLSSSSSLSL", w = walkPieces(code), T = buildToyTrack(builtTrack(code));
  check(checkTrack(code).ok, `${code} is a track`);
  const sq = p => w.cells[code.indexOf(p)], plan = p => code.indexOf(p) * CELL - CELL / 2;   // where the piece starts along the track (the start line is the middle of piece 0)
  const hy = s => toyPoint(T, s)[1], flat = hy(plan("S") + CELL * 0 + 5);
  let peak = 0, peakS = 0; for (let s = plan("H"); s <= plan("H") + CELL; s += 0.5) if (hy(s) > peak) { peak = hy(s); peakS = s; }
  check(Math.abs(peak - flat - BUILT.hill) < 0.3 && inside(toyPoint(T, peakS), sq("H")) && Math.abs(hy(plan("H") + 1) - flat) < 0.05 && Math.abs(hy(plan("H") + CELL - 1) - flat) < 0.05, `the hill is ${(peak - flat).toFixed(2)} high at the middle of its square and flat at both ends (want ${BUILT.hill})`);
  check(T.clouds.length === 3 && T.clouds.every(c => inside(toyPoint(T, c.s0, c.x), sq("C")) && inside(toyPoint(T, c.s1, c.x), sq("C"))) && T.clouds.map(c => c.x).join() === BUILT.cloudX.join(), `three clouds side by side in the cloud's square (${T.clouds.map(c => c.x).join(", ")})`);
  check(T.rainbows.length === 1 && inside(toyPoint(T, T.rainbows[0].s0), sq("W")) && inside(toyPoint(T, T.rainbows[0].s1), sq("W")), "the rainbow lies in the rainbow's square");
  const base = buildToyTrack(builtTrack("SSSSSLSLSSSSSLSL"));
  check(!base.clouds.length && !base.rainbows.length && Math.max(...base.py) - Math.min(...base.py) < 0.05, "a track of plain pieces has no cloud, rainbow or hill");
  // a hill: nothing launches from its top, at any speed from 20 to 140, and the slowest car keeps most of its speed
  for (const who of [SLOW, FAST]) {
    let flew = 0, low = Infinity, top = 0;
    for (let v = 20; v <= 140; v += 20) {
      const r = at(code, who, plan("H") - 4, 0, v), p = r.player;
      for (let t = 0; t < 4 && p.dist < plan("H") + CELL + 2; t += 1 / 120) { r.update(1 / 120); if (p.fly) flew++; }
    }
    { const r = at(code, who, plan("H") - 4), p = r.player; top = r.topSpeed(); for (let t = 0; t < 4 && p.dist < plan("H") + CELL; t += 1 / 120) { r.update(1 / 120); low = Math.min(low, p.speed); } }
    check(flew === 0 && low > 0.75 * top, `${who.name}: never leaves a hill (${flew} steps in the air) and keeps ${(100 * low / top).toFixed(0)}% of its speed over it (want over 75%)`);
  }
  // a cloud: every lane bounces, and each car lands on the track
  for (const who of [SLOW, FAST]) for (const x of [-3, -1.2, 0, 1.2, 3]) {
    const r = at(code, who, plan("C") - 3, x), p = r.player; let flew = false, landed = false, fell = false;
    for (let t = 0; t < 4 && !landed; t += 1 / 120) { r.update(1 / 120); if (p.fly) flew = true; if (flew && !p.fly) landed = true; if (p.fallT > 0) fell = true; }
    check(flew && landed && !fell && r.runStats.bounces === 1, `${who.name} in lane ${x}: a cloud piece bounces it once and it lands (${flew}, ${landed}, fell ${fell})`);
  }
  // a cloud before every piece, at every speed from 20 to 140: it lands before that piece's gap or loop, and never falls
  {
    const found = {};
    for (let seed = 1; seed <= 3000 && Object.keys(found).length < PIECES.length; seed++) {
      let a = seed; const rnd = () => (a = (a * 1103515245 + 12345) % 2147483648) / 2147483648;
      let c = "S";
      for (let k = 0; k < GRID.w * GRID.h; k++) { const e = openEnd(c); if (e.closed) break; const o = PIECES.filter(p => e.can[p]); if (!o.length) break; c += o[Math.floor(rnd() * o.length)]; }
      if (!checkTrack(c).ok) continue;
      for (let i = 1; i < c.length - 1; i++) if (!"LR".includes(c[i]) && !found[c[i + 1]]) { found[c[i + 1]] = { code: c.slice(0, i) + "C" + c.slice(i + 1), i }; break; }
    }
    check(Object.keys(found).length === PIECES.length, `a track with a cloud before each piece (${Object.keys(found).join("")})`);
    let worst = { room: Infinity }, fell = 0, runs = 0;
    for (const [P, { code: c, i }] of Object.entries(found)) {
      const TT = buildToyTrack(builtTrack(c)), cl = TT.clouds.filter(q => q.s0 >= i * CELL - CELL / 2 - 1).sort((a, b) => a.s0 - b.s0)[0];
      // the next piece's gap or loop starts here (the track's end when it has neither)
      const next = Math.min(...TT.gaps.map(g => g.s0).filter(s => s > cl.s0), ...TT.loops.map(l => l.s0).filter(s => s > cl.s0), cl.s0 + 2 * CELL);
      for (const who of [SLOW, FAST]) for (let v = 20; v <= 140; v += 20) {
        // the first landing (counted by the race, so a landing on the next cloud that bounces again in the same step counts)
        const r = at(c, who, cl.s0 - 6, 0, v), p = r.player, n0 = p.landN; let land = null; runs++;
        for (let t = 0; t < 6 && p.dist < cl.s0 + 2 * CELL; t += 1 / 120) { r.update(1 / 120); if (p.landN > n0 && land === null) land = p.dist; if (p.fallT > 0) { fell++; break; } }
        const room = next - (land ?? Infinity);
        if (room < worst.room) worst = { room, P, v, who: who.name };
      }
    }
    check(fell === 0 && worst.room > 0, `${runs} cloud flights before every piece land before its gap or loop and never fall (${fell} falls, the closest ${worst.room.toFixed(1)} units before it: ${worst.who} at ${worst.v} before ${worst.P})`);
  }
  // a rainbow: counted once, and faster than a straight for the slowest and the fastest car (both drive the middle)
  for (const who of [SLOW, FAST]) {
    const time = c => { const r = at(c, who, plan("W") - 2), p = r.player; let t = 0; for (; t < 6 && p.dist < plan("W") + CELL; t += 1 / 120) r.update(1 / 120); return { t, n: r.runStats.rainbows }; };
    const on = time(code), off = time(code.replace("W", "S"));
    const band = T.rainbows[0]; let away = 0; for (let s = band.s0; s <= band.s1; s += 0.5) away = Math.max(away, Math.abs(rainbowX(band, s)));
    check(on.n === 1 && on.t < off.t && away < RAINBOW.half, `${who.name}: a rainbow square takes ${on.t.toFixed(2)} s against ${off.t.toFixed(2)} s on a straight, counted ${on.n}, and the band stays under the middle of the road (${away.toFixed(2)} from it)`);
  }
}
// 9. 🔧 v1.34 Share a track: a code a grown-up can type and a link a phone opens from a picture code. Every track the
//    tray can close reads back from its code and its link; one wrong letter, two swapped, a missing check letter and a
//    letter that is no piece are all refused (never another track); spaces, dashes, small letters and a zero for O are
//    fine; and the picture code holds the link.
{
  const tracks = [];
  for (let seed = 1; seed <= 400; seed++) {
    let a = seed * 7919; const rnd = () => (a = (a * 1103515245 + 12345) % 2147483648) / 2147483648;
    let code = "S";
    for (let k = 0; k < GRID.w * GRID.h; k++) { const e = openEnd(code, PIECES); if (e.closed) break; const offer = PIECES.filter(p => e.can[p]); if (!offer.length) break; code += offer[Math.floor(rnd() * offer.length)]; }
    if (checkTrack(code).ok) tracks.push(code);
  }
  let round = 0, slip = 0, slipTried = 0, longest = 0;
  const wrongWay = [];
  for (const p of tracks) {
    const c = trackCode(p), plain = plainCode(p);
    longest = Math.max(longest, plain.length);
    const back = readCode(c), link = readLink("#t=" + plain), linkFull = readLink(new URL(shareLink(p)).hash);
    if (back.ok && back.pieces === p && link === p && linkFull === p && readCode(c.toLowerCase().replace(/-/g, " ")).pieces === p) round++;
    // every one-letter typo and every swap of two neighbors (that changes the code) is refused, never read as a track
    for (let i = 0; i < plain.length; i++) {
      for (const q of PIECES) {
        if (q === plain[i]) continue;
        slipTried++; const typo = plain.slice(0, i) + q + plain.slice(i + 1);
        if (readCode(typo).ok) { slip++; if (wrongWay.length < 3) wrongWay.push(typo); }
      }
      if (i + 1 < plain.length && plain[i] !== plain[i + 1]) {
        slipTried++; const swap = plain.slice(0, i) + plain[i + 1] + plain[i] + plain.slice(i + 2);
        if (readCode(swap).ok) { slip++; if (wrongWay.length < 3) wrongWay.push(swap); }
      }
    }
  }
  check(tracks.length >= 300 && round === tracks.length, `${tracks.length} tracks the tray closed read back from their code, a small-letter code with spaces, and their link (${round} did)`);
  check(slipTried > 10000 && slip === 0, `${slipTried} codes with one wrong letter or two swapped are all refused (${slip} read as a track: ${wrongWay.join(", ")})`);
  check(longest <= GRID.w * GRID.h + 1, `the longest code is ${longest} letters (the floor holds ${GRID.w * GRID.h} pieces, plus the check letter)`);
  check(trackCode(RECT) === "SSSL-SLSS-SLSL-" + checkLetter(RECT) && plainCode(RECT) === RECT + checkLetter(RECT), `the rectangle's code is ${trackCode(RECT)}: its pieces and a check letter, in fours`);
  check(shareLink(RECT) === SITE + "#t=" + plainCode(RECT) && SITE.startsWith("https://") && SITE.endsWith("/"), `the link is the public address with the code (${shareLink(RECT)})`);
  const zero = plainCode("SOSLSLSSSLSL").replace(/O/g, "0");
  check(readCode(zero).ok && readCode(zero).pieces === "SOSLSLSSSLSL", `a zero reads as the loop's O (${zero})`);
  check(readCode("").why === "empty" && readCode("S").why === "empty" && readCode("SSXL").why === "letter" && readCode(RECT).why === "check" && readCode("SSSL" + checkLetter("SSSL")).why === "track", "nothing typed, a letter that is no piece, a code with no check letter and pieces that make no track each say why");
  check(readLink("") === null && readLink("#steps") === null && readLink("#t=" + RECT) === null && readLink("#steps&t=" + plainCode(RECT)) === RECT && readLink("#t=" + encodeURIComponent(trackCode(RECT).replace(/-/g, " "))) === RECT, "a link with no code, a bad code, or the code beside other words reads right");
  check(dropLink("#t=" + plainCode(RECT)) === "" && dropLink("#steps&t=SS") === "steps" && dropLink("#steps") === "steps", "the code comes out of the address once read, and other words stay");
  // the picture code: a QR code of the link
  const q = qrModules(shareLink(RECT)), all = qrModules(shareLink("S".repeat(GRID.w * GRID.h)));
  check(q.size >= 21 && q.size <= 45 && q.get(0, 0) && q.get(0, q.size - 1) && q.get(q.size - 1, 0) && !q.get(q.size - 1, q.size - 1), `the picture code is a QR code with its three corner squares (${q.size} squares across)`);
  check(q.text === shareLink(RECT) && all.size <= 49, `it holds the link, and the longest link fits in ${all.size} squares across`);
  // the picture the card draws is the library's own code, square for square, the right way round (not mirrored or
  // turned), with a white border of QUIET squares (4, as QR codes need, so a phone finds it on the dark card)
  const want = (await QRCode.toString(shareLink(RECT), { type: "utf8", margin: 0, errorCorrectionLevel: "M" })).split("\n").filter(l => l.length);
  const grid = []; for (const l of want) { const top = [], bot = []; for (const ch of l) { top.push(ch === "█" || ch === "▀"); bot.push(ch === "█" || ch === "▄"); } grid.push(top, bot); }
  const rects = []; let fill = null;
  const mock = { set fillStyle(v) { fill = v; }, get fillStyle() { return fill; }, fillRect: (x, y, w, h) => rects.push({ fill, x, y, w, h }) };
  const PX = 410; drawQR(mock, 0, 0, PX, q);
  const n = q.size + 2 * (QUIET || 0), sq = PX / n, dark = new Set();
  let edge = 0;
  for (const r of rects.slice(1)) { const c = Math.round(r.x / sq) - QUIET, w = Math.round(r.y / sq) - QUIET; dark.add(w + "," + c); if (c < 0 || w < 0 || c >= q.size || w >= q.size) edge++; }
  let wrong = 0; for (let r = 0; r < q.size; r++) for (let c = 0; c < q.size; c++) if (!!grid[r]?.[c] !== dark.has(r + "," + c)) wrong++;
  check(QUIET >= 4 && rects[0].fill === "#fff" && rects[0].w === PX && rects[0].h === PX && edge === 0 && wrong === 0 && grid.length >= q.size,
    `the drawn picture code matches the library's own drawing square for square (${wrong} wrong of ${q.size * q.size}), inside a white border of ${QUIET} squares (${edge} dark squares in it)`);
}
console.log(fails ? `test-build: ${fails} of ${checks} checks FAILED`: `test-build: all ${checks} checks pass`);
process.exit(fails ? 1 : 0);
