// 🤪 Checks for the crazy races (v1.61, src/crazy.js), part of npm test:
// 1. when one comes, that no two are the same until every twist was on that road, and that hats and crazy races take turns
// 2. what each twist does to a race, and that the plain road and the plain race stay as they are
// 3. they are close races: the newcomer bot wins more than it loses, and not all of them
import { CRAZY, DOUBLES, PACES, crazyDone, crazyFor, crazyNo, doublesIn, drawTwist, paceFor, singlesIn, twistOf, TWISTS as EVERY } from "../src/crazy.js";
import { DARE, HATS, dareFor } from "../src/hats.js";
import { BONUS_TRACKS, CARS, RIVALS, TRACKS } from "../src/data.js";
import { buildTrack, trackLen } from "../src/engine.js";
import { newCount, surpriseAfter, surpriseBefore, takeSurprise } from "../src/surprise.js";
import { pinRaces, race as classic, runRace } from "./racebot.mjs";
import { rng } from "../src/physics-common.js";
let failed = 0, n = 0; const check = (ok, msg) => { n++; if (!ok) { failed++; console.log("  ✖ " + msg); } };
const T = id => TRACKS.find(t => t.id === id), farm = T("farm"), EARTH = TRACKS.filter(t => t.world === "earth"), MOON = TRACKS.filter(t => t.world === "moon"), crater = T("crater"), TWISTS = singlesIn("earth"), won = Object.fromEntries(TRACKS.flatMap(t => ["easy", "normal", "hard"].map(d => [t.id + ":" + d, 1])));
const save = (o = {}) => ({ rank: CRAZY.rank, races: 200, owned: ["zippy"], car: "zippy", pets: [], paints: ["stock"], stickers: ["none"], horns: ["classic"], hats: HATS.map(h => h.id), dareLost: 0, crazy: { n: 0, met: [] }, book: { got: [], fresh: [] }, best: {}, bestD: won, bosses: {}, opened: {}, research: {}, gifts: { n: 0, quiet: CRAZY.quiet }, ...o });

