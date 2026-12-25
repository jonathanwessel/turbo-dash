// 🌴 Checks for the 3D worlds' rare friends (v1.45 Dino Jungle's, v1.46 Toy Track World's and Cloud Kingdom's: WILD in src/rare.js, shapes in src/toy/wild.js), part of npm test:
// 1. the list, the ranks and the pictures (each file is still the 3D animal's own shapes)
// 2. which race shows one: never before its rank, only on its home tracks, at the chance written down
// 3. the stretch it runs on is clear on every home track, and it is in the picture, big and long enough, at 3 sizes
// 4. the view builds and moves it, the race is step for step the same with and without one, and the finish tells the book
//   node scripts/test-wild.mjs table   (also prints how long each is seen)
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { RARE, WILD, rareFor, WILD_NEW, RARE_AGAIN } from "../src/rare.js";
import { TRACKS, CARS, WORLDS, PACE, RANK_CAP, UPGRADE_MAX, FRONTS, rankNeeds, rankShare } from "../src/data.js";
import { statsFor } from "../src/stats.js";
import { sticker } from "../src/book.js";
import { ToyRace } from "../src/toy/race.js";
import { SHAPES, tallness } from "../src/toy/wild.js";
import { buildToyTrack, toyPoint, strollAt, strollBase, strollX, strollSeen, STROLL, HW } from "../src/toy/track.js";
import { fileOf, svgOf } from "./wild-pics.mjs";
import { runRace, race as classic, toyRace, pinRaces } from "./racebot.mjs";

let failed = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) { failed++; console.log("  ✖ " + msg); } };
const jungle = TRACKS.filter(t => t.world === "jungle"), W = WORLDS.find(w => w.id === "jungle"), JW = WILD.filter(f => f.world === "jungle"), LANDS = ["toy", "cloud", "jungle"];
const inLand = w => TRACKS.filter(t => t.world === w), wild3d = LANDS.flatMap(inLand), homes = f => inLand(f.world).filter(t => f.home.includes(t.id));
const real = Math.random, seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// 1. the list and the pictures
check(JW.every((f, i) => f.from === W.rank + 1 + i) && JW.at(-1).from === RANK_CAP - 1, "one friend arrives at each rank inside Dino Jungle's stretch");
check(LANDS.every(w => WILD.filter(f => f.world === w).length === 4) && WILD.every(f => { const at = WORLDS.findIndex(w => w.id === f.world); return f.from >= WORLDS[at].rank && f.from < (WORLDS[at + 1]?.rank ?? RANK_CAP); }), "a world has not four friends, or one comes outside its world's ranks");
check(new Set([...RARE, ...WILD].map(f => f.id)).size === RARE.length + WILD.length, "two rare friends share an id");
for (const f of WILD) {
  check(homes(f).length === f.home.length && f.home.length >= 3, `${f.name}: fewer than 3 home tracks, or a home in another world`);
  check(sticker("f:" + f.id)?.icon === f.icon && sticker("f:" + f.id).world === f.world, `${f.name}: no sticker in the book, or not its world's`);
  check(readFileSync(fileOf(f), "utf8").replace(/\r\n/g, "\n") === svgOf(f), `${f.name}: its picture is not the animal's shapes any more (node scripts/wild-pics.mjs)`);
  check(!TRACKS.some(t => t.icon === f.icon), `${f.name}: its picture is worn by another thing`);
}
check(wild3d.every(t => WILD.filter(f => f.home.includes(t.id)).length === (WILD.find(f => f.road).home.includes(t.id) ? 1 : 3)), "each 3D track is home to three friends, or to the plane: " + wild3d.map(t => t.id + " " + WILD.filter(f => f.home.includes(t.id)).length).join(", "));

// 2. which race shows one
{
  const S = (rank, races, got = []) => ({ rank, races, book: { got } }), all = WILD.map(f => "f:" + f.id), N = 6000;
  for (const f of WILD) {
    const t = homes(f)[0]; let early = 0, met = 0, again = 0;
    for (let k = 0; k < N; k++) {
      if (rareFor(t, S(f.from - 1, k), 1) === f.id || (f.at && rareFor(t, S(f.from, k), f.at - 0.01) === f.id)) early++;
      if (rareFor(t, S(f.from, k, all.filter(id => id !== "f:" + f.id)), f.at) === f.id) met++;
      if (rareFor(t, S(f.from + 1, k, all), 0) === f.id) again++;
    }
    check(!early, `${f.name}: shown before Rank ${f.from}, or before the player is ${f.at} of the way to the next`);
    check(Math.abs(met / N - WILD_NEW) < 0.02, `${f.name}: a new one shows in ${(100 * met / N).toFixed(1)}% of races, not ${(100 * WILD_NEW).toFixed(1)}%`);
    check(again > 0 && again / N < RARE_AGAIN * 1.3, `${f.name}: one already in the book shows in ${(100 * again / N).toFixed(1)}% of races`);
    for (const q of wild3d.filter(q => !f.home.includes(q.id))) { let away = 0; for (let k = 0; k < 1000; k++) if (rareFor(q, S(RANK_CAP, k), 1) === f.id) away++; check(!away, `${f.name}: shown on ${q.name}, not its home`); }
  }
}

