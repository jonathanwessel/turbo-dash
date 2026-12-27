// Physics test: the race engines, headless, with a seeded random so every run is the same.
//   npm test   (runs this after the save test)
// Each check sets up a small situation on a real track (or plays whole bot races) and checks what the car does.
let seed = 12345;
Math.random = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const { Race, buildTrack, SEG, BASE_MAX, CAR_W, RAIL_IN } = await import("../src/engine.js");
const { statsFor } = await import("../src/stats.js");
const { CARS, TRACKS } = await import("../src/data.js");
const { runRace, race: botRace } = await import("./racebot.mjs");

let failed = 0, passed = 0;
const check = (name, ok, msg) => { if (ok) passed++; else { failed++; console.log(`  ✖ ${name}: ${msg}`); } };
const zippy = CARS[0], NO_UPS = { engine: 0, turbo: 0, tires: 0, magnet: 0 }, UPS = { engine: 3, turbo: 3, tires: 3, magnet: 0 };
const track = id => TRACKS.find(t => t.id === id);
const STEP = 1 / 60;

/* a race already running, on a quiet stretch: every rival parked far behind except the ones a check moves in */
function scene(trackId, { ups = UPS, from = 0 } = {}) {
  const r = new Race({ getContext: () => null, width: 1, height: 1 }, { sfx: n => r.sounds.push(n), engine() {}, onFinish() {} });
  r.sounds = [];
  r.setup(track(trackId), "race", zippy, statsFor(zippy, ups, {}), { diff: "normal" });
  r.state = "race"; r.count = 0;
  for (const c of r.rivals) { c.dist = -1e7; c.speed = 0; c.base = 0; c.offset = c.lane = 0.8; }
  const p = r.player; p.dist = from; p.offset = 0; p.speed = r.stats.maxSpeed; r.prevIdx = r.segAt(p.dist).index;
  return r;
}
/* a straight stretch of n segments (no rails, ramps, gaps, pads or finish line; hills are fine) */
function quietStretch(trackId, n = 70) {
  const T = buildTrack(track(trackId)), segs = T.segs;
  for (let i = 40; i < segs.length - n; i++) {
    const run = segs.slice(i, i + n);
    if (run.every(s => Math.abs(s.curve) < 0.01 && !s.rail && !s.ramp && !s.gap && s.boost === null && !s.finish))
      return (i + 2) * SEG - (15 * SEG + SEG * 0.5);   // as a race distance (START = 15)
  }
  throw new Error("no quiet stretch on " + trackId);
}
const run = (r, sec, each) => { for (let t = 0; t < sec; t += STEP) { r.update(STEP); each?.(r); } };

/* ---------- 🐢 rivals far ahead wait for a player on the road, not for one on the grass (v1.13) ---------- */
{
  const at = quietStretch("sunny"), speedAfter = grass => {
    const r = scene("sunny", { from: at }), c = r.rivals[0], top = r.stats.maxSpeed;
    Object.assign(c, { dist: at + 90 * SEG, offset: 0, lane: 0, speed: top, base: top, laneT: 99 });
    run(r, 2, () => { if (grass) r.player.offset = 1.4; });
    return c.speed / top;
  };
  const road = speedAfter(false), wild = speedAfter(true);
  check("rivals ease off for a player on the road", road < 0.97, `rival at ${road.toFixed(3)} of its speed`);
  check("rivals don't wait for a player on the grass", wild > 0.99, `rival at ${wild.toFixed(3)} of its speed`);
}

/* ---------- 💨 drafting ---------- */
{
  const at = quietStretch("sunny"), top = scene("sunny").stats.maxSpeed;
  const alone = scene("sunny", { from: at }); run(alone, 1.2);
  const behind = scene("sunny", { from: at }), c = behind.rivals[0];
  Object.assign(c, { dist: at + 5 * SEG, offset: 0, lane: 0, speed: top, base: top * 1.08, laneT: 99 });
  behind.raceTime = 2; run(behind, 1.2);
  check("draft", behind.drafting && behind.player.speed > alone.player.speed * 1.02, `behind a rival ${Math.round(behind.player.speed)} vs alone ${Math.round(alone.player.speed)} (drafting ${behind.drafting})`);
  check("draft popup + sound", behind.sounds.includes("draft") && behind.popups.some(q => /DRAFT/.test(q.text)) || behind.draftShown, "no draft sound/popup");
  // v1.44: not in the race's first moment, where the word lay over GO!
  const early = scene("sunny", { from: at }), c0 = early.rivals[0];
  Object.assign(c0, { dist: at + 5 * SEG, offset: 0, lane: 0, speed: top, base: top * 1.08, laneT: 99 });
  early.raceTime = 0; run(early, 0.8);
  check("no DRAFT word over GO!", early.drafting && !early.draftShown, `drafting ${early.drafting}, word shown ${early.draftShown}`);
  const side = scene("sunny", { from: at }), c2 = side.rivals[0];
  Object.assign(c2, { dist: at + 5 * SEG, offset: 0.6, lane: 0.6, speed: top, base: top * 1.08, laneT: 99 });
  run(side, 1.2);
  check("no draft off to the side", !side.drafting && Math.abs(side.player.speed - alone.player.speed) < 1, `drafted from the next lane (${Math.round(side.player.speed)})`);
  const far = scene("sunny", { from: at }), c3 = far.rivals[0];
  Object.assign(c3, { dist: at + 14 * SEG, offset: 0, lane: 0, speed: top * 1.1, base: top * 1.1, laneT: 99 });
  run(far, 1.2);
  check("no draft far behind", !far.drafting, "drafted 14 segments back");
}

/* ---------- 🤝 softer bumps ---------- */
{
  const at = quietStretch("beach");
  for (const steerIn of [false, true]) {
    const r = scene("beach", { from: at }), p = r.player, c = r.rivals[0];
    p.speed = c.speed = BASE_MAX * 0.8; Object.assign(c, { dist: at + 0.2 * SEG, offset: -0.1, lane: -0.1, base: BASE_MAX * 0.8, laneT: 99 }); p.offset = 0.1;
    if (steerIn) r.input.left = true;   // the rival is on the left
    const v0 = p.speed, gap0 = Math.abs(p.offset - c.offset);
    r.update(STEP); r.input.left = false;
    const label = steerIn ? "side bump, steering into it" : "side bump";
    check(label, p.speed >= v0 * (steerIn ? 0.985 : 0.999), `player speed ${Math.round(v0)} -> ${Math.round(p.speed)}`);
    check(label + " pushes the rival", Math.abs(p.offset - c.offset) > gap0 + 0.2 && c.wobT > 0, `gap ${gap0.toFixed(2)} -> ${Math.abs(p.offset - c.offset).toFixed(2)}, wobble ${c.wobT}`);
  }
  // catching a slower car: no wall (speed eases), and never through it
  const r = scene("beach", { from: at }), p = r.player, c = r.rivals[0];
  p.speed = BASE_MAX * 1.0; Object.assign(c, { dist: at + 0.7 * SEG, offset: 0, lane: 0, speed: BASE_MAX * 0.6, base: BASE_MAX * 0.6, laneT: 99 });
  r.update(STEP);
  check("rear bump eases", p.speed > BASE_MAX * 0.9, `speed dropped to ${Math.round(p.speed)} in one frame`);
  let through = false; run(r, 1.5, () => { if (p.dist > c.dist + 0.2 * SEG && Math.abs(p.offset - c.offset) < CAR_W * 0.9) through = true; });
  check("never through a car", !through, "the player passed through the rival");
  // a rival behind never slows the player down
  const r2 = scene("beach", { from: at }), p2 = r2.player, c4 = r2.rivals[0];
  p2.speed = BASE_MAX * 0.6; Object.assign(c4, { dist: at - 0.7 * SEG, offset: 0, lane: 0, speed: BASE_MAX * 1.1, base: BASE_MAX * 1.1, laneT: 99 });
  const v1 = p2.speed; r2.update(STEP);
  check("rival behind brakes", p2.speed >= v1 && c4.dist < p2.dist, `player ${Math.round(v1)} -> ${Math.round(p2.speed)}`);
}

/* ---------- 🚧 rails on sharp curves ---------- */
{
  const T = buildTrack(track("autumn")), i = T.segs.findIndex((s, k) => k > 40 && s.rail && T.segs[k + 30]?.rail);
  const r = scene("autumn", { from: (i + 1) * SEG - (15 * SEG + SEG * 0.5) }), p = r.player;
  p.offset = -Math.sign(T.segs[i].curve) * 0.9; r.prevIdx = r.segAt(p.dist).index; r.input.right = r.input.left = false;
  r.input[T.segs[i].curve > 0 ? "left" : "right"] = true;   // steer to the outside of the curve, into the rail
  const before = r.parts.length; let worst = 1, last = p.speed, out = 0;
  run(r, 0.5, () => { if (r.segAt(p.dist).rail) out = Math.max(out, Math.abs(p.offset)); worst = Math.min(worst, p.speed / last); last = p.speed; });
  check("rail holds", out <= RAIL_IN + 1e-9, `got to ${out.toFixed(3)} (rail at ${RAIL_IN})`);
  check("rail sparks", r.parts.length > before && r.sounds.includes("scrape"), "no sparks or scrape sound");
  check("rail scrape costs at most 4%", worst >= 0.959, `one frame lost ${((1 - worst) * 100).toFixed(1)}%`);
  // went wide on the grass before the rail started: the rail guides the car back onto the road (never stuck outside)
  const w = scene("autumn", { from: (i + 1) * SEG - (15 * SEG + SEG * 0.5) }), wp = w.player;
  wp.offset = Math.sign(T.segs[i].curve) * 2; w.prevIdx = w.segAt(wp.dist).index;
  run(w, 0.5);
  check("rail guides a wide car back", Math.abs(wp.offset) <= RAIL_IN + 1e-9, `still at ${wp.offset.toFixed(2)} after 0.5 s`);
}

