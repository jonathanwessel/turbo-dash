// 🧸 Checks for the teddy run in Toy Track World (v1.83, BEAR in src/icecream.js on the 3D engine), part of npm test:
// 1. ten teddies on every toy road, on both walls, none by a loop, a gap, a booster or the start arch, the same every time
// 2. each is in the picture for a second or more before it hops, on a tablet and both phones: the race's own camera rebuilt here, with the walls and the road in the way counted
// 3. one hops on from near its wall and not from the middle, the other side or behind, also to a car in the air
// 4. a wall and a fall take one, a car near the wall and a shield none, and no wall slows or changes a plain race
// 5. every car drives a run alike, the reward and the hats, and the screen's connections
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { CARS, PACE, TRACKS, trialPay } from "../src/data.js";
import { SEATS } from "../src/bear-draw.js";
import { DARES, HATS } from "../src/hats.js";
import { BEAR, bearRoad, chickRoad, iceHatNext, iceHatSay, iceStats, jobOf } from "../src/icecream.js";
import { iceReward } from "../src/rules.js";
import { statsFor } from "../src/stats.js";
import { bearStops } from "../src/toy/bears.js";
import { ToyRace } from "../src/toy/race.js";
import { HW, LIMIT, WALL_H, buildToyTrack, sampleAt, toyPoint } from "../src/toy/track.js";
import { BEAR_GARAGES, BEAR_ROADS, iceRun } from "./icebot.mjs";
let failed = 0, n = 0; const check = (ok, msg) => { n++; if (!ok) { failed++; console.log("  ✖ " + msg); } };
const T = id => TRACKS.find(t => t.id === id), DT = 1 / 80;
check(BEAR_ROADS.length === 8 && BEAR_ROADS.every(t => bearRoad(t) && !chickRoad(t) && jobOf(t) === BEAR) && !bearRoad(T("farm")) && !bearRoad(T("rainbow")), "8 toy roads with teddies, and none elsewhere");
for (const t of BEAR_ROADS) {
  const R = buildToyTrack(t), S = bearStops(R), side = S.map(s => s.side), end = R.L * t.laps;
  check(S.length === 10 && S.every((s, i) => s.at > 50 && s.at < end - 30 && (!i || s.at - S[i - 1].at > 60)), `${t.id}: ten teddies, well apart (${S.map(s => s.at)})`);
  check(side.filter(s => s > 0).length >= 4 && side.filter(s => s < 0).length >= 4 && !side.some((s, i) => i > 1 && s === side[i - 1] && s === side[i - 2]), `${t.id}: teddies on both walls, never three in a row (${side})`);
  const bad = S.filter(s => { const q = s.at % R.L; if (q < 12 || q > R.L - 6) return true; for (let k = -10; k <= 5; k++) if (R.flag[sampleAt(R, q + k)] & 7) return true; return false; }); check(!bad.length, `${t.id}: a teddy sits by a loop, a gap, a booster or the start arch (${bad.map(s => s.at)})`);
  check(JSON.stringify(S) === JSON.stringify(bearStops({ ...R })), `${t.id}: the same places every time`);
}
{ // 2. the camera of ToyView.draw: 7 behind the car on the track, 3 over it, looking 8 ahead of the car
  const V = a => new THREE.Vector3(...a), at = (R, A, i) => V([R[A + "x"][i], R[A + "y"][i], R[A + "z"][i]]); let least = Infinity, who = "";
  const seen = (R, s, stop, aspect, x) => { const cam = new THREE.PerspectiveCamera(62, aspect, 0.3, 2000), b = sampleAt(R, s - 7), i = sampleAt(R, s); cam.position.copy(V(toyPoint(R, s - 7, x * 0.6))).addScaledVector(at(R, "u", b), 3); cam.up.copy(at(R, "u", i)); cam.lookAt(V(toyPoint(R, s, x)).addScaledVector(at(R, "f", i), 8).addScaledVector(at(R, "u", i), 1)); cam.updateMatrixWorld();
    const head = V(toyPoint(R, stop.at, stop.side * (HW + 0.17), WALL_H + 1.3)), v = head.clone().project(cam); if (v.z > 1 || Math.abs(v.x) > 0.95 || v.y > 0.72 || v.y < -0.95) return false;
    for (let k = 1; k < 60; k++) { const q = cam.position.clone().lerp(head, k / 60); let near = null; for (let g = -8; g < stop.at - s + 4; g += 1) { const c = V(toyPoint(R, s + g)), d = c.distanceToSquared(q); if (!near || d < near.d) near = { d, g, c }; } const j = sampleAt(R, s + near.g), o = q.clone().sub(near.c), X = Math.abs(o.dot(at(R, "r", j))), h = o.dot(at(R, "u", j)); if (h > -0.35 && h < 0 && X < HW || X > HW - 0.05 && X < HW + 0.4 && h > -0.35 && h < WALL_H - 0.03) return false; } return true; };
  for (const t of BEAR_ROADS) { const R = buildToyTrack(t); for (const [k, s] of bearStops(R).entries()) for (const a of [1280 / 800, 740 / 360, 360 / 740]) { let run = 0; for (let g = 64; g >= BEAR.reach; g -= 2) if (seen(R, s.at - g, s, a, g < 34 ? s.side * 2.2 : 0)) run += 2; const secs = run / 28.6 / PACE; if (secs < least) { least = secs; who = `${t.id} teddy ${k + 1} at ${a.toFixed(2)}`; } } }
  check(least >= 1, `every teddy is seen for a second or more before it hops (${least.toFixed(1)} s for ${who})`); console.log(`  the teddy seen the shortest: ${who}, ${least.toFixed(1)} s (1.0 at least)`); }
