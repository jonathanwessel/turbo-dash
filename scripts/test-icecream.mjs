// 🍦 Checks for the ice cream run (v1.77, src/icecream.js on the classic engine), part of npm test:
// 1. on every Earth road: 10 friends, both sides, none behind a ramp or in a tunnel, a cone between them, the same every time
// 2. a run is alone, and a race on the same road is as it was
// 3. a friend is served from near on their side and on the ground, and not from the middle, the other side, the grass or the air
// 4. a cone and a BONK! cost one scoop each, no scoop no ice cream
// 5. a friend is in the picture when the scoop is thrown, on a tablet and both phones, and long enough before
// 6. the medals, the reward, the calm speed, and the screen's connections
import { readFileSync } from "node:fs";
import { CARS, TRACKS, trialPay } from "../src/data.js";
import { Race, SEG, buildTrack } from "../src/engine.js";
import { DARES, HATS } from "../src/hats.js";
import { CHICK, FISH, ICE, ICE_GOALS, chickRoad, fishRoad, iceCones, iceHatNext, iceHatSay, iceMedal, iceRoad, iceStops, serves } from "../src/icecream.js";
import { iceReward } from "../src/rules.js";
import { statsFor } from "../src/stats.js";
import { CHICK_ROADS, FISH_ROADS, ICE_GARAGES, ICE_ROADS, iceRun } from "./icebot.mjs";
let failed = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) { failed++; console.log("  ✖ " + msg); } };
import { schoolSpot } from "../src/fish-draw.js"; import { towerSpot } from "../src/chick-draw.js";
const START = 15, DT = 1 / 80, T = id => TRACKS.find(t => t.id === id), full = ICE_GARAGES.full;
const fake = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === "createLinearGradient" || k === "createRadialGradient" ? () => ({ addColorStop() {} }) : k === "measureText" ? () => ({ width: 50 }) : () => {}, set: (o, k, v) => (o[k] = v, true) });
const run = (id = "sunny", opts = { ice: true }, w = 1, h = 1) => { const ctx = fake(), log = [], r = new Race({ getContext: () => ctx, width: w, height: h }, { sfx: x => log.push(x), engine() {}, onPower() {}, onFinish: x => { r.done = x; } });
  r.log = log; const car = { ...CARS.find(c => c.id === full.car), hat: "top" }; r.setup(T(id), "race", car, statsFor(car, full.ups, full.lab), { diff: "normal", autoSteer: 100, ...opts }); r.state = "race"; return r; };
const put = (r, at, offset, air = 0) => { r.player.dist = at * SEG; r.player.offset = offset; r.player.speed = 5000; r.player.air = air; r.player.vy = 0; r.prevIdx = r.segAt(r.player.dist).index; r.ice.next = r.ice.stops.findIndex(s => s.at >= at); if (r.ice.next < 0) r.ice.next = 10; r.ice.cone = r.ice.cones.findIndex(s => s.at >= at); if (r.ice.cone < 0) r.ice.cone = 99; };
/* past the point `at`, held on one line */
const past = (r, at, offset, air = 0) => { put(r, at - ICE.reach - 3, offset, air); for (let k = 0; k < 400 && r.player.dist < (at + 1) * SEG; k++) { r.player.offset = offset; if (air) { r.player.air = air; r.player.vy = 0; } r.update(DT); } return r; };

