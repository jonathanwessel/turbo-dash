// 🏁 v1.58 how close a lost race is (src/gap.js), and that the next track up is lost by a little (WAIT_AHEAD in src/physics-common.js).
//   node scripts/test-gap.mjs   (part of npm test, a few seconds)
import { readFileSync } from "node:fs";
import { CARS, TRACKS } from "../src/data.js";
import { GAP, gapOf, gapX, winnerX } from "../src/gap.js";
import { WAIT_AHEAD, rng, rubberBand } from "../src/physics-common.js";
import { pinRaces, race, runRace, toyRace } from "./racebot.mjs";
let fails = 0, checks = 0; const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } };
const T = id => TRACKS.find(t => t.id === id), row = [2, 0, 1, 3, 4, 5];
{ // the words and the picture: one rule, nothing after a win, a boss's or a trial's card
  check(gapOf({ place: 1, behind: 0, standings: [0, 1, 2, 3, 4, 5] }) === null && gapOf({ place: 2, behind: 0.5, standings: [1, 0] }) === null && gapOf({ place: 2, standings: row }) === null, "a road where there is nothing to show");
  const a = gapOf({ place: 2, behind: GAP.close, standings: row }), b = gapOf({ place: 2, behind: GAP.close + 0.01, standings: row });
  check(a.close && !b.close && a.winner === 2, "So close! comes at the wrong second, or names another winner");
}
{ // the place on the road: nearer is always nearer the flag, on the picture, never on the winner
  let last = Infinity; for (let s = 0; s <= GAP.span; s += 0.1) { const x = gapX(s); check(x < last, `${s.toFixed(1)} s stands no farther back`); last = x; }
  check(gapX(0) + GAP.r + 8 <= GAP.line && gapX(99) - GAP.r - 4 >= 0 && winnerX + GAP.r + 4 <= GAP.w && winnerX - GAP.r > GAP.line, "a racer stands on the line, or off the picture");
  check(gapX(1) - gapX(2) > 30, "a second is too short to see");
}
{ // both engines tell the seconds behind the winner, measured here from outside
  for (const [id, R] of [["snow", race], ["bedroom", toyRace]]) for (const lvl of [0, 5]) {
    const track = T(id), car = CARS[0], tick = R.update; let first = null, res = null;
    R.update = function (dt) { tick.call(this, dt); if (first === null && this.rivals.some(c => c.finished)) first = this.raceTime; };
    Math.random = rng(5); pinRaces(3); res = runRace(track, car, { engine: lvl, turbo: lvl, tires: lvl, magnet: 0 }, "easy"); delete R.update;
    check(res.place === 1 ? res.behind === 0 : Math.abs(res.behind - (res.time - first)) < 1e-9 && res.behind > 0, `${id}: ${res.behind} s behind in place ${res.place}, and it was ${res.time - first}`);
  }
}
{ // the waiting: Normal only, and Last Car Out keeps its own
  check(rubberBand(200, "normal") === WAIT_AHEAD && rubberBand(200, "hard") === 1 && rubberBand(200, "normal", 5) === 0.98 && rubberBand(200, "normal", 0) === 0.93, "the wrong races wait");
  for (const f of ["engine", "toy/race"]) check(/rubberBand\([^;]*this\.knock \? (d|99) : null\)/.test(readFileSync(new URL(`../src/${f}.js`, import.meta.url), "utf8")), f + " gives Last Car Out the new waiting");
}
{ // the next track up for five garages, one no newcomer wins yet: lost by 1.6 seconds at most in the middle race, and still lost (winning is earned)
  const mid = a => [...a].sort((x, y) => x - y)[a.length >> 1], N = 15, said = [];
  for (const [id, l, t] of [["bolt", 1, "pirate"], ["bolt", 2, "snow"], ["monster", 2, "autumn"], ["shark", 1, "snow"], ["shark", 2, "autumn"]]) {
    const car = CARS.find(c => c.id === id), rs = Array.from({ length: N }, (_, k) => { Math.random = rng(k * 7919 + 17); pinRaces(k * 13 + 1); return runRace(T(t), car, { engine: l, turbo: l, tires: l, magnet: l }, "normal", "new"); });
    const lost = rs.filter(r => r.place > 1), s = mid(lost.map(r => r.behind)); said.push(`${id} ${l} on ${t} ${s.toFixed(1)} s, won ${N - lost.length} of ${N}`);
    check(s <= 1.6, `${id} ${l} loses ${t} by ${s.toFixed(1)} s (1.6 at most)`); check(lost.length >= N * 0.7, `${id} ${l} wins ${t} ${N - lost.length} times of ${N}: the waiting gives races away`);
  }
  console.log("  (" + said.join(", ") + ")");
}
if (fails) { console.log(`\n✖ ${fails} of ${checks} gap checks failed`); process.exit(1); }
console.log(`All ${checks} gap checks passed`);
