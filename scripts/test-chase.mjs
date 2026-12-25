// 🚚 Checks for the Coin Truck (v1.49, src/chase.js), part of npm test:
// 1. on both engines: five bumps win, the truck getting to the line first ends it, and the places fit
// 2. a bump counts once, spills coins, and the truck speeds away. It is never a wall, and it can always be caught again
// 3. a truck the player has passed comes by in the player's own lane
// 4. the drawing's load goes down with each bump, and the replay puts it back
// 5. the levels, the tracks taking turns, the pay, the paint, the goals and the rank that opens it
import { CARS, TRACKS, PAINTS, OPEN_RANK, RANK_UNLOCKS, GOALS } from "../src/data.js";
import { CHASE, truckDef, chaseLevel, chaseTrack, chaseNext, chasePay, truckSpeed, truckLane, bumpTruck } from "../src/chase.js";
import { heapOf, drawSpill, SPILL, boxColors, truckTall } from "../src/chase-draw.js";
import { levelDiff, startLevel } from "../src/knock.js";
import { chaseReward } from "../src/rules.js";
import { statsFor } from "../src/stats.js";
import { rng } from "../src/physics-common.js";
import { Replay } from "../src/replay.js";
import { shade, carFit, drawCar } from "../src/draw.js";
import { race as classic, toyRace, runRace, pinRaces, STEP } from "./racebot.mjs";

let failed = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) { failed++; console.log("  ✖ " + msg); } };
const car = CARS.find(c => c.id === "champX"), ups = { engine: 3, turbo: 3, tires: 3, magnet: 0 }, T = id => TRACKS.find(t => t.id === id);
const setup = (R, id, diff) => { pinRaces(3); Math.random = rng(9); const out = { res: null }; R.hooks = { sfx() {}, engine() {}, onFinish: r => { out.res = r; } }; R.setup(T(id), "race", car, statsFor(car, ups, {}), { diff: "normal", chase: { diff } }); return out; };
const side = (R, c) => "x" in R.player ? c.x : c.offset;

