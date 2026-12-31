// 📺 Checks for the Replay (v1.39, src/replay.js), part of npm test:
// 1. The classic road: every drawing call of the race's last seconds, frame by frame, is the drawing call the replay
//    makes at the same moment (places within half a pixel). Tracks with coins, boxes, rain, stars, pearls, ice.
// 2. 3D: every number the 3D view reads from the race is the same at the same moment, and the view reads nothing the
//    tape does not keep (read from the view's own source).
// 3. The window (5 real seconds before the line, 1 after), the blend between rows, the sounds, and the finished race
//    put back exactly.
//   node scripts/test-replay.mjs
import { readFileSync } from "node:fs";
globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 72; this.naturalHeight = 72; } };
const { Race } = await import("../src/engine.js");
const { ToyRace } = await import("../src/toy/race.js"), { BLOCKS } = await import("../src/toy/track.js");
const { Replay, REPLAY } = await import("../src/replay.js");
const { CARS, TRACKS, PACE } = await import("../src/data.js");
const { statsFor } = await import("../src/stats.js");

let fails = 0, checks = 0;
const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } };
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const W = 640, H = 360, STEP = PACE / 60;

/* a 2D context that writes down every call and every color */
function recorder() {
  let log = []; const props = { font: "10px sans-serif", globalAlpha: 1 };
  const grad = () => ({ addColorStop(o, c) { log.push("stop", o, c); } });
  const ctx = new Proxy({}, {
    get: (_, k) => k in props ? props[k] : k === "createLinearGradient" || k === "createRadialGradient" ? (...a) => { log.push(k, ...a); return grad(); } : k === "measureText" ? s => ({ width: String(s).length * 6 }) : (...a) => { log.push(k, ...a.map(v => typeof v === "object" ? "o" : v)); },
    set: (_, k, v) => { props[k] = v; log.push(k, typeof v === "object" ? "o" : v); return true; } });
  return { ctx, take: () => { const l = log; log = []; return l; } };
}
/* the first place two drawings differ, or null. Numbers inside a color or a font may differ in the last digit. */
function differ(a, b) {
  if (a.length !== b.length) { const i = a.findIndex((v, k) => v !== b[k] && !(typeof v === "number" && Math.abs(v - b[k]) < 0.5) && !(typeof v === "string" && typeof b[k] === "string" && /\d/.test(v))); return `${a.length} calls and ${b.length}, from call ${i}: ${a.slice(Math.max(0, i - 6), i + 12).join(",")} and ${b.slice(Math.max(0, i - 6), i + 12).join(",")}`; }
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue;
    if (typeof a[i] === "number" && typeof b[i] === "number" && Math.abs(a[i] - b[i]) < 0.5) continue;
    if (typeof a[i] === "string" && typeof b[i] === "string" && a[i].replace(/[\d.]+/g, "#") === b[i].replace(/[\d.]+/g, "#")) { const x = a[i].match(/[\d.]+/g) || [], y = b[i].match(/[\d.]+/g) || []; if (x.every((v, k) => Math.abs(v - y[k]) < 0.011)) continue; }
    return `call ${i} of ${a.length}: ${a.slice(Math.max(0, i - 14), i + 14).join(",")} and ${b.slice(Math.max(0, i - 14), i + 14).join(",")}`;
  }
  return null;
}
const real = Math.random;
/* one whole race by the kid bot, put near its end so it is short; shoot(race) is called after each step of the last seconds */
function drive(race, track, car, opts, unit, shoot, step = STEP) {
  const luck = seeded(4242), draw = f => { const keep = Math.random; Math.random = seeded(77); try { return f(); } finally { Math.random = keep; } };
  Math.random = luck;
  race.setup(track, "race", car, statsFor(car, { engine: 1, turbo: 1, tires: 1, magnet: 1 }, {}), { diff: "normal", ...opts });
  while (race.state === "countdown") race.update(1 / 60);
  if (race.rare) race.rare.from = race.T.segs.length - 330;   // its run is in the last seconds
  if (opts.miss) race.ice.cones.at(-1).at = race.finishDist / 200 - 90;   // 🍦 the last cone just before the line
  if (opts.zig) race.ice.scoops = race.ice.served = 9;   // 🐧 v1.82 a tall tower and left and right in turns, so one falls in the last seconds
  if (race.chest) race.chest.from = race.T.segs.length - 420;   // caught just before the line
  for (let i = 0; i < 200; i++) race.update(step);
  const jump = race.finishDist - race.player.dist - unit;   // everyone moves up together, about 9 seconds before the line
  for (const c of [race.player, ...race.rivals]) c.dist += jump;
  race.prevIdx = race.segAt ? race.segAt(race.player.dist).index : Math.floor((race.player.dist % race.T.L) / 0.5) % race.T.N;
  const frames = [];
  for (let n = 0; n < 6000 && !race.tape.ready; n++) {   // 🎢 v1.75 a stunt run flips in the last seconds
    const p = race.player; const stop = race.ice && race.ice.stops[race.ice.next], cone = race.ice && race.ice.cones[race.ice.cone];   // 🍦 v1.77 to the friends, or into the cones
    const to = race.chest ? race.chest.side * 0.5 : opts.miss ? (cone ? cone.x : 0) : stop ? stop.side * 0.7 : 0, room = race.chest || race.ice ? 0.15 : 0.5; race.input.left = p.offset > to + room; race.input.right = p.offset < to - room;
    if (opts.zig) { const d = Math.floor(n * step / (race.T.L ? 1.6 : 0.6)) % 2;   // (on a toy road until the wall)
      race.input.left = !d; race.input.right = !!d; }
    if (n % 90 === 0 || race.stunt && p.air > 0 && n % 30 === 0) race.useNitro(); if (!opts.quiet && n % 70 === 0) race.usePower(); if (!opts.quiet && n % 200 === 100) race.honk();
    race.update(step);
    if (race.popups.some(q => q.age > 0.999) || race.parts?.some(q => q.life < 1e-6)) { shoot(race); continue; }   // a word or a bit in its very last moment, clear by then
    frames.push({ t: race.t, shot: draw(() => shoot(race)) });
  }
  for (let i = 0; i < 400; i++) race.update(step);   // the race drives on behind the result card, as in the game
  return { frames, draw };
}
const hooks = () => { const h = { log: [], sfx(n) { h.log.push(n); }, engine() {}, onFinish() {}, onPower() {} }; return h; };
const everything = race => JSON.stringify([race, race.player, race.rivals].flat().map(o => Object.fromEntries(Object.entries(o).filter(([k, v]) => !["tape", "hooks", "T", "view", "drawn", "shown", "bySeg", "nearTwo", "tint", "bgBottom", "canvas", "ctx", "rivals", "player", "order"].includes(k) && typeof v !== "function"))))
  + JSON.stringify(race.T.segs ? race.T.segs.map(s => [s.coins.map(c => c.taken), s.boxes, s.starLap]) : [race.T.coins.map(c => c.taken), race.T.boxes.map(b => b.until)]);

