// 🧸 v1.28.1 "Hide what cannot run": on a device that cannot show 3D (DEVICE.no3d in src/data.js), Toy Track World
// and everything only it gives (tracks, cars, goals, research, cup, boss, rank unlocks, missions) is hidden, and the
// rank cap stops at the first 3D world's rank, so no gauge ever waits on a world the device cannot show. The career
// run proves the gauges still fill (`CAREER_NO3D=1 npm run career`, a step of `npm run check`).
//   node scripts/test-no3d.mjs   (part of npm test)
import { readFileSync } from "node:fs";
const store = new Map();
globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
globalThis.addEventListener = () => {};
globalThis.document = { addEventListener() {}, hidden: false };
const { DEVICE, shown, worldShown, rankCap, rankUnlock, rankGauges, RANK_CAP, RANK_UNLOCKS, WORLDS, TRACKS, CARS, CUPS, BOSSES, GOALS, RESEARCH, worldOpen, trackOpen } = await import("../src/data.js");
const { S } = await import("../src/save.js");
const { todaysMissions } = await import("../src/missions.js");

let fails = 0, checks = 0;
const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } };
const toyTracks = TRACKS.filter(t => t.world === "toy");
// a player far into Toy Track World: Rank 40, the Shrink Ray done, every Toy track opened
const deep = { rank: 40, research: { shrinkRay: 1 }, opened: Object.fromEntries(toyTracks.map(t => [t.id, 1])), best: {}, bestD: {}, parent: {} };
const TOY_CARS = ["toyRacer", "loopLegend", "windup", "buggy"], TOY_GOALS = ["toy1", "loops25"];   // v1.75: the Stunt Show goals can be won on the Moon
const TOY_LAB = ["shrinkRay", "loopGrip", "boosterTune", "wallBumpers", "windUp"];
const goal = id => GOALS.find(g => g.id === id);
// ☁️ v1.29: Cloud Kingdom, the second 3D world: shown with 3D, hidden with no 3D like Toy Track World
// (🌴 v1.43: Dino Jungle's things are hidden with them)
const cloudThing = x => ["cloud", "jungle"].includes(x.world) || ["cloud", "jungle"].includes(x.cup), cloudW = WORLDS.find(w => w.id === "cloud");
// 🦕 M8: a world still being built (soon) is hidden on every device, so "everything" is everything but its things
const soonW = new Set(WORLDS.filter(w => w.soon).map(w => w.id)), built = x => !soonW.has(x.world);
const CLOUD_CARS = CARS.filter(cloudThing);

