// 🏆 Which part of a car the Best rule misprices on a track (2026-12-25): races a car with one upgrade at a time turned from 0 to 5
// and one with another trait or grip, and prints time x the rule's pace against the same car as it stands (above 1: faster than the rule says).
//   node scripts/probes/ablate.mjs <track> <car> <engine turbo tires, like 524> [races]
import { TRACKS, CARS } from "../../src/data.js";
import { rng } from "../../src/physics-common.js";
import { pinRaces, runRace } from "../racebot.mjs";
import { paceOn } from "../../src/best.js";
const [, , tid, cid, ups, races = "48"] = process.argv, t = TRACKS.find(x => x.id === tid), c = CARS.find(x => x.id === cid);
const [engine, turbo, tires] = [...ups].map(Number), U = { engine, turbo, tires, magnet: 0 };
const run = (c, u) => { let s = 0, r = 0; for (let k = 0; k < +races; k++) { pinRaces(k); Math.random = rng(5000 + k); const q = runRace(t, c, u, "normal", "kid", {}, 0, null, true); s += q.time; r += q.stats?.rings || 0; } return [s / +races * paceOn(c, u, t), r / +races]; };
const [b, br] = run(c, U); console.log(`${tid} ${cid} ${ups} grip ${c.grip} accel ${c.accel} speed ${c.speed} ${c.trait}: rings ${br.toFixed(1)}`);
const show = (n, c2, u2) => { const [x, r] = run(c2, u2); return `${n} ${(b / x).toFixed(3)} (${r.toFixed(1)})`; };
for (const k of ["engine", "turbo", "tires"]) console.log("  " + k.padEnd(7) + [0, 1, 2, 3, 4, 5].map(n => show(n, c, { ...U, [k]: n })).join("  "));
console.log("  trait  " + ["fast", "grippy", "tough"].map(n => show(n, { ...c, trait: n }, U)).join("  "));
console.log("  grip   " + [0.05, 0.2, 0.35, 0.5].map(n => show(n, { ...c, grip: n }, U)).join("  "));
console.log("  accel  " + [0, 0.2, 0.4, 0.6].map(n => show(n, { ...c, accel: n }, U)).join("  "));
console.log("  speed  " + [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6].map(n => show(n, { ...c, speed: n }, U)).join("  "));
