// 🧸 Toy Track World race: the Next Gen engine. It talks to the rest of the game exactly like the classic Race
// (setup / update / render / hud / useNitro / usePower / input / player / rivals), so the menus, HUD, cups,
// bosses, Time Trials and the race simulators all work unchanged. Physics only: no 3D library in here.
// The 3D picture comes from ./view.js, which the game loads the first time a toy race starts (this.view).
//
// How it drives: cars follow the plastic track by distance (dist) with a sideways position (x). Walls keep you
// on the track (bumping them slows you), curves push you outward (banking helps), hills and loops speed you up
// going down and slow you going up. A loop needs speed: too slow at the top and you fall off, and a friendly toy
// hand puts you back. Jumps fly over gaps; too slow and you drop in (the hand again). Booster stations fling you.
import { RIVALS, PHYSICS, diffOf, MPH } from "../data.js";
import { KICK, POWER_WORD, BASE_MAX, rivalBase, rubberBand, rng, strSeed, stepK, trackBonus, bonusWord, bumpKeep, curveShare, TOY_CURVE, lapTop } from "../physics-common.js";
import { SIZE3D, lift3d, paceFor, sizeIn3d, twistOf } from "../crazy.js";
import { bossPace } from "../boss-crazy.js";
import { BALLOONS, BLOCKS, EGGS, VINES, buildToyTrack, sampleAt, trainRolling, DS, LIMIT, BIG, RAINBOW, CLOUD, VINE, MUD, LOGS, rainbowX, windAt, mudAt, swingAt, limitAt, herdAt, strollAt } from "./track.js";
import { honk, tickHonks } from "../horn.js";
import { startPet, tickPet } from "../pet.js";
import { startDare, tickDare } from "../hats.js";
import { dropScoop, iceStats, startIce, tickIce, wallTouch } from "../icecream.js";
import { bearStops } from "./bears.js";
import { weekBase } from "../rival-week.js";
import { STUNT, addFlip, atFinish, landing, landWord, turnFlip } from "../stunt.js";
import { raceStickers } from "../book.js";
import { wildOf } from "../rare.js";
import { Tape } from "../replay.js";
import { tickKnock, rivalPick, rivalPace, isOut, isLast } from "../knock.js";
import { TRUCK_PICK, TRUCK_SLOW, startChase, truckSpeed, truckLane, bumpTruck, tickChase } from "../chase.js";

export const V0 = 26;            // toy-world speed of a starter car (track units per second)
const G = 30;                    // gravity
// v1.64 how much quicker rivals speed up in a crazy race. At 1 they were 60 to 140 behind after 12 of the 26 seconds, so their pace number did nothing (scripts/probes/toy-pace.mjs)
export const CRAZY_ACC = 2.5;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

export class ToyRace {
  constructor(canvas, hooks) {
    this.canvas = canvas; this.view = null;
    this.tape = new Tape("toy");   // 📺 v1.39 the race's last seconds, for the replay (src/replay.js)
    this.hooks = Object.assign(Object.create(hooks), { sfx: n => { this.tape.sound(this, n); hooks.sfx(n); } });
    this.input = { left: false, right: false }; this.t = 0; this.popups = []; this.fx = []; this.shake = 0;
  }

