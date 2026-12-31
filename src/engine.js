// Pseudo-3D racing engine: a looping road of short segments (with curves and hills) projected onto the screen.
import { THEMES, RIVALS, PHYSICS, diffOf, MPH, is3d } from "./data.js";
import { drawEmojiText, fitWord } from "./emoji.js";
import { honk, tickHonks, drawHornBubble } from "./horn.js";
import { startPet, tickPet, petCheer } from "./pet.js";
import { drawDareBadge, startDare, tickDare } from "./hats.js";
import { crazyRoad, paceFor, twistOf } from "./crazy.js";
import { bossPace, bossWords, tankLift } from "./boss-crazy.js";
import { modeWords } from "./mode-crazy.js";
import { drawTargetBadge, weekBase } from "./rival-week.js";
import { drawFaceBubble, faceShow } from "./faces.js";
import { buildToyTrack } from "./toy/track.js";
import { raceStickers } from "./book.js";
import { CHEST, treasureOf } from "./treasure.js";
import { STUNT, addFlip, landing, landWord, turnFlip } from "./stunt.js";
import { rareOf, rareRun, rareAhead, drawRare, TELL, TOLD } from "./rare.js";
import { cam2d, carSpot2d } from "./photo.js";
import { Tape } from "./replay.js";
import { tickKnock, rivalPick, rivalPace, isOut, isLast, nextLine } from "./knock.js";
import { drawIceFriend, drawRoadCone, drawToss } from "./icecream-draw.js";
import { SCHOOL_W, drawBabyFish, drawFishHome, drawLostFish, drawSchool, drawUrchin, schoolSpot } from "./fish-draw.js";
import { CHICK_H, drawChick, drawChickHome, drawLostChick, drawTower, towerSpot } from "./chick-draw.js";
import { ICE, clearRoad, iceStats, rockTower, startIce, tickIce, dropScoop } from "./icecream.js";
import { drawOutSign } from "./knock-draw.js";
import { drawSpill } from "./chase-draw.js";
import { TRUCK_PICK, TRUCK_SLOW, startChase, truckSpeed, truckLane, bumpTruck, tickChase } from "./chase.js";
import { drawCar, drawSprite, drawCoin, drawPearl, drawBackground, drawBox, drawRing, SPRITES, shade, drawSpritePic, drawCarPic, COIN_TOP, RING_TOP, PEARL_TOP, BOX_TOP, CAR_TOP, hatTop, roofOf } from "./draw.js";

export const SEG = 200;            // segment length (world units)
import { KICK, POWER_WORD, BASE_MAX, rivalBase, rubberBand, rng as seededRng, strSeed, perStep, trackBonus, bonusWord, bumpKeep, curveShare, lapTop } from "./physics-common.js";
export { BASE_MAX };   // starter car top speed (world units / s)
const RUMBLE = 3, ROAD_W = 2000, CAM_H = 1000, LANES = 3;   // the draw distance is per quality level (past 60% of it: no lane dashes)
/* picture quality (v1.10, set by the game from how fast this device draws; Settings > Effects can pin it):
   3 full, 2 a little lighter (shorter view, no ice reflections), 1 Simple (shorter view still, every second far
   thing, flat cars, no clouds or far mountains, fewer bits flying). The canvas size per level is set in main.js. */
export const QUALITY = { 3: { dist: 250 }, 2: { dist: 200 }, 1: { dist: 160 } };
export const RAIL_IN = 1.04;   // on a railed curve the car stays inside this (a car that went wide before the rail is guided back in)
const CAM_DEPTH = 1 / Math.tan((100 / 2) * Math.PI / 180);
const PLAYER_Z = CAM_H * CAM_DEPTH;
const FOUND = 1.8;   // 🔑 v1.57 how long a found treasure shows (race seconds, 2.4 real ones)
export const CAR_W = 0.36;         // car width in road half-widths
const COIN_W = 280;
const START = 15;                  // segment of the start/finish line
const GRAVITY = 9000, JUMP_VY = 2700, RAMP_H = 380, RAMP_LEN = 4;
export const BLOCK_CURVE = 16;      // 🏙️ Downtown's squared-off corners (normal tracks curve up to about 4)
export const BARRIER = 1.0;         // the corner barriers hold the car at the road's edge

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const HILL = BASE_MAX * 0.12;                                       // how much hills speed you up / slow you down
const slopeOf = s => (s.p2.world.y - s.p1.world.y) / SEG;            // rise per distance along the road
const jumpFor = speed => 0.8 + 0.2 * Math.min(1.5, speed / BASE_MAX);   // jump strength: 1.0 at a starter's top speed
// ❄️ v1.59: seconds of steering into an ice bend for a drift boost (0.8 before). Cars pass a bend sooner since Tires hold their speed in turns, and a third of the drifts were lost
export const DRIFT = { hold: 0.72 };
export { KICK };   // 🌟 a special car's kick (v1.23), in physics-common.js since the Toy engine has one too (v1.30)
export const BIG_JUMP = 1.25;   // 🕳️ Big Crater Jump (v1.24): its ramps throw a car this much faster upward (about 1.6x as high)
export const STAR_BOOST = 1.2;  // 🌠 Meteor Shower (v1.24): seconds of boost from driving through a fallen star, like a pad
const ROCKET_AT = 1.75;         // 🚀 how far beside the road a launch pad stands (road half-widths): right by the road
/* 🚀 how high a rocket has flown (0 on its pad, 1 out of sight) when the car is `ahead` segments before its pad:
   it waits until the car is 35 segments away, then lifts off and climbs faster and faster */
export const rocketLift = ahead => { const u = clamp((35 - ahead) / 35, 0, 1); return u * u; };
/* 🌠 how high a falling star still is (world units) when it is `ahead` segments in front of the car: it lands
   STAR_LAND segments ahead, well before the car gets there */
export const STAR_LAND = 45;
export const starHeight = ahead => Math.max(0, ahead - STAR_LAND) * 90;
/* 🌀 Whirlpool Way (v1.25): a whirlpool in one lane pulls a car toward its middle (WHIRL_PULL road half-widths a
   second, from up to WHIRL_REACH away). A car that reaches the middle spins round once (SPIN_T seconds) and slows
   (WHIRL_KEEP of its speed). Steering away is always enough to get out. */
export const WHIRL_PULL = 1.1, WHIRL_REACH = 0.8, WHIRL_KEEP = 0.85, SPIN_T = 0.8;
const WHIRL_LEN = 12;   // segments of pull before and after the middle
/* 🐢 Turtle Cove (v1.25): where a sea turtle swims (road half-widths across, from the side it starts on) when the car
   is `ahead` segments before it. It waits beside the road, then crosses high over it as the car comes near: over the
   middle about 32 segments ahead, where it is big enough to see (it crossed 52 ahead at first, a speck in the sweep). */
export const TURTLE_FROM = 55, TURTLE_TO = 10;
export const turtleX = (side, ahead) => { const u = clamp((TURTLE_FROM - ahead) / (TURTLE_FROM - TURTLE_TO), 0, 1); return side * (2.4 - 4.8 * u); };
/* ⛄ Snowball Roll (v1.26): each snowbank is a big snowball that rolls in from beside the road and slows to a stop in
   its lane. ballX: where it is (road half-widths) when the car is `ahead` segments before it. BALL_FROM ahead it is
   off the road. The roll slows down at the end, so the ball is nearly in its lane long before the car gets there, and
   it is a snowbank to hit or to steer around. */
export const BALL_FROM = 140;
export const ballX = (lane, side, ahead) => { const u = clamp(ahead / BALL_FROM, 0, 1); return lane + side * 2.2 * u * u * u; };
/* 🐧 Penguin Slide (v1.26): penguins slide on their bellies down the snow toward the road, then stand up beside it and
   flap as the car goes by. Only to see. penguinX: how far out they are (road half-widths) when the car is `ahead`
   segments before them. They stand up PENGUIN_UP segments ahead. */
export const PENGUIN_STOP = 1.6, PENGUIN_UP = 14;   // they slid only while far away at first (30), specks in the sweep
export const penguinX = ahead => PENGUIN_STOP + Math.max(0, ahead - PENGUIN_UP) * 0.045;
export const HEADLIGHT_POOL = "rgba(255,240,190,0.3)";   // the pool of light the headlights throw on the road (v1.26)
const lerp = (a, b, t) => a + (b - a) * t;
const easeIn = (a, b, p) => a + (b - a) * p * p;
const easeInOut = (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5);
const mod = (n, m) => ((n % m) + m) % m;
const overlap = (x1, w1, x2, w2) => Math.abs(x1 - x2) < (w1 + w2) / 2;
function rng(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

const trackCache = new Map();
export const clearTrackCache = () => trackCache.clear();   // tests: build a track again from scratch
/* extra: what a crazy race puts all over it (src/crazy.js). A track given with another theme (v1.69, a dress-up race) has the same bends, coins and ramps.
   Either is a copy of its own, so the plain road stays as it is */
export function buildTrack(track, extra = "", high = false) {   // high: in Moon jumps a car flies over a tunnel's roof, so the road has none (v1.78)
  high &&= track.world === "earth" && !!THEMES[track.theme].tunnels;   // any other road is the plain one
  const id = [track.id, track.theme, extra, high ? "high" : ""].join(":");
  if (trackCache.has(id)) { const T = trackCache.get(id); trackCache.delete(id); trackCache.set(id, T); return T; }   // most recent last
  const r = rng(track.seed * 7919), th = THEMES[track.theme], segs = [];
  const lastY = () => segs.length ? segs[segs.length - 1].p2.world.y : 0;
  const add = (curve, y) => {
    const n = segs.length;
    segs.push({ index: n, curve, alt: Math.floor(n / RUMBLE) % 2, sprites: [], coins: [], boost: null, boxes: null, finish: false, clip: 0,
      p1: { world: { y: lastY(), z: n * SEG }, camera: {}, screen: {} }, p2: { world: { y, z: (n + 1) * SEG }, camera: {}, screen: {} } });
  };
  const road = (enter, hold, leave, curve, hill) => {
    const y0 = lastY(), y1 = y0 + hill * SEG, total = enter + hold + leave;
    for (let n = 0; n < enter; n++) add(easeIn(0, curve, n / enter), easeInOut(y0, y1, n / total));
    for (let n = 0; n < hold; n++) add(curve, easeInOut(y0, y1, (enter + n) / total));
    for (let n = 0; n < leave; n++) add(easeInOut(curve, 0, n / leave), easeInOut(y0, y1, (enter + hold + n) / total));
  };
  let padN = 0;
  const d = track.diff, cMax = 2.2 + d * 0.45, hMax = 18 + d * 7;
  road(30, 30, 10, 0, 0);
  const target = 1250 + d * 60;
  if (track.layout === "blocks") {
    const corner = dir => road(2, 10, 2, dir * BLOCK_CURVE, 0);
    let turn = 0;
    while (segs.length < target) {
      const k = r(), dir = r() < 0.5 ? -1 : 1;
      road(10, 26 + Math.floor(r() * 26), 6, 0, 0);
      if (k < 0.55) corner(dir);
      else if (k < 0.8) { corner(dir); road(4, 14, 4, 0, 0); corner(-dir); }   // a jog around a block
      else { corner(dir); road(4, 8, 4, 0, 0); corner(dir); }                  // a hairpin around a block
      turn++;
    }
  } else while (segs.length < target) {
    const k = r(), len = 15 + Math.floor(r() * 30), dir = r() < 0.5 ? -1 : 1;
    const c = dir * cMax * (0.5 + r() * 0.5);
    const yNow = lastY() / SEG, hDir = yNow > 50 ? -1 : yNow < -30 ? 1 : (r() < 0.5 ? -1 : 1);
    const h = hDir * hMax * (0.4 + r() * 0.6);
    if (k < 0.15) road(len, len, len, 0, 0);
    else if (k < 0.4) road(len, Math.floor(len * 1.5), len, c, 0);
    else if (k < 0.55) road(len, len, len, 0, h);
    else if (k < 0.8) road(len, len, len, c, h);
    else { road(len, len, len, c, 0); road(len, len, len, -c, h * 0.5); }
  }
  road(50, 50, 50, 0, -lastY() / SEG);
  road(15, 15, 15, 0, 0);

  const types = th.sprites;
  for (let i = 6; i < segs.length; i += 3 + Math.floor(r() * 4)) {
    for (const side of [-1, 1]) if (r() < 0.75) { const type = types[Math.floor(r() * types.length)], away = 1.6 + r() * 2.2; segs[i].sprites.push({ type, offset: side * Math.max(away, 1.32 + 0.56 * SPRITES[type].w / ROAD_W) }); }
  }
  for (const s of [-1, 1]) segs[START + 8].sprites = [{ type: "sign", offset: s * 1.75 }];
  for (const s of segs) if (Math.abs(s.curve) > 1.5) s.rail = true;
  // chevron signs on the outside before every sharp curve, pointing the way it turns (they never block the road)
  if (track.layout !== "blocks") for (let i = 13; i < segs.length; i++) {
    if (Math.abs(segs[i].curve) <= 1.5 || Math.abs(segs[i - 1].curve) > 1.5) continue;
    const out = -Math.sign(segs[i].curve), type = segs[i].curve > 0 ? "chevronR" : "chevronL";
    for (const k of [12, 9, 6, 3]) segs[i - k].sprites.push({ type, offset: out * 1.3 });
  }
  if (track.layout === "blocks") {
    // 🚧 the outside of every corner is closed off: dump trucks and ROAD CLOSED barriers where the road would go straight on
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i]; if (Math.abs(s.curve) < BLOCK_CURVE * 0.5) continue;
      s.rail = false; s.barrier = -Math.sign(s.curve);
      s.sprites = s.sprites.filter(q => Math.sign(q.offset) !== s.barrier);
      if (i % 2 === 0) s.sprites.push({ type: (i >> 1) % 3 === 0 ? "dumptruck" : "roadclosed", offset: s.barrier * 1.6 });
      if (Math.abs(segs[i - 1]?.curve || 0) < BLOCK_CURVE * 0.5) for (let j = 1; j <= 4; j++) if (segs[i - j]) segs[i - j].crosswalk = true;
    }
  }
  for (let i = START + 20; i < segs.length; i += 24) if (!segs[i].rail && !segs[i].barrier) segs[i].sprites.push({ type: "lamp", offset: (i / 24) % 2 ? 1.25 : -1.25 });
  segs[START].finish = segs[START + 1].finish = true;

  for (let i = START + 40; i < segs.length - 25; i += 50 + Math.floor(r() * 45)) {
    const drift = r() < 0.4 ? (r() < 0.5 ? -0.13 : 0.13) : 0;
    let off = [-0.6, 0, 0.6][Math.floor(r() * 3)];
    for (let j = 0; j < 6; j++) { segs[i + j * 3].coins.push({ offset: clamp(off, -0.8, 0.8), taken: false }); off += drift; }
  }
  for (let i = START + 90; i < segs.length - 30; i += 150 + Math.floor(r() * 110)) {
    const lane = [-0.55, 0, 0.55][Math.floor(r() * 3)];
    padN = (padN || 0) + 1;
    for (let j = 0; j < 6; j++) { segs[i + j].boost = lane; segs[i + j].padId = padN; }
  }
  const ph = PHYSICS[track.world] || PHYSICS.earth, GAP = 14;
  for (let i = START + 130; i < segs.length - 60; i += (ph.gaps ? 150 : 200) + Math.floor(r() * (ph.gaps ? 90 : 120))) {
    let k = i;
    const span = RAMP_LEN + 2 + (ph.gaps ? GAP + 4 : 0);
    const ok = k => Math.abs(segs[k].curve) < 0.6 && segs.slice(k - 2, k + span).every(q => q.boost === null && !q.coins.length);
    while (k < segs.length - 60 && !ok(k)) k++;
    if (k >= segs.length - 60) break;
    segs[k].rampStart = true;
    for (let j = 0; j < RAMP_LEN; j++) segs[k + j].ramp = true;
    const lane = [-0.5, 0, 0.5][Math.floor(r() * 3)];
    if (ph.gaps) {
      // low gravity: a gap to jump, a tall arc of coins over it, and two boost rings near the top.
      // 🕳️ Big Crater Jump (v1.24): the gap is a deep crater and the ramp throws the car higher (BIG_JUMP), so the
      // coins and rings sit higher too (a coin in the air is caught anywhere above 120, a ring above 300)
      const big = track.bigJump ? 1 : 0, up = big ? BIG_JUMP * BIG_JUMP : 1;
      for (let j = 0; j < GAP; j++) { segs[k + RAMP_LEN + 1 + j].gap = true; if (big) segs[k + RAMP_LEN + 1 + j].crater = j / (GAP - 1); }
      for (let j = 0; j < 9; j++) segs[k + RAMP_LEN + 2 + j * 5].coins.push({ offset: lane, taken: false, h: RAMP_H + 1100 * up * Math.sin(Math.PI * (j + 0.5) / 9) });
      for (const j of [3, 5]) segs[k + RAMP_LEN + 4 + j * 5].coins.push({ offset: -lane || 0.45, taken: false, ring: true, h: RAMP_H + 1000 * up });
    } else for (let j = 0; j < 7; j++) segs[k + RAMP_LEN + 2 + j * 3].coins.push({ offset: lane, taken: false, h: RAMP_H * 0.6 + 380 * Math.sin(Math.PI * (j + 0.5) / 7) });
    i = k;
  }
  // power-up boxes: a row of three across the road, a few times per lap
  for (let i = START + 70; i < segs.length - 40; i += 170 + Math.floor(r() * 90)) {
    let k = i;
    while (k < segs.length - 40 && segs.slice(k - 3, k + 3).some(q => q.ramp || q.gap || q.boost !== null || q.coins.length)) k++;
    if (k >= segs.length - 40) break;
    segs[k].boxes = [-0.6, 0, 0.6].map(o => ({ offset: o, until: 0 }));
    i = k;
  }
  // 🌠 Meteor Shower (v1.24): falling stars drop onto the road ahead of the car and stay there glowing in one lane.
  // Drive through one for a STAR BOOST. They only fall in the picture: in the race a star is a spot on the road.
  if (track.stars) for (let i = START + 50; i < segs.length - 40; i += 80 + Math.floor(r() * 50)) {
    let k = i;
    while (k < segs.length - 40 && segs.slice(k - 4, k + 4).some(q => q.ramp || q.gap || q.boxes || q.boost !== null || q.coins.length || q.star != null)) k++;
    if (k >= segs.length - 40) break;
    segs[k].star = [-0.55, 0, 0.55][Math.floor(r() * 3)];
    i = k;
  }
  // 🚀 Rocket Launch (v1.24): rockets on launch pads beside the road lift off as the car comes near. Only to see.
  if (track.rockets) for (let i = START + 45; i < segs.length - 30; i += 90 + Math.floor(r() * 60)) {
    let k = i;
    while (k < segs.length - 30 && (segs[k].rail || segs[k].barrier || Math.abs(segs[k].curve) > 1.2)) k++;
    if (k >= segs.length - 30) break;
    const side = r() < 0.5 ? -1 : 1;
    for (let j = -3; j <= 3; j++) segs[k + j].sprites = segs[k + j].sprites.filter(q => Math.sign(q.offset) !== side || Math.abs(q.offset) < 1.3);
    segs[k].rocket = side * ROCKET_AT;
    i = k;
  }
  // 🌊 underwater: long stretches where a current pushes you sideways, and bubble vents that float you up past pearls
  if (ph.currents) for (let i = START + 60; i < segs.length - 80; i += 110 + Math.floor(r() * 90)) {
    const dir = r() < 0.5 ? -1 : 1, len = 40 + Math.floor(r() * 20);
    for (let j = 0; j < len; j++) if (!segs[i + j].ramp && !segs[i + j].gap) segs[i + j].current = dir;
    i += len;
  }
  if (ph.vents) for (let i = START + 110; i < segs.length - 80; i += 140 + Math.floor(r() * 80)) {
    let k = i;
    while (k < segs.length - 80 && segs.slice(k - 3, k + 62).some(q => q.ramp || q.boxes || q.boost !== null || q.coins.length || q.vent != null)) k++;
    if (k >= segs.length - 80) break;
    const lane = [-0.55, 0, 0.55][Math.floor(r() * 3)];
    segs[k].vent = segs[k + 1].vent = lane; segs[k].ventTop = true;
    for (let j = 0; j < 5; j++) { const f = (j + 0.5) / 5; segs[k + 6 + j * 12].coins.push({ offset: lane, taken: false, pearl: true, h: 2340 * f * (1 - f) }); }
    i = k + 62;
  }
  // ❄️ ice: soft snowbanks in one lane. Steer around them, or POOF through them (slowly).
  if (ph.snowbanks) for (let i = START + 80; i < segs.length - 60; i += 70 + Math.floor(r() * 60)) {
    let k = i;
    while (k < segs.length - 60 && segs.slice(k - 4, k + 6).some(q => q.ramp || q.gap || q.boxes || q.boost !== null || q.coins.length || q.snow != null)) k++;
    if (k >= segs.length - 60) break;
    segs[k].snow = [-0.55, 0, 0.55][Math.floor(r() * 3)];
    if (track.snowballs) segs[k].ball = r() < 0.5 ? -1 : 1;   // ⛄ v1.26: the side the snowball rolls in from
    i = k;
  }
  // 🐧 Penguin Slide (v1.26): rows of three penguins that slide down the snow toward the road. Only to see.
  if (track.penguins) for (let i = START + 40; i < segs.length - 40; i += 60 + Math.floor(r() * 45)) {
    const side = r() < 0.5 ? -1 : 1;
    for (let j = -2; j <= 10; j++) segs[i + j].sprites = segs[i + j].sprites.filter(q => Math.sign(q.offset) !== side);
    for (const j of [0, 4, 8]) segs[i + j].penguin = side;
  }
  // 🌀 Whirlpool Way (v1.25): whirlpools in one lane, each pulling over WHIRL_LEN segments before and after its middle
  if (track.whirls) for (let i = START + 70; i < segs.length - 60; i += 95 + Math.floor(r() * 55)) {
    let k = i;
    while (k < segs.length - 60 && segs.slice(k - WHIRL_LEN - 2, k + WHIRL_LEN + 2).some(q => q.ramp || q.gap || q.boxes || q.boost !== null || q.coins.length || q.vent != null || q.whirl != null || q.finish)) k++;
    if (k >= segs.length - 60) break;
    const lane = [-0.55, 0, 0.55][Math.floor(r() * 3)];
    for (let j = -WHIRL_LEN; j <= WHIRL_LEN; j++) { segs[k + j].whirl = lane; segs[k + j].whirlC = k; }
    segs[k].whirlTop = true;
    i = k + WHIRL_LEN;
  }
  // 🐢 Turtle Cove (v1.25): sea turtles that swim across high over the road as the car comes near. Only to see.
  if (track.turtles) for (let i = START + 40; i < segs.length - 30; i += 70 + Math.floor(r() * 50)) segs[i].turtle = r() < 0.5 ? -1 : 1;
  // 🚢 Sunken Ship (v1.25): tunnels through the hulls of sunken ships, more and longer than on other tracks
  // v1.70 a road off Earth gets no tunnels from the look it wears: they would move Ice Bridge's bridges, and a Moon jump would go through the roof
  const tun = track.shipTunnels ? "ship" : track.world === "earth" ? th.tunnels : null;
  if (tun) for (let i = START + 120; i < segs.length - 80; i += (tun === "ship" ? 150 + Math.floor(r() * 90) : 260 + Math.floor(r() * 160))) {
    const len = tun === "ship" ? 26 + Math.floor(r() * 16) : 20 + Math.floor(r() * 21);
    let k = i;
    const ok = k => segs.slice(k - 6, k + len + 6).every(q => Math.abs(q.curve) < 0.9 && !q.ramp && !q.gap && q.boost === null && !q.finish && !q.rail);
    while (k < segs.length - 80 && !ok(k)) k++;
    if (k >= segs.length - 80) break;
    if (high) { i = k + len; continue; }   // the same luck after it, so the rest of the road is as ever
    for (let j = 0; j < len; j++) { const q = segs[k + j]; q.tunnel = true; q.sprites = []; if (tun === "ship") q.ship = true; }
    segs[k].tunnelStart = true; segs[k + len - 1].tunnelEnd = true;
    i = k + len;
  }
  // 🌉 Ice Bridge (v1.26): long bridges of ice over deep cracks in the glacier. Ice rails on both sides keep the car
  // on (the rails of a sharp curve), and nothing stands beside a bridge.
  if (track.bridges) for (let i = START + 60; i < segs.length - 80; i += 150 + Math.floor(r() * 80)) {
    const len = 36 + Math.floor(r() * 20);
    let k = i;
    const ok = k => segs.slice(k - 4, k + len + 4).every(q => Math.abs(q.curve) < 1.2 && !q.ramp && !q.gap && !q.finish);
    while (k < segs.length - 80 && !ok(k)) k++;
    if (k >= segs.length - 80) break;
    for (let j = 0; j < len; j++) { const q = segs[k + j]; q.bridge = true; q.rail = true; q.sprites = []; }
    segs[k].bridgeStart = true; segs[k + len - 1].bridgeEnd = true;
    i = k + len;
  }
  if (extra === "ice") clearRoad(segs, track, START); else if (extra) crazyRoad(segs, extra, START, RAMP_LEN);
  const T = { segs, length: segs.length * SEG, theme: th, track };
  trackCache.set(id, T);
  while (trackCache.size > 3) trackCache.delete(trackCache.keys().next().value);   // keep the last 3 tracks (v1.11: all of them took ~38 MB)
  return T;
}

