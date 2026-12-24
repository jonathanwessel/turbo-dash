// 👑 M8 probe (v1.44): how fast a boss may be. The kid bot races a boss at a range of speeds (much lower and much higher than
// the shipped one first, PLAN.md "turned both ways") with the cars a player has by then, and prints how many of N it wins.
//   node scripts/probes/boss-speed.mjs [boss id] [N] [speed,speed,...]
import { TRACKS, CARS, RESEARCH, BOSSES, BOSS_ROUNDS } from "../../src/data.js";
import { runRace, pinRaces } from "../racebot.mjs";
const b = BOSSES.find(x => x.id === (process.argv[2] || "chomp")), N = +(process.argv[3] || 12), t = TRACKS.find(x => x.id === b.track);
const speeds = process.argv[4] ? process.argv[4].split(",").map(Number) : [0.7, 0.85, 0.95, 1, 1 + BOSS_ROUNDS.speed, 1 + 2 * BOSS_ROUNDS.speed, 1 + 3 * BOSS_ROUNDS.speed, 1.3].map(k => +(b.speed * k).toFixed(2));
const lab = n => Object.fromEntries(RESEARCH.filter(r => r.id !== "autoSteer").map(r => [r.id, r.world === b.world ? Math.min(r.max, n) : r.max])), ups = n => ({ engine: n, turbo: n, tires: n, magnet: n });
const def = CARS.find(c => c.id === b.car);
for (const [id, n, l] of [["stormCrown", 5, 0], ["digger", 0, 1], ["digger", 5, 1], ["digger", 5, 5], ["raptor", 0, 3], ["raptor", 5, 3], ["raptor", 5, 5], ["jeep", 5, 1], ["jeep", 5, 5], ["chomper", 0, 5], ["chomper", 5, 5]]) {
  const car = CARS.find(c => c.id === id), row = speeds.map(speed => {
    let w = 0; for (let k = 0; k < N; k++) { let s = k * 977 + 5; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; pinRaces(k * 13 + 1); if (runRace(t, car, ups(n), "normal", "kid", lab(l), 0, { ...b, speed, def }).place === 1) w++; }
    return `${speed}: ${String(w).padStart(2)}`;
  });
  console.log(`${id.padEnd(11)} +${n} lab ${l}  ${row.join("  ")}`);
}
