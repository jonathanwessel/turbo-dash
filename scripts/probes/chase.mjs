// 🚚 The Coin Truck (v1.49): the kid bot plays it with a saved garage, up and down the levels, beside normal races.
//   node scripts/probes/chase.mjs <save.json> [races, default 60] [world]      (CAREER_SNAP=14:file writes such a save)
// Prints the share won, the bumps it got (0 to 5), the level it settles on, the seconds a chase takes and coins a minute against the
// normal races of the same tracks (35 s between races, as the career counts).
import { readFileSync } from "node:fs";
import { CARS, TRACKS, WORLDS, prizeFor, trackOpen, REWARDS } from "../../src/data.js";
import { rng } from "../../src/physics-common.js";
import { levelDiff } from "../../src/knock.js";
import { chaseLevel, chaseNext, chasePay } from "../../src/chase.js";
import { runRace, pinRaces } from "../racebot.mjs";
const S = JSON.parse(readFileSync(process.argv[2], "utf8")), N = +(process.argv[3] || 60), only = process.argv[4];
const car = CARS.find(c => c.id === S.car), ups = S.ups[S.car];
for (const w of WORLDS.filter(w => !only || w.id === only)) {
  const open = TRACKS.filter(t => t.world === w.id && !t.season && trackOpen(S, t)); if (!open.length) continue;
  Math.random = rng(77); pinRaces(0);
  let nt = 0, nc = 0; const hard = open.slice(-4);
  for (let k = 0; k < 24; k++) { const t = hard[k % hard.length], r = runRace(t, car, ups, "normal", "kid", S.research); nt += r.time + 35; nc += r.coins + prizeFor(t, r.place) + REWARDS.chestBase(t.diff) * 7 / 3; }
  const from = chaseLevel({ ...S, chase: null }), got = [0, 0, 0, 0, 0, 0]; let lvl = from, t0 = 0, c0 = 0, secs = 0, late = 0;
  for (let k = 0; k < N; k++) {
    const t = open[k % open.length], r = runRace(t, car, ups, "normal", "kid", S.research, 0, null, false, null, null, null, { chase: { diff: levelDiff(lvl) } });
    got[r.bumps]++; if (k >= N / 3 && r.place === 1) late++; secs += r.time; t0 += r.time + 35; c0 += r.coins + chasePay(lvl, r.bumps); lvl = chaseNext(lvl, r.bumps);
  }
  console.log(`rank ${S.rank} ${w.id.padEnd(8)} ${car.id.padEnd(9)} level ${from} to ${lvl}, won ${got[5]} of ${N}, ${(10 * late / (N - Math.ceil(N / 3))).toFixed(1)} in 10 late | bumps ${got.join(" ")} | ${(secs / N).toFixed(0)} s | coins a minute ${(100 * (c0 / t0) / (nc / nt)).toFixed(0)}% of a normal race`);
}
