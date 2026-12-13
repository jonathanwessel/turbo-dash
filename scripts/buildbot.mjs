// 🔧 M5 target (v1.36.1): a bot builds 50 random tracks. Every one the builder accepts can be finished by the "kid"
// driver, and every one it refuses names a piece.
// Two ways a row of pieces reaches the race, and the bot tries both:
//   tray  50 tracks built by tapping only what the builder's tray offers (src/build-draw.js openEnd), half of them with
//         Cloud Kingdom's cloud and rainbow in the tray. Every one must close and be accepted (checkTrack).
//   code  50 rows a grown-up could type as a share code (src/toy/share.js reads any row checkTrack accepts): random
//         letters, and tray tracks with one piece swapped, the last pieces cut, or a piece added. Accepted or refused.
// Every accepted track is raced by the kid bot (steers late, fires Turbo at random) in the slowest car a builder can
// have (a stock Zippy) and the fastest (a full Storm Crown with every research), with every random source pinned, and
// must finish, at an average speed of at least PACE_SHARE of its own on Bedroom Loop (the first Toy track, as easy as a
// built one), so a track that only finishes because the bot crawls fails too, and with at most FALLS falls into a gap
// or off a loop a lap (a fall puts the car down past the gap, so it costs little time and the speed line misses it; the
// kid bot falls 0 times a lap on every one of the game's 12 3D tracks, scripts/probes/build-falls.mjs). Every refused row
// must name a piece (`at`) with a known reason,
// the pieces before it must still walk the floor (so it names the first piece that breaks), and the builder must open
// it cut back to a start the tray can finish (openPieces).
//   node scripts/buildbot.mjs            -> the verdict; exit 1 when any track or refusal fails
//   VERBOSE=1 node scripts/buildbot.mjs  -> every track with its times
//   BUILDBOT_SEED=3 node scripts/buildbot.mjs -> another 50 and 50 (the check runs seed 0)
import { CARS, UPGRADE_MAX } from "../src/data.js";
import { checkTrack, walkPieces, builtTrack, closable, openPieces, trayPieces, GRID, PIECES } from "../src/toy/build.js";
import { readCode, plainCode } from "../src/toy/share.js";
import { buildToyTrack } from "../src/toy/track.js";
import { TRACKS } from "../src/data.js";
import { openEnd } from "../src/build-draw.js";
import { rng } from "../src/physics-common.js";
import { runRace, pinRaces, toyRace } from "./racebot.mjs";

const N = 50, PACE_SHARE = 0.6, FALLS = 0.5;   // tracks each way; the slowest average speed allowed, as a share of Bedroom Loop's (the race gives up at 400 s)
const WHYS = ["start", "piece", "edge", "cross", "open", "short"];
const car = id => CARS.find(c => c.id === id);
const none = { engine: 0, turbo: 0, tires: 0, magnet: 0 };
const full = { engine: UPGRADE_MAX, turbo: UPGRADE_MAX, tires: UPGRADE_MAX, magnet: UPGRADE_MAX };
const LAB = { windUp: 5, skyEngine: 5, loopGrip: 5, boosterTune: 5, rainbowShine: 5, cloudSprings: 5, airCtl: 5, wallBumpers: 5 };
const DRIVERS = [
  { name: "a stock Zippy", car: car("zippy"), ups: none, lab: {} },
  { name: "a full Storm Crown", car: car("stormCrown"), ups: full, lab: LAB },
];
// falls into a gap or off a loop, counted on the race itself (a fall puts the car down past the gap, so it costs time)
let falls = 0; { const fall = toyRace.fall; toyRace.fall = function (...a) { falls++; return fall.apply(this, a); }; }
const real = Math.random, BASE = 1000 * +(process.env.BUILDBOT_SEED || 0);

/* one track built by tapping the tray: each tap picks one of the pieces on offer, leaning on plain pieces or on
   features by the seed, so some tracks are long and twisty and some are full of ramps and loops */