/* ---------- 🛬 landing ---------- */
{
  const T = buildTrack(track("sunny")), i = T.segs.findIndex((s, k) => k > 40 && s.rampStart);
  const r = scene("sunny", { from: (i - 3) * SEG - (15 * SEG + SEG * 0.5) }), p = r.player; p.offset = 0; r.prevIdx = r.segAt(p.dist).index;
  let landed = false; run(r, 3, () => { if (p.landT > 0.3) landed = true; });
  check("landing", landed && p.landV > 0, `landT never set (landV ${p.landV})`);
}

/* ---------- 🛞 skid marks ---------- */
{
  const T = buildTrack(track("autumn")), i = T.segs.findIndex((s, k) => k > 40 && Math.abs(s.curve) > 1.5 && Math.abs(T.segs[k + 25]?.curve) > 1.5);
  const r = scene("autumn", { from: (i + 1) * SEG - (15 * SEG + SEG * 0.5) }), p = r.player;
  r.prevIdx = r.segAt(p.dist).index; r.input[T.segs[i].curve > 0 ? "right" : "left"] = true;   // turning hard into the curve
  run(r, 0.5);
  check("skid marks on a hard turn", r.skids.size > 0, "no skid marks");
  check("skid marks are capped", r.skids.size <= 400, `${r.skids.size} marks`);
  check("smoke on a hard turn", r.parts.some(q => q.c === "smoke"), "no tire smoke");
  r.setup(track("autumn"), "race", zippy, statsFor(zippy, UPS, {}), { diff: "normal" });
  check("skid marks cleared for a new race", r.skids.size === 0, "old marks kept");
  const big = scene("autumn"); for (let k = 0; k < 900; k++) { big.skids.set(k, { x: 0, t: 0 }); if (big.skids.size > 400) big.skids.delete(big.skids.keys().next().value); }
  check("skid ring buffer", big.skids.size === 400, `${big.skids.size}`);
}

/* ---------- ✨ Simple effects: fewer particles and skid marks, same physics ---------- */
{
  const T = buildTrack(track("autumn")), i = T.segs.findIndex((s, k) => k > 40 && Math.abs(s.curve) > 1.5 && Math.abs(T.segs[k + 25]?.curve) > 1.5);
  const runIt = lite => {
    seed = 999;   // the same random numbers for both runs
    const r = scene("autumn", { from: (i + 1) * SEG - (15 * SEG + SEG * 0.5) }); r.lite = lite;
    r.prevIdx = r.segAt(r.player.dist).index; r.input[T.segs[i].curve > 0 ? "right" : "left"] = true;
    let most = 0; run(r, 1, q => { most = Math.max(most, q.parts.length); for (let k = 0; k < 30; k++) q.parts.push({ x: 0.5, y: 0.5, vx: 0, vy: 0, life: 1, c: "#fff", r: 0.01 }); });
    return { most, skids: r.skids.size, dist: r.player.dist, off: r.player.offset };
  };
  const full = runIt(false), simple = runIt(true);
  check("simple effects cap particles", simple.most <= 90 && full.most > 90, `simple ${simple.most}, full ${full.most}`);
  check("simple effects keep physics", Math.abs(full.dist - simple.dist) < 1e-6 && Math.abs(full.off - simple.off) < 1e-9, "the car drove differently with Simple effects");
}

/* ---------- 🚀 Turbo zoom (view only) ---------- */
{
  const r = scene("sunny", { from: quietStretch("sunny") }), base = r.camDepth;
  r.nitroT = 3; run(r, 1);
  const zoomed = r.camDepth;
  run(r, 2, q => { q.nitroT = 0; q.boostT = 0; });   // (no boost pads either)
  check("turbo zoom", Math.abs(zoomed / base - 0.88) < 0.03 && r.camDepth / base > 0.94 && r.camDepth / base <= 1.001 && r.camDepth > zoomed && Number.isFinite(r.camDepth),   // after Turbo: back to the mild speed zoom (v1.7)
    `zoom ${(zoomed / base).toFixed(3)}, after ${(r.camDepth / base).toFixed(3)}`);
}

/* ---------- 🚇 tunnels, 🌃 the night track, and tracks built the same every time ---------- */
{
  const { THEMES } = await import("../src/data.js");
  const { clearTrackCache } = await import("../src/engine.js");
  const classic = TRACKS.filter(t => t.world !== "toy");
  for (const t of classic) {
    const segs = buildTrack(t).segs, tun = segs.filter(s => s.tunnel);
    if (THEMES[t.theme].tunnels || t.shipTunnels) check("tunnels on " + t.id, tun.length > 0, "a tunnel theme with no tunnel");   // 🚢 v1.25: Sunken Ship
    else check("no tunnels on " + t.id, tun.length === 0, `${tun.length} tunnel pieces`);
    check("tunnels clear on " + t.id, tun.every(s => !s.ramp && !s.gap && !s.finish && s.boost === null && !s.rail && !s.sprites.length), "a tunnel over a ramp, gap, pad, rail, finish or sprite");
  }
  const night = TRACKS.find(t => t.id === "night");
  check("night track", night && TRACKS.some(t => t.id === night.after) && THEMES.night?.night, "Piqua Night Lights missing or not branching off a real track");
  const sum = t => buildTrack(t).segs.map(s => [s.curve.toFixed(4), s.p2.world.y.toFixed(2), s.sprites.map(x => x.type + x.offset.toFixed(3)).join(), s.tunnel ? 1 : 0, s.ramp ? 1 : 0, s.boost, s.rail ? 1 : 0].join("|")).join("\n");
  const before = classic.map(sum); clearTrackCache(); const after = classic.map(sum);
  check("tracks are built the same every time", before.every((b, k) => b === after[k]), "a track changed when built again");
}

/* ---------- 🧸 Toy Track World: a whole race finishes headless, and landings are recorded for the bounce ---------- */
{
  const { toyRace } = await import("./racebot.mjs");
  const toyCar = CARS.find(c => c.id === "toyRacer"), toys = TRACKS.filter(t => t.world === "toy");
  let landings = 0, maxV = 0, done = 0;
  for (const t of toys) {
    const orig = toyRace.land.bind(toyRace);
    toyRace.land = () => { orig(); landings++; maxV = Math.max(maxV, toyRace.player.landV); };
    const res = runRace(t, toyCar, UPS, "normal", "good");
    toyRace.land = orig;
    if (res.time < 400) done++;
  }
  check("toy races finish", done === toys.length, `${toys.length - done} toy races timed out`);
  check("toy landings recorded", landings > 0 && maxV > 0, `landings ${landings}, hardest ${maxV}`);
}