  setup(track, mode, car, stats, opts = {}) {
    const Q = this.crazy = mode === "race" ? twistOf(opts.crazy) : null; this.rivalSize = sizeIn3d(Q?.rival); this.mySize = this.rivalSize > 1 ? SIZE3D.beside : sizeIn3d(Q?.me);   // v1.64 a crazy race (src/crazy.js)
    if (Q?.fill) stats = { ...stats, nitroFill: stats.nitroFill * Q.fill };
    if (opts.ice) stats = iceStats(stats, track);   // 🧸 v1.83 the teddy run (src/icecream.js)
    const T = this.T = buildToyTrack(track, Q?.road);
    this.track = track; this.mode = mode; this.stats = stats; this.home = opts.ice ? 1 : trackBonus(car, track); this.bonusWord = opts.ice ? null : bonusWord(car, track);   // 🏠 v1.11, ⚡🛞💪 v1.21: the home bonus and the track's kind
    this.phys = PHYSICS[track.world] || PHYSICS.toy;
    this.diff = diffOf(opts.diff);
    this.assist = Math.max(this.diff.assist, opts.helper || 0); this.pull = opts.helper || 0;
    // 🎢 a Stunt Show run (src/stunt.js): alone, scored on stunts, with no Auto Steer (the player does the stunts)
    this.stunt = !!opts.stunt; this.points = 0; this.flips = 0; this.wobbles = 0;
    this.bookOpts = { boss: opts.boss || null, rare: opts.rare || null };   // 📖 v1.38: what the finish tells the sticker book
    this.autoLvl = mode === "race" && !this.stunt && !opts.ice ? (opts.autoSteer || 0) : 0; this.autoTarget = null;
    for (const c of T.coins) c.taken = false;
    for (const b of T.boxes) b.until = [0, 0, 0];
    for (const b of T.blocks || []) { b.hitAt = -99; b.dir = 0; b.v = 0; }
    this.power = null; this.shieldT = 0; this.magnetT = 0; this.hooks.onPower?.(null);
    this.state = mode === "demo" ? "demo" : "countdown"; this.count = 3.6; this.raceTime = 0; this.wonAt = null;
    this.finishDist = track.laps * T.L;
    this.nitro = Math.min(1, 0.35 + (stats.startNitro || 0)); this.nitroT = 0; this.boostT = 0; this.kickT = 0; this.wallCD = 0; this.bumpCD = 0;
    this.coins = 0; this.popups = []; this.fx = []; this.order = []; this.honks = []; this.hornAt = undefined;
    this.steerIn = 0; this.drafting = false; this.draftShown = false;
    this.runStats = { stunts: 0, turbos: 0, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0, bounces: 0, rainbows: 0, swings: 0, muds: 0, smashes: 0, pops: 0, eggs: 0 };
    this.lastRainbow = null; this.onRainbow = false; this.wind = 0; this.bounceAt = null; this.lastMud = null; this.inMud = false;
    const slot = k => ({ dist: -(Math.floor(k / 2) + 1) * 5 * Math.max(1, this.rivalSize * 0.8), x: k % 2 ? 1.7 : -1.7 });
    this.player = { isPlayer: true, def: car, speed: mode === "demo" ? V0 * 1.2 : 0, finished: false, air: 0, vy: 0, airT: 0, fly: false, fallT: 0, landV: 0, landN: 0, flipA: 0, flipTo: 0, vine: -1, vineFrom: 0, swung: false, ...slot(5),
      get offset() { return this.x / LIMIT; } };   // the classic engine's -1..1 across the road, for the race bot
    this.raceSeq = (this.raceSeq || 0) + 1; this.rand = rng(strSeed(track.id) * 97 + this.raceSeq);
    this.luck = rng(strSeed(track.id) * 131 + this.raceSeq + 7);   // power-up picks and boss Turbo timing (v1.11)
    const d = opts.knock ? opts.knock.diff : track.diff;
    this.rivals = RIVALS.map((def, i) => ({ def, ...slot(i), speed: mode === "demo" ? V0 : 0, lane: slot(i).x, laneT: 1 + i, knockT: 0, finished: false, air: 0,
      base: V0 * rivalBase(d, i) * this.phys.rival * (mode === "demo" ? 0.8 : this.diff.rival) }));
    // a crazy race is a close one: the fastest rival drives at a share of this car's own top speed (v1.65: slower than the track's own too, when the car is. They speed up so much sooner here that the Wind-Up lost every second race on Cloud Bounce at any number), the others in step behind it
    if (Q && !opts.knock && !opts.chase) { const up = Math.max(0.8, lapTop(stats) / BASE_MAX * V0 * (this.home || 1) * (paceFor(Q, track.world) + lift3d(stats, Q.road, this.phys.wild ? this.home || 1 : 0)) / this.rivals[0].base); for (const c of this.rivals) c.base *= up; }
    if (opts.boss) this.rivals = [{ def: opts.boss.def, name: opts.boss.name, ...slot(4), speed: 0, lane: slot(4).x, laneT: 2, knockT: 0, finished: false, air: 0,
      base: Q ? lapTop(stats) / BASE_MAX * V0 * (this.home || 1) * (bossPace(opts.boss.id, Q.id) + lift3d(stats, Q.road, this.phys.wild ? this.home || 1 : 0)) : V0 * opts.boss.speed * this.diff.rival * this.phys.rival, boss: true, btT: 5, bt: 0 }];   // v1.73 as in the classic engine
    this.knock = opts.knock ? { n: 0, pick: rivalPick(opts.knock.diff) } : null;   // 💥 v1.48 Last Car Out (src/knock.js)
    startChase(this, opts, 1, V0 * this.phys.rival, { x: 0, lane: 0 }, car);   // 🚚 v1.49 the Coin Truck (src/chase.js)
    this.trial = !!opts.trial; this.ghost = opts.ghost || null; this.rec = { d: [], o: [], a: [] }; this.recT = 0;
    this.ghostDef = { ...car, body: "#cfefff", accent: "#ffffff", rainbow: false, shiny: false, stamps: [], roof: null, rims: null, dirt: 0, pet: "", hat: "" };
    if (this.trial || this.stunt || opts.ice) this.rivals = [];
    // 🎯 the rival of the week (src/rival-week.js): a little faster for every time the player beat them this week, but
    // never past the player's own top speed
    const wk = mode === "race" && !opts.boss && !this.trial && opts.weekRival, wr = wk && this.rivals[wk.i];
    if (wr) { wr.base = weekBase(wr.base, wk.boost, lapTop(stats) / BASE_MAX * V0 * (this.home || 1)); wr.week = true; }
    // the start grid faces (src/faces.js): only a picture, never part of the race
    this.rivals.forEach((c, i) => { c.mood = mode === "race" && !opts.boss && !this.trial && opts.moods ? opts.moods[i] || "ready" : null; });
    if (mode === "demo") this.player.dist = 2;
    this.prevIdx = sampleAt(T, this.player.dist);
    this.lastPad = null; this.stompAt = 0;
    startPet(this); startDare(this, mode === "race" && !opts.boss && !this.trial && !this.stunt && !opts.ice ? opts.dare : null);   // 🎩 v1.60
    startIce(this, mode === "race" && opts.ice, 0, opts.ice ? bearStops(T) : null);   // 🧸 v1.83
    this.bringFriend(mode === "race" ? opts.rare : null);   // 🌴 v1.45
    this.tape.start(this);
    this.view?.reset?.(this);
  }

  /* 🌴 v1.45 the jungle's rare friend in this race (src/rare.js picks it). Only a picture and a tune: it changes nothing */
  bringFriend(id) { const f = this.T.stroll && wildOf(id); this.rare = f ? { f } : null; this.rareTold = false; }
  ghostAt(time) {
    const g = this.ghost; if (!g || !g.d?.length) return null;
    const f = Math.max(0, time / 0.1 - 1), i = Math.floor(f), k = f - i;
    if (i >= g.d.length - 1) return null;
    return { dist: lerp(g.d[i], g.d[i + 1], k), x: lerp(g.o[i], g.o[i + 1], k), air: lerp(g.a?.[i] || 0, g.a?.[i + 1] || 0, k) };
  }
  popup(text, color = "#fff") { if (this.ice) this.tape.drop(this); const x = (Math.random() - 0.5) * 0.2, q = { text, color, age: 0, x }; if (this.ice) { const d = this.player.dist, s = this.ice.stops.reduce((a, b) => Math.abs(b.at - d) < Math.abs(a.at - d) ? b : a); q.x = -0.2 * s.side; q.box = true; } this.popups.push(q); }   // 🧸 one word at a time in a teddy run, as in the other jobs, and on the side of the road with no teddy (YAY! lay over the one in the air)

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
  honk() { return honk(this, V0); }   // 📯 rivals within about a second of driving honk back
  useNitro() {
    // 🎢 in a Stunt Show the Turbo button in the air starts one more flip (each tap one flip, done one after another)
    const p = this.player;
    if (this.stunt && this.state === "race" && !p.finished && p.fly && p.fallT <= 0) {
      if (addFlip(p)) this.hooks.sfx("jump");
      return true;
    }
    if (this.state !== "race" || this.player.finished || this.nitro < 1) return false;
    this.nitro = 0; this.nitroT = this.nitroFull = this.stats.nitroTime; this.hooks.sfx("nitro"); this.runStats.turbos++; this.popup("TURBO!", "#ffd400"); return true;
  }
  topSpeed() { const S = this.stats; return S.maxSpeed / BASE_MAX * V0 * (this.home || 1); }