/* a lap's length in its own engine's units (Time Trial medal times use it) */
export const trackLen = t => is3d(t) ? buildToyTrack(t).L : buildTrack(t).length;

function project(pt, camX, camY, camZ, W, H, F, depth = CAM_DEPTH) {
  pt.camera.x = -camX; pt.camera.y = pt.world.y - camY; pt.camera.z = pt.world.z - camZ;
  const sc = pt.screen.scale = depth / pt.camera.z;
  pt.screen.x = Math.round(W / 2 + sc * pt.camera.x * F);
  pt.screen.y = Math.round(H / 2 - sc * pt.camera.y * F);
  pt.screen.w = Math.round(sc * ROAD_W * F);
}
function quad(ctx, x1, y1, x2, y2, x3, y3, x4, y4) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4); ctx.closePath(); ctx.fill(); }

/* One race (or the looping demo drive behind the menus).
 * hooks: sfx(name), onFinish({place, coins, time}), engine(speedRatio, boosting) */
export class Race {
  constructor(canvas, hooks) {
    this.canvas = canvas; this.ctx = canvas.getContext("2d");
    this.tape = new Tape("classic");   // 📺 v1.39 the race's last seconds, for the replay (src/replay.js)
    this.hooks = Object.assign(Object.create(hooks), { sfx: n => { this.tape.sound(this, n); hooks.sfx(n); } });
    this.input = { left: false, right: false }; this.t = 0; this.popups = []; this.shake = 0;
  }

  /* opts: { diff: "easy" | "normal" | "hard", helper: 0-2 steering help from Parent Corner } */
  setup(track, mode, car, stats, opts = {}) {
    const Q = this.crazy = mode === "race" ? twistOf(opts.crazy) : null; this.rivalSize = Q?.rival || 1; this.mySize = Q?.me || 1;   // v1.61 a crazy race (src/crazy.js)
    this.T = buildTrack(Q?.look ? { ...track, theme: Q.look } : track, opts.ice ? "ice" : Q?.road, Q?.gravity < 1);
    this.diff = diffOf(opts.diff);
    this.phys = PHYSICS[track.world] || PHYSICS.earth; if (Q?.gravity) this.phys = { ...this.phys, gravity: Q.gravity };
    if (Q?.fill) stats = { ...stats, nitroFill: stats.nitroFill * Q.fill };
    if (opts.ice) stats = iceStats(stats, track);
    this.assist = Math.max(this.diff.assist, opts.helper || 0);   // softer curves (Easy, or the parent helper)
    this.pull = opts.helper || 0;                                   // steering FOR the kid: only if a grown-up turns it on
    this.stunt = mode === "race" && !!opts.stunt; this.points = 0; this.flips = 0; this.wobbles = 0;   // 🎢 v1.75 a Stunt Show run on the Moon (src/stunt.js): alone, scored on stunts, with no Auto Steer
    this.autoLvl = mode === "race" && !this.stunt && !opts.ice ? (opts.autoSteer || 0) : 0; this.autoTarget = null;
    for (const s of this.T.segs) { for (const c of s.coins) c.taken = false; if (s.boxes) for (const b of s.boxes) b.until = 0; if (s.star != null) s.starLap = -1; }
    this.jumpK = track.bigJump ? BIG_JUMP : 1;   // 🕳️ Big Crater Jump (v1.24)
    this.power = null; this.shieldT = 0; this.magnetT = 0; this.parts = [];
    this.hooks.onPower?.(null);
    this.track = track; this.mode = mode; this.stats = stats; this.home = trackBonus(car, track); this.bonusWord = bonusWord(car, track);   // 🏠 v1.11, ⚡🛞💪 v1.21: the home bonus and the track's kind
    this.state = mode === "demo" ? "demo" : "countdown";
    this.count = 3.6; this.raceTime = 0; this.wonAt = null;   // wonAt: when the first rival crossed the line (v1.58)
    this.startZ = START * SEG + SEG * 0.5;
    this.finishDist = track.laps * this.T.length;
    this.nitro = Math.min(1, 0.35 + (stats.startNitro || 0)); this.nitroT = 0; this.boostT = 0; this.bonkCD = 0; this.bumpCD = 0;
    this.honks = []; this.hornAt = undefined;
    this.coins = 0; this.popups = []; this.order = []; this.runStats = { stunts: 0, turbos: 0, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0 }; this.skyX = 0; this.hillX = 0; this.steerVis = 0;
    const slot = k => ({ dist: -(Math.floor(k / 2) + 1) * 5 * SEG, offset: k % 2 ? 0.45 : -0.45 });
    this.player = { isPlayer: true, def: car, speed: mode === "demo" ? BASE_MAX * 0.7 : 0, finished: false, air: 0, vy: 0, airT: 0, flipA: 0, flipTo: 0, slideV: 0, draftT: 0, landT: 0, landV: 0, ...slot(5) };
    this.drafting = false; this.draftShown = false; this.scrapeCD = 0; this.cornerTip = false;
    this.skids = new Map(); this.camDepth = CAM_DEPTH; this.fastT = 0; this.inTunnel = false; this.lite = this.lite || false; this.quality = this.quality || 3;
    this.kickT = 0; this.riding = false;   // 🌟 special car powers (v1.23)
    this.spinT = 0; this.whirlHit = null;   // 🌀 v1.25
    this.driftT = 0; this.wildT = 0; this.steerIn = 0; this.lastSpeed = 0; this.braking = false; this.camOff = null; this.lastBonkT = -9;   // the camera starts centered on the car
    this.raceSeq = (this.raceSeq || 0) + 1; this.rand = seededRng(strSeed(track.id) * 97 + this.raceSeq);   // rival lanes and puddles: seeded
    this.luck = seededRng(strSeed(track.id) * 131 + this.raceSeq + 7);   // power-up picks, boss Turbo timing, puddle shoves (v1.11)
    const d = this.rivalDiff = opts.knock ? opts.knock.diff : track.diff;
    this.rivals = RIVALS.map((def, i) => ({
      def, ...slot(i), speed: mode === "demo" ? BASE_MAX * 0.6 : 0, lane: slot(i).offset, laneT: 1 + i, knockT: 0, wobT: 0, finished: false, air: 0, vy: 0,
      base: BASE_MAX * rivalBase(d, i) * (mode === "demo" ? 1 : this.diff.rival) * this.phys.top * (this.phys.rival || 1),   // rival: per world (v1.11)
    }));
    // a crazy race is a close one: the fastest rival drives at a share of this car's own top speed (never slower than the track's own), the others in step behind it. Not in the modes with levels, whose level says how fast they are (v1.74, src/mode-crazy.js)
    if (Q && !opts.knock && !opts.chase) { const up = Math.max(1, lapTop(stats) * this.home * this.phys.top * paceFor(Q, track.world) / this.rivals[0].base); for (const c of this.rivals) c.base *= up; }
    // 👑 boss race: just you and the boss (who fires Turbo every few seconds)
    if (opts.boss) this.rivals = [{ def: opts.boss.def, name: opts.boss.name, ...slot(4), speed: 0, lane: slot(4).offset, laneT: 2, knockT: 0, wobT: 0, finished: false, air: 0, vy: 0,
      base: Q ? lapTop(stats) * this.home * this.phys.top * (bossPace(opts.boss.id, Q.id) + tankLift(stats)) : BASE_MAX * opts.boss.speed * this.diff.rival * this.phys.top, boss: true, btT: 5, bt: 0, pick: Q ? stats.accel * 4 / BASE_MAX : 1 }];   // v1.73 a crazy boss is a close race with any car, so he speeds up as it does (at a plain boss's rate he was not at his speed before a fast car's race was half over)
    startChase(this, opts, SEG, BASE_MAX * this.phys.top * (this.phys.rival || 1), { offset: 0, lane: 0 }, car);   // 🚚 v1.49: just you and the Coin Truck (src/chase.js)
    // ⏱️ Time Trial: alone on the road (plus your best run as a see-through ghost); the run is recorded for the next ghost
    this.trial = !!opts.trial; this.ghost = opts.ghost || null; this.rec = { d: [], o: [], a: [] }; this.recT = 0;
    this.ghostDef = { ...car, body: "#cfefff", accent: "#ffffff", rainbow: false, shiny: false, stamps: [], roof: null, rims: null, dirt: 0, pet: "", hat: "" };
    if (this.trial || this.stunt || opts.ice) this.rivals = [];
    // 🎯 the rival of the week (src/rival-week.js): a little faster for every time the player beat them this week, but
    // never past the player's own top speed
    const wk = mode === "race" && !opts.boss && !this.trial && opts.weekRival, wr = wk && this.rivals[wk.i];
    if (wr) { wr.base = weekBase(wr.base, wk.boost, lapTop(stats) * this.home * this.phys.top); wr.week = true; }
    // the start grid faces (src/faces.js): only a picture, never part of the race
    this.rivals.forEach((c, i) => { c.mood = mode === "race" && !opts.boss && !this.trial && opts.moods ? opts.moods[i] || "ready" : null; });
    if (mode === "demo") this.player.dist = 2 * SEG;
    this.prevIdx = this.segAt(this.player.dist).index;
    this.lastPad = null; this.beamT = 0; this.snowHit = null; this.driftT = 0; this.overRamp = false;
    // 🌧️ weather (Earth only, picked by the game): rain brings puddles that splash and nudge you sideways
    this.weather = Q?.look ? null : opts.weather || null;   // v1.69 a dress-up race has the weather of its look, and rain on Space Road would be odd
    this.puddles = new Map(); this.puddleHit = null;
    // 🦌 v1.41 the rare friend of this race (src/rare.js picks it): where it runs along beside the road, once a lap
    this.bringFriend(mode === "race" ? opts.rare : null);
    this.bringChest(mode === "race" ? opts.treasure : null);   // 🔑 v1.57 the running treasure chest (src/treasure.js says when)
    this.knock = opts.knock ? { n: 0, pick: rivalPick(opts.knock.diff) } : null;   // 💥 v1.48 Last Car Out (src/knock.js)
    this.bookOpts = { weather: this.weather, boss: opts.boss || null, rare: opts.rare || null };   // 📖 v1.38: what the finish tells the sticker book
    if (this.weather === "rain") {
      const segs = this.T.segs;
      for (let i = START + 40; i < segs.length - 20; i += 80 + Math.floor(this.rand() * 60)) {
        const s = segs[i]; if (s.ramp || s.boost !== null || s.boxes || s.gap) continue;
        this.puddles.set(i, [-0.55, 0, 0.55][Math.floor(this.rand() * 3)] + (this.rand() - 0.5) * 0.2);
      }
    }
    if (this.weather && mode !== "demo") this.popup(this.weather === "rain" ? "🌧️ RAINY RACE!" : "🌨️ SNOWY RACE!", "#bfe9ff");
    if (Q) this.popup(opts.boss ? bossWords(Q.id).word : opts.chase ? modeWords("chase", Q.id).word : Q.word, "#ffd400");
    startPet(this); startDare(this, mode === "race" && !opts.boss && !this.trial && !this.stunt && !opts.ice ? opts.dare : null);   // 🎩 v1.60 the rival with a hat
    startIce(this, mode === "race" && opts.ice, START);   // 🍦 v1.77 the ice cream run (src/icecream.js)
    this.tape.start(this);
  }

  /* where the ghost was at this moment of its run (samples every 0.1 s), or null once it has finished */
  ghostAt(time) {
    const g = this.ghost; if (!g || !g.d?.length) return null;
    const f = Math.max(0, time / 0.1 - 1), i = Math.floor(f), k = f - i;
    if (i >= g.d.length - 1) return null;
    return { dist: lerp(g.d[i], g.d[i + 1], k), offset: lerp(g.o[i], g.o[i + 1], k), air: lerp(g.a?.[i] || 0, g.a?.[i + 1] || 0, k) };
  }
  bringFriend(id) {
    const f = rareOf(id); this.rareTold = false;
    this.rare = f && { f, ...rareRun(this.T.segs, f, seededRng(strSeed(this.track.id + f.id) + this.raceSeq)(), { depth: CAM_DEPTH, camH: CAM_H, roadW: ROAD_W, seg: SEG }) };
  }
  bringChest(id) {
    const f = treasureOf(id); this.chestTold = 0;
    this.chest = f && { f, taken: false, ...rareRun(this.T.segs, CHEST, seededRng(strSeed(this.track.id + f.id) + this.raceSeq)(), { depth: CAM_DEPTH, camH: CAM_H, roadW: ROAD_W, seg: SEG }) };
  }
  /* 🔑 the chest runs in one lane, once a lap until it is caught: the car has it when it is there and drives where it runs, on the ground or over it.
     Nothing else in the race changes: no coins, no speed */
  chestNow() { return this.chest && !this.chest.taken ? this.runNow(this.chest) : null; }
  tickChest(p) {
    const q = this.chestNow(), C = this.chest; if (!q) return;
    const lap = Math.floor(p.dist / this.T.length) + 1;
    if (q.ahead < TELL && this.chestTold !== lap) { this.chestTold = lap; this.hooks.sfx("friend"); }
    if (q.ahead > 3 || Math.abs(C.side * CHEST.x - p.offset) > CAR_W * 0.5 + CHEST.reach) return;
    this.tape.mark(this, C, "taken", true); this.tape.mark(this, C, "at", this.t); this.bookOpts.treasure = C.f.id;
    for (let k = 0; k < 22; k++) this.parts.push({ x: 0.5 + (Math.random() - 0.5) * 0.24, y: 0.78, vx: (Math.random() - 0.5) * 0.8, vy: -0.45 - Math.random() * 0.45, life: 0.8, c: ["#ffd400", "#ffffff", "#ff3fa4", "#3cf2ff"][k % 4], r: 0.007 + Math.random() * 0.009 });
    this.hooks.sfx("chest");
  }
  /* what was in it, big and over the other words, for FOUND seconds: as a word like "+5" it lay under BOOST! and was gone in one */
  drawFound(ctx, W, H) {
    const C = this.chest, u = C?.taken ? this.t - C.at : FOUND; if (!(u >= 0 && u < FOUND) || this.shot) return;
    const pop = Math.min(1, 0.5 + u * 4), r = Math.min(H * 0.1, W * 0.12) * pop, y = H * 0.275, word = fitWord(C.f.word, H * 0.075, W);
    ctx.save(); ctx.globalAlpha = Math.min(1, (FOUND - u) * 4); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#ffd400"; ctx.lineWidth = r * 0.16; ctx.beginPath(); ctx.arc(W / 2, y, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.font = `${Math.round(r * 1.2)}px sans-serif`; drawEmojiText(ctx, C.f.icon, W / 2, y + r * 0.04);
    ctx.font = `900 ${Math.round(word.px)}px system-ui,sans-serif`; ctx.lineWidth = word.px * 0.2; ctx.strokeStyle = "rgba(0,0,0,0.8)";
    drawEmojiText(ctx, C.f.word, W / 2, y + r * 1.1 + word.px * 0.7, true, "#ffd400"); ctx.restore();
  }
  /* 🦌 the rare friend now: how many road pieces ahead of the car it is and its spot on the lap, or null once passed */
  rareNow() { return this.runNow(this.rare); }
  runNow(R) {
    if (!R) return null;
    const L = this.T.length, z = mod(this.startZ + this.player.dist, L), ahead = rareAhead(z / SEG - R.from);
    return ahead === null || ahead > 260 ? null : { ahead, z: mod(z + ahead * SEG, L), runs: z / SEG > R.from };
  }
  segAt(dist) { const s = this.T.segs; return s[Math.floor(mod(this.startZ + dist, this.T.length) / SEG) % s.length]; }
  popup(text, color = "#fff") {
    if (this.ice) this.tape.drop(this);   // 🍦 v1.77 one word at a time: YUM! lay over BOOST!
    this.popups.push({ text, color, age: 0, x: (Math.random() - 0.5) * 0.2 }); if (this.ice) this.popups.at(-1).box = true;
  }
  /* The Auto Steer brain. Each level band adds a skill (see ROADMAP.md); returns a steer value -1..1. */
  autoSteer(seg) {
    const L = this.autoLvl, p = this.player, segs = this.T.segs, N = segs.length, idx = seg.index;
    let target = clamp(p.offset, -0.65, 0.65);             // 1+: stay on the road
    const look = 8 + Math.floor(L * 0.5);
    // priorities, nearest first within each: boost pads (66+), then ? boxes (46+), then coins (26+)
    const scan = fn => { for (let k = 1; k <= look; k++) { const v = fn(segs[(idx + k) % N]); if (v !== undefined) return v; } };
    let goal = L >= 66 ? scan(s => s.boost !== null ? s.boost : undefined) : undefined;
    const toPad = goal !== undefined;
    if (goal === undefined && L >= 46 && !this.power) goal = scan(s => s.boxes?.find(b => !(b.until > this.t))?.offset);
    if (goal === undefined && L >= 26) goal = scan(s => s.coins.find(c => !c.taken && (!c.h || L >= 46))?.offset);
    if (goal !== undefined) target = goal;
    if (L >= 66 && !(toPad && L >= 100)) for (const c of this.rivals) {                                     // 66+: steer around slower rivals
      const g = c.dist - p.dist;
      if (g > 0 && g < 6 * SEG && c.speed < p.speed && Math.abs(c.offset - target) < CAR_W * 1.1 && this.nitroT <= 0 && this.shieldT <= 0) target = c.offset > 0 ? c.offset - 0.65 : c.offset + 0.65;
    }
    if (L >= 86) {                                                                                          // 86+: smart Turbo and power-ups
      let straight = true; for (let k = 0; k < 25 && straight; k++) straight = Math.abs(segs[(idx + k) % N].curve) < 1.5;
      if (this.nitro >= 1 && straight) this.useNitro();
      if (this.power) this.usePower();
    }
    target = clamp(target, -0.85, 0.85);
    this.autoTarget = target;
    const sp = Math.min(1.4, p.speed / BASE_MAX);
    return clamp((target - p.offset) * (2 + L / 25) + seg.curve * 0.12 * sp * (L / 100), -1, 1);
  }