/* ---------- 🏙️ Downtown: squared corners, closed off on the outside, hard but always finishable ---------- */
{
  const { BONUS_TRACKS, BONUS_IDS, FRONTS, GOALS } = await import("../src/data.js");
  const { BLOCK_CURVE, BARRIER, clearTrackCache } = await import("../src/engine.js");
  const dt = BONUS_TRACKS.find(t => t.id === "downtown"), segs = buildTrack(dt).segs;
  const corners = segs.filter((s, i) => Math.abs(s.curve) >= BLOCK_CURVE * 0.5 && Math.abs(segs[i - 1]?.curve || 0) < BLOCK_CURVE * 0.5);
  check("downtown has city-block corners", corners.length >= 10 && segs.some(s => Math.abs(s.curve) >= BLOCK_CURVE * 0.99), `${corners.length} corners`);
  const sharp = segs.filter(s => Math.abs(s.curve) >= BLOCK_CURVE * 0.5);
  check("every corner is closed off outside", sharp.every(s => s.barrier === -Math.sign(s.curve) && !s.rail), "a corner without a barrier on its outside");
  check("trucks and ROAD CLOSED signs", sharp.some(s => s.sprites.some(q => q.type === "dumptruck")) && sharp.some(s => s.sprites.some(q => q.type === "roadclosed")) && sharp.every(s => s.sprites.every(q => Math.sign(q.offset) === s.barrier ? ["dumptruck", "roadclosed"].includes(q.type) : true)), "missing barrier sprites");
  const a = JSON.stringify(segs.map(s => [s.curve, s.barrier, s.sprites.length])); clearTrackCache();
  check("downtown builds the same every time", a === JSON.stringify(buildTrack(dt).segs.map(s => [s.curve, s.barrier, s.sprites.length])), "different on a second build");
  // outside the progression: not in TRACKS, never trophy points
  check("downtown is outside the progression", !TRACKS.some(t => BONUS_IDS.has(t.id)), "a bonus track is in TRACKS");
  const st = { wins: 0, bestD: { "downtown:normal": 1 }, cups: {}, mastery: { "downtown:normal": 50 }, claimed: [], bosses: {}, parent: {}, owned: ["zippy"], ups: {}, research: {}, school: { skills: {} } };
  check("no trophy points from downtown", FRONTS.find(f => f.id === "trophies").have(st) === 0, "downtown medals counted as trophies");
  // races: the barrier always holds; kids finish; a good driver is faster; hands-off is last
  let held = true, times = { kid: [], good: [] }, places = [];
  for (let n = 0; n < 10; n++) for (const bot of ["kid", "good"]) {
    const r = botRace; let res = null;
    r.hooks = { sfx() {}, engine() {}, onFinish: x => { res = x; } };
    r.setup(dt, "race", zippy, statsFor(zippy, UPS, {}), { diff: "normal" });
    for (let k = 0; !res && k < 400 * 60; k++) {
      const p = r.player, edge = bot === "good" ? 0.25 : 0.7;
      r.input.left = p.offset > edge; r.input.right = p.offset < -edge;
      if (bot === "good" || Math.random() < 0.01) r.useNitro();
      r.update(STEP);
      const s = r.segAt(p.dist);
      if (r.state === "race" && s.barrier && p.air <= 0 && p.offset * s.barrier > BARRIER + 0.35) held = false;
    }
    times[bot].push(res ? res.time : 999); if (res) places.push(res.place);
  }
  const avg = l => l.reduce((x, y) => x + y, 0) / l.length;
  check("downtown barriers hold", held, "a car got past a corner barrier");
  check("downtown races finish", [...times.kid, ...times.good].every(t => t < 400), `times ${times.kid.map(Math.round)} / ${times.good.map(Math.round)}`);
  check("downtown rewards good driving", avg(times.good) < avg(times.kid), `good ${avg(times.good).toFixed(1)} s vs kid ${avg(times.kid).toFixed(1)} s`);
  const hands = [0, 1].map(() => runRace(dt, zippy, NO_UPS, "normal", "none"));
  check("downtown hands-off loses", hands.every(h => h.place === 6), `hands-off places ${hands.map(h => h.place)}`);
  console.log(`  (downtown: kid ${avg(times.kid).toFixed(1)} s, good ${avg(times.good).toFixed(1)} s, places ${places.join(" ")})`);
}

/* ---------- whole races: rails always hold, cars rarely overlap, sims sane ---------- */
{
  let frames = 0, overlaps = 0, railBad = 0, finished = 0, races = 0;
  const earth = TRACKS.filter(t => t.world === "earth" && !t.bonus);
  for (const t of earth) for (const bot of ["kid", "good"]) {
    const r = botRace; let res = null, wasRail = false, lastA = 0;
    r.hooks = { sfx() {}, engine() {}, onFinish: x => { res = x; } };
    r.setup(t, "race", zippy, statsFor(zippy, UPS, {}), { diff: "normal" });
    for (let k = 0; !res && k < 400 * 60; k++) {
      const p = r.player, edge = bot === "good" ? 0.25 : 0.7;
      r.input.left = p.offset > edge; r.input.right = p.offset < -edge;
      if (bot === "good" || Math.random() < 0.01) r.useNitro();
      r.update(STEP);
      if (r.state !== "race") continue;
      frames++;
      if (r.rivals.some(c => Math.abs(c.dist - p.dist) < SEG * 0.45 && Math.abs(c.air - p.air) < 250 && Math.abs(c.offset - p.offset) < CAR_W * 0.6)) overlaps++;
      const onRail = r.segAt(p.dist).rail && p.air <= 0, a = Math.abs(p.offset);
      if (onRail && wasRail && a > RAIL_IN + 1e-9 && a >= lastA) railBad++;   // past the rail: only ever moving back in
      wasRail = onRail; lastA = a;
    }
    races++; if (res) finished++;
  }
  check("bot races finish", finished === races, `${races - finished} of ${races} races timed out`);
  check("cars rarely overlap", overlaps / frames < 0.01, `${(100 * overlaps / frames).toFixed(2)}% of frames overlapping`);
  check("rails hold in whole races", railBad === 0, `${railBad} frames past a rail and not coming back in`);
  console.log(`  (overlap ${(100 * overlaps / frames).toFixed(2)}% of ${frames} race frames)`);
  // hands-off still finishes last; the starter car (no upgrades) doesn't win with a kid driving
  const handsOff = [0, 1, 2].map(() => runRace(track("sunny"), zippy, NO_UPS, "normal", "none").place);
  check("hands-off loses", handsOff.every(pl => pl === 6), `hands-off places ${handsOff}`);
}

/* ---------- 🛣️ v1.7 Feel the Road ---------- */
{
  const { SPRITES } = await import("../src/draw.js");
  const { rubberBand } = await import("../src/physics-common.js");
  // softer bonks: a roadside bump leaves at least 35% of top speed (it used to drop to 15%)
  {
    const r = scene("sunny", { from: quietStretch("sunny") }), p = r.player, here = r.segAt(p.dist).index;
    for (let k = 0; k < 8; k++) r.T.segs[(here + k) % r.T.segs.length].sprites.push({ type: "tree", offset: 1.6 });   // a row of trees just off the road
    p.offset = 1.6; p.speed = BASE_MAX; r.input.left = true; r.steerIn = -1;   // steering back toward the road
    let bonked = false, low = Infinity; run(r, 0.3, q => { if (q.bonkCD > 0) bonked = true; low = Math.min(low, q.player.speed); });
    check("soft bonk when steering back", bonked && low >= BASE_MAX * 0.35 - 1, `bonked ${bonked}, lowest speed ${Math.round(low)} (floor ${BASE_MAX * 0.35})`);
    // nobody steering: the old hard stop, so a hands-off car can't ride the trees to a podium
    const r2 = scene("sunny", { from: quietStretch("sunny") }), p2 = r2.player, here2 = r2.segAt(p2.dist).index;
    for (let k = 0; k < 8; k++) r2.T.segs[(here2 + k) % r2.T.segs.length].sprites.push({ type: "tree", offset: 1.6 });
    p2.offset = 1.6; p2.speed = BASE_MAX; let low2 = Infinity; run(r2, 0.3, q => { low2 = Math.min(low2, q.player.speed); });
    check("hard bonk when nobody steers", low2 <= BASE_MAX * 0.16, `lowest speed ${Math.round(low2)}`);
  }
  // chevrons: before every sharp curve, on the outside, never collidable
  {
    let curves = 0, missing = 0, solid = 0;
    for (const t of TRACKS.filter(x => x.world === "earth")) {
      const segs = buildTrack(t).segs;
      for (let i = 13; i < segs.length; i++) {
        if (Math.abs(segs[i].curve) <= 1.5 || Math.abs(segs[i - 1].curve) > 1.5) continue;
        curves++;
        const out = -Math.sign(segs[i].curve), signs = [3, 6, 9, 12].map(k => segs[i - k].sprites.find(q => q.type.startsWith("chevron")));
        if (!signs.every(q => q && Math.sign(q.offset) === out)) missing++;
        if (signs.some(q => q && SPRITES[q.type].collide)) solid++;
      }
    }
    check("chevrons before sharp curves", curves > 10 && missing === 0 && solid === 0, `${curves} curves, ${missing} without chevrons on the outside, ${solid} solid`);
  }
  // the rubber band fades in: no jump bigger than 0.5% between neighboring gaps
  {
    let worst = 0;
    for (const df of ["easy", "normal", "hard"]) for (let g = -120; g < 120; g += 0.25) worst = Math.max(worst, Math.abs(rubberBand(g + 0.25, df, 2) - rubberBand(g, df, 2)));
    check("smooth rubber band", worst < 0.005 && rubberBand(0, "normal") === 1 && rubberBand(200, "easy") === 0.8 && rubberBand(-200, "normal") === 1.07, `largest step ${worst.toFixed(4)}`);
  }
  // same race twice (same seed, same inputs) gives the same rival lanes
  {
    const lanes = () => { const r = scene("beach"); for (const c of r.rivals) { c.dist = 0; c.base = BASE_MAX; c.laneT = 0.01; } const out = []; run(r, 6, q => out.push(q.rivals.map(c => c.lane).join())); return out.join("|"); };
    const a = lanes(), b = lanes();
    // scene() builds a new Race each time, so both start at the same race number
    check("seeded rival lanes", a === b && a.length > 0, "rival lanes differ between two identical races");
  }
  // steering: a driver who steers back to the middle (up to full lock) stays on the road through the sharpest normal curve of each world
  {
    const off = [];
    for (const t of TRACKS.filter(x => !x.bonus && x.world !== "toy")) {
      const segs = buildTrack(t).segs; let i = 0, best = 0;
      segs.forEach((s, k) => { if (Math.abs(s.curve) > best && k > 30 && !segs.slice(k - 20, k + 20).some(q => q.ramp || q.gap)) { best = Math.abs(s.curve); i = k; } });
      if (!best) continue;
      const r = scene(t.id, { from: (i - 30) * SEG }), p = r.player; let worst = 0;
      run(r, 2.2, q => { const s = q.segAt(q.player.dist); q.input.axis = clamp01(-q.player.offset * 4); worst = Math.max(worst, Math.abs(q.player.offset)); });
      if (worst > 1.2) off.push(`${t.id} ${worst.toFixed(2)}`);
    }
    check("steer beats the sharpest curve", off.length === 0, `went off the road: ${off.join(", ")}`);
  }
}
function clamp01(v) { return Math.max(-1, Math.min(1, v)); }