// the way to the next rank is the gauge the farthest behind, from the last rank's needs to this one's
{
  const at = (w, r) => { const to = rankNeeds(47, {}), from = rankNeeds(46, {}), mix = (id, k) => Math.ceil(from[id] + (to[id] - from[id]) * k); return rankShare({ rank: 47, wins: mix("wins", w), claimed: Array(9999), bestD: {}, cups: {}, mastery: {}, bosses: {}, owned: Array(200).fill("x"), ups: {}, research: { a: mix("research", r) } }); };
  check(FRONTS.length === 4 && at(0, 1) === 0 && at(1, 1) === 1 && Math.abs(at(0.5, 1) - 0.5) < 0.06 && Math.abs(at(1, 0.5) - 0.5) < 0.2 && at(0.5, 0) === 0, `the way to the next rank reads ${[at(0, 1), at(0.5, 1), at(1, 0.5), at(1, 1)].map(v => v.toFixed(2)).join(", ")}`);
}

// 3. its stretch: no loop, gap or booster gate on it, away from the herd and every other piece of track. Then a camera like the
// race's own looks at it from a full car, and counts the real seconds it is in the picture and big
const fast = statsFor(CARS.find(c => c.id === "raptor"), { engine: UPGRADE_MAX, turbo: UPGRADE_MAX, tires: UPGRADE_MAX, magnet: UPGRADE_MAX }, {}), NEAR = 0.09, SECONDS = { wide: 1.5, tall: 0.6 }   // an upright phone sees less to the side (Dino Stampede has room for no better place: 0.6 to 0.7, the others 1.2 or more);
const run = { worst: { s: Infinity } };
for (const t of wild3d) {
  const T = buildToyTrack(t), R = T.stroll; let near = 99, flags = 0, high = 0;
  for (let s = R.s0; s < R.s1; s += 2) {
    const p = toyPoint(T, s, R.side * STROLL.x, 0); high = Math.max(high, toyPoint(T, s, R.side * HW, 0)[1] - strollBase(T, s));
    if (T.flag[Math.floor(s * 2) % T.N] & 3) flags++;
    for (let j = 0; j < T.N; j += 4) near = Math.min(near, Math.hypot(T.px[j] - p[0], T.pz[j] - p[2]));
  }
  const onHerd = T.herd && R.s0 < T.herd.s1 && R.s1 > T.herd.s0, gates = T.boosts.filter(b => b.s1 > R.s0 && b.s0 < R.s1).length, rail = !!T.train && T.train.side === R.side && R.s0 < T.train.s1 && R.s1 > T.train.s0;
  if (process.argv[2] === "table") console.log(`  ${t.id}: from ${R.s0}, ${near.toFixed(1)} from the track, road edge ${high.toFixed(1)} high, gates ${gates}`);
  check(near > 5.5 && !flags && !onHerd && !gates && !rail, `${t.name}: the friend's stretch comes within ${near.toFixed(1)} of the track (5.5 or more), loop or gap ${flags}, herd ${!!onHerd}, train's rail ${rail}, booster gates ${gates}, road edge ${high.toFixed(1)} high`);
  for (const [w, h] of [[740, 360], [360, 740], [1280, 800]]) for (const f of WILD.filter(f => f.home.includes(t.id))) {
    const v = fast.maxSpeed / 10000 * 26 * 1.25, cam = new THREE.PerspectiveCamera(62, w / h, 0.3, 2000), P = (s, x, u) => new THREE.Vector3(...toyPoint(T, s, x, u)), H = tallness(f.id) * 1.5, up = SHAPES[f.id].up; let on = 0;
    for (let d = R.s0 - 40; d < R.s1; d += v / 30) {
      cam.position.copy(P(d - 7, 0, 3)); cam.lookAt(P(d + 8, 0, 1)); cam.updateMatrixWorld();
      const q = strollAt(T, d), at = P(q.s, R.side * strollX(f), 0), low = strollBase(T, q.s, f) + up, a = at.clone().setY(low).project(cam), b = at.clone().setY(low + H).project(cam);
      if (b.z < 1 && Math.abs(a.x) < 0.95 && a.y > -1 && b.y < (t.world === "jungle" ? 1.1 : 0.9) && (b.y - a.y) / 2 > (up ? 0.05 : NEAR) && (f.road || strollSeen(T, d, q.s, R.side, low + H * 0.4) !== null)) on += 1 / 30 / PACE;
    }
    if (process.argv[2] === "table") console.log(`    ${w}x${h} ${f.id.padEnd(7)} ${on.toFixed(1)} s`);
    if (on < run.worst.s) run.worst = { s: on, at: `${f.name} on ${t.name} at ${w}x${h}` };
    check(on >= (w < h ? SECONDS.tall : SECONDS.wide), `${f.name} on ${t.name} at ${w}x${h}: in the picture and big for ${on.toFixed(1)} s`);
  }
}
console.log(`  The friend seen for the shortest time: ${run.worst.at}, ${run.worst.s.toFixed(1)} s`);