// 1. the classic road, drawing call by drawing call
const RUNS = [["sunny", { weather: "rain" }], ["snow", { weather: "snow" }], ["crater"], ["crater", { stunt: true }], ["farm", { ice: true }], ["night", { ice: true, miss: true }], ["kelp", { ice: true }], ["reef", { ice: true, miss: true }], ["icecave", { ice: true }], ["penguins", { ice: true, zig: true }], ["meteor"], ["kelp"], ["icecave"], ["fair"], ["sunny", { trial: true, ghost: { t: 60, d: [0, 1e4, 2e4, 9e6], o: [0, 0, 0, 0], a: [0, 0, 0, 0] } }],
  ["snow", { pet: "bunny" }], ["crater", { pet: "puppy" }], ["farm", { rare: "deer" }], ["beach", { rare: "hotair" }], ["farm", { treasure: "carrot" }], ["farm", { crazy: "likecaves+turbo" }], ["bigcrater", { crazy: "likefair+tiny+stars" }], ["turtles", { crazy: "likedesert+bubbles" }], ["kelp", { crazy: "bubbles" }], ["frozenlake", { crazy: "balls" }], ["frozenlake", { crazy: "moon+tiny+balls" }], ["farm", { crazy: "giant+coins+moon" }]];   // 🔑 v1.57 the treasure chest, caught just before the line   // 🦌 v1.41 a rare friend running along at the end   // 🐾 v1.40 with a pet on the car: it cheers at the same moments
