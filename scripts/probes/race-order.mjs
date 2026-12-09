// does a race's time depend on the races before it? (2026-12-09, the Best probe read other numbers than the gate)
import { CARS, TRACKS } from "../../src/data.js";
import { rng } from "../../src/physics-common.js";
import { pinRaces, runRace } from "../racebot.mjs";
const U = { engine: 3, turbo: 2, tires: 4, magnet: 0 };
const t1 = (t, c) => { pinRaces(0); Math.random = rng(1000); return runRace(t, c, U, "normal", "kid", {}, 0, null, true).time; };
const car = id => CARS.find(c => c.id === id);
let diff = 0;
for (const t of TRACKS) {
  const a = t1(t, car("windup"));
  for (const o of ["toyRacer", "zippy", "stormCrown", "kraken"]) t1(TRACKS[(TRACKS.indexOf(t) + 7) % TRACKS.length], car(o));
  const b = t1(t, car("windup"));
  if (a !== b) { diff++; console.log(t.id, t.world, a.toFixed(3), b.toFixed(3)); }
}
console.log(diff + " of " + TRACKS.length + " tracks gave another time the second time");
