// 📺 The Replay (v1.39). Pure: no screen, no save, so the node tests run the same code as the game.
// Both race engines keep a tape of the race's last moments, written at the end of every step:
//   rows   a fixed ring of numbers, everything the drawing reads (the player, each rival, the timers, the camera)
//   marks  the things a race changes once and the drawing shows (a coin taken, a ? box, a fallen star), before and after
//   births each popup word and each flying bit of dust, once: where it is later follows from how it started
//   sounds each sound and when it played
// To replay, a moment of the tape is put back on the race itself and the race draws as it always does (one drawing for
// the race and its replay). Between two rows the numbers blend, so nothing hops on a screen faster than the tape.
// The finished race is put back exactly when the replay ends.
import { PACE } from "./data.js";

// The clock of a race runs at PACE of real time, so these are real seconds times PACE.
export const REPLAY = { before: 5 * PACE, after: 1 * PACE };   // race seconds kept before the finish line and after it
const KEEP = REPLAY.before + REPLAY.after + 0.1;
const GAP = PACE / 66;                    // rows are at least this far apart: every step at 60 Hz, every second one at 120 Hz
const ROWS = Math.ceil(KEEP / GAP) + 4;
const STATES = ["countdown", "race", "done", "demo"];

/* What the drawing reads, for each engine: [name, how]. How a number moves between two rows:
   l blends, w blends round and round (0 to 1), d is a timer running down (a jump up means it was set again, so the old
   value holds until then), u counts up (a drop means it started over), s holds, n holds but may be nothing (null),
   b is yes or no, st is the race's state */
const FIELDS = {
  classic: {
    race: [["t", "l"], ["raceTime", "l"], ["shake", "d"], ["camDepth", "l"], ["camOff", "l"], ["skyX", "w"], ["hillX", "w"], ["steerVis", "l"], ["sway", "l"], ["spinT", "d"], ["nitroT", "d"], ["boostT", "d"],
      ["beamT", "d"], ["shieldT", "d"], ["cheerT", "d"], ["fastT", "u"], ["autoTarget", "n"], ["braking", "b"], ["inTunnel", "b"], ["drafting", "b"], ["state", "st"]],
    player: [["dist", "l"], ["offset", "l"], ["speed", "l"], ["air", "l"], ["flipA", "u"], ["landT", "d"], ["landV", "s"]],
    rival: [["dist", "l"], ["offset", "l"], ["lane", "s"], ["air", "l"], ["speed", "l"], ["knockT", "d"], ["wobT", "d"], ["honkT", "d"]],
    hop: 800,        // a car that moves this far in one row was put somewhere else, so nothing blends across it
  },
  toy: {
    race: [["t", "l"], ["raceTime", "l"], ["shake", "d"], ["steerVis", "l"], ["nitroT", "d"], ["boostT", "d"], ["shieldT", "d"], ["cheerT", "d"], ["wind", "l"], ["autoTarget", "n"], ["state", "st"]],
    player: [["dist", "l"], ["x", "l"], ["speed", "l"], ["air", "l"], ["fallT", "d"], ["flipA", "u"], ["landV", "s"], ["landN", "s"], ["cloud", "b"], ["vine", "s"], ["vineFrom", "s"]],
    rival: [["dist", "l"], ["x", "l"], ["air", "l"], ["speed", "l"], ["knockT", "d"], ["honkT", "d"]],
    hop: 4,
  },
};
const toNum = (how, v) => how === "st" ? STATES.indexOf(v) : how === "b" ? (v ? 1 : 0) : typeof v === "number" ? v : NaN;
const fromNum = (how, v) => how === "st" ? STATES[v] : how === "b" ? v === 1 : how === "n" ? (Number.isNaN(v) ? null : v) : v;
function blend(how, a, b, k) {
  if (k <= 0 || how === "s" || how === "b" || how === "st" || Number.isNaN(a) || Number.isNaN(b)) return a;
  if (how === "n") return a + (b - a) * k;
  if (how === "d" && b > a) return a;
  if (how === "u" && b < a) return a;
  if (how === "w") { const d = b - a; return (((a + (d > 0.5 ? d - 1 : d < -0.5 ? d + 1 : d) * k) % 1) + 1) % 1; }
  return a + (b - a) * k;
}
// how fast a flying bit falls or rises (the same numbers as the classic road's own step)
const PULL = c => c === "bubble" ? -0.4 : c === "smoke" ? -0.1 : 0.8;