for (const [id, { pet = "", ...opts } = {}] of RUNS) {
  const car = { ...CARS[0], pet };
  const track = TRACKS.find(t => t.id === id); if (!track) { check(false, "no track " + id); continue; }
  const rec = recorder(), h = hooks(), race = new Race({ width: W, height: H, getContext: () => rec.ctx }, h);
  const shoot = r => { rec.take(); r.render(); return rec.take(); };
  const { frames, draw } = drive(race, track, car, opts, 5200 * 9 * PACE, shoot);
  check(race.tape.ready, `${id}: no tape after the finish`); if (!race.tape.ready) continue;
  const before = everything(race), marks = race.tape.marks.length;
  const rp = new Replay(race);
  check(Math.abs(rp.to - rp.from - (REPLAY.before + REPLAY.after)) < 2 * STEP, `${id}: the replay is ${((rp.to - rp.from) / PACE).toFixed(2)} real seconds long, not 6`);
  let n = 0, bad = null, friends = 0, chests = 0, gone = 0, turned = 0;
  for (const f of frames) {
    if (f.t < rp.from || f.t > rp.to) continue;
    rp.t = f.t; rp.seek(); n++; turned += race.player.flipA % 1 > 0.05;
    if (race.rare && race.drawn.friend) friends++;
    if (race.chest) { if (race.chest.taken) gone++; else if (race.chestNow()) chests++; }
    const d = differ(f.shot, draw(() => shoot(race))); if (d) { bad = `${(f.t - race.tape.finishT).toFixed(2)} s from the line, ${d}`; break; }
  }
  check(!bad, `${id}: the replay draws another picture at ${bad}`);
  if (opts.ice) { const keys = race.tape.marks.map(m => m.k); check(keys.includes(opts.miss ? "hit" : opts.zig ? "fellTo" : "got"), `${id}: no ${opts.miss ? "cone hit" : opts.zig ? "penguin that fell" : "friend served"} in the last seconds, so the replay shows nothing of the run`); }
  check(n > 150, `${id}: only ${n} frames were compared`);
  if (opts.stunt) check(turned > 30, `${id}: the car is mid-flip in only ${turned} of the replay's frames`);
  if (opts.rare) check(friends > 60, `${id}: the ${opts.rare} was drawn in only ${friends} of the replay's frames`);
  if (opts.treasure) check(chests > 30 && gone > 10, `${id}: the replay shows the chest running in ${chests} frames and caught in ${gone}`);
  rp.end();
  check(everything(race) === before, `${id}: the finished race was not put back as it was`);
  if (id === "sunny" && !opts.trial) check(marks > 0, "sunny: no coin or box in the last seconds, so the check says nothing about them");
  console.log(`  ${id.padEnd(9)} ${n} frames alike, ${marks} coins, boxes and stars, ${race.tape.bits.length} flying bits`);
}

