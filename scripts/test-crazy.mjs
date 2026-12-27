// 🤪 Checks for the crazy races (v1.61, src/crazy.js), part of npm test:
// 1. when one comes, that no two are the same until every twist was on that road, and that hats and crazy races take turns
// 2. what each twist does to a race, and that the plain road and the plain race stay as they are
// 3. they are close races: the newcomer bot wins more than it loses, and not all of them
import { CRAZY, DOUBLES, TWISTS, crazyDone, crazyFor, crazyNo, drawTwist, twistOf } from "../src/crazy.js";
import { DARE, HATS, dareFor } from "../src/hats.js";
import { BONUS_TRACKS, CARS, RIVALS, TRACKS } from "../src/data.js";
import { buildTrack, trackLen } from "../src/engine.js";
import { newCount, surpriseAfter, surpriseBefore, takeSurprise } from "../src/surprise.js";
import { pinRaces, race as classic, runRace } from "./racebot.mjs";
import { rng } from "../src/physics-common.js";
let failed = 0, n = 0; const check = (ok, msg) => { n++; if (!ok) { failed++; console.log("  ✖ " + msg); } };
const T = id => TRACKS.find(t => t.id === id), farm = T("farm"), EARTH = TRACKS.filter(t => t.world === "earth"), won = Object.fromEntries(TRACKS.flatMap(t => ["easy", "normal", "hard"].map(d => [t.id + ":" + d, 1])));
const save = (o = {}) => ({ rank: CRAZY.rank, races: 200, owned: ["zippy"], car: "zippy", pets: [], paints: ["stock"], stickers: ["none"], horns: ["classic"], hats: HATS.map(h => h.id), dareLost: 0, crazy: { n: 0, met: [] }, book: { got: [], fresh: [] }, best: {}, bestD: won, bosses: {}, opened: {}, research: {}, gifts: { n: 0, quiet: CRAZY.quiet }, ...o });

// 1. when, and which
check(new Set(TWISTS.map(q => q.id)).size === TWISTS.length && TWISTS.every(q => q.name.length <= 16 && q.say.length <= 34 && !/[:;0-9]/.test(q.name + q.say + q.word)), "a twist is there twice, or its words are long or have a colon or a number");
check(twistOf(crazyFor(farm, save(), "normal")), "no crazy race when one is due");
check(!crazyFor(farm, save({ rank: CRAZY.rank - 1 }), "normal") && !crazyFor(farm, save({ gifts: { n: 0, quiet: CRAZY.quiet - 1 } }), "normal"), "a crazy race before its rank, or right after something new");
check(!crazyFor(farm, save({ bestD: { "farm:normal": 2, "farm:easy": 1 } }), "normal") && crazyFor(farm, save({ bestD: { "farm:easy": 1 } }), "easy"), "a twist on a track not won on that level, or none on one that is");
check(!crazyFor(farm, save(), "normal", { rare: "deer" }) && !crazyFor(farm, save(), "normal", { treasure: "kite" }) && !crazyFor({ ...farm, built: true }, save(), "normal") && TRACKS.filter(t => t.world !== "earth").every(t => !crazyFor(t, save({ rank: 50 }), "normal")), "a twist beside a rare friend or a chest, on a built track or off Earth");
{ // played on over every Earth road: always one five races after the last, and never the same twist on the same road while another is left there
  const S = save({ gifts: { n: 0, quiet: 0 }, paints: ["stock"] }); S.gifts.n = newCount(S); let last = -9, k = 0, again = 0; const ALL = TWISTS.length + DOUBLES.length, total = EARTH.length * ALL, seen = [];
  for (; k < 9000 && S.crazy.met.length < total; k++) { const t = EARTH[(k * 7 + (k >> 5)) % EARTH.length]; surpriseBefore(S); const id = crazyFor(t, S, "normal"); S.races++; if (id) { check(k - last > CRAZY.quiet, "two crazy races too close together"); last = k; const left = S.crazy.met.filter(q => q.endsWith(":" + t.id)).length < ALL, first = crazyDone(S, t, id); if (left && !first) again++; seen.push(id); } const g = surpriseAfter(S); if (g) takeSurprise(S, g); }
  check(S.crazy.met.length === total && !again, `${S.crazy.met.length} of ${total} crazy races met, ${again} came twice too soon`);
  check(new Set(seen.slice(0, TWISTS.length)).size === TWISTS.length, `the first ${TWISTS.length} crazy races are not all different: ${seen.slice(0, 8)}`);
  check(S.crazy.met.findIndex(q => /\+.*:farm$/.test(q)) > S.crazy.met.findLastIndex(q => /^[a-z]+:farm$/.test(q)), "two twists at once on a road that still had a single one");
  check(twistOf(crazyFor(farm, { ...S, gifts: { n: 0, quiet: 9 } }, "normal")), "no crazy race once all were met"); }
{ // hats and crazy races take turns while there are hats, and "Not now" waits like a race that had something new
  const S = save({ hats: [], gifts: { n: 0, quiet: DARE.quiet } }); check(!crazyFor(farm, S, "normal") && dareFor(farm, S), "the first is not a hat's turn"); S.hats = ["party"]; check(crazyFor(farm, S, "normal"), "a hat won, and no crazy race's turn"); crazyDone(S, farm, "giant"); check(!crazyFor(farm, S, "normal"), "two crazy races in a row with hats left");
  const Q = save(); crazyNo(Q); check(!crazyFor(farm, Q, "normal") && Q.crazy.n === 0, "a crazy race right after Not now"); }

