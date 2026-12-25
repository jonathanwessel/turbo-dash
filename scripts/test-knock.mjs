// 💥 Checks for Last Car Out (v1.48, src/knock.js), part of npm test:
// 1. the line rule on both engines: at each line the last car goes out, one at a time, and the places add up
// 2. a player who is last at a line is out there, in the place they were in, and the race ends
// 3. the cars that are out meet nothing and are not drawn, and the replay shows them until they go
// 4. the levels, the start level of an old save, the tracks taking turns, the pay and the paint
// 5. a normal race is step for step what it was
import { fitWord, WORD_EM } from "../src/emoji.js";
import { CARS, RIVALS, TRACKS, PAINTS, OPEN_RANK, RANK_UNLOCKS, GOALS } from "../src/data.js";
import { KNOCK, isOut, isLast, lineAt, nextLine, carsLeft, levelDiff, nextLevel, startLevel, knockLevel, knockTrack, knockPay, rivalPace } from "../src/knock.js";
import { knockReward } from "../src/rules.js";
import { statsFor } from "../src/stats.js";
import { rng } from "../src/physics-common.js";
import { Replay } from "../src/replay.js";
import { runRace, race as classic, toyRace, pinRaces, STEP } from "./racebot.mjs";

let failed = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) { failed++; console.log("  ✖ " + msg); } };
const car = CARS.find(c => c.id === "champX"), ups = { engine: 3, turbo: 3, tires: 3, magnet: 0 }, T = id => TRACKS.find(t => t.id === id);

