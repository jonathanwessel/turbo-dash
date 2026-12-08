// ☁️ Cloud Kingdom physics checks (v1.29, part of npm test): the rainbow stretches, the bouncy clouds and the wind in
// the pure race code (src/toy/race.js and src/toy/track.js), with the slowest car that can reach them (a stock Zippy)
// and the fastest full car (Storm Crown, every upgrade and every sky research).
//   node scripts/test-cloud.mjs
import { TRACKS, CARS, UPGRADE_MAX, is3d } from "../src/data.js";
import { statsFor } from "../src/stats.js";
import { ToyRace, V0 } from "../src/toy/race.js";
import { runRace } from "./racebot.mjs";
import { buildToyTrack, RAINBOW, CLOUD, WIND, rainbowX, windAt, LIMIT, DS } from "../src/toy/track.js";

let fails = 0, checks = 0;
const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } };
const tr = id => TRACKS.find(t => t.id === id);
const car = id => CARS.find(c => c.id === id);
const none = { engine: 0, turbo: 0, tires: 0, magnet: 0 }, full = { engine: UPGRADE_MAX, turbo: UPGRADE_MAX, tires: UPGRADE_MAX, magnet: UPGRADE_MAX };
const SKY = { windShield: 5, rainbowShine: 5, cloudSprings: 5, skyEngine: 5, loopGrip: 5, boosterTune: 5, wallBumpers: 5 };
const SLOW = { name: "a stock Zippy", s: statsFor(car("zippy"), none, {}), c: car("zippy") };
const FAST = { name: "a full Storm Crown", s: statsFor(car("stormCrown"), full, SKY), c: car("stormCrown") };
const hooks = () => ({ sfx() {}, engine() {}, onFinish() {}, onPower() {} });
/* a race on track id with the car placed at distance s, sideways x, at its own top speed, alone */
function at(id, who, s, x = 0, opts = {}) {
  const r = new ToyRace(null, hooks());
  r.setup(tr(id), "race", who.c, who.s, { diff: "normal", trial: true, ...opts });
  r.state = "race"; r.count = 0;
  const p = r.player; p.dist = s; p.x = x; p.speed = r.topSpeed(); r.prevIdx = Math.floor(((s % r.T.L) + r.T.L) % r.T.L / DS) % r.T.N;
  return r;
}

// 1. each Cloud Kingdom track has its one new thing, Whirlwind Way has all three, and no other 3D track has any
{
  const has = id => { const T = buildToyTrack(tr(id)); return { rb: T.rainbows.length, cl: T.clouds.length, wi: T.winds.length }; };
  const want = { rainbow: ["rb"], bounce: ["cl"], windy: ["wi"], storm: ["rb", "cl", "wi"] };
  for (const [id, keys] of Object.entries(want)) {
    const h = has(id);
    check(keys.every(k => h[k] >= 1) && Object.keys(h).filter(k => !keys.includes(k)).every(k => h[k] === 0), `${id}: has ${JSON.stringify(h)}, wants only ${keys.join(" ")}`);
  }
  check(has("rainbow").rb >= 2 && has("bounce").cl >= 3 && has("windy").wi >= 2, "each Cloud track has its new thing more than once a lap");
  for (const t of TRACKS.filter(t => is3d(t) && t.world !== "cloud")) { const h = has(t.id); check(!h.rb && !h.cl && !h.wi, `${t.id}: a Toy track got rainbows, clouds or wind`); }
  check(TRACKS.filter(t => t.world === "cloud").every(t => is3d(t) && Math.abs(t.diff - 13.25) > 0 && t.diff > 13.25), "Cloud tracks race in 3D, a step above Bedtime Dash");
}