  /* Power-ups (no weapons): shield, coin shower, mega magnet, super turbo. */
  usePower() {
    if (this.state !== "race" || this.player.finished || !this.power) return false;
    const p = this.power; this.power = null; this.hooks.onPower?.(null); this.runStats.powers++; this.tape.drop(this);   // v1.74 the box's word goes, or "GOT A MAGNET!" lay under "MEGA MAGNET!"
    if (p === "shield") { this.shieldT = 5; this.popup("SHIELD!", "#3cf2ff"); this.hooks.sfx("boost"); }
    else if (p === "coins") { this.coins += 8; this.popup("+8 COINS!", "#ffd400"); for (let i = 0; i < 6; i++) setTimeout(() => this.hooks.sfx("coin"), i * 70); }
    else if (p === "magnet") { this.magnetT = 8; this.popup("MEGA MAGNET!", "#ff3fa4"); this.hooks.sfx("boost"); }
    else if (p === "turbo") { this.nitroT = this.stats.nitroTime * 1.6; this.nitroFull = 0;   // a free boost: the tank stays as it is
      this.popup("SUPER TURBO!", "#ff7a00"); this.hooks.sfx("nitro"); }
    return true;
  }
  sparks(x, y, n, color) { for (let i = 0; i < n; i++) this.parts.push({ x, y, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 1.4, life: 0.5 + Math.random() * 0.3, c: color, r: 0.006 + Math.random() * 0.006 }); }

  /* rubbing a guardrail: held at the rail, a little slower (4% every 0.3 s), sparks fly */
  scrape(side, at, steer, real) {
    const p = this.player;
    p.offset = side * at;
    if (this.scrapeCD > 0) return;
    this.scrapeCD = 0.3;
    if (real) { p.speed *= bumpKeep(0.96, this.stats); this.hooks.sfx("scrape"); this.shake = Math.max(this.shake, 0.06); }
    for (let k = 0; k < 10; k++) this.parts.push({ x: 0.5 + side * (0.1 + Math.random() * 0.05), y: 0.9 + Math.random() * 0.05, vx: -side * (0.2 + Math.random() * 0.5), vy: -0.3 - Math.random() * 0.5, life: 0.35 + Math.random() * 0.2, c: Math.random() < 0.5 ? "#ffb020" : "#fff3a0", r: 0.004 + Math.random() * 0.004 });
  }

  honk() { return honk(this, BASE_MAX); }   // 📯 rivals within about a second of driving honk back
  useNitro() {
    // 🎢 in a Stunt Show the Turbo button in the air starts one more flip, as in Toy Track World. Not on the tractor beam (airT under 0), which scores nothing
    const p = this.player;
    if (this.stunt && this.state === "race" && !p.finished && p.air > 0) { if (p.airT >= 0 && addFlip(p)) this.hooks.sfx("jump"); return true; }   // v1.76 on the beam the tap is taken too: "Turbo is filling up!" beside a full 🚀 was wrong
    if (this.state !== "race" || this.player.finished || this.nitro < 1) return false;
    this.nitro = 0; this.nitroT = this.nitroFull = this.stats.nitroTime; this.hooks.sfx("nitro"); this.runStats.turbos++; this.popup("TURBO!", "#ffd400"); return true;
  }

  update(dt) { this.step(dt); tickIce(this, SEG, dt); tickPet(this, dt); tickDare(this); this.tape.add(this); }
  step(dt) {
    this.t += dt;
    const p = this.player, S = this.stats, h = this.hooks;
    tickHonks(this, dt);
    for (const q of this.popups) q.age += dt;
    this.popups = this.popups.filter(q => q.age < 1);
    this.shake = Math.max(0, this.shake - dt);

    if (this.state === "countdown") {
      const before = Math.ceil(this.count - 0.6);
      this.count -= dt;
      const now = Math.ceil(this.count - 0.6);
      if (now !== before && now > 0) h.sfx("beep");
      if (this.count <= 0.6) { this.state = "race"; h.sfx("go"); if (this.bonusWord && this.mode === "race") this.popup(this.bonusWord, "#ffd400"); }
      h.engine(0.05, false);
      return;
    }
    const racing = this.state === "race";
    if (racing) this.raceTime += dt;

    // 🦌 a rare friend comes near: a little tune once a race (its name shows over it, drawFriend)
    if (this.rare && racing && !this.rareTold) { const q = this.rareNow(); if (q && q.ahead < TELL) { this.rareTold = true; h.sfx("friend"); } }

    if (this.chest && racing) this.tickChest(p);   // 🔑 v1.57

    // player
    const auto = this.state === "demo" || p.finished;
    const seg = this.segAt(p.dist);
    let steer;
    if (auto) steer = clamp((-seg.curve * 0.06 - p.offset) * 2, -1, 1);
    else steer = !this.input.left && !this.input.right && Number.isFinite(this.input.axis) ? this.input.axis : (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    // Auto Steer: only when Carter isn't steering. Its strength grows with its level; at 100 it's perfect.
    this.autoTarget = null;
    if (!auto && steer === 0 && this.autoLvl > 0 && this.state === "race") steer = this.autoSteer(seg) * (0.15 + 0.85 * this.autoLvl / 100);
    this.steerVis += (steer - this.steerVis) * Math.min(1, dt * 10);
    const fast = this.nitroT > 0 || this.boostT > 0;
    const ph = this.phys;
    // ❄️ cars that aren't made for ice (no ❄️ in the garage) spin their wheels a little on the Glacier Rink
    const draft = this.drafting && !auto && !fast;
    // Downtown: like the rivals, the car eases off for a city-block corner (there's no brake pedal)
    const corner = this.track.layout === "blocks" && !auto && (Math.abs(seg.curve) > BLOCK_CURVE * 0.5 || Math.abs(this.segAt(p.dist + 5 * SEG).curve) > BLOCK_CURVE * 0.5);
    // 🌟 special car powers (v1.23): a push on top of any boost. ⚓ Deep Diver: a current carries it forward (floating
    // too, it is under water). 🦘 Moon Hopper and 🧊 Snow Cat: a short kick (kickT) after a Moon landing or a smashed
    // snowbank. Turbo and boosts already run most of a fully upgraded race, so a power that only adds boost time is
    // worth almost nothing (measured in v1.23), and this one stacks with them.
    const ride = !auto && seg.current && S.ride ? S.ride : 0;
    if (ride && !this.riding && racing) this.popup("SURF!", "#9fe8ff");
    this.riding = !!ride; this.kickT -= dt;
    const push = 1 + ride + (this.kickT > 0 && !auto ? KICK : 0);
    const top = (auto ? BASE_MAX * (p.finished ? 0.5 : 0.75) : (S.maxSpeed + (S.curveTop || 0) * curveShare(seg.curve)) * (fast ? 1.25 : 1) * (corner ? 0.86 : 1) * this.home * (draft ? 1.06 : 1) * push) * ph.top;
    if (p.speed < top) p.speed = Math.min(top, p.speed + S.accel * this.home * ph.accel * (ph.water ? S.propel || 1 : 1) * (ph.ice ? S.warm || 1 : 1) * (fast || push > 1 ? 3 : draft ? 1.3 : 1) * dt);
    else p.speed = Math.max(top, p.speed - BASE_MAX * 0.6 * dt);
    const flying = p.air > 0;
    // hills: rolling downhill speeds you up a little, climbing slows you a little (rivals feel it too)
    if (!flying && !auto) { const hill = slopeOf(seg) * HILL * dt; if (hill) p.speed = Math.max(Math.min(p.speed, BASE_MAX * 0.2), p.speed - hill); }
    // off the road: grass slows you (scraping along a rail is the rail's own cost, not grass)
    // rivals ahead don't wait for a car that keeps leaving the road (v1.13): 3 s after the last time on the grass
    this.wildT = !flying && Math.abs(p.offset) > 1 ? 3 : Math.max(0, this.wildT - dt);
    if (!flying && Math.abs(p.offset) > (seg.rail ? RAIL_IN + 0.01 : 1) && p.speed > BASE_MAX * 0.35) p.speed = Math.max(BASE_MAX * 0.35, p.speed - BASE_MAX * 1.2 * dt);
    const sp = Math.min(1.4, p.speed / BASE_MAX), dx = dt * 2.2 * sp;
    // steering still bites when slow (after a bump); the input eases in over 0.1 s so taps aren't twitchy
    this.steerIn += (steer - this.steerIn) * (auto ? 1 : Math.min(1, dt / 0.1));
    const steerDx = dt * 2.2 * Math.max(sp, 0.35 + 0.65 * sp);   // a floor when slow; unchanged at speed (curves need it)
    const lat = this.steerIn * steerDx * (auto ? 1 : S.handling) * (flying ? ph.air * (S.airCtl || 1) : 1);
    const help = this.assist;   // 0 none, 1 a little, 2 lots
    if (ph.ice && !auto && !flying && dt > 0 && (S.studs || 0) < 1) {   // 🧊 Snow Cat (studs 1, v1.19): no slide at all
      // ❄️ on ice the car keeps sliding: steering changes where you're GOING, not where you are.
      // Snow Chains (and the steering helper) make the tires bite sooner.
      const bite = Math.min(1, dt * (3 + 9 * Math.min(1, (S.studs || 0) + 0.15 * help)));
      p.slideV += (lat / dt - p.slideV) * bite; p.offset += p.slideV * dt;
    } else { p.offset += lat; p.slideV = dt > 0 ? lat / dt : 0; }
    // ❄️ drift: steer INTO an ice curve for a moment, then let go (or reach the end of the curve) for a DRIFT BOOST
    if (ph.drift && !auto && racing) {
      const into = !flying && Math.abs(seg.curve) > 1 && steer !== 0 && Math.sign(steer) === Math.sign(seg.curve);
      if (into) {
        this.driftT += dt;
        const ready = this.driftT >= DRIFT.hold;
        for (let k = perStep(0.8, dt); k > 0; k--) this.parts.push({ x: 0.5 - Math.sign(steer) * (0.06 + Math.random() * 0.08), y: 0.96, vx: -Math.sign(steer) * (0.1 + Math.random() * 0.25), vy: -0.2 - Math.random() * 0.25, life: 0.55, c: ready ? (Math.random() < 0.5 ? "#3cf2ff" : "#ff8ad8") : "#ffffff", r: 0.005 + Math.random() * 0.007 });
      } else if (this.driftT > 0) {
        if (this.driftT >= DRIFT.hold) {
          this.boostT = Math.max(this.boostT, (0.45 + 0.45 * Math.min(1, (this.driftT - DRIFT.hold) / 1.5)) * (S.driftPow || 1));
          this.popup("DRIFT BOOST!", "#9fe8ff"); h.sfx("boost"); this.runStats.drifts++;
        }
        this.driftT = 0;
      }
    }
    // the curve pushes the car outward. Downtown's squared-off corners look far sharper than any normal curve but
    // push only a little harder than a sharp one, so steering into them can always hold the line (other tracks unchanged)
    const ac = Math.abs(seg.curve), pushCurve = this.track.layout === "blocks" && ac > 4 ? Math.sign(seg.curve) * (4 + (ac - 4) * 0.25) : seg.curve;   // Downtown only
    if (!flying) p.offset -= dx * sp * pushCurve * 0.15 * (1 - S.grip) * (S.slide || 1) * (1 - 0.25 * help) / ph.grip * (this.weather ? 1.08 : 1);   // ⚡🛞 slide: the car's trait
    // skid marks and tire smoke: turning hard into a sharp curve at speed, sliding on ice, or drifting
    const skid = !flying && !auto && racing && p.speed > BASE_MAX * 0.5 && ((Math.abs(steer) > 0.6 && Math.abs(seg.curve) > 1.2 && Math.sign(steer) === Math.sign(seg.curve)) || Math.abs(p.slideV) > 1.7 || this.driftT > 0.2);
    if (skid) {
      if (!this.skids.has(seg.index)) { this.skids.set(seg.index, { x: p.offset, t: this.t }); if (this.skids.size > (this.lite ? 150 : 400)) this.skids.delete(this.skids.keys().next().value); }
      if (!this.lite) for (let k = perStep(0.5, dt); k > 0; k--) for (const side of [-1, 1]) this.parts.push({ x: 0.5 + side * 0.09, y: 0.97, vx: side * 0.05 + (Math.random() - 0.5) * 0.1, vy: -0.12 - Math.random() * 0.1, life: 0.7, c: "smoke", r: 0.012 + Math.random() * 0.01 });
    }
    // 🛞 v1.59 Tires at work: sparks fly off both back wheels in a turn, more with each level (view only, and no Math.random, so no race changes)
    if (!flying && !auto && racing && !this.lite && S.curveTop > 0 && curveShare(seg.curve) > 0.6 && p.speed > BASE_MAX * 0.5) {
      this.sparkT = (this.sparkT || 0) + dt * (6 + 60 * S.curveTop / BASE_MAX * 2);
      for (; this.sparkT >= 1; this.sparkT--) for (const side of [-1, 1]) { const n = this.sparkN = (this.sparkN || 0) + 1, a = n * 0.618 % 1, b = n * 0.414 % 1;   // each its own way, so they never chain into a line
        this.parts.push({ x: 0.5 + side * 0.115, y: 0.965, vx: side * (0.12 + 0.3 * a), vy: -0.2 - 0.5 * b, life: 0.3, c: n % 3 ? "#ffe95c" : "#ff8a1f", r: 0.011, streak: 0.045 }); }
    }
    // 🚀 Turbo zoom: the camera pulls in and widens a little while boosting (view only)
    this.fastT = fast ? this.fastT + dt : 0;
    this.camDepth += ((fast ? CAM_DEPTH * 0.88 : CAM_DEPTH * (1 - 0.05 * clamp(sp - 0.5, 0, 0.9) / 0.9)) - this.camDepth) * Math.min(1, dt * 3);
    this.camOff = this.camOff == null ? p.offset : this.camOff + (p.offset - this.camOff) * Math.min(1, dt / 0.1);   // the camera trails a little: you see the car slide
    this.braking = p.speed < this.lastSpeed - BASE_MAX * 0.25 * dt; this.lastSpeed = p.speed;
    // gentle pull back toward the road (stronger with steering help)
    if (!auto && steer === 0 && this.pull > 0 && Math.abs(p.offset) > 0.8 - 0.15 * this.pull) p.offset -= Math.sign(p.offset) * dt * (0.3 + 0.4 * this.pull);
    if (!flying && seg.current && !p.finished) p.offset += seg.current * dt * 1.0 * (1 - (S.fins || 0));
    // 🌀 a whirlpool pulls the car toward its middle (Fins research and the Deep Diver feel half of it)
    if (!flying && seg.whirl != null && !p.finished && this.state !== "demo") {
      const d = seg.whirl - p.offset;
      if (Math.abs(d) < WHIRL_REACH) p.offset += Math.sign(d) * Math.min(Math.abs(d), WHIRL_PULL * dt * (1 - 0.5 * (S.fins || 0)));
    }
    this.spinT -= dt;
    p.offset = clamp(p.offset, -2.6, 2.6);
    this.scrapeCD -= dt; p.landT -= dt;
    if (seg.barrier && !flying && p.offset * seg.barrier > BARRIER) {
      const a = Math.abs(p.offset);
      p.offset = seg.barrier * (a - BARRIER < 0.1 ? BARRIER : Math.max(BARRIER, a - dt * 4));
      if (this.bonkCD <= 0 && !auto) {
        this.bonkCD = 0.6; p.speed *= bumpKeep(0.88, S); this.shake = Math.max(this.shake, 0.25); h.sfx("bonk"); this.popup("BONK!", "#ffffff"); dropScoop(this);
        this.sparks(0.5 + seg.barrier * 0.1, 0.88, 10, "#ffb020");
        if (!this.cornerTip) { this.cornerTip = true; setTimeout(() => this.popup("Steer early into the corners!", "#ffd400"), 500); }
      }
    }
    if (seg.rail && !flying) {
      const a = Math.abs(p.offset), side = Math.sign(p.offset) || 1;
      // right at the rail: held there. Wide out on the grass when the rail starts: slid back onto the road quickly.
      if (a > RAIL_IN) this.scrape(side, a - RAIL_IN < 0.08 ? RAIL_IN - 0.02 : Math.max(RAIL_IN - 0.02, a - dt * 4), steer, !auto);
    }
    p.dist += p.speed * dt;
    if (this.trial && racing && !p.finished) {
      this.recT += dt;
      while (this.recT >= 0.1) { this.recT -= 0.1; this.rec.d.push(Math.round(p.dist)); this.rec.o.push(Math.round(p.offset * 100) / 100); this.rec.a.push(Math.round(p.air)); }
    }
    if (flying) {
      // exact for constant gravity, so a jump peaks at the same height whatever the step size (v1.11)
      const g = GRAVITY * ph.gravity; p.air += p.vy * dt - 0.5 * g * dt * dt; p.vy -= g * dt; p.airT += dt;
      turnFlip(p, dt);   // 🎢 v1.75
      if (p.air <= 0) this.land();
    }
    // missed the jump over a gap? A friendly tractor beam floats you across (slowly). No crashes.
    if (p.air <= 0 && this.segAt(p.dist).gap) {
      p.air = 1; p.vy = JUMP_VY * 0.55; p.airT = -9;
      // v1.59: only a car that came too slow or beside the ramp is slowed. One still in the air from the jump before never got to use the ramp: it was too fast, and it
      // lost a second for it (a faster Engine made some cars slower on Meteor Shower)
      if (!this.overRamp) p.speed = Math.min(p.speed, BASE_MAX * 0.5); else p.vy *= Math.min(1, BASE_MAX * 0.5 / p.speed);   // a lower lift for a faster car, so it comes down as near and meets the next ramp
      this.overRamp = false;
      if (this.state === "race" || this.state === "done") { this.popup("TRACTOR BEAM!", "#9fe8ff"); h.sfx("boost"); }
      this.beamT = 1.6;
    }
    this.beamT = (this.beamT || 0) - dt;
    const moved = p.speed * dt / SEG;
    this.skyX = mod(this.skyX + 0.0012 * seg.curve * moved, 1);
    this.hillX = mod(this.hillX + 0.0025 * seg.curve * moved, 1);

    // everything the car drove over this frame
    const segs = this.T.segs, N = segs.length, cur = this.segAt(p.dist).index;
    let i = this.prevIdx, guard = 0;
    const ahead = mod(cur - i, N);
    if (ahead > N / 2) i = cur;   // moved backwards (a bump): nothing new was driven over
    while (i !== cur && guard++ < 30) { i = (i + 1) % N; this.touch(segs[i]); }
    this.touch(segs[cur]);
    this.prevIdx = cur;

    if (racing && !p.finished) this.nitro = Math.min(1, this.nitro + S.nitroFill * dt);
    this.nitroT -= dt; this.boostT -= dt; this.bonkCD -= dt; this.bumpCD -= dt; this.shieldT -= dt; this.magnetT -= dt;
    // little effects in screen units (0..1): dust off the road
    if (Math.abs(p.offset) > 1 && p.air <= 0 && p.speed > BASE_MAX * 0.2) for (let k = perStep(0.8, dt); k > 0; k--) this.parts.push({ x: 0.5 + (Math.random() - 0.5) * 0.22, y: 0.97, vx: (Math.random() - 0.5) * 0.3, vy: -0.25 - Math.random() * 0.2, life: 0.6, c: "dust", r: 0.02 + Math.random() * 0.02 });
    if (this.autoTarget !== null && this.autoLvl >= 100) for (let i = perStep(2, dt); i > 0; i--) this.parts.push({ x: 0.5 + (Math.random() - 0.5) * 0.12, y: 0.95, vx: (Math.random() - 0.5) * 0.2, vy: 0.1 + Math.random() * 0.2, life: 0.5, c: Math.random() < 0.5 ? "#ffd400" : "#fff6a8", r: 0.006 + Math.random() * 0.006 });
    if (ph.water && p.speed > BASE_MAX * 0.2) for (let k = perStep(0.45, dt); k > 0; k--) this.parts.push({ x: 0.5 + (Math.random() - 0.5) * 0.14, y: 0.93, vx: (Math.random() - 0.5) * 0.08, vy: -0.15 - Math.random() * 0.2, life: 0.9, c: "bubble", r: 0.005 + Math.random() * 0.009 });
    for (const q of this.parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.c === "bubble" || q.c === "smoke" ? (q.c === "smoke" ? -0.1 : -0.4) : 0.8) * dt; }
    this.parts = this.parts.filter(q => q.life > 0);
    if (this.lite && this.parts.length > 40) this.parts.splice(0, this.parts.length - 40);   // ✨ Simple effects: fewer bits flying

    // rivals
    const d = this.rivalDiff;
    let behindOne = false;
    for (const c of this.rivals) {
      const g0 = c.dist - p.dist;
      if (this.state === "race" && !p.finished && g0 > SEG && g0 < 8 * SEG && Math.abs(c.offset - p.offset) < CAR_W && p.air <= 0 && c.air <= 0) behindOne = true;
    }
    p.draftT = behindOne ? p.draftT + dt : 0;
    const wasDrafting = this.drafting;
    this.drafting = p.draftT >= 0.4;
    if (this.drafting && !wasDrafting) { h.sfx("draft"); if (!this.draftShown && this.raceTime > 1.2) { this.draftShown = true; this.popup("💨 DRAFT!", "#dff6ff"); } }
    for (const c of this.rivals) {
      let target = c.base;
      if (this.state !== "demo" && this.rivals.some(o => o !== c && o.dist - c.dist > SEG && o.dist - c.dist < 8 * SEG && Math.abs(o.offset - c.offset) < CAR_W && !o.air && !c.air)) target *= 1.03;
      if (c.boss) { c.btT -= dt; c.bt -= dt; if (c.btT <= 0) { c.bt = 2; c.btT = 8 + this.luck() * 3; } if (c.bt > 0) target *= 1.2; }
      else if (this.state === "demo") target = c.base * 0.95;
      else if (c.truck) target = truckSpeed(this, c, dt);
      else {
        const gap = (c.dist - p.dist) / SEG;
        target *= gap > 0 && this.wildT > 0 ? 1 : rubberBand(gap, this.diff.id, this.knock ? d : null);
      }
      c.knockT -= dt; c.wobT -= dt;
      if (this.track.layout === "blocks" && this.state !== "demo") { const cs = this.segAt(c.dist + 6 * SEG); if (Math.abs(cs.curve) > BLOCK_CURVE * 0.5 || Math.abs(this.segAt(c.dist).curve) > BLOCK_CURVE * 0.5) target *= 0.92; }
      if (c.knockT > 0) target *= 0.75;
      if (this.knock) target *= rivalPace(this);   // 💥 v1.48
      c.speed += clamp(target - c.speed, -BASE_MAX * dt / 2 * (c.truck ? TRUCK_SLOW : 1), BASE_MAX * dt / 4 * (this.knock ? this.knock.pick : c.truck ? TRUCK_PICK : c.pick || 1));
      if (c.air <= 0 && this.state !== "demo") { const hill = slopeOf(this.segAt(c.dist)) * HILL * dt; if (hill) c.speed = Math.max(Math.min(c.speed, BASE_MAX * 0.2), c.speed - hill); }
      c.laneT -= dt;
      if (c.laneT <= 0) { c.lane = [-0.6, 0, 0.6][Math.floor(this.rand() * 3)]; c.laneT = 2 + this.rand() * 4; }
      for (const o of [p, ...this.rivals]) {
        if (o === c) continue;
        const g = o.dist - c.dist;
        if (g > 0 && g < 8 * SEG && c.speed > o.speed && Math.abs(o.offset - c.lane) < CAR_W * 1.2) c.lane = clamp(o.offset > 0 ? o.offset - 0.62 : o.offset + 0.62, -0.8, 0.8);
      }
      if (c.truck) c.lane = truckLane(this, c, c.lane, clamp(p.offset, -0.8, 0.8));
      c.offset += clamp(c.lane - c.offset, -1, 1) * dt * 1.6;
      for (const o of this.rivals) {
        if (o === c || Math.abs(o.dist - c.dist) > SEG * 0.9 || Math.abs((o.air || 0) - (c.air || 0)) > 250) continue;
        const dx = c.offset - o.offset, need = CAR_W * 0.95 * Math.min(1.4, this.rivalSize) - Math.abs(dx);
        if (need > 0) {
          const dir = dx > 0 || (dx === 0 && c.dist > o.dist) ? 1 : -1, k = Math.min(need, dt * 2.5) / 2;
          c.offset = clamp(c.offset + dir * k, -0.9, 0.9); o.offset = clamp(o.offset - dir * k, -0.9, 0.9);
          if (Math.abs(c.lane - o.lane) < CAR_W) c.lane = clamp(c.lane + dir * 0.6, -0.8, 0.8);
        }
      }
      c.dist += c.speed * dt;
      if (c.air > 0) { const g = GRAVITY * this.phys.gravity; c.air += c.vy * dt - 0.5 * g * dt * dt; c.vy -= g * dt; if (c.air <= 0) c.air = c.vy = 0; }
      else if (this.segAt(c.dist).ramp && c.speed > BASE_MAX * 0.3) { c.air = 1; c.vy = JUMP_VY * jumpFor(c.speed) * this.jumpK; }
      else if (this.segAt(c.dist).gap) { c.air = 1; c.vy = JUMP_VY * 0.55; c.speed *= 0.7; }
      else if (this.segAt(c.dist).vent != null && Math.abs(c.offset - this.segAt(c.dist).vent) < 0.4) { c.air = 1; c.vy = JUMP_VY * 0.85; }
      // ❄️ v1.63 on a Snowball road a ball costs a rival little: a player with Turbo loses nothing to them, so it was a sure win at any speed of the rivals (scripts/probes/balls.mjs)
      else { const rs = this.segAt(c.dist); if (rs.snow != null && c.snowAt !== rs.index && Math.abs(c.offset - rs.snow) < 0.4) { c.snowAt = rs.index; c.speed *= this.crazy?.road === "balls" ? 0.97 : 0.88; }
        if (rs.whirl != null && Math.abs(rs.index - rs.whirlC) <= 2 && c.whirlAt !== rs.whirlC && Math.abs(c.offset - rs.whirl) < 0.3) { c.whirlAt = rs.whirlC; c.speed *= 0.9; } }
      if (this.state !== "demo" && !c.finished && c.dist >= this.finishDist) { c.finished = true; this.order.push(c); this.wonAt ??= this.raceTime; }

      // bumping into each other
      const g = c.dist - p.dist;
      // 🚚 the truck is never a wall, and a near miss counts: on the Moon the car flies half the way
      if (c.truck) { if (Math.abs(g) < SEG * 1.1 && Math.abs(p.air - c.air) < 900 && Math.abs(p.offset - c.offset) < CAR_W * 1.2 * (this.mySize + this.rivalSize) / 2 && bumpTruck(this, c)) this.sparks(0.5, 0.78, 22, "#ffd400"); continue; }
      if (this.state !== "demo" && Math.abs(p.air - c.air) < 250 && Math.abs(g) < SEG * 0.9 && overlap(p.offset, CAR_W * this.mySize, c.offset, CAR_W * 0.9 * this.rivalSize)) {
        if (fast || this.shieldT > 0) {
          if (c.knockT <= 0) {
            this.sparks(0.5, 0.78, 14, "#ffd400");
            c.offset += (c.offset >= p.offset ? 1 : -1) * 0.7; c.lane = clamp(c.offset, -0.8, 0.8); c.knockT = 1;
            this.popup("BAM!", "#ff6b3d"); h.sfx("bam"); this.shake = 0.2; this.runStats.bams++;
          }
        } else if (Math.abs(g) < SEG * 0.45) {
          // side by side: the rival gets nudged aside and wobbles. Only steering INTO it costs a little speed (1%).
          const dir = p.offset >= c.offset ? 1 : -1, into = steer !== 0 && Math.sign(steer) === -dir;
          p.offset += dir * 0.06 * dt * 60; c.offset -= dir * 0.21 * dt * 60; c.lane = clamp(c.offset - dir * 0.2, -0.8, 0.8); c.wobT = 0.5;
          if (this.bumpCD <= 0) { h.sfx("bump"); this.bumpCD = 0.4; if (into) { p.speed *= bumpKeep(0.99, this.stats); c.speed *= 0.99; } this.sparks(0.5 - dir * 0.08, 0.86, 8, "#fff6a8"); }
        } else if (g > 0 && p.speed > c.speed) {
          // catching a slower car from behind: ease off (no wall), stay behind it, and slide a little to get around
          p.speed = Math.max(c.speed * bumpKeep(0.97, this.stats), p.speed - BASE_MAX * 3 * dt); p.dist = c.dist - SEG * 0.9;
          p.offset += (p.offset >= c.offset ? 1 : -1) * dt * 0.8;
          if (this.bumpCD <= 0) { h.sfx("bump"); this.bumpCD = 0.4; this.sparks(0.5, 0.78, 8, "#fff6a8"); }
        } else if (g <= 0 && c.speed > p.speed) { c.speed = Math.min(c.speed, p.speed * 0.97); c.dist = p.dist - SEG * 0.9; }
      }
    }

    if (racing && (tickKnock(this) || tickChase(this) || !this.chase && p.dist >= this.finishDist && !(this.stunt && p.air > 0))) {   // 🎢 v1.75 a stunt run ends when its last jump has landed, so that one is scored like the others
      p.finished = true; this.state = "done"; this.order.push(p);
      // everyone's place: finishers in order, then the rest by how far they got. 0 = player, 1-5 = rivals
      const rest = this.rivals.filter(c => !c.finished).sort((a, b) => b.dist - a.dist);
      const standings = [...this.order, ...rest].map(r => r === p ? 0 : this.rivals.indexOf(r) + 1);
      h.onFinish({ place: this.order.length, behind: this.wonAt == null ? 0 : this.raceTime - this.wonAt, coins: this.coins, time: this.raceTime, stats: this.runStats, standings, bumps: this.chase?.bumps, rec: this.trial ? this.rec : null, points: this.stunt ? this.points : undefined, served: this.ice?.served, dropped: this.ice?.dropped, flips: this.flips, wobbles: this.wobbles, seen: raceStickers(this.track, this.bookOpts) });
    }
    this.inTunnel = !!this.segAt(p.dist).tunnel;
    h.engine(p.speed / BASE_MAX, fast, this.inTunnel);
  }