// 1. when, and which
check(new Set(EVERY.map(q => q.id)).size === EVERY.length && EVERY.every(q => Object.values(PACES).some(P => q.id in P)) && EVERY.every(q => q.name.length <= 16 && q.say.length <= 34 && !/[:;0-9]/.test(q.name + q.say + q.word)), "a twist is there twice, or its words are long or have a colon or a number");
check(twistOf(crazyFor(farm, save(), "normal")), "no crazy race when one is due");
check(!crazyFor(farm, save({ rank: CRAZY.rank - 1 }), "normal") && !crazyFor(farm, save({ gifts: { n: 0, quiet: CRAZY.quiet - 1 } }), "normal"), "a crazy race before its rank, or right after something new");
check(!crazyFor(farm, save({ bestD: { "farm:normal": 2, "farm:easy": 1 } }), "normal") && crazyFor(farm, save({ bestD: { "farm:easy": 1 } }), "easy"), "a twist on a track not won on that level, or none on one that is");
check(!crazyFor(farm, save(), "normal", { rare: "deer" }) && !crazyFor(farm, save(), "normal", { treasure: "kite" }) && !crazyFor({ ...farm, built: true }, save(), "normal") && TRACKS.filter(t => !PACES[t.world]).every(t => !crazyFor(t, save({ rank: 50 }), "normal")), "a twist beside a rare friend or a chest, on a built track or in a world with none");
check(MOON.length === 8 && MOON.every(t => singlesIn("moon").some(q => q.id === crazyFor(t, save({ rank: 22 }), "normal"))) && !crazyFor(crater, save({ rank: 22, bestD: {} }), "normal"), "no crazy race on a won Moon track, or one on a track not won");
check(TWISTS.map(q => q.id).join() === "giant,coins,moon,pads,tiny,jumps,turbo,boxes" && singlesIn("moon").map(q => q.id).join() === "giant,coins,pads,tiny,turbo,boxes,stars" && !singlesIn("toy").length, "a world has not its own twists (no Moon jumps on the Moon, no Star road on Earth)");
{ const S = save({ rank: 22, crazy: { n: 200, met: EARTH.flatMap(t => TWISTS.map(q => q.id + ":" + t.id)) } }); check(crazyFor(crater, S, "normal") === "stars", "a player who knows Earth's twists does not meet the Moon's own one first"); }
for (const [world, EARTH, TWISTS, DOUBLES] of [["earth", TRACKS.filter(t => t.world === "earth"), singlesIn("earth"), doublesIn("earth")], ["moon", MOON, singlesIn("moon"), doublesIn("moon")]]) { const farm = EARTH[0]; // played on over every road of a world: always one five races after the last, and never the same twist on the same road while another is left there
  const S = save({ gifts: { n: 0, quiet: 0 }, paints: ["stock"] }); S.gifts.n = newCount(S); let last = -9, k = 0, again = 0; const ALL = TWISTS.length + DOUBLES.length, total = EARTH.length * ALL, seen = [];
  for (; k < 9000 && S.crazy.met.length < total; k++) { const t = EARTH[(k * 7 + (k >> 5)) % EARTH.length]; surpriseBefore(S); const id = crazyFor(t, S, "normal"); S.races++; if (id) { check(k - last > CRAZY.quiet, "two crazy races too close together"); last = k; const left = S.crazy.met.filter(q => q.endsWith(":" + t.id)).length < ALL, first = crazyDone(S, t, id); if (left && !first) again++; seen.push(id); } const g = surpriseAfter(S); if (g) takeSurprise(S, g); }
  { const own = [...TWISTS, ...DOUBLES].map(q => q.id), odd = seen.filter(id => !own.includes(id)); check(!odd.length, `${world}: ${odd[0]} came, which that world has not`); }
  check(S.crazy.met.length === total && !again, `${world}: ${S.crazy.met.length} of ${total} crazy races met, ${again} came twice too soon`);
  check(new Set(seen.slice(0, TWISTS.length)).size === TWISTS.length, `the first ${TWISTS.length} crazy races are not all different: ${seen.slice(0, 8)}`);
  check(S.crazy.met.findIndex(q => q.includes("+") && q.endsWith(":" + farm.id)) > S.crazy.met.findLastIndex(q => !q.includes("+") && q.endsWith(":" + farm.id)), "two twists at once on a road that still had a single one");
  check(twistOf(crazyFor(farm, { ...S, gifts: { n: 0, quiet: 9 } }, "normal")), "no crazy race once all were met"); }
{ // hats and crazy races take turns while there are hats, and "Not now" waits like a race that had something new
  const S = save({ hats: [], gifts: { n: 0, quiet: DARE.quiet } }); check(!crazyFor(farm, S, "normal") && dareFor(farm, S), "the first is not a hat's turn"); S.hats = ["party"]; check(crazyFor(farm, S, "normal"), "a hat won, and no crazy race's turn"); crazyDone(S, farm, "giant"); check(!crazyFor(farm, S, "normal"), "two crazy races in a row with hats left");
  const Q = save(); crazyNo(Q); check(!crazyFor(farm, Q, "normal") && Q.crazy.n === 0, "a crazy race right after Not now"); }

