// 🔑 Checks for the running treasure chest (v1.57, src/treasure.js), part of npm test:
// 1. the list: a treasure for every Earth track of the whole year, each in the book, each with a picture no other sticker wears
// 2. when a chest comes: from its rank, after two quiet races, two for each horn, never beside a rare friend, and every treasure can be found on one track
// 3. on every Earth track, at a phone's, an upright phone's and a tablet's size, the race draws it big enough and on the screen for long enough
// 4. a race is step for step the same with and without one, a car in its lane has it and one in the other lane has not, and the finish tells the book
//   node scripts/test-treasure.mjs table   (also prints how long it is seen on each track)
import { TREASURE, TREASURES, CHEST, treasureFor, treasureSticker } from "../src/treasure.js";
import { TRACKS, BONUS_TRACKS, CARS, PACE } from "../src/data.js";
import { MY_HORNS } from "../src/horn.js";
import { surpriseAfter, surpriseTrial, takeSurprise, newCount } from "../src/surprise.js";
import { addStickers, sticker } from "../src/book.js";
import { Race } from "../src/engine.js";
import { statsFor } from "../src/stats.js";
import { runRace, pinRaces } from "./racebot.mjs";

let failed = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) { failed++; console.log("  ✖ " + msg); } };
const real = Math.random, seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const EARTH = TRACKS.filter(t => t.world === "earth"), T = id => TRACKS.find(t => t.id === id), HORNS = MY_HORNS.map(h => h.id);
const save = (o = {}) => ({ rank: 4, races: 60, owned: ["zippy"], car: "zippy", pets: [], paints: ["stock"], stickers: ["none"], horns: ["classic"], book: { got: [], fresh: [] }, best: {}, bestD: {}, bosses: {}, gifts: { n: 0, quiet: TREASURE.quiet }, ...o });
const got = (...ids) => ({ got: ids.map(treasureSticker), fresh: [] });

// 1. the list
check(new Set(TREASURES.map(q => q.id)).size === TREASURES.length, "a treasure is in the list twice");
check(EARTH.filter(t => !t.season).every(t => TREASURES.filter(q => q.track === t.id).length === 1) && TREASURES.every(q => !q.track || (T(q.track) && !T(q.track).season)), "not one treasure for each Earth track that is open all year");
for (const q of TREASURES) check(sticker(treasureSticker(q.id))?.icon === q.icon && sticker(treasureSticker(q.id)).world === "earth" && /!$/.test(q.word) && q.word === q.word.toUpperCase(), `${q.name}: no sticker in the book, or a word that does not shout`);

// 2. when a chest comes
check(treasureFor(T("farm"), save()) === "carrot", "a track does not give its own treasure first");
check(treasureFor(T("farm"), save({ rank: TREASURE.rank - 1 })) === null, "a chest before its rank");
check(treasureFor(T("farm"), save({ gifts: { n: 0, quiet: TREASURE.quiet - 1 } })) === null, "a chest right after something new");
check(treasureFor(T("farm"), save(), "deer") === null, "a chest beside a rare friend");
check(treasureFor(T("crater"), save({ rank: 30 })) === null && treasureFor(T("bedroom"), save({ rank: 40 })) === null && treasureFor({ ...T("farm"), built: true }, save()) === null, "a chest away from Earth's roads");
check(!TREASURES.find(q => q.id === treasureFor(T("farm"), save({ book: got("carrot") })))?.track, "a track whose own treasure is found does not go on to the ones of no track");
check(treasureFor(BONUS_TRACKS[0], save()) !== null && treasureFor(T("haunted"), save()) !== null, "no chest on Downtown or Haunted Hill");
{ // a player who only ever drives one track finds every treasure and every horn, two chests to a horn, and then no chest runs
  const S = save(), turns = []; S.gifts.n = newCount(S); S.paints = ["stock"]; let k = 0;
  for (; k < 400; k++) {
    S.races = 60 + k; const id = treasureFor(T("sunny"), S); if (id) addStickers(S, [treasureSticker(id)]);
    const g = surpriseAfter(S); if (id) turns.push("t"); if (g && takeSurprise(S, g) && g.kind === "horn") turns.push("h");
  }
  check(TREASURES.every(q => S.book.got.includes(treasureSticker(q.id))) && turns.filter(q => q === "t").length === TREASURES.length, `one track gave ${turns.filter(q => q === "t").length} of ${TREASURES.length} treasures`);
  check(S.horns.length === HORNS.length, "not every horn was found beside the chests");
  check(turns.join("").startsWith("tthtth"), `the turns go ${turns.slice(0, 9).join("")}, not two chests and a horn`);
  check(treasureFor(T("sunny"), { ...S, gifts: { n: 0, quiet: 9 } }) === null, "a chest with nothing left to find");
}
{ // a Time Trial with nothing new counts as a quiet race, and one with something new starts the count again
  const S = save(); S.gifts = { n: newCount(S), quiet: 1 }; surpriseTrial(S); const one = S.gifts.quiet; S.pets.push("puppy"); surpriseTrial(S);
  check(one === 2 && S.gifts.quiet === 0 && S.gifts.n === newCount(S), "a Time Trial is not counted among the quiet races");
}
{ // a missed chest: the horns still to find are in the gift of the same race, so the race is not empty
  const S = save(); S.gifts = { n: newCount(S), quiet: TREASURE.quiet };
  check(treasureFor(T("sunny"), S) === "kite" && surpriseAfter(S)?.kind === "horn", "a chest that got away leaves the race with nothing");
}
check(treasureFor(T("sunny"), save({ rank: 30, horns: HORNS })) === "kite", "an old save with every horn gets no chest");