  touch(s) {
    const p = this.player, S = this.stats;
    if (this.state === "demo" || p.finished) return;
    const pud = this.puddles.get(s.index);
    if (pud !== undefined && p.air <= 0 && this.puddleHit !== s.index && Math.abs(p.offset - pud) < 0.36) {
      // SPLASH: a little slide sideways and a spray of water (a small slowdown, never a crash)
      this.puddleHit = s.index; p.offset += (this.luck() < 0.5 ? -1 : 1) * 0.14; p.speed *= bumpKeep(0.97, S);
      for (let k = 0; k < 14; k++) this.parts.push({ x: 0.5 + (Math.random() - 0.5) * 0.25, y: 0.95, vx: (Math.random() - 0.5) * 0.7, vy: -0.4 - Math.random() * 0.3, life: 0.6, c: "#cdeeff", r: 0.006 + Math.random() * 0.008 });
      this.hooks.sfx("bump"); this.popup("SPLASH!", "#9fe8ff");
    }
    if (s.ramp) this.overRamp = p.air > 0;   // it flew over this ramp
    if (s.ramp && p.air <= 0 && p.speed > BASE_MAX * 0.3) {
      p.air = 1; p.vy = JUMP_VY * (this.stats.jump || 1) * jumpFor(p.speed) * this.jumpK; p.airT = 0; this.hooks.sfx("jump");
      if (this.jumpK > 1) this.popup("BIG JUMP!", "#ffd400");
    }
    // 🌠 a fallen star: a boost like a pad, once a lap (its picture goes until the next lap)
    if (s.star != null && p.air < 150 && Math.abs(p.offset - s.star) < 0.36) {
      const lap = Math.floor(p.dist / this.T.length);
      if (s.starLap !== lap) {
        this.tape.mark(this, s, "starLap", lap); this.boostT = Math.max(this.boostT, STAR_BOOST); this.runStats.stars = (this.runStats.stars || 0) + 1;
        this.hooks.sfx("boost"); this.popup("STAR BOOST!", "#ffe14d"); this.sparks(0.5, 0.86, 16, "#ffe14d");
      }
    }
    // 🌀 the middle of a whirlpool: the car spins round once and slows, once a lap (a shield or Turbo keeps its speed)
    if (s.whirl != null && Math.abs(s.index - s.whirlC) <= 2 && p.air < 150 && Math.abs(p.offset - s.whirl) < 0.18 + CAR_W * 0.3) {
      const key = s.whirlC + ":" + Math.floor(p.dist / this.T.length);
      if (this.whirlHit !== key) {
        this.whirlHit = key; this.spinT = SPIN_T; this.runStats.whirls = (this.runStats.whirls || 0) + 1;
        if (this.shieldT <= 0 && this.nitroT <= 0) p.speed *= bumpKeep(WHIRL_KEEP, S);
        this.hooks.sfx("bump"); this.popup("SPIN!", "#bff6ff");
        for (let k = 0; k < 14; k++) this.parts.push({ x: 0.5 + (Math.random() - 0.5) * 0.25, y: 0.93, vx: (Math.random() - 0.5) * 0.5, vy: -0.2 - Math.random() * 0.3, life: 0.9, c: "bubble", r: 0.006 + Math.random() * 0.01 });
      }
    }
    if (s.vent != null && p.air <= 0 && Math.abs(p.offset - s.vent) < 0.4) {
      p.air = 1; p.vy = JUMP_VY * 0.85; p.airT = 0; this.hooks.sfx("jump"); this.popup("BUBBLES!", "#bff6ff");
    }
    if (s.snow != null && p.air < 150 && this.snowHit !== s.index + ":" + Math.floor(p.dist / this.T.length) && Math.abs(p.offset - s.snow) < 0.22 + CAR_W * 0.5) {
      this.snowHit = s.index + ":" + Math.floor(p.dist / this.T.length);
      if (this.shieldT <= 0 && this.nitroT <= 0) p.speed *= bumpKeep(Math.min(0.9, 0.62 + (S.plow || 0)), S);
      // 🧊 Snow Cat (v1.23): it smashes through a snowbank and zooms off with a kick. The bank still slows it first:
      // skipping the slowdown too was worth 5.6% of a race with no Snowplow research, far over the 3% the Best rule counts
      if (S.smash) { this.kickT = Math.max(this.kickT, S.smash); this.hooks.sfx("boost"); }
      for (let k = 0; k < 18; k++) this.parts.push({ x: 0.5 + (Math.random() - 0.5) * 0.3, y: 0.9, vx: (Math.random() - 0.5) * 0.6, vy: -0.4 - Math.random() * 0.4, life: 0.7, c: "#ffffff", r: 0.008 + Math.random() * 0.012 });
      rockTower(this); this.shake = Math.max(this.shake, 0.15); this.hooks.sfx("bonk"); this.popup(S.smash ? "SMASH!" : "POOF!", "#ffffff");
    }
    for (const c of s.coins) {
      if (c.pearl) {
        if (!c.taken && p.air > 120 && Math.abs(c.offset - p.offset) < CAR_W * 0.5 + 0.15 + S.magnet + (S.pearlReach || 0) + (this.magnetT > 0 ? 1.4 : 0)) {
          this.tape.mark(this, c, "taken", true); this.coins += 5; this.runStats.pearls = (this.runStats.pearls || 0) + 1; this.hooks.sfx("coin"); this.popup("PEARL! +5", "#ffc8f0");
        }
        continue;
      }
      if (c.ring) {
        if (!c.taken && p.air > 300 && Math.abs(c.offset - p.offset) < 0.5 + (S.ringReach || 0)) {
          this.tape.mark(this, c, "taken", true); this.boostT = Math.max(this.boostT, 1.4); this.runStats.rings = (this.runStats.rings || 0) + 1;
          // 🎢 v1.75 two rings follow each other over a gap, so the second one's word takes the first one's place (they lay over each other)
          if (this.stunt) { this.points += STUNT.ring; this.tape.drop(this); }
          this.popup(this.stunt ? "RING! +" + STUNT.ring : "RING BOOST!", "#3cf2ff"); if (this.stunt) this.popups.at(-1).box = true; this.hooks.sfx("boost");
        }
        continue;
      }
      const reach = c.h ? p.air > 120 : p.air < 200;
      if (!c.taken && reach && Math.abs(c.offset - p.offset) < CAR_W * 0.5 + 0.1 + S.magnet + (this.magnetT > 0 ? 1.4 : 0)) {
        this.tape.mark(this, c, "taken", true); this.coins++; this.nitro = Math.min(1, this.nitro + 0.012); this.hooks.sfx("coin");
        if (this.coins % 5 === 0 && !this.stunt && !this.ice) this.popup("+" + this.coins, "#ffd400");
      }
    }
    if (s.boxes && p.air < 200) for (const b of s.boxes) {
      if (b.until > this.t || Math.abs(b.offset - p.offset) > CAR_W * 0.5 + 0.12) continue;
      this.tape.mark(this, b, "until", this.t + 6);
      if (!this.power) {
        const r = this.luck();
        this.power = r < 0.3 ? "shield" : r < 0.55 ? "coins" : r < 0.8 ? "magnet" : "turbo";
        this.hooks.onPower?.(this.power); this.hooks.sfx("chest"); this.popup(POWER_WORD[this.power], "#ffffff"); this.popups.at(-1).box = true;
      }
    }
    if (s.boost !== null && p.air < 150 && Math.abs(p.offset - s.boost) < 0.36) {
      if (this.boostT <= 0.3) { this.hooks.sfx("boost"); this.popup("BOOST!", "#3cf2ff"); }
      const key = s.padId + ":" + Math.floor(p.dist / this.T.length);
      if (key !== this.lastPad) { this.lastPad = key; this.runStats.pads++; }
      this.boostT = 1.2;
    }
    if (p.air <= 0 && Math.abs(p.offset) > 1 && this.bonkCD <= 0 && this.shieldT <= 0) {
      for (const spr of s.sprites) {
        const info = SPRITES[spr.type];
        if (info.collide && overlap(p.offset, CAR_W, spr.offset, info.w / ROAD_W * 0.6)) {
          // a slip while steering back to the road is a bump, not a wall; nobody steering (or bumping again within
          // 2 s, driving through the trees) is the old hard stop
          const again = this.t - (this.lastBonkT ?? -9) < 2; this.lastBonkT = this.t;
          const trying = Math.abs(this.steerIn) > 0.2 && Math.sign(this.steerIn) === -Math.sign(p.offset), soft = trying && !again;
          const floor = (soft ? 0.35 : 0.15) + 0.1 * this.assist + (this.stats.bumper || 0);
          const hit = Math.min(p.speed, soft ? Math.max(BASE_MAX * floor, p.speed * 0.6) : BASE_MAX * floor);
          p.speed -= (p.speed - hit) * (soft ? this.stats.tough ?? 1 : 1);   // 💪 a Tough car loses half as much (riding the trees hands-off stays a hard stop)
          p.offset += spr.offset > p.offset ? -0.25 : 0.25;
          this.shake = 0.35; this.bonkCD = 0.6; this.hooks.sfx("bonk"); this.popup("BONK!", "#ffffff"); dropScoop(this);
          break;
        }
      }
    }
  }

  land() {
    const p = this.player;
    p.landV = Math.max(0, -p.vy); p.landT = 0.35;
    if (!this.segAt(p.dist).gap) this.overRamp = false;
    p.air = 0; p.vy = 0;
    const { flipA, flipTo } = p; p.flipA = p.flipTo = 0;
    if (p.landV > JUMP_VY * 0.8) for (let k = 0; k < 12; k++) this.parts.push({ x: 0.5 + (Math.random() - 0.5) * 0.3, y: 0.97, vx: (Math.random() - 0.5) * 0.8, vy: -0.2 - Math.random() * 0.25, life: 0.6, c: "dust", r: 0.02 + Math.random() * 0.02 });
    if (this.state === "demo" || p.finished) return;
    this.hooks.sfx("land"); this.shake = Math.max(this.shake, 0.15);
    let wobble = false;
    if (this.stunt) {   // 🎢 v1.75 points for the air time and each whole flip, none for a jump that fell short of its gap (one word, not two)
      const L = landing(p.airT, flipA, flipTo), short = this.segAt(p.dist).gap && !this.overRamp; wobble = L.wobble;
      this.wobbles += wobble;
      if (!short) { this.points += L.points; this.flips += L.flips; const w = landWord(L); if (w) this.popup(...w); }
      if (wobble) { p.speed *= STUNT.wobble; this.shake = 0.3; }
    }
    if (p.airT > 0.35 && !p.finished) {
      // 🦘 Moon Hopper (v1.23): on the Moon its springs bounce it ahead when it lands, a longer boost
      const spring = this.phys.gaps ? this.stats.spring || 0 : 0;
      this.coins += 3; this.runStats.stunts++; if (!wobble) { this.boostT = Math.max(this.boostT, 0.9); if (spring) this.kickT = spring; this.nitro = Math.min(1, this.nitro + 0.1); }
      if (this.stunt) { if (spring && !wobble) this.hooks.sfx("boost"); }
      else if (spring) { this.popup("BOING!", "#7dff6a"); this.hooks.sfx("boost"); }
      else this.popup(["STUNT!", "AIR TIME!", "WHOOSH!", "AWESOME!"][Math.floor(Math.random() * 4)], "#5be36a");
    }
  }

  hud() {
    const p = this.player, all = [p, ...this.rivals];
    const pos = p.finished ? this.order.indexOf(p) + 1 : 1 + this.rivals.filter(c => c.dist > p.dist).length;
    return {
      state: this.state, count: Math.ceil(this.count - 0.6), pos, total: all.length, trial: this.trial, time: this.raceTime, stunt: this.stunt, points: this.points, flips: this.flips, fly: p.air > 0 && p.airT >= 0,
      lap: clamp(Math.floor(Math.max(0, p.dist) / this.T.length) + 1, 1, this.track.laps), laps: this.track.laps,
      coins: this.coins, nitro: this.nitro, nitroOn: this.nitroT > 0, tankBurn: this.nitroT > 0 && this.nitroFull ? Math.min(1, this.nitroT / this.nitroFull) : null, speed: Math.round(p.speed / 50), mph: Math.max(0, Math.round(p.speed / BASE_MAX * MPH)),
      ice: this.ice ? this.ice.served : null,   // 🍦 v1.77
      chase: this.chase ? this.chase.bumps : null,   // 🚚 v1.49
      knock: !!this.knock, last: !!this.knock && this.state === "race" && isLast(this),   // 💥 v1.48
      progress: all.map(r => ({ f: clamp(r.dist / this.finishDist, 0, 1), color: r.def.body, me: r === p, wk: !!r.week, out: isOut(r) })),
    };
  }

