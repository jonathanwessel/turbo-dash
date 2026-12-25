// 💥 Last Car Out (v1.48): the kid bot plays it with a saved garage, up and down the levels, beside normal races.
//   node scripts/probes/knock.mjs <save.json> [races] [world]      (CAREER_SNAP writes such a save)
// Prints the share won once the level has settled (after the climb), the level reached, and coins a minute against the
// normal races of the same tracks (the road's coins, the prize and a mean gift; 35 s between races, as the career counts).
import { readFileSync } from "node:fs";
import { CARS, TRACKS, WORLDS, prizeFor, trackOpen, REWARDS } from "../../src/data.js";
import { rng } from "../../src/physics-common.js";
import { KNOCK, nextLevel, levelDiff } from "../../src/knock.js";
import { runRace, pinRaces } from "../racebot.mjs";
const S = JSON.parse(readFileSync(process.argv[2], "utf8")), N = +(process.argv[3] || 60), only = process.argv[4];
const car = CARS.find(c => c.id === S.car), ups = S.ups[S.car], cost = r => r.time + 35;
for (const w of WORLDS.filter(w => !only || w.id === only)) {
  const open = TRACKS.filter(t => t.world === w.id && trackOpen(S, t)); if (!open.length) continue;
  Math.random = rng(77); pinRaces(0);
  let nt = 0, nc = 0; const hard = open.slice(-4);   // normal races, on the hardest open tracks (what a player races)
  for (let k = 0; k < 24; k++) { const t = hard[k % hard.length], r = runRace(t, car, ups, "normal", "kid", S.research); nt += cost(r); nc += r.coins + prizeFor(t, r.place) + REWARDS.chestBase(t.diff) * 7 / 3; }
  const K = { lvl: +(process.env.KNOCK_FROM || Math.max(1, Math.floor(Math.max(...open.map(t => t.diff)) / KNOCK.step) - 1)) };
  const from = K.lvl, log = [], places = [0, 0, 0, 0, 0, 0]; let t0 = 0, c0 = 0, secs = 0;
  for (let k = 0; k < N; k++) {
    const t = open[k % open.length], d = levelDiff(K.lvl), r = runRace(t, car, ups, "normal", "kid", S.research, 0, null, false, null, null, null, { knock: { diff: d } });
    log.push(r.place === 1); places[r.place - 1]++; secs += r.time; t0 += cost(r); c0 += r.coins + Math.round(prizeFor({ diff: levelDiff(K.lvl) }, 1) * KNOCK.pay * KNOCK.share[r.place - 1]);
    K.lvl = nextLevel(K.lvl, r.place);
  }
  const late = log.slice(N / 2 | 0);
  console.log(`rank ${S.rank} ${w.id.padEnd(8)} ${car.id.padEnd(9)} level ${from} to ${K.lvl}, won ${log.filter(Boolean).length} of ${N}, ${(10 * late.filter(Boolean).length / late.length).toFixed(1)} in 10 late | places ${places.join(" ")} | ${(secs / N).toFixed(0)} s | coins a minute ${(c0 / t0 * 60).toFixed(0)}, normal ${(nc / nt * 60).toFixed(0)}: ${(100 * (c0 / t0) / (nc / nt)).toFixed(0)}%`);
}