/* ---------- 🎥 the camera starts every race on the car (v1.7.1: it used to keep the last race's position) ---------- */
{
  const r = scene("sunny", { from: quietStretch("sunny") });
  r.player.offset = -0.8; run(r, 1);   // the camera follows the car to the left side
  r.setup(track("beach"), "race", zippy, statsFor(zippy, UPS, {}), { diff: "normal" });
  check("camera starts on the car", r.camOff == null || Math.abs(r.camOff - r.player.offset) < 1e-9, `camera at ${r.camOff}, car at ${r.player.offset}`);
}

/* ---------- 🏙️ Downtown is fair: a driver who steers back once pushed rarely hits the corner barriers (v1.7.1: it was ~27 a race) ---------- */
{
  const { BONUS_TRACKS } = await import("../src/data.js");
  let bonks = 0, races = 0;
  for (const lvl of [0, 3]) for (let k = 0; k < 2; k++) {
    let done = null; races++;
    const r = new Race({ getContext: () => null, width: 1, height: 1 }, { sfx: n => { if (n === "bonk") bonks++; }, engine() {}, onFinish: x => { done = x; } });
    r.setup(BONUS_TRACKS[0], "race", zippy, statsFor(zippy, { engine: lvl, turbo: lvl, tires: lvl, magnet: 0 }, {}), { diff: "normal" });
    for (let i = 0; i < 60 * 300 && !done; i++) { const p = r.player; r.input.left = p.offset > 0.35; r.input.right = p.offset < -0.35; r.update(STEP); }
  }
  check("Downtown corners are fair", bonks / races <= 3, `${(bonks / races).toFixed(1)} barrier hits a race`);
}

{ // 🏠 home-world bonus (v1.11): a world's own cars (shop, cup or boss) are faster in that world, nowhere else
  const { homeBonus, HOME_BONUS } = await import("../src/physics-common.js");
  const { ToyRace } = await import("../src/toy/race.js");
  const car = id => CARS.find(c => c.id === id);
  check("home bonus", homeBonus(car("rover"), track("crater")) === 1 + HOME_BONUS && homeBonus(car("polar"), track("icecave")) === 1 + HOME_BONUS && homeBonus(car("windup"), track("bedroom")) === 1 + HOME_BONUS, "Lunar Rover on the Moon, Polar Bear (cup car) on ice and Wind-Up Rocket (boss car) in Toy World get it");
  check("no bonus away", homeBonus(car("rover"), track("kelp")) === 1 && homeBonus(zippy, track("sunny")) === 1 && homeBonus(car("toyRacer"), track("crater")) === 1, "nobody gets it away from home, and Earth cars without a home track never");
  // 🏠 v1.22 home tracks: an Earth prize car gets the same bonus on its one home track, and nowhere else
  const { homeNote, homeTrack } = await import("../src/physics-common.js");
  const homed = CARS.filter(c => c.home);
  check("home tracks are real Earth tracks, one car each", homed.length >= 6 && homed.every(c => homeTrack(c)?.world === "earth") && new Set(homed.map(c => c.home)).size === homed.length, homed.map(c => c.id + ":" + c.home).join(" "));
  check("a home track car is faster only on its home track", homed.every(c => homeBonus(c, homeTrack(c)) === 1 + HOME_BONUS && TRACKS.filter(t => t.id !== c.home).every(t => homeBonus(c, t) === 1)), "");
  check("the Garage names the home track", homeNote(car("firetruck"))?.text === "🤖 Faster on Robot Factory" && homeNote(car("rover"))?.text === "🌙 Faster in Moon Base" && homeNote(zippy) === null, JSON.stringify(homeNote(car("firetruck"))));
  check("GO shouts it on the home track", (await import("../src/physics-common.js")).bonusWord(car("firetruck"), track("factory")) === "🏠 💪 BONUS!", "");
  const topAfter = (R, t, c) => { const r = new R({ getContext: () => null, width: 1, height: 1 }, { sfx() {}, engine() {}, onFinish() {} });
    r.setup(t, "race", c, statsFor(c, UPS, {}), { diff: "normal" }); while (r.state === "countdown") r.update(STEP); for (let i = 0; i < 600; i++) r.update(STEP); return r.player.dist / 10; };   // how far in 10 s (v1.59: the speed at one moment hangs on being in a turn)
  for (const [R, t, id] of [[Race, track("crater"), "rover"], [Race, track("icecave"), "frost"], [ToyRace, track("bedroom"), "toyRacer"]]) {
    const home = car(id), away = { ...home, world: "earth", cup: undefined, boss: undefined };
    const a = topAfter(R, t, home), b = topAfter(R, t, away);
    check("home car faster at home", a > b * 1.02, `${home.name} at home ${a.toFixed(1)} vs the same car from Earth ${b.toFixed(1)}`);
  }
}

