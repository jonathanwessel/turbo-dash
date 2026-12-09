// 🏆 the garages `npm run sim -- best` races (and scripts/probes/best-fit.mjs scores rules on): the career bot's Rank 16
// save plus up to 24 random garages per seed. v1.30: each car of each garage has its own seeded draw (whether it is
// owned, then its upgrades), so a new car joins some garages and changes nothing else. With one draw in list order,
// the Cloud Puff redrew every garage and the gate read other garages, not the new car (v1.29.0's garages with the Puff
// added read the same as without). One function for both, so the probe scores the garages the gate races.
import { readFileSync } from "node:fs";
import { CARS } from "../src/data.js";
import { rng, strSeed } from "../src/physics-common.js";

export const MID = JSON.parse(readFileSync(new URL("../src/dev/mid-save.json", import.meta.url), "utf8"));

export function bestGarages(seed, count = 24) {
  const garages = [{ name: "Rank 16 save", owned: CARS.filter(c => MID.owned.includes(c.id)), ups: MID.ups, lab: MID.research, car: MID.car }];
  const draw = (g, key) => rng((seed * 7919 + g * 104729 + strSeed(key)) >>> 0);
  for (let g = 0; g < count; g++) {
    const ups = {}, owned = CARS.filter(c => { const r = draw(g, c.id); if (r() >= 0.4) return false; ups[c.id] = { engine: Math.floor(r() * 6), turbo: Math.floor(r() * 6), tires: Math.floor(r() * 6), magnet: 0 }; return true; });
    if (owned.length < 2) continue;
    garages.push({ name: "garage " + (g + 1), owned, ups, lab: {}, car: owned[Math.floor(draw(g, "driving")() * owned.length)].id });
  }
  return garages;
}
