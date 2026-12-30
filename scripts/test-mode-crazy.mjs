// 💥 🚚 Checks for the crazy races of Last Car Out and the Coin Truck (v1.74, src/mode-crazy.js), part of npm test:
//   - no twist before a mode's last prize, then a new one after each win, the same one after a loss, for each world on its own
//   - the marks, the Museum and the count of new things; an old save with many wins starts with every twist to win
//   - both engines: the lines, the truck and its bumps work with every twist, on its road and at its size, and the level (not a crazy race's pace) says how fast the rivals are
//   - the pictures have the player's car, and the truck or the sign
//   node scripts/test-mode-crazy.mjs
globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 72; } };
const { CARS, RESEARCH, TRACKS, WORLDS, PAINTS } = await import("../src/data.js"), M = await import("../src/mode-crazy.js"), { chaseReward, knockReward, modePrize, raceReward, trackPrize } = await import("../src/rules.js"), { newCount } = await import("../src/surprise.js");
const { race, toyRace, pinRaces, runRace } = await import("./racebot.mjs"), { statsFor } = await import("../src/stats.js"), { twistOf } = await import("../src/crazy.js"), { SCENE, drawModeTwist } = await import("../src/boss-scene.js"), { levelDiff, knockLevel } = await import("../src/knock.js"), { CHASE, chaseLevel, truckDef } = await import("../src/chase.js"), { rng } = await import("../src/physics-common.js"), { RIVALS } = await import("../src/data.js");
let bad = 0, n = 0; const check = (ok, msg) => { n++; if (!ok) { bad++; console.log("  ✖ " + msg); } };
const save = o => ({ coins: 0, owned: ["zippy"], car: "zippy", paints: ["stock"], stickers: ["none"], horns: ["classic"], hats: [], pets: [], rank: 50, bosses: {}, museum: [], chipLog: {}, research: {}, best: {}, bestD: {}, opened: {}, dirt: {}, days: {}, history: [], races: 0, wins: 0, stats: {}, school: { boosts: [] }, book: { got: [] },
  knock: { lvl: 20, best: 20, wins: 0, races: 0, crazy: {} }, chase: { lvl: 20, best: 20, wins: 0, races: 0, crazy: {} }, ...o });
