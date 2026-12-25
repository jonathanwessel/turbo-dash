// 🦌 Checks for the rare friends (v1.41, src/rare.js), part of npm test:
// 1. the list and the book's pictures (each file in public/emoji/ is still the race's own drawing)
// 2. which race shows one: never before its rank, only on its home tracks, at the chance written down, the same again
//    for the same race
// 3. on every home track, at a phone's, an upright phone's and a tablet's size, the race really draws it big enough,
//    on the screen and not behind a hill, for long enough (measured from the race's own render)
// 4. a race is step for step the same with and without one, its tune plays, and the finish tells the book
//   node scripts/test-rare.mjs table   (also prints how long each one is seen on each track)
import { readFileSync } from "node:fs";
import { RARE, rareFor, rareAhead, GAP, RUN, RARE_NEW, RARE_AGAIN, WILD_NEW, livesOn } from "../src/rare.js";
import { TRACKS, CARS, PACE, BOSSES, WORLDS } from "../src/data.js";
import { Race } from "../src/engine.js";
import { statsFor } from "../src/stats.js";
import { sticker } from "../src/book.js";
import { fileOf, svgOf } from "./rare-pics.mjs";
import { runRace, race as botRace, pinRaces } from "./racebot.mjs";

let failed = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) { failed++; console.log("  ✖ " + msg); } };
const CLASSIC = ["earth", "moon", "ocean", "glacier"], landOf = f => f.world || "earth", inLand = w => TRACKS.filter(t => t.world === w), earth = inLand("earth"), homes = f => TRACKS.filter(t => livesOn(f, t));
const real = Math.random, seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

// 1. the list and the pictures
check(new Set(RARE.map(f => f.id)).size === RARE.length && RARE.every((f, i) => i === 0 || f.from > RARE[i - 1].from), "the friends do not arrive one after another");
check(CLASSIC.slice(1).every(w => { const at = WORLDS.findIndex(q => q.id === w), own = RARE.filter(f => f.world === w); return own.length >= 2 && own.every(f => f.at > 0 && f.from >= WORLDS[at].rank && f.from < WORLDS[at + 1].rank); }), "the Moon, Deep Blue or Glacier Rink has fewer than two friends, or one outside its own ranks");
const bruno = BOSSES.find(b => b.id === "bruno").rank;
check(RARE.filter(f => !f.world).every(f => f.from > bruno && f.from <= 20), `a friend arrives outside Ranks ${bruno + 1} to 20, the stretch between Big Bruno and the Moon`);
for (const f of RARE) {
  check(homes(f).length >= 4 && f.home.every(h => inLand(landOf(f)).some(t => t.theme === h)), `${f.name}: fewer than 4 home tracks, or a home in another world`);
  check(sticker("f:" + f.id)?.icon === f.icon && sticker("f:" + f.id).world === landOf(f), `${f.name}: no sticker in the book, or not its world's`);
  check(readFileSync(fileOf(f), "utf8").replace(/\r\n/g, "\n") === svgOf(f), `${f.name}: its picture is not the race's drawing any more (node scripts/rare-pics.mjs)`);
}

// 2. which race shows one
{
  const S = (rank, races, got = []) => ({ rank, races, book: { got } }), all = RARE.map(f => "f:" + f.id), N = 6000;
  for (const f of RARE) {
    const t = homes(f)[0], share = f.world ? f.at : 0, chance = f.world ? WILD_NEW : RARE_NEW; let early = 0, met = 0, again = 0;
    for (let k = 0; k < N; k++) {
      if (rareFor(t, S(f.from - 1, k, []), 1) === f.id || (f.world && rareFor(t, S(f.from, k, []), f.at - 0.01) === f.id)) early++;
      if (rareFor(t, S(f.from, k, all.filter(id => id !== "f:" + f.id)), share) === f.id) met++;
      const a = rareFor(t, S(f.from + (f.world ? 1 : 0), k, all), 0); if (a === f.id) again++;
    }
    check(!early, `${f.name}: shown before Rank ${f.from}`);
    check(Math.abs(met / N - chance) < 0.02, `${f.name}: a new one shows in ${(100 * met / N).toFixed(1)}% of races, not ${(100 * chance).toFixed(1)}%`);
    check(again > 0 && again / N < RARE_AGAIN * 1.3, `${f.name}: one already in the book shows in ${(100 * again / N).toFixed(1)}% of races`);
    check(TRACKS.filter(q => !livesOn(f, q)).every(q => { for (let k = 0; k < 400; k++) if (rareFor(q, S(45, k), 1) === f.id) return false; return true; }), `${f.name}: shown away from home`);
  }
  let same = true; for (let k = 0; k < 300; k++) if (rareFor(earth[1], S(20, k)) !== rareFor(earth[1], S(20, k))) same = false;
  check(same, "the same race asked twice shows another friend");
}