function trayBuild(seed, cloudOpen) {
  const r = rng((seed + BASE) * 7919 + 17), tray = trayPieces(cloudOpen), lean = r();
  let code = "S";
  for (let k = 0; k < GRID.w * GRID.h; k++) {
    const e = openEnd(code, tray); if (e.closed) break;
    const offer = tray.filter(p => e.can[p]); if (!offer.length) return { code, stuck: true };
    const plain = offer.filter(p => "SLR".includes(p)), feat = offer.filter(p => !"SLR".includes(p));
    const pool = feat.length && r() < lean ? feat : plain.length ? plain : offer;
    code += pool[Math.floor(r() * pool.length)];
  }
  return { code, stuck: false };
}

/* one row a grown-up could type: random letters, or a tray track with one change */
function typedRow(seed, trayTracks) {
  const r = rng((seed + BASE) * 104729 + 3), kind = seed % 4, pick = a => a[Math.floor(r() * a.length)];
  if (kind === 0 || !trayTracks.length) {   // random letters, now and then one that is no piece
    let s = r() < 0.9 ? "S" : pick(PIECES);
    const n = 3 + Math.floor(r() * 30);
    for (let k = 0; k < n; k++) s += r() < 0.03 ? "X" : pick(PIECES);
    return { kind: "random", code: s };
  }
  const t = pick(trayTracks), i = 1 + Math.floor(r() * (t.length - 1));
  if (kind === 1) return { kind: "swapped", code: t.slice(0, i) + pick(PIECES) + t.slice(i + 1) };
  if (kind === 2) return { kind: "cut", code: t.slice(0, i) };
  return { kind: "added", code: t.slice(0, i) + pick(PIECES) + t.slice(i) };
}

/* the kid bot races a track in each car, every random source pinned: its time and its average speed (units a second) */
const seedOf = code => [...code].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7);
function race(tr, key) {
  const out = [], len = buildToyTrack(tr).L * tr.laps;
  for (const d of DRIVERS) {
    pinRaces(0); Math.random = rng(seedOf(key)); falls = 0;
    const res = runRace(tr, d.car, d.ups, "normal", "kid", d.lab);
    Math.random = real;
    out.push({ who: d.name, time: res.time, place: res.place, speed: len / res.time, laps: tr.laps, done: res.time < 400, falls });
  }
  return out;
}
// Bedroom Loop's average speed for each car, the yardstick
const bedroom = TRACKS.find(t => t.id === "bedroom"), yard = race(bedroom, "bedroom").map(r => r.speed);

const fails = [];
let worst = { share: Infinity }, raced = 0, races = 0, mostFalls = 0, allFalls = 0;
const counts = { tray: 0, trayStuck: 0, trayRefused: 0, typed: 0, accepted: 0, refused: 0, byWhy: {} };
const pieceCount = {};
function raceAll(code, from) {
  raced++;
  for (const p of code) pieceCount[p] = (pieceCount[p] || 0) + 1;
  race(builtTrack(code), code).forEach((r, i) => {
    races++; const share = r.speed / yard[i];
    if (process.env.VERBOSE) console.log(`  ${from.padEnd(7)} ${code.padEnd(40)} ${r.who.padEnd(19)} ${r.time.toFixed(1).padStart(6)} s, ${r.laps} laps, place ${r.place}, ${(100 * share).toFixed(0)}% of Bedroom Loop's speed, ${r.falls} falls`);
    mostFalls = Math.max(mostFalls, r.falls / r.laps); allFalls += r.falls;
    if (share < worst.share) worst = { ...r, code, share };
    if (r.falls / r.laps > FALLS) fails.push(`the kid bot in ${r.who} falls ${r.falls} times in ${r.laps} laps on ${code} (${from})`);
    if (!r.done || share < PACE_SHARE) fails.push(`the kid bot in ${r.who} ${r.done ? `drives ${code} at ${(100 * share).toFixed(0)}% of its speed on Bedroom Loop` : `never finishes ${code}`} (${from})`);
  });
}