/* ---------- ⚡🛞💪 car traits (v1.16): each car is Fast, Grippy or Tough, and each one costs something ---------- */
{
  const { TRAITS } = await import("../src/data.js");
  const { bumpKeep } = await import("../src/physics-common.js");
  const { ToyRace } = await import("../src/toy/race.js");
  const { LIMIT } = await import("../src/toy/track.js");
  check("every car has a trait", CARS.every(c => TRAITS[c.trait]), CARS.filter(c => !TRAITS[c.trait]).map(c => c.id).join(" "));
  const kinds = Object.keys(TRAITS).map(k => CARS.filter(c => c.trait === k).length);
  check("each trait is on at least 6 cars", kinds.every(n => n >= 6), kinds.join(" / "));
  const as = trait => ({ ...zippy, trait }), st = trait => statsFor(as(trait), UPS, {});
  const plain = st(undefined), fast = st("fast"), grippy = st("grippy"), tough = st("tough");
  check("a car with no trait is unchanged", plain.slide === 1 && plain.tough === 1, `slide ${plain.slide}, tough ${plain.tough}`);
  // v1.21: the top speed comes from the track's kind now (kindBonus), not from the trait everywhere
  check("Fast: slides more, same top speed off its tracks", fast.maxSpeed === plain.maxSpeed && fast.slide > 1 && fast.accel === plain.accel, JSON.stringify([fast.maxSpeed, fast.slide]));
  check("Grippy: slides less, same top speed off its tracks", grippy.slide < 1 && grippy.maxSpeed === plain.maxSpeed, JSON.stringify([grippy.maxSpeed, grippy.slide]));
  {
    // ⚡🛞💪 v1.21 track kinds: a car is KIND_BONUS faster on a track of its own kind, nowhere else
    const { kindBonus, trackBonus, homeBonus, bonusWord, KIND_BONUS } = await import("../src/physics-common.js");
    const { WORLDS } = await import("../src/data.js"); const car = id => CARS.find(c => c.id === id);
    check("every track has a kind", TRACKS.every(t => TRAITS[t.kind]), TRACKS.filter(t => !TRAITS[t.kind]).map(t => t.id).join(" "));
    const worldsOk = WORLDS.filter(w => !w.soon).every(w => new Set(TRACKS.filter(t => t.world === w.id).map(t => t.kind)).size >= 2);
    check("every world has at least two kinds of track", worldsOk, "");
    const fastT = TRACKS.find(t => t.kind === "fast" && t.world === "earth"), gripT = TRACKS.find(t => t.kind === "grippy" && t.world === "earth");
    check("a Fast car is faster on a Fast track", kindBonus(as("fast"), fastT) === 1 + KIND_BONUS && kindBonus(as("fast"), gripT) === 1 && kindBonus(as(undefined), fastT) === 1, "");
    const home = TRACKS.find(t => t.world === "glacier" && t.kind === "fast"), wolf = car("blizzard");
    check("home and kind multiply", Math.abs(trackBonus(wolf, home) - homeBonus(wolf, home) * (1 + KIND_BONUS)) < 1e-12 && homeBonus(wolf, home) > 1, String(trackBonus(wolf, home)));
    check("GO shouts the bonus with its pictures", bonusWord(wolf, home) === "🏠 ⚡ BONUS!" && bonusWord(as("fast"), fastT) === "⚡ BONUS!" && bonusWord(car("rover"), track("moonbase")) === "🏠 HOME BONUS!" && bonusWord(as("fast"), gripT) === null, [bonusWord(wolf, home), bonusWord(as("fast"), fastT)].join(" | "));
  }
  check("Tough: bumps cost less, speeds up slower", tough.tough < 1 && tough.accel < plain.accel && tough.maxSpeed === plain.maxSpeed, JSON.stringify([tough.accel, tough.tough]));
  check("bumpKeep: a Tough car keeps more of its speed", bumpKeep(0.88, tough) > bumpKeep(0.88, plain) && bumpKeep(0.88, plain) === 0.88 && Math.abs(bumpKeep(0.88, tough) - 0.94) < 1e-9, `${bumpKeep(0.88, tough)}`);
  // on a long curve with nobody steering, the curve pushes a Fast car out farthest and a Grippy car least
  const T = buildTrack(track("autumn")), ci = T.segs.findIndex((q, k) => k > 40 && Math.abs(q.curve) > 1.5 && Math.abs(T.segs[k + 25]?.curve) > 1.5);
  const pushed = S => { seed = 4242; const r = scene("autumn", { from: (ci + 1) * SEG - (15 * SEG + SEG * 0.5) }); r.stats = S; r.player.speed = BASE_MAX; r.prevIdx = r.segAt(r.player.dist).index; run(r, 0.4); return Math.abs(r.player.offset); };
  const pf = pushed(fast), pp = pushed(plain), pg = pushed(grippy);
  check("a Fast car slides farther on a curve", pf > pp * 1.15, `fast ${pf.toFixed(3)}, plain ${pp.toFixed(3)}`);
  check("a Grippy car slides less on a curve", pg < pp * 0.85, `grippy ${pg.toFixed(3)}, plain ${pp.toFixed(3)}`);
  // a bump into the trees while steering back: the Tough car keeps more speed. Riding the trees hands-off stays a
  // hard stop for every car (so a Tough car hands-off can't ride the trees to a podium)
  const bonk = (S, steering) => {
    const r = scene("sunny", { from: quietStretch("sunny") }), p = r.player, here = r.segAt(p.dist).index; r.stats = S;
    for (let k = 0; k < 8; k++) r.T.segs[(here + k) % r.T.segs.length].sprites.push({ type: "tree", offset: 1.6 });
    p.offset = 1.6; p.speed = BASE_MAX; if (steering) { r.input.left = true; r.steerIn = -1; }
    let low = Infinity; run(r, 0.3, q => { low = Math.min(low, q.player.speed); }); return low;
  };
  const bt = bonk(tough, true), bp = bonk(plain, true);
  check("a Tough car loses less speed on a bump", bt > bp + BASE_MAX * 0.1, `tough ${Math.round(bt)}, plain ${Math.round(bp)}`);
  check("hands-off in the trees is a hard stop for a Tough car too", bonk(tough, false) <= BASE_MAX * 0.16, `${Math.round(bonk(tough, false))}`);
  // the barrier on a Downtown corner
  {
    const { BONUS_TRACKS } = await import("../src/data.js");
    const dt = BONUS_TRACKS.find(t => t.id === "downtown"), segs = buildTrack(dt).segs, bi = segs.findIndex((q, k) => k > 30 && q.barrier && segs[k + 4]?.barrier === q.barrier);
    const hitBarrier = S => {
      const r = new Race({ getContext: () => null, width: 1, height: 1 }, { sfx() {}, engine() {}, onFinish() {} });
      r.setup(dt, "race", zippy, S, { diff: "normal" }); r.state = "race"; r.count = 0;
      for (const c of r.rivals) { c.dist = -1e7; c.speed = 0; c.base = 0; }
      const p = r.player; p.dist = (bi + 1) * SEG - (15 * SEG + SEG * 0.5); p.speed = BASE_MAX; p.offset = segs[bi].barrier * 2; r.prevIdx = r.segAt(p.dist).index;
      r.update(STEP); return p.speed;
    };
    const kt = hitBarrier(tough), kp = hitBarrier(plain);
    check("a Tough car loses less on a corner barrier", kt > kp, `tough ${Math.round(kt)}, plain ${Math.round(kp)}`);
  }
  // Toy Track World: the side walls
  {
    const wall = S => {
      const r = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {} });
      r.setup(TRACKS.find(t => t.world === "toy"), "race", zippy, S, { diff: "normal" });
      r.state = "race"; r.count = 0; for (const c of r.rivals) { c.dist = -1e6; c.speed = 0; }
      const p = r.player; p.dist = 30; p.speed = 20; p.x = LIMIT + 0.5; r.wallCD = 0; r.shieldT = 0;
      const before = p.speed; r.update(STEP); return p.speed / before;
    };
    const wt = wall(tough), wp = wall(plain);
    check("a Tough car loses less on a Toy Track World wall", wt > wp, `tough ${wt.toFixed(3)}, plain ${wp.toFixed(3)}`);
  }
}