const DAY = { day: "2027-01-01" }, run = (S, m, t, won) => m === "knock" ? knockReward(S, t, { place: won ? 1 : 4, coins: 0, stats: {} }, DAY) : chaseReward(S, t, { place: won ? 1 : 2, bumps: won ? 5 : 2, coins: 0, stats: {} }, DAY);
for (const mode of ["knock", "chase"]) {
  const S = save(), sunny = TRACKS.find(t => t.id === "sunny");
  for (let k = 0; k < M.CRAZY_FROM[mode]; k++) { check(M.modeTwist(S, mode, "earth") === null, `${mode}: crazy after ${k} wins, before its last prize`); const w = run(S, mode, sunny, true); check(!w.twist && !w.fresh, `${mode}: plain win ${k + 1} counts as a crazy one`); }
  check(S.paints.includes(PAINTS.find(p => p[mode]).id), `${mode}: crazy before its paint is won`);
  for (const w of WORLDS) {
    const t = TRACKS.find(q => q.world === w.id), all = M.modeTwists(w.id).map(q => q.id), seen = [];
    check(all.length >= 6 && new Set(all).size === all.length, `${mode} ${w.id} has ${all.length} twists`);
    for (let k = 0; k < all.length; k++) {
      const id = M.modeTwist(S, mode, w.id), lost = run(S, mode, t, false); check(id && !seen.includes(id), `${mode} ${w.id}: race ${k + 1} is ${id}, met before`); check(lost.twist === id && !lost.fresh && M.modeTwist(S, mode, w.id) === id, `${mode} ${w.id}: a lost race changes the twist`); seen.push(id);
      const news = newCount(S), got = run(S, mode, t, true); check(got.twist === id && got.fresh && M.modeBeaten(S, mode, w.id) === k + 1 && newCount(S) === news + 1, `${mode} ${w.id}: ${id} is not one more won`);
    }
    const news = newCount(S), again = run(S, mode, t, true); check(again.twist === all[0] && !again.fresh && M.modeBeaten(S, mode, w.id) === all.length && newCount(S) === news, `${mode} ${w.id}: with every twist won they do not start over`);
    check(S.museum.filter(e => e.text.startsWith(mode === "knock" ? "Won every crazy" : "Caught every crazy") && e.text.endsWith(w.name)).length === 1, `${mode} ${w.id}: the Museum does not have the full set once`);
  }
  const old = save(); old[mode] = { lvl: 9, best: 9, wins: 200, races: 400 }; check(M.modeTwist(old, mode, "moon") === M.modeTwists("moon")[0].id && M.modeBeaten(old, mode, "moon") === 0, `${mode}: a save from before with 200 wins has twists won`);
  // the level stays the level: a twist worth nothing changes no speed, and one with a number is harder by that many levels
  { const lvl = (mode === "knock" ? knockLevel : chaseLevel)(old); check(M.modeDiff(old, mode, "moon") === levelDiff(lvl), `${mode}: a twist with no number changes how hard the level is`);
    const [w, id, e] = mode === "knock" ? ["toy", "blocks", 8] : ["glacier", "moon", -7.2]; old[mode].crazy = { [w]: M.modeTwists(w).findIndex(q => q.id === id) }; old[mode].lvl = 40; check(M.EASE[mode][w][id] === e && Math.abs(M.modeDiff(old, mode, w) - levelDiff(40 + e)) < 1e-9, `${mode}: ${id} is not ${e} levels`); old[mode].lvl = 1; check(M.modeDiff(old, mode, w) >= 0, `${mode}: a level under the first one`); }
  for (const [w, o] of Object.entries(M.EASE[mode])) for (const id of Object.keys(o)) check(M.modeTwists(w).some(q => q.id === id), `${mode}: a number for ${id}, which ${w} does not have`);
}
// the coins a card promises are the ones a win pays, with the Coin Boost of the Lab
for (const boost of [0, 10]) for (const mode of ["knock", "chase"]) { const S = save({ research: { coinBoost: boost } }), said = modePrize(S, mode); check(run(S, mode, TRACKS[0], true).prize === said && S.coins === said, `${mode}: the card says ${said} and the win pays ${S.coins} (Coin Boost ${boost})`); }
{ const S = save({ research: { coinBoost: 10 }, stars: {}, mastery: {}, chips: 0 }), said = trackPrize(S, TRACKS[0], "normal"), w = raceReward(S, TRACKS[0], { place: 1, coins: 0, stats: {} }, { diff: "normal", ...DAY }); check(w.prize === said && said > trackPrize(save(), TRACKS[0], "normal"), `the track's card says ${said} and the win pays ${w.prize}`); }
// the races, on both engines
const car = CARS.find(c => c.id === "champX"), ups = { engine: 5, turbo: 5, tires: 5, magnet: 3 }, lab = Object.fromEntries(RESEARCH.filter(r => r.id !== "autoSteer").map(r => [r.id, r.max])), me = { ...CARS[0], body: "#123456" };
for (const w of WORLDS) {
  const t = TRACKS.find(q => q.world === w.id), eng = w.nextGen ? toyRace : race, V = eng === race ? "offset" : "x";
  for (const q of M.modeTwists(w.id)) for (const mode of ["knock", "chase"]) {
    const name = `${mode} ${w.id} ${q.id}`, opts = c => ({ diff: "normal", [mode]: { diff: 1 }, crazy: c }), set = c => { pinRaces(4); Math.random = rng(5); eng.hooks = { sfx() {}, engine() {}, onFinish() {} }; eng.setup(t, "race", car, statsFor(car, ups, lab), opts(c)); };
    set(null); const plain = eng.rivals.map(c => c.base).join(); set(q.id);
    check(eng.rivals.map(c => c.base).join() === plain, `${name}: the twist changes how fast the level's rivals are`);
    check(eng.crazy?.id === q.id && (mode === "knock" ? eng.rivals.length === 5 && !!eng.knock : eng.rivals.length === 1 && eng.rivals[0].truck), `${name}: not this mode's race with the twist`);
    if (q.rival) check(q.rival > 1 ? eng.rivalSize > 1.5 : eng.rivalSize < 0.8, `${name}: the rivals are ${eng.rivalSize} big`);
    if (mode === "chase") {   // the truck is hit as wide as it is drawn
      const reach = d => { set(q.id); eng.state = "race"; const p = eng.player, c = eng.rivals[0], u = eng.chase.u; p.dist = 60 * u; p.speed = c.speed = 1; c.dist = p.dist + 0.2 * u; p[V] = 0; c[V] = c.lane = d; c.laneT = 9; eng.update(1e-4); return eng.chase.bumps === 1; }, k = V === "x" ? 2 : 0.43, size = (eng.mySize + eng.rivalSize) / 2;
      check(reach(0) && reach(k * size * 0.95) && !reach(k * size * 1.08), `${name}: the truck is not hit at the size it is drawn`);
    }
    // a whole race ends, with every car's place
    Math.random = rng(7); pinRaces(9); const r = runRace(t, car, ups, "normal", "kid", lab, 0, null, false, null, null, null, { [mode]: { diff: 9 }, crazy: q.id });
    check(r.time < 200 && r.standings?.length === (mode === "knock" ? 6 : 2) && new Set(r.standings).size === r.standings.length && r.standings[r.place - 1] === 0, `${name}: the race did not end with every place (${r.time.toFixed(0)} s, ${r.standings})`);
    if (mode === "chase") check(r.bumps >= 0 && (r.place === 1) === (r.bumps === CHASE.bumps), `${name}: place ${r.place} with ${r.bumps} bumps`);
    if (q.road === "boxes") { set(q.id); const got = new Set(); let had = null; for (let k = 0; k < 9000 && got.size < 4 && !eng.player.finished; k++) { eng.update(1 / 80); if (eng.power && !had) { const word = eng.popups.at(-1)?.text; check(/^GOT [A-Z ]+!$/.test(word || ""), `${name}: a box with ${eng.power} says ${word}`); got.add(eng.power); eng.usePower(); check(!eng.popups.some(p => /^GOT /.test(p.text)), `${name}: the box's word stays under the power's own`); } had = eng.power; } check(got.size > 1, `${name}: only ${got.size} kinds of box read`); }   // what a box gave is named
    // the picture
    let nan = 0; const colors = [], ctx = new Proxy({ font: "10px x", canvas: { width: SCENE.w, height: SCENE.h } }, { get: (o, k) => k in o ? o[k] : (...a) => { if (a.some(v => typeof v === "number" && !Number.isFinite(v))) nan++; if (/^create/.test(k)) return { addColorStop: (_, c) => colors.push(c) }; if (k === "measureText") return { width: 5 }; }, set: (o, k, v) => { o[k] = v; if (k === "fillStyle") colors.push(v); return true; } });
    drawModeTwist(ctx, SCENE.w, SCENE.h, mode, q.id, { track: t, me, rivals: RIVALS.map(c => ({ ...c, body: "#654321" })), truck: { ...truckDef(), body: "#654321" } });
    check(!nan && colors.includes("#123456") && colors.includes("#654321"), `${name}: a car is not in the picture`); if (mode === "knock") check(colors.includes("#e8262b"), `${name}: the sign is not in the picture`);
    const words = M.modeWords(mode, q.id); check(words.name && words.say && words.word && (mode === "knock" || !/rival|them/i.test(words.name + words.say + words.word)), `${name} says "${words.name} ${words.say}" of one truck`);
  }
}
check(M.modeWords("chase", null) == null, "words for no twist");
if (bad) { console.log(`✖ ${bad} of ${n} checks of the crazy modes failed`); process.exit(1); }
console.log(`All ${n} checks of the crazy modes passed`);
