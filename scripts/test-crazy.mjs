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
import { spawn } from "node:child_process";
import { rng } from "../src/physics-common.js";
import { port } from "../src/save.js";
const PART = process.argv[2] || "";   // the many races of part 3 run in a process of their own for each world (v1.63: one after the other took 51 s)
const msgs = []; let failed = 0, n = 0; const check = (ok, msg) => { n++; if (!ok) { failed++; msgs.push(msg); if (!PART) console.log("  ✖ " + msg); } };
const T = id => TRACKS.find(t => t.id === id), farm = T("farm"), EARTH = TRACKS.filter(t => t.world === "earth"), MOON = TRACKS.filter(t => t.world === "moon"), crater = T("crater"), OCEAN = TRACKS.filter(t => t.world === "ocean"), ICE = TRACKS.filter(t => t.world === "glacier"), TWISTS = singlesIn("earth"), won = Object.fromEntries(TRACKS.flatMap(t => ["easy", "normal", "hard"].map(d => [t.id + ":" + d, 1])));
const save = (o = {}) => ({ rank: CRAZY.rank, races: 200, owned: ["zippy"], car: "zippy", pets: [], paints: ["stock"], stickers: ["none"], horns: ["classic"], hats: HATS.map(h => h.id), dareLost: 0, crazy: { n: 0, met: [] }, book: { got: [], fresh: [] }, best: {}, bestD: won, bosses: {}, opened: {}, research: {}, gifts: { n: 0, quiet: CRAZY.quiet }, ...o });

const real = Math.random, ups = { engine: 3, turbo: 3, tires: 3, magnet: 3 }, car = CARS.find(c => c.id === "champX");
const go = (crazy, t = farm, k = 5, bot = "new", c = car, u = ups, diff = "normal", lab = {}) => { Math.random = rng(k * 131 + 7); pinRaces(k); const r = runRace(t, c, u, diff, bot, lab, 0, null, false, null, null, null, { crazy }); Math.random = real; return { ...r, race: classic }; };
const FULL = { engine: 5, turbo: 5, tires: 5, magnet: 5 }, DEEP = { headStart: 5, turboTanks: 10, magnetField: 10, bumper: 5, bigRamps: 5, moonTires: 1, thrusters: 3, ringMagnet: 3, snorkel: 1, propellers: 2, fins: 2, pearlDiver: 2 }, COLD = { ...DEEP, thrusters: 5, ringMagnet: 5, propellers: 4, fins: 4, pearlDiver: 4, iceStuds: 1, snowChains: 3, driftMaster: 3, snowplow: 3 };
const lines = [];