const full = BEAR_GARAGES.full, run = (id = "bedroom", opts = { ice: true }) => { const r = new ToyRace(null, { sfx: x => r.log.push(x), engine() {}, onPower() {}, onFinish() {} }), car = { ...CARS.find(c => c.id === full.car), hat: "top", pet: "bunny" }; r.log = []; r.setup(T(id), "race", car, statsFor(car, full.ups, full.lab), { diff: "normal", autoSteer: 100, ...opts }); r.state = "race"; return r; };
const put = (r, dist, x, air = 0) => { const p = r.player; p.dist = dist; p.x = x; p.speed = 26; p.air = air; r.prevIdx = sampleAt(r.T, dist); if (r.ice) { r.ice.next = r.ice.stops.findIndex(s => s.at >= dist); if (r.ice.next < 0) r.ice.next = 10; } };
const past = (r, s, x, air = 0) => { put(r, s.at - 20, x, air); for (let k = 0; k < 400 && r.player.dist < s.at + 1; k++) { r.player.x = x; if (air) { r.player.fly = true; r.player.air = air; r.player.vy = 0; } r.update(DT); } return r; };
{ const r = run(), q = run("bedroom", {});
  check(r.rivals.length === 0 && r.autoLvl === 0 && r.hud().ice === 0 && r.ice.bear && !r.ice.cones.length && r.player.def.hat === "" && r.player.def.pet === "" && r.home === 1, "a teddy run is alone, with no Auto Steer, no bonus, and room on the roof");
  check(!q.ice && q.rivals.length === 5 && q.hud().ice === null && q.player.def.hat === "top" && q.player.def.pet === "bunny" && q.home > 1 && q.stats.maxSpeed > r.stats.maxSpeed, "a race on the same road is no teddy run"); }
