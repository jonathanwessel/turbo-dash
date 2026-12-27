// 🔑 How often the running treasure chest is caught (v1.57), by driver and track: N races each, on the same luck every run, one process for each driver.
//   node scripts/probes/chest.mjs [races]     (about 20 seconds)      CHEST_REACH=0.45 turns how near the car must be
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { CARS, TRACKS } from "../../src/data.js";
import { rng } from "../../src/physics-common.js";
import { CHEST } from "../../src/treasure.js";
import { pinRaces, runRace } from "../racebot.mjs";
const N = +(process.argv[2] || 40), bot = process.env.CHEST_BOT;
if (process.env.CHEST_REACH) CHEST.reach = +process.env.CHEST_REACH;
if (bot) {
  const out = []; let all = 0, n = 0;
  for (const t of TRACKS.filter(q => q.world === "earth")) {
    let got = 0; for (let k = 0; k < N; k++) { Math.random = rng(k * 7919 + 17); pinRaces(k * 13 + 1); const car = CARS[k % 3]; if (runRace(t, car, { engine: 1, turbo: 1, tires: 1, magnet: 1 }, "normal", bot, {}, 0, null, false, null, null, null, { treasure: "kite" }).seen.includes("t:kite")) got++; }
    out.push(`${t.id} ${Math.round(100 * got / N)}`); all += got; n += N;
  }
  console.log(`${bot.padEnd(5)} ${(100 * all / n).toFixed(1)} in 100 caught: ${out.join(", ")}`);
} else await Promise.all(["new", "kid", "hands"].map(b => new Promise(ok => spawn(process.execPath, [fileURLToPath(import.meta.url), String(N)], { env: { ...process.env, CHEST_BOT: b }, stdio: "inherit" }).on("close", ok))));
