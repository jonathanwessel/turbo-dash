// 🐧 v1.82 what makes a penguin fall in the baby penguin run: the tower leaning over, or a bump? The first numbers passed every gate with 24 runs of 100 losing one, and the tower had done it in 1 of them.
//   node scripts/probes/tower.mjs [garage] [seed]
import { iceRun, luckOf, CHICK_ROADS } from "../icebot.mjs";
const [garage = "open", from = "9000"] = process.argv.slice(2);
for (const bot of ["kid", "taps", "good"]) {
  const runs = CHICK_ROADS.flatMap((t, i) => Array.from({ length: bot === "good" ? 6 : 40 }, (_, k) => iceRun(t, garage, bot, luckOf(+from + 1000 * i + k)))), mean = f => runs.reduce((a, r) => a + +f(r), 0) / runs.length;
  console.log(`${bot.padEnd(4)} brings home ${(10 * mean(r => r.served)).toFixed(1)} in 100, loses ${mean(r => r.dropped).toFixed(2)} a run, ${mean(r => r.tipped).toFixed(2)} of them off a leaning tower (in ${(100 * mean(r => r.tipped > 0)).toFixed(0)} of 100 runs), bronze ${(100 * mean(r => r.served >= 5)).toFixed(0)}, gold ${(100 * mean(r => r.served === 10)).toFixed(1)}`);
}