/* ---------- 🌟 special cars' powers (v1.19): each one changes its own world's thing, and only that ---------- */
{
  const { PERKS } = await import("../src/data.js");
  const { ToyRace } = await import("../src/toy/race.js");
  const car = id => CARS.find(c => c.id === id), plainOf = c => ({ ...c, perk: undefined });
  const specials = CARS.filter(c => c.perk);
  check("one special car per world", ["moon", "ocean", "glacier", "toy", "cloud", "jungle"].every(w => specials.filter(c => c.world === w).length === 1) && specials.length === 6, specials.map(c => c.id).join(" "));
  check("every special car has a power and an earn goal", specials.every(c => PERKS[c.perk] && c.earn?.goal > 0 && c.price == null), specials.map(c => c.id + ":" + c.perk).join(" "));
  const withPerk = (id, field) => [statsFor(car(id), UPS, {})[field], statsFor(plainOf(car(id)), UPS, {})[field]];
  for (const [id, f] of [["hopper", "jump"], ["diver", "fins"], ["snowcat", "studs"], ["buggy", "boosterTune"], ["puff", "zoom"], ["jeep", "mudder"]]) {
    const [a, b] = withPerk(id, f); check(`${id}: ${f} is its power`, a > b, `${a} vs ${b} without the power`);
  }
  // the other stats are the same with or without the power
  { const a = statsFor(car("hopper"), UPS, {}), b = statsFor(plainOf(car("hopper")), UPS, {}); check("a power changes nothing else", Object.keys(a).filter(k => a[k] !== b[k]).join() === "jump,spring",Object.keys(a).filter(k => a[k] !== b[k]).join()); }
  const sceneWith = (trackId, S, from) => { const r = scene(trackId, { from }); r.stats = S; r.player.speed = S.maxSpeed; return r; };
  // 🦘 Moon Hopper: jumps higher off a Moon ramp
  {
    const T = buildTrack(track("crater")), k = T.segs.findIndex((s, i) => i > 30 && s.rampStart);
    const peak = S => { const r = sceneWith("crater", S, (k - 6) * SEG - (15 * SEG + SEG * 0.5)); let top = 0; run(r, 3, q => { top = Math.max(top, q.player.air); }); return top; };
    const hi = peak(statsFor(car("hopper"), UPS, {})), lo = peak(statsFor(plainOf(car("hopper")), UPS, {}));
    check("Moon Hopper jumps higher", hi > lo * 1.4, `peak ${Math.round(hi)} vs ${Math.round(lo)}`);
  }
  // ⚓ Deep Diver: a current does not push it sideways
  {
    const T = buildTrack(track("kelp")), k = T.segs.findIndex((s, i) => i > 30 && s.current && T.segs.slice(i, i + 25).every(q => q.current === s.current && Math.abs(q.curve) < 0.6));
    const drift = S => { const r = sceneWith("kelp", S, (k + 1) * SEG - (15 * SEG + SEG * 0.5)); r.player.speed = S.maxSpeed * 0.5; run(r, 0.6); return Math.abs(r.player.offset); };
    const d = drift(statsFor(car("diver"), UPS, {})), s = drift(statsFor(plainOf(car("diver")), UPS, {}));
    check("the current can't push the Deep Diver", k > 0 && d < 0.05 && s > 0.3, `moved ${d.toFixed(3)} vs ${s.toFixed(3)} (current at segment ${k})`);
  }
  // 🧊 Snow Cat: no slide on ice. Steer for a moment and let go: it stops moving sideways at once
  {
    const at = quietStretch("icecave");
    const after = S => { const r = sceneWith("icecave", S, at); r.input.right = true; run(r, 0.12); r.input.right = false; run(r, 0.12); const o = r.player.offset; run(r, 0.2); return Math.abs(r.player.offset - o); };   // after the steering's own 0.1 s ease-out
    const cat = after(statsFor(car("snowcat"), UPS, {})), other = after(statsFor(plainOf(car("snowcat")), UPS, {}));
    check("the Snow Cat does not slide on ice", cat < other * 0.5 && other > 0.02, `kept moving ${cat.toFixed(3)} vs ${other.toFixed(3)}`);
  }
  // 🚀 Boost Buggy: a Toy Track World booster flings it farther
  {
    const fling = S => {
      const r = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {} });
      r.setup(track("bedroom"), "race", car("buggy"), S, { diff: "normal" }); r.state = "race"; r.count = 0;
      const k = [...r.T.flag.keys()].find(i => r.T.flag[i] & 4); r.player.speed = 1; r.touch(k); return [r.player.speed, r.boostT];
    };
    const [sa, ta] = fling(statsFor(car("buggy"), UPS, {})), [sb, tb] = fling(statsFor(plainOf(car("buggy")), UPS, {}));
    check("a booster flings the Boost Buggy farther", sa > sb * 1.04 && ta > tb * 1.04, `speed ${sa.toFixed(1)} vs ${sb.toFixed(1)}, boost ${ta.toFixed(2)} vs ${tb.toFixed(2)}`);
  }
  /* v1.23: each power helps at home, as a push on top of any boost (KICK), because Turbo and boosts already run most
     of a fully upgraded race. Each check fails on the v1.22 engine. */
  const { KICK } = await import("../src/engine.js");
  const capOf = r => r.stats.maxSpeed * 1.25 * r.home * r.phys.top;   // the top speed with a boost on
  const NOTIRES = { engine: 3, turbo: 3, tires: 0, magnet: 0 };   // no Tires (v1.59): their speed in a turn would hide a kick
  // 🦘 Moon Hopper: a Moon landing springs it ahead, past a boosted car's top speed. Not on Earth.
  {
    const landing = (trackId, S) => {
      const r = sceneWith(trackId, S, 0), p = r.player; p.air = 1; p.vy = -100; p.airT = 1; r.land();
      const kick = r.kickT; let fastest = 0; run(r, 0.8, q => { fastest = Math.max(fastest, q.player.speed / capOf(q)); });
      return { kick, fastest, boing: r.popups.some(q => q.text === "BOING!") };
    };
    const hop = landing("crater", statsFor(car("hopper"), NOTIRES, {})), plain = landing("crater", statsFor(plainOf(car("hopper")), NOTIRES, {})), earth = landing("sunny", statsFor(car("hopper"), NOTIRES, {}));
    check("a Moon landing springs the Moon Hopper ahead", hop.kick === PERKS.hop.spring && hop.fastest > 1.05 && hop.boing && plain.kick <= 0 && plain.fastest < 1.01,
      `kick ${hop.kick} vs ${plain.kick}, fastest ${hop.fastest.toFixed(3)} vs ${plain.fastest.toFixed(3)} of the boosted top`);
    check("the Hopper's spring is a Moon power only", earth.kick <= 0, `kick on Earth ${earth.kick}`);
  }
  // ⚓ Deep Diver: a current carries it forward
  {
    const T = buildTrack(track("kelp")), k = T.segs.findIndex((s, i) => i > 30 && T.segs.slice(i, i + 40).every(q => q.current));
    const ahead = S => { const r = sceneWith("kelp", S, (k + 1) * SEG - (15 * SEG + SEG * 0.5)); const d0 = r.player.dist; let surf = false; run(r, 1.2, q => { surf = surf || q.popups.some(u => u.text === "SURF!"); }); return { d: r.player.dist - d0, surf }; };
    const S = statsFor(car("diver"), NOTIRES, {}), a = ahead(S), b = ahead({ ...S, ride: 0 });
    check("a current carries the Deep Diver forward", k > 0 && a.d > b.d * 1.05 && a.surf && !b.surf, `${Math.round(a.d)} vs ${Math.round(b.d)} in 1.2 s (current at segment ${k})`);
  }
  // 🧊 Snow Cat: a snowbank slows it like any car, then it zooms off with a kick and is ahead a moment later
  {
    const T = buildTrack(track("icecave")), s = T.segs.find((q, i) => i > 30 && q.snow != null);
    const hit = S => {
      const r = sceneWith("icecave", S, 0), p = r.player; p.offset = s.snow; const v = p.speed, d0 = p.dist;
      r.touch(r.T.segs[s.index]); const keep = p.speed / v, kick = r.kickT; p.offset = 0; r.snowHit = "done";
      run(r, 1); return { keep, kick, d: p.dist - d0 };
    };
    const cat = hit(statsFor(car("snowcat"), NOTIRES, {})), other = hit(statsFor(plainOf(car("snowcat")), NOTIRES, {}));
    check("the Snow Cat smashes a snowbank and zooms", s && cat.keep === other.keep && cat.keep < 0.95 && cat.kick === PERKS.studs.smash && other.kick <= 0 && cat.d > other.d * 1.03,
      `keeps ${cat.keep.toFixed(2)} vs ${other.keep.toFixed(2)} of its speed, kick ${cat.kick} vs ${other.kick}, ${Math.round(cat.d)} vs ${Math.round(other.d)} in 1 s`);
  }
  check("the kick is a real push", KICK > 0.05 && KICK < 0.3, `KICK ${KICK}`);
  // 🎈 Cloud Puff (v1.30): a Cloud Kingdom landing flings it like a booster and kicks it past a boosted car's top
  // speed for PERKS.zoom.zoom seconds; the same car without the power gets only the landing's own boost. Not in
  // Toy Track World. The landing is a real jump (air time over 0.35 s), and a wobble gets nothing.
  {
    const toyCap = r => r.topSpeed() * 1.25;   // the top speed with a boost on (no rainbow, no draft)
    const landing = (trackId, S, c = car("puff")) => {
      const r = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {} });
      r.setup(track(trackId), "race", c, S, { diff: "normal" }); r.state = "race"; r.count = 0;
      const p = r.player; p.dist = 40; p.speed = r.topSpeed() * 0.8; p.fly = true; p.air = 0.5; p.vy = -10; p.airT = 1; r.land();
      const kick = r.kickT, after = p.speed / r.topSpeed(); let fastest = 0, d0 = p.dist;
      for (let k = 0; k < 48; k++) { r.update(1 / 60); fastest = Math.max(fastest, p.speed / toyCap(r)); }
      return { kick, after, fastest, d: p.dist - d0, zoom: r.popups.some(q => q.text === "🎈 ZOOM!") };
    };
    const S = statsFor(car("puff"), NOTIRES, {}), on = landing("rainbow", S), off = landing("rainbow", statsFor(plainOf(car("puff")), NOTIRES, {}), plainOf(car("puff"))), toy = landing("bedroom", S);
    check("a Cloud landing zooms the Cloud Puff ahead", on.kick === PERKS.zoom.zoom && on.after >= 1.29 && on.fastest > off.fastest + 0.08 && on.zoom && off.kick <= 0 && !off.zoom && on.d > off.d * 1.03,
      `kick ${on.kick} vs ${off.kick}, speed after ${on.after.toFixed(2)} vs ${off.after.toFixed(2)} of top, fastest ${on.fastest.toFixed(3)} vs ${off.fastest.toFixed(3)} of the boosted top, ${Math.round(on.d)} vs ${Math.round(off.d)} in 0.8 s`);
    check("the Puff's zoom is a Cloud Kingdom power only", toy.kick <= 0 && !toy.zoom, `kick in Toy Track World ${toy.kick}`);
  }
}

