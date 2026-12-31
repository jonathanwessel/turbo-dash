// 🎩 Checks for the funny hats (v1.60, src/hats.js), part of npm test:
// 1. when a rival brings a hat, which rival, and that every hat can be won, on an older save too
// 2. winning it is finishing ahead of that rival, and nothing else
// 3. a race is step for step the same with and without one, on both engines, and only that rival wears it
// 4. each hat's drawing stands on the roof, inside its sheet, and a car that wears one still fits its picture
import { readFileSync } from "node:fs";
import { DARE, DARES, HATS, HAT_TALL, dareFor, dareResult, drawHat, wearHat } from "../src/hats.js";
import { BONUS_TRACKS, CARS, RIVALS, TRACKS } from "../src/data.js";
import { newCount, surpriseAfter, surpriseBefore, takeSurprise } from "../src/surprise.js";
import { carFit, hatTop } from "../src/draw.js";
import { runRace, pinRaces, race as classic, toyRace } from "./racebot.mjs";
let failed = 0, n = 0; const check = (ok, msg) => { n++; if (!ok) { failed++; console.log("  ✖ " + msg); } };
const T = id => TRACKS.find(t => t.id === id), farm = T("farm");
const save = (o = {}) => ({ rank: DARE.rank, races: 200, owned: ["zippy"], car: "zippy", pets: [], paints: ["stock"], stickers: ["none"], horns: ["classic"], hats: [], hat: "", dareLost: 0, book: { got: [], fresh: [] }, best: {}, bestD: {}, bosses: {}, opened: {}, research: {}, gifts: { n: 0, quiet: DARE.quiet }, ...o });

// 1. when, and who
check(new Set(HATS.map(h => h.id)).size === HATS.length && new Set(HATS.map(h => h.name)).size === HATS.length && HATS.every(h => h.name.length <= 14), "a hat is in the list twice, or its name is long");
check(dareFor(farm, save())?.hat === HATS[0].id, "no dare when one is due");
check(!dareFor(farm, save({ rank: DARE.rank - 1 })) && !dareFor(farm, save({ gifts: { n: 0, quiet: DARE.quiet - 1 } })), "a dare before its rank, or right after something new");
check(!dareFor(farm, save(), { rare: "deer" }) && !dareFor(farm, save(), { treasure: "kite" }) && !dareFor({ ...farm, built: true }, save()), "a dare beside a rare friend or a treasure chest, or on a built track");
check(["crater", "kelp", "bedroom", "rainbow", "vines"].every(id => T(id) && dareFor(T(id), save({ rank: 50 }))) && dareFor(BONUS_TRACKS[0], save()), "no dare in some world");
check(!dareFor(farm, save({ hats: DARES.map(h => h.id) })) && !HATS.some(h => (h.ice || h.fish || h.chick || h.bear) && DARES.includes(h)) && DARES.length === 18, "a dare with every hat won, or for a hat of the Ice Cream shop or the sea");
check(JSON.stringify(dareFor(farm, save({ hats: ["cone", "party"] }))) === JSON.stringify(dareFor(farm, save({ hats: ["party"] }))), "a hat of the Ice Cream shop moves the rivals' turns");
for (let k = 0; k < DARES.length; k++) for (let w = 0; w < 5; w++) for (const dareLost of [0, 1, 6]) {
  const d = dareFor(farm, save({ hats: DARES.slice(0, k).map(h => h.id), dareLost }), { week: { i: w } });
  check(d.hat === DARES[k].id && d.i !== w && RIVALS[d.i], `hat ${k} with rival of the week ${w} went to rival ${d.i}`); if (dareLost) check(d.i >= 3, "after a lost dare the hat is still on a fast rival");
}
check(new Set(DARES.map((_, k) => dareFor(farm, save({ hats: DARES.slice(0, k).map(h => h.id) })).i)).size === 5, "some rival never brings a hat");
{ // played on: every hat comes, never two dares closer than the quiet races between them, and an older save past every rank finds them too
  for (const rank of [DARE.rank, 50]) { const S = save({ rank, gifts: { n: 0, quiet: 0 } }); S.gifts.n = newCount(S); let last = -99, won = 0, k = 0;
    for (; k < 400 && S.hats.length < DARES.length; k++) { surpriseBefore(S); const d = dareFor(farm, S); S.races++; if (d) { check(k - last > DARE.quiet, "two hats too close together"); dareResult(S, d, [0, 1, 2, 3, 4, 5]); last = k; won++; } const g = surpriseAfter(S); if (g) takeSurprise(S, g); }
    check(won === DARES.length, `at Rank ${rank} only ${won} of ${DARES.length} hats came in ${k} races`); }
}
// 2. won and lost
{ const S = save(), d = { hat: "party", i: 2 };
  check(!dareResult(S, d, [3, 0, 1, 2, 4, 5]) && !S.hats.length && S.dareLost === 1, "a hat won from behind"); check(!dareResult(S, d, [1, 2, 3, 4, 5]) && S.dareLost === 2, "a hat won by a car that is not in the finish");
  check(dareResult(S, d, [1, 2, 4, 0, 3, 5]) && S.hats.join() === "party" && S.dareLost === 0 && S.hat === "", "4th and ahead of the rival is not enough, or the hat went on by itself"); dareResult(S, d, [0, 1, 2, 3, 4, 5]); check(S.hats.length === 1, "one hat twice");
  check(!wearHat(S, "crown") && S.hat === "" && wearHat(S, "party") && S.hat === "party" && wearHat(S, "party") && S.hat === "", "a hat goes on that is not the player's, or does not come off"); }