  photo(shot) { this.shot = shot; }   // 📷 v1.36 a shot moves the camera (src/photo.js); null puts the race camera back

  render() {
    const ctx = this.ctx, W = this.canvas.width, H = this.canvas.height, F = H / 2;
    const { segs, length: L, theme: th } = this.T, N = segs.length, p = this.player, t = this.t;
    // 📷 v1.36 Photo mode (src/photo.js): a shot moves the camera sideways, up and back; with none it is the race camera
    const ph = this.shot ? cam2d(this.shot, W / H) : null;
    const depth = this.camDepth || CAM_DEPTH, playerZ = CAM_H * depth * (ph ? ph.back : 1), q = this.quality || 3;
    const DRAW_DIST = (QUALITY[q] || QUALITY[3]).dist, FAR = DRAW_DIST * 0.6;
    const carZ = mod(this.startZ + p.dist, L), camZ = mod(carZ - playerZ, L);
    const base = segs[Math.floor(camZ / SEG) % N], basePct = (camZ % SEG) / SEG;
    const pseg = segs[Math.floor(carZ / SEG) % N], ppct = (carZ % SEG) / SEG;
    const playerY = lerp(pseg.p1.world.y, pseg.p2.world.y, ppct);

    ctx.save();
    if (this.shake > 0 && !ph) ctx.translate((Math.random() - 0.5) * H * 0.03 * this.shake * 3, (Math.random() - 0.5) * H * 0.03 * this.shake * 3);
    // the far scenery sinks a little as you climb and rises as you drop, so hills feel like hills
    const yMid = this.T.yMid ?? (this.T.yMid = (Math.min(...segs.map(s => s.p1.world.y)) + Math.max(...segs.map(s => s.p1.world.y))) / 2);
    const bgLift = clamp((playerY - yMid) * H * 0.000008, -H * 0.08, H * 0.08);

    // project the road first (v1.10): every road piece paints grass across the whole width, so below the far end
    // of the road nothing of the sky or the hills would ever be seen. The background is only painted above it.
    let maxy = H, x = 0, dx = -(base.curve * basePct), low = 0;
    const camOff = this.camOff ?? p.offset, camX = ph ? (camOff + ph.side) * ROAD_W : camOff * ROAD_W, camY = playerY + (ph ? CAM_H * ph.height : CAM_H) + p.air * 0.55;
    const carShift = (p.offset - camOff) * H;   // how far the car sits from the screen center (road half-width at the car is H px)
    const shown = this.shown || (this.shown = []); shown.length = 0;
    const drawn = this.drawn || (this.drawn = { sprites: 0, pics: 0, skipped: 0 }); drawn.friend = drawn.chest = null; drawn.sprites = drawn.pics = drawn.skipped = 0;   // for scripts/perf.mjs
    for (let n = 0; n < DRAW_DIST; n++) {
      const s = segs[(base.index + n) % N], cz = camZ - (s.index < base.index ? L : 0);
      s.clip = maxy;
      project(s.p1, camX - x, camY, cz, W, H, F, depth);
      project(s.p2, camX - x - dx, camY, cz, W, H, F, depth);
      x += dx; dx += s.curve;
      if (s.p1.camera.z <= depth || s.p2.screen.y >= s.p1.screen.y || s.p2.screen.y >= maxy) continue;
      if (!shown.length) low = s.p1.screen.y;
      shown.push(n); maxy = s.p2.screen.y;   // the far edge: nothing behind a hill crest draws over the road in front
    }
    const bgBottom = shown.length && low >= H - 1 ? Math.min(H, Math.ceil(maxy) + 2) : H;
    this.bgBottom = bgBottom;
    if (bgBottom < H) { ctx.save(); ctx.beginPath(); ctx.rect(-W, -H, W * 3, bgBottom + H); ctx.clip(); }
    drawBackground(ctx, W, H, th, this.skyX, this.hillX, bgLift, t, this.lite);
    if (bgBottom < H) ctx.restore();
    this.drawRoad(ctx, shown, segs, base.index, th, W, DRAW_DIST, FAR);

    // rivals by segment (on ice only the two nearest get a reflection)
    this.nearTwo = this.T.theme.ice && q >= 3 ? [...this.rivals].sort((a, b) => Math.abs(a.dist - p.dist) - Math.abs(b.dist - p.dist)).slice(0, 2) : [];
    const bySeg = this.bySeg || (this.bySeg = new Map()), behind = []; bySeg.clear();
    for (const c of this.rivals) {
      if (isOut(c)) continue;   // 💥 v1.48
      const z = mod(this.startZ + c.dist, L), idx = Math.floor(z / SEG) % N;
      const item = { c, pct: (z % SEG) / SEG, s: segs[idx] };
      if (c.dist < p.dist && c.dist > p.dist - playerZ * 0.95) behind.push(item);
      else { if (!bySeg.has(idx)) bySeg.set(idx, []); bySeg.get(idx).push(item); }
    }

    const rq = this.rareNow(); this.friendTag = null;   // 🦌 v1.41
    const cq = this.chestNow();   // 🔑 v1.57
    if (cq) { const idx = Math.floor(cq.z / SEG) % N; if (!segs[idx].tunnel) { if (!bySeg.has(idx)) bySeg.set(idx, []); bySeg.get(idx).unshift({ chest: cq, pct: (cq.z % SEG) / SEG, s: segs[idx] }); } }
    if (rq) { const idx = Math.floor(rq.z / SEG) % N; if (!segs[idx].tunnel) { if (!bySeg.has(idx)) bySeg.set(idx, []); bySeg.get(idx).unshift({ rare: rq, pct: (rq.z % SEG) / SEG, s: segs[idx] }); } }

    if (this.ice) {   // 🍦 v1.77
      const put = (at, item) => { const g = at - p.dist / SEG; if (g < -4 || g > 170) return; const z = mod(this.startZ + at * SEG, L), idx = Math.floor(z / SEG) % N; if (!bySeg.has(idx)) bySeg.set(idx, []); bySeg.get(idx).push({ ...item, s: segs[idx], gap: g }); };
      this.ice.stops.forEach((q, k) => put(q.at, { iceStop: q, k })); this.ice.cones.forEach(q => put(q.at, { iceCone: q })); if (this.ice.keeps) put(Math.round(this.finishDist / SEG) + 3, { iceHome: true });   // 🐠 v1.79 home is at the finish
    }
    const gp = this.trial && this.state !== "countdown" ? this.ghostAt(this.raceTime) : null;
    if (gp) {
      const z = mod(this.startZ + gp.dist, L), idx = Math.floor(z / SEG) % N;
      const item = { c: { def: this.ghostDef, offset: gp.offset, lane: gp.offset, air: gp.air, dist: gp.dist, knockT: 0 }, pct: (z % SEG) / SEG, s: segs[idx], ghost: true };
      if (gp.dist < p.dist && gp.dist > p.dist - playerZ * 0.95) behind.push(item);
      else if (gp.dist >= p.dist) { if (!bySeg.has(idx)) bySeg.set(idx, []); bySeg.get(idx).push(item); }
    }
    const line = nextLine(this), gateAt = line === null || line - p.dist > DRAW_DIST * SEG ? -1 : Math.floor(mod(this.startZ + line, L) / SEG) % N;   // 💥 v1.48 the next line of Last Car Out
    for (let n = DRAW_DIST - 1; n > 0; n--) {
      const s = segs[(base.index + n) % N];
      if (s.p1.camera.z <= this.camDepth) continue;
      const sc = s.p1.screen.scale, sy = s.p1.screen.y;
      ctx.globalAlpha = n > DRAW_DIST * 0.65 ? Math.max(0, (DRAW_DIST - n) / (DRAW_DIST * 0.35)) : 1;
      if (s.rampStart && n + RAMP_LEN <= DRAW_DIST) this.drawRamp(ctx, s, segs[(s.index + RAMP_LEN - 1) % N], F);
      if (s.index === START) this.drawArch(ctx, s, F);
      if (s.index === gateAt) this.drawGate(ctx, s, F);
      if (s.rail) this.drawRails(ctx, s, F);
      if (s.tunnel) { const a = ctx.globalAlpha; ctx.globalAlpha = Math.min(1, a * 2.5); this.drawTunnel(ctx, s, F, th); ctx.globalAlpha = a; }   // tunnels turn solid quickly (v1.11: no see-through rock in the distance)
      if (s.ventTop) this.drawVent(ctx, s, F);
      if (s.snow != null) { if (s.ball) this.drawSnowball(ctx, s, F, n); else this.drawSnowbank(ctx, s, F); }
      if (s.penguin) this.drawPenguin(ctx, s, F, n);
      if (s.star != null && s.starLap !== Math.floor(p.dist / L)) this.drawStar(ctx, s, F, n);
      if (s.rocket) this.drawRocket(ctx, s, F, n);
      if (s.whirlTop) this.drawWhirlpool(ctx, s, F);
      if (s.turtle) this.drawTurtle(ctx, s, F, n);
      // things on this segment. Past a hill crest only the part above the crest shows (one clip for the whole
      // segment), and a thing whose top is still below the crest is skipped: it would paint nothing (v1.10)
      const clip = s.clip, cut = sy > clip;
      let clipped = false;
      const clipOn = () => { if (cut && !clipped) { clipped = true; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, clip); ctx.clip(); } };
      for (let i = 0; i < s.sprites.length; i++) {
        const spr = s.sprites[i], kind = SPRITES[spr.type], sw = sc * kind.w * F, sx = s.p1.screen.x + s.p1.screen.w * spr.offset;
        if (sx + sw < 0 || sx - sw > W || sw < 1 || (q === 1 && n > 80 && i % 2)) continue;
        if (sy - sw * kind.top >= clip) { drawn.skipped++; continue; }
        clipOn(); drawn.sprites++;
        if (drawSpritePic(ctx, spr.type, sx, sy, sw, s.index * 7 + i, kind.collide)) { drawn.pics++; continue; }
        if (kind.collide && sw > 6) { ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.beginPath(); ctx.ellipse(sx, sy, sw * 0.42, sw * 0.07, 0, 0, 7); ctx.fill(); }
        drawSprite(ctx, spr.type, sx, sy, sw, t, s.index * 7 + i);
      }
      for (const c of s.coins) {
        if (c.taken) continue;
        const cw = sc * COIN_W * F * (c.big || 1), cx = s.p1.screen.x + s.p1.screen.w * c.offset, cy = sy - cw * 0.9 - (c.h ? sc * c.h * F : 0);
        if (cx + cw * 3 < 0 || cx - cw * 3 > W) continue;
        if (c.ring) { if (cy - cw * 3 * RING_TOP < clip) { clipOn(); drawRing(ctx, cx, cy, cw * 3, t); } continue; }
        if (c.pearl) { if (cy - cw * 1.1 * PEARL_TOP < clip) { clipOn(); drawPearl(ctx, cx, cy, cw * 1.1, t, s.index * 0.7 + c.offset * 3); } continue; }
        if (cy - cw * COIN_TOP < clip) { clipOn(); drawCoin(ctx, cx, cy, cw, t, s.index * 0.37 + c.offset * 2); }
      }
      if (s.boxes) for (const b of s.boxes) {
        if (b.until > t) continue;
        const bw = sc * 420 * F, bx = s.p1.screen.x + s.p1.screen.w * b.offset, by = sy - bw * 0.85;
        if (by - bw * BOX_TOP < clip) { clipOn(); drawBox(ctx, bx, by, bw, t, s.index * 0.5 + b.offset * 2); }
      }
      if (clipped) ctx.restore();
      const list = bySeg.get(s.index);
      if (list) for (const it of list) if (it.iceStop || it.iceCone || it.iceHome) this.drawIce(ctx, it, F); else if (it.rare) this.drawFriend(ctx, it, F); else if (it.chest) this.drawChest(ctx, it, F); else this.drawRival(ctx, it, F);
    }

    ctx.globalAlpha = 1;
    const pw = CAR_W * ROAD_W * F / CAM_H * this.mySize;
    const bounce = Math.abs(p.offset) > 1 && p.speed > 100 ? (Math.random() - 0.5) * H * 0.012 : Math.sin(t * 20) * H * 0.002 * Math.min(1, p.speed / BASE_MAX);
    const lift = Math.min(p.air, 900) * 0.45 / CAM_H * F;
    // 📷 a moved camera draws the car and everything that rides with it where that camera sees it: the race's drawing,
    // moved to the road's spot under the camera's middle and shrunk with the distance (carSpot2d)
    const spot = ph && (ph.back !== 1 || ph.height !== 1 || ph.side !== 0) && carSpot2d(ph, W, H);   // the first shot is the race picture
    if (spot) { ctx.save(); ctx.translate(spot.x, spot.y); ctx.scale(spot.k, spot.k); ctx.translate(-W / 2, -H); }
    if (p.air > 0) { ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(W / 2, H - H * 0.01, pw * 0.5 * (1 - Math.min(0.5, p.air / 1500)), pw * 0.06, 0, 0, 7); ctx.fill(); }
    const dustCol = th.grass[0];
    ctx.save(); ctx.translate(carShift, 0);   // screen-space dust and smoke follow the car
    for (const q of this.parts) {
      ctx.globalAlpha = Math.min(1, q.life * 2);
      if (q.c === "bubble") {
        ctx.strokeStyle = "rgba(230,255,255,0.8)"; ctx.lineWidth = Math.max(1, H * 0.0025);
        ctx.beginPath(); ctx.arc(q.x * W, q.y * H, q.r * H, 0, 7); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.beginPath(); ctx.arc(q.x * W - q.r * H * 0.35, q.y * H - q.r * H * 0.35, q.r * H * 0.25, 0, 7); ctx.fill();
        continue;
      }
      if (q.c === "smoke") { ctx.globalAlpha = Math.min(0.55, q.life); ctx.fillStyle = th.snow || th.ice ? "#ffffff" : "#d8d8d8"; ctx.beginPath(); ctx.arc(q.x * W, q.y * H, q.r * H * (2.2 - q.life * 1.5), 0, 7); ctx.fill(); continue; }
      if (q.streak) {   // 🛞 v1.59 a spark: a short bright line along the way it flies
        ctx.globalAlpha = Math.min(1, q.life * 5); ctx.strokeStyle = q.c; ctx.lineWidth = Math.max(3, q.r * pw * 2.8); ctx.lineCap = "round"; const X = x => W / 2 + (x - 0.5) * pw * 4.3, Y = y => H * 0.965 + (y - 0.965) * pw * 2.7;   // in car widths, so an upright phone shows them beside the car too
        ctx.beginPath(); ctx.moveTo(X(q.x), Y(q.y)); ctx.lineTo(X(q.x - q.vx * q.streak), Y(q.y - q.vy * q.streak)); ctx.stroke(); ctx.lineCap = "butt"; continue;
      }
      ctx.fillStyle = q.c === "dust" ? dustCol : q.c;
      ctx.beginPath(); ctx.arc(q.x * W, q.y * H, q.r * H * (q.c === "dust" ? 1.5 - q.life : 1), 0, 7); ctx.fill();
      if (q.c === "dust") { ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fill(); }
    }
    ctx.restore(); ctx.globalAlpha = 1;
    const dark = th.night || th.cave || th.lights || this.inTunnel;   // lights: a dark sky that needs headlights (Haunted Hill)
    if (dark) this.drawHeadlights(ctx, W / 2 + carShift, H - H * 0.02 - lift - pw * 0.25, pw, H);
    // lean into the steering, plus a little body roll from the curve pushing the car outward
    const roll = p.air > 0 ? 0 : clamp(-pseg.curve * Math.min(1, p.speed / BASE_MAX) * 0.08, -0.35, 0.35);
    const lean = this.steerVis * Math.min(1, p.speed / BASE_MAX) * (p.air > 0 ? 0.3 : 1) + roll;
    const squash = p.landT > 0 ? Math.sin((p.landT / 0.35) * Math.PI) * Math.min(1, p.landV / JUMP_VY) : 0;
    const spinA = (this.spinT > 0 ? 1 - this.spinT / SPIN_T : (p.flipA || 0) % 1) * Math.PI * 2,   // 🎢 v1.75 a flip of the Stunt Show: from behind, the car rolls over
      carY = H - H * 0.02 + bounce - lift;   // 🌀 v1.25
    if (spinA) { ctx.save(); ctx.translate(W / 2 + carShift, carY - pw * 0.3); ctx.rotate(spinA); ctx.translate(-(W / 2 + carShift), -(carY - pw * 0.3)); }
    drawCar(ctx, W / 2 + carShift, carY, pw, p.def, { road: true, t, steer: this.steerVis, nitro: this.nitroT > 0 || this.boostT > 0, spin: p.dist / 900, lean, squash, brake: this.braking && this.state === "race", flat: this.lite, scoops: this.ice?.keeps ? undefined : this.ice?.scoops, petCheer: p.def.pet ? petCheer(this, 200) : 0 });
    if (spinA) ctx.restore();
    if (this.ice?.fish) this.drawFishAround(ctx, W / 2 + carShift, carY, pw);
    else if (this.ice?.chick) this.drawChicksOn(ctx, W / 2 + carShift, carY, pw);
    else if (this.ice) {   // 🍦 v1.77 a scoop in the air: to a friend, or off the roof after a bump
      if (this.iceFly) drawToss(ctx, ...this.iceFly); this.iceFly = null;
      const u = this.t - this.ice.fellAt; if (u >= 0 && u < 0.7) drawToss(ctx, W / 2 + carShift + pw * 0.2, carY - pw * 0.62, W / 2 + carShift + pw * 1.1, H * 1.05, u / 0.7, pw * 0.09, 0);
    }
    if (this.autoTarget !== null && !spot) {
      const segs2 = this.T.segs, pidx = pseg.index;
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      for (const k of [4, 8, 12]) {
        const s2 = segs2[(pidx + k) % N]; if (!(s2.p1.camera.z > this.camDepth)) continue;
        const ax = s2.p1.screen.x + s2.p1.screen.w * this.autoTarget, ay = s2.p1.screen.y, aw = s2.p1.screen.w * 0.08;
        quad(ctx, ax - aw, ay, ax, ay - aw * 0.8, ax + aw, ay, ax, ay - aw * 0.35);
      }
      ctx.font = `${Math.round(H * 0.06)}px system-ui`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      if (Math.sin(t * 6) > -0.6) drawEmojiText(ctx, "🤖", W / 2 + pw * 0.42, H - H * 0.02 - lift - pw * 0.55);
    }
    if (this.beamT > 0) {
      ctx.globalAlpha = Math.min(1, this.beamT) * 0.45; ctx.fillStyle = "#9fe8ff";
      quad(ctx, W / 2 - pw * 0.15, 0, W / 2 + pw * 0.15, 0, W / 2 + pw * 0.75, H, W / 2 - pw * 0.75, H); ctx.globalAlpha = 1;
    }
    if (this.shieldT > 0) {
      const a = this.shieldT < 1.5 ? (Math.sin(t * 30) > 0 ? 0.9 : 0.3) : 0.9;
      ctx.globalAlpha = a; ctx.strokeStyle = "#3cf2ff"; ctx.lineWidth = H * 0.008; ctx.fillStyle = "rgba(60,242,255,0.15)";
      ctx.beginPath(); ctx.ellipse(W / 2, H - H * 0.02 - lift - pw * 0.28, pw * 0.68, pw * 0.42, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
    }
    if (spot) ctx.restore();
    behind.sort((a, b) => b.c.dist - a.c.dist);
    for (const it of behind) this.drawRival(ctx, it, F);

    if (this.nitroT > 0 || this.boostT > 0) {
      const k0 = Math.min(1, this.fastT / 1.5);
      ctx.strokeStyle = `rgba(255,255,255,${(0.35 + 0.35 * k0).toFixed(2)})`; ctx.lineWidth = Math.max(1, H * (0.003 + 0.003 * k0));
      ctx.beginPath();
      for (let k = 0; k < (this.lite ? 14 : 22 + Math.round(18 * k0)); k++) {
        const a = Math.random() * Math.PI * 2, r0 = H * (0.35 + Math.random() * 0.2), r1 = r0 + H * (0.15 + Math.random() * 0.2);
        ctx.moveTo(W / 2 + Math.cos(a) * r0 * 1.6, H * 0.45 + Math.sin(a) * r0); ctx.lineTo(W / 2 + Math.cos(a) * r1 * 1.6, H * 0.45 + Math.sin(a) * r1);
      }
      ctx.stroke();
    }

    // full-screen tints (tunnel shade, rain gray, sea blue) are a see-through layer over the canvas, which the
    // browser blends for free, instead of one more canvas-full of pixels every frame (v1.10). main.js shows it.
    this.tint = (this.inTunnel ? "linear-gradient(rgba(10,8,20,0.28),rgba(10,8,20,0.28))," : "") + (this.weather === "rain" ? "linear-gradient(rgba(40,60,90,0.18),rgba(40,60,90,0.18))," : "")
      + (th.water ? "linear-gradient(rgba(20,120,170,0.04),rgba(10,70,120,0.16))," : "") + (th.storm ? "linear-gradient(rgba(235,240,248,0.22),rgba(235,240,248,0.06))," : "");
    if (this.drafting && !spot) {
      ctx.strokeStyle = "rgba(220,245,255,0.5)"; ctx.lineWidth = Math.max(1, H * 0.003); ctx.beginPath();
      for (let k = 0; k < 8; k++) { const sx = W / 2 + (k % 2 ? 1 : -1) * pw * (0.45 + (k >> 1) * 0.1), sy = ((t * 2.5 + k * 0.23) % 1) * H * 0.45 + H * 0.45; ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + H * 0.06); }
      ctx.stroke();
    }
    if (this.weather === "rain") {
      // rain: streaks falling at a slant that follows the curves (the gray tint is the layer above)
      ctx.strokeStyle = "rgba(220,235,255,0.55)"; ctx.lineWidth = Math.max(1, H * 0.003); ctx.beginPath();
      const slant = 0.25;
      for (let i = 0; i < 90; i++) {
        const fx = (((i * 0.6180339 + this.skyX * 2) % 1) + 1) % 1 * W, fy = (((i * 0.37 + t * (1.6 + (i % 3) * 0.3)) % 1) + 1) % 1 * H, len = H * (0.04 + (i % 3) * 0.02);
        ctx.moveTo(fx, fy); ctx.lineTo(fx - len * slant, fy + len);
      }
      ctx.stroke();
    }
    if (th.snow || this.weather === "snow") {
      // falling snow in two layers: near flakes are bigger and faster, and everything drifts with the curves
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 80; i++) {
        const near = i % 3 === 0, sp = near ? 0.22 : 0.08, sz = H * (near ? 0.006 : 0.003);
        const fx = (((i * 0.6180339 + this.skyX * (near ? 3 : 1.4) + Math.sin(t * 0.9 + i) * 0.012) % 1) + 1) % 1 * W;
        const fy = (((i * 0.37 + t * sp * (1 + (i % 5) * 0.12)) % 1) + 1) % 1 * H;
        ctx.globalAlpha = near ? 0.9 : 0.55; ctx.beginPath(); ctx.arc(fx, fy, sz, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (th.storm) {
        // 🌨️ Snowstorm Run (v1.26): thick snow blowing sideways in streaks, on top of the falling flakes
        ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineCap = "round";
        for (const near of [false, true]) {
          const len = H * (near ? 0.05 : 0.025); ctx.lineWidth = Math.max(1, H * (near ? 0.007 : 0.004)); ctx.beginPath();
          for (let i = near ? 0 : 1; i < (this.lite ? 60 : 130); i += near ? 4 : 1) {
            if (!near && i % 4 === 0) continue;
            const fx = (((i * 0.7548777 + t * (near ? 1.3 : 0.8) + this.skyX * 2) % 1) + 1) % 1 * (W + len * 2) - len, fy = (((i * 0.5698403 + t * 0.12 * (1 + i % 3)) % 1) + 1) % 1 * H;
            ctx.moveTo(fx, fy); ctx.lineTo(fx - len, fy - len * 0.25);
          }
          ctx.stroke();
        }
        ctx.lineCap = "butt";
      }
    }
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (this.friendTag && !this.shot) {   // 📷 a photo has no words
      const q = this.friendTag, px = Math.round(Math.min(H * 0.07, W * 0.06)), half = q.text.length * px * 0.36;
      ctx.globalAlpha = q.a; ctx.font = `900 ${px}px system-ui,sans-serif`; ctx.lineWidth = px * 0.18; ctx.strokeStyle = "rgba(0,0,0,0.75)";
      drawEmojiText(ctx, q.text, clamp(q.x, half + 4, W - half - 4), Math.max(H * 0.2, q.y - px * 0.7), true, "#ffffff");
    }
    // 🔑 while a found treasure shows, the other words slide down out of its way
    const since = this.chest?.taken && !this.shot ? this.t - this.chest.at : FOUND, duck = since >= 0 && since < FOUND ? Math.min(1, since * 5, (FOUND - since) * 5) : 0;
    for (const q of this.popups) {
      const s = 1 + Math.min(0.3, q.age * 2);
      ctx.globalAlpha = this.knock || this.chase ? Math.min(1, (1 - q.age) * 3) : 1 - q.age;   // 💥 v1.48 solid for most of its second: faded from the start, "YOU'RE LAST!" could not be read over the sign
      const fit = fitWord(q.text, H * 0.08 * s, W, q.x * W);
      ctx.font = `900 ${Math.round(fit.px)}px system-ui,sans-serif`;
      ctx.lineWidth = H * 0.012; ctx.strokeStyle = "rgba(0,0,0,0.6)";
      // coin words step to the other side of the road while a rare friend is near: a "+5" lay over the elephant
      const by = rq || cq, aside = by && /^\+\d/.test(q.text) ? -(rq ? this.rare : this.chest).side * W * 0.22 * clamp((TELL + 14 - by.ahead) / 10, 0, 1) : 0;   // it slides there, never hops
      const qx = W / 2 + fit.off + aside, qy = H * ((this.ice ? 0.36 : 0.5) + 0.14 * duck) - q.age * H * (0.15 - 0.09 * duck);
      drawEmojiText(ctx, q.text, qx, qy, true, q.color);
    }
    ctx.globalAlpha = 1;
    if (this.chest) this.drawFound(ctx, W, H);
    ctx.restore();
  }

