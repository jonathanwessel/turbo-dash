// 👑 Checks for the crazy bosses (v1.73, src/boss-crazy.js), part of npm test:
//   - no twist before the fourth crown, then a new one after each win, the same one after a loss, and at least six for every boss
//   - the coins, the marks, the Museum and the count of new things; an old save with many wins starts with every twist to beat
//   - both engines race him alone, at his pace with any car, at the size and on the road of his twist
//   - his picture has his face, his car and the player's car, for each boss and each twist
//   node scripts/test-boss-crazy.mjs
globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 72; } };
const { BOSSES, BOSS_ROUNDS, CARS, TRACKS } = await import("../src/data.js"), Q = await import("../src/boss-crazy.js"), { bossPrize, bossReward } = await import("../src/rules.js"), { newCount } = await import("../src/surprise.js");
const { race, toyRace } = await import("./racebot.mjs"), { statsFor } = await import("../src/stats.js"), { twistOf } = await import("../src/crazy.js"), { SCENE, drawBossTwist } = await import("../src/boss-scene.js"), { garagesOf } = await import("./boss-garages.mjs");
let bad = 0, n = 0; const check = (ok, msg) => { n++; if (!ok) { bad++; console.log("  ✖ " + msg); } };
const save = () => ({ coins: 0, owned: ["zippy"], car: "zippy", ups: {}, paints: ["stock"], stickers: ["none"], horns: ["classic"], hats: [], pets: [], rank: 50, bosses: {}, bossCrazy: {}, museum: [], chips: 0, chipLog: {}, research: {}, best: {}, bestD: {}, opened: {}, book: { got: [] } });
for (const b of BOSSES) {
  const S = save(), all = Q.twistsOf(b).map(q => q.id), seen = [];
  check(all.length >= 6 && new Set(all).size === all.length, `${b.id} has ${all.length} twists, six at least`);
  for (let k = 0; k <= BOSS_ROUNDS.max; k++) { check(Q.bossTwist(S, b) === null, `${b.id} is crazy before his fourth crown (after ${k} wins)`); const w = bossReward(S, b); check(!w.twist && !w.fresh, `${b.id}: Round ${k + 1} counts as a crazy win`); }
  for (let k = 0; k < all.length; k++) {
    const id = Q.bossTwist(S, b), coins = S.coins, news = newCount(S); check(id && id === Q.bossTwist(S, b) && !seen.includes(id), `${b.id}: crazy race ${k + 1} is ${id}, met before`); seen.push(id);
    check(bossPrize(S, b) === Q.CRAZY_BOSS.first, `${b.id}: ${id} pays ${bossPrize(S, b)}`);
    const w = bossReward(S, b); check(w.twist === id && w.fresh && w.full === (k === all.length - 1) && S.coins === coins + Q.CRAZY_BOSS.first && Q.twistsBeaten(S, b) === k + 1, `${b.id}: ${id} is not one more beaten`);
    check(newCount(S) === news + 1, `${b.id}: ${id} is nothing new for the gifts`);
  }
  const again = Q.bossTwist(S, b), news = newCount(S), w = bossReward(S, b);
  check(again === all[0] && w.bonus === Q.CRAZY_BOSS.again && !w.fresh && !w.full && Q.twistsBeaten(S, b) === all.length && newCount(S) === news, `${b.id}: with every twist beaten they do not start over`);
  check(S.museum.filter(e => e.text.startsWith("Won every crazy race")).length === 1, `${b.id}: the Museum does not have the full set once`);
  const old = save(); old.bosses[b.id] = 23; delete old.bossCrazy; check(Q.bossTwist(old, b) === all[0] && Q.twistsBeaten(old, b) === 0, `${b.id}: a save with 23 wins from before has twists beaten`);

  // the race: one rival, on the twist's road, at his pace for a slow car and a fast one
  const t = TRACKS.find(q => q.id === b.track), eng = ["toy", "cloud", "jungle"].includes(b.world) ? toyRace : race, def = CARS.find(c => c.id === b.car), G = garagesOf(b);
  for (const id of all) { const T = twistOf(id), share = [];
    for (const g of [{ car: CARS[0], ups: { engine: 0, turbo: 0, tires: 0, magnet: 0 }, lab: {} }, G.first, G.last]) { const st = statsFor(g.car, g.ups, g.lab); eng.setup(t, "race", g.car, st, { diff: "normal", boss: { ...b, def }, crazy: id }); share.push(eng.rivals[0].base / (st.maxSpeed + 0.4 * st.curveTop) / eng.home); check(eng.rivals.length === 1 && eng.rivals[0].boss, `${b.id} ${id}: ${eng.rivals.length} rivals, not the boss alone`); }
    check(Math.max(...share) / Math.min(...share) < 1.35, `${b.id} ${id}: his speed does not follow the car's (${share.map(q => q.toFixed(3)).join(" ")})`);
    if (T.rival) check(T.rival > 1 ? eng.rivalSize > 1.5 : eng.rivalSize < 0.8, `${b.id} ${id}: he is ${eng.rivalSize} big`);
    if (T.road) { const key = s => JSON.stringify([s.T.L ?? s.T.length, (s.T.segs || []).map(q => [q.coins?.length, q.boost, !!q.ramp, !!q.boxes, q.star, q.vent, q.snow]), (s.T.coins || []).length, (s.T.boxes || []).length, (s.T.blocks || []).length, (s.T.clouds || []).length, (s.T.vines || []).length, (s.T.rainbows || []).length]); const with_ = key(eng); eng.setup(t, "race", G.first.car, statsFor(G.first.car, G.first.ups, G.first.lab), { diff: "normal", boss: { ...b, def } }); check(with_ !== key(eng), `${b.id} ${id}: nothing of it is on the road`); }
    // his picture
    const pics = []; let nan = 0; const me = { ...CARS[0], body: "#123456" }, colors = [];
    const ctx = new Proxy({ font: "10px x", canvas: { width: SCENE.w, height: SCENE.h } }, { get: (o, k) => k in o ? o[k] : (...a) => { if (a.some(v => typeof v === "number" && !Number.isFinite(v))) nan++; if (k === "drawImage") pics.push(a.slice(1)); if (/^create/.test(k)) return { addColorStop: (_, c) => colors.push(c) }; if (k === "measureText") return { width: 5 }; }, set: (o, k, v) => { o[k] = v; if (k === "fillStyle") colors.push(v); return true; } });
    drawBossTwist(ctx, SCENE.w, SCENE.h, id, { track: t, icon: b.icon, def: { ...def, body: "#654321" }, me });
    check(!nan && colors.includes("#123456") && colors.includes("#654321"), `${b.id} ${id}: a car is not in his picture`); check(pics.length > 0, `${b.id} ${id}: his face is not in the picture`);
    const words = Q.bossWords(id); check(words.name && words.say && !/rival|them/i.test(words.name + words.say + words.word) || id === "balls" && /Steer around them/.test(words.say), `${b.id} ${id} says "${words.name} ${words.say}" of one boss`);
  }
}
check(Q.bossWords(null) == null, "words for no twist");
if (bad) { console.log(`✖ ${bad} of ${n} crazy boss checks failed`); process.exit(1); }
console.log(`All ${n} crazy boss checks passed`);