// 3. seen for long enough, from the race's own render
const NEAR = 0.07, SECONDS = 1.5;   // at least this wide (share of the screen's shorter side) for this many real seconds in a lap
{
  const noop = () => {}, grad = { addColorStop: noop };
  const ctx = new Proxy({}, { get: (_, k) => k === "createLinearGradient" || k === "createRadialGradient" ? () => grad : k === "measureText" ? () => ({ width: 10 }) : k === "font" ? "10px x" : noop, set: () => true });
  const car = CARS.find(c => c.id === "thunder"), stats = statsFor(car, { engine: 4, turbo: 3, tires: 3, magnet: 1 }, {}), STEP = PACE / 30;
  let worst = { s: Infinity };
  for (const [W, H] of [[740, 360], [360, 740], [1280, 800]]) for (const f of RARE) for (const t of homes(f)) {
    Math.random = seeded(11);
    const race = new Race({ width: W, height: H, getContext: () => ctx }, { sfx: noop, engine: noop, onFinish: noop });
    race.setup(t, "race", car, stats, { diff: "normal", rare: f.id });
    while (race.state === "countdown") race.update(1 / 30);
    let on = 0, big = 0, named = 0;
    race.player.dist = Math.max(0, race.rare.from - 60 - 15) * 200; race.input.left = race.input.right = false;
    for (let k = 0; k < 900; k++) {
      const p = race.player; race.input.left = p.offset > 0.25; race.input.right = p.offset < -0.25; race.update(STEP);
      const q = race.rareNow(); if (!q || race.player.finished) break;
      if (k % 2) continue;   // every other step is drawn and counted twice (half the test's time)
      race.render();
      if (race.friendTag?.a > 0.9) named += 2;
      const d = race.drawn.friend; if (!d || d.x < 0 || d.x > W || d.y - d.w * 0.5 > d.clip || d.y - d.w * f.top * 0.5 < 0) continue;
      if (d.w >= NEAR * Math.min(W, H)) { on += 2; big = Math.max(big, d.w / Math.min(W, H)); }
    }
    const s = on / 30;
    if (process.argv[2] === "table") console.log(`  ${W}x${H} ${f.id.padEnd(9)} ${t.id.padEnd(9)} ${s.toFixed(1)} s, up to ${(100 * big).toFixed(0)}% wide`);
    if (s < worst.s) worst = { s, at: `${f.name} on ${t.name} at ${W}x${H}` };
    check(named / 30 >= 0.7, `${f.name} on ${t.name} at ${W}x${H}: its name shows for ${(named / 30).toFixed(1)} s, at least 0.7 needed`);
    check(s >= SECONDS, `${f.name} on ${t.name} at ${W}x${H}: seen for ${s.toFixed(1)} s, at least ${SECONDS} needed`);
  }
  Math.random = real;
  console.log(`  The friend seen for the shortest time: ${worst.at}, ${worst.s.toFixed(1)} s (at least ${SECONDS})`);
}
check(rareAhead(-1) > GAP && rareAhead(0) === GAP && rareAhead(RUN) === null, "the run along the road is broken");

// 3b. a coin word never lies on a friend that is near: it steps to the other side of the road
{
  const at = [], ctx = new Proxy({}, { get: (_, k) => k === "createLinearGradient" || k === "createRadialGradient" ? () => ({ addColorStop() {} }) : k === "measureText" ? () => ({ width: 10 }) : k === "font" ? "10px x" : k === "fillText" ? (s, x) => at.push([s, x]) : () => {}, set: () => true });
  const car = CARS[0], W = 740, race = new Race({ width: W, height: 360, getContext: () => ctx }, { sfx() {}, engine() {}, onFinish() {} });
  for (const id of ["deer", "elephant", "hotair"]) for (const near of [true, false]) {
    race.setup(TRACKS.find(t => t.id === "farm"), "race", car, statsFor(car, { engine: 0, turbo: 0, tires: 0, magnet: 0 }, {}), { rare: id }); race.state = "race";
    race.player.dist = (race.rare.from + (near ? 240 : 0) - 15) * 200; race.popups = [{ text: "+5", color: "#fff", age: 0.1, x: 0 }]; at.length = 0; race.render();
    const x = at.find(q => q[0] === "+5")?.[1];
    check(near ? (x - W / 2) * race.rare.side < -W * 0.15 : x === W / 2, `${id}: a coin word sits at ${x} of ${W} with the friend ${near ? "near on side " + race.rare.side : "still far"}`);
  }
}

// 4. only a picture: the race itself does not change
{
  const car = CARS.find(c => c.id === "thunder"), ups = { engine: 2, turbo: 2, tires: 2, magnet: 1 };
  for (const f of RARE) {
    const t = homes(f)[1], runs = [null, f.id].map(rare => { Math.random = seeded(5); pinRaces(7); return runRace(t, car, ups, "normal", "good", {}, 0, null, false, null, null, rare); });
    const strip = r => JSON.stringify({ ...r, seen: 0 });
    check(strip(runs[0]) === strip(runs[1]), `${f.name}: the race on ${t.name} is another race with it (${runs[0].time.toFixed(2)} and ${runs[1].time.toFixed(2)} s)`);
    check(runs[1].seen.includes("f:" + f.id) && !runs[0].seen.includes("f:" + f.id), `${f.name}: the finish does not tell the book`);
    check(botRace.rareTold === true, `${f.name}: its tune never played on ${t.name}`);
  }
  Math.random = real;
}
console.log(failed ? `\n${failed} of ${n} rare friend checks FAILED` : `All ${n} rare friend checks passed`);
process.exit(failed ? 1 : 0);
