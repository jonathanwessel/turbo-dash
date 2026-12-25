// 🚚 The Coin Truck (v1.49): a chase on any track. A truck full of coins drives ahead of the player. Each bump makes coins fly out
// and it speeds away, and the fifth bump empties it: a win. At the finish line it is gone. Pure rules only (no screen code), so both
// race engines, the node tests and the bots use the same ones.
//   - any touch counts, from behind or from the side, with Turbo or without, and once every CHASE.safe seconds
//   - the truck can be passed, but then it hurries by again, and it tires after each dash, slower and slower until the next bump, so it is
//     never out of reach. With a speed that held, a third of the chases ended with no bump at all (scripts/probes/chase.mjs)
//   - it has its own levels, like 💥 Last Car Out (src/knock.js): a win goes one level up, a loss one down.
//     (With "4 bumps stay" the level settled where nearly every chase ended at 4 of 5 and 1 in 10 was won.)
// Distances here are in road pieces: SEG world units on the classic road, 1 track unit in 3D (chase.u).
import { rivalBase } from "./physics-common.js";
import { TRACKS, trackOpen } from "./data.js";
import { startLevel, levelDiff } from "./knock.js";

export const CHASE = { bumps: 5, max: 99, lead: 14, safe: 1.3, dash: 1.1, kick: 0.5, tire: 0.06, slow: 0.5, spill: 5, pay: 1.35, share: [0.1, 0.18, 0.28, 0.4, 0.55, 1], paint: 15 };
/* the truck picks up speed this much faster than a rival does, so a bump is followed by a real dash */
export const TRUCK_PICK = 3, TRUCK_SLOW = 3;
/* the truck the player chases. load: the coins still in it (0 to 5), which the drawing reads. A player who drives the Coin Truck they won
   (v1.50) chases a red one, so the two are never mixed up. spills: its coins go one part at a time (in 3D each part is a mesh of its own) */
export const truckDef = mine => ({ id: "chaseTruck", name: "Coin Truck", body: mine?.id === "coinTruck" ? "#e8262b" : "#8a3cff", accent: "#ffd400", type: "monster", load: CHASE.bumps, spills: true });

/* the first chase starts this many levels over Last Car Out's first one: the truck tires, so the same garage holds a higher level (without it
   the first 30 chases were nearly all won) */
const HIGHER = 10;
export const chaseLevel = S => S.chase?.lvl || startLevel(S) + HIGHER;
/* the next chase's track in a world: its open tracks take turns, one each (a seasonal one never) */
export function chaseTrack(S, world) {
  const open = TRACKS.filter(t => t.world === world && !t.season && trackOpen(S, t));
  return open.length ? open[(S.chase?.races || 0) % open.length] : null;
}
export const chaseNext = (lvl, bumps) => Math.max(1, Math.min(CHASE.max, lvl + (bumps >= CHASE.bumps ? 1 : -1)));
/* the coins for a chase with this many bumps on a level (5 bumps is the win, and what the card shows) */
export const chasePay = (lvl, bumps) => Math.round((150 + levelDiff(lvl) * 120) * CHASE.pay * CHASE.share[bumps] / 5) * 5;

/* the chase of a race that is being set up: u is one road piece, v one starter car's top speed, slot the truck's place across the road */
export function startChase(race, opts, u, v, slot, car) {
  race.chase = opts.chase ? { bumps: 0, u, v, safeT: 0, dashT: 0, restT: 0, over: false, hitAt: -9 } : null;
  if (!race.chase) return;
  race.rivals = [{ def: truckDef(car), name: "Coin Truck", ...slot, dist: CHASE.lead * u, speed: 0, laneT: 2, knockT: 0, wobT: 0, finished: false, air: 0, vy: 0, truck: true,
    base: v * rivalBase(opts.chase.diff, 0) }];
}
/* how fast the truck wants to go now */
export function truckSpeed(race, c, dt) {
  const C = race.chase, p = race.player, gap = (c.dist - p.dist) / C.u;
  if (race.state === "race") { C.safeT -= dt; C.dashT -= dt; C.restT = C.dashT > 0 ? 0 : C.restT + dt; }
  if (C.over && C.bumps >= CHASE.bumps) return c.base * 0.5;   // empty: it rolls on slowly behind the winner
  if (C.dashT > 0) return Math.max(c.base, p.speed) + CHASE.kick * C.v;   // a set amount, not a share: with a share a fast car could not fit five bumps in a race
  if (gap < 2) return Math.max(c.base, p.speed * 1.12);   // the player is beside it or past it: it hurries by
  return c.base * Math.max(CHASE.slow, 1 - CHASE.tire * C.restT);
}
/* where across the road the truck wants to be: when the player is past it, it comes by in the player's own lane, so it can still be
   bumped (on the Moon a fast car sails over it again and again, and won 1 chase in 10) */
export const truckLane = (race, c, lane, mine) => race.state === "race" && race.chase.dashT <= 0 && c.dist - race.player.dist < 2 * race.chase.u ? mine : lane;
/* the player and the truck touch. True when it was a bump: coins fly out and the truck is off again */
export function bumpTruck(race, c) {
  const C = race.chase, p = race.player;
  if (C.safeT > 0 || C.over || race.state !== "race") return false;
  C.bumps++; C.safeT = CHASE.safe; C.dashT = CHASE.dash;
  c.speed = Math.max(c.speed, p.speed * 1.15);
  race.coins += CHASE.spill; race.runStats.bams++; race.shake = 0.2;
  race.tape.mark(race, c.def, "load", CHASE.bumps - C.bumps);
  race.tape.mark(race, C, "hitAt", race.t);   // when the coins flew, which the drawing reads
  race.hooks.sfx("bam"); race.hooks.sfx("coin");
  race.popup(C.bumps >= CHASE.bumps ? "GOT IT!" : `${C.bumps} / ${CHASE.bumps}`, "#ffd400");
  return true;
}
/* the end of a step: true when the chase is over. The finishers are then in race.order: the player first after the fifth bump, the truck
   first when it got away */
export function tickChase(race) {
  const C = race.chase, p = race.player, c = race.rivals[0];
  if (!C || race.state !== "race" || p.finished) return false;
  if (C.bumps >= CHASE.bumps) { C.over = true; race.order = []; c.finished = false; return true; }
  if (!c.finished && c.dist < race.finishDist && p.dist < race.finishDist) return false;
  C.over = true; c.finished = true; race.order = [c]; race.popup("IT GOT AWAY!", "#ffffff");
  return true;
}