check(ICE_ROADS.length === 16 && ICE_ROADS.every(iceRoad) && !iceRoad(T("crater")), "16 Earth roads, and none elsewhere");
check(FISH_ROADS.length === 8 && FISH_ROADS.every(t => fishRoad(t) && !iceRoad(t)) && !fishRoad(T("farm")) && !fishRoad(T("crater")), "8 Deep Blue roads with fish, and none elsewhere");
check(CHICK_ROADS.length === 8 && CHICK_ROADS.every(t => chickRoad(t) && !iceRoad(t) && !fishRoad(t)) && !chickRoad(T("farm")) && !chickRoad(T("kelp")), "8 Glacier Rink roads with penguins, and none elsewhere");
for (const t of [...ICE_ROADS, ...FISH_ROADS, ...CHICK_ROADS]) {
  const { segs } = buildTrack(t), N = segs.length, S = iceStops(segs, t, START), C = iceCones(segs, t, START, S), seg = i => segs[(START + i) % N], sides = S.map(s => s.side);
  check(S.length === ICE.friends && S.every((s, i) => s.at > 60 && s.at < N * t.laps - 20 && (!i || s.at - S[i - 1].at > 90)), `${t.id}: 10 friends, well apart (${S.map(s => s.at)})`);
  check(sides.filter(s => s > 0).length >= 4 && sides.filter(s => s < 0).length >= 4 && !sides.some((s, i) => i > 1 && s === sides[i - 1] && s === sides[i - 2]), `${t.id}: friends on both sides, never three in a row (${sides})`);
  const bad = S.filter(s => { for (let k = fishRoad(t) ? -11 : -30; k <= 2; k++) if (seg(s.at + k).ramp || k > -20 && seg(s.at + k).tunnel || seg(s.at + k).vent != null || k > -12 && seg(s.at + k).whirl != null) return true; return false; });
  check(!bad.length, `${t.id}: a friend stands behind a ramp or in a tunnel (${bad.map(s => s.at)})`);
  if (chickRoad(t)) check(!C.length && !S.some(s => { for (let k = -14; k <= 2; k++) if (seg(s.at + k).bridge || seg(s.at + k).penguin) return true; return false; }), `${t.id}: a cone, or a baby penguin on a bridge or among the sliding ones (${S.map(s => s.at)})`);
  else check(C.length >= 7 && C.every(c => S.every(s => Math.abs(s.at - c.at) > 30)) && C.every(c => { for (let k = -4; k <= 4; k++) if (seg(c.at + k).boxes || seg(c.at + k).ramp || seg(c.at + k).vent != null || seg(c.at + k).whirl != null) return false; return true; }), `${t.id}: ${C.length} cones, none near a friend, a box or a ramp`);
  check(JSON.stringify([S, C]) === JSON.stringify([iceStops([...segs], t, START), iceCones([...segs], t, START, iceStops([...segs], t, START))]), `${t.id}: the same places every time`);
}
{ const r = run(), q = run("sunny", {});
  check(r.rivals.length === 0 && r.autoLvl === 0 && r.ice.scoops === ICE.scoops && r.hud().ice === 0 && r.player.def.hat === "", "a run is alone, with no Auto Steer, and the scoops take the hat's place");
  check(!q.ice && q.rivals.length === 5 && q.hud().ice === null && q.player.def.hat === "top" && q.stats.maxSpeed > r.stats.maxSpeed, "a race on the same road is no ice cream run, and is faster"); }