for (const [id, R] of [["candy", classic], ["crater", classic], ["bedroom", toyRace], ["vines", toyRace]]) {
  for (const diff of [0, 60]) {   // 0: the truck is slow and gets caught. 60: it is far too fast
    const out = setup(R, id, diff), c = R.rivals[0], C = R.chase, words = [];
    check(R.rivals.length === 1 && c.truck && c.dist > R.player.dist && c.def.load === CHASE.bumps, `${id}: the chase does not start with a full truck ahead`);
    let bumps = 0, coins = 0;
    for (let t = 0; !out.res && t < 300; t += STEP) {
      const p = R.player, aim = "x" in p ? c.x / 4 : c.offset; R.input.left = p.offset > aim + 0.15; R.input.right = p.offset < aim - 0.15; if (diff && c.dist - p.dist < 6 * C.u) p.speed *= 0.9;   // the second player never touches it
      coins = R.coins; R.update(STEP);
      if (C.bumps !== bumps) {
        check(C.bumps === bumps + 1 && R.coins >= coins + CHASE.spill && c.def.load === CHASE.bumps - C.bumps, `${id}: bump ${C.bumps} did not count once, spill its coins or empty a part of the truck`);
        bumps = C.bumps;
        if (!out.res) { const g0 = c.dist - p.dist; let g1 = g0; for (let q = 0; q < 0.9 && !out.res; q += STEP) { R.update(STEP); g1 = c.dist - p.dist; } check(g1 > g0 + 2 * C.u && C.bumps === bumps, `${id}: the truck did not speed away after bump ${bumps} (${(g0 / C.u).toFixed(1)} to ${(g1 / C.u).toFixed(1)} pieces)`); }
      }
      for (const q of R.popups) if (!q.seen) { q.seen = true; words.push(q.text); }
    }
    const res = out.res; check(!!res, `${id}: the chase never ended`); if (!res) continue;
    check(res.standings.length === 2 && res.standings.indexOf(0) === res.place - 1 && res.bumps === C.bumps, `${id}: the places ${res.standings} do not fit place ${res.place} with ${res.bumps} bumps`);
    if (!diff) check(res.place === 1 && res.bumps === CHASE.bumps && words.includes("GOT IT!") && R.player.dist < R.finishDist, `${id}: a slow truck was not caught (${res.bumps} bumps, place ${res.place}, ${words})`);
    else check(res.place === 2 && res.bumps < CHASE.bumps && words.includes("IT GOT AWAY!"), `${id}: a truck out of reach was caught, or left with no word (${res.bumps} bumps, ${words})`);
    for (let t = 0; t < 1.2; t += STEP) R.update(STEP);
    check(R.hud().pos === res.place && R.hud().chase === res.bumps && R.coins >= res.bumps * CHASE.spill, `${id}: the race bar says ${R.hud().pos} and ${R.hud().chase} after place ${res.place} and ${res.bumps} bumps`);
    const end = c.def.load, rp = new Replay(R), start = c.def.load; let steps = 0; while (rp.tick(1 / 30) && steps++ < 900); rp.end();
    check(steps > 60 && c.def.load === end && (diff || start > end), `${id}: the replay does not show the truck emptying (${start} to ${end})`);
  }
}
// the truck itself, on both engines
for (const [id, R] of [["sunny", classic], ["bedroom", toyRace]]) {
  setup(R, id, 5); const p = R.player, c = R.rivals[0], C = R.chase, u = C.u; R.state = "race";
  const at = (gap, rest, dash = 0) => { c.dist = p.dist + gap * u; C.restT = rest; C.dashT = dash; return truckSpeed(R, c, 0); };
  p.speed = c.base * 1.2;
  check(at(20, 0) === c.base && at(20, 4) < c.base && at(20, 99) === c.base * CHASE.slow && at(20, 0, 1) > p.speed, `${id}: the truck does not tire, or does not dash`);
  check(at(-5, 99) > p.speed, `${id}: a truck that was passed stays behind`);
  C.dashT = 0; c.dist = p.dist - 5 * u; check(truckLane(R, c, 0.5, -0.3) === -0.3, `${id}: a passed truck does not come by in the player's lane`);
  c.dist = p.dist + 20 * u; check(truckLane(R, c, 0.5, -0.3) === 0.5, `${id}: a truck ahead copies the player's lane`);
  C.safeT = 0; const b = C.bumps, had = R.coins; check(bumpTruck(R, c) && !bumpTruck(R, c) && C.bumps === b + 1 && R.coins === had + CHASE.spill, `${id}: one touch counts twice`);
  // never a wall: driving through it does not slow the car
  C.safeT = 9; C.dashT = 0; c.dist = p.dist + 0.5 * u; if ("x" in p) c.x = p.x = 0; else c.offset = p.offset = 0; const v = p.speed = c.base; R.update(STEP); check(p.speed >= v * 0.985, `${id}: the truck stops the car (${(p.speed / v).toFixed(3)})`);
  // the race asks for that lane at every step (seen red in 3D only once this line was here: the truck met the car by luck)
  { const k = "x" in p ? 2.4 : 0.6, key = "x" in p ? "x" : "offset"; R.state = "race"; C.dashT = 0; C.safeT = 9; c.dist = p.dist - 6 * u; c.laneT = 9; c.lane = c[key] = -k; p[key] = k; R.update(STEP); check(c.lane > k * 0.8, `${id}: a passed truck keeps its own lane (${c.lane})`); }
  // the real thing drives there: passed and in another lane, it crosses over and is bumped with no steering
  setup(R, id, 5); R.state = "race"; for (let q = 0; q < 2; q += STEP) R.update(STEP);
  R.chase.dashT = R.chase.safeT = 0; R.rivals[0].dist = R.player.dist - 6 * u; const s0 = side(R, R.rivals[0]), had2 = R.chase.bumps; let hit = false; for (let q = 0; q < 8 && !hit; q += STEP) { R.update(STEP); hit = R.chase.bumps > had2; }
  check(hit, `${id}: a truck coming by from behind is never bumped (it started at ${s0.toFixed(2)})`);
}
// a normal race has no truck, and the race bar says so
classic.setup(T("sunny"), "race", car, statsFor(car, ups, {}), { diff: "normal" }); check(classic.chase === null && classic.hud().chase === null && classic.rivals.length === 5 && !classic.rivals.some(c => c.truck), "a normal race has a truck");
{ pinRaces(1); Math.random = rng(3); const r = runRace(T("sunny"), car, ups, "normal", "kid"); check(r.bumps === undefined && r.standings.length === 6, "a normal race counts bumps"); }
// the drawing: fewer coins with every bump, none in an empty truck
check([0, 1, 2, 3, 4, 5].every(k => heapOf(k).length === k * 3) && truckDef() !== truckDef() && truckDef().load === CHASE.bumps, "the truck's load is drawn wrong, or two chases share one truck");
// 🚚 v1.50 the truck the player won: a low heap the player can see over, still tall enough that a card must make room, and never the same color as the one it chases
{
  const own = CARS.find(c => c.id === "coinTruck"), T0 = id => TRACKS.find(t => t.id === id);
  check(own.load === 2 && truckTall(own.load) < 1.14 && truckTall(5) > truckTall(2) && own.type === truckDef().type && own.body === truckDef().body && own.accent === truckDef().accent, "the car is not the truck the player chased");
  for (const [id, R] of [["sunny", classic], ["bedroom", toyRace]]) for (const c of [own, car]) { R.hooks = { sfx() {}, engine() {}, onFinish() {} }; R.setup(T0(id), "race", c, statsFor(c, ups, {}), { diff: "normal", chase: { diff: 5 } }); check((R.rivals[0].def.body === own.body) === (c !== own), `${id}: driving ${c.name}, the truck ahead is ${R.rivals[0].def.body}`); }
  const at = (w, H) => carFit({ canvas: { width: 240, height: H } }, 120, H - 6, w, own);
  check(at(168, 150) * truckTall(own.load) < 144 && at(60, 150) === 60, `a card cuts the truck's coins off (${at(168, 150)})`);
  // the box wears the roof's paint, or a shade of the body's
  const [a] = boxColors(own, shade), [b] = boxColors({ ...own, body: "#2fbf3a" }, shade), [r] = boxColors({ ...own, roof: "#ffffff" }, shade); check(a === "#6a28d9" && b !== a && r === "#ffffff", `the box's colors ${[a, b, r]}`);
  const fills = d => { const L = []; let now = ""; const o = { fillRect: (...q) => L.push([now, ...q]) }; drawCar(new Proxy(o, { get: (q, k) => k === "fillStyle" ? now : k in q ? q[k] : () => String(k).startsWith("x") ? 0 : { addColorStop() {} }, set: (q, k, v) => (k === "fillStyle" ? now = v : q[k] = v, true) }), 0, 0, 100, d, { road: true }); return L.map(q => q[0]); };
  check(fills({ ...own, roof: "#12ab34" }).includes("#12ab34") && fills(own).includes("#6a28d9"), "a painted roof does not paint the truck's box");
}
// the coins fly for a moment after a bump, and only then, each on the picture near the truck
{
  const at = []; const ctx = { save() {}, restore() {}, beginPath() {}, fill() {}, globalAlpha: 1, ellipse: (x, y) => at.push([x, y]) };
  check(drawSpill(ctx, 100, 100, 50, -1) === 0 && drawSpill(ctx, 100, 100, 50, SPILL) === 0 && drawSpill(ctx, 100, 100, 50, 0.4) === 12 && at.some(q => q[0] < 80) && at.some(q => q[0] > 120) && at.every(q => Math.abs(q[0] - 100) < 100 && Math.abs(q[1] - 100) < 100), "the coins do not fly out of a bumped truck");
  setup(classic, "sunny", 5); check(classic.t - classic.chase.hitAt > SPILL, "coins fly at the start"); classic.state = "race"; bumpTruck(classic, classic.rivals[0]); check(classic.chase.hitAt === classic.t, "a bump does not say when it was");
}
// the levels and the tracks
check(chaseNext(5, 5) === 6 && [0, 1, 2, 3, 4].every(b => chaseNext(5, b) === 4) && chaseNext(1, 0) === 1 && chaseNext(CHASE.max, 5) === CHASE.max, "the level steps are wrong");
const save = o => ({ rank: 20, coins: 0, races: 0, wins: 0, best: {}, bestD: {}, opened: {}, research: {}, paints: ["stock"], stats: {}, school: { boosts: [] }, chipLog: {}, dirt: {}, days: {}, history: [], museum: [], car: "zippy", chase: { lvl: 0, best: 0, wins: 0, races: 0 }, ...o });
{
  const S = save({ bestD: { "sunny:normal": 1, "beach:normal": 1 } }), ids = [];
  check(chaseLevel(S) === startLevel(S) + 10 && chaseLevel(save({ chase: { lvl: 7 } })) === 7 && levelDiff(chaseLevel(S)) > 0, "the first level is wrong");
  for (let k = 0; k < 8; k++) { ids.push(chaseTrack(S, "earth").id); S.chase.races++; }
  check(new Set(ids).size === 4 && ids[0] === ids[4] && !ids.includes("haunted") && chaseTrack(S, "moon") === null, `the open tracks do not take turns: ${ids}`);
}
// the pay, the wins and the paint
{
  const S = save({ bestD: { "space:normal": 1 } }), choco = PAINTS.find(p => p.chase), from = chaseLevel(S), run = bumps => { const c = S.coins; return { ...chaseReward(S, T("sunny"), { place: bumps === 5 ? 1 : 2, bumps, coins: 10, stats: {} }, { day: "2027-01-01" }), got: S.coins - c }; };
  const lost = run(3); check(lost.from === from && lost.to === from - 1 && lost.got === chasePay(from, 3) + 10 && S.wins === 0 && S.races === 1 && !S.museum.length, "a loss does not pay or step as written");
  const N = CHASE.paint + 1, wins = Array.from({ length: N }, () => run(5));
  check(wins.findIndex(w => !!w.paint) === CHASE.paint - 1 && wins.filter(w => w.paint).length === 1 && S.paints.filter(p => p === choco.id).length === 1, "the paint does not come at its win, once");
  check(S.chase.lvl === from + N - 1 && S.chase.best === from + N - 1 && S.chase.wins === N && S.wins === N && !S.best.sunny && !S.bestD["sunny:normal"] && S.museum.length === 1, "wins, levels or a track's medal are counted wrong");
  check(chasePay(20, 5) > chasePay(10, 5) && CHASE.share.length === CHASE.bumps + 1 && CHASE.share.every((s, i) => !i || s > CHASE.share[i - 1]), "a higher level or one more bump does not pay more");
  check(choco.price === null && !!choco.win && GOALS.filter(g => g.id.startsWith("truck")).length === 2 && GOALS.filter(g => g.id.startsWith("truck")).every(g => g.have(S) === N && g.have({}) === 0), "the paint is for sale, or a goal fails on an old save");
  check(RANK_UNLOCKS[OPEN_RANK.chase]?.text.includes("Coin Truck"), "Racer Rank does not promise it at its rank");
}
console.log(failed ? `\n${failed} of ${n} Coin Truck checks FAILED` : `All ${n} Coin Truck checks passed`);
process.exit(failed ? 1 : 0);
