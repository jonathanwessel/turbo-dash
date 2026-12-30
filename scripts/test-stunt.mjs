// 🎢 Checks for the Stunt Show on the Moon (v1.75, src/stunt.js on the classic engine), part of npm test. The rules on their own and the Toy side are in scripts/test-toy.mjs:
// 1. a run is alone, and a race on the same road is as it was
// 2. 🚀 in the air flips, a clean landing scores, a flip not over loses the jump's flips, the beam scores nothing
// 3. a ring scores, coin words stay away, and the last jump is scored before the run ends
// 4. every Moon road has the medals the bot measures today, and the card, the reward, the tab and the goals are connected
import { readFileSync } from "node:fs";
import { CARS, GOALS, TRACKS, trialPay } from "../src/data.js";
import { Race, SEG } from "../src/engine.js";
import { stuntReward } from "../src/rules.js";
import { statsFor } from "../src/stats.js";
import { STUNT, STUNT_WORLDS, stuntGoals } from "../src/stunt.js";
import { medalsFrom, stuntTable } from "./stuntbot.mjs";
let failed = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) { failed++; console.log("  ✖ " + msg); } };
const T = id => TRACKS.find(t => t.id === id), car = CARS.find(c => c.id === "rover"), stats = statsFor(car, { engine: 5, turbo: 5, tires: 5, magnet: 0 }, { moonTires: 1, bigRamps: 5 }), DT = 1 / 80;
const run = (opts = { stunt: true }, id = "crater") => { const r = new Race({ getContext: () => null, width: 1, height: 1 }, { sfx() {}, engine() {}, onPower() {}, onFinish: x => { r.done = x; } }); r.setup(T(id), "race", car, stats, { diff: "normal", autoSteer: 100, dare: { hat: "party", i: 2 }, ...opts }); r.state = "race"; r.count = 0; return r; };
const put = (r, i, speed = r.stats.maxSpeed) => { r.player.dist = i * SEG - r.startZ; r.player.offset = 0; r.player.speed = speed; r.prevIdx = i; };
const ramp = r => r.T.segs.findIndex((s, k) => k > 60 && s.rampStart);
/* drives to the first ramp and flies until the car is down; tap(p, seconds in the air) says when 🚀 is tapped */
const jump = (r, tap = () => false) => { put(r, ramp(r) - 6); r.nitro = 0.5; let up = 0; for (let k = 0; k < 900; k++) { const p = r.player; if (p.air > 0) { up += DT; if (tap(p, up)) r.useNitro(); } else if (up) break; r.update(DT); } return r; };