for (const k of [0, 1, 4]) {
  const at = run().ice.stops[k], got = (o, air) => { const r = past(run(), at.at, o, air); return [r.ice.served, r.ice.scoops, r.log.includes("yum")].join(); };
  check(got(at.side * 0.7) === "1,9,true", `friend ${k + 1} is served from near (${got(at.side * 0.7)})`);
  for (const [o, air, why] of [[0, 0, "the middle"], [-at.side * 0.7, 0, "the other side"], [at.side * 0.7, 900, "the air"]]) check(got(o, air) === "0,10,false", `friend ${k + 1} is not served from ${why} (${got(o, air)})`);
}
check(!serves(1.2, 1, 0) && !serves(-1.2, -1, 0) && serves(-1, -1, 0), "the grass is too far off the road");
{ const s = run().ice.stops[0], r = run(); put(r, s.at - ICE.reach - 3, 0); let when = null; for (let k = 0; k < 400 && r.player.dist < (s.at + 1) * SEG; k++) { const left = s.at - r.player.dist / SEG; r.player.offset = left < 6 ? s.side * 0.7 : 0; r.update(DT); if (r.ice.served && when === null) when = left; }
  check(when !== null && when < 6 && when > 0, `a car that steers over late still serves (${when?.toFixed(1)} pieces before)`); }
{ const c = run().ice.cones[0], hit = past(run(), c.at, c.x), by = past(run(), c.at, c.x > 0 ? c.x - 0.6 : c.x + 0.6);
  check(hit.ice.scoops === 9 && hit.ice.dropped === 1 && hit.popups.some(p => p.text === "OOPS!") && hit.ice.cones[0].hit, "a cone costs one scoop"); check(by.ice.scoops === 10 && !by.ice.cones[0].hit, "driving around it costs none");
  const none = run(), s = none.ice.stops[0]; none.ice.scoops = 0; past(none, s.at, s.side * 0.7); check(none.ice.served === 0 && none.ice.scoops === 0, "no scoop, no ice cream"); }
{ let bonk = null; const r = run(); for (let i = 60; i < 900 && !bonk; i++) { const tree = r.T.segs[i].sprites.find(q => q.type !== "lamp" && Math.abs(q.offset) < 2 && !r.T.segs[i].rail); if (!tree) continue; const q = run(); put(q, i - START - 1, tree.offset); q.ice.next = 10; q.ice.cone = 99; for (let k = 0; k < 20; k++) q.update(DT); if (q.log.includes("bonk")) bonk = q; }
  check(bonk?.ice.scoops === 9 && bonk.ice.dropped === 1, `a BONK! costs one scoop (${bonk?.ice.scoops})`); }
{ let least = Infinity, who = ""; // the real render says where each friend is as the scoop is thrown (driving on their side), and for how long before that
  for (const [w, h] of [[1280, 800], [740, 360], [360, 740]]) for (const t of [...ICE_ROADS, ...FISH_ROADS, ...CHICK_ROADS]) { const r = run(t.id, { ice: true }, w, h);
    r.ice.stops.forEach((s, k) => { let seen = 0; put(r, s.at - 110, 0); r.ice.stops.forEach((q, j) => { q.got = j < k ? 1 : 0; });
      for (let g = 110; g >= ICE.reach - 2; g -= 4) { put(r, s.at - g, g < 40 ? s.side * 0.65 : 0); r.camOff = r.player.offset; r.drawn && (r.drawn.ice = null); r.render(); const d = r.drawn.ice; if (d && Math.abs(d.gap - g) < 2 && d.x > -d.h * 0.2 && d.x < w + d.h * 0.2 && d.y - d.h * 0.8 < d.clip && d.h > h * 0.02) seen += 4; }
      if (process.env.ICE_SHOW && seen < 60) console.log(`  ${t.id} ${k + 1} ${w}x${h} ${seen / 40} s`);
      if (seen < least) { least = seen; who = `${t.id} friend ${k + 1} at ${w}x${h}`; } }); }
  const secs = least / 40; check(secs >= 1, `every friend is seen for a second or more before the scoop is thrown (${secs.toFixed(1)} s for ${who})`); console.log(`  the friend seen the shortest: ${who}, ${secs.toFixed(1)} s (1.0 at least)`); }
check([0, 4, 5, 7, 8, 9, 10].map(iceMedal).join() === "0,0,1,1,2,2,3" && ICE_GOALS.at(-1) === ICE.friends, "medals at 5, 8 and all 10");
{ const S = { coins: 0, hats: [], ice: { best: {}, served: 0, runs: 0 }, stats: {}, school: { earned: 0, log: [], capT: 6, boosts: [] } }, t = T("farm"), r = n => iceReward(S, t, { served: n, coins: 10, time: 60, stats: {} });
  const a = r(8), b = r(6), c = r(10); check(a.pay === trialPay(t, 1) + trialPay(t, 2) && a.fresh && S.coins === a.pay + c.pay + 30, `silver pays both medals once (${a.pay})`);
  check(!b.fresh && !b.record && b.pay === 0 && b.medal === 2 && c.pay === trialPay(t, 3) && S.ice.best.farm === 10 && S.ice.served === 24 && S.ice.runs === 3, "a worse run keeps the best, and gold pays the last medal"); }
// 🎩 v1.78 the shop's two hats: after 50 and 150 friends in all runs, one a run, and an older save with enough friends gets them with the next ones
{ const S = { coins: 0, hats: ["party"], ice: { best: {}, served: 0, runs: 0 }, stats: {}, school: { earned: 0, log: [], capT: 6, boosts: [] } }, r = n => iceReward(S, T("farm"), { served: n, coins: 0, time: 60, stats: {} }).hat?.id || "", got = [];
  for (let k = 1; k <= 20; k++) { const n = iceHatNext(S), h = r(8); if (h) got.push(h + k); check(n ? (h !== "") === (n.left <= 8) : !h, `run ${k}: ${n?.left} friends left, and the hat was ${h || "none"}`); }
  check(got.join() === "cone7,sundae19" && S.hats.join() === "party,cone,sundae" && !iceHatNext(S), `the hats came at ${got}`);
  S.hats = []; check(r(0) === "" && r(1) === "cone" && r(1) === "sundae" && r(1) === "", "an older save with enough friends does not get one hat a run"); S.hats = []; S.ice.served = 49; check(iceHatNext(S).left === 1 && iceHatNext(S).share === 0.98, "one friend left"); S.hats = ["cone"]; S.ice.served = 100; check(iceHatNext(S).share === 0.5 && iceHatNext(S).left === 50, "the bar for the second hat does not start at the first"); S.ice.served = 9; check(iceHatNext(S).share === 0, "a bar under nothing");
  check([0, 1, 2, 150].map(n => iceHatSay(n)).join() === "1 friend to a hat!,1 friend to a hat!,2 friends to a hat!,150 friends to a hat!" && HATS.filter(h => h.ice).length === 2 && !DARES.some(h => h.ice), "the words for the friends left, or the shop's hats"); }