// 3. seen for long enough, from the race's own render
const NEAR = 0.07, SECONDS = 1.5;   // at least this wide (share of the screen's shorter side) for this many real seconds in a lap, as for the rare friends
{
  const noop = () => {}, grad = { addColorStop: noop };
  const ctx = new Proxy({}, { get: (_, k) => k === "createLinearGradient" || k === "createRadialGradient" ? () => grad : k === "measureText" ? () => ({ width: 10 }) : k === "font" ? "10px x" : noop, set: () => true });
  const car = CARS.find(c => c.id === "monster"), stats = statsFor(car, { engine: 3, turbo: 2, tires: 2, magnet: 1 }, {}), STEP = PACE / 30; let worst = { s: Infinity };
  for (const [W, H] of [[740, 360], [360, 740], [1280, 800]]) for (const t of EARTH) {
    Math.random = seeded(11);
    const race = new Race({ width: W, height: H, getContext: () => ctx }, { sfx: noop, engine: noop, onFinish: noop });
    race.setup(t, "race", car, stats, { diff: "normal", treasure: "kite" }); while (race.state === "countdown") race.update(1 / 30);
    race.player.dist = Math.max(0, race.chest.from - 60 - 15) * 200; let on = 0, named = 0;
    for (let k = 0; k < 900; k++) {
      const p = race.player, away = -race.chest.side * 0.5; race.input.left = p.offset > away + 0.2; race.input.right = p.offset < away - 0.2; race.update(STEP);   // in the other lane, so it is not caught
      const q = race.chestNow(); if (!q || p.finished) break; if (k % 2) continue;
      race.render(); if (race.friendTag?.a > 0.9) named += 2;
      const d = race.drawn.chest; if (!d || d.x < 0 || d.x > W || d.y - d.w * 0.5 > d.clip) continue;
      if (d.w >= NEAR * Math.min(W, H)) on += 2;
    }
    const s = on / 30; if (process.argv[2] === "table") console.log(`  ${W}x${H} ${t.id.padEnd(9)} ${s.toFixed(1)} s, its words ${(named / 30).toFixed(1)} s`);
    if (s < worst.s) worst = { s, at: `${t.name} at ${W}x${H}` };
    check(s >= SECONDS, `${t.name} at ${W}x${H}: the chest is seen for ${s.toFixed(1)} s, at least ${SECONDS} needed`);
    check(named / 30 >= 0.7, `${t.name} at ${W}x${H}: CATCH IT! shows for ${(named / 30).toFixed(1)} s, at least 0.7 needed`);
  }
  console.log(`  The chest seen for the shortest time: ${worst.at}, ${worst.s.toFixed(1)} s (at least ${SECONDS})`);
}

// 4. only a picture until it is caught
for (const t of EARTH) {
  const car = CARS[1], stats = statsFor(car, { engine: 2, turbo: 2, tires: 2, magnet: 1 }, {});
  const run = (treasure, lane) => {
    Math.random = seeded(5); let res = null; const race = new Race({ width: 1, height: 1, getContext: () => null }, { sfx() {}, engine() {}, onFinish: r => { res = r; } });
    race.setup(t, "race", car, stats, { diff: "normal", treasure }); const side = race.chest?.side || run.side; run.side = side; let taken = 0;
    for (let k = 0; k < 30000 && !res; k++) { const p = race.player, at = side * CHEST.x * lane; race.input.left = p.offset > at + 0.12; race.input.right = p.offset < at - 0.12; race.update(PACE / 60); if (race.chest?.taken && !taken) taken = race.raceTime; }
    return { res, taken };
  };
  const inLane = run("kite", 1), other = run("kite", -1), bare = run(null, 1);
  check(inLane.taken > 0 && inLane.res.seen.includes("t:kite"), `${t.name}: a car in the chest's lane does not get it, or the finish does not tell the book`);
  check(!other.taken && !other.res.seen.includes("t:kite"), `${t.name}: a car in the other lane gets it`);
  check(inLane.res.time === bare.res.time && inLane.res.place === bare.res.place && inLane.res.coins === bare.res.coins, `${t.name}: the race is another race with a chest (${bare.res.time} and ${inLane.res.time} s)`);
}
{ // the newcomer's bot, which sees the road a third of a second late, catches nearly all of them
  let c = 0, all = 0; for (const t of EARTH) for (let k = 0; k < 6; k++) { Math.random = seeded(k * 97 + 3); pinRaces(k * 13 + 1); all++; if (runRace(t, CARS[k % 3], { engine: 1, turbo: 1, tires: 1, magnet: 1 }, "normal", "new", {}, 0, null, false, null, null, null, { treasure: "kite" }).seen.includes("t:kite")) c++; }
  check(c / all >= 0.85, `the newcomer catches ${c} of ${all} chests (85 in 100 at least)`); console.log(`  The newcomer catches ${c} of ${all} chests`);
}
Math.random = real;
console.log(failed ? `\n${failed} of ${n} treasure checks FAILED` : `All ${n} treasure checks passed`);
process.exit(failed ? 1 : 0);
