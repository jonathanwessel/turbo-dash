// 🏆 Best badge probe (2026-11-26, v1.30 on the gate's own garages): replays `npm run sim -- best` for several seeds and
// keeps every race time in a JSON cache, so a new Best rule can be scored against many garages in seconds instead of
// re-racing. It plays the gate's own steps (3 races each, then 12 for the pick, the car being driven and every car
// within 2% of the fastest), so a score here is the gate's score.
// Usage: node scripts/probes/best-fit.mjs <cache.json> [seeds, default 1,2,3] [rule module, default src/best.js]
// A rule module exports bestCar(track, cars, upsOf, lab, current), like src/best.js.
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { TRACKS } from "../../src/data.js";
import { rng } from "../../src/physics-common.js";
import { pinRaces, runRace } from "../racebot.mjs";
import { bestGarages } from "../best-garages.mjs";

const out = process.argv[2], seeds = (process.argv[3] || "1,2,3").split(",").map(Number);
const { bestCar } = await import(process.argv[4] ? pathToFileURL(resolve(process.argv[4])).href : "../../src/best.js");
const cache = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : {};
const key = (t, c, u, lab, n) => `${t.id}|${c.id}|${u.engine}${u.turbo}${u.tires}${u.magnet}|${JSON.stringify(lab)}|${n}`;
const timeOf = (t, c, u, lab, n = 3) => {
  const k = key(t, c, u, lab, n); if (k in cache) return cache[k];
  let sum = 0; for (let i = 0; i < n; i++) { pinRaces(i); Math.random = rng(1000 + i); sum += runRace(t, c, u, "normal", "kid", lab, 0, null, true).time; }
  return (cache[k] = sum / n);
};
const CLOSE = 0.02, MORE = 12, TIE = +(process.env.TIE || 0.005), misses = {};
let all = 0, allExact = 0, allTie = 0;
for (const sd of seeds) {
  let n = 0, exact = 0, tie = 0, worst = 0;
  for (const G of bestGarages(sd)) for (const t of TRACKS) {
    const upsOf = id => G.ups[id], pick = bestCar(t, G.owned, upsOf, G.lab, G.car);
    const times = new Map(G.owned.map(c => [c.id, timeOf(t, c, upsOf(c.id), G.lab)]));
    const first = Math.min(...times.values()), close = G.owned.filter(c => c === pick || c.id === G.car || times.get(c.id) <= first * (1 + CLOSE));
    if (close.length > 1) for (const c of close) times.set(c.id, timeOf(t, c, upsOf(c.id), G.lab, MORE));
    const fastest = Math.min(...times.values()), mine = times.get(pick.id);
    n++; if (mine === fastest) exact++; if (mine <= fastest * (1 + TIE)) tie++; worst = Math.max(worst, mine / fastest - 1);
    if (mine !== fastest) { const f = [...times].find(([, v]) => v === fastest)[0], k = `${t.world}: ${pick.id} over ${f}`; misses[k] = (misses[k] || 0) + 1; }
  }
  all += n; allExact += exact; allTie += tie;
  console.log(`seed ${sd}: fastest ${(100 * exact / n).toFixed(1)}%, fastest or a tie ${(100 * tie / n).toFixed(1)}% (${n} picks), worst ${(100 * worst).toFixed(1)}%`);
  writeFileSync(out, JSON.stringify(cache));
}
console.log(`all: fastest ${(100 * allExact / all).toFixed(1)}%, fastest or a tie ${(100 * allTie / all).toFixed(1)}%`);
console.log(Object.entries(misses).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `  ${v} ${k}`).join("\n"));