// 🎩 v1.80 the sea's two hats: after 50 and 150 fish home in all runs, one a run. Fish count for no hat of the shop, and friends for none of the sea
{ const S = { coins: 0, hats: ["party"], ice: { best: {}, served: 45, runs: 6 }, fish: { best: {}, served: 0, runs: 0 }, stats: {}, school: { earned: 0, log: [], capT: 6, boosts: [] } }, r = (n, on = "kelp") => iceReward(S, T(on), { served: n, coins: 0, time: 60, stats: {} }).hat?.id || "", got = [];
  for (let k = 1; k <= 20; k++) { const n = iceHatNext(S, "fish"), h = r(8); if (h) got.push(h + k); check(n ? (h !== "") === (n.left <= 8) : !h, `fish run ${k}: ${n?.left} fish left, and the hat was ${h || "none"}`); }
  check(got.join() === "bowl7,octopus19" && S.hats.join() === "party,bowl,octopus" && !iceHatNext(S, "fish") && S.ice.served === 45 && iceHatNext(S).left === 5, `the sea's hats came at ${got}, or fish counted for the shop`);
  check(r(8, "farm") === "cone" && S.fish.served === 160, "a run with ice cream gives no hat of the shop, or counts as fish");
  S.hats = []; check(r(0) === "" && r(1) === "bowl" && r(1) === "octopus" && r(1) === "", "an older save with enough fish does not get one hat a run"); S.hats = ["bowl"]; S.fish.served = 100; check(iceHatNext(S, "fish").left === 50 && iceHatNext(S, "fish").share === 0.5, "the bar for the octopus does not start at the bowl");
  check([0, 1, 2, 150].map(n => iceHatSay(n, "fish")).join() === "1 fish to a hat!,1 fish to a hat!,2 fish to a hat!,150 fish to a hat!" && HATS.filter(h => h.fish).length === 2 && !DARES.some(h => h.fish), "the words for the fish left, or the sea's hats"); }
// 🐠 v1.79 the baby fish run: a fish joins from near and also from a floating car, an urchin and a BONK! scare one away, and with none left nothing is lost
{ const r = run("kelp"), s = r.ice.stops[0], got = (o, air) => { const q = past(run("kelp"), s.at, o, air); return [q.ice.served, q.ice.scoops, q.hud().ice].join(); };
  check(r.ice.fish && r.ice.scoops === 0 && r.rivals.length === 0 && r.player.def.hat === "top" && FISH.friends === ICE.friends, "a baby fish run starts alone, with no fish and the car's hat on");
  check(got(s.side * 0.7) === "1,1,1" && got(s.side * 0.7, 900) === "1,1,1" && got(0) === "0,0,0" && got(-s.side * 0.7) === "0,0,0", `a fish comes along from near and to a floating car, not from the middle or the other side (${[got(s.side * 0.7), got(s.side * 0.7, 900), got(0), got(-s.side * 0.7)]})`);
  const c = r.ice.cones[0], hit = n => { const q = run("kelp"); q.ice.scoops = q.ice.served = n; past(q, c.at, c.x); return q; }, a = hit(5), b = hit(0);
  check(a.ice.served === 4 && a.ice.scoops === 4 && a.ice.dropped === 1 && a.popups.some(p => p.text === "OUCH!") && a.log.includes("splat"), `an urchin scares one fish away (${a.ice.served} of 5 left)`); check(b.ice.served === 0 && b.ice.scoops === 0 && b.ice.dropped === 0 && b.ice.cones[0].hit, "an urchin with no fish there takes none");
  const spots = Array.from({ length: 10 }, (_, i) => schoolSpot(i, 0, 0, 1)); check(spots.every(([x, y], i) => spots.every(([X, Y], j) => i === j || Math.hypot(x - X, y - Y) > 0.17)) && spots.every(([x, y]) => Math.abs(x) < 1.05 && Math.abs(x) > 0.54 && y > -0.8), "the ten fish swim apart from each other, and none over the car or the road ahead"); }
{ const S = { coins: 0, hats: [], ice: { best: {}, served: 49, runs: 6 }, fish: { best: {}, served: 0, runs: 0 }, stats: {}, school: { earned: 0, log: [], capT: 6, boosts: [] } }, t = T("kelp"), w = iceReward(S, t, { served: 8, coins: 10, time: 60, stats: {} });
  check(w.pay === trialPay(t, 1) + trialPay(t, 2) && w.medal === 2 && !w.hat && S.fish.best.kelp === 8 && S.fish.served === 8 && S.fish.runs === 1 && S.ice.served === 49 && !S.hats.length, "a baby fish run pays its medals, is kept apart from the ice cream runs, and wins none of the shop's hats"); }
