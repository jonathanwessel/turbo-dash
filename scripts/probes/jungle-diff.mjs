// 🌴 M8 probe: how hard a Dino Jungle track may be. The kid bot races the jungle's tracks at a range of difficulties with the
// cars a player has there (part way and with every upgrade), and prints how many of N races it wins on Normal.
// v1.43: it also takes the rivals' quickness (PHYSICS.jungle.rivalAcc). At the other worlds' 1 a rival is still speeding up
// when a 25 second race ends, so the kid won 12 of 12 at any difficulty from 15 to 19.
//   node scripts/probes/jungle-diff.mjs [N] [track id] [rivalAcc,...]
import { TRACKS, CARS, RESEARCH, PHYSICS } from "../../src/data.js";
import { runRace, pinRaces } from "../racebot.mjs";
const N = +(process.argv[2] || 12), only = process.argv[3], car = id => CARS.find(c => c.id === id);
const accs = (process.argv[4] || String(PHYSICS.jungle.rivalAcc)).split(",").map(Number);
const max = f => Object.fromEntries(RESEARCH.filter(r => r.id !== "autoSteer" && f(r)).map(r => [r.id, r.max])), labs = { "old Lab": max(r => r.world !== "jungle"), "full Lab": max(() => true) };
const ups = n => ({ engine: n, turbo: n, tires: n, magnet: n }), real = Math.random;
for (const acc of accs) for (const t0 of TRACKS.filter(t => t.world === "jungle" && (!only || t.id === only))) for (const [id, n, lab] of [["glider", 5, "old Lab"], ["stormCrown", 5, "old Lab"], ["digger", 0, "old Lab"], ["digger", 3, "old Lab"], ["digger", 5, "full Lab"], ["raptor", 5, "full Lab"], ["jeep", 5, "full Lab"]]) {
  PHYSICS.jungle.rivalAcc = acc; const row = [];
  for (const diff of [15, 15.5, 16, 16.5, 17, 17.5, 18]) {
    let win = 0; for (let k = 0; k < N; k++) { let s = k * 977 + 5; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; pinRaces(k * 13 + 1); if (runRace({ ...t0, diff }, car(id), ups(n), "normal", "kid", labs[lab]).place === 1) win++; }
    row.push(`${diff}: ${win}`);
  }
  console.log(`acc ${acc} ${t0.id.padEnd(9)} ${id.padEnd(11)} +${n} ${lab.padEnd(8)}  ${row.join("  ")}`);
}
Math.random = real;