{ const r = run(), q = run({});
  check(r.stunt && r.rivals.length === 0 && r.autoLvl === 0 && r.hud().stunt && r.hud().points === 0, "a Stunt Show run is alone, with no Auto Steer");
  check(!q.stunt && q.rivals.length === 5 && q.autoLvl === 100, "a race on the same road is not a Stunt Show");
  jump(q, () => true); check(q.points === 0 && q.player.flipTo === 0, "🚀 in the air of a race flips nothing"); }
{ const plain = jump(run()), two = jump(run(), p => p.flipTo < 2), mash = jump(run(), () => true), late = jump(run(), (p, up) => up > 2.6), air = plain.points - plain.runStats.rings * STUNT.ring;
  check(air > 250 && air < 330 && plain.flips === 0 && plain.wobbles === 0, `a full jump scores its air time (${air})`);
  check(two.flips === 2 && two.wobbles === 0 && two.points - two.runStats.rings * STUNT.ring === air + 2 * STUNT.flip && two.nitro >= 0.5, `two flips and a clean landing add ${2 * STUNT.flip} (${two.points}), and the tank stays`);
  check(two.popups.some(p => p.text === "2x FLIP! +" + (air + 2 * STUNT.flip)), `the landing says so once (${two.popups.map(p => p.text)})`);
  check(mash.flips === 0 && mash.wobbles === 1 && mash.points - mash.runStats.rings * STUNT.ring === air, `tapping all the time keeps the air time and loses the flips (${mash.points})`);
  check(late.wobbles === 1 && late.popups.some(p => p.text === "WOBBLE!") && late.player.speed < two.player.speed, "a flip started too late wobbles and costs a little speed"); }
{ const r = run(), g = r.T.segs.findIndex(s => s.gap); put(r, g - 1, r.stats.maxSpeed * 0.3); let beam = false; for (let k = 0; k < 400; k++) { r.useNitro(); r.nitroT = 0; r.update(DT); beam ||= r.player.airT < 0; if (beam && r.player.air <= 0) break; }
  check(beam && r.points === 0 && r.player.flipA === 0, `the tractor beam scores nothing and flips nothing (${r.points})`); }
{ // a jump that comes down in the gap scores nothing, whatever it flipped
  const r = run(), g = r.T.segs.findIndex(s => s.gap); put(r, g + 4); Object.assign(r.player, { air: 20, vy: -900, airT: 1.8, flipA: 2, flipTo: 2 }); r.overRamp = false; r.update(DT); r.update(DT); r.update(DT);
  check(r.points === 0 && r.flips === 0 && r.player.airT < 0, `a jump that falls short scores nothing (${r.points})`); }
{ const r = run(), k = r.T.segs.findIndex(s => s.coins.some(c => c.ring)), ring = r.T.segs[k].coins.find(c => c.ring); put(r, k - 1); Object.assign(r.player, { offset: ring.offset, air: 800, vy: 0, airT: 1 }); for (let i = 0; i < 8; i++) r.update(DT);
  check(ring.taken && r.points === STUNT.ring && r.popups.some(p => p.text === "RING! +" + STUNT.ring), `a ring scores ${STUNT.ring} (${r.points})`);
  { const q = run(), i = q.T.segs.findIndex(s => s.coins.some(c => c.ring)), o = q.T.segs[i].coins.find(c => c.ring).offset; put(q, i - 1); Object.assign(q.player, { offset: o, air: 800, vy: 900, airT: 1 }); for (let k = 0; k < 60 && q.runStats.rings < 2; k++) q.update(DT);
    check(q.runStats.rings === 2 && q.points === 2 * STUNT.ring && q.popups.filter(p => /RING/.test(p.text)).length === 1, `two rings in a row score twice and show one word (${q.runStats.rings}, ${q.popups.map(p => p.text)})`); }
  const coins = opts => { const q = run(opts), s = q.T.segs[80], keep = s.coins; s.coins = Array.from({ length: 5 }, () => ({ offset: 0, taken: false })); put(q, 79); for (let i = 0; i < 6; i++) q.update(DT); s.coins = keep; return [q.coins, q.popups.some(p => /^\+\d/.test(p.text))]; }, a = coins({ stunt: true }), b = coins({});
  check(a[0] >= 5 && !a[1] && b[0] >= 5 && b[1], `a Stunt Show shows no coin words, a race does (${a}, ${b})`); }
{ const r = run(); put(r, 100); r.player.dist = r.finishDist - 100; r.prevIdx = r.segAt(r.player.dist).index; Object.assign(r.player, { air: 500, vy: 500, airT: 1, flipA: 1, flipTo: 1 }); r.update(DT); r.update(DT); r.update(DT);
  const waits = r.player.dist > r.finishDist && !r.done; for (let k = 0; k < 400 && !r.done; k++) r.update(DT);
  check(waits && r.done && r.done.points === r.points && r.points > 100 + STUNT.flip && r.done.flips === 1 && r.done.wobbles === 0, `the last jump lands and is scored before the run ends (${r.done?.points})`);
  const q = run({}); q.player.dist = q.finishDist - 100; q.player.speed = 6000; q.prevIdx = q.segAt(q.player.dist).index; Object.assign(q.player, { air: 500, vy: 500, airT: 1 }); for (let k = 0; k < 4; k++) q.update(DT); check(!!q.done, "a race still ends in the air"); }
const roads = TRACKS.filter(t => t.world === "moon"); check(roads.length === 8 && STUNT_WORLDS.join() === "moon,toy", "8 Moon roads");
for (const t of roads) { const g = stuntGoals(t.id); if (!g) { check(false, `${t.id} has no medals (run node scripts/probes/stunt-medals.mjs)`); continue; }
  const row = stuntTable(t), pts = k => row[k].map(r => r.points), now = medalsFrom(row), ride = [...pts("early-ride"), ...pts("full-ride")], mash = [...pts("early-mash"), ...pts("open-mash"), ...pts("full-mash")], flip = [...pts("early-flip"), ...pts("open-flip"), ...pts("full-flip")];
  check(now.join() === g.join(), `${t.id}: the medals are what the bot measures today (${g.join("/")}, now ${now.join("/")}, run node scripts/probes/stunt-medals.mjs)`);
  check(Math.min(...ride) >= g[0] && Math.max(...ride, ...mash) < g[1] && g[1] < g[2] && Math.min(...flip) >= g[2], `${t.id}: bronze for driving, silver and gold for flips landed (rides ${Math.min(...ride)} to ${Math.max(...ride)}, tapping all the time to ${Math.max(...mash)}, flips from ${Math.min(...flip)}, medals ${g.join("/")})`); }
{ const S = { coins: 0, stunts: {}, stuntMedals: {}, stats: {}, school: { earned: 0, log: [], capT: 6, boosts: [] } }, t = T("crater"), g = stuntGoals("crater"), r = stuntReward(S, t, { points: g[1], coins: 10, time: 30, stats: { stunts: 7, rings: 9 } });
  check(r.medal === 2 && r.pay === trialPay(t, 1) + trialPay(t, 2) && S.stunts.crater === g[1] && S.stats.rings === 9, `silver on the Moon pays both medals (${r.pay}), and its rings count`);
  check(["stunt1", "stuntGold4"].every(id => GOALS.find(q => q.id === id).world === "moon"), "the Stunt Show goals show without a 3D world");
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  check(main.includes('id === "stunt" ? STUNT_WORLDS.includes(S.world)') && main.includes("if (t.world !== S.world || !goals") && main.includes("r.wobbles >= 2"), "the tab, its list and the word about the wheels are connected"); }
if (failed) { console.log(`✖ ${failed} of ${n} stunt checks failed`); process.exit(1); }
console.log(`All ${n} stunt checks passed`);