// 2. the race with it
const real = Math.random, ups = { engine: 3, turbo: 3, tires: 3, magnet: 3 }, car = CARS.find(c => c.id === "champX");
const go = (crazy, t = farm, k = 5, bot = "new", c = car, u = ups, diff = "normal", lab = {}) => { Math.random = rng(k * 131 + 7); pinRaces(k); const r = runRace(t, c, u, diff, bot, lab, 0, null, false, null, null, null, { crazy }); Math.random = real; return { ...r, race: classic }; };
const roadOf = T => JSON.stringify(T.segs.map(s => [s.coins.length, s.boost, !!s.boxes, !!s.ramp, s.curve])), before = roadOf(buildTrack(farm)), plain = go(null), base = classic.rivals.map(c => c.base), fill = classic.stats.nitroFill;
for (const q of TWISTS) {
  const r = go(q.id), R = classic, T = R.T, plainT = buildTrack(farm), count = f => [T, plainT].map(x => x.segs.filter(f).length);
  check(R.crazy === q && R.rivalSize === (q.rival || 1) && R.mySize === (q.me || 1) && R.phys.gravity === (q.gravity || 1) && Math.abs(R.stats.nitroFill / fill - (q.fill || 1)) < 1e-9, `${q.id}: the race does not have its twist`);
  check(R.rivals.every((c, i) => c.base > base[i]), `${q.id}: the rivals are not faster than on the plain track`);
  if (q.road) { const [a, b] = count({ coins: s => s.coins.length, pads: s => s.boost !== null, jumps: s => s.rampStart, boxes: s => s.boxes }[q.road]); check(a >= b * 1.5, `${q.id}: ${a} on the road, ${b} on the plain one`); } else check(T === plainT, `${q.id}: its road is another one`);
  check(r.time > 25 && r.time < 60, `${q.id}: a race of ${r.time.toFixed(0)} seconds`);
}
{ // 🌙 the Moon: its own gravity stays, a star road is full of stars, and its rivals are faster than on the plain track (at Earth's numbers they were not)
  const LAB = { headStart: 5, turboTanks: 9, bigRamps: 5 }, comet = CARS.find(c => c.id === "comet"), full = { engine: 5, turbo: 5, tires: 5, magnet: 5 }; go(null, crater, 5, "kid", comet, full, "normal", LAB); const slow = classic.rivals[0].base, g = classic.phys.gravity;
  for (const q of [...singlesIn("moon"), ...doublesIn("moon")]) { const r = go(q.id, crater, 5, "kid", comet, full, "normal", LAB); check(classic.crazy === q && classic.phys.gravity === g && classic.phys.gaps && classic.rivals[0].base > slow * 1.02 && r.time > 25 && r.time < 60, `${q.id} on the Moon: ${r.time.toFixed(0)} s, rivals ${(classic.rivals[0].base / slow).toFixed(2)} times as fast`); }
  const r = go("stars", crater, 5, "good", comet, full, "normal", LAB); check(classic.T.segs.filter(s => s.star != null).length >= 25 && r.stats.stars >= 3 && !buildTrack(crater).segs.some(s => s.star != null), `a star road with ${classic.T.segs.filter(s => s.star != null).length} stars, ${r.stats.stars} driven into, or stars on the plain road`); }
check(roadOf(buildTrack(farm)) === before && go(null).time === plain.time && classic.rivalSize === 1 && !classic.crazy, "the plain race is not the same after crazy ones");
check(trackLen(farm) === buildTrack(farm, "coins").length, "a crazy road is longer or shorter");
for (const t of [...EARTH, ...BONUS_TRACKS.filter(q => q.world === "earth"), ...MOON]) for (const road of t.world === "moon" ? ["coins", "pads", "boxes", "stars"] : ["coins", "pads", "jumps", "boxes"]) { // every road: nothing on a ramp, a pad or the start, and no ramp in a sharp bend
  const segs = buildTrack(t, road).segs; check(segs.every((s, i) => !(s.ramp && (s.boxes || s.boost !== null)) && !(s.boxes && s.boost !== null) && !(s.rampStart && Math.abs(s.curve) >= 1.2) && !(s.star != null && (s.ramp || s.boxes || s.boost !== null || s.coins.length)) && !(s.gap && (s.boxes || s.boost !== null || s.star != null || s.coins.some(c => !c.h))) && !(i < 20 && (s.ramp || s.boxes || s.boost !== null || s.star != null))), `${t.name} with ${road}: two things on one spot, or a ramp in a bend`);
  const m = segs.filter(s => ({ coins: s.coins.length, pads: s.boost !== null, jumps: s.rampStart, boxes: s.boxes, stars: s.star != null })[road]).length; check(m >= { coins: 100, pads: 90, jumps: 10, boxes: 15, stars: 25 }[road], `${t.name} with ${road}: only ${m}`); }