// 4. the view: the animal is as tall as its shapes say, it moves, it runs near the car, and it stands still while it waits
{
  const ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => ({ addColorStop() {}, width: 5, data: [] }), set: (o, k, v) => (o[k] = v, true) });
  globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, addEventListener() {} }) };
  await import("../src/toy/view.js"); const { wildMesh, placeWild, WILD_SIZE } = await import("../src/toy/jungle-view.js");
  check(WILD_SIZE === 1.5, "the size the seconds above are counted at is not the one the game draws");
  for (const f of WILD) {
    const g = wildMesh(f.id), box = new THREE.Box3().setFromObject(g), T = buildToyTrack(homes(f)[0]);
    check(Math.abs(box.max.y - box.min.y - tallness(f.id) * WILD_SIZE) < 0.5 * WILD_SIZE, `${f.name}: drawn ${(box.max.y - box.min.y).toFixed(1)} tall, its shapes say ${(tallness(f.id) * WILD_SIZE).toFixed(1)}`);
    let parts = 0; g.traverse(m => { if (m.isMesh) parts++; }); check(parts <= 40, `${f.name}: ${parts} meshes (40 at most)`);
    const pose = (u, t) => { placeWild(g, T, { player: { dist: T.stroll.s0 + u } }, t); return { p: g.position.clone(), r: [...g.userData.moving.map(m => m.g.rotation.x + m.g.rotation.z), ...(g.userData.gait === "rock" ? [2 * Math.acos(Math.min(1, Math.abs(g.quaternion.dot(REST))))] : [])] }; };
    const REST = new THREE.Quaternion(); pose(60, 1); REST.copy(g.quaternion);   // a rocking horse rocks as a whole
    const a = pose(60, 1), b = pose(60, 1.1), w = pose(-60, 1), w2 = pose(-10, 1), car = new THREE.Vector3(...toyPoint(T, T.stroll.s0 + 60, 0, 0));
    check([b, pose(60, 1.2), pose(60, 1.3)].some(q => a.r.some((r, i) => Math.abs(r - q.r[i]) > 0.1)), `${f.name}: nothing on it moves while it runs`);
    check(a.p.distanceTo(car) < 45 && w.p.distanceTo(w2.p) < 0.01, `${f.name}: it runs ${a.p.distanceTo(car).toFixed(0)} from the car, or does not wait for it`);
    pose(T.L / 2, 1); check(!g.visible, `${f.name}: still drawn half a lap away`);
  }
  // the name: over the head, never over the friend when it is high on the screen, never under the speedometer
  const { tagSpot } = await import("../src/toy/view.js");
  for (const [w, h] of [[740, 360], [360, 740], [1280, 800]]) for (const f of WILD) for (let y = 0.05; y < 0.6; y += 0.05) for (const x of [0.1, 0.5, 0.9]) {
    const px = Math.round(Math.min(h * 0.07, w * 0.06)), half = f.word.length * px * 0.36, low = y + 0.15, q = tagSpot({ x, y, low, a: 1 }, w, h, px, half);
    if (!(q.y <= y * h || q.y - px / 2 >= low * h) || q.y < h * 0.2 || q.x + half > w || q.x - half < (q.y < h * 0.4 ? Math.min(w, h) * 0.26 : 0)) { check(false, `${f.name}: its name lies at ${q.x.toFixed(0)}, ${q.y.toFixed(0)} on ${w}x${h}, with the friend from ${(y * h).toFixed(0)} to ${(low * h).toFixed(0)}`); break; }
  }
  check(true); const src = readFileSync(new URL("../src/toy/view.js", import.meta.url), "utf8"); check(src.includes("this.friendFor(race)") && src.includes("placeWild(this.wild"), "the 3D view does not draw the friend");
}

// 5. only a picture: the race itself does not change
{
  const ups = { engine: 5, turbo: 5, tires: 5, magnet: 2 }, carIn = { toy: "toyRacer", cloud: "glider", jungle: "digger" };
  for (const f of WILD) {
    const t = homes(f)[1], car = CARS.find(c => c.id === carIn[f.world]), runs = [null, f.id].map(rare => { Math.random = seeded(5); pinRaces(7); return runRace(t, car, ups, "normal", "good", {}, 0, null, false, null, null, rare); });
    const strip = r => JSON.stringify({ ...r, seen: 0 });
    check(strip(runs[0]) === strip(runs[1]), `${f.name}: the race on ${t.name} is another race with it`);
    check(runs[1].seen.includes("f:" + f.id) && !runs[0].seen.includes("f:" + f.id), `${f.name}: the finish does not tell the book`);
    check(toyRace.rareTold === true, `${f.name}: its tune never played on ${t.name}`);
  }
  Math.random = real; void classic;
  const r = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {} }); const car = CARS.find(c => c.id === "digger"); r.setup(jungle[0], "demo", car, statsFor(car, ups, {}), { rare: "trike" }); check(!r.rare, "the menu's demo drive has a rare friend");
}
console.log(failed ? `\n${failed} of ${n} 3D friend checks FAILED` : `All ${n} 3D friend checks passed`);
process.exit(failed ? 1 : 0);