/* ---------- 🌙 four more Moon tracks, one new thing each (v1.24) ---------- */
{
  const { STAR_BOOST, BIG_JUMP, rocketLift, starHeight, STAR_LAND } = await import("../src/engine.js");
  const { THEMES, GOALS, trackOpen, rankWait, nextLockedIn, RANK_UNLOCKS } = await import("../src/data.js");
  const at = i => i * SEG - (15 * SEG + SEG * 0.5) + 1;   // a segment index as a race distance (START = 15)
  const moon = TRACKS.filter(t => t.world === "moon").sort((a, b) => a.diff - b.diff);
  check("the Moon has eight tracks, each a small step harder than the one before", moon.length === 8 && moon.every((t, i) => !i || (t.diff > moon[i - 1].diff && t.diff - moon[i - 1].diff <= 0.16)),
    moon.map(t => t.id + " " + t.diff).join(", "));
  check("each new Moon track opens with a win on a Moon track", ["meteor", "launch", "bigcrater", "darkside"].every(id => track(track(id).after)?.world === "moon"), "");
  {
    const S = { rank: 22, research: { moonTires: 1 }, best: {}, bestD: { "crater:normal": 1 }, opened: {}, parent: {} };
    check("a win on Crater Hop opens Meteor Shower", trackOpen(S, track("meteor")) && !trackOpen(S, track("launch")), "");
    // v1.51: one of the four for each of the Moon's ranks, and the old chain waits for no rank
    const NEW = { meteor: 22, launch: 23, bigcrater: 24, darkside: 25 }, all = Object.fromEntries(moon.map(t => [t.id + ":normal", 1])), M = r => ({ ...S, rank: r, bestD: all });
    check("each new Moon track opens at its own rank", Object.entries(NEW).every(([id, r]) => !trackOpen(M(r - 1), track(id)) && rankWait(M(r - 1), track(id)) === r && trackOpen(M(r), track(id)) && !rankWait(M(r), track(id)) && RANK_UNLOCKS[r].text.includes(track(id).name)) && TRACKS.filter(t => t.rank).length === 4, "");
    check("the first Moon tracks wait for no rank", ["crater", "moonbase", "asteroid", "earthrise"].every(id => trackOpen(M(20), track(id))), "");
    check("a Moon track that is open stays open below its rank", trackOpen({ ...S, rank: 20, opened: { darkside: 1 } }, track("darkside")) && trackOpen({ ...S, rank: 20, best: { launch: 3 } }, track("launch")), "");
    check("a lock says the win first, then the rank", !rankWait({ ...S, rank: 20, bestD: {} }, track("meteor")) && rankWait({ ...S, rank: 20 }, track("meteor")) === 22, "");
    check("the list shows the track a win opens before one that waits for a rank", nextLockedIn({ ...S, rank: 20 }, "moon").id === "asteroid" && nextLockedIn(M(20), "moon")?.id === "meteor" && nextLockedIn(M(23), "moon")?.id === "bigcrater" && nextLockedIn(M(25), "moon") === null, [nextLockedIn({ ...S, rank: 20 }, "moon")?.id, nextLockedIn(M(20), "moon")?.id].join(" "));
    S.best.meteor = 1;
    check("the Moon goal counts a win on a new Moon track", GOALS.find(g => g.id === "moon1").have(S) === 1, "");
  }
  // 🌠 Meteor Shower: stars in a lane, a boost once a lap, and only on that track
  {
    const T = buildTrack(track("meteor")), stars = T.segs.filter(s => s.star != null);
    check("Meteor Shower has fallen stars in the lanes", stars.length >= 8 && stars.every(s => [-0.55, 0, 0.55].includes(s.star) && !s.ramp && !s.gap && s.boost === null), `${stars.length} stars`);
    check("no other track has stars", TRACKS.filter(t => t.id !== "meteor" && t.world !== "toy").every(t => !buildTrack(t).segs.some(s => s.star != null)), "");
    const r = scene("meteor", { from: at(stars[0].index) - SEG * 3 }), s = r.T.segs[stars[0].index], p = r.player; p.offset = s.star; r.boostT = 0;
    let boosts = 0, pops = 0;
    run(r, 0.4, q => { if (q.boostT > STAR_BOOST - 0.05) boosts++; pops = q.popups.filter(u => u.text === "STAR BOOST!").length; });
    const first = r.runStats.stars;
    r.touch(r.T.segs[s.index]);
    check("driving through a star gives a boost, once a lap", first === 1 && boosts > 0 && pops === 1 && r.runStats.stars === 1 && s.starLap === 0, `stars ${first} then ${r.runStats.stars}, popups ${pops}`);
    check("a star is in the sky far ahead and on the road near", starHeight(STAR_LAND) === 0 && starHeight(STAR_LAND + 40) > 2000 && starHeight(5) === 0, "");
    const r2 = scene("meteor"); check("a new race puts every star back", r2.T.segs.filter(q => q.star != null).every(q => q.starLap === -1), "");
  }
  // 🕳️ Big Crater Jump: its ramps throw a car higher than on Crater Hop, over a crater
  {
    const peak = id => {
      const T = buildTrack(track(id)), k = T.segs.findIndex((s, i) => i > 30 && s.rampStart), r = scene(id, { from: at(k) - SEG * 2 }), p = r.player;
      let top = 0, pop = false; run(r, 4, () => { top = Math.max(top, p.air); pop = pop || r.popups.some(u => u.text === "BIG JUMP!"); });
      return { top, crater: r.T.segs.some(s => s.crater != null), pop };
    };
    const big = peak("bigcrater"), small = peak("crater");
    check("Big Crater Jump throws the car much higher", big.top > small.top * 1.4 && big.crater && !small.crater && big.pop && !small.pop, `${Math.round(big.top)} vs ${Math.round(small.top)}`);
    check("the big jump is a real step up", BIG_JUMP > 1.1 && BIG_JUMP < 1.5, `BIG_JUMP ${BIG_JUMP}`);
  }
  // 🚀 Rocket Launch: rockets beside the road that lift off as the car comes near
  {
    const T = buildTrack(track("launch")), rockets = T.segs.filter(s => s.rocket);
    check("Rocket Launch has rockets beside the road", rockets.length >= 6 && rockets.every(s => Math.abs(s.rocket) > 1.5 && Math.abs(s.rocket) < 2.2), `${rockets.length} rockets`);
    check("no other track has rockets", TRACKS.filter(t => t.id !== "launch" && t.world !== "toy").every(t => !buildTrack(t).segs.some(s => s.rocket)), "");
    check("a rocket waits, then lifts off faster and faster", rocketLift(90) === 0 && rocketLift(36) === 0 && rocketLift(20) > 0 && rocketLift(20) < 0.5 && rocketLift(0) === 1, "");
  }
  // 🔦 Dark Side Dash: headlights on, no sun and no Earth
  check("Dark Side Dash is dark with headlights", THEMES[track("darkside").theme].lights === true && THEMES[track("darkside").theme].noSun === true && !THEMES[track("darkside").theme].earth && track("darkside").world === "moon", "");
}

/* ---------- 🌊 four more Ocean tracks, one new thing each (v1.25) ---------- */
{
  const { WHIRL_KEEP, WHIRL_REACH, SPIN_T, turtleX, TURTLE_FROM } = await import("../src/engine.js");
  const { THEMES, GOALS, trackOpen } = await import("../src/data.js");
  const at = i => i * SEG - (15 * SEG + SEG * 0.5) + 1;   // a segment index as a race distance (START = 15)
  const sea = TRACKS.filter(t => t.world === "ocean").sort((a, b) => a.diff - b.diff), NEW = ["sunken", "whirlpool", "turtles", "midnight"];
  check("the Ocean has eight tracks, each a small step harder than the one before", sea.length === 8 && sea.every((t, i) => !i || (t.diff > sea[i - 1].diff && t.diff - sea[i - 1].diff <= 0.16)),
    sea.map(t => t.id + " " + t.diff).join(", "));
  check("each new Ocean track opens with a win on an Ocean track", NEW.every(id => track(track(id).after)?.world === "ocean"), "");
  {
    const S = { rank: 25, research: { moonTires: 1, snorkel: 1 }, best: {}, bestD: { "kelp:normal": 1 }, opened: {}, parent: {} };
    check("a win on Kelp Forest opens Sunken Ship", trackOpen(S, track("sunken")) && !trackOpen(S, track("whirlpool")), "");
    S.best.midnight = 1;
    check("the Ocean goal counts a win on a new Ocean track", GOALS.find(g => g.id === "ocean1").have(S) === 1, "");
  }
  // 🚢 Sunken Ship: its tunnels are ships, and no other track has a ship
  {
    const T = buildTrack(track("sunken")), tun = T.segs.filter(q => q.tunnel), starts = T.segs.filter(q => q.tunnelStart).length;
    check("Sunken Ship drives through ships", starts >= 3 && tun.every(q => q.ship), `${starts} ships, ${tun.length} pieces`);
    check("no other track has a ship tunnel", TRACKS.filter(t => t.id !== "sunken" && t.world !== "toy").every(t => !buildTrack(t).segs.some(q => q.ship)), "");
  }
  // 🌀 Whirlpool Way: whirlpools in a lane that pull, spin and slow, once a lap, and only there
  {
    const T = buildTrack(track("whirlpool")), tops = T.segs.filter(q => q.whirlTop);
    check("Whirlpool Way has whirlpools in the lanes, clear of ramps, pads, boxes and coins", tops.length >= 6 && tops.every(q => [-0.55, 0, 0.55].includes(q.whirl)) &&
      T.segs.filter(q => q.whirl != null).every(q => !q.ramp && !q.gap && !q.boxes && q.boost === null && !q.coins.length && q.vent == null), `${tops.length} whirlpools`);
    check("no other track has whirlpools", TRACKS.filter(t => t.id !== "whirlpool" && t.world !== "toy").every(t => !buildTrack(t).segs.some(q => q.whirl != null)), "");
    // the pull: the same drive with and without the whirlpool, not steering, from beside it
    const w = tops[1], lane = w.whirl, side = lane > 0 ? -1 : 1, start = lane + side * 0.5;
    const closest = (pull, steer) => {
      const r = scene("whirlpool", { from: at(w.index - 12) }); r.player.offset = start; r.player.speed = r.stats.maxSpeed * 0.6;
      const zone = r.T.segs.filter(q => q.whirlC === w.index), keep = zone.map(q => q.whirl);
      if (!pull) zone.forEach(q => { q.whirl = null; });
      let best = 9; run(r, 0.9, q => { if (steer) q.input[side < 0 ? "left" : "right"] = true; if (q.segAt(q.player.dist).index <= w.index) best = Math.min(best, Math.abs(q.player.offset - lane)); });
      zone.forEach((q, k) => { q.whirl = keep[k]; });
      return best;
    };
    const free = closest(false, false), pulled = closest(true, false), away = closest(true, true);
    check("a whirlpool pulls a car that does not steer toward its middle", pulled < free - 0.15, `${pulled.toFixed(2)} vs ${free.toFixed(2)} without it`);
    check("steering away gets out of the pull", away > pulled + 0.2 && away > 0.35, `${away.toFixed(2)} steering away`);
    check("the pull reaches about a lane", WHIRL_REACH > 0.5 && WHIRL_REACH < 1, `WHIRL_REACH ${WHIRL_REACH}`);
    // the middle: a spin and a slowdown, once a lap; Turbo keeps the speed
    const r = scene("whirlpool", { from: at(w.index) }), p = r.player; p.offset = lane; const v = p.speed = r.stats.maxSpeed;
    r.touch(w);
    const once = p.speed, spun = r.spinT > 0 && r.popups.some(u => u.text === "SPIN!") && r.runStats.whirls === 1;
    r.touch(r.T.segs[w.index + 1]);
    check("the middle of a whirlpool spins the car and slows it, once a lap", spun && Math.abs(once / v - WHIRL_KEEP) < 0.01 && p.speed === once && r.runStats.whirls === 1, `kept ${(once / v).toFixed(3)}, whirls ${r.runStats.whirls}`);
    check("a spin lasts under a second", SPIN_T > 0.3 && SPIN_T <= 1, `SPIN_T ${SPIN_T}`);
    const r2 = scene("whirlpool", { from: at(w.index) }); r2.player.offset = lane; r2.nitroT = 1; const v2 = r2.player.speed; r2.touch(w);
    check("with Turbo on, a whirlpool spins the car but keeps its speed", r2.player.speed === v2 && r2.spinT > 0, "");
    const r3 = scene("whirlpool", { from: at(w.index) }); r3.player.offset = lane + 0.6 * side; r3.touch(w);
    check("beside the middle there is no spin", !(r3.spinT > 0), "");
  }
  // 🐢 Turtle Cove: turtles that swim across high over the road as the car comes near
  {
    const T = buildTrack(track("turtles")), turtles = T.segs.filter(q => q.turtle);
    check("Turtle Cove has sea turtles", turtles.length >= 8 && turtles.every(q => q.turtle === 1 || q.turtle === -1), `${turtles.length} turtles`);
    check("no other track has turtles", TRACKS.filter(t => t.id !== "turtles" && t.world !== "toy").every(t => !buildTrack(t).segs.some(q => q.turtle)), "");
    check("a turtle waits beside the road, then swims across it", turtleX(1, 120) === 2.4 && turtleX(1, 5) === -2.4 && turtleX(-1, 120) === -2.4 && turtleX(1, TURTLE_FROM) === 2.4, "");
    // over the road only when it is near enough to be big: the first version crossed the middle 52 segments ahead,
    // too small to see in the sweep's frame
    const over = []; for (let a = 0; a <= 120; a++) if (Math.abs(turtleX(1, a)) < 1) over.push(a);
    check("a turtle is over the road only while it is near", over.length > 5 && Math.max(...over) <= 45 && Math.min(...over) >= 15, `over the road ${over[0]} to ${over.at(-1)} segments ahead`);
  }
  // 🦑 Midnight Zone: deep and dark, headlights on, still under the sea
  {
    const th = THEMES[track("midnight").theme];
    check("the Midnight Zone is dark and deep with headlights", th.deep === true && th.lights === true && th.water === true && track("midnight").world === "ocean" && th !== THEMES.ocean, "");
  }
}