// 2. the race with it
const real = Math.random, ups = { engine: 3, turbo: 3, tires: 3, magnet: 3 }, car = CARS.find(c => c.id === "champX");
const go = (crazy, t = farm, k = 5, bot = "new", c = car, u = ups, diff = "normal") => { Math.random = rng(k * 131 + 7); pinRaces(k); const r = runRace(t, c, u, diff, bot, {}, 0, null, false, null, null, null, { crazy }); Math.random = real; return { ...r, race: classic }; };
const roadOf = T => JSON.stringify(T.segs.map(s => [s.coins.length, s.boost, !!s.boxes, !!s.ramp, s.curve])), before = roadOf(buildTrack(farm)), plain = go(null), base = classic.rivals.map(c => c.base), fill = classic.stats.nitroFill;
for (const q of TWISTS) {
  const r = go(q.id), R = classic, T = R.T, plainT = buildTrack(farm), count = f => [T, plainT].map(x => x.segs.filter(f).length);
  check(R.crazy === q && R.rivalSize === (q.rival || 1) && R.mySize === (q.me || 1) && R.phys.gravity === (q.gravity || 1) && Math.abs(R.stats.nitroFill / fill - (q.fill || 1)) < 1e-9, `${q.id}: the race does not have its twist`);
  check(R.rivals.every((c, i) => c.base > base[i]), `${q.id}: the rivals are not faster than on the plain track`);
  if (q.road) { const [a, b] = count({ coins: s => s.coins.length, pads: s => s.boost !== null, jumps: s => s.rampStart, boxes: s => s.boxes }[q.road]); check(a >= b * 1.5, `${q.id}: ${a} on the road, ${b} on the plain one`); } else check(T === plainT, `${q.id}: its road is another one`);
  check(r.time > 25 && r.time < 60, `${q.id}: a race of ${r.time.toFixed(0)} seconds`);
}
check(roadOf(buildTrack(farm)) === before && go(null).time === plain.time && classic.rivalSize === 1 && !classic.crazy, "the plain race is not the same after crazy ones");
check(trackLen(farm) === buildTrack(farm, "coins").length, "a crazy road is longer or shorter");
for (const t of [...EARTH, ...BONUS_TRACKS.filter(q => q.world === "earth")]) for (const road of ["coins", "pads", "jumps", "boxes"]) { // every road: nothing on a ramp, a pad or the start, and no ramp in a sharp bend
  const segs = buildTrack(t, road).segs; check(segs.every((s, i) => !(s.ramp && (s.boxes || s.boost !== null)) && !(s.boxes && s.boost !== null) && !(s.rampStart && Math.abs(s.curve) >= 1.2) && !(i < 20 && (s.ramp || s.boxes || s.boost !== null))), `${t.name} with ${road}: two things on one spot, or a ramp in a bend`);
  const m = segs.filter(s => ({ coins: s.coins.length, pads: s.boost !== null, jumps: s.rampStart, boxes: s.boxes })[road]).length; check(m >= { coins: 100, pads: 90, jumps: 10, boxes: 15 }[road], `${t.name} with ${road}: only ${m}`); }

// 3. close races. Three garages of Rank 8 to 12, a few roads each (scripts/probes/twists.mjs has the long reading)
const lines = [];
check(DOUBLES.length === 21 && DOUBLES.every(q => twistOf(q.id) === q && q.say.length <= 34 && (q.gravity || q.fill || q.road || q.rival)), "two twists at once are not what they should be");
for (const q of DOUBLES) { const r = go(q.id), [a, b] = q.two, w = Object.assign({}, a, b); check(classic.rivalSize === (w.rival || 1) && classic.phys.gravity === (w.gravity || 1) && (classic.T !== buildTrack(farm)) === !!w.road && r.time < 60, `${q.id}: one of the two is missing`); }
const ROUNDS = q => q.two ? 3 : 10;
for (const q of [...TWISTS, ...DOUBLES]) { let w = 0, k = 0; for (const [id, up, tracks] of [["shark", 3, ["farm", "snow"]], ["champX", 3, ["river", "candy"]], ["champX", 5, ["night", "space"]]]) for (const t of tracks) for (let i = 0; i < ROUNDS(q); i++, k++) if (go(q.id, T(t), 100 + i, "new", CARS.find(c => c.id === id), { engine: up, turbo: up, tires: up, magnet: up }).place === 1) w++;
  const s = 100 * w / k; lines.push(`${q.id} ${s.toFixed(0)}`); check(s >= (q.two ? 25 : 45) && s <= (q.two ? 100 : 95), `${q.id}: the newcomer wins ${s.toFixed(0)} in 100 (${q.two ? "25 to 100, 18 races" : "45 to 95"})`); }

{ let w = 0; for (let i = 0; i < 40; i++) if (go("tiny", T("river"), 300 + i, "new", car, ups, "hard").place === 1) w++; lines.push(`tiny on Hard ${w * 2.5}`); check(w >= 14, `a crazy race on Hard is won ${w} times in 40 (14 at least)`); }

// 4. the card's picture draws every twist, with the player's car in it
for (const q of [...TWISTS, ...DOUBLES]) { const calls = [], log = k => (...a) => calls.push([k, ...a]), ctx = new Proxy({}, { get: () => () => {}, set: () => true }); drawTwist(ctx, 440, 190, q.id, CARS[0], RIVALS, { car: log("car"), coin: log("coin"), box: log("box"), tank: log("tank") });
  const me = calls.find(c => c[0] === "car" && c[5] === CARS[0]); check(me && me[2] - me[4] / 2 >= 0 && me[2] + me[4] / 2 <= 440 && me[3] <= 190, `${q.id}: the player's car is not in the picture`); }
console.log(failed ? `\n${failed} of ${n} crazy race checks FAILED` : `All ${n} crazy race checks passed (the newcomer wins ${lines.join(", ")} in 100)`); process.exit(failed ? 1 : 0);
