// 🛞 v1.59 the share of a track's lap that is turns, from the road the race itself builds (for src/best-table.js and its test)
import { CARS, is3d } from "../src/data.js";
import { TOY_CURVE, curveShare } from "../src/physics-common.js";
import { statsFor } from "../src/stats.js";
import { race, toyRace } from "./racebot.mjs";
const bare = statsFor(CARS[0], { engine: 0, turbo: 0, tires: 0, magnet: 0 });
export function curveOf(t) {
  const r = is3d(t) ? toyRace : race; r.setup(t, "race", CARS[0], bare, { diff: "normal" });
  const c = is3d(t) ? Array.from(r.T.k, k => curveShare(k * TOY_CURVE)) : r.T.segs.map(s => curveShare(s.curve));
  return +(c.reduce((a, b) => a + b, 0) / c.length).toFixed(3);
}
