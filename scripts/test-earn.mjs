// 🌟 Special cars (v1.19): one per world, earned by doing that world's own thing (rings, pearls, drifts, loops).
//   node scripts/test-earn.mjs   (part of npm test)
// The rule (earnCars in src/rules.js) runs after every race and when a save loads, so an old save that already
// collected enough gets the car too ("New choices reach old saves" in games/CLAUDE.md).
const store = new Map();
globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
globalThis.addEventListener = () => {};
globalThis.document = { addEventListener() {}, hidden: false };

const { CARS, PERKS, EARN_ICON, earnHave, earnLine, earnCarIn, GOALS, shown } = await import("../src/data.js");
const { earnCars, raceReward, chaseReward } = await import("../src/rules.js");
const saveMod = await import("../src/save.js");

let fails = 0, checks = 0;
const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } };
const specials = CARS.filter(c => c.earn && c.perk), truck = CARS.find(c => c.id === "coinTruck");   // 🚚 v1.50: the Coin Truck is earned too, by chases won, with a home track in place of a power
const fresh = stats => ({ owned: ["zippy"], car: "zippy", ups: { zippy: { engine: 0, turbo: 0, tires: 0, magnet: 0 } }, stats, museum: [] });

check(specials.length === 6, `six special cars, found ${specials.length}`);
for (const c of specials) {
  check(EARN_ICON[c.earn.stat], `${c.id}: no picture for ${c.earn.stat}`);
  check(c.price == null && !c.cup && !c.boss, `${c.id}: a special car is never bought or won another way`);
  check(PERKS[c.perk], `${c.id}: no power`);
  // one short of the goal: not yet. At the goal: the car, fresh upgrades and a Museum line, once.
  const S = fresh({ [c.earn.stat]: c.earn.goal - 1 });
  check(!earnCars(S, "2027-01-01").length && !S.owned.includes(c.id), `${c.id}: earned one short of the goal`);
  check(earnHave(S, c) === c.earn.goal - 1, `${c.id}: the counter shows ${earnHave(S, c)}`);
  S.stats[c.earn.stat]++;
  const got = earnCars(S, "2027-01-01");
  check(got.length === 1 && got[0] === c && S.owned.includes(c.id) && S.ups[c.id]?.engine === 0, `${c.id}: not earned at the goal`);
  check(S.museum[0]?.text === `Earned the ${c.name}`, `${c.id}: no Museum line`);
  check(S.car === "zippy", `${c.id}: earning a car changed the car being driven`);
  check(!earnCars(S, "2027-01-01").length && S.owned.filter(id => id === c.id).length === 1, `${c.id}: earned twice`);
  S.stats[c.earn.stat] += 5000; check(earnHave(S, c) === c.earn.goal, `${c.id}: the counter goes past the goal`);
}
// 🚚 v1.50: the Coin Truck comes with the 24th chase won, counted by the save's own chase record, also for a save that is past it already
{
  check(CARS.filter(c => c.earn && !c.perk).length === 1 && truck.earn.stat === "trucks" && truck.home === "caves" && !truck.world && EARN_ICON.trucks, "the Coin Truck is not the one car earned by chases, with a home track on Earth");
  const G = truck.earn.goal, S = { ...fresh({}), chase: { lvl: 9, best: 9, wins: G - 1, races: 50 } };
  check(!earnCars(S, "2027-01-01").length && earnLine(S, truck) === `🚚 Catch it ${G - 1} / ${G}`, "the truck comes a win early, or its count is wrong");
  S.chase.wins = G; const got = earnCars(S, "2027-01-01");
  check(got.length === 1 && got[0] === truck && S.ups.coinTruck?.engine === 0 && S.museum[0]?.text === "Earned the Coin Truck" && !earnCars(S, "2027-01-01").length, "the truck does not come once at its win");
  check(!earnCars({ ...fresh({}) }, "").length && !earnCars(fresh({ trucks: 500 }), "").length, "a save with no chases got the truck");
  // the real thing: the 24th win pays it, and a save written by v1.49 that is past it gets it when it loads
  store.clear(); store.set("turbodash.save", JSON.stringify({ v: 32, coins: 900, owned: ["zippy"], car: "zippy", rank: 18, races: 900, best: { space: 1 }, bestD: { "space:normal": 1 }, paints: ["stock", "chocolate"], chase: { lvl: 40, best: 44, wins: G - 1, races: 60 } }));
  saveMod.load(); const T = saveMod.S; check(!earnCars(T, "").length, "a save one win short got the truck");
  chaseReward(T, { id: "sunny", name: "Sunny Hills", icon: "🌳", diff: 0, world: "earth" }, { place: 1, bumps: 5, coins: 10, stats: {} }, { day: "2027-01-02" });
  check(earnCars(T, "2027-01-02").map(c => c.id).join() === "coinTruck", "the win that reaches the goal does not give the truck");
  store.set("turbodash.save", JSON.stringify({ v: 32, coins: 900, owned: ["zippy"], car: "zippy", rank: 18, races: 900, chase: { lvl: 40, best: 44, wins: G + 7, races: 90 } }));
  saveMod.load(); check(earnCars(saveMod.S, "").map(c => c.id).join() === "coinTruck" && !earnCarIn(saveMod.S, "earth"), "an old save past the goal does not get the truck on load");
}
// ☁️ v1.30: a race's cloud bounces count toward the Cloud Puff, like the pearls below
{
  const puff = CARS.find(c => c.id === "puff"), S = { ...fresh({ bounces: puff.earn.goal - 2 }), coins: 0, best: {}, bestD: {}, mastery: {}, research: {}, races: 0, wins: 0, history: [], dirt: {}, sparkle: "", school: { boosts: [] } };
  raceReward(S, { id: "bounce", diff: 13.55, name: "Cloud Bounce", icon: "🎈", world: "cloud" }, { place: 3, coins: 10, stats: { bounces: 3, loops: 2 } }, { diff: "normal", day: "2027-01-02" });
  check(S.stats.bounces === puff.earn.goal + 1, `a race's bounces were not counted (${S.stats.bounces})`);
  check(earnCars(S, "2027-01-02").map(c => c.id).join() === "puff", "a race's bounces did not earn the Cloud Puff");
}
// 🪢 v1.43: a race's vine swings count toward the Jungle Jeep
{
  const jeep = CARS.find(c => c.id === "jeep"), S = { ...fresh({ swings: jeep.earn.goal - 2 }), coins: 0, best: {}, bestD: {}, mastery: {}, research: {}, races: 0, wins: 0, history: [], dirt: {}, sparkle: "", school: { boosts: [] } };
  raceReward(S, { id: "vines", diff: 15.2, name: "Vine Swing", icon: "🪢", world: "jungle" }, { place: 3, coins: 10, stats: { swings: 3 } }, { diff: "normal", day: "2027-01-02" });
  check(S.stats.swings === jeep.earn.goal + 1 && earnCars(S, "2027-01-02").map(c => c.id).join() === "jeep", `a race's swings did not earn the Jungle Jeep (${S.stats.swings})`);
}
// the counter grows from races: a race's pearls count toward the Deep Diver
{
  const diver = CARS.find(c => c.id === "diver"), S = { ...fresh({ pearls: diver.earn.goal - 3 }), coins: 0, best: {}, bestD: {}, mastery: {}, research: {}, races: 0, wins: 0, history: [], dirt: {}, sparkle: "", school: { boosts: [] } };
  raceReward(S, { id: "kelp", diff: 8.6, name: "Kelp Forest", icon: "🌿" }, { place: 2, coins: 10, stats: { pearls: 4 } }, { diff: "normal", day: "2027-01-02" });
  check(earnCars(S, "2027-01-02").map(c => c.id).join() === "diver", "a race's pearls did not earn the Deep Diver");
}
// an old save (shaped like v1.15, before special cars) that already has enough of everything gets all six on load
{
  store.clear();
  store.set("turbodash.save", JSON.stringify({ v: 24, coins: 500000, owned: ["zippy", "rover", "sub", "frost", "toyRacer"], car: "toyRacer", rank: 38,
    stats: { roadCoins: 90000, stunts: 900, turbos: 900, bams: 90, powers: 300, rings: 6000, pearls: 9000, drifts: 230, loops: 500, bounces: 400, swings: 90 }, research: { moonTires: 1, snorkel: 1, iceStuds: 1, shrinkRay: 1 } }));
  saveMod.load(); const S = saveMod.S;
  const got = earnCars(S, "");
  check(got.length === 6 && specials.every(c => S.owned.includes(c.id)), `an old save got ${got.map(c => c.id).join()} on load`);
  check(S.car === "toyRacer" && S.coins === 500000, "loading changed the car or the coins");
  // and a v0.18 save, below the goals, gets nothing yet
  store.set("turbodash.save", JSON.stringify({ v: 14, coins: 240000, owned: ["zippy", "sub", "frost"], car: "frost", rank: 31, stats: { rings: 30, pearls: 55, drifts: 12 } }));
  saveMod.load(); check(!earnCars(saveMod.S, "").length, "a save below every goal got a car");
}
// 🌟 v1.20: the track list's chip names the world's special car still to win, and its words are the Garage's
{
  const { WORLDS } = await import("../src/data.js");
  const S = fresh({ rings: 137, pearls: 0 });
  check(!earnCarIn(S, "earth"), "Earth has a special car chip");
  for (const w of WORLDS.filter(x => x.id !== "earth" && !x.soon)) {
    const c = earnCarIn(S, w.id);
    check(c && c.world === w.id && c.earn, `${w.id}: no chip for its special car`);
  }
  const hop = earnCarIn(S, "moon");
  check(earnLine(S, hop) === `${EARN_ICON.rings} 137 / ${hop.earn.goal}`, `the chip reads "${earnLine(S, hop)}"`);
  S.owned.push(hop.id); check(!earnCarIn(S, "moon"), "the chip stays after the car is won");
  // one state, one source: the Garage's counter is the same function (src/garage.js earnText)
  const g = (await import("node:fs")).readFileSync(new URL("../src/garage.js", import.meta.url), "utf8");
  check(/export const earnText = car => earnLine\(S, car\);/.test(g), "the Garage counter does not use earnLine");
}
// words: one short line each, no colon or semicolon, no number
for (const p of Object.values(PERKS)) check(!/[:;]|\d/.test(p.line) && p.line.split(" ").length <= 6, `power line "${p.line}"`);
// "Own every car" counts the new cars too
check(GOALS.find(g => g.id === "carall").goal === CARS.filter(shown).length, "Own every car does not count every car it can show");

console.log(fails ? `\n${fails} of ${checks} special car checks FAILED` : `All ${checks} special car checks passed`);
process.exit(fails ? 1 : 0);
