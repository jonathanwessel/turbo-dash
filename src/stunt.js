// 🎢 The Stunt Show: a run alone on a Toy track (v1.28) or a Moon road (v1.75), scored on stunts, not on finishing
// place. Pure rules only (no screen code), so both race engines, the node tests and the bots all use the same numbers.
//   - each loop circle (a double loop is two), and on the Moon each ring the car flies through,
//   - each landed jump, by its air time (a faster car flies longer, though it may clear two close gaps in one leap),
//     and a jump still in the air at the finish line counts as landed there,
//   - each whole flip: in a Stunt Show the Turbo button in the air flips the car over (on the ground it is Turbo).
//     A car that lands halfway through a flip wobbles: no points for any flip of that jump and a little speed lost.
//     (v1.75: up to then only the flip it landed in was lost. A Moon jump holds four, so a player who tapped all the
//     time scored as much as one who stopped in time, read with the mash bot of scripts/stuntbot.mjs.)
import { STUNT_GOALS } from "./stunt-table.js";

export const STUNT = {
  loop: 100,        // points for each loop circle
  ring: 100,        // points for each ring of the Moon
  airPerSec: 100,   // points for each second in the air on a landed jump
  minAir: 0.35,     // a hop shorter than this is not a jump (the same line the race uses for BIG JUMP!)
  flip: 150,        // points for each whole flip
  flipTime: 0.6,    // seconds for one whole flip
  nearly: 0.12,     // a flip this close to its end lands as whole, and a first one this close to its start as not started
  wobble: 0.85,     // the speed kept after landing mid-flip
};
export const STUNT_WORLDS = ["moon", "toy"];   // the worlds with a Stunt Show
export const STUNT_MEDALS = ["", "🥉", "🥈", "🥇"];

/* how a landing turns out: the flips it keeps (a flip within `nearly` of whole counts, a wobble keeps none), whether it wobbles, and points.
   flipTo: where the flips asked for would end. Any flip not over yet is a wobble, one just begun or still waiting too (only the very first may have just begun, since
   there is nothing to lose yet): a jump lasts just as long every time with the same car, so on some roads tapping all the time came down on whole flips (Big Crater
   Jump, 6.0 of them) and beat a player who stopped in time */
export function landing(airT, flipA, flipTo = Math.ceil(flipA)) {
  const wobble = flipA > STUNT.nearly && flipTo - flipA > STUNT.nearly, whole = wobble ? 0 : Math.floor(flipA + STUNT.nearly);
  const air = airT >= STUNT.minAir ? Math.round(airT * STUNT.airPerSec / 10) * 10 : 0;
  return { flips: whole, wobble, points: air + whole * STUNT.flip };
}

/* a jump still in the air at the finish line keeps every whole flip it has done */
export const atFinish = p => landing(p.airT, Math.floor(p.flipA + STUNT.nearly));
/* a tap on 🚀 in the air: one more flip after the one that turns now. More taps than that wait, since mashing must not queue a wobble. True when a flip was added */
export function addFlip(p) { if (p.flipTo - p.flipA > 1) return false; p.flipTo = Math.max(p.flipTo, Math.ceil(p.flipA)) + 1; return true; }
export const turnFlip = (p, dt) => { if (p.flipTo > p.flipA) p.flipA = Math.min(p.flipTo, p.flipA + dt / STUNT.flipTime); };
/* the word over a landing, or null when it scored nothing */
export const landWord = L => L.wobble ? ["WOBBLE!", "#ffffff"] : L.flips ? [(L.flips > 1 ? L.flips + "x " : "") + "FLIP! +" + L.points, "#ffd400"] : L.points ? ["+" + L.points, "#5be36a"] : null;

/* the three medal scores [bronze, silver, gold] for a track, measured with the stunt bot (2026-11-30, written to
   src/stunt-table.js by scripts/probes/stunt-medals.mjs): bronze for driving it through, silver needs at least one flip,
   gold needs flips on most jumps, each on whichever of an early and a full garage scores less */
export const stuntGoals = trackId => STUNT_GOALS[trackId] || null;
export const stuntMedal = (goals, points) => points >= goals[2] ? 3 : points >= goals[1] ? 2 : points >= goals[0] ? 1 : 0;