if (!PART) {
// 1. when, and which
check(new Set(EVERY.map(q => q.id)).size === EVERY.length && EVERY.every(q => Object.values(PACES).some(P => q.id in P)) && EVERY.every(q => q.name.length <= 16 && q.say.length <= 34 && !/[:;0-9]/.test(q.name + q.say + q.word)), "a twist is there twice, or its words are long or have a colon or a number");
check(twistOf(crazyFor(farm, save(), "normal")), "no crazy race when one is due");
check(!crazyFor(farm, save({ rank: CRAZY.rank - 1 }), "normal") && !crazyFor(farm, save({ gifts: { n: 0, quiet: CRAZY.quiet - 1 } }), "normal"), "a crazy race before its rank, or right after something new");
check(!crazyFor(farm, save({ bestD: { "farm:normal": 2, "farm:easy": 1 } }), "normal") && crazyFor(farm, save({ bestD: { "farm:easy": 1 } }), "easy"), "a twist on a track not won on that level, or none on one that is");
check(!crazyFor(farm, save(), "normal", { rare: "deer" }) && !crazyFor(farm, save(), "normal", { treasure: "kite" }) && !crazyFor({ ...farm, built: true }, save(), "normal") && TRACKS.filter(t => !PACES[t.world]).every(t => !crazyFor(t, save({ rank: 50 }), "normal")), "a twist beside a rare friend or a chest, on a built track or in a world with none");
check(MOON.length === 8 && MOON.every(t => singlesIn("moon").some(q => q.id === crazyFor(t, save({ rank: 22 }), "normal"))) && !crazyFor(crater, save({ rank: 22, bestD: {} }), "normal"), "no crazy race on a won Moon track, or one on a track not won");
check(TWISTS.map(q => q.id).join() === "giant,coins,moon,pads,tiny,jumps,turbo,boxes" && singlesIn("moon").map(q => q.id).join() === "giant,coins,pads,tiny,turbo,boxes,stars" && singlesIn("ocean").map(q => q.id).join() === "giant,coins,pads,tiny,turbo,boxes,bubbles" && singlesIn("glacier").map(q => q.id).join() === "giant,coins,moon,pads,tiny,jumps,turbo,boxes,balls" && !singlesIn("toy").length, "a world has not its own twists (no Moon jumps on the Moon, no Star road on Earth)");
{ const S = save({ rank: 22, crazy: { n: 200, met: EARTH.flatMap(t => TWISTS.map(q => q.id + ":" + t.id)) } }); check(crazyFor(crater, S, "normal") === "stars", "a player who knows Earth's twists does not meet the Moon's own one first");
  S.crazy.met.push(...MOON.flatMap(t => singlesIn("moon").map(q => q.id + ":" + t.id))); check(crazyFor(OCEAN[0], S, "normal") === "bubbles" && crazyFor(ICE[0], S, "normal") === "balls", "Deep Blue's or Glacier Rink's own twist is not the one met first there"); }
{ // v1.63 every crazy race there is fits in the save (it kept 900, and four worlds have more)
  const all = Object.keys(PACES).flatMap(w => TRACKS.filter(t => t.world === w).flatMap(t => [...singlesIn(w), ...doublesIn(w)].map(q => q.id + ":" + t.id))), back = port({ v: 37, coins: 1, owned: ["zippy"], crazy: { n: all.length, met: all } }).crazy; check(all.length > 1000 && back.met.length === all.length, `the save keeps ${back.met.length} of ${all.length} crazy races`); }
for (const [world, EARTH, TWISTS, DOUBLES] of [["earth", TRACKS.filter(t => t.world === "earth"), singlesIn("earth"), doublesIn("earth")], ["moon", MOON, singlesIn("moon"), doublesIn("moon")], ["ocean", OCEAN, singlesIn("ocean"), doublesIn("ocean")], ["glacier", ICE, singlesIn("glacier"), doublesIn("glacier")]]) { const farm = EARTH[0]; // played on over every road of a world: always one five races after the last, and never the same twist on the same road while another is left there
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
// 🌊❄️ v1.63 Deep Blue and Glacier Rink: their own gravity stays (but in Moon jumps), rivals faster than on the plain track, and their own twist is in the race
for (const [world, t, id, lab] of [["ocean", T("kelp"), "diver", DEEP], ["glacier", T("frozenlake"), "polar", COLD]]) { const c = CARS.find(q => q.id === id); go(null, t, 5, "kid", c, FULL, "normal", lab); const slow = classic.rivals[0].base, g = classic.phys.gravity;
  for (const q of [...singlesIn(world), ...doublesIn(world)]) { const r = go(q.id, t, 5, "kid", c, FULL, "normal", lab); check(classic.crazy === q && classic.phys.gravity === (q.gravity || g) && classic.rivals[0].base > slow * 1.02 && r.time > 25 && r.time < 60, `${q.id} on ${t.name}: ${r.time.toFixed(0)} s, rivals ${(classic.rivals[0].base / slow).toFixed(2)} times as fast`); } }
{ const diver = CARS.find(c => c.id === "diver"), a = go(null, T("kelp"), 5, "kid", diver, FULL, "normal", DEEP), b = go("bubbles", T("kelp"), 5, "kid", diver, FULL, "normal", DEEP); check(b.stats.pearls >= (a.stats.pearls || 0) + 15 && b.coins < a.coins * 3, `a Bubble road gives ${b.stats.pearls} pearls (${a.stats.pearls} without) and ${b.coins} coins (${a.coins}): many, and not over three times the coins`); }
check(roadOf(buildTrack(farm)) === before && go(null).time === plain.time && classic.rivalSize === 1 && !classic.crazy, "the plain race is not the same after crazy ones");
check(trackLen(farm) === buildTrack(farm, "coins").length, "a crazy road is longer or shorter");
for (const t of [...EARTH, ...BONUS_TRACKS.filter(q => q.world === "earth"), ...MOON, ...OCEAN, ...ICE]) for (const road of new Set(singlesIn(t.world).map(q => q.road).filter(Boolean))) { // every road: nothing on a ramp, a pad or the start, and no ramp in a sharp bend
  const segs = buildTrack(t, road).segs; check(segs.every((s, i) => !(s.ramp && (s.boxes || s.boost !== null)) && !(s.boxes && s.boost !== null) && !(s.rampStart && Math.abs(s.curve) >= 1.2) && !(s.star != null && (s.ramp || s.boxes || s.boost !== null || s.coins.length)) && !(s.gap && (s.boxes || s.boost !== null || s.star != null || s.coins.some(c => !c.h))) && !(i < 20 && (s.ramp || s.boxes || s.boost !== null || s.star != null || s.vent != null || s.snow != null)) && !((s.vent != null || s.snow != null) && (s.ramp || s.boxes || s.boost !== null || s.star != null || s.whirl != null && !buildTrack(t).segs[i].vent || s.coins.some(c => !c.h))) && !(s.vent != null && s.snow != null) && !(s.ball && (s.tunnel || s.bridge) && !buildTrack(t).segs[i].ball)), `${t.name} with ${road}: two things on one spot, or a ramp in a bend`);
  if (road === "balls") { const own = buildTrack(t).segs, near = segs.findIndex((s, i) => s.snow != null && own[i].snow == null && segs.slice(i - 10, i).some(q => q.ramp || q.boost !== null)); check(near < 0, `${t.name}: a snowball at ${near}, right behind a boost stripe or a ramp`); }
  const m = segs.filter(s => ({ coins: s.coins.length, pads: s.boost !== null, jumps: s.rampStart, boxes: s.boxes, stars: s.star != null, bubbles: s.ventTop, balls: s.snow != null })[road]).length; check(m >= { coins: 100, pads: 90, jumps: 10, boxes: 15, stars: 25, bubbles: 22, balls: 30 }[road], `${t.name} with ${road}: only ${m}`); }

// 3. close races. Three garages of Rank 8 to 12, a few roads each (scripts/probes/twists.mjs has the long reading)
check(doublesIn("earth").length === 21 && doublesIn("moon").length === 14 && DOUBLES.every(q => twistOf(q.id) === q && q.say.length <= 34 && (q.gravity || q.fill || q.road || q.rival)), "two twists at once are not what they should be");
for (const q of doublesIn("earth")) { const r = go(q.id), [a, b] = q.two, w = Object.assign({}, a, b); check(classic.rivalSize === (w.rival || 1) && classic.phys.gravity === (w.gravity || 1) && (classic.T !== buildTrack(farm)) === !!w.road && r.time < 60, `${q.id}: one of the two is missing`); }
}
if (PART === "earth") {
const ROUNDS = q => q.two ? 3 : 10;
for (const q of [...TWISTS, ...doublesIn("earth")]) { let w = 0, k = 0; for (const [id, up, tracks] of [["shark", 3, ["farm", "snow"]], ["champX", 3, ["river", "candy"]], ["champX", 5, ["night", "space"]]]) for (const t of tracks) for (let i = 0; i < ROUNDS(q); i++, k++) if (go(q.id, T(t), 100 + i, "new", CARS.find(c => c.id === id), { engine: up, turbo: up, tires: up, magnet: up }).place === 1) w++;
  const s = 100 * w / k; lines.push(`${q.id} ${s.toFixed(0)}`); check(s >= (q.two ? 25 : 45) && s <= (q.two ? 100 : 95), `${q.id}: the newcomer wins ${s.toFixed(0)} in 100 (${q.two ? "25 to 100, 18 races" : "45 to 95"})`); }

{ let w = 0; for (let i = 0; i < 40; i++) if (go("tiny", T("river"), 300 + i, "new", car, ups, "hard").place === 1) w++; lines.push(`tiny on Hard ${w * 2.5}`); check(w >= 14, `a crazy race on Hard is won ${w} times in 40 (14 at least)`); }

}
if (PART === "moon") { // 🌙 on the Moon the kid bot is the player (three months in), in the cars of its ranks and the Lab it has by then
  const LAB = { headStart: 5, turboTanks: 9, magnetField: 9, bumper: 5, bigRamps: 5, moonTires: 1, thrusters: 2, ringMagnet: 2 }; let all = 0, races = 0;
  for (const q of [...singlesIn("moon"), ...doublesIn("moon")]) { let w = 0, k = 0; for (const [id, up, tracks] of [["rover", 3, ["crater", "meteor"]], ["comet", 5, ["asteroid", "launch"]], ["starfire", 5, ["earthrise", "bigcrater", "darkside"]]]) for (const t of tracks) for (let i = 0; i < (q.two ? 3 : 8); i++, k++) if (go(q.id, T(t), 100 + i, "kid", CARS.find(c => c.id === id), { engine: up, turbo: up, tires: up, magnet: up }, "normal", LAB).place === 1) w++;
    const s = 100 * w / k; all += w; races += k; check(s >= (q.two ? 50 : 70), `${q.id} on the Moon: the kid bot wins ${s.toFixed(0)} in 100 (${q.two ? 50 : 70} at least)`); }
  const s = 100 * all / races; lines.push(`and the kid bot ${s.toFixed(0)} on the Moon`); check(s >= 80 && s <= 97, `the kid bot wins ${s.toFixed(0)} in 100 crazy races on the Moon (80 to 97: close ones)`); }

if (PART === "ocean" || PART === "glacier") { // 🌊❄️ v1.63 the same in Deep Blue and Glacier Rink, in the cars and the Lab of their ranks
  for (const [name, world, lab, garages] of [["in Deep Blue", "ocean", DEEP, [["sub", ["kelp", "reef"]], ["diver", ["sunken", "whirlpool"]], ["kraken", ["trench", "midnight"]]]], ["on the ice", "glacier", COLD, [["frost", ["icecave", "frozenlake"]], ["snowcat", ["snowball", "summit"]], ["polar", ["icebridge", "aurora"]]]]].filter(w => w[1] === PART)) { let all = 0, races = 0;
    for (const q of [...singlesIn(world), ...doublesIn(world)]) { let w = 0, k = 0; for (const [id, tracks] of garages) for (const t of tracks) for (let i = 0; i < (q.two ? 3 : 6); i++, k++) if (go(q.id, T(t), 100 + i, "kid", CARS.find(c => c.id === id), FULL, "normal", lab).place === 1) w++;
      const s = 100 * w / k; all += w; races += k; check(s >= (q.two ? 50 : 65), `${q.id} ${name}: the kid bot wins ${s.toFixed(0)} in 100 (${q.two ? 50 : 65} at least)`); }
    const s = 100 * all / races; lines.push(`${s.toFixed(0)} ${name}`); check(s >= 80 && s <= 97, `the kid bot wins ${s.toFixed(0)} in 100 crazy races ${name} (80 to 97: close ones)`); }
  if (PART === "glacier") { const own = PACES.glacier.balls; PACES.glacier.balls = 1.6; let w = 0; for (let i = 0; i < 36; i++) if (go("balls", T(["icecave", "summit", "aurora"][i % 3]), 200 + i, "kid", CARS.find(c => c.id === ["frost", "snowcat", "polar"][i % 3]), FULL, "normal", COLD).place === 1) w++; PACES.glacier.balls = own;
    check(w <= 25, `a Snowball road is won ${w} times in 36 at a far higher pace (25 at most): its number does nothing`); } }

if (!PART) {
// 4. the card's picture draws every twist, with the player's car in it
for (const [q, world] of Object.keys(PACES).flatMap(w => [...singlesIn(w), ...doublesIn(w)].map(q => [q, w]))) { const calls = [], log = k => (...a) => calls.push([k, ...a]), ctx = new Proxy({}, { get: () => () => {}, set: () => true }); drawTwist(ctx, 440, 190, q.id, CARS[0], RIVALS, { car: log("car"), coin: log("coin"), box: log("box"), tank: log("tank") }, world);
  const me = calls.find(c => c[0] === "car" && c[5] === CARS[0]); check(me && me[2] - me[4] / 2 >= 0 && me[2] + me[4] / 2 <= 440 && me[3] <= 190, `${q.id}: the player's car is not in the picture`); }
for (const [w, r] of await Promise.all(Object.keys(PACES).map(w => new Promise(ok => { let out = ""; const p = spawn(process.execPath, [import.meta.filename, w]); p.stdout.on("data", d => out += d); p.stderr.on("data", d => out += d); p.on("close", () => { let r = null; try { r = JSON.parse(out); } catch { /* it stopped: shown below */ } ok([w, r || { bad: [out.slice(-600) || "it printed nothing"], n: 0, lines: [] }]); }); })))) { check(r.n > 0 || r.bad.length, `${w}: no races were checked`); n += r.n; failed += r.bad.length; for (const m of r.bad) console.log("  ✖ " + m); lines.push(...r.lines); }
} else { console.log(JSON.stringify({ bad: msgs, n, lines })); process.exit(0); }
console.log(failed ? `\n${failed} of ${n} crazy race checks FAILED` : `All ${n} crazy race checks passed (the newcomer wins ${lines.join(", ")} in 100)`); process.exit(failed ? 1 : 0);
