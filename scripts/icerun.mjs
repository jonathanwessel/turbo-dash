// 🍦 v1.77 M18's target, the ice cream run on the garage of the day the shop opens (Rank 12), in npm run check. About 20 seconds.
//   node scripts/icerun.mjs [runs on each road]     ICE_SEED=5000 for other luck
//   - the kid bot (scripts/icebot.mjs) serves 50 to 80 in 100 friends, one that never steers under 35, and one that keeps to one side wins no silver
//   - the kid bot's first run wins bronze at least 9 times in 10, and gold takes it more than one run, but fewer than 60
//   🐠 v1.79 node scripts/icerun.mjs 60 fish: M19's target, the same for the baby fish run in Deep Blue on the garage of the day that world opens (Rank 25). A fish can be lost again there, and the kid bot must lose some
//   - a careful player serves all 10 on every road with the first car, the shop's and a full one, and holding buttons at random wins nothing
import { HATS } from "../src/hats.js"; import { ICE, ICE_GOALS } from "../src/icecream.js"; import { FISH_GARAGES, FISH_ROADS, ICE_GARAGES, ICE_ROADS, iceRun, luckOf } from "./icebot.mjs";
const SEA = process.argv[3] === "fish", ROADS = SEA ? FISH_ROADS : ICE_ROADS, GARAGES = SEA ? FISH_GARAGES : ICE_GARAGES, WHO = SEA ? "fish" : "friends", DOES = SEA ? "brings home" : "serves";
const N = +(process.argv[2] || 60) * (SEA ? 2 : 1), from = +(process.env.ICE_SEED || 1000); let red = 0;
const ok = (c, s) => { console.log(`${c ? "✔" : "✖"} ${s}`); red += !c; };
let lost = 0, runs = 0;
const play = (bot, n = N, g = SEA ? "open" : "shop") => ROADS.map((t, i) => Array.from({ length: n }, (_, k) => { const r = iceRun(t, g, bot, luckOf(from + 1000 * i + k)); if (bot === "kid") { runs++; lost += r.dropped > 0; } return r.served; })), all = r => r.flat(), per = r => 100 * all(r).reduce((a, b) => a + b, 0) / all(r).length / ICE.friends, share = (r, f) => 100 * all(r).filter(f).length / all(r).length;
const kid = play("kid"), none = play("none"), hold = play("hold", 20), mash = play("mash", 20), gold = share(kid, x => x === 10);
ok(per(kid) >= 50 && per(kid) <= 80, `the kid bot ${DOES} ${per(kid).toFixed(1)} in 100 ${WHO} (50 to 80), road by road ${Math.min(...kid.map(r => r.reduce((a, b) => a + b, 0) / r.length)).toFixed(1)} to ${Math.max(...kid.map(r => r.reduce((a, b) => a + b, 0) / r.length)).toFixed(1)} of 10`);
ok(per(none) < 35, `one that never steers ${DOES} ${per(none).toFixed(1)} (under 35)`);
ok(share(kid, x => x >= ICE_GOALS[0]) >= 90, `the first run wins the kid bot bronze ${share(kid, x => x >= ICE_GOALS[0]).toFixed(1)} times in 100 (90 at least)`);
const wait = Math.ceil(Math.log(0.5) / Math.log(1 - gold / 100)); ok(gold > 0 && wait > 1 && wait < 60, `gold comes in ${gold.toFixed(1)} runs of 100, so it takes the middle player ${wait} (2 to 59)`);
ok(!all(hold).some(x => x >= ICE_GOALS[1]), `keeping to one side ${DOES} ${per(hold).toFixed(1)}, ${Math.max(...all(hold))} at most, and wins no silver`);
ok(!all(mash).some(x => x >= ICE_GOALS[0]), `holding buttons at random ${DOES} ${per(mash).toFixed(1)}, ${Math.max(...all(mash))} at most, and wins nothing`);
const care = Object.keys(GARAGES).map(g => [g, all(play("good", 6, g))]); ok(care.every(([, r]) => r.every(x => x === ICE.friends)), `a careful player ${DOES} all 10 on ${ROADS.length} roads (at least ${care.map(([g, r]) => `${Math.min(...r)} with the ${g} car`).join(", ")})`);
if (SEA) ok(lost / runs >= 0.15 && lost / runs <= 0.7, `an urchin scares a fish away in ${(100 * lost / runs).toFixed(0)} of 100 runs of the kid bot (15 to 70)`);
// 🎩 v1.78 the shop's hats at one run a day: the first within about a week, the last after two to three weeks. 🐠 v1.80 and the sea's two
{ const each = per(kid) * ICE.friends / 100, days = HATS.filter(h => h[SEA ? "fish" : "ice"]).map(h => Math.ceil(h[SEA ? "fish" : "ice"] / each)); ok(days[0] >= 4 && days[0] <= 9 && days.at(-1) >= 14 && days.at(-1) <= 22, `the kid bot's runs to each hat of ${SEA ? "the sea" : "the shop"}: ${days.join(" and ")} (4 to 9, and 14 to 22)`); }
if (red) process.exitCode = 1;