for (const [id, R] of [["candy", classic], ["crater", classic], ["bedroom", toyRace], ["vines", toyRace]]) {
  const seen = { 1: 0, last: 0 };
  for (const diff of [0, 60]) {   // 0: the player wins. 60: every rival is far faster, and the player is out at the first line
    pinRaces(3); Math.random = rng(9);
    let res = null; const words = [];
    R.hooks = { sfx() {}, engine() {}, onFinish: r => { res = r; } };
    R.setup(T(id), "race", car, statsFor(car, ups, {}), { diff: "normal", knock: { diff } });
    const outs = [];
    for (let t = 0; !res && t < 300; t += STEP) {
      const p = R.player, before = new Set(R.rivals.filter(isOut)), dist = new Map([...R.rivals, p].map(c => [c, c.dist])), k = R.knock.n, line = lineAt(R, k + 1);
      R.input.left = p.offset > 0.5; R.input.right = p.offset < -0.5; if (Math.random() < 0.02) R.useNitro();
      R.update(STEP);
      for (const c of R.rivals.filter(c => isOut(c) && !before.has(c))) {
        outs.push(c);
        const live = [...R.rivals.filter(q => !before.has(q) && q !== c), p];
        check(R.knock.n === k + 1 && live.every(q => q.dist >= line - 1) && dist.get(c) < line, `${id}: ${c.def.name} went out at line ${k + 1} without being the last to it`);
      }
      for (const q of R.popups) if (!q.seen) { q.seen = true; words.push(q.text); if (/LAST/.test(q.text)) check(isLast(R) || R.state !== "race", `${id}: told to hurry with a car behind`); }
      if (R.state === "race" && nextLine(R) !== null) check(nextLine(R) > p.dist, `${id}: the next line is behind the player`);
    }
    check(!!res, `${id}: the race never ended`); if (!res) continue;
    seen[res.place === 1 ? 1 : "last"]++;
    check(new Set(res.standings).size === 6 && res.standings.indexOf(0) === res.place - 1, `${id}: standings ${res.standings} do not fit place ${res.place}`);
    if (diff === 0) {
      check(res.place === 1 && outs.length >= 2 && outs.length <= 4 && carsLeft(R) === 6 - outs.length, `${id}: against slow rivals the player came ${res.place} with ${outs.length} cars out`);   // a player far ahead takes the finish line before the last cars reach theirs
      check(res.standings.slice(-outs.length).join() === outs.map(c => R.rivals.indexOf(c) + 1).reverse().join(), `${id}: the first car out is not the last in the standings (${res.standings})`);
      check(R.player.dist >= R.finishDist, `${id}: the race was won before the finish line`);
    } else {
      check(res.place >= 5 && outs.length === 6 - res.place && R.player.dist < lineAt(R, outs.length + 1), `${id}: the player was last at line ${outs.length + 1} and came ${res.place}`);
      check(words.includes("💥 OUT!") && words.includes("YOU'RE LAST!") && words.filter(q => /LAST/.test(q)).length <= outs.length + 1, `${id}: no word before or when the player goes out, or too many: ${words.join(", ")}`);
    }
    // the race drives on for a second, and its replay still plays and puts everything back
    for (let t = 0; t < 1.2; t += STEP) R.update(STEP);
    check(res.place === R.hud().pos, `${id}: the race bar says ${R.hud().pos} after place ${res.place}`);
    const end = R.rivals.map(c => c.dist), rp = new Replay(R); let steps = 0; while (rp.tick(1 / 30) && steps++ < 900); rp.end();
    check(steps > 60 && R.rivals.every((c, i) => c.dist === end[i]), `${id}: the replay did not put the cars back`);
  }
  check(seen[1] === 1 && seen.last === 1, `${id}: a win and an early out were not both seen`);
}
// the red place: only the last car still in, and only in this mode
{
  classic.setup(T("sunny"), "race", car, statsFor(car, ups, {}), { diff: "normal", knock: { diff: 0 } }); classic.state = "race";
  classic.player.dist = 5000; classic.rivals.forEach((c, i) => { c.dist = 6000 + i * 500; });
  check(isLast(classic) && classic.hud().last && classic.hud().pos === 6, "the last car is not marked");
  classic.rivals[0].dist = 4000; check(!classic.hud().last, "a car with one behind it is marked as last");
  classic.rivals[0].dist = -5e7; check(classic.hud().last && classic.hud().pos === 5 && classic.hud().progress[1].out, "with one car out, the fifth of five is not the last");
  classic.setup(T("sunny"), "race", car, statsFor(car, ups, {}), { diff: "normal" }); classic.state = "race"; classic.rivals.forEach(c => { c.dist = 9000; });
  check(!classic.hud().last && !classic.hud().knock && nextLine(classic) === null, "a normal race has lines");
}
// both engines: the last flag, and the rivals really drive at rivalPace and pick up at rivalPick (a part never connected is silent)
for (const [id, R] of [["sunny", classic], ["bedroom", toyRace]]) {
  const go = (knock, t) => { pinRaces(2); Math.random = rng(6); R.hooks = { sfx() {}, engine() {}, onFinish() {} }; R.setup(T(id), "race", car, statsFor(car, ups, {}), { diff: "normal", knock }); R.state = "race"; for (let q = 0; q < t; q += STEP) R.update(STEP); return R.rivals[0]; };
  const flag = (d, others) => { R.player.dist = d; R.rivals.forEach((c, i) => { c.dist = others + i; }); return R.hud().last; };
  go({ diff: 6 }, 0); check(flag(50, 90) === true && flag(90, 50) === false, `${id}: the race bar's last car is wrong`);
  go(null, 0); check(flag(50, 90) === false, `${id}: a normal race marks a last car`);
  const fast = go({ diff: 18 }, 1).speed, slow = go({ diff: 6 }, 1).speed; check(fast > slow * 1.3, `${id}: the rivals of a high level do not speed up faster (${fast.toFixed(1)}, ${slow.toFixed(1)})`);
  const c = go({ diff: 2 }, 0), base = c.base; c.speed = base; for (let q = 0; q < 0.6; q += STEP) R.update(STEP); const top = c.speed;
  check(top < base * 0.86, `${id}: the rivals drive at their whole speed from the start (${(top / base).toFixed(2)})`);
}
// a normal race is what it was: the same with the mode's rivals set to the track's own difficulty, up to the first line
{
  const at = (knock, tweak) => { pinRaces(5); Math.random = rng(4); classic.hooks = { sfx() {}, engine() {}, onFinish() {} }; classic.setup(T("lava"), "race", car, statsFor(car, ups, {}), { diff: "normal", knock }); if (tweak) classic.knock = null; for (let t = 0; t < 9; t += STEP) classic.update(STEP); return [classic.player, ...classic.rivals].map(c => c.dist).join(); };
  check(at(null) === at({ diff: T("lava").diff }, true) && at(null) !== at({ diff: 0 }), "a normal race is not what it was, or the levels change nothing");
}
// the rivals start gently and reach their whole speed at KNOCK.build of the way
{
  const at = f => rivalPace({ player: { dist: f * 1000 }, finishDist: 1000 });
  check(at(-0.1) === KNOCK.gentle && at(KNOCK.build) === 1 && at(1) === 1 && at(0.3) > KNOCK.gentle && at(0.3) < 1, "the rivals do not build up their speed");
}
// the levels
check(levelDiff(1) === 0 && nextLevel(5, 1) === 6 && nextLevel(5, 2) === 5 && [3, 4, 5, 6].every(p => nextLevel(5, p) === 4) && nextLevel(1, 6) === 1 && nextLevel(KNOCK.max, 1) === KNOCK.max, "the level steps are wrong");
const save = o => ({ rank: 20, coins: 0, races: 0, wins: 0, best: {}, bestD: {}, opened: {}, research: {}, paints: ["stock"], stats: {}, school: { boosts: [] }, chipLog: {}, dirt: {}, days: {}, history: [], museum: [], car: "zippy", knock: { lvl: 0, best: 0, wins: 0, races: 0 }, ...o });
check(startLevel(save({})) === 1 && startLevel(save({ bestD: { "space:normal": 1 } })) === 15 && startLevel(save({ bestD: { "space:easy": 1, "sunny:normal": 1 } })) === 1, "an old save starts on the wrong level");
{
  const S = save({ bestD: { "sunny:normal": 1, "beach:normal": 1 } }), ids = [];
  for (let k = 0; k < 8; k++) { ids.push(knockTrack(S, "earth").id); S.knock.races++; }
  check(new Set(ids).size === 4 && ids[0] === ids[4] && !ids.includes("haunted"), `the open tracks do not take turns: ${ids}`);
  check(knockTrack(S, "moon") === null, "a closed world gives a track");
}
// every word of the mode fits the picture, its long side or its short side up
for (const def of RIVALS) for (const [W, H] of [[360, 380], [740, 360], [1280, 800], [800, 700]]) {
  const text = `💥 ${def.name.toUpperCase()} OUT!`, f = fitWord(text, H * 0.08 * 1.3, W, 0.1 * W), half = f.px * [...text].length * WORD_EM / 2;
  check(W / 2 + f.off + half <= W && W / 2 + f.off - half >= 0 && f.px >= Math.min(H * 0.104, 20), `"${text}" does not fit ${W}x${H}`);
}
check(fitWord("BAM!", 40, 1280, 90).px === 40 && fitWord("BAM!", 40, 1280, 90).off === 90, "a short word is moved or shrunk");
// the pay, the wins and the paint
{
  const S = save({ bestD: { "space:normal": 1 } }), t = T("sunny"), blaze = PAINTS.find(p => p.knock), run = place => { const c = S.coins; return { ...knockReward(S, t, { place, coins: 10, stats: {} }, { day: "2027-01-01" }), got: S.coins - c }; };
  const lost = run(6); check(lost.from === 15 && lost.to === 14 && lost.got === knockPay(15, 6) + 10 && S.wins === 0 && S.races === 1, "a loss does not pay or step as written");
  const wins = [1, 2, 3, 4, 5, 6].map(() => run(1));
  check(wins.map(w => !!w.paint).join() === "false,false,false,false,true,false" && S.paints.filter(p => p === blaze.id).length === 1, "the paint does not come at the fifth win, once");
  check(S.knock.lvl === 20 && S.knock.best === 20 && S.knock.wins === 6 && S.wins === 6 && !S.best.sunny && !S.bestD["sunny:normal"], "wins, levels or a track's medal are counted wrong");
  check(run(3).to === 19 && S.knock.best === 20, "a loss lowers the best level");
  check(knockPay(20, 1) > knockPay(10, 1) && KNOCK.share.every((s, i) => !i || s < KNOCK.share[i - 1]) && KNOCK.share.length === 6, "a higher level or place does not pay more");
  check(blaze.price === null && GOALS.filter(g => g.icon === "💥" && g.id.startsWith("out")).every(g => g.have(S) >= 0 && g.have({}) === 0), "the paint is for sale, or a goal fails on an old save");
  check(RANK_UNLOCKS[OPEN_RANK.knock]?.text.includes("Last Car Out"), "Racer Rank does not promise it at its rank");
}
console.log(failed ? `\n${failed} of ${n} Last Car Out checks FAILED` : `All ${n} Last Car Out checks passed`);
process.exit(failed ? 1 : 0);