/* ---------- 🧊 four more Glacier tracks, one new thing each (v1.26) ---------- */
{
  const { ballX, BALL_FROM, penguinX, PENGUIN_STOP, PENGUIN_UP } = await import("../src/engine.js");
  const { THEMES, GOALS, trackOpen } = await import("../src/data.js");
  const at = i => i * SEG - (15 * SEG + SEG * 0.5) + 1;   // a segment index as a race distance (START = 15)
  const ice = TRACKS.filter(t => t.world === "glacier").sort((a, b) => a.diff - b.diff), NEW = ["icebridge", "snowball", "penguins", "snowstorm"];
  check("the Glacier has eight tracks, each a small step harder than the one before", ice.length === 8 && ice.every((t, i) => !i || (t.diff > ice[i - 1].diff && t.diff - ice[i - 1].diff <= 0.16)),
    ice.map(t => t.id + " " + t.diff).join(", "));
  check("each new Glacier track opens with a win on a Glacier track", NEW.every(id => track(track(id).after)?.world === "glacier"), "");
  {
    const S = { rank: 35, research: { moonTires: 1, snorkel: 1, iceStuds: 1 }, best: {}, bestD: { "icecave:normal": 1 }, opened: {}, parent: {} };
    check("a win on Ice Cave opens Ice Bridge", trackOpen(S, track("icebridge")) && !trackOpen(S, track("snowball")), "");
    S.best.snowstorm = 1;
    check("the Glacier goal counts a win on a new Glacier track", GOALS.find(g => g.id === "glacier1").have(S) === 1, "");
  }
  const others = id => TRACKS.filter(t => t.id !== id && t.world !== "toy");
  // 🌉 Ice Bridge: long bridges with ice rails on both sides, nothing beside them
  {
    const T = buildTrack(track("icebridge")), bridge = T.segs.filter(q => q.bridge), starts = T.segs.filter(q => q.bridgeStart).length;
    check("Ice Bridge has long bridges with rails and nothing beside them", starts >= 3 && bridge.every(q => q.rail && !q.sprites.length && !q.ramp && !q.gap && !q.finish), `${starts} bridges, ${bridge.length} pieces`);
    check("no other track has a bridge", others("icebridge").every(t => !buildTrack(t).segs.some(q => q.bridge)), "");
    // steering hard into the edge on a bridge: the rail keeps the car on the road
    const k = T.segs.findIndex(q => q.bridgeStart), r = scene("icebridge", { from: at(k + 2) }), p = r.player; p.speed = r.stats.maxSpeed * 0.7;
    let widest = 0; run(r, 1.2, q => { q.input.right = true; if (q.segAt(p.dist).bridge) widest = Math.max(widest, Math.abs(p.offset)); });
    check("the ice rails keep a car on a bridge", widest > 0.8 && widest <= RAIL_IN + 0.02, `widest ${widest.toFixed(2)}`);
  }
  // ⛄ Snowball Roll: every snowbank is a snowball that rolls in from the side and stops in its lane
  {
    const T = buildTrack(track("snowball")), banks = T.segs.filter(q => q.snow != null);
    check("Snowball Roll's snowbanks are snowballs", banks.length >= 6 && banks.every(q => q.ball === 1 || q.ball === -1), `${banks.length} snowbanks`);
    check("no other track has snowballs", others("snowball").every(t => !buildTrack(t).segs.some(q => q.ball)), "");
    check("a snowball rolls in from beside the road and stops in its lane", Math.abs(ballX(0.55, 1, BALL_FROM)) > 2 && Math.abs(ballX(-0.55, -1, BALL_FROM)) > 2 && ballX(0.55, -1, 0) === 0.55 &&
      Math.abs(ballX(0, 1, 40) - 0) < 0.1 && ballX(0, 1, 100) > ballX(0, 1, 60), "");
    // a snowball slows a car the same as a snowbank does
    const keep = id => {
      const s = buildTrack(track(id)).segs.find((q, i) => i > 30 && q.snow != null), r = scene(id), p = r.player; p.offset = s.snow; const v = p.speed;
      r.touch(r.T.segs[s.index]); return p.speed / v;
    };
    const ball = keep("snowball"), bank = keep("icecave");
    check("a snowball slows the car like a snowbank", ball < 0.95 && Math.abs(ball - bank) < 1e-9, `keeps ${ball.toFixed(3)} vs ${bank.toFixed(3)}`);
  }
  // 🐧 Penguin Slide: rows of penguins slide toward the road and stand beside it. Only to see.
  {
    const T = buildTrack(track("penguins")), pens = T.segs.filter(q => q.penguin);
    check("Penguin Slide has rows of penguins", pens.length >= 12 && pens.every(q => q.penguin === 1 || q.penguin === -1), `${pens.length} penguins`);
    check("no other track has sliding penguins", others("penguins").every(t => !buildTrack(t).segs.some(q => q.penguin)), "");
    check("a penguin slides in from far out and stops beside the road, off it", penguinX(120) > 4 && penguinX(24) > PENGUIN_STOP + 0.4 && PENGUIN_UP <= 16 && penguinX(PENGUIN_UP) === PENGUIN_STOP && penguinX(0) === PENGUIN_STOP && PENGUIN_STOP > RAIL_IN + 0.3, "");
    check("nothing else stands where the penguins slide", pens.every(q => !q.sprites.some(u => Math.sign(u.offset) === q.penguin)), "");
  }
  // 🌨️ Snowstorm Run: a gray storm, no sun or northern lights, headlights on, still on the ice
  {
    const th = THEMES[track("snowstorm").theme];
    check("Snowstorm Run is a snowstorm with headlights", th.storm === true && th.lights === true && th.noSun === true && !th.aurora && th.ice === true && th.snow === true && track("snowstorm").world === "glacier" && th !== THEMES.glacier, "");
  }
}

console.log(failed ? `\n${failed} physics check(s) FAILED (${passed} passed)` : `\nAll ${passed} physics checks passed`);
process.exit(failed ? 1 : 0);
