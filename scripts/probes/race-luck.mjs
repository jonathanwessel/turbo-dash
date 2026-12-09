// 🎲 how far apart two 12-race means of the same car can land from luck alone (2026-12-09, for the Best gate's tie line):
// the same car and track raced 12 times on the gate's seeds (1000+k) and 12 times on other seeds (5000+k).
import { CARS, TRACKS } from "../../src/data.js";
import { rng } from "../../src/physics-common.js";
import { pinRaces, runRace } from "../racebot.mjs";
const mean = (t, c, u, base) => { let s = 0; for (let k = 0; k < 12; k++) { pinRaces(base + k); Math.random = rng(base + k); s += runRace(t, c, u, "normal", "kid", {}, 0, null, true).time; } return s / 12; };
const R = rng(42), d = [], byW = {};
for (let i = 0; i < 400; i++) {
  const t = TRACKS[Math.floor(R() * TRACKS.length)], c = CARS[Math.floor(R() * CARS.length)], u = { engine: Math.floor(R() * 6), turbo: Math.floor(R() * 6), tires: Math.floor(R() * 6), magnet: 0 };
  const x = mean(t, c, u, 1000) / mean(t, c, u, 5000) - 1; d.push(Math.abs(x)); (byW[t.world] ||= []).push(Math.abs(x));
}
const q = (a, p) => [...a].sort((x, y) => x - y)[Math.floor(p * (a.length - 1))];
console.log(`two 12-race means of the same car: median gap ${(100 * q(d, 0.5)).toFixed(2)}%, 90% ${(100 * q(d, 0.9)).toFixed(2)}%, 95% ${(100 * q(d, 0.95)).toFixed(2)}%, max ${(100 * Math.max(...d)).toFixed(2)}%`);
for (const [w, a] of Object.entries(byW)) console.log(`  ${w}: median ${(100 * q(a, 0.5)).toFixed(2)}%, 90% ${(100 * q(a, 0.9)).toFixed(2)}% (${a.length})`);
