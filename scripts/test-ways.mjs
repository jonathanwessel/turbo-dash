// 🐢 v1.54 the way out of a run of losses (src/ways.js): when it comes, where it goes, and that the game and the bot both use it.
//   node scripts/test-ways.mjs   (part of npm test)
import { readFileSync } from "node:fs";
import { BONUS_TRACKS, CARS, DIFFS, TRACKS, UPGRADES, UPGRADE_MAX, playableDiffs, trackOpen, upgradeCost } from "../src/data.js";
import { WAYS, canGoFaster, easierRace, lossRun } from "../src/ways.js";
let fails = 0, checks = 0; const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } };
const T = id => TRACKS.find(t => t.id === id), row = p => ({ p }), ups = n => Object.fromEntries(UPGRADES.map(u => [u.id, n]));
const save = o => ({ car: "zippy", owned: ["zippy"], ups: { zippy: ups(0) }, coins: 0, rank: 1, research: {}, opened: {}, best: {}, bestD: {}, parent: { diffs: ["easy", "normal", "hard"] }, history: [row(4), row(3)], ...o });
const at = (S, id, diff) => { const w = easierRace(S, T(id), diff); return w && w.track.id + ":" + w.diff; };

// the run of losses is counted from the newest race back to the last win
check(lossRun(save({ history: [] })) === 0 && lossRun(save({ history: [row(1), row(5)] })) === 0 && lossRun(save({ history: [row(2), row(6), row(1), row(4)] })) === 2 && lossRun(save()) === 2, "a run of losses is counted wrong");
{ // it comes with the second loss in a row, never after one loss or a win
  const S = save({ bestD: { "sunny:normal": 1 } });
  check(WAYS.losses === 2 && at(S, "desert", "normal") === "sunny:normal", `two losses on Desert Dunes offer ${at(S, "desert", "normal")}`);
  check(at({ ...S, history: [row(4), row(1)] }, "desert", "normal") === null, "one loss offered an easier race"); check(at({ ...S, history: [row(1), row(4), row(4)] }, "desert", "normal") === null, "a win offered an easier race");
}
{ // the hardest won track below this one, then lower each time, then a level down, then nothing
  const S = save({ bestD: { "sunny:normal": 1, "beach:normal": 1, "desert:normal": 2 }, opened: { desert: 1 } }), hard = ["sunny", "beach"].map(T).sort((a, b) => b.diff - a.diff);
  check(at(S, "desert", "normal") === hard[0].id + ":normal", `not the hardest won track, but ${at(S, "desert", "normal")}`); check(at(S, hard[0].id, "normal") === hard[1].id + ":normal", "a loss on that one does not go lower");
  check(at(S, "sunny", "normal") === "sunny:easy", "nothing won below does not go to Easy on the same track"); check(at(S, "sunny", "easy") === null, "Easy on the first track still offers something");
  check(at(save({ bestD: { "sunny:normal": 2 } }), "desert", "normal") === "desert:easy", "a track with a loss counted as won"); check(at({ ...S, rank: 5 }, "desert", "hard") === "desert:normal", "a win on Normal counted as a win on Hard");
}
{ // the levels a parent allows, and only them
  const only = d => save({ rank: 5, parent: { diffs: d } });
  check(at(only(["normal", "hard"]), "sunny", "normal") === null, "Easy was offered where a parent took it off"); check(at(only(["easy", "hard"]), "sunny", "hard") === "sunny:easy", "Hard did not go to Easy with Normal off");
}
{ // on every track at every level: always easier, open, and in the same world
  const S = save({ rank: 50, bestD: Object.fromEntries(TRACKS.flatMap((t, i) => i % 3 ? DIFFS.map(d => [t.id + ":" + d.id, 1]) : [])), opened: Object.fromEntries(TRACKS.map(t => [t.id, 1])), research: { moonTires: 1, snorkel: 1, iceStuds: 1, shrinkRay: 1, skyBalloon: 1, mudTires: 1 } });
  for (const t of [...TRACKS, ...BONUS_TRACKS]) for (const [i, d] of DIFFS.entries()) { const w = easierRace(S, t, d.id); if (!w) { check(i === 0, `${t.id} ${d.id} has no way out`); continue; }
    check(w.diff === d.id ? w.track.diff < t.diff && S.bestD[w.track.id + ":" + d.id] === 1 && trackOpen(S, w.track) && (w.track.world || "earth") === (t.world || "earth") : w.track === t && DIFFS.findIndex(x => x.id === w.diff) < i && playableDiffs(S).includes(w.diff), `${t.id} ${d.id} goes to ${w.track.id} ${w.diff}`); }
}
{ // 🔧 only when the coins cover something that makes the player's own car faster
  const c = upgradeCost("zippy", 0), S = save(); check(!canGoFaster({ ...S, coins: c - 1 }) && canGoFaster({ ...S, coins: c }), "the 🔧 button does not follow the coins");
  check(!canGoFaster({ ...S, coins: 1e12, ups: { zippy: ups(UPGRADE_MAX) } }), "a full car can still go faster"); check(!canGoFaster({ ...S, coins: 1e12, ups: { zippy: { ...ups(UPGRADE_MAX), magnet: 0 } } }), "a Magnet counts as faster");
  const dear = CARS.find(k => k.tier > 3 || CARS.indexOf(k) === 5); check(!canGoFaster({ ...S, car: dear.id, owned: ["zippy", dear.id], ups: { zippy: ups(0), [dear.id]: ups(0) }, coins: c }), "another car's cheaper upgrade counted");
}
{ // connected: the card offers it after the gift, the race it starts is on its level, the Again after it too, and the words about a faster car come only with the button
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8"), career = readFileSync(new URL("./career.mjs", import.meta.url), "utf8");
  check(/paintWays\(lostRace\)/.test(main) && /easierRace\(S, lost\.track, lost\.diff\)/.test(main) && /run = RACE\(wayTo\.diff/.test(main), "the result card does not use the rule");
  check(/"normal" : runDiff\(\), helper/.test(main) && /raceReward\(S, currentTrack, r, \{ diff, boss/.test(main) && /rollChests\(S, currentTrack, diff\)/.test(main) && /RACE\(run\.diff\)/.test(main), "a race one level down is raced, paid or run again on another level");
  check((main.match(/"Make your car faster/g) || []).length === (main.match(/canGoFaster\(S\) \? "Make your car faster/g) || []).length, "Make your car faster is said with no button that goes there");
  check(/run\.kind !== "cup" && !easierRace\(S, currentTrack, diff\) && canGoFaster\(S\) \? "Make your car faster/.test(main), "the words name a faster car beside a green Easier, or in a cup, which has no 🔧");
  check((main.match(/mode = "result"/g) || []).length === (main.match(/mode = "result";.*paintWays\(null\)/g) || []).length, "a result card can keep the last one's ways out");
  check(/easierRace\(S, lastPick\.track, lastPick\.diff\)/.test(career), "the newcomer bot does not use the rule");
}
console.log(fails ? `\n${fails} of ${checks} way out checks FAILED` : `All ${checks} way out checks passed`); process.exit(fails ? 1 : 0);
