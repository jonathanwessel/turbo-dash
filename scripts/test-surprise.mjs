// 🎁 v1.53 the surprise in the gift (src/surprise.js), and the first hour it fills (M12).
//   node scripts/test-surprise.mjs   (part of npm test)
import { readFileSync } from "node:fs";
import { CARS, PAINTS, STICKERS } from "../src/data.js";
import { MAX_STAMPS } from "../src/paint.js";
import { POOL, SURPRISE, newCount, surpriseAfter, surpriseBefore, takeSurprise, wearSurprise } from "../src/surprise.js";
let fails = 0, checks = 0; const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } };
const save = o => ({ car: "zippy", owned: ["zippy"], pets: [], paints: ["stock"], stickers: ["none"], book: { got: [], fresh: [] }, bosses: {}, rank: 1, races: 0, best: {}, bestD: {}, opened: {}, research: {}, look: {}, gifts: { n: 0, quiet: 0 }, ...o });
// one race as the game plays it: `won` changes the save as the race's own prizes do. Returns what its gift held
const race = (S, won) => { surpriseBefore(S); S.races++; won?.(S); const q = surpriseAfter(S); if (q) takeSurprise(S, q); return q; };

{ // every second quiet race, and a new thing starts the count again, in the race or between two races
  const S = save(); check(!race(S, s => s.book.got.push("w:earth")), "a race with something new gave a surprise");
  check(!race(S) && race(S) && !race(S) && race(S), "a new player's surprise is not in every second quiet race");
  check(!race(S) && !race(S, s => { s.opened.beach = 1; }) && !race(S) && race(S), "a track that opened did not start the count again");
  check(!race(S), "one quiet race gave a surprise"); S.rank++; check(!race(S) && race(S), "a rank between two races did not start the count at the next race");
  check(!race(S), "one quiet race gave a surprise"); S.owned.push("bolt"); check(!race(S), "a car bought between two races did not count as new"); check(race(S), "the race after it had no surprise");
}
{ // rarer from SURPRISE.rank on, and the pool ends: every one once, none given that the player has
  const S = save({ rank: SURPRISE.rank }); let k = 0; do k++; while (!race(S) && k < 50); check(k === SURPRISE.later, `from Rank ${SURPRISE.rank} the surprise came after ${k} quiet races, not ${SURPRISE.later}`);
  for (let seed = 0; seed < 40; seed++) {
    const T = save({ races: seed * 13, paints: seed % 2 ? ["stock", "blue"] : ["stock"] }), got = []; for (let i = 0; i < 80; i++) { const q = race(T); if (q) { got.push(q.kind + q.id); if (got.length === 1) check(q.kind === "paint" || seed % 2, "the first surprise is not a paint"); } if (i === 60) T.car = "monster"; }
    check(new Set(got).size === got.length && !(seed % 2 && got.includes("paintblue")), `seed ${seed}: a surprise the player had already`);
    check(POOL.every(q => (q.kind === "paint" ? T.paints : T.stickers).includes(q.id)), `seed ${seed}: some surprise never came`);
  }
}
{ // a paint the car has as its own color shows nothing, so it is not given to that car
  for (const car of CARS.filter(c => POOL.some(q => q.color === c.body))) { const S = save({ car: car.id, owned: [car.id] }); for (let i = 0; i < 90; i++) { const q = race(S); check(!q || q.color !== car.body, `${car.name} got the paint it already wears`); } }
  check(CARS[0].body === PAINTS.find(p => p.id === "red").color, "Zippy is not the red of the Red paint any more, so this test guards nothing");
}
{ // it is the player's only once the gift is picked: a game closed before that offers one again after the next race
  const S = save({ gifts: { n: newCount(save()), quiet: 1 } }); surpriseBefore(S); const q = surpriseAfter(S); check(q && S.paints.length === 1 && S.stickers.length === 1, "a surprise was in the save before the gift was picked");
  surpriseBefore(S); S.races++; const again = surpriseAfter(S); check(again && takeSurprise(S, again) && !takeSurprise(S, again), "a gift left unpicked lost its surprise, or one can be taken twice");
}
{ // on the car: the paint on the body and nothing else, the sticker beside those already there, and a full car keeps its own
  const look = { paint: "stock", roof: "gold", wheels: "red", stamps: [{ k: "stars", x: 0, y: 0.5 }] }, paint = POOL.find(q => q.id === "blue"), st = POOL.find(q => q.id === "flames");
  const a = wearSurprise(look, paint), b = wearSurprise(look, st);
  check(a.paint === "blue" && a.roof === "gold" && a.wheels === "red" && a.stamps.length === 1 && look.paint === "stock", "a paint changed more than the body");
  check(b.stamps.length === 2 && b.stamps[1].k === "flames" && b.paint === "stock" && look.stamps.length === 1, "a sticker did not go on beside the others");
  check(wearSurprise({ ...look, stamps: Array(MAX_STAMPS).fill(look.stamps[0]) }, st) === null, "a full car took one more sticker"); check(wearSurprise(undefined, st).stamps.length === 1, "a car never painted takes no sticker");
}
// the dear paints stay things to save up for, and paints won or made in the Lab are never given away
check(POOL.length === 14 && ["chrome", "gold", "rainbow", "neonPink", "bronze", "blaze", "stock"].every(id => !POOL.some(q => q.id === id)) && STICKERS.length === POOL.filter(q => q.kind === "sticker").length + 1, `the gifts hold ${POOL.map(q => q.id).join()}`);
{ // connected: the game counts before a race, asks after it and gives at the pick, and the career plays by the same three
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8"), career = readFileSync(new URL("./career.mjs", import.meta.url), "utf8");
  check(/surpriseBefore\(S\);   \/\/ 🎁/.test(main) && /surprise = surpriseAfter\(S\); save\(\)/.test(main) && /takeSurprise\(S, got\)/.test(main), "the game does not use the rules");
  check(/surpriseBefore\(S\)/.test(career) && /surpriseAfter\(S\)/.test(career) && /takeSurprise\(S, gift\)/.test(career), "the career does not use the rules");
}
console.log(fails ? `\n${fails} of ${checks} surprise checks FAILED` : `All ${checks} surprise checks passed`); process.exit(fails ? 1 : 0);