// 2. 3D: the numbers the view reads
const src = readFileSync(new URL("../src/toy/view.js", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
const body = src.slice(src.indexOf("  draw(race) {"), src.indexOf("export const popupAlpha")) + readFileSync(new URL("../src/toy/jungle-view.js", import.meta.url), "utf8").replace(/\/\/.*$/gm, "").replace(/^[^]*export function placeVines/, "") + (readFileSync(new URL("../src/toy/jungle-view.js", import.meta.url), "utf8").match(/export function (placeHerd|placeWild)[^]*?\n}\n/g) || []).join("") + readFileSync(new URL("../src/toy/track.js", import.meta.url), "utf8").match(/swingAt = .*/)[0];   // 🦕 M8: the vines' picture reads the race too
const reads = (re) => [...new Set([...body.matchAll(re)].map(m => m[1]))];
const raceReads = reads(/\brace\.(\w+)/g), playerReads = reads(/\bp\.(\w+)/g), rivalReads = reads(/\bc\.(\w+)/g);
const probe = new ToyRace(null, hooks()), F = probe.tape.f, has = (g, k) => F[g].some(([n]) => n === k);
const STILL = { race: ["T", "player", "rivals", "popups", "ghostAt", "popup", "bounceAt", "rare", "raceSeq", "chase", "mySize", "rivalSize", "ice"], player: [], rival: ["big", "def", "mood", "week", "dare", "taken", "s", "x", "h", "i"] };   // the same all race, or kept as marks and births
for (const [g, list] of [["race", raceReads], ["player", playerReads], ["rival", rivalReads]]) for (const k of list) check(has(g, k) || STILL[g].includes(k), `the 3D view reads ${g}.${k}, which the tape does not keep`);
check(raceReads.length > 8 && playerReads.length > 6 && rivalReads.length > 6, "the view's source was not read");
for (const [id, opts = {}] of [["bedroom"], ["blocks", { ice: true }], ["kitchen", { ice: true, zig: true }], ["toybox", { stunt: true }], ["storm"], ["bounce"], ["vines"], ["logs"], ["volcano"], ["kitchen", { crazy: "blocks" }], ["kitchen", { crazy: "blocks", quiet: true }], ["grandprix", { crazy: "pillows" }], ["windy", { crazy: "balloons" }], ["rainbow", { crazy: "rainbows" }], ["stampede", { crazy: "eggs" }], ["logs", { crazy: "vines" }]]) {   // 🧱 v1.64 smashed towers
  const track = TRACKS.find(t => t.id === id); if (!track) { check(false, "no track " + id); continue; }
  const race = new ToyRace(null, hooks());
  const shoot = r => [...F.race.map(([n]) => r[n]), ...F.player.map(([n]) => r.player[n]), ...r.rivals.flatMap(c => F.rival.map(([n]) => c[n])), JSON.stringify(r.bounceAt), r.T.coins.map(c => +c.taken).join(""), r.T.boxes.map(b => b.until.map(u => u > r.t)).join(), JSON.stringify((r.T.blocks || []).map(b => r.t - b.hitAt < BLOCKS.back && [b.hitAt, b.dir, b.v])), ...(r.ice ? [r.ice.scoops, r.ice.fellTo, r.t - r.ice.fellAt < 1 ? r.ice.fellAt : -9, r.ice.stops.map(s => s.got).join(), r.ice.stops.map(s => s.got === 1 && r.t - s.when < 1 ? s.when : 0).join()] : []), ...r.popups.flatMap(q => [q.text, q.color, q.x, q.age])];   // 🧸 v1.83 what bear-view.js draws from
  const { frames, draw } = drive(race, track, CARS.find(c => c.id === "toyRacer"), opts, 60 * 9 * PACE, shoot);
  check(race.tape.ready, `${id}: no tape after the finish`); if (!race.tape.ready) continue;
  if (opts.ice) { const keys = race.tape.marks.map(m => m.k); check(keys.includes(opts.zig ? "fellTo" : "got"), `${id}: no teddy ${opts.zig ? "knocked off" : "passed"} in the last seconds, so the replay shows nothing of the run`); }
  const before = everything(race), marks = race.tape.marks.length, rp = new Replay(race); let n = 0, bad = null;
  for (const f of frames) {
    if (f.t < rp.from || f.t > rp.to) continue;
    rp.t = f.t; rp.seek(); n++;
    const now = draw(() => shoot(race)), i = f.shot.length !== now.length ? 0 : now.findIndex((v, k) => typeof v === "number" ? !(Math.abs(v - f.shot[k]) < 1e-6 || Number.isNaN(v)) : v !== f.shot[k] && !(v == null && f.shot[k] == null) && !(v === false && !f.shot[k]));
    if (f.shot.length !== now.length || i >= 0) { bad = `${(f.t - race.tape.finishT).toFixed(2)} s from the line: ${String(f.shot[i]).slice(0, 60)} and ${String(now[i]).slice(0, 60)} (number ${i})`; break; }
  }
  check(!bad, `${id}: the replay shows another race at ${bad}`); check(n > 150, `${id}: only ${n} frames were compared`);
  rp.end(); check(everything(race) === before, `${id}: the finished race was not put back as it was`);
  console.log(`  ${id.padEnd(9)} ${n} moments alike, ${marks} coins, boxes and clouds`);
}

// 3. the clock, the blend and the sounds
{ const car = CARS[0];
  const h = hooks(), rec = recorder(), race = new Race({ width: W, height: H, getContext: () => rec.ctx }, h);
  drive(race, TRACKS.find(t => t.id === "sunny"), car, {}, 5200 * 9 * PACE, () => 0, PACE / 120);   // a 120 Hz screen
  const T = race.tape, heard = T.sounds.filter(s => s.t >= T.from).map(s => s.name), rp = new Replay(race), got = [];
  let frames = 1, last = race.player.dist, worst = 0, back = 0; const even = [];
  while (rp.tick(1 / 144, n => got.push(n))) { frames++; const d = race.player.dist - last; last = race.player.dist; if (d < 0) back++; even.push(d); worst = Math.max(worst, race.player.speed ? d / (race.player.speed * PACE / 144) : 0); }
  check(Math.abs(frames / 144 - 6) < 0.05, `the replay ran ${(frames / 144).toFixed(2)} real seconds on a 144 Hz screen, not 6`);
  check(!back && worst < 1.3 && even.every(d => d > 0), `the car hops in the replay: ${back} steps back, the biggest step ${worst.toFixed(2)} times its speed`);
  check(got.join() === heard.join() && got.length > 0, `the replay sounded ${got.length} of ${heard.length} sounds`);
  rp.end();
  check(h.log.length > 0, "the race's own sounds went missing");
  const twice = new Replay(race); check(twice.from === rp.from, "a second replay starts somewhere else"); twice.end();
  race.tape.pops.push({ from: 0, at: rp.from, text: "+5", color: "#fff", x: 0 }); const shows = o => { const r = new Replay(race, o), v = race.popups.some(q => q.text === "+5"); r.end(); return v; };
  check(shows() && !shows({ coins: false }), "a replay that leaves out the coin words shows one, or they were never on the tape");
  const third = new Replay(race); for (let i = 0; i < 400; i++) third.tick(1 / 60);   // with nobody listening to its sounds (it once never came back)
  check(third.part === 1, "a silent replay does not reach its end"); third.end();
  race.setup(TRACKS[0], "demo", car, statsFor(car, { engine: 0, turbo: 0, tires: 0, magnet: 0 }, {})); for (let i = 0; i < 50; i++) race.update(STEP);
  check(!race.tape.ready && race.tape.n === 0, "Main Street's demo drive keeps a tape");
  let threw = false; try { new Replay(race); } catch (e) { threw = true; } check(threw, "a race with no finish can be replayed");
}
Math.random = real;
console.log(fails ? `\n✖ ${fails} of ${checks} replay checks failed` : `All ${checks} replay checks passed`);
process.exit(fails ? 1 : 0);