// 2. a bouncy cloud throws the car up, with a ceiling: the slowest and the fastest car both fly under a second, land on
// the track ahead (no fall, no toy hand) and get a landing boost
for (const who of [SLOW, FAST]) {
  const T = buildToyTrack(tr("bounce")), cl = T.clouds[0];
  const r = at("bounce", who, cl.s0 - 6, cl.x), p = r.player;
  let flew = false, top = 0, vy = 0, landed = false, boost = 0, fell = false, t = 0;
  for (; t < 4 && !landed; t += 1 / 60) {
    r.update(1 / 60);
    if (p.fly && !flew) { flew = true; vy = p.vy; }
    if (p.fly) top = Math.max(top, p.air);
    if (p.fallT > 0) fell = true;
    if (flew && !p.fly) { landed = true; boost = r.boostT; }
  }
  check(flew && vy <= CLOUD.vy[1] && (vy >= CLOUD.vy[0] || vy >= CLOUD.reach * 30 / (2 * p.speed) - 0.01), `${who.name}: a cloud throws it up at ${vy.toFixed(1)} (between ${CLOUD.vy[0]} and ${CLOUD.vy[1]})`);
  check(landed && !fell && p.airT < 1.05 && top < 4 && p.dist - (cl.s0 - 0.5) < CLOUD.reach + CLOUD.len + 2, `${who.name}: flies ${p.airT.toFixed(2)} s, ${top.toFixed(1)} high, and lands on the track (fell: ${fell})`);
  check(boost > 0.5 && r.runStats.bounces === 1, `${who.name}: lands with a boost (${boost.toFixed(2)} s) and counts one bounce`);
}
{ // every cloud has room for the longest flight (the launch ceiling at the fastest full car's speed) before any loop or gap
  const far = CLOUD.reach + 2;   // the flight's cap (checked below with real flights)
  for (const id of ["bounce", "storm"]) { const T = buildToyTrack(tr(id));
    const bad = T.clouds.filter(c => { for (let s = c.s0; s < c.s0 + far; s += DS) if (T.flag[Math.floor(s / DS) % T.N] & 3) return true; return false; });
    check(!bad.length, `${id}: ${bad.length} of ${T.clouds.length} clouds have a loop or a gap within the longest flight (${far.toFixed(0)})`); }
}
{ // Cloud Springs makes the landing boost longer; a car beside the cloud does not bounce
  const T = buildToyTrack(tr("bounce")), cl = T.clouds[0];
  const land = lab => { const who = { c: car("glider"), s: statsFor(car("glider"), full, lab) }, r = at("bounce", who, cl.s0 - 6, cl.x), p = r.player; let was = false;
    for (let t = 0; t < 4; t += 1 / 60) { r.update(1 / 60); if (p.fly) was = true; if (was && !p.fly) return r.boostT; } return 0; };
  check(land({ cloudSprings: 5 }) > land({}) * 1.5, "Cloud Springs 5 makes the boost after a bounce longer");
  const side = cl.x > 0 ? cl.x - 3.6 : cl.x + 3.6, r = at("bounce", SLOW, cl.s0 - 6, side); let up = false;
  for (let t = 0; t < 1; t += 1 / 60) { r.input.left = r.input.right = false; r.update(1 / 60); if (r.player.fly) up = true; }
  check(!up, "a car one lane beside the cloud drives past it");
}

// 3. a rainbow: a car that stays on the band goes faster than one beside it, by about RAINBOW.top
for (const who of [SLOW, FAST]) {
  const T = buildToyTrack(tr("rainbow")), rb = T.rainbows.find(r => r.s1 - r.s0 > 50);
  // beside it: right by the wall
  const away = () => LIMIT - 0.1;   // the band never reaches the wall (amp + half < LIMIT), so the wall side is off it
  // plain: the same path along the band with the rainbow taken off the track (flag bit 8), so only the rainbow differs
  const run = (follow, plain = false) => { const r = at("rainbow", who, rb.s0 + 2, follow ? rainbowX(rb, rb.s0 + 2) : away(rb.s0 + 2)), p = r.player; let sum = 0, n = 0;
    const keep = Float32Array.from(T.flag); if (plain) for (let i = 0; i < T.N; i++) T.flag[i] = T.flag[i] & ~8;
    while (p.dist < rb.s0 + 40) { const want = follow ? rainbowX(rb, p.dist % T.L) : away(p.dist % T.L); r.input.right = p.x < want - 0.2; r.input.left = p.x > want + 0.2; r.update(1 / 60); if (p.dist > rb.s0 + 20) { sum += p.speed; n++; } }
    T.flag.set(keep);
    return { v: sum / n, rains: r.runStats.rainbows }; };
  const on = run(true), off = run(false), plain = run(true, true);
  check(on.v > plain.v * 1.04 && on.v < plain.v * (RAINBOW.top + 0.12), `${who.name}: on the rainbow ${on.v.toFixed(1)}, the same path with no rainbow ${plain.v.toFixed(1)} (about ${RAINBOW.top}x)`);
  check(on.rains === 1 && off.rains === 0, `${who.name}: the RAINBOW! moment counts once on it (${on.rains}) and never beside it (${off.rains})`);
}