{ // a device that shows 3D: nothing changes
  DEVICE.no3d = false;
  check(worldOpen(deep, "toy") && toyTracks.every(t => trackOpen(deep, t)), "with 3D, Toy Track World opens as before");
  check(!cloudW.soon && rankCap() === RANK_CAP && RANK_CAP === 50, `with 3D, the cap is 50 (got ${rankCap()})`);
  check([...TRACKS, ...CARS, ...CUPS, ...BOSSES, ...GOALS, ...RESEARCH].every(x => shown(x) === built(x)), "with 3D, everything is shown");
  check(goal("carall").goal === CARS.length, `with 3D, Own every car counts ${CARS.length} cars (got ${goal("carall").goal})`);
  check(rankUnlock(35) === RANK_UNLOCKS[35], "with 3D, Rank 35 still opens Toy Track World");
}
{ // a device with no 3D
  DEVICE.no3d = true;
  check(!worldOpen(deep, "toy") && !worldShown(WORLDS.find(w => w.id === "toy")), "no 3D: Toy Track World never opens or shows");
  check(["earth", "moon", "ocean", "glacier"].every(id => worldShown(WORLDS.find(w => w.id === id))), "no 3D: the other worlds still show");
  check(toyTracks.length === 8 && toyTracks.every(t => !trackOpen(deep, t) && !shown(t)), "no 3D: no Toy track opens or shows, even ones opened before");
  check(TRACKS.filter(t => t.world !== "toy" && !cloudThing(t) && built(t)).every(shown), "no 3D: every other track shows");
  check(TOY_CARS.every(id => !shown(CARS.find(c => c.id === id))), "no 3D: the Toy cars are hidden (the Toy Cup's car by the cup's world)");
  check(CARS.filter(c => !TOY_CARS.includes(c.id) && !cloudThing(c)).every(shown), "no 3D: every other car shows");
  check(!shown(CUPS.find(c => c.id === "toy")) && !shown(BOSSES.find(b => b.id === "windup")), "no 3D: the Toy Cup and Major Wind-Up are hidden");
  check(TOY_GOALS.every(id => !shown(goal(id))) && GOALS.filter(g => !TOY_GOALS.includes(g.id) && !cloudThing(g)).every(shown), "no 3D: exactly the Toy goals are hidden");
  check(TOY_LAB.every(id => !shown(RESEARCH.find(r => r.id === id))) && RESEARCH.filter(r => !TOY_LAB.includes(r.id) && !cloudThing(r)).every(shown), "no 3D: exactly the Toy research is hidden");
  check(goal("carall").goal === CARS.length - TOY_CARS.length - CLOUD_CARS.length, `no 3D: Own every car counts the cars it can show (got ${goal("carall").goal})`);
  check(goal("tracks").goal === goal("golds").goal && goal("tracks").goal === TRACKS.filter(t => !t.season && t.world !== "toy" && !cloudThing(t) && built(t)).length, "no 3D: Open every track and Win on every track count the tracks it can show");
  const owner = { owned: CARS.map(c => c.id) };
  check(goal("carall").have(owner) === goal("carall").goal, "no 3D: owning every car it can show fills Own every car");
  check(rankCap() === 35, `no 3D: the cap is the first 3D world's rank, 35 (got ${rankCap()})`);
  check([35, 36, 38].every(r => rankUnlock(r) === null) && rankUnlock(33) === RANK_UNLOCKS[33], "no 3D: the Toy rank unlocks are not promised, the others are");
  // daily missions: a track mission never names a Toy track, and one picked before is moved to a track it can show
  Object.assign(S, deep, { missions: null });
  const open = i => trackOpen(S, TRACKS[i]) || TRACKS[i].world === "toy";   // as if the caller still offered the Toy tracks
  let toy = 0, tracks = 0;
  for (let d = 1; d <= 200; d++) { S.missions = null; for (const m of todaysMissions(`2027-01-${d}`, open).list) if (m.track) { tracks++; if (!shown(TRACKS.find(t => t.id === m.track))) toy++; } }
  check(tracks > 20 && toy === 0, `no 3D: ${toy} of ${tracks} track missions named a Toy track`);
  S.missions = { day: "2027-02-01", bonus: false, list: [{ kind: "track", track: "bedroom", goal: 1, have: 0, claimed: false, reward: 100 }] };
  const moved = todaysMissions("2027-02-01", open).list[0].track;
  check(shown(TRACKS.find(t => t.id === moved)), `no 3D: a Toy track mission picked before moves to a track it can show (got ${moved})`);
  DEVICE.no3d = false;
}
{ // ☁️ v1.29 Cloud Kingdom: with 3D it opens at Rank 40 with the Sky Balloon and the cap is 50 (Dino Jungle's); with no 3D it stays hidden
  // and the cap stays 35
  DEVICE.no3d = false;
  const sky = { rank: 45, research: { shrinkRay: 1, skyBalloon: 1 }, opened: {}, best: {}, bestD: {}, parent: {} };
  check(rankCap() === RANK_CAP && RANK_CAP === 50, `Cloud Kingdom on, with 3D: the cap is 50 (got ${rankCap()})`);
  check([...TRACKS, ...CARS, ...CUPS, ...BOSSES, ...GOALS, ...RESEARCH].every(x => shown(x) === built(x)), "Cloud Kingdom on, with 3D: everything is shown");
  check(worldOpen(sky, "cloud") && !worldOpen({ ...sky, research: { shrinkRay: 1 } }, "cloud") && !worldOpen({ ...sky, rank: 39 }, "cloud"), "Cloud Kingdom opens at Rank 40 with the Sky Balloon done");
  check([40, 41, 43].every(r => rankUnlock(r) === RANK_UNLOCKS[r]), "Cloud Kingdom on, with 3D: Ranks 40, 41 and 43 promise its world, cup and boss");
  // 🌴 v1.43 Dino Jungle opens at Rank 45 with the Mud Tires
  const wild = { ...sky, research: { ...sky.research, mudTires: 1 } };
  check(worldOpen(wild, "jungle") && !worldOpen(sky, "jungle") && !worldOpen({ ...wild, rank: 44 }, "jungle") && [45, 46].every(r => rankUnlock(r) === RANK_UNLOCKS[r]), "Dino Jungle opens at Rank 45 with the Mud Tires, and Ranks 45 and 46 promise its world and cup");
  DEVICE.no3d = true;
  check(rankCap() === 35 && !worldOpen(wild, "jungle") && !worldOpen(sky, "cloud") && TRACKS.filter(cloudThing).every(t => !shown(t)) && CLOUD_CARS.every(c => !shown(c)), `Cloud Kingdom on, no 3D: it stays hidden and the cap stays 35 (got ${rankCap()})`);
  DEVICE.no3d = false;
  // a world still being built (soon) is hidden and stops the cap at its rank, so a later world can be built the same way
  cloudW.soon = true;
  check(rankCap() === 40 && [40, 41, 43].every(r => rankUnlock(r) === null) && !shown(TRACKS.find(cloudThing)), "a world coming soon stops the cap at its rank and promises nothing");
  delete cloudW.soon;
}
{ // the screens use it (a quiet filter that is never connected would pass every check above)
  const src = p => readFileSync(new URL("../src/" + p, import.meta.url), "utf8");
  const main = src("main.js"), lab = src("lab.js"), garage = src("garage.js");
  check(/^set3d\(\);$/m.test(main) && /DEVICE\.no3d = !!toyDiag\.no3d \|\| !canGL\(\)/.test(main), "main.js finds out at start whether this device shows 3D");
  check((main.match(/hide3d\(/g) || []).length >= 4, "main.js hides 3D when the simplest 3D look stops or cannot start (3 places)");
  check(/lockedWorlds = \(\) => WORLDS\.filter\(w => worldShown\(w\)/.test(main), "the More worlds preview skips a hidden world");
  check(/GOALS\.filter\(shown\)/.test(main) && /claimable = \(\) => GOALS\.filter\(g => shown\(g\)/.test(main) && /TRACKS\.filter\(shown\)\.map/.test(main), "the Trophies screen hides hidden goals and tracks");
  check(/rankReady = \(\) => S\.rank < rankCap\(\)/.test(main) && !/RANK_CAP|RANK_UNLOCKS\[/.test(main), "the Racer Rank screen uses the device's cap and unlocks");
  check(/RESEARCH\.filter\(shown\)\.map/.test(lab) && /RESEARCH\.filter\(r => shown\(r\) && r\.tier === tier\)/.test(lab), "the Turbo Lab hides hidden research");
  check(/WORLDS\.filter\(worldShown\)/.test(garage) && /while \(!shown\(CARS\[idx\]\)\)/.test(garage) && /WORLDS\.filter\(w => worldShown\(w\) &&/.test(garage), "the Garage hides hidden worlds' cars and chips");
  // 🏆 v1.28.2: the Racer Rank screen draws its gauges from rankGauges, so the top rank shows them full
  const open = main.slice(main.indexOf("function openRank"), main.indexOf("$(\"rk-up\").onclick"));
  check(/const fr = rankGauges\(S\)/.test(open) && /\$\{f\.label\}/.test(open) && /\$\{f\.pct\}%/.test(open) && !/f\.have \/ f\.need \* 100|Math\.min\(f\.have, f\.need\)/.test(open), "the Racer Rank screen draws each gauge's fill and words from rankGauges");
}
{ // 🏆 v1.28.2 the top rank: no gauge counts toward a rank that cannot come, on either kind of device
  const player = rank => ({ rank, wins: 574, claimed: [], owned: ["zippy"], ups: {}, research: { coinBoost: 2 }, bestD: {}, cups: {}, mastery: {}, bosses: {}, parent: {} });
  for (const no3d of [false, true]) {
    DEVICE.no3d = no3d; const cap = rankCap(), kind = no3d ? "no 3D" : "with 3D";
    const top = rankGauges(player(cap));
    check(top.length === 4 && top.every(g => g.full && g.pct === 100 && g.label === "✔"), `${kind}: at the top rank (${cap}) every gauge is full with a ✔ and no count (got ${top.map(g => g.label).join(", ")})`);
    const below = rankGauges(player(cap - 1)), wins = below.find(g => g.id === "wins");
    check(wins.label === `${Math.min(574, wins.need)} / ${wins.need}` && wins.need > 0 && below.some(g => !g.full), `${kind}: one rank below the top the gauges still count toward the next rank (got ${wins.label})`);
  }
  DEVICE.no3d = false;
  const fresh = rankGauges(player(1)), lab = fresh.find(g => g.id === "research");
  check(lab.need === 0 && lab.full && lab.label === "✔ 0 / 0" && lab.pct === 100, `Rank 1's Research gauge (0 needed) stays full (got ${lab.label})`);
}
console.log(fails ? `\n✖ ${fails} of ${checks} no-3D checks failed` : `✔ ${checks} no-3D checks passed`);
process.exit(fails ? 1 : 0);