// 3. the same race with and without
const real = Math.random, seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647, car = CARS[0], ups = { engine: 3, turbo: 3, tires: 3, magnet: 0 };
for (const id of ["farm", "bedroom"]) for (const i of [0, 4]) {
  const go = dare => { Math.random = seeded(77); pinRaces(5); const r = runRace(T(id), car, ups, "normal", "good", {}, 0, null, false, null, null, null, { dare }); Math.random = real; return r; };
  const race = id === "farm" ? classic : toyRace, a = go(null); check(!race.dare && race.rivals.every(c => !c.def.hat), `${id}: a hat with no dare`);
  // 3D: a word's place on the screen takes one random number, so the words are left out by a random stream of their own
  const pop = race.popup; race.popup = function (...q) { const m = Math.random; Math.random = seeded(5); pop.apply(this, q); Math.random = m; }; const a2 = go(null), b = go({ hat: "crown", i }); delete race.popup; void a;
  check(a2.time === b.time && a2.place === b.place && a2.coins === b.coins && a2.standings.join() === b.standings.join(), `${id}: the race is not the same with a hat in it (${a2.time} and ${b.time})`);
  check(race.rivals.every((c, k) => (c.def.hat === "crown") === (k === i) && !!c.dare === (k === i)) && RIVALS.every(r => !r.hat), `${id}: the wrong rival wears the hat, or it stays on after the race`);
  if (b.standings.indexOf(0) < b.standings.indexOf(i + 1)) check(race.dare.past, `${id}: the car passed ${RIVALS[i].name} and no word said so`);
}
{ // one car to chase: the rival of the week keeps its boost and shows no target in a race with a hat (both engines ask race.dare)
  const src = f => readFileSync(new URL("../src/" + f, import.meta.url), "utf8"); check(/c\.week && !this\.dare/.test(src("engine.js")) && /c\.week && !race\.dare/.test(src("toy/view.js")), "a target and a hat mark in one race"); }
// 4. the drawing
function box(draw) {
  let m = [1, 0, 0, 1, 0, 0], out = [], sheet = []; const st = [], pt = (x, y) => { out.push([m[0] * x + m[4], m[3] * y + m[5]]); };
  const c = new Proxy({}, { set: () => true, get: (_, k) => ({ save: () => st.push(m), restore: () => { m = st.pop(); }, translate: (x, y) => { m = [m[0], 0, 0, m[3], m[4] + m[0] * x, m[5] + m[3] * y]; }, scale: (x, y) => { m = [m[0] * x, 0, 0, m[3] * y, m[4], m[5]]; }, moveTo: pt, lineTo: pt, quadraticCurveTo: (a, b, x, y) => pt(x, y),
    ellipse: (x, y, rx, ry, r, a0, a1) => { for (let i = 0; i <= 16; i++) { const q = a0 + (a1 - a0) * i / 16, u = Math.cos(q) * rx, v = Math.sin(q) * ry; pt(x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r)); } } })[k] || (() => {}) });
  draw(c); void sheet; return { x: Math.max(...out.map(p => Math.abs(p[0]))), top: -Math.min(...out.map(p => p[1])), low: Math.max(...out.map(p => p[1])), n: out.length };
}
let tall = 0;
for (const h of HATS) { const all = []; for (let t = 0; t < 3; t += 0.07) all.push(box(c => drawHat(c, 0, 0, 100, h.id, t)));
  const m = k => Math.max(...all.map(q => q[k])), b = { x: m("x"), top: m("top"), low: m("low"), n: Math.min(...all.map(q => q.n)) }; tall = Math.max(tall, b.top); check(b.n > 20 && b.x <= 52 && b.low <= 4 && b.low >= -6 && b.top >= 45 && b.top <= HAT_TALL * 100, `${h.name}: ${b.x.toFixed(0)} to a side, ${b.low.toFixed(0)} under the roof and ${b.top.toFixed(0)} tall (52, 4 and ${HAT_TALL * 100} at most)`); }
for (const c of CARS) for (const pet of ["", "bunny"]) { const def = { ...c, hat: "wizard", pet }, w = carFit({ canvas: { width: 240, height: 140 } }, 120, 134, 168, def); check(w > 40 && w * hatTop(def) <= 134, `${c.name}${pet && " with a pet"}: its hat leaves the picture (${w.toFixed(0)} wide)`); }
console.log(failed ? `\n${failed} of ${n} hat checks FAILED` : `All ${n} hat checks passed (the tallest ${tall.toFixed(0)} of ${HAT_TALL * 100})`); process.exit(failed ? 1 : 0);
