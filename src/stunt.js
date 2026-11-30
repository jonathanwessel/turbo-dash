// 🎢 The Stunt Show (Toy World): a run alone on a Toy track, scored on stunts, not on finishing place. Pure rules
// only (no screen code), so the race, the node tests and the bots all use the same numbers.
//   - each loop circle (a double loop is two),
//   - each landed jump, by its air time (a faster car flies longer, though it may clear two close gaps in one leap),
//     and a jump still in the air at the finish line counts as landed there,
//   - each whole flip: in a Stunt Show the Turbo button in the air flips the car over (on the ground it is Turbo).
//     A car that lands halfway through a flip wobbles: no points for that flip and a little speed lost.
import { STUNT_GOALS } from "./stunt-table.js";

export const STUNT = {
  loop: 100,        // points for each loop circle
  airPerSec: 100,   // points for each second in the air on a landed jump
  minAir: 0.35,     // a hop shorter than this is not a jump (the same line the race uses for BIG JUMP!)
  flip: 150,        // points for each whole flip
  flipTime: 0.6,    // seconds for one whole flip
  nearly: 0.12,     // a flip this close to whole (either way) lands as whole or as not started
  wobble: 0.85,     // the speed kept after landing mid-flip
};
export const STUNT_MEDALS = ["", "🥉", "🥈", "🥇"];

/* how a landing turns out: the flips done (a flip within `nearly` of whole counts), whether it wobbles, and points */
export function landing(airT, flipA) {
  const whole = Math.floor(flipA + STUNT.nearly), part = flipA - whole;
  const wobble = part > STUNT.nearly && part < 1 - STUNT.nearly;
  const air = airT >= STUNT.minAir ? Math.round(airT * STUNT.airPerSec / 10) * 10 : 0;
  return { flips: whole, wobble, points: air + whole * STUNT.flip };
}

/* the three medal scores [bronze, silver, gold] for a Toy track, measured with the stunt bot (2026-11-30, written to
   src/stunt-table.js by scripts/probes/stunt-medals.mjs): bronze for driving it through, silver needs at least one flip,
   gold needs flips on most jumps, each on whichever of an early and a full garage scores less */
export const stuntGoals = trackId => STUNT_GOALS[trackId] || null;
export const stuntMedal = (goals, points) => points >= goals[2] ? 3 : points >= goals[1] ? 2 : points >= goals[0] ? 1 : 0;