export class Tape {
  constructor(kind) { this.kind = kind; this.f = FIELDS[kind]; this.on = false; this.ready = false; this.rows = null; this.cols = 0; }

  /* a new race: forget the last one. Main Street's demo drive keeps no tape. */
  start(race) {
    this.on = race.mode !== "demo"; this.ready = false; this.n = 0; this.head = 0; this.lastT = -1; this.stepT = race.t; this.stopT = Infinity; this.finishT = null;
    this.marks = []; this.late = []; this.pops = []; this.bits = []; this.sounds = [];
    // the pieces of a race that stay the same all through it, but are cleared when its screen closes
    this.weather = race.weather; this.puddles = race.puddles;
    const cols = this.f.race.length + this.f.player.length + this.f.rival.length * race.rivals.length;
    if (cols !== this.cols) { this.cols = cols; this.rows = new Float64Array(cols * ROWS); }
  }
  objects(race) { return [[race, this.f.race], [race.player, this.f.player], ...race.rivals.map(c => [c, this.f.rival])]; }

  /* the end of a race's step */
  add(race) {
    if (!this.on || race.state === "countdown") { this.stepT = race.t; return; }
    const t = race.t, dt = t - this.stepT; this.stepT = t;
    // new words and bits are at the end of their lists: back to the first new one, then kept in order
    const fresh = (list, keep) => { let i = list.length; while (i > 0 && !list[i - 1].taped) i--; for (; i < list.length; i++) { list[i].taped = true; keep(list[i]); } };
    fresh(race.popups, q => this.pops.push(q.rec = { from: t, at: t - q.age, text: q.text, color: q.color, x: q.x, gone: Infinity }));
    if (race.parts) fresh(race.parts, q => this.bits.push({ at: t, dt, x: q.x, y: q.y, vx: q.vx, vy: q.vy, life: q.life, c: q.c, r: q.r, streak: q.streak }));   // streak: v1.76 a tire's spark was a dot in the replay
    if (this.finishT === null && race.state === "done") { this.finishT = t; this.stopT = t + REPLAY.after; }
    // the row at the finish line and the last one are always kept, whatever the gap
    if (t - this.lastT >= GAP - 1e-9 || t === this.finishT || t >= this.stopT) {
      this.lastT = t;
      const R = this.rows; let k = this.head * this.cols;
      for (const [n, how] of this.f.race) R[k++] = toNum(how, race[n]);
      for (const [n, how] of this.f.player) R[k++] = toNum(how, race.player[n]);
      for (const c of race.rivals) for (const [n, how] of this.f.rival) R[k++] = toNum(how, c[n]);
      this.head = (this.head + 1) % ROWS; this.n = Math.min(ROWS, this.n + 1);
    }
    if (this.bits.length > 1500) this.bits = this.bits.filter(q => q.at + q.life > t - KEEP);
    if (this.pops.length > 60) this.pops = this.pops.filter(q => q.at + 1 > t - KEEP);
    if (t >= this.stopT) { this.on = false; this.ready = true; }
  }

  /* change one thing the drawing shows (o[k] = v), and keep what it was. late: what the car takes or smashes while it drives on behind the result card, after the
     tape ended (v1.76: the replay showed a tower smashed that still stood in the race) */
  mark(race, o, k, v) {
    if (!this.on && this.ready) { const m = this.late.find(m => m.o === o && m.k === k); if (m) m.v = v; else this.late.push({ o, k, was: o[k], v }); }
    if (this.on) { this.marks.push({ t: race.t, o, k, was: o[k], v }); if (this.marks.length > 200) this.marks = this.marks.filter(m => m.t > race.t - KEEP); }
    o[k] = v;
  }
  /* the word of a power-up box leaves before its second is over (v1.74), in the replay too */
  drop(race) { race.popups = race.popups.filter(q => { if (q.box && q.rec) q.rec.gone = this.stepT;   // the last step it was drawn in (a ring's word is dropped inside a step, a used power's between two)
    return !q.box; }); }
  sound(race, name) { if (this.on) { this.sounds.push({ t: race.t, name }); if (this.sounds.length > 200) this.sounds = this.sounds.filter(s => s.t > race.t - KEEP); } }

  /* the race's second after the line is not over yet (a slow device shows its result card early): the tape ends here */
  close() { if (this.on && this.finishT !== null) { this.on = false; this.ready = true; } }

