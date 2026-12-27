// 🔧 What one kind of upgrade is worth on its own (M13, 2026-12-27): race time saved in % over the same car without it, on the same luck, and seconds on the grass.
//   node scripts/probes/upgrades.mjs [races] [bots] [levels]     e.g. 40 new,kid,good 3
// UPG_CARS="bolt:1 monster:2" (car and the level of the other upgrades), UPG_TRACKS="fair snow". It is a Time Trial's road with no rivals, so only the car moves the time.
import { CARS, TRACKS } from "../../src/data.js";
import { rng } from "../../src/physics-common.js";
import { pinRaces, race, runRace, STEP } from "../racebot.mjs";
const N = +(process.argv[2] || 40), BOTS = (process.argv[3] || "new,kid,good").split(","), LV = +(process.argv[4] || 3);
const GAR = (process.env.UPG_CARS || "zippy:1 bolt:1 monster:2 shark:2").split(" ").map(g => g.split(":")), IDS = (process.env.UPG_TRACKS || "beach farm desert fair pirate snow autumn river candy night").split(" ");
let grass = 0; const step = race.step; race.step = function (dt) { step.call(this, dt); if (this.state === "race" && this.player.air <= 0 && Math.abs(this.player.offset) > 1) grass += dt; };
const mean = (t, car, ups, bot) => { let s = 0; grass = 0; for (let k = 0; k < N; k++) { Math.random = rng(k * 7919 + 17); pinRaces(k * 13 + 1); s += runRace(t, car, ups, "normal", bot, {}, 0, null, process.env.UPG_RIVALS ? false : true).time; } return [s / N, grass / N]; };
const base = l => ({ engine: l, turbo: l, tires: l, magnet: 0 }), KEYS = ["engine", "turbo", "tires"];
for (const bot of BOTS) {
  console.log(`\n${bot}, ${LV} more level(s) of one upgrade: engine / turbo / tires in % of the race time (grass seconds without, with the tires)`);
  console.log("".padEnd(12) + IDS.map(i => i.padEnd(23)).join("") + "mean");
  for (const [id, l] of GAR) {
    const car = CARS.find(c => c.id === id), b = base(+l), sum = [0, 0, 0]; let line = `${id} ${l}`.padEnd(12);
    for (const i of IDS) {
      const t = TRACKS.find(q => q.id === i), [t0, g0] = mean(t, car, b, bot); let g = 0;
      const w = KEYS.map((k, n) => { const [t1, g1] = mean(t, car, { ...b, [k]: b[k] + LV }, bot); g = g1; const v = 100 * (1 - t1 / t0); sum[n] += v / IDS.length; return v.toFixed(1); });
      line += `${w.join("/")} (${g0.toFixed(1)},${g.toFixed(1)})`.padEnd(23);
    }
    console.log(line + sum.map(v => v.toFixed(1)).join("/"));
  }
}