  clipped(ctx, s, y, fn) {
    if (y <= s.clip) { fn(); return; }
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, this.canvas.width, s.clip); ctx.clip(); fn(); ctx.restore();
  }

  /* 🦌 the rare friend beside the road: it stands until the car is near, then runs along (its legs move only then) */
  drawFriend(ctx, { rare, pct, s }, F) {
    if (s.p1.camera.z <= this.camDepth) return;
    const { f, side } = this.rare, sc = lerp(s.p1.screen.scale, s.p2.screen.scale, pct), w = sc * f.w * F, gy = lerp(s.p1.screen.y, s.p2.screen.y, pct);
    const x = lerp(s.p1.screen.x, s.p2.screen.x, pct) + sc * side * f.x * ROAD_W * F, y = gy - sc * f.up * F;
    if (x + w < 0 || x - w > this.canvas.width || y - w * f.top * 1.1 >= s.clip) return;
    // its name over its head as it comes near, drawn last (a tree in front would cover it)
    if (rare.ahead < TELL && rare.ahead > TOLD && x > -w * 0.4 && x < this.canvas.width + w * 0.4) this.friendTag = { x, y: y - w * f.top * 1.1, a: Math.min(1, (TELL - rare.ahead) / 3, (rare.ahead - TOLD) / 4), text: f.word };
    this.drawn.friend = { x, y, w, clip: s.clip };   // for scripts/test-rare.mjs and the sweep
    this.clipped(ctx, s, gy, () => {
      ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(x, gy, w * 0.4, w * 0.06, 0, 0, 7); ctx.fill();
      drawRare(ctx, f.id, x, y, w, rare.runs || f.up ? this.t : 0, -side);
    });
  }

  /* 🔑 v1.57 the treasure chest on the road ahead, with what to do over it and an arrow that hops */
  drawChest(ctx, { chest, pct, s }, F) {
    if (s.p1.camera.z <= this.camDepth) return;
    const sc = lerp(s.p1.screen.scale, s.p2.screen.scale, pct), w = sc * CHEST.w * F, y = lerp(s.p1.screen.y, s.p2.screen.y, pct), x = lerp(s.p1.screen.x, s.p2.screen.x, pct) + sc * this.chest.side * CHEST.x * ROAD_W * F;
    if (x + w < 0 || x - w > this.canvas.width || y - w * CHEST.top * 1.5 >= s.clip) return;
    if (chest.ahead < TELL + 14 && chest.ahead > 8) this.friendTag = { x, y: y - w * CHEST.top * 1.45, a: Math.min(1, (TELL + 14 - chest.ahead) / 3, (chest.ahead - 8) / 3), text: "CATCH IT!" };
    this.drawn.chest = { x, y, w, clip: s.clip };   // for scripts/test-treasure.mjs and the sweep
    this.clipped(ctx, s, y, () => {
      ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(x, y, w * 0.42, w * 0.07, 0, 0, 7); ctx.fill();
      drawRare(ctx, "chest", x, y, w, chest.runs ? this.t : 0);
      const ay = y - w * (CHEST.top + 0.08 + 0.06 * Math.sin(this.t * 8)), a = w * 0.17;
      ctx.beginPath(); ctx.moveTo(x, ay); ctx.lineTo(x - a, ay - a * 1.3); ctx.lineTo(x + a, ay - a * 1.3); ctx.closePath();
      ctx.lineJoin = "round"; ctx.lineWidth = Math.max(2, w * 0.05); ctx.strokeStyle = "#2b1b12"; ctx.stroke(); ctx.fillStyle = "#ffffff"; ctx.fill();
    });
  }

  /* 🐠 v1.79 the baby fish around the car: the newest one swims over from the side of the road, and one that an urchin scared swims off */
  drawFishAround(ctx, cx, yb, pw) {
    const I = this.ice, t = this.t, fly = this.iceFly; this.iceFly = null;
    drawSchool(ctx, cx, yb, pw, I.scoops - (fly ? 1 : 0), t);
    if (fly) { const [x0, y0, u, w0, k] = fly, [x, y, dir] = schoolSpot(I.scoops - 1, cx, yb, pw, t), e = u * u * (3 - 2 * u); drawBabyFish(ctx, lerp(x0, x, e), lerp(y0, y, e) - Math.sin(e * Math.PI) * pw * 0.12, lerp(w0, pw * SCHOOL_W, e), u < 0.7 ? k : I.scoops - 1, { t, dir }); }
    const u = t - I.fellAt; if (u >= 0 && u < 0.8) { const [x, y, dir] = schoolSpot(I.scoops, cx, yb, pw, t); drawBabyFish(ctx, x - dir * u * pw * 2.2, y - u * pw * 0.7, pw * SCHOOL_W, I.scoops, { t: t * 2, dir: -dir, sad: true }); }
  }

  /* 🐧 v1.82 the tower of chicks on the roof: the newest one hops up from the side of the road, and one that fell slides off over the ice */
  drawChicksOn(ctx, cx, yb, pw) {
    const I = this.ice, t = this.t, fly = this.iceFly, roof = yb - roofOf(this.player.def) * pw; this.iceFly = null;
    drawTower(ctx, cx, roof, pw, I.scoops - (fly ? 1 : 0), this.sway, t);
    if (fly) { const [x0, y0, u, h0, k] = fly, [x, y] = towerSpot(I.scoops - 1, cx, roof, pw, this.sway), e = u * u * (3 - 2 * u); drawChick(ctx, lerp(x0, x, e), lerp(y0, y, e) - Math.sin(e * Math.PI) * pw * 0.25, lerp(h0, pw * CHICK_H, e), u < 0.7 ? k : I.scoops - 1, { t, up: true }); }
    const u = (t - I.fellAt) / 0.9, H = this.canvas.height; if (u >= 0 && u < 1 && I.scoops < 10) { const [x, y] = towerSpot(I.scoops, cx, roof, pw, I.fellTo * -0.9), d = I.fellTo, land = Math.min(1, u / 0.5); drawChick(ctx, x + d * u * pw * 1.5, Math.min(H * 0.985, lerp(y, H * 0.97, land * land)), pw * CHICK_H * (1 + u * 0.3), I.scoops, { t, up: true, rot: d * Math.min(1.5, u * 3.4) }); }   // it lands on its belly and slides away
  }

  /* 🍦 v1.77 a friend who waits for an ice cream, or a road cone. The scoop flies over from the car's roof */
  drawIce(ctx, { iceStop: q, iceCone: c, iceHome, s, gap, k }, F) {
    if (s.p1.camera.z <= this.camDepth) return;
    if (iceHome) { const h = s.p1.screen.scale * 2300 * F, y = s.p1.screen.y; if (y - h * 1.1 < s.clip) this.clipped(ctx, s, y, () => { for (const side of [-1, 1]) if (this.ice.chick) drawChickHome(ctx, s.p1.screen.x + s.p1.screen.w * side * 2.15, y, h * 0.8, side, this.t, drawSprite); else drawFishHome(ctx, s.p1.screen.x + s.p1.screen.w * side * 2.15, y, h, side, this.t); }); return; }
    const sc = s.p1.screen.scale, y = s.p1.screen.y, W = this.canvas.width, H = this.canvas.height, at = o => s.p1.screen.x + s.p1.screen.w * o, since = this.t - ((q || c).when ?? 1e9);
    if (c) {
      const w = sc * 460 * F, off = c.hit ? Math.max(0, since) : 0, x = at(c.x) + c.hit * off * w * 7; if (off > 0.8 || y - w * 1.3 - off * w * 6 >= s.clip) return;
      this.clipped(ctx, s, y, () => (this.ice.fish ? drawUrchin : drawRoadCone)(ctx, x, y - (off * 7 - off * off * 7) * w, w, c.hit * off * 9)); return;
    }
    const h = sc * 1200 * F, x = at(q.side * ICE.x), got = q.got === 1 && since > 0.24, next = q === this.ice.stops.find(z => !z.got), min = H * 0.042; if (x + h < 0 || x - h > W) return;
    this.drawn.ice = { x, y, h, gap, clip: s.clip };   // for scripts/test-icecream.mjs
    if (this.ice.chick) {
      if (q.got !== 1 && y - h * 2.2 - min * 3 < s.clip) this.clipped(ctx, s, y, () => drawLostChick(ctx, x, y, h, k, { t: this.t, want: next && !q.got, side: q.side, min, top: H * 0.2 }));
      if (q.got === 1 && since < 0.45 && since >= 0) this.iceFly = [x, y, since / 0.45, h * 0.85, k];
      return;
    }
    if (this.ice.fish) {
      if (q.got !== 1 && y - h * 2.2 - min * 3 < s.clip) this.clipped(ctx, s, y, () => drawLostFish(ctx, x, y, h, k, { t: this.t, want: next && !q.got, side: q.side, min, top: H * 0.2 }));
      if (q.got === 1 && since < 0.45 && since >= 0) this.iceFly = [x, y - h * 0.55, since / 0.45, h * 0.85, k];
      return;
    }
    if (y - h * 2.2 - min * 3 < s.clip) this.clipped(ctx, s, y, () => drawIceFriend(ctx, x, y, h, q.who, { t: this.t, got, want: next && !q.got && this.ice.scoops > 0, side: q.side, min, turn: k }));
    if (q.got === 1 && since < 0.24 && since >= 0) { const pw = CAR_W * ROAD_W * F / CAM_H, u = since / 0.24; this.iceFly = [W / 2 + (this.player.offset - (this.camOff ?? this.player.offset)) * H, H - pw * 0.6, x, y - h * 0.6, u, lerp(pw * 0.09, h * 0.17, u), k]; }
  }

  drawRival(ctx, { c, pct, s, ghost }, F) {
    if (s.p1.camera.z <= this.camDepth) return;
    if (ghost) { const a = ctx.globalAlpha; ctx.globalAlpha = a * 0.45; this.drawRival(ctx, { c, pct, s }, F); ctx.globalAlpha = a; return; }
    const sc = lerp(s.p1.screen.scale, s.p2.screen.scale, pct);
    const x = lerp(s.p1.screen.x, s.p2.screen.x, pct) + sc * c.offset * ROAD_W * F;
    const y = lerp(s.p1.screen.y, s.p2.screen.y, pct) - sc * c.air * F;
    const w = sc * CAR_W * ROAD_W * F * this.rivalSize;
    if (x + w < 0 || x - w > this.canvas.width || y - w * CAR_TOP >= s.clip) return;   // off screen, or hidden behind a crest
    const steer = c.knockT > 0 ? Math.sin(this.t * 30) * 4 : c.wobT > 0 ? Math.sin(this.t * 40) * 2.5 * c.wobT : clamp((c.lane - c.offset) * 3, -1, 1);
    this.clipped(ctx, s, y, () => {
      if (this.T.theme.ice && c.air < 60 && w > 6 && this.nearTwo.includes(c)) {
        // shiny ice: a faint upside-down reflection under the car
        ctx.save(); const a = ctx.globalAlpha; ctx.globalAlpha = a * 0.22; ctx.translate(x, lerp(s.p1.screen.y, s.p2.screen.y, pct)); ctx.scale(1, -0.45);
        drawCar(ctx, 0, 0, w, c.def, { road: true, t: this.t, steer, spin: c.dist / 900, flat: this.lite }); ctx.restore();
      }
      if (c.air > 30) { const gy = lerp(s.p1.screen.y, s.p2.screen.y, pct), k = Math.max(0.4, 1 - c.air / 2000); ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.beginPath(); ctx.ellipse(x, gy, w * 0.55 * k, w * 0.07 * k, 0, 0, 7); ctx.fill(); }
      if ((this.T.theme.night || this.T.theme.cave || this.T.theme.lights || s.tunnel) && w > 4) {
        ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "rgba(255,240,180,0.22)";
        ctx.beginPath(); ctx.ellipse(x, y - w * 0.05 - w * 0.6, w * 0.7, w * 0.25, 0, 0, 7); ctx.fill(); ctx.restore();
      }
      if (c.air > 30 || ghost || !drawCarPic(ctx, x, y, w, c.def, steer, this.lite))
        drawCar(ctx, x, y, w, c.def, { road: true, t: this.t, steer, spin: c.dist / 900, noShadow: c.air > 30, lean: clamp(steer, -1, 1) * 0.5, flat: this.lite });
      if (c.truck && this.chase) drawSpill(ctx, x, y - w * 0.95, w, this.t - this.chase.hitAt);   // 🚚 v1.49
      // 📯 it honked back: a little horn in a bubble pops up over the car (only when the whole car is on screen)
      if (c.honkT > 0 && !ghost && w > 8 && x - w * 0.5 > 0 && x + w * 0.5 < this.canvas.width) {
        const k = Math.min(1, (0.9 - c.honkT) * 8), r = Math.max(14, Math.min(40, w * 0.28)) * (0.6 + 0.4 * k);
        ctx.save(); ctx.globalAlpha *= Math.min(1, c.honkT * 4); drawHornBubble(ctx, x, y - w * CAR_TOP - 4, r, drawEmojiText); ctx.restore();
      } else if (c.mood && !ghost && w > 10 && faceShow(this) > 0 && x - w * 0.5 > 0 && x + w * 0.5 < this.canvas.width) {
        // on the start grid every rival shows its face over the car (it takes the target badge's place for a moment)
        ctx.save(); ctx.globalAlpha *= faceShow(this); drawFaceBubble(ctx, x, y - w * 0.6 - 2, Math.max(12, Math.min(34, w * 0.26)), c.mood, c.def); ctx.restore();
      } else if (c.week && !this.dare && !this.shot && !ghost && w > 10 && x - w * 0.5 > 0 && x + w * 0.5 < this.canvas.width) {
        // 🎯 the rival of the week wears a target badge (the horn bubble takes its place while it honks). Its tail
        // touches the roof (CAR_TOP leaves room for tall trucks and left it floating over a low car). 📷 A photo has no badge.
        drawTargetBadge(ctx, x, y - w * 0.6 - 2, Math.max(11, Math.min(28, w * 0.22)));
      } else if (c.dare && !this.shot && !ghost && w > 5 && w < 90 && x - w * 0.5 > 0 && x + w * 0.5 < this.canvas.width) {
        drawDareBadge(ctx, x, y - w * (hatTop(c.def) - 0.08) - 2, Math.max(15, Math.min(30, w * 0.4)), c.def.hat);   // 🎩 v1.60 far up the road the hat itself is small. Up close it is not needed
      }
    });
  }

  /* headlights: a soft cone of light on the road ahead of the car (night and tunnels) */
  // v1.26: two bright beams that cross in front of the car and a pool of light on the road ahead, so a child sees
  // the headlights are on (one faint beam before, a picture review leftover from v1.25.0)
  drawHeadlights(ctx, x, y, pw, H) {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const top = y - (y - H * 0.5) * 0.72, g = ctx.createLinearGradient(0, y, 0, top);   // they ended at the horizon and read as searchlights
    g.addColorStop(0, "rgba(255,244,200,0.42)"); g.addColorStop(0.55, "rgba(255,244,200,0.16)"); g.addColorStop(1, "rgba(255,244,200,0)");
    ctx.fillStyle = g;
    for (const side of [-1, 1]) quad(ctx, x + side * pw * 0.3 - pw * 0.1, y, x + side * pw * 0.3 + pw * 0.1, y, x + side * pw * 0.4 + pw * 0.6, top, x + side * pw * 0.4 - pw * 0.6, top);
    const py = y - (y - top) * 0.55;
    ctx.fillStyle = HEADLIGHT_POOL; ctx.beginPath(); ctx.ellipse(x, py, pw * 0.85, (y - top) * 0.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,250,220,0.8)"; ctx.beginPath(); ctx.ellipse(x - pw * 0.3, y, pw * 0.14, pw * 0.07, 0, 0, 7); ctx.ellipse(x + pw * 0.3, y, pw * 0.14, pw * 0.07, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  /* 🚇 a tunnel piece: two walls and a ceiling over the road (the entrance gets a big portal face) */
  drawTunnel(ctx, s, F, th) {
    if (s.p1.camera.z <= this.camDepth || s.p2.camera.z <= this.camDepth) return;
    const a = s.p1.screen, b = s.p2.screen, ha = a.scale * 2600 * F, hb = b.scale * 2600 * F;
    if (a.w < 1) return;
    const col = { rock: ["#8a5232", "#6e3f25"], ice: ["#cfe6f7", "#a9cbe6"], cave: ["#2a1410", "#1d0d0a"], crystal: ["#3a2a6a", "#2a1d50"], brick: ["#6a3a32", "#4f2a24"], ship: ["#7a5230", "#5e3d22"] }[s.ship ? "ship" : th.tunnels] || ["#555", "#444"];
    this.clipped(ctx, s, a.y, () => {
      ctx.fillStyle = col[s.alt];
      quad(ctx, a.x - a.w * 1.3, a.y, b.x - b.w * 1.3, b.y, b.x - b.w * 1.3, b.y - hb, a.x - a.w * 1.3, a.y - ha);
      quad(ctx, a.x + a.w * 1.3, a.y, b.x + b.w * 1.3, b.y, b.x + b.w * 1.3, b.y - hb, a.x + a.w * 1.3, a.y - ha);
      ctx.fillStyle = col[1];
      quad(ctx, a.x - a.w * 1.3, a.y - ha, a.x + a.w * 1.3, a.y - ha, b.x + b.w * 1.3, b.y - hb, b.x - b.w * 1.3, b.y - hb);
      if (s.index % 4 === 0) { ctx.fillStyle = "#ffb347"; ctx.beginPath(); ctx.ellipse(a.x, a.y - ha * 0.97, a.w * 0.12, Math.max(1, ha * 0.02), 0, 0, 7); ctx.fill(); }
      if (s.ship) this.drawShipHull(ctx, s, a, b, ha, hb);
      if (s.tunnelEnd) {
        // the way out: a rim of rock around the opening, so the exit reads as a hole in the hill (v1.11)
        const rim = Math.max(1, a.w * 0.12);
        ctx.fillStyle = col[0];
        ctx.fillRect(b.x - b.w * 1.3 - rim, b.y - hb - rim, b.w * 2.6 + rim * 2, rim);
        ctx.fillRect(b.x - b.w * 1.3 - rim, b.y - hb, rim, hb); ctx.fillRect(b.x + b.w * 1.3, b.y - hb, rim, hb);
      }
      if (s.tunnelStart) {
        // the portal: a big face around the opening
        ctx.fillStyle = col[0];
        ctx.beginPath(); ctx.rect(a.x - a.w * 4, a.y - ha * 1.7, a.w * 8, ha * 1.7);
        ctx.moveTo(a.x - a.w * 1.3, a.y); ctx.lineTo(a.x - a.w * 1.3, a.y - ha); ctx.lineTo(a.x + a.w * 1.3, a.y - ha); ctx.lineTo(a.x + a.w * 1.3, a.y); ctx.closePath();
        ctx.fill("evenodd");
        ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(a.x - a.w * 1.45, a.y - ha * 1.12, a.w * 2.9, ha * 0.12);
        if (s.ship) {
          // 🚢 the ship's side: dark plank lines, a row of glowing round windows, a mast and a torn flag
          ctx.fillStyle = "rgba(40,22,10,0.55)";
          for (let k = 1; k < 7; k++) ctx.fillRect(a.x - a.w * 4, a.y - ha * 1.7 * k / 7, a.w * 8, Math.max(1, ha * 0.02));
          for (let k = -3; k <= 3; k++) {
            if (!k) continue;
            const px = a.x + k * a.w * 1.05, py = a.y - ha * 1.38, pr = Math.max(1, a.w * 0.16);
            ctx.fillStyle = "#3a2414"; ctx.beginPath(); ctx.arc(px, py, pr * 1.3, 0, 7); ctx.fill();
            ctx.fillStyle = "#ffd27a"; ctx.beginPath(); ctx.arc(px, py, pr, 0, 7); ctx.fill();
          }
          ctx.fillStyle = "#4a2f1a"; ctx.fillRect(a.x + a.w * 1.8, a.y - ha * 2.9, Math.max(1, a.w * 0.12), ha * 1.25);
          ctx.fillStyle = "rgba(240,240,230,0.8)"; quad(ctx, a.x + a.w * 1.92, a.y - ha * 2.85, a.x + a.w * 2.9, a.y - ha * 2.6, a.x + a.w * 2.6, a.y - ha * 2.35, a.x + a.w * 1.92, a.y - ha * 2.3);
        }
      }
    });
  }

  // A soft snowbank across one lane: a lumpy white mound with a blue shadow and a few sparkles.
  drawSnowbank(ctx, s, F) {
    if (s.p1.camera.z <= this.camDepth) return;
    const x = s.p1.screen.x + s.p1.screen.w * s.snow, y = s.p1.screen.y, rw = s.p1.screen.w * 0.3, t = this.t;
    if (rw < 1.5) return;
    this.clipped(ctx, s, y, () => {
      ctx.fillStyle = "rgba(40,90,150,0.25)"; ctx.beginPath(); ctx.ellipse(x, y, rw * 1.15, rw * 0.16, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#cfe6f7"; ctx.beginPath(); ctx.ellipse(x, y, rw * 1.05, rw * 0.52, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(x - rw * 0.3, y - rw * 0.08, rw * 0.6, rw * 0.46, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + rw * 0.38, y - rw * 0.04, rw * 0.5, rw * 0.36, 0, Math.PI, 0); ctx.fill();
      if (rw > 8) {
        ctx.fillStyle = "#bfefff";
        for (let k = 0; k < 4; k++) if (Math.sin(t * 4 + k * 1.9 + s.index) > 0.3) { const sx = x + rw * (k * 0.45 - 0.7), sy = y - rw * (0.3 + (k % 2) * 0.15), g = rw * 0.06; ctx.beginPath(); ctx.moveTo(sx, sy - g * 2); ctx.lineTo(sx + g, sy); ctx.lineTo(sx, sy + g * 2); ctx.lineTo(sx - g, sy); ctx.fill(); }
      }
    });
  }

  // ⛄ A big snowball (v1.26) rolling in from beside the road and coming to rest in its lane, with a trail of snow
  // puffs while it still rolls. It is a snowbank to the race: the same POOF and the same slowdown.
  drawSnowball(ctx, s, F, n) {
    if (s.p1.camera.z <= this.camDepth) return;
    const w = s.p1.screen.w, r0 = w * 0.38, x = s.p1.screen.x + w * ballX(s.snow, s.ball, n), y = s.p1.screen.y;   // bigger than a snowbank (0.3) after the picture review
    if (r0 < 1.2 || x + r0 * 2 < 0 || x - r0 * 2 > this.canvas.width) return;
    const moving = ballX(s.snow, s.ball, n + 6) - ballX(s.snow, s.ball, n), spin = -s.ball * (ballX(s.snow, s.ball, n) - s.snow) / 0.3;
    this.clipped(ctx, s, y, () => {
      ctx.fillStyle = "rgba(40,90,150,0.25)"; ctx.beginPath(); ctx.ellipse(x, y, r0 * 1.1, r0 * 0.18, 0, 0, 7); ctx.fill();
      if (Math.abs(moving) > 0.01) {
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        for (let k = 1; k <= 3; k++) { const px = x + s.ball * r0 * (0.9 + k * 0.55), pr = r0 * (0.32 - k * 0.07); ctx.beginPath(); ctx.arc(px, y - pr, pr, 0, 7); ctx.fill(); }
      }
      ctx.fillStyle = "#3a6fa8"; ctx.beginPath(); ctx.arc(x, y - r0, r0 * 1.11, 0, 7); ctx.fill();   // a blue rim, so it stands out on the pale ice (thinner and paler until v1.63: it read as a soap bubble)
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x, y - r0, r0, 0, 7); ctx.fill();
      ctx.fillStyle = "#a9cdec"; ctx.beginPath(); ctx.arc(x + r0 * 0.06, y - r0 * 1.1, r0 * 0.94, 0, 7); ctx.arc(x, y - r0, r0, 0, 7, true); ctx.fill("evenodd");
      if (r0 > 5) {
        // lumps of packed snow that turn as it rolls (three uneven ones since v1.63: two side by side were eyes)
        ctx.fillStyle = "#7fb0d8";
        for (const [q, d, w] of [[0.7, 0.58, 0.2], [2.5, 0.3, 0.13], [4.3, 0.62, 0.24]]) { const a = spin + q; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r0 * d, y - r0 + Math.sin(a) * r0 * d, r0 * w, r0 * w * 0.62, a, 0, 7); ctx.fill(); }
      }
    });
  }

  // 🐧 A penguin (v1.26) sliding on its belly down the snow toward the road, then standing beside it and flapping.
  drawPenguin(ctx, s, F, n) {
    if (s.p1.camera.z <= this.camDepth) return;
    const sc = s.p1.screen.scale, w = sc * 760 * F, x = s.p1.screen.x + s.p1.screen.w * s.penguin * penguinX(n), y = s.p1.screen.y, t = this.t;
    if (w < 2 || x + w < 0 || x - w > this.canvas.width) return;
    this.clipped(ctx, s, y, () => {
      if (n <= PENGUIN_UP) { drawSprite(ctx, "penguin", x, y, w * (1 + 0.08 * Math.sin(t * 9 + s.index)), t * 2, s.index); return; }
      // on its belly: head first toward the road, flippers out, a spray of snow behind
      const d = -s.penguin;
      ctx.fillStyle = "rgba(240,248,255,0.85)";
      for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(x - d * w * (0.45 + k * 0.22), y - w * 0.08, w * (0.12 - k * 0.025), 0, 7); ctx.fill(); }
      ctx.fillStyle = "#1c2233"; ctx.beginPath(); ctx.ellipse(x, y - w * 0.16, w * 0.46, w * 0.16, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - d * w * 0.05, y - w * 0.3, w * 0.09, w * 0.06, d * -0.5, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(x, y - w * 0.09, w * 0.36, w * 0.08, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#1c2233"; ctx.beginPath(); ctx.arc(x + d * w * 0.46, y - w * 0.22, w * 0.15, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x + d * w * 0.5, y - w * 0.26, w * 0.05, 0, 7); ctx.fill();
      ctx.fillStyle = "#ff9d00"; ctx.beginPath(); ctx.moveTo(x + d * w * 0.58, y - w * 0.25); ctx.lineTo(x + d * w * 0.74, y - w * 0.2); ctx.lineTo(x + d * w * 0.58, y - w * 0.16); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - d * w * 0.5, y - w * 0.12, w * 0.07, w * 0.04, 0, 0, 7); ctx.fill();
    });
  }

  // 🌠 A falling star (v1.24): far ahead it is still in the sky, streaking down with a glowing tail. Nearer it has
  // landed: a yellow star standing in its lane on a glow, with a little ring of dust where it hit.
  drawStar(ctx, s, F, n) {
    if (s.p1.camera.z <= this.camDepth) return;
    const sc = s.p1.screen.scale, rw = s.p1.screen.w * 0.3, t = this.t;
    if (rw < 1) return;
    const h = starHeight(n), x = s.p1.screen.x + s.p1.screen.w * s.star + sc * h * F * 0.55, y = s.p1.screen.y - sc * h * F;
    const star = (cx, cy, r, spin) => {
      ctx.beginPath();
      for (let k = 0; k < 10; k++) { const a = spin + k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? r * 0.45 : r; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill();
    };
    this.clipped(ctx, s, s.p1.screen.y, () => {
      if (h > 0) {
        // the tail points back up the way it came. Far away the star is tiny on the road, so in the sky it keeps a
        // size a child can spot (at least 1% of the screen's height)
        const sr = Math.max(rw * 0.9, this.canvas.height * 0.01), len = sr * 7, tx = x + len * 0.48, ty = y - len * 0.88;
        const g = ctx.createLinearGradient(x, y, tx, ty); g.addColorStop(0, "rgba(255,240,150,0.95)"); g.addColorStop(1, "rgba(255,140,60,0)");
        ctx.strokeStyle = g; ctx.lineWidth = Math.max(1, sr * 0.7); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.fillStyle = "rgba(255,240,150,0.5)"; ctx.beginPath(); ctx.arc(x, y, sr * 1.8, 0, 7); ctx.fill();
        ctx.fillStyle = "#fff6c0"; star(x, y, sr * 1.2, t * 6);
        return;
      }
      const sy = s.p1.screen.y, pulse = 0.85 + 0.15 * Math.sin(t * 6 + s.index);
      ctx.fillStyle = "rgba(255,225,77,0.28)"; ctx.beginPath(); ctx.ellipse(x, sy, rw * 1.5 * pulse, rw * 0.3, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,240,150,0.35)"; ctx.beginPath(); ctx.arc(x, sy - rw * 0.62, rw * 1.05 * pulse, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(160,166,180,0.9)"; ctx.lineWidth = Math.max(1, rw * 0.08); ctx.beginPath(); ctx.ellipse(x, sy, rw * 1.1, rw * 0.2, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = "#ff9d1a"; star(x, sy - rw * 0.62, rw * 0.72 * pulse, Math.sin(t * 2 + s.index) * 0.2);
      ctx.fillStyle = "#ffe14d"; star(x, sy - rw * 0.62, rw * 0.5 * pulse, Math.sin(t * 2 + s.index) * 0.2);
    });
  }

  // 🚀 A rocket on its launch pad beside the road (v1.24). It waits on the pad, then lifts off on a flame and a
  // puff of smoke as the car comes near, and is gone up into the stars by the time the car passes.
  drawRocket(ctx, s, F, n) {
    if (s.p1.camera.z <= this.camDepth) return;
    const sc = s.p1.screen.scale, w = sc * 1200 * F, x = s.p1.screen.x + s.p1.screen.w * s.rocket, yb = s.p1.screen.y, t = this.t;
    if (w < 2 || x + w < 0 || x - w > this.canvas.width) return;
    const lift = rocketLift(n), up = lift * w * 7;
    this.clipped(ctx, s, yb, () => {
      // the pad: a gray deck with a tower
      ctx.fillStyle = "#4a5060"; ctx.fillRect(x - w * 0.6, yb - w * 0.12, w * 1.2, w * 0.12);
      ctx.fillStyle = "#ff3d3d"; ctx.fillRect(x - w * 0.6, yb - w * 0.12, w * 1.2, w * 0.03);
      ctx.fillStyle = "#6a7080"; ctx.fillRect(x + w * 0.42, yb - w * 1.9, w * 0.1, w * 1.8);
      for (let k = 1; k < 6; k++) ctx.fillRect(x + w * 0.3, yb - w * 0.32 * k, w * 0.14, w * 0.03);
      if (lift >= 1) return;
      const ry = yb - w * 0.12 - up;
      if (lift > 0) {
        // smoke on the pad and a flame under the rocket
        ctx.fillStyle = "rgba(230,232,240,0.75)";
        for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(x + k * w * 0.22, yb - w * 0.12, w * (0.22 + 0.08 * Math.sin(t * 9 + k)) * (1 + lift), 0, 7); ctx.fill(); }
        const fl = w * (0.5 + 0.2 * Math.sin(t * 30));
        ctx.fillStyle = "#ff8a00"; ctx.beginPath(); ctx.moveTo(x - w * 0.14, ry); ctx.lineTo(x, ry + fl); ctx.lineTo(x + w * 0.14, ry); ctx.fill();
        ctx.fillStyle = "#ffe14d"; ctx.beginPath(); ctx.moveTo(x - w * 0.07, ry); ctx.lineTo(x, ry + fl * 0.6); ctx.lineTo(x + w * 0.07, ry); ctx.fill();
      }
      // the rocket: white body, red nose and fins, a round window
      ctx.fillStyle = "#ff3d3d";
      ctx.beginPath(); ctx.moveTo(x - w * 0.18, ry); ctx.lineTo(x - w * 0.34, ry); ctx.lineTo(x - w * 0.18, ry - w * 0.4); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + w * 0.18, ry); ctx.lineTo(x + w * 0.34, ry); ctx.lineTo(x + w * 0.18, ry - w * 0.4); ctx.fill();
      ctx.fillStyle = "#f4f6fa"; ctx.fillRect(x - w * 0.18, ry - w * 1.2, w * 0.36, w * 1.2);
      ctx.fillStyle = "#ff3d3d"; ctx.beginPath(); ctx.moveTo(x - w * 0.18, ry - w * 1.2); ctx.quadraticCurveTo(x, ry - w * 1.75, x + w * 0.18, ry - w * 1.2); ctx.fill();
      ctx.fillStyle = "#3cf2ff"; ctx.beginPath(); ctx.arc(x, ry - w * 0.8, w * 0.1, 0, 7); ctx.fill();
    });
  }

  // 🚢 Inside a sunken ship (v1.25): a dark wooden rib every few segments and round windows glowing on both walls.
  drawShipHull(ctx, s, a, b, ha, hb) {
    if (s.index % 3 === 0) {
      ctx.fillStyle = "#3a2414"; const t = Math.max(1, a.w * 0.08);
      ctx.fillRect(a.x - a.w * 1.3, a.y - ha, t, ha); ctx.fillRect(a.x + a.w * 1.3 - t, a.y - ha, t, ha); ctx.fillRect(a.x - a.w * 1.3, a.y - ha, a.w * 2.6, Math.max(1, ha * 0.04));
    }
    if (s.index % 4 === 2 && a.w > 3) {
      for (const side of [-1, 1]) {
        const x1 = a.x + side * a.w * 1.3, x2 = b.x + side * b.w * 1.3, cx = (x1 + x2) / 2, cy = (a.y - ha * 0.55 + b.y - hb * 0.55) / 2;
        const rx = Math.max(1, Math.abs(x1 - x2) * 0.32), ry = Math.max(1, (ha + hb) * 0.07);
        ctx.fillStyle = "#3a2414"; ctx.beginPath(); ctx.ellipse(cx, cy, rx * 1.35, ry * 1.35, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#ffd27a"; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fill();
      }
    }
  }

  // 🌀 A whirlpool (v1.25): dark water swirling down in the middle of one lane, with white foam arms turning round it.
  drawWhirlpool(ctx, s, F) {
    if (s.p1.camera.z <= this.camDepth) return;
    const x = s.p1.screen.x + s.p1.screen.w * s.whirl, y = s.p1.screen.y, rw = s.p1.screen.w * 0.42, t = this.t;
    if (rw < 1.5) return;
    this.clipped(ctx, s, y, () => {
      ctx.fillStyle = "rgba(10,60,110,0.55)"; ctx.beginPath(); ctx.ellipse(x, y, rw * 1.25, rw * 0.32, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#0a3a66"; ctx.beginPath(); ctx.ellipse(x, y, rw * 0.85, rw * 0.22, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#031a33"; ctx.beginPath(); ctx.ellipse(x, y, rw * 0.32, rw * 0.08, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(230,250,255,0.9)"; ctx.lineWidth = Math.max(1, rw * 0.06); ctx.lineCap = "round";
      for (let arm = 0; arm < 3; arm++) {
        ctx.beginPath();
        for (let k = 0; k <= 16; k++) {
          const u = k / 16, a = -t * 3 + arm * Math.PI * 2 / 3 + u * Math.PI * 1.6, r = rw * (1.2 - u * 0.95);
          const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.26;
          k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.stroke();
      }
      ctx.lineCap = "butt";
    });
  }

  // 🐢 A sea turtle (v1.25) swimming across high over the road, flapping its flippers. Only to see.
  drawTurtle(ctx, s, F, n) {
    if (s.p1.camera.z <= this.camDepth) return;
    const sc = s.p1.screen.scale, w = sc * 1900 * F, t = this.t;
    const xo = turtleX(s.turtle, n), x = s.p1.screen.x + s.p1.screen.w * xo, y = s.p1.screen.y - sc * (1400 + 150 * Math.sin(t * 1.5 + s.index)) * F;
    if (w < 2 || x + w < 0 || x - w > this.canvas.width) return;
    const dir = -s.turtle, flap = Math.sin(t * 4 + s.index) * 0.35;
    this.clipped(ctx, s, y + w * 0.4, () => {
      ctx.fillStyle = "#7fd07a";
      for (const [fx, fy, back] of [[0.28, -0.2, 0], [0.28, 0.2, 0], [-0.3, -0.18, 1], [-0.3, 0.18, 1]]) {
        const a = (fy < 0 ? -1 : 1) * (0.6 + (back ? -flap : flap));
        ctx.save(); ctx.translate(x + dir * fx * w, y + fy * w * 0.6); ctx.rotate(dir * a);
        ctx.beginPath(); ctx.ellipse(0, (fy < 0 ? -1 : 1) * w * 0.12, w * (back ? 0.07 : 0.1), w * (back ? 0.12 : 0.2), 0, 0, 7); ctx.fill(); ctx.restore();
      }
      ctx.beginPath(); ctx.ellipse(x + dir * w * 0.5, y, w * 0.13, w * 0.1, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#1d2a1a"; ctx.beginPath(); ctx.arc(x + dir * w * 0.56, y - w * 0.03, Math.max(1, w * 0.025), 0, 7); ctx.fill();
      ctx.fillStyle = "#2f8a3a"; ctx.beginPath(); ctx.ellipse(x, y, w * 0.42, w * 0.3, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#58b84a";
      for (const [hx, hy] of [[0, 0], [-0.2, -0.12], [0.2, -0.12], [-0.2, 0.12], [0.2, 0.12]]) { ctx.beginPath(); ctx.ellipse(x + hx * w, y + hy * w, w * 0.1, w * 0.07, 0, 0, 7); ctx.fill(); }
    });
  }

  // A bubble vent: a round grate on the road with bubbles streaming up out of it.
  drawVent(ctx, s, F) {
    if (s.p1.camera.z <= this.camDepth) return;
    const sc = s.p1.screen.scale, x = s.p1.screen.x + s.p1.screen.w * s.vent, y = s.p1.screen.y, rw = s.p1.screen.w * 0.3, t = this.t;
    if (rw < 1.5) return;
    this.clipped(ctx, s, y, () => {
      ctx.fillStyle = "#1c2a33"; ctx.beginPath(); ctx.ellipse(x, y, rw, rw * 0.22, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "#7fd8ff"; ctx.lineWidth = Math.max(1.5, rw * 0.09); ctx.stroke();
      // v1.63: the bubbles are filled, so a vent far ahead shows, and right before the car they fade out (they were big empty rings all over the view)
      const near = clamp(1.6 - rw / (this.canvas.width * 0.16), 0, 1); if (!near) return;
      ctx.fillStyle = `rgba(191,246,255,${(0.25 * near).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(x, y - rw * 0.5, rw * 0.8, rw * 0.9, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(240,255,255,${(0.95 * near).toFixed(2)})`; ctx.fillStyle = `rgba(191,246,255,${(0.5 * near).toFixed(2)})`;
      for (let k = 0; k < 9; k++) {
        const ph = (t * 0.9 + k / 9) % 1, by = y - ph * sc * 1600 * F, bx = x + Math.sin(t * 3 + k * 2.1) * rw * 0.35, br = Math.max(1.2, sc * (55 + (k % 3) * 30) * F);
        ctx.lineWidth = Math.max(1, br * 0.14); ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill(); ctx.stroke();   // v1.63 the line grows with the bubble: right before the car they were thick white rings
      }
    });
  }

  // The ramp is a striped slope from the road surface up to RAMP_H at its far end.
  // Guardrails on curvy stretches: a silver band on short posts just outside both rumble strips.
  drawRails(ctx, s, F) {
    if (s.p1.camera.z <= this.camDepth || s.p2.camera.z <= this.camDepth) return;
    const a = s.p1.screen, b = s.p2.screen, ha = a.scale * 260 * F, hb = b.scale * 260 * F;
    if (ha < 0.6) return;
    this.clipped(ctx, s, a.y, () => {
      for (const side of [-1, 1]) {
        const xa = a.x + side * a.w * 1.22, xb = b.x + side * b.w * 1.22;
        // 🌉 a bridge's rails are clear blue ice (v1.26)
        if (s.index % 2 === 0) { ctx.fillStyle = s.bridge ? "#5fa8de" : "#6d7480"; ctx.fillRect(xa - ha * 0.12, a.y - ha, ha * 0.24, ha); }
        ctx.fillStyle = s.bridge ? (s.alt ? "#e8f8ff" : "#bfe6fb") : s.alt ? "#e6ebf1" : "#c9d1db";
        quad(ctx, xa, a.y - ha, xb, b.y - hb, xb, b.y - hb * 0.55, xa, a.y - ha * 0.55);
      }
    });
  }

  // Start/finish arch: two poles and a checkered banner over the road.
  /* 💥 v1.48 Last Car Out: the next line, a sign over the road and a red and white stripe on it */
  drawGate(ctx, s, F) {
    const a = s.p1.screen, b = s.p2.screen, sc = a.scale, w = a.w, y = a.y, pw = Math.max(2, sc * 110 * F), ph = sc * 1500 * F, bh = sc * 420 * F, L = a.x - w * 1.12, R = a.x + w * 1.12;
    if (R < 0 || L > this.canvas.width || pw < 1) return;
    this.clipped(ctx, s, y, () => {
      for (let i = 0; i < 12; i++) { const u = -1 + i / 6, v = u + 1 / 6; ctx.fillStyle = i % 2 ? "#ffffff" : "#e8262b"; quad(ctx, a.x + a.w * u, a.y, a.x + a.w * v, a.y, b.x + b.w * v, b.y, b.x + b.w * u, b.y); }
      ctx.fillStyle = "#10142a"; ctx.fillRect(L - pw / 2, y - ph, pw, ph); ctx.fillRect(R - pw / 2, y - ph, pw, ph);
      drawOutSign(ctx, L - pw / 2, y - ph - bh * 0.1, R - L + pw, bh);
    });
  }

  drawArch(ctx, s, F) {
    const sc = s.p1.screen.scale, x = s.p1.screen.x, w = s.p1.screen.w, y = s.p1.screen.y;
    const pw = Math.max(2, sc * 110 * F), ph = sc * 1500 * F, bh = sc * 320 * F, L = x - w * 1.12, R = x + w * 1.12;
    if (R < 0 || L > this.canvas.width || pw < 1) return;
    this.clipped(ctx, s, y, () => {
      ctx.fillStyle = "#e8262b"; ctx.fillRect(L - pw / 2, y - ph, pw, ph); ctx.fillRect(R - pw / 2, y - ph, pw, ph);
      ctx.fillStyle = "#ffd400"; ctx.fillRect(L - pw / 2, y - ph - bh * 0.1, R - L + pw, bh * 1.2);
      const cols = 16, cw = (R - L) / cols;
      for (let i = 0; i < cols; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? "#111" : "#fff"; ctx.fillRect(L + i * cw, y - ph + j * bh / 2, cw + 0.5, bh / 2 + 0.5); }
    });
  }

  drawRamp(ctx, s, e, F) {
    if (s.p1.camera.z <= this.camDepth || e.p2.camera.z <= this.camDepth) return;
    const x1 = s.p1.screen.x, y1 = s.p1.screen.y, w1 = s.p1.screen.w;
    const x2 = e.p2.screen.x, w2 = e.p2.screen.w, y2 = e.p2.screen.y - e.p2.screen.scale * RAMP_H * F;
    this.clipped(ctx, s, y1, () => {
      ctx.fillStyle = "#7a3d00";
      quad(ctx, x1 - w1, y1, x2 - w2, e.p2.screen.y, x2 - w2, y2, x2 - w2, y2);
      quad(ctx, x1 + w1, y1, x2 + w2, e.p2.screen.y, x2 + w2, y2, x2 + w2, y2);
      const bands = 6;
      for (let b = 0; b < bands; b++) {
        const a = b / bands, c = (b + 1) / bands;
        const ya = lerp(y1, y2, a), yc = lerp(y1, y2, c), xa = lerp(x1, x2, a), xc = lerp(x1, x2, c), wa = lerp(w1, w2, a), wc = lerp(w1, w2, c);
        ctx.fillStyle = b % 2 ? "#ffd400" : "#ff3d3d";
        quad(ctx, xa - wa, ya, xa + wa, ya, xc + wc, yc, xc - wc, yc);
      }
      ctx.fillStyle = "#ffffff";
      const xm = lerp(x1, x2, 0.5), ym = lerp(y1, y2, 0.5), wm = lerp(w1, w2, 0.5);
      for (const k of [-0.5, 0, 0.5]) { const cx = xm + wm * k, aw = wm * 0.14; ctx.beginPath(); ctx.moveTo(cx - aw, ym + aw * 0.5); ctx.lineTo(cx, ym - aw * 0.5); ctx.lineTo(cx + aw, ym + aw * 0.5); ctx.lineTo(cx + aw * 0.6, ym + aw * 0.7); ctx.lineTo(cx, ym); ctx.lineTo(cx - aw * 0.6, ym + aw * 0.7); ctx.closePath(); ctx.fill(); }
    });
  }

  /* The road, layer by layer for every visible piece at once (v1.11): all the grass in one path and one fill, then
     the curbs, the road, the edge lines and the lane dashes, instead of one path per piece (about 45 canvas calls a
     piece before). Pieces don't overlap (each starts at the far edge of the one before), so the layers can go in any
     order between pieces. Past 60% of the view (far) there are no curbs, edge lines or dashes: the haze covers them.
     Special pieces (a jump gap, the finish line, underwater ripples) are drawn on top afterwards. The haze is drawn
     last, one rectangle per band of equal strength. */
  drawRoad(ctx, shown, segs, b0, th, W, DRAW_DIST, FAR) {
    const N = segs.length, list = shown.map(n => segs[(b0 + n) % N]);
    const layer = (style, fn) => { ctx.beginPath(); let any = false; for (let k = 0; k < list.length; k++) if (fn(list[k], shown[k] > FAR)) any = true; if (any) { ctx.fillStyle = style; ctx.fill(); } };   // the color is set only when the layer fills, so the drawing test sees what was drawn (v1.26)
    const q = (x1, y1, x2, y2, x3, y3, x4, y4) => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4); ctx.closePath(); };
    layer(th.grass[0], s => { const a = s.p1.screen, b = s.p2.screen; ctx.rect(0, b.y, W, a.y + 1 - b.y); return true; });
    // 🌉 Ice Bridge (v1.26): under a bridge there is no snow, only a deep blue crack in the ice with light ice walls,
    // and the bridge's own side under the road
    // The crack ends in snow on both sides (it filled the whole width at first, and the picture review read it as flat
    // blue tiles): its far wall is a strip of light ice, and the deepest dark sits under the bridge.
    const crack = (u0, u1) => s => {
      if (!s.bridge) return false;
      const { x: x1, y: y1, w: w1 } = s.p1.screen, { x: x2, y: y2, w: w2 } = s.p2.screen;
      for (const side of [-1, 1]) q(x1 + side * w1 * u0, y1 + 1, x1 + side * w1 * u1, y1 + 1, x2 + side * w2 * u1, y2, x2 + side * w2 * u0, y2);
      return true;
    };
    layer("#0f2f5c", crack(0, 4.6));
    layer("#5fa0d8", crack(3.9, 4.6));
    layer("#b9e2fa", crack(4.45, 4.6));
    layer("#06162e", crack(1.2, 2.1));
    layer("#8fd0f5", s => {
      if (!s.bridge) return false;
      const { x: x1, y: y1, w: w1 } = s.p1.screen, { x: x2, y: y2, w: w2 } = s.p2.screen, d1 = w1 * 0.14, d2 = w2 * 0.14;
      q(x1 - w1 * 1.18 - d1, y1 + 1, x1 + w1 * 1.18 + d1, y1 + 1, x2 + w2 * 1.18 + d2, y2, x2 - w2 * 1.18 - d2, y2); return true;
    });
    for (const alt of [0, 1]) layer(th.rumble[alt], (s, far) => {
      if (s.alt !== alt || (far && !s.gap)) return false;
      const { x: x1, y: y1, w: w1 } = s.p1.screen, { x: x2, y: y2, w: w2 } = s.p2.screen, yb = y1 + 1, r1 = w1 / 6, r2 = w2 / 6;
      q(x1 - w1 - r1, yb, x1 - w1 + 1, yb, x2 - w2 + 1, y2, x2 - w2 - r2, y2); q(x1 + w1 + r1, yb, x1 + w1 - 1, yb, x2 + w2 - 1, y2, x2 + w2 + r2, y2); return true;
    });
    layer(th.road[0], s => { if (s.gap) return false; const { x: x1, y: y1, w: w1 } = s.p1.screen, { x: x2, y: y2, w: w2 } = s.p2.screen; q(x1 - w1, y1 + 1, x1 + w1, y1 + 1, x2 + w2, y2, x2 - w2, y2); return true; });
    layer("rgba(255,255,255,0.9)", (s, far) => {
      if (s.gap || s.finish || far) return false;
      const { x: x1, y: y1, w: w1 } = s.p1.screen, { x: x2, y: y2, w: w2 } = s.p2.screen, e1 = w1 * 0.035, e2 = w2 * 0.035;
      q(x1 - w1 + e1, y1, x1 - w1 + 2 * e1, y1, x2 - w2 + 2 * e2, y2, x2 - w2 + e2, y2); q(x1 + w1 - 2 * e1, y1, x1 + w1 - e1, y1, x2 + w2 - e2, y2, x2 + w2 - 2 * e2, y2); return true;
    });
    layer(th.lane, (s, far) => {   // lane dashes: 4 segments on, 8 off (about real spacing)
      if (s.gap || s.finish || far || s.index % 12 >= 4) return false;
      const { x: x1, y: y1, w: w1 } = s.p1.screen, { x: x2, y: y2, w: w2 } = s.p2.screen, l1 = w1 / 32, l2 = w2 / 32;
      for (let lane = 1; lane < LANES; lane++) { const lx1 = x1 - w1 + (2 * w1 * lane) / LANES, lx2 = x2 - w2 + (2 * w2 * lane) / LANES; q(lx1 - l1 / 2, y1, lx1 + l1 / 2, y1, lx2 + l2 / 2, y2, lx2 - l2 / 2, y2); }
      return true;
    });
    for (const s of list) {
      const { x: x1, y: y1, w: w1 } = s.p1.screen, { x: x2, y: y2, w: w2 } = s.p2.screen, yb = y1 + 1, r1 = w1 / 6, r2 = w2 / 6;
      if (s.gap) {
        ctx.fillStyle = "#07080f"; quad(ctx, x1 - w1 - r1, yb, x1 + w1 + r1, yb, x2 + w2 + r2, y2, x2 - w2 - r2, y2);
        ctx.fillStyle = "rgba(60,242,255,0.35)"; quad(ctx, x1 - w1 - r1, yb, x1 - w1 - r1 * 0.5, yb, x2 - w2 - r2 * 0.5, y2, x2 - w2 - r2, y2);
        quad(ctx, x1 + w1 + r1 * 0.5, yb, x1 + w1 + r1, yb, x2 + w2 + r2, y2, x2 + w2 + r2 * 0.5, y2);
        if (s.crater != null && w1 > 2) {
          // 🕳️ Big Crater Jump (v1.24): a wide gray bowl with lit rims, deepest in the middle, far below the road
          const u = s.crater, deep = Math.sin(Math.PI * u), cw1 = w1 * (2.2 + 0.6 * deep), cw2 = w2 * (2.2 + 0.6 * deep);
          ctx.fillStyle = s.index % 2 ? "#565c6b" : "#4c5261"; quad(ctx, x1 - cw1, yb, x1 + cw1, yb, x2 + cw2, y2, x2 - cw2, y2);
          ctx.fillStyle = "#2b2f3a"; quad(ctx, x1 - cw1 * 0.8 * deep, yb, x1 + cw1 * 0.8 * deep, yb, x2 + cw2 * 0.8 * deep, y2, x2 - cw2 * 0.8 * deep, y2);
          ctx.fillStyle = "#07080f"; quad(ctx, x1 - w1 * 0.9 * deep, yb, x1 + w1 * 0.9 * deep, yb, x2 + w2 * 0.9 * deep, y2, x2 - w2 * 0.9 * deep, y2);
          if (u < 0.15 || u > 0.85) { ctx.fillStyle = "#e6e9f0"; quad(ctx, x1 - cw1, yb, x1 + cw1, yb, x2 + cw2, y2, x2 - cw2, y2); }
        }
        continue;
      }
      if (s.finish) for (let c = 0; c < 10; c++) {
        ctx.fillStyle = (c + s.index) % 2 ? "#ffffff" : "#111111";
        const a1 = x1 - w1 + (2 * w1 * c) / 10, b1 = x1 - w1 + (2 * w1 * (c + 1)) / 10, a2 = x2 - w2 + (2 * w2 * c) / 10, b2 = x2 - w2 + (2 * w2 * (c + 1)) / 10;
        quad(ctx, a1, y1, b1, y1, b2, y2, a2, y2);
      }
      if (th.water && s.index % 2 === 0 && w1 > 6) {
        // light ripples from the surface dancing on the road
        const k = 0.5 + 0.5 * Math.sin(this.t * 2.2 + s.index * 0.9), ym = (y1 + y2) / 2, hh = Math.max(1, (y1 - y2) * 0.6);
        ctx.fillStyle = `rgba(210,250,255,${(0.05 + 0.08 * k).toFixed(3)})`;
        for (const j of [0, 1]) { const u = Math.sin(this.t * 0.7 + s.index * 1.7 + j * 2.5) * 0.7; ctx.beginPath(); ctx.ellipse(x1 + w1 * u, ym, w1 * (0.12 + 0.06 * k), hh, 0, 0, 7); ctx.fill(); }
      }
      // on the road surface, piece by piece and in the same order as before v1.11: ice shine, currents, crosswalks,
      // skid marks, puddles and boost pads (scripts/test-draw.mjs checks each one is still painted)
      if (th.ice && !s.finish) {
        // glossy ice: long soft shines down the road (the same on every segment, so no stripes) and twinkling glints
        ctx.fillStyle = "rgba(255,255,255,0.24)";
        quad(ctx, x1 - w1 * 0.6, yb, x1 - w1 * 0.36, yb, x2 - w2 * 0.36, y2, x2 - w2 * 0.6, y2);
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        quad(ctx, x1 + w1 * 0.22, yb, x1 + w1 * 0.34, yb, x2 + w2 * 0.34, y2, x2 + w2 * 0.22, y2);
        if (s.index % 3 === 0 && w1 > 14) {
          const g = Math.sin(this.t * 3 + s.index * 2.3);
          if (g > 0.55) { const gx = x1 + w1 * (((s.index * 0.618) % 1.6) - 0.8), gy = (y1 + y2) / 2, gs = Math.min(10, w1 * 0.02) * (g - 0.4) * 2; ctx.fillStyle = "#ffffff"; quad(ctx, gx - gs, gy, gx, gy - gs * 2.4, gx + gs, gy, gx, gy + gs * 2.4); }
        }
      }
      if (s.current) {
        // a current: a blue sheen with arrows sliding the way it pushes
        ctx.fillStyle = "rgba(60,242,255,0.12)"; quad(ctx, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2);
        if (s.index % 4 === 0) {
          const d = s.current, ph = (this.t * 0.9) % 0.5;
          ctx.fillStyle = "rgba(220,255,255,0.75)";
          for (const base of [-0.75, -0.25, 0.25]) {
            const u = base + d * ph, ax = x1 + w1 * u, bx = x2 + w2 * u, cw = w1 * 0.09, ym = (y1 + y2) / 2;
            if (Math.abs(u) > 0.9) continue;
            ctx.beginPath(); ctx.moveTo(ax - d * cw, y1); ctx.lineTo((ax + bx) / 2 + d * cw, ym); ctx.lineTo(bx - d * cw * (w2 / w1), y2); ctx.lineTo((ax + bx) / 2 + d * cw * 0.2, ym); ctx.closePath(); ctx.fill();
          }
        }
      }
      if (s.crosswalk && w1 > 3) {
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        for (let k = -4; k < 4; k++) { const u1 = (k + 0.15) / 4, u2 = (k + 0.65) / 4; quad(ctx, x1 + w1 * u1, y1, x1 + w1 * u2, y1, x2 + w2 * u2, y2, x2 + w2 * u1, y2); }
      }
      const sk = this.skids?.get(s.index);
      if (sk && w1 > 3 && sk.t <= this.t) {   // 📺 a replay goes back to before the mark was made
        const age = this.t - sk.t; ctx.fillStyle = `rgba(20,20,24,${Math.max(0, 0.45 - age * 0.02).toFixed(3)})`;
        for (const side of [-1, 1]) { const u = sk.x + side * CAR_W * 0.38, m1 = w1 * 0.035, m2 = w2 * 0.035; quad(ctx, x1 + w1 * u - m1, y1, x1 + w1 * u + m1, y1, x2 + w2 * u + m2, y2, x2 + w2 * u - m2, y2); }
      }
      const pud = this.puddles?.get(s.index);
      if (pud !== undefined && w1 > 4) {
        // a puddle: a shiny blue patch on the road
        const px1 = x1 + w1 * pud, px2 = x2 + w2 * pud, pw1 = w1 * 0.22, pw2 = w2 * 0.22;
        ctx.fillStyle = "rgba(90,150,210,0.75)"; quad(ctx, px1 - pw1, y1, px1 + pw1, y1, px2 + pw2, y2, px2 - pw2, y2);
        ctx.fillStyle = "rgba(255,255,255,0.35)"; quad(ctx, px1 - pw1 * 0.5, y1, px1 - pw1 * 0.1, y1, px2 - pw2 * 0.1, y2, px2 - pw2 * 0.5, y2);
      }
      if (s.boost !== null) {
        const bx1 = x1 + w1 * s.boost, bx2 = x2 + w2 * s.boost, bw1 = w1 * 0.3, bw2 = w2 * 0.3;
        ctx.fillStyle = s.index % 2 ? "#ffd400" : "#ff7a00";
        quad(ctx, bx1 - bw1, y1, bx1 + bw1, y1, bx2 + bw2, y2, bx2 - bw2, y2);
        ctx.fillStyle = s.index % 2 ? "#fff6a8" : "#ffb347";
        quad(ctx, bx1 - bw1 * 0.15, y1, bx1 + bw1 * 0.15, y1, bx2 + bw2 * 0.15, y2, bx2 - bw2 * 0.15, y2);
      }
    }
    // haze: up to half by 70% of the view, then nearly solid over the last 15%, so the far end of the road fades into
    // the distance instead of ending in a hard stub (v1.11). Pieces of nearly equal haze share one rectangle.
    ctx.fillStyle = th.haze || (th.haze = shade(th.sky[1], 0.18));
    let band = -1, top = 0, bot = 0;
    const flush = () => { if (band > 0 && bot > top) { ctx.globalAlpha = band / 50; ctx.fillRect(0, top, W, bot - top); } };
    for (let k = 0; k < list.length; k++) {
      const u = shown[k] / DRAW_DIST; if (u <= 0.3) continue;
      const al = u < 0.85 ? Math.min(0.5, (u - 0.3) * 0.75) : 0.5 + (u - 0.85) / 0.15 * 0.45, b = Math.round(al * 50);
      const y1 = list[k].p1.screen.y, y2 = list[k].p2.screen.y;
      if (b !== band || Math.abs(y1 - top) > 1) { flush(); band = b; bot = y1; }   // a new band, or a piece that doesn't join on
      top = y2;
    }
    flush(); ctx.globalAlpha = 1;
  }
}