// 1. the tray: 50 tracks, every one closes and is accepted, and is raced
const trayTracks = [];
for (let seed = 1; trayTracks.length < N && seed <= 400; seed++) {
  const { code, stuck } = trayBuild(seed, seed % 2 === 0);
  counts.tray++;
  if (stuck) { counts.trayStuck++; fails.push(`tray build ${seed} got stuck at ${code} (every piece grayed out)`); continue; }
  const ck = checkTrack(code);
  if (!ck.ok) { counts.trayRefused++; fails.push(`tray build ${seed} closed as ${code} but the rules refuse it (${ck.why} at ${ck.at})`); continue; }
  if (trayTracks.includes(code)) continue;   // the same track twice counts once
  trayTracks.push(code);
  raceAll(code, "tray");
}
if (trayTracks.length < N) fails.push(`only ${trayTracks.length} different tray tracks in ${counts.tray} builds (want ${N})`);

// 2. typed codes: 50 rows, each accepted (and raced) or refused naming the first piece that breaks
const goodTyped = [];
for (let seed = 1; seed <= N; seed++) {
  const { kind, code } = typedRow(seed, trayTracks);
  counts.typed++;
  const ck = checkTrack(code), viaCode = readCode(plainCode(code));
  if (viaCode.ok !== ck.ok) fails.push(`the code for ${code} reads ${viaCode.ok ? "as a track" : "as no track"}, but the rules say ${ck.ok ? "yes" : "no"}`);
  if (ck.ok) { counts.accepted++; goodTyped.push(code); raceAll(code, kind); continue; }
  counts.refused++; counts.byWhy[ck.why] = (counts.byWhy[ck.why] || 0) + 1;
  const named = Number.isInteger(ck.at) && ck.at >= 0 && ck.at < Math.max(1, code.length) && WHYS.includes(ck.why);
  // the first piece that breaks: the pieces before it walk the floor (the start piece itself when the start is wrong)
  const first = named && (ck.why === "start" ? ck.at === 0 : !walkPieces(code.slice(0, ck.at)).stop && (ck.why !== "piece" || !PIECES.includes(code[ck.at])));
  // the builder opens it cut back at that piece or before (a row with no start straight opens on a lone start)
  const o = openPieces(code), opens = o.cut && (code.startsWith(o.pieces) || o.pieces === "S") && o.pieces.length <= Math.max(1, ck.at) && closable(o.pieces);
  if (!named) fails.push(`${code} (${kind}) is refused without naming a piece: ${JSON.stringify(ck)}`);
  else if (!first) fails.push(`${code} (${kind}) is refused at piece ${ck.at} (${ck.why}), but an earlier piece already breaks`);
  else if (!opens) fails.push(`${code} (${kind}) refused at ${ck.at} opens in the builder as ${o.pieces}, not cut back to a start the tray can finish`);
}

const used = PIECES.filter(p => pieceCount[p]).join("");
if (used !== PIECES.join("")) fails.push(`the raced tracks use only the pieces ${used} (want every piece, ${PIECES.join("")})`);
const why = Object.entries(counts.byWhy).map(([k, v]) => `${v} ${k}`).join(", ");
console.log(`buildbot: ${trayTracks.length} tray tracks (${counts.tray} builds, ${counts.trayStuck} stuck, ${counts.trayRefused} refused) and ${counts.typed} typed rows (${counts.accepted} accepted, ${counts.refused} refused: ${why}).`);
console.log(`  ${raced} accepted tracks raced ${races} times by the kid bot in ${DRIVERS.map(d => d.name).join(" and ")}, every piece used (${used}).`);
console.log(`  Falls: ${allFalls} in all, the most ${mostFalls.toFixed(1)} a lap against ${FALLS} allowed.`);
console.log(`  Bedroom Loop's average speed: ${yard.map((v, i) => `${v.toFixed(1)} in ${DRIVERS[i].name}`).join(", ")} units a second.`);
console.log(`  The slowest: ${(100 * worst.share).toFixed(0)}% of Bedroom Loop's speed against ${100 * PACE_SHARE}% allowed (${worst.who} on ${worst.code}, ${worst.time.toFixed(1)} s for ${worst.laps} laps, place ${worst.place}).`);
if (fails.length) { console.log(`✖ buildbot: ${fails.length} failed`); for (const f of fails.slice(0, 20)) console.log("  ✖ " + f); process.exit(1); }
console.log(`✔ buildbot: every accepted track is finished by the kid bot in both cars with few falls, every refused row names the first piece that breaks.`);