// 3. close races. Three garages of Rank 8 to 12, a few roads each (scripts/probes/twists.mjs has the long reading)
const lines = [];
check(doublesIn("earth").length === 21 && doublesIn("moon").length === 14 && DOUBLES.every(q => twistOf(q.id) === q && q.say.length <= 34 && (q.gravity || q.fill || q.road || q.rival)), "two twists at once are not what they should be");
for (const q of doublesIn("earth")) { const r = go(q.id), [a, b] = q.two, w = Object.assign({}, a, b); check(classic.rivalSize === (w.rival || 1) && classic.phys.gravity === (w.gravity || 1) && (classic.T !== buildTrack(farm)) === !!w.road && r.time < 60, `${q.id}: one of the two is missing`); }
const ROUNDS = q => q.two ? 3 : 10;
for (const q of [...TWISTS, ...doublesIn("earth")]) { let w = 0, k = 0; for (const [id, up, tracks] of [["shark", 3, ["farm", "snow"]], ["champX", 3, ["river", "candy"]], ["champX", 5, ["night", "space"]]]) for (const t of tracks) for (let i = 0; i < ROUNDS(q); i++, k++) if (go(q.id, T(t), 100 + i, "new", CARS.find(c => c.id === id), { engine: up, turbo: up, tires: up, magnet: up }).place === 1) w++;
  const s = 100 * w / k; lines.push(`${q.id} ${s.toFixed(0)}`); check(s >= (q.two ? 25 : 45) && s <= (q.two ? 100 : 95), `${q.id}: the newcomer wins ${s.toFixed(0)} in 100 (${q.two ? "25 to 100, 18 races" : "45 to 95"})`); }

{ let w = 0; for (let i = 0; i < 40; i++) if (go("tiny", T("river"), 300 + i, "new", car, ups, "hard").place === 1) w++; lines.push(`tiny on Hard ${w * 2.5}`); check(w >= 14, `a crazy race on Hard is won ${w} times in 40 (14 at least)`); }

{ // 🌙 on the Moon the kid bot is the player (three months in), in the cars of its ranks and the Lab it has by then
  const LAB = { headStart: 5, turboTanks: 9, magnetField: 9, bumper: 5, bigRamps: 5, moonTires: 1, thrusters: 2, ringMagnet: 2 }; let all = 0, races = 0;
  for (const q of [...singlesIn("moon"), ...doublesIn("moon")]) { let w = 0, k = 0; for (const [id, up, tracks] of [["rover", 3, ["crater", "meteor"]], ["comet", 5, ["asteroid", "launch"]], ["starfire", 5, ["earthrise", "bigcrater", "darkside"]]]) for (const t of tracks) for (let i = 0; i < (q.two ? 3 : 8); i++, k++) if (go(q.id, T(t), 100 + i, "kid", CARS.find(c => c.id === id), { engine: up, turbo: up, tires: up, magnet: up }, "normal", LAB).place === 1) w++;
    const s = 100 * w / k; all += w; races += k; check(s >= (q.two ? 50 : 70), `${q.id} on the Moon: the kid bot wins ${s.toFixed(0)} in 100 (${q.two ? 50 : 70} at least)`); }
  const s = 100 * all / races; lines.push(`and the kid bot ${s.toFixed(0)} on the Moon`); check(s >= 80 && s <= 97, `the kid bot wins ${s.toFixed(0)} in 100 crazy races on the Moon (80 to 97: close ones)`); }

// 4. the card's picture draws every twist, with the player's car in it
for (const [q, world] of ["earth", "moon"].flatMap(w => [...singlesIn(w), ...doublesIn(w)].map(q => [q, w]))) { const calls = [], log = k => (...a) => calls.push([k, ...a]), ctx = new Proxy({}, { get: () => () => {}, set: () => true }); drawTwist(ctx, 440, 190, q.id, CARS[0], RIVALS, { car: log("car"), coin: log("coin"), box: log("box"), tank: log("tank") }, world);
  const me = calls.find(c => c[0] === "car" && c[5] === CARS[0]); check(me && me[2] - me[4] / 2 >= 0 && me[2] + me[4] / 2 <= 440 && me[3] <= 190, `${q.id}: the player's car is not in the picture`); }
console.log(failed ? `\n${failed} of ${n} crazy race checks FAILED` : `All ${n} crazy race checks passed (the newcomer wins ${lines.join(", ")} in 100)`); process.exit(failed ? 1 : 0);