check(RAINBOW.amp + RAINBOW.half < LIMIT - 0.3, "the rainbow band stays clear of the walls, so a car can always drive beside it");

// 4. the wind pushes where the car is (its own stretch, eased in and out), Wind Shield pushes back, and steering beats it
{
  const T = buildToyTrack(tr("windy")), w = T.winds[0], mid = (w.s0 + w.s1) / 2;
  check(windAt(T, mid) === w.dir * WIND.push && windAt(T, w.s0 - 2) === 0 && windAt(T, w.s1 + 2) === 0 && Math.abs(windAt(T, w.s0 + WIND.ramp / 2)) < WIND.push, "the wind blows only on its stretch, eased in at its ends");
  check(windAt(T, mid + T.L) === windAt(T, mid), "the wind blows on the second lap too");
  const drift = (who, steer) => { const r = at("windy", who, w.s0 + WIND.ramp, 0), p = r.player; let t = 0;
    for (; t < 1 && p.dist < w.s1 - WIND.ramp; t += 1 / 60) { if (steer) { r.input.right = p.x < -0.1; r.input.left = p.x > 0.1; } r.update(1 / 60); }
    return { x: p.x, t }; };
  const slow = drift(SLOW, false), shield = drift({ c: SLOW.c, s: statsFor(SLOW.c, none, { windShield: 5 }) }, false);
  check(Math.sign(slow.x) === w.dir && Math.abs(slow.x) > WIND.push * slow.t * 0.8 && Math.abs(slow.x) < LIMIT, `with no steering the wind pushes a car ${slow.x.toFixed(2)} sideways in ${slow.t.toFixed(2)} s`);
  check(Math.abs(shield.x) < Math.abs(slow.x) * 0.7, `Wind Shield 5 pushes back (${shield.x.toFixed(2)} against ${slow.x.toFixed(2)})`);
  for (const who of [SLOW, FAST]) { const held = drift(who, true); check(Math.abs(held.x) < 0.5, `${who.name}: steering holds the middle in the wind (${held.x.toFixed(2)})`); }
  // gusts: on Whirlwind Way the push comes and goes along its stretch, never more than on Windy Heights
  const S = buildToyTrack(tr("storm")), g = S.winds[0], vals = []; for (let s = g.s0 + WIND.ramp; s < g.s1 - WIND.ramp; s += 1) vals.push(Math.abs(windAt(S, s)));
  check(Math.max(...vals) <= WIND.push + 1e-9 && Math.min(...vals) < WIND.push * 0.5, `Whirlwind Way's gusts come and go (${Math.min(...vals).toFixed(2)} to ${Math.max(...vals).toFixed(2)})`);
}

// 5. the menu demo drives itself through all of it (no wind or bounce in a demo)
{ const r = new ToyRace(null, hooks()); r.setup(tr("storm"), "demo", car("zippy"), SLOW.s, {}); let bad = false;
  for (let t = 0; t < 30; t += 1 / 60) { r.update(1 / 60); if (r.player.fly && r.player.cloud) bad = true; if (Math.abs(r.player.x) > LIMIT + 1e-6) bad = true; }
  check(!bad && r.player.dist > 300, `the menu demo drives Whirlwind Way without bouncing or leaving the track (${r.player.dist.toFixed(0)})`); }

// 6. winning is earned: hands-off driving in the world's own shop car (Sky Glider, no upgrades) finishes last on every
// Cloud track (at the Toy rivals' speed it placed 3rd and 4th on Cloud Bounce and Windy Heights)
for (const t of TRACKS.filter(t => t.world === "cloud")) {
  const real = Math.random; let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const places = []; for (let k = 0; k < 4; k++) places.push(runRace(t, car("glider"), none, "normal", "hands").place);
  Math.random = real;
  check(places.every(p => p === 6), `${t.id}: hands-off Sky Glider finishes ${places.join(" ")} (should be last every time)`);
}

console.log(fails ? `\n✖ ${fails} of ${checks} Cloud Kingdom checks failed` : `✔ ${checks} Cloud Kingdom checks passed`);
process.exit(fails ? 1 : 0);
