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
import { ICE, ICE_GOALS, iceCones, iceHatNext, iceHatSay, iceMedal, iceRoad, iceStops, serves } from "../src/icecream.js";
import { iceReward } from "../src/rules.js";
import { statsFor } from "../src/stats.js";
import { ICE_GARAGES, ICE_ROADS, iceRun } from "./icebot.mjs";
let failed = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) { failed++; console.log("  ✖ " + msg); } };
const START = 15, DT = 1 / 80, T = id => TRACKS.find(t => t.id === id), full = ICE_GARAGES.full;
const fake = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === "createLinearGradient" || k === "createRadialGradient" ? () => ({ addColorStop() {} }) : k === "measureText" ? () => ({ width: 50 }) : () => {}, set: (o, k, v) => (o[k] = v, true) });
const run = (id = "sunny", opts = { ice: true }, w = 1, h = 1) => { const ctx = fake(), log = [], r = new Race({ getContext: () => ctx, width: w, height: h }, { sfx: x => log.push(x), engine() {}, onPower() {}, onFinish: x => { r.done = x; } });
  r.log = log; const car = { ...CARS.find(c => c.id === full.car), hat: "top" }; r.setup(T(id), "race", car, statsFor(car, full.ups, full.lab), { diff: "normal", autoSteer: 100, ...opts }); r.state = "race"; return r; };
const put = (r, at, offset, air = 0) => { r.player.dist = at * SEG; r.player.offset = offset; r.player.speed = 5000; r.player.air = air; r.player.vy = 0; r.prevIdx = r.segAt(r.player.dist).index; r.ice.next = r.ice.stops.findIndex(s => s.at >= at); if (r.ice.next < 0) r.ice.next = 10; r.ice.cone = r.ice.cones.findIndex(s => s.at >= at); if (r.ice.cone < 0) r.ice.cone = 99; };
/* past the point `at`, held on one line */
const past = (r, at, offset, air = 0) => { put(r, at - ICE.reach - 3, offset, air); for (let k = 0; k < 400 && r.player.dist < (at + 1) * SEG; k++) { r.player.offset = offset; if (air) { r.player.air = air; r.player.vy = 0; } r.update(DT); } return r; };

check(ICE_ROADS.length === 16 && ICE_ROADS.every(iceRoad) && !iceRoad(T("crater")), "16 Earth roads, and none elsewhere");
for (const t of ICE_ROADS) {
  const { segs } = buildTrack(t), N = segs.length, S = iceStops(segs, t, START), C = iceCones(segs, t, START, S), seg = i => segs[(START + i) % N], sides = S.map(s => s.side);
  check(S.length === ICE.friends && S.every((s, i) => s.at > 60 && s.at < N * t.laps - 20 && (!i || s.at - S[i - 1].at > 90)), `${t.id}: 10 friends, well apart (${S.map(s => s.at)})`);
  check(sides.filter(s => s > 0).length >= 4 && sides.filter(s => s < 0).length >= 4 && !sides.some((s, i) => i > 1 && s === sides[i - 1] && s === sides[i - 2]), `${t.id}: friends on both sides, never three in a row (${sides})`);
  const bad = S.filter(s => { for (let k = -30; k <= 2; k++) if (seg(s.at + k).ramp || k > -20 && seg(s.at + k).tunnel) return true; return false; });
  check(!bad.length, `${t.id}: a friend stands behind a ramp or in a tunnel (${bad.map(s => s.at)})`);
  check(C.length >= 7 && C.every(c => S.every(s => Math.abs(s.at - c.at) > 30)) && C.every(c => { for (let k = -4; k <= 4; k++) if (seg(c.at + k).boxes || seg(c.at + k).ramp) return false; return true; }), `${t.id}: ${C.length} cones, none near a friend, a box or a ramp`);
  check(JSON.stringify([S, C]) === JSON.stringify([iceStops(segs, t, START), iceCones(segs, t, START, iceStops(segs, t, START))]), `${t.id}: the same places every time`);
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
  for (const [w, h] of [[1280, 800], [740, 360], [360, 740]]) for (const t of ICE_ROADS) { const r = run(t.id, { ice: true }, w, h);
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
  check([0, 1, 2, 150].map(iceHatSay).join() === "1 more friend!,1 more friend!,2 more friends!,150 more friends!" && HATS.filter(h => h.ice).length === 2 && !DARES.some(h => h.ice), "the words for the friends left, or the shop's hats"); }
{ const g = iceRun(T("candy"), "full", "good", 5), z = iceRun(T("candy"), "week", "good", 5); check(g.served === 10 && z.served === 10 && Math.abs(g.secs - z.secs) < 12, `the first car and a full one drive alike (${z.secs.toFixed(0)} s and ${g.secs.toFixed(0)} s)`); }
{ const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8"), page = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  check(main.includes('if (run.kind === "ice") { showIceResult(r); return; }') && main.includes("openShop(); if (!got)") && main.includes('"s-ice": () => openShop()') && ["s-ice", "ice-list", "s-icetip", "it-rows", "it-ok"].every(id => page.includes(`id="${id}"`)), "the shop, its roads, the first card and the result are connected"); }
if (failed) { console.log(`✖ ${failed} of ${n} ice cream checks failed`); process.exit(1); }
console.log(`All ${n} ice cream checks passed`);
