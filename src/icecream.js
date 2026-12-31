// 🍦 v1.77 The ice cream run: alone on an Earth road with ice cream on the roof. Friends wait beside the road, each on one side. Drive close to a friend on their side and they get a
// scoop. A bump drops one, into a road cone or off the road. Nobody is first or last: the run counts the friends served.
// Pure rules (no save, no screen): the race engine, the shop's screen, the node tests and the bot (scripts/icebot.mjs) use the same numbers.
import { HATS } from "./hats.js";
import { PETS } from "./pet.js";
import { BASE_MAX } from "./physics-common.js";

export const ICE = {
  key: "ice",       // its name in the save, S.ice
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
/* 🐠 v1.79 the same job in Deep Blue: ten lost baby fish wait beside the road, and one the car comes near swims along around it. A spiky sea urchin scares one away. The score is the fish still there at the finish */
export const FISH = { ...ICE, key: "fish", fish: true, scoops: 0, up: 1e9 };   // up: a fish swims up to a car that floats. With ICE.high a careful player got 7 of 10: bubbles and jumps carried the car past them
/* 🐧 v1.82 and on Glacier Rink: ten penguin chicks want to go home, and ride on the roof in a tower. The tower's top lags behind the car as it slides, more with each chick, and at 1 the top chick falls off.
   No cones: how the car is steered is what matters. The score is the chicks still up there at the finish */
export const CHICK = { ...ICE, key: "chick", chick: true, scoops: 0, up: 1e9, spring: 7, damp: 6, lean: 0.6, tall: 0.25, rest: 1.6, snow: 3 };   // spring, damp: how the top follows the car (each second). lean: how far it leans for a road half-width it lags, tall: more for each chick. rest: seconds after a fall in which none falls. snow: the push of a snowbank. up: a chick hops up to a car in the air
/* 🧸 v1.83 and in Toy Track World, the first one on the 3D engine (src/toy/race.js): ten teddies sit on top of the walls and want to go to bed. Drive close and one hops onto the car. A touch of a wall knocks one off, so a player
   goes near the edge and not onto it. Places on that road are in its own units, a car is about 28 of them a second. The score is the teddies still on the car at the finish. Where they sit: src/toy/bears.js */
export const BEAR = { ...ICE, key: "bear", bear: true, scoops: 0, up: 1e9, reach: 14, rest: 1.2, near: 0.62 };   // rest: seconds after one fell in which a wall takes no more
export const bearRoad = track => track.world === "toy" && !track.built;
export const jobOf = track => track.world === "toy" ? BEAR : track.world === "ocean" ? FISH : track.world === "glacier" ? CHICK : ICE;
export const chickRoad = track => track.world === "glacier" && !track.built;
export const fishRoad = track => track.world === "ocean" && !track.built;
export const ICE_MEDALS = ["", "🥉", "🥈", "🥇"];
export const ICE_GOALS = [5, 8, 10];
export const iceMedal = n => n >= ICE_GOALS[2] ? 3 : n >= ICE_GOALS[1] ? 2 : n >= ICE_GOALS[0] ? 1 : 0;
/* 🎩 v1.78 the shop's own hats, for all the friends served in every run together, and v1.80 the sea's for the fish home, v1.82 the ice's for the chicks (job: S[job] counts them, and the hat's own number is under the same name). The next one the player has not: { hat, left, share }, left how many friends still, share how much of the way since the hat before it, or null with both won */
export const iceHatNext = (S, job = "ice") => { const done = S[job].served, list = HATS.filter(h => h[job]), i = list.findIndex(h => !S.hats.includes(h.id)), hat = list[i], from = i > 0 ? list[i - 1][job] : 0; return hat ? { hat, left: Math.max(0, hat[job] - done), share: Math.max(0, Math.min(1, (done - from) / (hat[job] - from))) } : null; };
const UNIT = { ice: ["friend", "friends"], fish: ["fish", "fish"], chick: ["penguin", "penguins"], bear: ["teddy", "teddies"] };
export const iceHatSay = (left, job = "ice") => `${Math.max(1, left)} ${UNIT[job][left > 1 ? 1 : 0]} to a hat!`;   // v1.80 the words say hat: two readers took the picture for a pet or an ice cream. the shop and the result card both say this. A save from before v1.78 with enough friends gets its hat with the next one it serves
export const iceRoad = track => track.world === "earth" && !track.built;

/* every car drives a run at the same calm speed at most, and jumps like a new one: the medals mean the same with every garage. Turbo still speeds it up */
export const iceStats = (S, track) => ({ ...S, maxSpeed: Math.min(S.maxSpeed, BASE_MAX * ICE.top), curveTop: 0, jump: 1, ...(track && jobOf(track).chick ? CHICK_TIRES : track && jobOf(track).bear ? BEAR_TIRES : {}) });
/* 🐧 v1.82 and with the chicks on the roof the same tires too: the first car slid wide in every bend, and the tower fell with nobody steering hard, while the Snow Cat does not slide at all */
const CHICK_TIRES = { handling: 1.6, grip: 0.7, slide: 1, studs: 0.3, fins: 0 };

/* 🧸 v1.83 how fast a car crosses the road decides how near a wall it can stop, so every car has the same tires and motor there, and no bonus of the world or the Lab. With their own the fast cars got 37 in 100 where the first one got 60 */
const BEAR_TIRES = { handling: 1.9, grip: 0.6, slide: 1, boosterTune: 1, windUp: 1, wallBumper: 0, accel: BASE_MAX * 0.3 };

/* a small number from a road and a friend's turn, the same every time: a child learns where they stand */
const pick = (seed, k) => { let x = Math.imul(seed * 31 + k + 1, 0x2c1b3c6d); x = Math.imul(x ^ x >>> 12, 0x297a2d39); return ((x ^ x >>> 15) >>> 0) / 4294967296; };

/* where the friends stand: [{ at, side, who }], at in road pieces from the start line over both laps. The road is cut into as many parts as there are friends. In its part a friend stands
   where the road is calm: no tunnel, no ramp just before (the car would fly by), no corner barrier, no hill crest or sharp bend in the last pieces before them */
const stopsOf = new WeakMap();   // v1.79 kept with the road they were found on: the search reads each bend many times, and every run on a road asked again
export function iceStops(segs, track, start) { let L = stopsOf.get(segs); if (!L) stopsOf.set(segs, L = findStops(segs, track, start)); return L; }
function findStops(segs, track, start) {
  const N = segs.length, total = N * track.laps, sea = jobOf(track).fish || jobOf(track).chick, ice = jobOf(track).chick, first = 70, last = total - 45, part = (last - first) / ICE.friends, out = [];
  const seg = i => segs[(start + i) % N];
  const cost = (i, side = 0) => {   // side: 0 asks for both sides of the road at once
    let c = 0;
    for (let k = -48; k <= 4; k++) { const s = seg(i + k); if ((s.ramp || s.gap || s.vent != null) && (!sea || ice || k > -12)) c += 50; if (ice && (k > -30 && (s.bridge || s.penguin) || k > -16 && s.snow != null)) c += 30; if (k > -12 && s.whirl != null) c += 30; if (k > -30 && s.current) c += 0.3; if (k > -26 && (s.tunnel || s.finish)) c += 20; if (k > -14 && s.barrier) c += 30; }
    for (let g = 20; g <= 90; g += 7) {   // from the camera g pieces back to the friend's face: is a hill between, or is the bend so sharp that they are past the picture's edge?
      const y0 = seg(i - g).p1.world.y + 1000, y = seg(i).p1.world.y + 800; let x = 0, dx = 0, hid = false;
      for (let k = -g; k < 0; k++) { const s = seg(i + k); dx += s.curve; x += dx; if (k > 3 - g && s.p2.world.y > y0 + (y - y0) * (k + g + 5) / (g + 5)) hid = true; }
      if (hid || (side ? Math.abs(x + side * 1340) + 60 : Math.abs(x) + 1400) > 82 * (g + 4)) c += g < 60 ? 14 : 5;   // 82: half the width an upright phone shows, for each piece ahead
    }
    let bend = 0; for (let k = -20; k <= 0; k++) bend = Math.max(bend, Math.abs(seg(i + k).curve)); return c + bend * 2;
  };
  const likes = (i, k) => { let turn = 0; for (let j = -50; j <= 0; j++) turn += seg(i + j).curve; return Math.abs(turn) > 20 ? Math.sign(turn) : pick(track.seed, k) < 0.5 ? -1 : 1; };
  let run = 0;   // friends in a row on one side
  for (let k = 0; k < ICE.friends; k++) {
    // the sea has whirlpools, currents and hills to stay clear of, so a fish may stand farther from the middle of its part. After a ramp or bubbles is fine: a fish swims up to a car that floats
    const mid = Math.floor(first + part * (k + 0.5)), room = Math.floor(part * (sea ? 0.38 : 0.25)); let best = mid, low = Infinity, pickSide = 0;   // pickSide: a bend hides one side of the road and not the other (v1.79, read with the real drawing), so in the sea the place and the side are looked for together
    for (let i = mid - room; i <= mid + room; i += 2) for (const s of sea ? [-1, 1] : [0]) { if (s && run >= 2 && s === out[k - 1].side) continue; const c = cost(i, s) + Math.abs(i - mid) * 0.004 + (s && s !== likes(i, k) ? 3 : 0); if (c < low) { low = c; best = i; pickSide = s; } }
    let side = pickSide || likes(best, k);   // inside a bend, since the road pushes a car that nobody steers to the outside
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
  const N = segs.length, seg = i => segs[(start + i) % N], sea = jobOf(track).fish, out = []; if (jobOf(track).chick) return out;
  const free = i => { for (let k = -4; k <= 4; k++) { const s = seg(i + k); if (s.ramp || s.gap || s.boxes || s.boost !== null || s.finish || s.vent != null || s.whirl != null) return false; } for (let k = -40; k < 0; k++) if (seg(i + k).ramp || seg(i + k).vent != null || k > -16 && (seg(i + k).current || sea && Math.abs(seg(i + k).curve) > 4.5)) return false; return true; };   // a current, or a sharp bend with the first car's tires, pushed even a careful player into one
  for (let k = 1; k < stops.length; k++) {
    const mid = Math.round((stops[k - 1].at + stops[k].at) / 2); let at = null;
    const ok = i => free(i) && (!sea || i - stops[k - 1].at > 34 && stops[k].at - i > 34); for (let d = 0; d <= (sea ? 90 : 50) && at === null; d++) at = ok(mid + d) ? mid + d : ok(mid - d) ? mid - d : null;
    if (at !== null) out.push({ at, x: [-0.5, 0, 0.5][Math.floor(pick(track.seed + 7, k) * 3)] });
  }
  return out;
}
/* is the car near enough to a friend on this side? */
export const serves = (offset, side, air, high = ICE.high, near = ICE.near) => air < high && offset * side >= near && offset * side <= ICE.far;

/* ---------- in a race: the engine calls these ---------- */
export function startIce(race, on, start, places = null) {   // places: v1.83 on a 3D road, found by the caller
  race.ice = null; race.sway = 0; if (!on) return;
  const J = jobOf(race.track), stops = places || iceStops(race.T.segs, race.track, start);
  if (!J.fish) race.player.def = { ...race.player.def, hat: "", ...(J.bear ? { pet: "" } : {}) };   // the scoops stand where the hat was, and the teddies where the pet sat too
  race.ice = { key: J.key, fish: !!J.fish, chick: !!J.chick, bear: !!J.bear, reach: J.reach, near: J.near, keeps: !!(J.fish || J.chick || J.bear), lag: 0, topV: 0, stops: stops.map(s => ({ ...s, got: 0 })), cones: places ? [] : iceCones(race.T.segs, race.track, start, stops).map(c => ({ ...c, hit: 0 })), scoops: J.scoops, tipped: 0, fellAt: -9, fellTo: 1, served: 0, dropped: 0, next: 0, cone: 0 };   // got: 1 served, -1 driven by. scoops: on the roof, or in Deep Blue the fish that swim along
}
/* 🐧 v1.82 how the tower of n chicks leans (race.sway, 1 and it falls). Its top is a weight on a spring over the car, which moves only as the car is steered (slideV), never as a bend pushes it: a careful player lost one in a sharp bend. Held on one line it stands still, a slow turn leans it a little, a hard one or left and right in turns a lot */
export const chickLean = (lag, n) => lag * CHICK.lean * (1 + CHICK.tall * n);
function tickTower(race, dt) {
  const I = race.ice, p = race.player; 
  for (let left = dt; left > 1e-9; left -= 1 / 120) { const h = Math.min(left, 1 / 120); I.topV += (CHICK.spring ** 2 * I.lag - CHICK.damp * I.topV) * h; I.lag += (p.slideV - I.topV) * h; }   // lag: how far the top is behind the car
  race.sway = I.scoops ? Math.max(-1.2, Math.min(1.2, chickLean(I.lag, I.scoops))) : 0;
  if (Math.abs(race.sway) >= 1 && race.t - I.fellAt > CHICK.rest && race.state === "race" && I.scoops) { I.tipped++; race.popup("OOPS!", "#ffffff"); dropScoop(race); I.lag *= 0.4; I.topV = p.slideV; }
}
/* a snowbank rocks the tower */
export function rockTower(race) { const I = race.ice; if (I?.chick) I.topV -= CHICK.snow * (Math.sign(I.lag) || 1); }
/* 🧸 a touch of a wall knocks a teddy off, one at a time (the 3D engine calls it) */
export function wallTouch(race) { const I = race.ice; if (!I?.bear || !I.scoops || race.t - I.fellAt < BEAR.rest) return; race.tape.mark(race, I, "fellTo", race.player.x > 0 ? 1 : -1); race.popup("OOPS!", "#ffffff"); dropScoop(race); }
/* the end of a step. seg: the length of a road piece */
export function tickIce(race, seg, dt = 0) {
  const I = race.ice; if (I?.chick && race.state !== "countdown") tickTower(race, dt); if (!I || race.state !== "race") return;
  const p = race.player;
  for (let s; (s = I.stops[I.next]) && p.dist >= (s.at - I.reach) * seg;) {
    const ok = (I.keeps || I.scoops > 0) && serves(p.offset, s.side, p.air, I.keeps ? FISH.up : ICE.high, I.near);
    if (!ok && p.dist < s.at * seg) break;   // not there yet: the car can still steer over
    I.next++; race.tape.mark(race, s, "got", ok ? 1 : -1); race.tape.mark(race, s, "when", race.t);
    if (ok && I.keeps) { race.tape.mark(race, I, "scoops", I.scoops + 1); I.served = I.scoops; race.popup("YAY!", "#ffb35c"); race.hooks.sfx("friend"); }
    else if (ok) { race.tape.mark(race, I, "scoops", I.scoops - 1); I.served++; race.popup("YUM!", "#ff9ad5"); race.hooks.sfx("yum"); }
  }
  while (I.cone < I.cones.length && p.dist >= I.cones[I.cone].at * seg) {
    const c = I.cones[I.cone++]; if (p.air >= ICE.high || Math.abs(p.offset - c.x) > ICE.hit) continue;
    race.tape.mark(race, c, "hit", p.offset > c.x ? -1 : 1); race.tape.mark(race, c, "when", race.t);   // hit: the way it flies off
    p.speed *= ICE.keep; race.shake = 0.2; race.popup(I.fish ? "OUCH!" : "OOPS!", "#ffffff"); race.hooks.sfx("bonk"); dropScoop(race);
  }
}
/* a bump: a scoop falls off the roof, or a baby fish swims away */
export function dropScoop(race) {
  const I = race.ice; if (!I || race.state !== "race" || I.scoops <= 0) return;
  race.tape.mark(race, I, "scoops", I.scoops - 1); race.tape.mark(race, I, "fellAt", race.t); if (I.chick) race.tape.mark(race, I, "fellTo", race.sway > 0 ? -1 : 1); I.dropped++; if (I.keeps) I.served = I.scoops; race.hooks.sfx("splat");
}