  row(i) { return ((this.head - this.n + i + ROWS) % ROWS) * this.cols; }   // where row i starts, the oldest first
  /* the moment the replay opens on: 5 seconds before the finish line, or the start of a shorter race */
  get from() { return Math.max(this.rows[this.row(0)], this.finishT - REPLAY.before); }
  get to() { return this.rows[this.row(this.n - 1)]; }
}

/* Plays a finished tape on its race. The race must not be stepped until end(). */
export class Replay {
  /* coins: false leaves out the coin words ("+5"): in a replay nothing is won, and they read as new coins */
  constructor(race, { coins = true } = {}) {
    const T = this.tape = race.tape; this.race = race;
    if (!T?.ready) throw new Error("no finished race to replay");
    this.objs = T.objects(race);
    this.kept = { nums: this.objs.map(([o, f]) => f.map(([n]) => o[n])), popups: race.popups, parts: race.parts, weather: race.weather, puddles: race.puddles };
    this.pops = T.pops.filter(q => coins || !/^\+\d/.test(q.text)).map(q => ({ from: q.from, at: q.at, gone: q.gone, q: { text: q.text, color: q.color, x: q.x, age: 0 } }));
    for (const m of T.late) m.o[m.k] = m.was;
    for (let i = T.marks.length - 1; i >= 0; i--) { const m = T.marks[i]; m.o[m.k] = m.was; }
    this.m = 0; this.i = 0; this.s = 0; this.from = T.from; this.to = T.to; this.t = this.from;
    race.weather = T.weather; race.puddles = T.puddles;
    this.seek();
    while (this.s < T.sounds.length && T.sounds[this.s].t < this.t) this.s++;
    race.cut?.();
  }
  get part() { return Math.min(1, (this.t - this.from) / (this.to - this.from)); }

  /* one screen frame of `dt` real seconds. play(name) sounds what the race sounded. false when the tape is over. */
  tick(dt, play) {
    this.t = Math.min(this.to, this.t + dt * PACE);
    this.seek();
    const S = this.tape.sounds;
    while (this.s < S.length && S[this.s].t <= this.t) { const { name } = S[this.s++]; play?.(name); }
    return this.t < this.to;
  }

  seek() {
    const T = this.tape, R = T.rows, t = this.t, race = this.race;
    while (this.i < T.n - 2 && R[T.row(this.i + 1)] <= t) this.i++;
    let a = T.row(this.i), b = T.row(Math.min(T.n - 1, this.i + 1));
    if (R[b] <= t) a = b;
    let k = R[b] > R[a] ? Math.min(1, Math.max(0, (t - R[a]) / (R[b] - R[a]))) : 0, c = 0;
    this.objs.forEach(([o, f], j) => {
      // a car that was lifted back onto the track, or shoved, is where it was until the next row
      const hop = j > 0 && Math.abs(R[b + c] - R[a + c]) > T.f.hop;
      for (const [n, how] of f) { o[n] = fromNum(how, blend(how, R[a + c], R[b + c], hop ? 0 : k)); c++; }
    });
    race.t = t;
    while (this.m < T.marks.length && T.marks[this.m].t <= t) { const m = T.marks[this.m++]; m.o[m.k] = m.v; }
    race.popups = this.pops.filter(p => p.from <= t && t - p.at < 1 && !(p.gone < t)).map(p => { p.q.age = t - p.at; return p.q; });
    if (race.parts) race.parts = T.bits.filter(q => q.at <= t && q.at + q.life > t).map(q => { const u = t - q.at; return { x: q.x + q.vx * u, y: q.y + q.vy * u + PULL(q.c) * u * (u - q.dt) / 2, life: q.life - u, c: q.c, r: q.r, streak: q.streak }; });
    if (race.parts && race.lite && race.parts.length > 40) race.parts = race.parts.slice(-40);
  }

  /* the finished race as it was before the replay */
  end() {
    const T = this.tape, race = this.race, K = this.kept;
    while (this.m < T.marks.length) { const m = T.marks[this.m++]; m.o[m.k] = m.v; }
    for (const m of T.late) m.o[m.k] = m.v;
    this.objs.forEach(([o, f], j) => f.forEach(([n], i) => { o[n] = K.nums[j][i]; }));
    race.popups = K.popups; race.parts = K.parts; race.weather = K.weather; race.puddles = K.puddles;
    race.cut?.();
  }
}