for (const k of [0, 1, 5]) { const s = run().ice.stops[k], got = (x, air) => { const r = past(run(), s, x, air); return [r.ice.served, r.log.includes("friend")].join(); };
  check(got(s.side * 2.4) === "1,true" && got(s.side * 2.4, 4) === "1,true", `teddy ${k + 1} hops on from near, and to a car in the air (${got(s.side * 2.4)} ${got(s.side * 2.4, 4)})`); check(got(0) === "0,false" && got(-s.side * 2.4) === "0,false" && got(s.side * 1.5) === "0,false", `teddy ${k + 1} does not hop from the middle or the other side`); }
{ const push = (x, n, o = {}) => { const r = run("bedroom", o.opts || { ice: true }), s = r.ice?.stops[1].at ?? 359; put(r, s - 90, x); if (r.ice) { r.ice.scoops = r.ice.served = n; r.ice.next = 10; } if (o.shield) r.shieldT = 9; if (o.press) r.input[x > 0 ? "right" : "left"] = true; for (let t = 0; t < (o.secs || 0.5); t += DT) { if (!o.press) r.player.x = x; r.update(DT); } return r; };
  const one = push(3, 5, { press: true }), long = push(3, 5, { press: true, secs: 1.6 }), left = push(-3, 5, { press: true }), near = push(2.6, 5), none = push(3, 0, { press: true }), safe = push(3, 5, { press: true, shield: true });
  check(one.ice.scoops === 4 && one.ice.served === 4 && one.ice.dropped === 1 && one.ice.fellTo === 1 && one.popups.some(p => p.text === "OOPS!") && one.log.includes("splat") && left.ice.fellTo === -1, `a touch of the wall knocks one teddy off (${one.ice.scoops} of 5 left)`);
  check(long.ice.dropped === 2, `held on the wall for longer it takes one after the other (${long.ice.dropped})`);
  check(near.ice.dropped === 0 && none.ice.dropped === 0 && none.ice.scoops === 0 && safe.ice.dropped === 0, `near the wall, with none on the car, or with a shield, nobody falls (${near.ice.dropped}, ${none.ice.dropped}, ${safe.ice.dropped})`);
  const f = run(); put(f, 100, 0); f.ice.scoops = f.ice.served = 3; f.fall(120, "OOPS!"); check(f.ice.scoops === 2 && f.ice.served === 2, "a fall takes one too"); }
{ const same = ["week", "open", "full"].map(g => { const G = BEAR_GARAGES[g], c = CARS.find(q => q.id === G.car), S = iceStats(statsFor(c, G.ups, G.lab), T("bedroom")); return [S.handling, S.grip, S.slide, S.accel, S.boosterTune, S.windUp, S.wallBumper, S.curveTop, S.jump].join(); }); check(new Set(same).size === 1, `every car has the same tires and motor (${same})`);
  const [a, b] = ["week", "full"].map(g => iceRun(T("bedroom"), g, "good", 5)); check(a.served === 10 && b.served === 10 && Math.abs(a.secs - b.secs) < 12, `the first car and a full one drive alike (${a.secs.toFixed(0)} s and ${b.secs.toFixed(0)} s)`); }
{ const S = { coins: 0, hats: ["party"], ice: { best: {}, served: 45, runs: 6 }, fish: { best: {}, served: 45, runs: 6 }, chick: { best: {}, served: 35, runs: 6 }, bear: { best: {}, served: 0, runs: 0 }, stats: {}, school: { earned: 0, log: [], capT: 6, boosts: [] } }, t = T("bedroom"), r = n => iceReward(S, t, { served: n, coins: 0, time: 60, stats: {} }), got = [];
  const w = r(8); check(w.pay === trialPay(t, 1) + trialPay(t, 2) && w.medal === 2 && !w.hat && S.bear.best.bedroom === 8 && S.bear.served === 8 && S.chick.served === 35 && S.ice.served === 45, "a teddy run pays its medals and is kept apart from the other jobs");
  for (let k = 2; k <= 20; k++) { const h = r(8).hat; if (h) got.push(h.id + k); } check(got.join() === "nightcap6,teddy17" && !iceHatNext(S, "bear") && iceHatNext(S, "chick").left === 5, `the playroom's hats came at ${got}`);
  check([1, 2].map(n => iceHatSay(n, "bear")).join() === "1 teddy to a hat!,2 teddies to a hat!" && HATS.filter(h => h.bear).length === 2 && !DARES.some(h => h.bear), "the words for the teddies left, or the playroom's hats"); }
check(SEATS.length === 10 && SEATS.every((a, i) => SEATS.every((b, j) => i === j || Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.35)) && SEATS.every(([x, y]) => Math.abs(x) < 0.8 && y < 1), "the ten sit apart, no wider than the car and no taller than one row more");
{ const src = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), main = src("src/main.js"), view = src("src/toy/view.js");
  check(/"s-icetip"[^\n]*includes\(screen\)\) startRace\(w\.track\)/.test(main), "Go! on the first card does nothing while the 3D is still loading");
  check(main.includes("tip: drawBearTip") && main.includes('bear: "toy"') && main.includes("data-bears") && main.includes('raceTab = "bear"') && view.includes("placeBears(this.bears, race, pg, t)") && view.includes("drawBedBubble(") && LIMIT < HW, "the card, the list, the first card and the 3D drawing are connected"); }
if (failed) { console.log(`✖ ${failed} of ${n} teddy checks failed`); process.exit(1); }
console.log(`All ${n} teddy checks passed`);
