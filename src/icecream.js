// 🍦 v1.77 The ice cream run: alone on an Earth road with ice cream on the roof. Friends wait beside the road, each on one side. Drive close to a friend on their side and they get a
// scoop. A bump drops one, into a road cone or off the road. Nobody is first or last: the run counts the friends served.
// Pure rules (no save, no screen): the race engine, the shop's screen, the node tests and the bot (scripts/icebot.mjs) use the same numbers.
import { HATS } from "./hats.js";
import { PETS } from "./pet.js";
import { BASE_MAX } from "./physics-common.js";

export const ICE = {
  friends: 10,      // on every road, so "7 of 10" means the same everywhere
  scoops: 10,       // one for each. A friend driven by leaves one over for a bump
  hit: 0.3,         // how near a cone the car's middle hits it
  keep: 0.85,       // the speed kept after that
  near: 0.5,        // how far to the friend's side of the middle the car must be (road half-widths), and at most `far`: on the grass is too far
  far: 1.12,
  x: 1.34,          // where a friend stands, beside the road
  reach: 18,        // road pieces before a friend from which a scoop can be thrown (half a second): so the friend is still in view, cheering
  high: 200,        // a car higher than this drives (flies) by
  top: 1.1,         // the calm top speed (starter cars' top speeds): with a full garage a friend came every 2 seconds, and ramps flew the car past them
  show: 5,          // scoops drawn on the roof at most
};
export const ICE_MEDALS = ["", "🥉", "🥈", "🥇"];
export const ICE_GOALS = [5, 8, 10];
export const iceMedal = n => n >= ICE_GOALS[2] ? 3 : n >= ICE_GOALS[1] ? 2 : n >= ICE_GOALS[0] ? 1 : 0;
/* 🎩 v1.78 the shop's own hats, for all the friends served in every run together. The next one the player has not: { hat, left, share }, left how many friends still, share how much of the way since the hat before it, or null with both won */
export const iceHatNext = S => { const list = HATS.filter(h => h.ice), i = list.findIndex(h => !S.hats.includes(h.id)), hat = list[i], from = i > 0 ? list[i - 1].ice : 0; return hat ? { hat, left: Math.max(0, hat.ice - S.ice.served), share: Math.max(0, Math.min(1, (S.ice.served - from) / (hat.ice - from))) } : null; };
export const iceHatSay = left => left > 1 ? `${left} more friends!` : "1 more friend!";   // the shop and the result card both say this. A save from before v1.78 with enough friends gets its hat with the next one it serves
export const iceRoad = track => track.world === "earth" && !track.built;

/* every car drives a run at the same calm speed at most, and jumps like a new one: the medals mean the same with every garage. Turbo still speeds it up */
export const iceStats = S => ({ ...S, maxSpeed: Math.min(S.maxSpeed, BASE_MAX * ICE.top), curveTop: 0, jump: 1 });

/* a small number from a road and a friend's turn, the same every time: a child learns where they stand */
const pick = (seed, k) => { let x = Math.imul(seed * 31 + k + 1, 0x2c1b3c6d); x = Math.imul(x ^ x >>> 12, 0x297a2d39); return ((x ^ x >>> 15) >>> 0) / 4294967296; };

/* where the friends stand: [{ at, side, who }], at in road pieces from the start line over both laps. The road is cut into as many parts as there are friends. In its part a friend stands
   where the road is calm: no tunnel, no ramp just before (the car would fly by), no corner barrier, no hill crest or sharp bend in the last pieces before them */