// 🐧 v1.82 the baby penguin run: they ride on the roof in a tower. A steady car and one short tap drop none, a held button across the road or left and right in turns drop some, a taller tower leans more, and every car slides alike
{ const r = run("icecave"), s = r.ice.stops[0], got = (o, air) => { const q = past(run("icecave"), s.at, o, air); return [q.ice.served, q.ice.scoops, q.hud().ice].join(); };
  check(r.ice.chick && r.ice.key === "chick" && r.ice.scoops === 0 && !r.ice.cones.length && r.rivals.length === 0 && r.player.def.hat === "", "a baby penguin run starts alone, with an empty roof and no cones");
  check(got(s.side * 0.7) === "1,1,1" && got(s.side * 0.7, 900) === "1,1,1" && got(0) === "0,0,0" && got(-s.side * 0.7) === "0,0,0", `a baby penguin hops on from near and to a car in the air, not from the middle or the other side (${[got(s.side * 0.7), got(s.side * 0.7, 900), got(0), got(-s.side * 0.7)]})`);
  // n on the roof, the car at `from` on a straight piece, steered by `press(seconds)` (-1, 0, 1) for `secs`
  const flat = (() => { const S = r.T.segs; for (let i = 60; i < S.length - 200; i++) if (S.slice(i, i + 90).every(q => Math.abs(q.curve) < 1 && !q.ramp && !q.gap && !q.rail)) return i - START; return null; })();
  check(flat !== null, "no straight stretch on Ice Cave to steer on");
  const steer = (n, from, press, secs, car) => { const q = run("icecave"); if (car) q.setup(T("icecave"), "race", car, statsFor(car, full.ups, full.lab), { diff: "normal", ice: true }); q.state = "race"; put(q, flat, from); q.player.speed = q.stats.maxSpeed; q.ice.next = 10; q.ice.scoops = q.ice.served = n; let most = 0; for (let t = 0; t < secs; t += DT) { const d = press(t); q.input.left = d < 0; q.input.right = d > 0; q.update(DT); most = Math.max(most, Math.abs(q.sway)); } return { fell: q.ice.dropped, most, left: q.ice.scoops, served: q.ice.served, o: q.player.offset, q }; };
  const still = steer(10, 0, () => 0, 2), tap = steer(10, 0, t => t < 0.12 ? 1 : 0, 2), hold = steer(10, -0.9, () => 1, 0.62), zig = steer(10, 0, t => Math.floor(t / 0.5) % 2 ? 1 : -1, 3), low = steer(5, -0.9, () => 1, 0.62), high = hold;
  check(still.fell === 0 && still.most < 0.2 && tap.fell === 0 && tap.most < 0.6, `driving straight or one short tap drops none (leans ${still.most.toFixed(2)} and ${tap.most.toFixed(2)})`);
  check(hold.q.ice.tipped === 1 && hold.fell === 1 && zig.q.ice.tipped >= 1 && hold.left === 10 - hold.fell && hold.served === hold.left, `a button held across the road drops ${hold.fell} (leans ${hold.most.toFixed(2)}), left and right in turns ${zig.fell}`);
  check(low.fell === 0 && high.most > low.most * 1.2, `ten lean more than five, who never fall (${high.most.toFixed(2)} and ${low.most.toFixed(2)})`);
  check(hold.q.ice.fellTo === -1 && hold.q.popups.some(p => p.text === "OOPS!") && hold.q.log.includes("splat"), `a tower of a car that goes right falls to the left, with a word and a sound (${hold.q.ice.fellTo}, ${hold.q.popups.map(p => p.text)}, ${hold.q.log})`);
  const cars = ["zippy", "champX", "snowcat"].map(id => steer(10, -0.9, () => 1, 0.6, CARS.find(c => c.id === id))), ends = cars.map(c => c.o); check(Math.max(...ends) - Math.min(...ends) < 0.16, `every car slides alike (${ends.map(x => x.toFixed(2))})`);
  const plain = run("icecave", {}); check(!plain.ice && plain.sway === 0 && plain.stats.handling !== r.stats.handling, "a race on the same road has the car's own tires and no tower");
  check(Math.abs(CHICK.lean) > 0 && [0, 0.9, -0.9].every(w => { const P = Array.from({ length: 10 }, (_, i) => towerSpot(i, 0, 0, 1, w)); return P.every(([x, y], i) => P.every(([X, Y], j) => i === j || Math.hypot(x - X, y - Y) > 0.08)) && P.at(-1)[1] < -0.45 && P.at(-1)[1] > -0.8 && (!w || Math.sign(P.at(-1)[0]) === -Math.sign(w)) && Math.abs(P.at(-1)[0]) < 0.6; }), "the ten stand apart, no taller than the road ahead, and lean away from where the car goes"); }
{ const S = { coins: 0, hats: ["party"], ice: { best: {}, served: 45, runs: 6 }, fish: { best: {}, served: 45, runs: 6 }, chick: { best: {}, served: 0, runs: 0 }, stats: {}, school: { earned: 0, log: [], capT: 6, boosts: [] } }, t = T("icecave"), r = n => iceReward(S, t, { served: n, coins: 0, time: 60, stats: {} }), got = [];
  const w = r(8); check(w.pay === trialPay(t, 1) + trialPay(t, 2) && w.medal === 2 && !w.hat && S.chick.best.icecave === 8 && S.chick.served === 8 && S.ice.served === 45 && S.fish.served === 45, "a baby penguin run pays its medals and is kept apart from the other jobs");
  for (let k = 2; k <= 20; k++) { const h = r(8).hat; if (h) got.push(h.id + k); } check(got.join() === "igloo5,penguin14" && !iceHatNext(S, "chick") && iceHatNext(S).left === 5 && iceHatNext(S, "fish").left === 5, `the ice's hats came at ${got}`);
  check([1, 2].map(n => iceHatSay(n, "chick")).join() === "1 penguin to a hat!,2 penguins to a hat!" && HATS.filter(h => h.chick).length === 2 && !DARES.some(h => h.chick), "the words for the penguins left, or the ice's hats"); }
{ const g = iceRun(T("candy"), "full", "good", 5), z = iceRun(T("candy"), "week", "good", 5); check(g.served === 10 && z.served === 10 && Math.abs(g.secs - z.secs) < 12, `the first car and a full one drive alike (${z.secs.toFixed(0)} s and ${g.secs.toFixed(0)} s)`); }
{ const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8"), page = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  check(main.includes('if (run.kind === "ice") { showIceResult(r); return; }') && main.includes("openShop(); if (!got)") && main.includes('"s-ice": () => openShop()') && main.includes('if (JOB_WORLD[raceTab]) { paintJob(raceTab); paintIceHat($("fish-hat"), raceTab); }') && ["drawIceTip", "drawFishTip", "drawChickTip"].every(f => main.includes("tip: " + f)) && page.includes('data-rtab="chick"') && page.includes('data-rtab="fish"') && page.includes('id="fish-list"') && ["s-ice", "ice-list", "s-icetip", "it-rows", "it-ok"].every(id => page.includes(`id="${id}"`)), "the shop, its roads, the first card and the result are connected"); }
if (failed) { console.log(`✖ ${failed} of ${n} ice cream checks failed`); process.exit(1); }
console.log(`All ${n} ice cream checks passed`);