  /* Auto Steer (the same research as everywhere): stay in the middle, later grab coins and boxes, later use Turbo */
  autoSteer(i) {
    const L = this.autoLvl, T = this.T, p = this.player;
    let target = 0;
    if (L >= 26) for (let k = 4; k < 60; k++) { const cs = T.coinsAt.get((i + k) % T.N); const c = cs && cs.find(c => !c.taken && !c.air); if (c) { target = c.x; break; } }
    if (L >= 46 && !this.power) for (let k = 4; k < 60; k++) { const b = T.boxAt.get((i + k) % T.N); if (b) { target = b.xs[1]; break; } }
    if (L >= 86) { if (this.nitro >= 1) this.useNitro(); if (this.power) this.usePower(); }
    this.autoTarget = target / LIMIT;
    return clamp((target - p.x) * (0.6 + L / 60) + T.k[i] * p.speed * 0.6 * (L / 100), -1, 1);
  }

  update(dt) { this.step(dt); tickIce(this, 1, dt); tickPet(this, dt); tickDare(this); this.tape.add(this); }
  step(dt) {
    this.t += dt;
    const p = this.player, S = this.stats, h = this.hooks, T = this.T, N = T.N;
    tickHonks(this, dt);
    for (const q of this.popups) q.age += dt;
    this.popups = this.popups.filter(q => q.age < 1);
    this.shake = Math.max(0, this.shake - dt);
    if (this.state === "countdown") {
      const before = Math.ceil(this.count - 0.6); this.count -= dt; const now = Math.ceil(this.count - 0.6);
      if (now !== before && now > 0) h.sfx("beep");
      if (this.count <= 0.6) { this.state = "race"; h.sfx("go"); if (this.bonusWord && this.mode === "race") this.popup(this.bonusWord, "#ffd400"); }
      h.engine(0.05, false); return;
    }
    const racing = this.state === "race";
    if (racing) this.raceTime += dt;
    const auto = this.state === "demo" || p.finished;
    let i = sampleAt(T, p.dist);
    const fast = this.nitroT > 0 || this.boostT > 0;

    // 🖐️ fell off a loop or into a gap: the toy hand lifts the car back onto the track
    if (p.fallT > 0) {
      p.fallT -= dt; p.air -= 14 * dt;
      if (p.fallT <= 0) { p.dist = p.backTo; p.x = 0; p.air = 0; p.vy = 0; p.fly = false; p.vine = -1; p.speed = V0 * 0.7; this.prevIdx = sampleAt(T, p.dist); this.popup("BACK ON TRACK!", "#ffffff"); this.fx.push({ type: "hand", t: this.t }); }
      this.tickRivals(dt); this.timers(dt, racing, p); return;
    }

    // steering
    let steer = auto ? clamp(-p.x * 0.6 + T.k[i] * p.speed * 0.25, -1, 1) : !this.input.left && !this.input.right && Number.isFinite(this.input.axis) ? this.input.axis : (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    this.autoTarget = null;
    if (!auto && steer === 0 && this.autoLvl > 0 && racing) steer = this.autoSteer(i) * (0.15 + 0.85 * this.autoLvl / 100);
    this.steerVis = lerp(this.steerVis || 0, steer, Math.min(1, dt * 10));
    // the same 0.1 s ease-in on the buttons as the classic road (v1.11), so a tap is a nudge, not a jerk
    this.steerIn += (steer - this.steerIn) * (auto ? 1 : Math.min(1, dt / 0.1));

    // 💨 drafting, like the classic road (v1.11): right behind another car for 0.4 s gives a little extra speed
    const behind = racing && !p.finished && !p.fly && this.rivals.some(c => { const g = c.dist - p.dist; return g > 3 && g < 18 && Math.abs(c.x - p.x) < 1.6 && !(c.air > 0.3); });
    p.draftT = behind ? (p.draftT || 0) + dt : 0;
    const was = this.drafting; this.drafting = p.draftT >= 0.4 && !fast && !auto;
    if (this.drafting && !was) { h.sfx("draft"); if (!this.draftShown && this.raceTime > 1.2) { this.draftShown = true; this.popup("💨 DRAFT!", "#dff6ff"); } }

    // ☁️ v1.29 on a rainbow: more top speed and a quicker pick-up while the car stays on the band (Rainbow Shine adds more)
    const rb = !auto && !p.fly && (T.flag[i] & 8) ? T.rainbows.find(r => { const s = p.dist % T.L; return s >= r.s0 && s <= r.s1; }) : null;
    const onRb = !!rb && Math.abs(p.x - rainbowX(rb, p.dist % T.L)) < RAINBOW.half;
    if (onRb && racing && !p.finished) {
      const key = T.rainbows.indexOf(rb) + ":" + Math.floor(p.dist / T.L);
      if (key !== this.lastRainbow) { this.lastRainbow = key; this.runStats.rainbows++; h.sfx("boost"); this.popup("🌟 RAINBOW!", "#ff8ad8"); }
    }
    this.onRainbow = onRb;
    // 🦕 M8 in the mud: less top speed, and a fast car drops to it quickly. A Tough car feels half of it, a shield all of it away
    const mud = !auto && !p.fly && this.shieldT <= 0 && (T.flag[i] & 64) ? mudAt(T, p.dist, p.x) : null, mudKeep = mud && !S.mudder ? 1 - (1 - bumpKeep(MUD.top, S)) * (1 - (S.mudFlaps || 0)) : 1;   // (Mud Flaps research: less still)
    if (mud && racing) { const key = mud.id + ":" + Math.floor(p.dist / T.L); if (key !== this.lastMud) { this.lastMud = key; this.runStats.muds++; if (S.mudder) { this.kickT = Math.max(this.kickT, S.mudder); p.speed = Math.max(p.speed, this.topSpeed() * (1 + KICK)); h.sfx("boost"); this.fx.push({ type: "boost", t: this.t }); this.popup("🐷 ZOOM!", "#ffe14d"); }   // 🐷 the Jungle Jeep's power (v1.43)
      else { h.sfx("land"); this.popup("SPLAT!", "#ffb066"); } } }
    this.inMud = !!mud;
    // speed: engine up to top speed, gravity along the track (downhill and loop-down speed you up)
    // 🎈 a special car's kick (v1.30, the Cloud Puff): more top speed on top of any boost, like the classic engine's
    const kick = !auto && this.kickT > 0;
    const top = auto ? V0 * (p.finished ? 0.8 : 1.2) : (this.topSpeed() + (S.curveTop || 0) * curveShare(T.k[i] * TOY_CURVE) / BASE_MAX * V0 * (this.home || 1)) * (fast ? 1.25 : 1) * (kick ? 1 + KICK : 1) * (this.drafting ? 1.06 : 1) * (onRb ? RAINBOW.top + (S.rainbowShine || 0) : 1) * mudKeep;
    // the Wind-Up Motor speeds up a car on Toy tracks, the Sky Engine in Cloud Kingdom
    const acc = S.accel / BASE_MAX * V0 * (this.phys.sky ? S.skyEngine || 1 : this.phys.wild ? S.jungleEngine || 1 : S.windUp || 1) * (this.home || 1) * (this.drafting ? 1.3 : 1) * (onRb ? RAINBOW.acc : 1);
    if (p.speed < top) p.speed = Math.min(top, p.speed + acc * (fast || kick ? 3 : 1) * dt);
    else p.speed = Math.max(top, p.speed - V0 * (mud && !S.mudder ? MUD.drag * S.tough * (1 - (S.mudFlaps || 0)) : 0.5) * dt);
    if (!p.fly) p.speed = Math.max(V0 * 0.15, p.speed - G * T.fy[i] * dt);

    const inLoop = T.flag[i] & 1;
    if (inLoop && !p.fly && !auto) {
      // a loop: at the top you need enough speed to stay on (Loop Grip research helps)
      const need = -G * T.uy[i] * (1 - (S.loopGrip || 0));
      if (p.speed * p.speed / T.R < need) {
        const lp = T.loops.find(l => p.dist % T.L >= l.s0 - 1 && p.dist % T.L <= l.s1 + 1);
        this.fall(lp ? p.dist - (p.dist % T.L) + (lp.end ?? lp.s1) + 4 : p.dist + 20, "OOPS! TOO SLOW!");   // 🎢 after the whole double loop
        this.timers(dt, racing, p); return;
      }
    }

    // sideways: steer, get pushed outward on curves (banking pushes back), bump the walls
    const sp = clamp(p.speed / V0, 0, 2.4);
    const help = this.assist;
    p.x += this.steerIn * dt * 3.2 * (auto ? 1.2 : S.handling) * (p.fly ? 0.55 * (S.airCtl || 1) : 1) * Math.min(1, 0.4 + sp * 0.5);
    if (!p.fly && !auto) p.x -= (p.speed * p.speed * T.k[i] - G * Math.sin(T.bank[i])) * 0.055 * (1 - S.grip) * (S.slide || 1) * (1 - 0.25 * help) * dt;   // ⚡🛞 slide: the car's trait
    if (!auto && steer === 0 && this.pull > 0 && Math.abs(p.x) > LIMIT * (0.8 - 0.15 * this.pull)) p.x -= Math.sign(p.x) * dt * (1.2 + 1.6 * this.pull);
    // ☁️ v1.29 wind pushes the car sideways, a little less in the air (Wind Shield pushes back)
    const wind = !auto && (T.flag[i] & 32) ? windAt(T, p.dist) : 0;
    if (wind) p.x += wind * (1 - (S.windShield || 0)) * (p.fly ? 0.7 : 1) * dt;
    this.wind = wind;
    // 🪵 v1.43 on a log bridge the logs are the walls (a car in the air flies over them)
    const lim = p.fly ? LIMIT : limitAt(T, p.dist);
    if (Math.abs(p.x) > lim) {
      p.x = Math.sign(p.x) * lim;
      if (!auto && this.wallCD <= 0) {
        if (this.shieldT <= 0) p.speed *= bumpKeep(1 - (lim < LIMIT ? LOGS.bump * (1 - (S.logRollers || 0)) : 0.1) * (1 - (S.wallBumper || 0)), S);
        if (racing && !p.fly && this.shieldT <= 0) wallTouch(this);   // 🧸
        this.wallCD = 0.35; h.sfx("bump"); this.fx.push({ type: "spark", dist: p.dist, x: p.x, t: this.t });
      }
    }
    p.dist += p.speed * dt;

    // jumps: launch at the start of a gap, fly, land after it (or drop in and get the hand)
    const j = sampleAt(T, p.dist);
    if (!p.fly && (T.flag[j] & 2) && !(T.flag[i] & 2)) { p.fly = true; p.air = 0.01; p.airT = 0; p.y0 = T.py[i]; p.bigJump = T.gaps.some(g => g.big && j >= g.i0 && j <= g.i1); h.sfx("jump");
      p.vy = p.bigJump ? clamp(p.speed * BIG.kick + 2.5, BIG.vy[0], BIG.vy[1]) : p.speed * Math.max(0.12, T.fy[i]) * 1.4 + 2; }
    if (p.vine >= 0) {   // 🦕 on a vine: up and down in one arc of a fixed length, held in its lane, then a landing like a jump's
      const u = swingAt(p); p.airT += dt; p.air = Math.max(0.01, VINE.high * Math.sin(Math.PI * u)); p.vy = VINE.high * Math.PI * Math.cos(Math.PI * u) * p.speed / VINE.reach;
      if (u >= 1) { p.vine = -1; p.swung = true; this.land(); }
    }
    else if (p.fly) {
      p.air = p.air + p.vy * dt - 0.5 * G * dt * dt + (T.py[i] - T.py[j]);   // height above the track below us (exact
      p.vy -= G * dt; p.airT += dt;                                             // for any step size, v1.11)
      turnFlip(p, dt);   // 🎢 a flip turns over
      if (p.air <= 0 && !(T.flag[j] & 2)) this.land();
      else if (p.air < -5 && (T.flag[j] & 2)) {
        const g = T.gaps.find(g => p.dist % T.L >= g.s0 - 2 && p.dist % T.L <= g.s1 + 2);
        this.fall(g ? p.dist - (p.dist % T.L) + g.s1 + 6 : p.dist + 20, "OOPS! INTO THE GAP!"); this.timers(dt, racing, p); return;
      }
    }

    // everything we drove over this frame
    let k = this.prevIdx, guard = 0;
    if ((((j - k) % N) + N) % N > N / 2) k = j;   // moved backwards (a bump): nothing new was driven over
    while (k !== j && guard++ < 60) { k = (k + 1) % N; this.touch(k); }
    this.prevIdx = j;

    // 🚆 the toy train whistles when it starts to roll beside the track
    if (T.train) { const go = racing && trainRolling(T, p.dist); if (go && !this.trainGo) h.sfx("toot"); this.trainGo = go; }
    // 👣 the herd's feet drum while it runs beside the car
    if (T.herd) { const go = racing && herdAt(T, p.dist).going; if (go && !(this.t < this.stompAt)) { this.stompAt = this.t + 0.32; h.sfx("stomp"); } }
    // 🌴 the rare friend starts to run: a little tune once a race
    if (this.rare && racing && !this.rareTold && strollAt(T, p.dist).going) { this.rareTold = true; h.sfx("friend"); }

    this.tickRivals(dt);
    this.timers(dt, racing, p);

    if (racing && !p.finished && (tickKnock(this) || tickChase(this) || !this.chase && p.dist >= this.finishDist)) {
      // 🎢 a jump still in the air at the finish line scores what it has done so far (its air and each whole flip)
      if (this.stunt && p.fly && p.fallT <= 0) { const L = atFinish(p); if (L.points) { this.points += L.points; this.popup((L.flips ? "FLIP! " : "") + "+" + L.points, "#ffd400"); } }
      p.finished = true; this.state = "done"; this.order.push(p);
      const rest = this.rivals.filter(c => !c.finished).sort((a, b) => b.dist - a.dist);
      const standings = [...this.order, ...rest].map(r => r === p ? 0 : this.rivals.indexOf(r) + 1);
      h.onFinish({ place: this.order.length, behind: this.wonAt == null ? 0 : this.raceTime - this.wonAt, coins: this.coins, time: this.raceTime, stats: this.runStats, standings, bumps: this.chase?.bumps, rec: this.trial ? this.rec : null, points: this.stunt ? this.points : undefined, served: this.ice?.served, dropped: this.ice?.dropped, flips: this.flips, wobbles: this.wobbles, seen: raceStickers(this.track, this.bookOpts) });
    }
    h.engine(p.speed / V0, fast);
  }

  timers(dt, racing, p) {
    if (this.trial && racing && !p.finished) {
      this.recT += dt;
      while (this.recT >= 0.1) { this.recT -= 0.1; this.rec.d.push(Math.round(p.dist * 10) / 10); this.rec.o.push(Math.round(p.x * 100) / 100); this.rec.a.push(Math.round(Math.max(0, p.air) * 10) / 10); }
    }
    if (this.fx.length > 30) this.fx.splice(0, this.fx.length - 30);
    if (racing && !p.finished) this.nitro = Math.min(1, this.nitro + this.stats.nitroFill * dt);
    this.nitroT -= dt; this.boostT -= dt; this.kickT -= dt; this.wallCD -= dt; this.bumpCD -= dt; this.shieldT -= dt; this.magnetT -= dt;
  }

  fall(backTo, text) {
    const p = this.player;
    p.fallT = 1.4; p.backTo = backTo; p.fly = false; p.vine = -1; p.flipA = p.flipTo = 0; dropScoop(this); this.hooks.sfx("bonk"); this.popup(text, "#ffffff"); this.shake = 0.3; this.fx.push({ type: "fall", t: this.t });
  }

  land() {
    const p = this.player; p.landV = Math.max(0, -p.vy); p.landN = (p.landN || 0) + 1; p.fly = false; p.air = 0; p.vy = 0;
    if (this.state === "demo" || p.finished) { p.flipA = p.flipTo = 0; return; }
    this.hooks.sfx("land"); this.shake = Math.max(this.shake, 0.15);
    let wobble = false;
    if (this.stunt) {   // 🎢 points for the air time and each whole flip; landing mid-flip wobbles (one popup, not two)
      const L = landing(p.airT, p.flipA, p.flipTo); p.flipA = p.flipTo = 0; wobble = L.wobble;
      this.points += L.points; this.flips += L.flips; this.wobbles += wobble;
      if (L.wobble) { p.speed *= STUNT.wobble; this.shake = 0.3; }
      const w = landWord(L); if (w) this.popup(...w);
    }
    if (p.airT > 0.35) {
      this.coins += 3; this.runStats.stunts++;
      if (!wobble) { this.boostT = Math.max(this.boostT, 0.9 * (p.cloud ? this.stats.cloudBoost || 1 : p.swung ? this.stats.vineSprings || 1 : 1)); this.nitro = Math.min(1, this.nitro + 0.1); }
      if (p.swung && this.T.road === "vines") this.kickT = Math.max(this.kickT, VINES.kick);   // 🪢 v1.66 on a Vine road a swing is a push too
      // 🎈 the Cloud Puff's power (v1.30): a Cloud Kingdom landing flings it like a booster (its popup in place of
      // the jump's, so two words never stack)
      const zoom = !wobble && this.stats.zoom && this.phys.sky;
      if (zoom) {
        p.speed = Math.max(p.speed, this.topSpeed() * 1.3); this.boostT = Math.max(this.boostT, 1.4); this.kickT = Math.max(this.kickT, this.stats.zoom);
        this.fx.push({ type: "boost", t: this.t }); if (!this.stunt) this.popup("🎈 ZOOM!", "#ff9ad5");
      }
      else if (!this.stunt) this.popup(p.bigJump ? "📦 MEGA JUMP!" : ["BIG JUMP!", "AIR TIME!", "WHOOSH!", "AWESOME!"][Math.floor(Math.random() * 4)], "#5be36a");
    }
    p.bigJump = false; p.cloud = false; p.swung = false;
  }
  /* ☁️ v1.29 a bouncy cloud throws the car up (a ceiling on the launch: never above CLOUD.vy[1]) */
  bounce(cl) {
    const p = this.player; this.tape.mark(this, this, "bounceAt", { id: cl.id, t: this.t });   // which cloud, and when (the picture squashes it)
    p.fly = true; p.air = 0.01; p.airT = 0; p.cloud = true; p.bigJump = false;
    p.vy = Math.min(clamp(CLOUD.base + p.speed * CLOUD.kick, CLOUD.vy[0], CLOUD.vy[1]), CLOUD.reach * G / (2 * Math.max(1, p.speed)));
    if (this.T.road !== "pillows") this.runStats.bounces++;   // (Cloud Kingdom's own clouds count in a crazy race too)
     this.hooks.sfx("jump"); this.popup("BOING!", "#ffffff");
  }

  /* 🦕 M8 a vine picks the car up (which one, and where from: the picture draws the vine to the car) */
  grab(v) {
    const p = this.player; p.vine = v.id; p.vineFrom = p.dist; p.fly = true; p.air = 0.01; p.airT = 0; p.cloud = false; p.bigJump = false;
    this.runStats.swings++; this.hooks.sfx("jump");   // no word: it lay over the ring at the moment to look at it
  }

  touch(k) {
    const p = this.player, S = this.stats, T = this.T, h = this.hooks;
    if (this.state === "demo" || p.finished) return;
    if (T.flag[k] & 4) {
      const pad = T.boosts.find(b => k * DS >= b.s0 - 1 && k * DS <= b.s1 + 1), key = (pad ? pad.id : -1) + ":" + Math.floor(p.dist / T.L);
      p.speed = Math.max(p.speed, this.topSpeed() * 1.3 * (S.boosterTune || 1));
      this.boostT = Math.max(this.boostT, 1.4 * (S.boosterTune || 1));
      if (key !== this.lastPad) { this.lastPad = key; this.runStats.pads++; h.sfx("boost"); this.popup("BOOSTER!", "#3cf2ff"); this.fx.push({ type: "boost", t: this.t }); }
    }
    // ☁️ a bouncy cloud under the car (in its lane, on the ground)
    if ((T.flag[k] & 16) && !p.fly && p.air <= 0 && p.fallT <= 0) {
      // the cloud in the car's lane (🔧 v1.33: a built cloud piece is three side by side, one in each lane)
      const cl = T.clouds.find(c => k * DS >= c.s0 - 0.5 && k * DS <= c.s1 + 0.5 && Math.abs(p.x - c.x) < CLOUD.half);
      if (cl) this.bounce(cl);
    }
    // 🦕 a vine in the car's lane
    if ((T.flag[k] & 128) && !p.fly && p.fallT <= 0) { const v = T.vines.find(v => k * DS >= v.s0 - 0.5 && k * DS <= v.s1 + 0.5 && Math.abs(p.x - v.x) < VINE.half + (S.vineCatcher || 0)); if (v) this.grab(v); }
    const lp = T.loopEnd.get(k);
    if (lp) { this.runStats.loops++; this.coins += 3; if (this.stunt) this.points += STUNT.loop; this.popup(lp.n ? "DOUBLE LOOP!" : "LOOP-THE-LOOP!", "#ff8ad8"); h.sfx("chest"); }
    const cs = T.coinsAt.get(k);
    if (cs) for (const c of cs) {
      if (c.taken) continue;
      const reachH = c.air ? Math.abs(p.air - c.h) < 2.6 + (this.magnetT > 0 ? 3 : 0) : p.air < 1.6;
      if (reachH && Math.abs(c.x - p.x) < 1.25 + S.magnet * 4 + (this.magnetT > 0 ? 5 : 0)) {
        this.tape.mark(this, c, "taken", true); this.coins++; this.nitro = Math.min(1, this.nitro + 0.012); h.sfx("coin");
        // v1.28: no coin count popup in a Stunt Show, where "+15" read as stunt points beside a points counter at 0
        if (this.coins % 5 === 0 && !this.stunt && !this.ice) this.popup("+" + this.coins, "#ffd400");
      }
    }
    // 🧱 v1.64 a tower of toy blocks: smash through it for a short burst of speed. It never slows the car
    const bs = T.blockAt?.get(k);
    if (bs && T.road === "balloons") { if (p.air < BALLOONS.high) for (const b of bs) if (this.smash(b, p)) {   // 🎈 v1.65 every third one is a push
      h.sfx("pop"); if (++this.runStats.pops % BALLOONS.of === 0) { this.kickT = Math.max(this.kickT, BALLOONS.kick); p.speed = Math.max(p.speed, this.topSpeed() * (1 + KICK)); h.sfx("boost"); this.fx.push({ type: "boost", t: this.t }); this.popup("ZOOM!", "#ffe14d"); } else this.popup("POP " + this.runStats.pops % BALLOONS.of, "#ffffff"); } }   // it counts for the player: POP 1, POP 2, ZOOM!
    else if (bs && T.road === "eggs") { if (p.air < EGGS.high) for (const b of bs) if (this.smash(b, p)) { this.kickT = Math.max(this.kickT, EGGS.kick); h.sfx("hatch"); if (++this.runStats.eggs % 4 === 1) this.popup("CRACK!", "#ffe14d"); } }   // 🥚 v1.66 a baby dinosaur runs along (the view draws it), and the car is faster as long as it does
    else if (bs && p.air < BLOCKS.size * BLOCKS.high) for (const b of bs) if (this.smash(b, p)) { this.runStats.smashes++; this.kickT = Math.max(this.kickT, BLOCKS.kick); h.sfx("bump"); if (this.runStats.smashes % 5 === 1) this.popup("SMASH!", "#ffd400"); }
    const b = T.boxAt.get(k);
    if (b && p.air < 1.6) b.xs.forEach((bx, n) => {
      if (b.until[n] > this.t || Math.abs(bx - p.x) > 1.5) return;
      this.tape.mark(this, b.until, n, this.t + 6);
      if (!this.power) {
        const r = this.luck();
        this.power = r < 0.3 ? "shield" : r < 0.55 ? "coins" : r < 0.8 ? "magnet" : "turbo";
        h.onPower?.(this.power); h.sfx("chest"); this.popup(POWER_WORD[this.power], "#ffffff"); this.popups.at(-1).box = true;
      }
    });
  }

  /* 🧱 car c drives into the tower (or the balloon) b: it flies off (the tape keeps when, which way and how hard, for the picture). True when it was standing */
  smash(b, c) {
    if (this.t - b.hitAt < BLOCKS.back || Math.abs(b.x - c.x) > BLOCKS.half * (c === this.player ? this.mySize : this.rivalSize)) return false;
    this.tape.mark(this, b, "dir", b.x >= c.x ? 1 : -1); this.tape.mark(this, b, "v", c.speed); this.tape.mark(this, b, "hitAt", this.t); return true;
  }

  tickRivals(dt) {
    const p = this.player, T = this.T, d = this.track.diff, fast = this.nitroT > 0 || this.boostT > 0, Z = this.rivalSize, LIM = Math.min(LIMIT, LIMIT + 0.8 * (1 - Z)), mid = (this.mySize + Z) / 2;   // LIM: a giant's wheels stay inside the walls. mid: how much farther apart two cars touch
    for (const c of this.rivals) {
      let target = c.base;
      if (c.boss) { c.btT -= dt; c.bt -= dt; if (c.btT <= 0) { c.bt = 2; c.btT = 8 + this.luck() * 3; } if (c.bt > 0) target *= 1.2; }
      else if (this.state === "demo") target = c.base * 0.95;
      else if (c.truck) target = truckSpeed(this, c, dt);
      else {
        target *= rubberBand(c.dist - p.dist, this.diff.id, this.knock ? 99 : null);
      }
      const ci = sampleAt(T, c.dist);
      if (T.flag[ci] & 4) target *= 1.15;                  // rivals ride the boosters too
      c.knockT -= dt; if (c.knockT > 0) target *= 0.75;
      if (this.knock) target *= rivalPace(this);   // 💥 v1.48
      if ((T.flag[ci] & 64) && !(c.air > 0.3) && this.state !== "demo" && mudAt(T, c.dist, c.x)) target *= MUD.rival;   // 🦕 rivals slow in the mud too
      c.speed += clamp(target - c.speed, -V0 * dt / 2 * (c.truck ? TRUCK_SLOW : 1), V0 * dt / 4 * Math.max(this.phys.rivalAcc || 1, this.crazy && !this.knock && !c.truck ? CRAZY_ACC : 1, this.knock ? this.knock.pick : c.truck ? TRUCK_PICK : 1));   // 🌴 rivalAcc: see PHYSICS.jungle
      c.laneT -= dt;
      if (c.laneT <= 0) { c.lane = clamp([-2.2, 0, 2.2][Math.floor(this.rand() * 3)], -LIM, LIM); c.laneT = 2 + this.rand() * 4; }
      for (const o of [p, ...this.rivals]) {
        if (o === c) continue;
        const g = o.dist - c.dist;
        if (g > 0 && g < 9 && c.speed > o.speed && Math.abs(o.x - c.lane) < 1.8) c.lane = clamp(o.x > 0 ? o.x - 2.3 * Z : o.x + 2.3 * Z, -LIM, LIM);
      }
      if (c.truck) c.lane = truckLane(this, c, c.lane, p.x);
      c.x += clamp(c.lane - c.x, -1, 1) * dt * 3;
      if (T.bridges.length && !(c.air > 0.3)) { const lim = limitAt(T, c.dist); c.x = clamp(c.x, -lim, lim); }   // 🪵
      for (const o of this.rivals) {
        if (o === c || Math.abs(o.dist - c.dist) > 3 * Z) continue;
        const dx = c.x - o.x, need = 1.75 * Z - Math.abs(dx);
        if (need > 0) { const dir = dx > 0 || (dx === 0 && c.dist > o.dist) ? 1 : -1, k = Math.min(need, dt * 6) / 2; c.x = clamp(c.x + dir * k, -LIM, LIM); o.x = clamp(o.x - dir * k, -LIM, LIM); }
      }
      c.dist += c.speed * dt;
      if (T.blocks?.length && T.road === "blocks" && this.state !== "demo" && !isOut(c)) { const to = sampleAt(T, c.dist); for (let q = ci; q !== to; q = (q + 1) % T.N) { const bs = T.blockAt.get((q + 1) % T.N); if (bs && !(c.air > 0.3)) for (const b of bs) this.smash(b, c); } }   // 🧱 rivals smash them too
      // over a gap rivals fly in a neat arc (they never miss)
      const g = (T.flag[ci] & 2) && T.gaps.find(g => c.dist % T.L >= g.s0 && c.dist % T.L <= g.s1);
      c.air = g ? (g.big ? 8 : 4.5) * Math.sin(Math.PI * ((c.dist % T.L) - g.s0) / (g.s1 - g.s0)) : 0;
      // ☁️ a rival whose lane crosses a bouncy cloud hops over it in a neat arc too
      if (!g && (T.flag[ci] & 16) && !(c.hop > 0)) { const cl = T.clouds.find(q => (c.dist % T.L) >= q.s0 - 0.5 && (c.dist % T.L) <= q.s1 + 0.5 && Math.abs(c.x - q.x) < CLOUD.half); if (cl) c.hop = c.dist; }
      // 🦕 a rival whose lane has a vine swings over the pool
      if (!g && (T.flag[ci] & 128) && !(c.swing > 0)) { const v = T.vines.find(q => (c.dist % T.L) >= q.s0 - 0.5 && (c.dist % T.L) <= q.s1 + 0.5 && Math.abs(c.x - q.x) < VINE.half); if (v) c.swing = c.dist; }
      if (c.swing > 0) { const u = (c.dist - c.swing) / VINE.reach; if (u >= 1) c.swing = 0; else c.air = VINE.high * 0.8 * Math.sin(Math.PI * u); }
      if (c.hop > 0) { const u = (c.dist - c.hop) / 24; if (u >= 1) c.hop = 0; else c.air = 2.4 * Math.sin(Math.PI * u); }
      if (this.state !== "demo" && !c.finished && c.dist >= this.finishDist) { c.finished = true; this.order.push(c); this.wonAt ??= this.raceTime; }
      const gap = c.dist - p.dist;
      if (c.truck) { if (p.fallT <= 0 && Math.abs(gap) < 3 * mid && Math.abs(p.air - c.air) < 3 && Math.abs(p.x - c.x) < 2 * mid) bumpTruck(this, c); continue; }   // 🚚 never a wall, and a near miss counts
      if (this.state !== "demo" && p.fallT <= 0 && Math.abs(p.air - c.air) < 1.5 && Math.abs(gap) < 2.6 * mid && Math.abs(p.x - c.x) < 1.6 * mid) {
        if (fast || this.shieldT > 0) {
          if (c.knockT <= 0) { c.x = clamp(c.x + (c.x >= p.x ? 1 : -1) * 2.4, -LIM, LIM); c.lane = c.x; c.knockT = 1; this.popup("BAM!", "#ff6b3d"); this.hooks.sfx("bam"); this.shake = 0.2; this.runStats.bams++; this.fx.push({ type: "spark", dist: c.dist, x: c.x, t: this.t }); }
        } else if (Math.abs(gap) < 1.2 * mid) {
          const dir = p.x >= c.x ? 1 : -1, k = stepK(dt); p.x = clamp(p.x + dir * 0.3 * k, -LIMIT, LIMIT); c.x = clamp(c.x - dir * 0.4 * k, -LIM, LIM); c.lane = c.x;
          if (this.bumpCD <= 0) { this.hooks.sfx("bump"); this.bumpCD = 0.4; p.speed *= bumpKeep(0.97, this.stats); c.speed *= 0.97; }
        } else if (gap > 0 && p.speed > c.speed) {
          // catching a slower car from behind: ease off (no wall), stay behind it, and slide a little to get around,
          // like the classic road (v1.11; it used to drop to 90% of the rival's speed at once)
          p.speed = Math.max(c.speed * 0.97, p.speed - V0 * 3 * dt); p.dist = c.dist - 2.6 * mid;
          p.x = clamp(p.x + (p.x >= c.x ? 1 : -1) * dt * 3.2, -LIMIT, LIMIT);
          if (this.bumpCD <= 0) { this.hooks.sfx("bump"); this.bumpCD = 0.4; }
        }
        else if (gap <= 0 && c.speed > p.speed) { c.speed = p.speed * 0.9; c.dist = p.dist - 2.6 * mid; }
      }
    }
  }

  hud() {
    const p = this.player, all = [p, ...this.rivals];
    const pos = p.finished ? this.order.indexOf(p) + 1 : 1 + this.rivals.filter(c => c.dist > p.dist).length;
    return {
      state: this.state, count: Math.ceil(this.count - 0.6), pos, total: all.length, trial: this.trial, time: this.raceTime, stunt: this.stunt, points: this.points, flips: this.flips, fly: p.fly && p.fallT <= 0, ice: this.ice ? this.ice.served : null,
      lap: clamp(Math.floor(Math.max(0, p.dist) / this.T.L) + 1, 1, this.track.laps), laps: this.track.laps,
      coins: this.coins, nitro: this.nitro, nitroOn: this.nitroT > 0, tankBurn: this.nitroT > 0 && this.nitroFull ? Math.min(1, this.nitroT / this.nitroFull) : null, speed: Math.round(p.speed * 10), mph: Math.max(0, Math.round(p.speed / V0 * MPH)),
      chase: this.chase ? this.chase.bumps : null,   // 🚚 v1.49
      knock: !!this.knock, last: !!this.knock && this.state === "race" && isLast(this),   // 💥 v1.48
      progress: all.map(r => ({ f: clamp(r.dist / this.finishDist, 0, 1), color: r.def.body, me: r === p, wk: !!r.week, out: isOut(r) })),
    };
  }

  render() { this.view?.draw(this); }
  cut() { this.view?.cut(this); }   // 📺 the race jumped to another moment: the 3D camera goes with it at once
  photo(shot) { if (this.view) this.view.shot = shot; }   // 📷 v1.36 a shot moves the 3D view's camera (null: the race camera)
}