export function iceStops(segs, track, start) {
  const N = segs.length, total = N * track.laps, first = 70, last = total - 45, part = (last - first) / ICE.friends, out = [];
  const seg = i => segs[(start + i) % N];
  const cost = i => {
    let c = 0;
    for (let k = -48; k <= 4; k++) { const s = seg(i + k); if (s.ramp || s.gap) c += 50; if (k > -26 && (s.tunnel || s.finish)) c += 20; if (k > -14 && s.barrier) c += 30; }
    for (let g = 20; g <= 90; g += 7) {   // from the camera g pieces back to the friend's face: is a hill between, or is the bend so sharp that they are past the picture's edge?
      const y0 = seg(i - g).p1.world.y + 1000, y = seg(i).p1.world.y + 800; let x = 0, dx = 0, hid = false;
      for (let k = -g; k < 0; k++) { const s = seg(i + k); dx += s.curve; x += dx; if (k > 3 - g && s.p2.world.y > y0 + (y - y0) * (k + g + 5) / (g + 5)) hid = true; }
      if (hid || Math.abs(x) + 1400 > 82 * (g + 4)) c += g < 60 ? 14 : 5;   // 82: half the width an upright phone shows, for each piece ahead
    }
    let bend = 0; for (let k = -20; k <= 0; k++) bend = Math.max(bend, Math.abs(seg(i + k).curve)); return c + bend * 2;
  };
  let run = 0;   // friends in a row on one side
  for (let k = 0; k < ICE.friends; k++) {
    const mid = Math.floor(first + part * (k + 0.5)), room = Math.floor(part * 0.25); let best = mid, low = Infinity;
    for (let i = mid - room; i <= mid + room; i += 2) { const c = cost(i) + Math.abs(i - mid) * 0.004; if (c < low) { low = c; best = i; } }
    let turn = 0; for (let j = -50; j <= 0; j++) turn += seg(best + j).curve;
    let side = Math.abs(turn) > 20 ? Math.sign(turn) : pick(track.seed, k) < 0.5 ? -1 : 1;   // inside a bend, since the road pushes a car that nobody steers to the outside
    if (run >= 2 && side === out[k - 1].side) side = -side;   // never three in a row on one side
    run = k && side === out[k - 1].side ? run + 1 : 1;
    out.push({ at: best, side, who: PETS[(track.seed + k) % PETS.length].id });
  }
  return out;
}
/* nothing stands before a friend: the trees, signs and lamps on their side go, from the pieces just before them (on the run's own copy of the road) */
export function clearRoad(segs, track, start) {
  for (const s of iceStops(segs, track, start)) for (let k = -14; k <= 3; k++) { const q = segs[(start + s.at + k) % segs.length]; q.sprites = q.sprites.filter(p => Math.sign(p.offset) !== s.side || Math.abs(p.offset) > 2.6); }
}
/* the road cones: one about halfway to each friend after the first, never where a ramp, a box or a boost stripe is. [{ at, x }] */
export function iceCones(segs, track, start, stops) {
  const N = segs.length, seg = i => segs[(start + i) % N], out = [];
  const free = i => { for (let k = -4; k <= 4; k++) { const s = seg(i + k); if (s.ramp || s.gap || s.boxes || s.boost !== null || s.finish) return false; } for (let k = -40; k < 0; k++) if (seg(i + k).ramp) return false; return true; };
  for (let k = 1; k < stops.length; k++) {
    const mid = Math.round((stops[k - 1].at + stops[k].at) / 2); let at = null;
    for (let d = 0; d <= 50 && at === null; d++) at = free(mid + d) ? mid + d : free(mid - d) ? mid - d : null;
    if (at !== null) out.push({ at, x: [-0.5, 0, 0.5][Math.floor(pick(track.seed + 7, k) * 3)] });
  }
  return out;
}
/* is the car near enough to a friend on this side? */
export const serves = (offset, side, air) => air < ICE.high && offset * side >= ICE.near && offset * side <= ICE.far;

/* ---------- in a race: the engine calls these ---------- */
export function startIce(race, on, start) {
  race.ice = null; if (!on) return;
  race.player.def = { ...race.player.def, hat: "" };   // the scoops stand where the hat was
  const stops = iceStops(race.T.segs, race.track, start);
  race.ice = { stops: stops.map(s => ({ ...s, got: 0 })), cones: iceCones(race.T.segs, race.track, start, stops).map(c => ({ ...c, hit: 0 })), scoops: ICE.scoops, fellAt: -9, served: 0, dropped: 0, next: 0, cone: 0 };   // got: 1 served, -1 driven by
}
/* the end of a step. seg: the length of a road piece */
export function tickIce(race, seg) {
  const I = race.ice; if (!I || race.state !== "race") return;
  const p = race.player;
  for (let s; (s = I.stops[I.next]) && p.dist >= (s.at - ICE.reach) * seg;) {
    const ok = I.scoops > 0 && serves(p.offset, s.side, p.air);
    if (!ok && p.dist < s.at * seg) break;   // not there yet: the car can still steer over
    I.next++; race.tape.mark(race, s, "got", ok ? 1 : -1); race.tape.mark(race, s, "when", race.t);
    if (ok) { race.tape.mark(race, I, "scoops", I.scoops - 1); I.served++; race.popup("YUM!", "#ff9ad5"); race.hooks.sfx("yum"); }
  }
  while (I.cone < I.cones.length && p.dist >= I.cones[I.cone].at * seg) {
    const c = I.cones[I.cone++]; if (p.air >= ICE.high || Math.abs(p.offset - c.x) > ICE.hit) continue;
    race.tape.mark(race, c, "hit", p.offset > c.x ? -1 : 1); race.tape.mark(race, c, "when", race.t);   // hit: the way it flies off
    p.speed *= ICE.keep; race.shake = 0.2; race.popup("OOPS!", "#ffffff"); race.hooks.sfx("bonk"); dropScoop(race);
  }
}
/* a bump: a scoop falls off the roof */
export function dropScoop(race) {
  const I = race.ice; if (!I || race.state !== "race" || I.scoops <= 0) return;
  race.tape.mark(race, I, "scoops", I.scoops - 1); race.tape.mark(race, I, "fellAt", race.t); I.dropped++; race.hooks.sfx("splat");
}
