// 🦕 M8 probe: how hard a Dino Jungle track may be. The kid bot races the jungle track at a range of difficulties with
// the best cars a player has at Rank 45 (every upgrade, every Lab project) and with the same cars part way (+3, no
// jungle research exists yet), and prints how many of N races it wins on Normal.
//   node scripts/probes/jungle-diff.mjs [N]
import { TRACKS, CARS, RESEARCH } from "../../src/data.js";
import { runRace, pinRaces } from "../racebot.mjs";
const N = +(process.argv[2] || 12), t0 = TRACKS.find(t => t.world === "jungle"), car = id => CARS.find(c => c.id === id);
const lab = Object.fromEntries(RESEARCH.filter(r => r.id !== "autoSteer").map(r => [r.id, r.max])), ups = n => ({ engine: n, turbo: n, tires: n, magnet: n });
const real = Math.random;
for (const id of ["stormCrown", "skyStreak", "glider"]) for (const n of [3, 5]) {
  const row = [];
  for (const diff of [14, 14.5, 15, 15.5, 16, 16.5, 17]) {
    let win = 0; for (let k = 0; k < N; k++) { let s = k * 977 + 5; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; pinRaces(k * 13 + 1); if (runRace({ ...t0, diff }, car(id), ups(n), "normal", "kid", lab).place === 1) win++; }
    row.push(`${diff}: ${win}`);
  }
  console.log(`${id.padEnd(11)} +${n}  wins of ${N} at difficulty  ${row.join("  ")}`);
}
Math.random = real;
