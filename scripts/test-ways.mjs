// 🐢 v1.54 the way out of a run of losses (src/ways.js): when it comes, where it goes, and that the game and the bot both use it.
//   node scripts/test-ways.mjs   (part of npm test)
import { readFileSync } from "node:fs";
import { BONUS_TRACKS, BOSSES, CARS, CUPS, DIFFS, OPEN_RANK, TRACKS, WORLDS, worldOpen, UPGRADES, UPGRADE_MAX, playableDiffs, trackOpen, upgradeCost } from "../src/data.js";
import { WAYS, canGoFaster, carWay, easierRace, goalTrack, heldByEasy, keyRace, kindsShown, lossRun, rankLine, tileWay, worldLock } from "../src/ways.js";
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
{ // 🗺️ v1.68 every car says how to get it, at every rank, and its button leads somewhere that is open
  const kits = { moonTires: 1, snorkel: 1, iceStuds: 1, shrinkRay: 1, skyBalloon: 1, mudTires: 1 }, seen = new Set();
  for (const all of [false, true]) for (const rank of [1, 5, 9, 14, 15, 16, 21, 25, 28, 30, 35, 38, 43, 50]) {
    const S = save({ rank, coins: 2000, stats: { rings: 137 }, chase: { wins: 16 }, school: { math: { laps: 4 }, word: { laps: 3 } }, bosses: {}, research: all ? kits : {}, opened: all ? Object.fromEntries(TRACKS.map(t => [t.id, 1])) : {} });
    for (const c of CARS) {
      const w = carWay(S, c), at = `${c.name} at Rank ${rank}`; if (c.id === "zippy") { check(w === null, "the player's own car has a way"); continue; }
      if (!w) { check(false, at + " has no way"); continue; } seen.add(w.go + (w.tab || ""));
      check(w.say && !/\d|undefined/.test(w.say) && (w.go === "buy") === (w.go === "buy" && S.coins >= c.price), `${at}: the button says ${w.say}`); check(w.pics.length > 0 && w.pics.every(([i]) => i), at + ": no picture"); check(w.have >= 0 && w.have <= w.need || !w.need, `${at}: the bar is ${w.have} of ${w.need}`);
      check((w.go === "buy" || w.go === "coins") === (c.price != null && worldOpen(S, c.world || "earth")), `${at}: ${w.go}`);
      if (w.go === "rank") check(w.rank > rank && !!w.what, `${at}: a rank to wait for that is reached (${w.rank})`);
      if (w.go === "world") check(!worldOpen(S, w.world), at + ": a preview of an open world");
      if (w.go === "tracks") { check(worldOpen(S, w.world) && rank >= (OPEN_RANK[w.tab === "boss" && c.earn ? "chase" : w.tab] || 0), at + ": its tab is not open");
        const cup = CUPS.find(x => x.id === c.cup), boss = BOSSES.find(x => x.id === c.boss), need = cup ? cup.tracks : boss ? [boss.track] : [];
        check(c.earn || (w.tab !== "races") === need.every(id => trackOpen(S, T(id))), `${at}: ${w.tab}, whatever tracks are open`); }
    }
  }
  check(["buy", "coins", "world", "rank", "school", "town", "tracksraces", "trackscups", "tracksboss"].every(k => seen.has(k)), "ways met: " + [...seen].join(" "));
  const S = save({ rank: 21, research: kits, coins: 900, stats: { rings: 137 }, chase: { wins: 16 } }), way = id => carWay(S, CARS.find(c => c.id === id));
  check(way("hopper").have === 137 && way("hopper").need === 500 && way("coinTruck").have === 16 && way("coinTruck").tab === "boss" && way("bolt")?.count === "900 / " + CARS.find(c => c.id === "bolt")?.price, "a count on a car's way is wrong");
}
{ // ▦ v1.76 the tiles of All cars: the same way as the car's own card, and the four cars of a shut world each show another one
  const kits = Object.fromEntries(WORLDS.filter(w => w.kit).map(w => [w.kit, 1])), worldOf = c => c.world || CUPS.find(k => k.id === c.cup)?.world || "earth"; let shutSeen = 0;
  for (const all of [false, true]) for (const rank of [1, 9, 14, 21, 28, 35, 43, 50]) {
    const S = save({ rank, stats: { rings: 137 }, chase: { wins: 16 }, school: { math: { laps: 4 }, word: { laps: 3 } }, bosses: {}, research: all ? kits : {} });
    check(tileWay(S, CARS[0]) === null, "the player's own car has a way on its tile");
    for (const c of CARS.slice(1)) { const y = tileWay(S, c), w = carWay(S, c), far = !worldOpen(S, worldOf(c)), at = `${c.name}'s tile at Rank ${rank}`;
      check(y.icon && /^\p{L}/u.test(y.say) && !/\d|undefined/.test(y.say) && !/^Try /.test(y.say), `${at} says ${y.say}`);
      if (far) { shutSeen++; check(y.shut && !y.count && !/Rank/.test(y.say), at + " in a shut world has no lock, or a count of its own"); }
      else check(w.say.endsWith(y.say) && y.count === w.count && y.icon === w.pics[0][0] && y.shut === w.pics[0][1], at + " and its card say two things"); }
    for (const w of WORLDS) { const mine = CARS.filter(c => worldOf(c) === w.id && c.id !== "zippy"), lock = worldLock(S, w); check(!lock === worldOpen(S, w.id) && (!lock || lock === (rank < w.rank ? "🔒 Rank " + w.rank : "🔒 Turbo Lab")), `${w.id} at Rank ${rank}: ${lock}`);
      if (lock) check(new Set(mine.map(c => tileWay(S, c).icon)).size === mine.length, `two cars of ${w.id} show the same picture`); } }
  check(shutSeen > 100, "only " + shutSeen + " tiles of shut worlds were read");
  const garage = readFileSync(new URL("../src/garage.js", import.meta.url), "utf8"); check(/const y = tileWay\(S, c\);/.test(garage) && /worldLock\(S, w\)/.test(garage), "All cars does not use the rule");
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
{ // 🔑 v1.54.1 a win on Easy that opened nothing goes on to the same track on Normal, and only then
  const won = b => save({ bestD: b }), k = (S, id, d) => { const w = keyRace(S, T(id), d); return w && [w.track.id, w.diff, w.opens.id].join(":"); };
  check(k(won({ "sunny:easy": 1 }), "sunny", "easy") === "sunny:normal:beach", `a win on Easy goes on to ${k(won({ "sunny:easy": 1 }), "sunny", "easy")}`);
  check(k(won({ "sunny:easy": 1, "sunny:normal": 1 }), "sunny", "easy") === null && k(won({ "sunny:easy": 1, "sunny:hard": 1 }), "sunny", "easy") === null, "a track already won on Normal or Hard asks for it again");
  check(k(won({ "sunny:normal": 1 }), "sunny", "normal") === null && k(won({ "sunny:easy": 1 }), "sunny", "normal") === null, "a race on Normal goes on to Normal"); check(k(won({ "sunny:easy": 2 }), "sunny", "easy") === null, "a lost Easy race counts as won");
  check(k({ ...won({ "sunny:easy": 1 }), parent: { diffs: ["easy"] } }, "sunny", "easy") === null, "Normal was offered where a parent took it off"); check(k({ ...won({ "sunny:easy": 1 }), rank: 5, parent: { diffs: ["easy", "hard"] } }, "sunny", "easy") === "sunny:hard:beach", "Easy did not go on to Hard with Normal off");
  check(k({ ...won({ "sunny:easy": 1 }), opened: { beach: 1 } }, "sunny", "easy") === null, "a track that is open already is promised");
  for (const n of TRACKS.filter(n => n.after && n.rank)) check(heldByEasy(won({ [n.after + ":easy"]: 1, [n.after + ":hard"]: 1 }), T(n.after)) === null, n.id + " waits for a rank, and a Hard win behind it is asked for again");
  // no track in the game is left with an Easy win, a shut track behind it, and no way on
  for (const t of TRACKS.filter(t => TRACKS.some(n => n.after === t.id && !n.season))) { const S = won({ [t.id + ":easy"]: 1 }), shut = heldByEasy(S, t); check(!shut || (keyRace(S, t, "easy")?.track === t && !trackOpen(S, shut)), t.id + " won on Easy leads nowhere"); }
}
{ // 🔧 only when the coins cover something that makes the player's own car faster
  const c = upgradeCost("zippy", 0), S = save(); check(!canGoFaster({ ...S, coins: c - 1 }) && canGoFaster({ ...S, coins: c }), "the 🔧 button does not follow the coins");
  check(!canGoFaster({ ...S, coins: 1e12, ups: { zippy: ups(UPGRADE_MAX) } }), "a full car can still go faster"); check(!canGoFaster({ ...S, coins: 1e12, ups: { zippy: { ...ups(UPGRADE_MAX), magnet: 0 } } }), "a Magnet counts as faster");
  const dear = CARS.find(k => k.tier > 3 || CARS.indexOf(k) === 5); check(!canGoFaster({ ...S, car: dear.id, owned: ["zippy", dear.id], ups: { zippy: ups(0), [dear.id]: ups(0) }, coins: c }), "another car's cheaper upgrade counted");
}
{ // 🎯 v1.55 the track to win next: the key to a locked one first, then one never won, and on Normal only when Easy is in the way
  const base = o => save({ world: "earth", diff: "normal", rank: 1, history: [], ...o }), g = S => { const w = goalTrack(S); return w && w.track.id + (w.onNormal ? ":n" : ""); };
  check(g(base()) === "sunny", `a new player is sent to ${g(base())}`); check(g(base({ bestD: { "sunny:easy": 1 } })) === "sunny:n" && g(base({ diff: "easy" })) === "sunny:n", "an Easy win or the Easy level does not say on Normal");
  check(g(base({ bestD: { "sunny:normal": 1 } })) !== "sunny" && trackOpen(base({ bestD: { "sunny:normal": 1 } }), goalTrack(base({ bestD: { "sunny:normal": 1 } })).track), "a won track is still the goal, or a shut one is");
  check(g(base({ bestD: { "sunny:easy": 1 }, parent: { diffs: ["easy"] } })) !== "sunny" && !/:n/.test(g(base({ parent: { diffs: ["easy"] }, diff: "easy" }))), "Normal is asked where a parent took it off");
  const all = base({ rank: 50, bestD: Object.fromEntries(TRACKS.map(t => [t.id + ":normal", 1])) }); check(goalTrack(all) === null, "every track won, and one is still the goal");
  const last = TRACKS.find(t => t.world === "earth" && !t.season && !TRACKS.some(n => n.after === t.id)); if (last) { const b = { ...all.bestD }; delete b[last.id + ":normal"]; check(g({ ...all, bestD: b, opened: { [last.id]: 1 } }) === last.id, "a track never won is not the goal once every key is won"); }
}
{ // the kind badges wait for their card, and the line under the rank says what waits and how to get there
  check(!kindsShown(save(), false) && kindsShown(save(), true) && kindsShown(save({ owned: ["zippy", "bolt"] }), false), "the kind badges show before their card, or never");
  const un = { icon: "🔬", text: "Turbo Lab" }, fill = " Fill the bars to rank up!";
  check(rankLine({ rank: 1 }, un, null, false) === "Rank 2 opens 🔬 Turbo Lab." + fill, "the next rank's line"); check(rankLine({ rank: 1 }, un, { what: "Missions", rank: 7 }, false) === "🔒 Rank 7 opens Missions. Fill the bars for Rank 2 first!", "a tapped lock's line");
  check(rankLine({ rank: 7 }, un, { what: "Missions", rank: 7 }, false) === "Rank 8 opens 🔬 Turbo Lab." + fill, "a lock that is open is still promised"); check(!rankLine({ rank: 1 }, un, null, true).includes("Fill") && rankLine({ rank: 3 }, null, null, false) === "Next is Rank 4." + fill, "full bars are asked for again, or a rank that opens nothing");
}
{ // connected: the card offers it after the gift, the race it starts is on its level, the Again after it too, and the words about a faster car come only with the button
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8"), career = readFileSync(new URL("./career.mjs", import.meta.url), "utf8");
  check(/paintWays\(endedRace\)/.test(main) && /\(ended\.won \? keyRace : easierRace\)\(S, ended\.track, ended\.diff\)/.test(main) && /run = RACE\(wayTo\.diff/.test(main), "the result card does not use the rule");
  check(/"normal" : runDiff\(\), helper/.test(main) && /raceReward\(S, currentTrack, r, \{ diff, boss/.test(main) && /rollChests\(S, currentTrack, diff\)/.test(main) && /RACE\(run\.diff\)/.test(main), "a race one level down is raced, paid or run again on another level");
  check((main.match(/"Make your car faster/g) || []).length === (main.match(/canGoFaster\(S\) \? "Make your car faster/g) || []).length, "Make your car faster is said with no button that goes there");
  check(/run\.kind !== "cup" && !easierRace\(S, currentTrack, diff\) && canGoFaster\(S\) \? "Make your car faster/.test(main), "the words name a faster car beside a green Easier, or in a cup, which has no 🔧");
  check((main.match(/mode = "result"/g) || []).length === (main.match(/mode = "result";.*paintWays\(null\)/g) || []).length, "a result card can keep the last one's ways out");
  check(/r\.place === 1 && run\.kind === "race" \? keyRace\(S, currentTrack, diff\)/.test(main) && /heldByEasy\(S, TRACKS\.find/.test(main), "the card or the lock does not say what an Easy win leaves shut");
  check(/const goal = goalTrack\(S\); if \(goal\) return/.test(main) && /goal = goalTrack\(S\)\?\.track/.test(main), "Main Street's sign and the gold frame do not come from one rule");
  // 🔒 every lock that waits for a rank leads to Racer Rank: no handler shakes and stops, or only says the number
  check(!/Opens at Rank \$|open at Rank "/.test(main) && !/(!unlocked\(i\)|S\.rank < [^)]*|!bossOpen\(b\)|!cupOpen\(cup\))\) \{ sfx\("nope"\)/.test(main), "a rank lock only shakes");
  check((main.match(/trackLock\(c, TRACKS\[i\]\)/g) || []).length === 3 && (main.match(/lockGo\(/g) || []).length >= 6, "a lock lost its way to Racer Rank");
  check(/easierRace\(S, lastPick\.track, lastPick\.diff\)/.test(career), "the newcomer bot does not use the rule");
}
console.log(fails ? `\n${fails} of ${checks} way out checks FAILED` : `All ${checks} way out checks passed`); process.exit(fails ? 1 : 0);
