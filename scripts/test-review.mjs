// 🔎 Bugs a review of the code alone found (v1.76), each played out so it cannot come back, part of npm test:
//   node scripts/test-review.mjs
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: (o, k) => k in o ? o[k] : () => ({ addColorStop() {} }), set: (o, k, v) => (o[k] = v, true) }), width: 1, height: 1, style: {} }), hidden: false };
const { race, toyRace, runRace, pinRaces, STEP } = await import("./racebot.mjs"), { readFileSync } = await import("node:fs");
const { CARS, TRACKS } = await import("../src/data.js"), { rng } = await import("../src/physics-common.js"), { statsFor } = await import("../src/stats.js"), { isOut } = await import("../src/knock.js");
const { placeBlocks } = await import("../src/toy/view.js"), { placeEggs } = await import("../src/toy/jungle-view.js"), { Replay } = await import("../src/replay.js");
let n = 0, failed = 0; const check = (ok, msg) => { n++; if (!ok) { failed++; console.log("  ✖ " + msg); } }, T = id => TRACKS.find(t => t.id === id), car = id => CARS.find(c => c.id === id), ups = k => ({ engine: k, turbo: k, tires: k, magnet: k }), seed = k => { pinRaces(k); Math.random = rng(k * 131 + 7); };

{ // 🧱 a tower that was smashed is drawn until its blocks are gone, however fast the car leaves it (they stood still in the air)
  const up = toyRace.update, smash = toyRace.smash; let read = 0, left = 0;
  for (const k of [0, 3, 5]) { const M = new Map(), mesh = { setMatrixAt: (id, m) => M.set(id, m.elements.slice()), instanceMatrix: { clearUpdateRanges() {}, addUpdateRange() {} } }, hits = []; let all = true;
    toyRace.smash = function (b, c) { const r = smash.call(this, b, c); if (r && c === this.player) hits.push({ t: this.t, k: this.T.blocks.indexOf(b) }); return r; };
    toyRace.update = function (dt) { up.call(this, dt); placeBlocks(mesh, this.T, this.player.dist, this.t, all); all = false; for (const h of hits) if (!h.done && this.t - h.t > 1.2) { h.done = true; read++; const e = M.get(h.k * 2 + 1); left += Math.hypot(e[0], e[1], e[2]) > 0.05; } };
    seed(2); runRace(T("bedroom"), CARS.find(c => c.world === "toy"), ups(k), "normal", "good", {}, 0, null, false, null, null, null, { crazy: "blocks" }); }
  toyRace.update = up; toyRace.smash = smash; check(read > 100 && left === 0, `${left} of ${read} smashed towers still hang in the air 1.2 s later`);
}
{ // 💥 a car that is out of Last Car Out smashes no tower, and no egg hops for it
  const h = { sfx() {}, engine() {}, onFinish() {}, onPower() {} }, smash = toyRace.smash; let mine = 0, ghosts = 0, outs = 0;
  toyRace.smash = function (b, c) { const r = smash.call(this, b, c); if (r && c !== this.player) { mine++; ghosts += isOut(c); } return r; };
  for (let k = 1; k <= 4; k++) { seed(k); toyRace.hooks = h; toyRace.setup(T("kitchen"), "race", car("toyRacer"), statsFor(car("toyRacer"), ups(3), {}), { diff: "normal", knock: { diff: 15 }, crazy: "blocks" }); for (let q = 0; q < 6000 && toyRace.state !== "done"; q++) toyRace.update(STEP); outs += toyRace.rivals.filter(isOut).length; }
  toyRace.smash = smash; check(outs > 4 && mine > 40 && ghosts === 0, `${ghosts} of ${mine} towers were smashed by the ${outs} cars that were out`);
  const im = () => ({ setMatrixAt() {}, setColorAt() {}, instanceColor: {}, instanceMatrix: { clearUpdateRanges() {}, addUpdateRange() {} } }), ys = [], egg = { ...im(), setMatrixAt: (k, m) => ys.push(m.elements[13]) }, M = { skin: im(), face: im(), legs: im(), shell: im(), egg, dots: im() };
  seed(1); toyRace.setup(T("stampede"), "race", car("jeep"), statsFor(car("jeep"), ups(3), {}), { diff: "normal", crazy: "eggs" }); const E = toyRace.T, b = E.blocks[3], c = toyRace.rivals[0], at = d => { ys.length = 0; for (const r of toyRace.rivals) { r.dist = d; r.x = b.x; } placeEggs(M, E, toyRace, 1, true); return ys[3]; };
  const far = Math.ceil(1e7 / E.L) * E.L, still = at(b.s + E.L / 2), near = at(b.s), out = at(b.s - far); check(near > still + 1 && isOut(c) && Math.abs(out - still) < 1e-6, `an egg stands at ${still}, hops to ${near} for a car, and to ${out} for one that is out`);
}
{ // 🚀 on the tractor beam of a Stunt Show the tap on a full 🚀 is taken: "Turbo is filling up!" was wrong there
  seed(1); race.setup(T("crater"), "race", car("zippy"), statsFor(car("zippy"), ups(0), {}), { stunt: true }); race.state = "race"; const g = race.T.segs.findIndex(s => s.gap), p = race.player; race.count = 0; p.offset = 0; p.dist = (g - 1) * 200 - race.startZ; race.prevIdx = g - 1; p.speed = race.stats.maxSpeed * 0.3; let beam = 0, no = 0;
  for (let i = 0; i < 400; i++) { race.update(STEP); if (p.airT < 0 && p.air > 0) { beam++; race.nitro = 1; no += !race.useNitro(); } }
  check(beam > 20 && no === 0, `on the beam 🚀 said no in ${no} of ${beam} steps`);
}
{ // 🛞 a tire's spark is a line in the replay too
  seed(1); runRace(T("farm"), car("champX"), { ...ups(3), tires: 5 }, "normal", "good"); const sparks = race.tape.bits.filter(b => b.r === 0.011); check(sparks.length > 20 && sparks.every(b => b.streak), `${sparks.filter(b => !b.streak).length} of ${sparks.length} sparks are dots on the tape`);
  check(/r: q\.r, streak: q\.streak \}; \}\)/.test(readFileSync(new URL("../src/replay.js", import.meta.url), "utf8")) && !!Replay, "the replay drops the sparks' lines");
}
{ // screens: every result card starts with no word of an older race, a boss's card leaves through one door, and a race called off while 3D loads does not start
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8"), cards = main.split("\n").filter(l => /mode = "result"/.test(l)), at = main.split("\n");
  check(cards.length >= 4 && cards.every(l => { const i = at.indexOf(l); return /paintDareRow\(/.test(at.slice(i, i + 40).join("\n")); }), "a result card can keep the hat line of an older race");
  check((main.match(/\$\("bi-back"\)\.onclick = notYet;/g) || []).length === 2 && /function notYet\(\) \{[^\n]*menuDemo\(\)/.test(main), "Not yet leaves the finished race on");
  check(/w\.run === run && \[/.test(main) && /startRace\(w\.track\)/.test(main) && !/toyWaiting = true/.test(main), "a race called off while 3D loads starts by itself");
  check(/dataset\.car; if \(!id\) return; sfx\("click"\); openGarage\(id\)/.test(main), "a way into the Garage leaves its hat button unpainted");
  check(/whenStale\(\(\) => \{ if \(!document\.hidden\) location\.reload/.test(main) && /if \(!document\.hidden && stale\(\)\) location\.reload/.test(main), "a second copy of the game that is behind does not load the newer save");
}
console.log(failed ? `\n✖ ${failed} of ${n} review checks FAILED` : `All ${n} review checks passed`); process.exit(failed ? 1 : 0);
