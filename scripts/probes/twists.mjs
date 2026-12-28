// How each crazy race (v1.61, src/crazy.js) compares with the same race without it: wins in 100, the middle place, coins from the road and seconds.
// One process per twist, side by side (about a minute). It is where TWISTS' pace numbers come from.
//   node scripts/probes/twists.mjs [races each] [bot,bot] [pace,pace]   -> each twist at these paces instead of its own
//   WORLD=moon node scripts/probes/twists.mjs                           -> that world's twists on its own roads, with the garages of its ranks (v1.62). TWO=1 reads its pairs, THREE=1 its threes (v1.67)
import { spawn } from "node:child_process"; import { availableParallelism } from "node:os";
import { pinRaces, runRace } from "../racebot.mjs"; import { CARS, TRACKS } from "../../src/data.js"; import { PACES, doublesIn, singlesIn, triplesIn } from "../../src/crazy.js"; import { rng } from "../../src/physics-common.js";
const [n = "30", bots = "new,kid", paces = "own", one] = process.argv.slice(2);
// garages of Rank 8 to 12, each on roads it wins and on ones it almost wins
const WORLD = process.env.WORLD || "earth";
// the Moon's are the career's own at Ranks 20, 22 and 24 (CAREER_SNAP), with the Lab it has by then, and one car with fewer upgrades
// v1.63: Deep Blue's at Ranks 26, 28 and 30, Glacier Rink's at Ranks 31, 33 and 35, all their upgrades bought by then
// v1.64: Toy Track World's at Ranks 36, 38 and 40
// v1.65: Cloud Kingdom's at Ranks 40, 42 and 45
// v1.66: Dino Jungle at Ranks 45 and 47 (the career's own Lab)
const LABS = { earth: {}, jungle: { headStart: 5, turboTanks: 10, magnetField: 10, bumper: 5, bigRamps: 5, loopGrip: 5, boosterTune: 5, wallBumpers: 5, windUp: 5, mudTires: 1, mudFlaps: 4, vineCatcher: 4 }, cloud: { headStart: 5, turboTanks: 10, magnetField: 10, bumper: 5, bigRamps: 5, loopGrip: 4, boosterTune: 4, wallBumpers: 4, windUp: 4, windShield: 3, rainbowShine: 2 }, toy: { headStart: 5, turboTanks: 10, magnetField: 10, bumper: 5, bigRamps: 5, loopGrip: 3, boosterTune: 3, wallBumpers: 3 }, ocean: { headStart: 5, turboTanks: 10, magnetField: 10, bumper: 5, bigRamps: 5, moonTires: 1, thrusters: 3, ringMagnet: 3, snorkel: 1, propellers: 2, fins: 2, pearlDiver: 2 },
  glacier: { headStart: 5, turboTanks: 10, magnetField: 10, bumper: 5, bigRamps: 5, moonTires: 1, thrusters: 5, ringMagnet: 5, snorkel: 1, propellers: 4, fins: 4, pearlDiver: 4, iceStuds: 1, snowChains: 3, driftMaster: 3, snowplow: 3 },
  moon: { headStart: 5, turboTanks: 9, magnetField: 9, bumper: 5, bigRamps: 5, moonTires: 1, thrusters: 2, ringMagnet: 2 } };
const LAB = LABS[WORLD];
const CASES = WORLD === "jungle" ? [["stormCrown", 5, ["vines", "stampede"]], ["digger", 5, ["stampede", "logs"]], ["jeep", 5, ["logs", "volcano", "vines"]]] : WORLD === "cloud" ? [["windup", 5, ["rainbow", "bounce"]], ["puff", 5, ["bounce", "windy"]], ["stormCrown", 5, ["windy", "storm", "rainbow"]]] : WORLD === "toy" ? [["buggy", 5, ["bedroom", "blocks"]], ["loopLegend", 5, ["kitchen", "double", "toybox"]], ["windup", 5, ["grandprix", "choochoo", "bedtime"]]] : WORLD === "ocean" ? [["sub", 5, ["kelp", "reef"]], ["diver", 5, ["sunken", "whirlpool", "wreck"]], ["kraken", 5, ["turtles", "trench", "midnight"]]]
  : WORLD === "glacier" ? [["frost", 5, ["icecave", "frozenlake"]], ["snowcat", 5, ["snowball", "penguins", "summit"]], ["polar", 5, ["icebridge", "aurora", "snowstorm"]]] : WORLD === "moon" ? [["champX", 5, ["crater", "moonbase"]], ["rover", 3, ["crater", "meteor"]], ["comet", 5, ["asteroid", "launch"]], ["starfire", 5, ["earthrise", "bigcrater", "darkside"]]] : [["shark", 3, ["farm", "fair", "snow"]], ["champX", 3, ["river", "autumn", "candy"]], ["champX", 5, ["night", "lava", "space"]]];
if (one === undefined) { process.stderr.setMaxListeners(0);
  const jobs = ["", ...(process.env.THREE ? triplesIn : process.env.TWO ? doublesIn : singlesIn)(WORLD).flatMap(q => paces.split(",").map(p => q.id + "@" + p))], out = {}; let k = 0;
  await Promise.all(Array.from({ length: Math.min(jobs.length, availableParallelism() - 4) }, async () => { while (k < jobs.length) { const id = jobs[k++]; out[id] = await new Promise((ok, no) => { let s = ""; const p = spawn(process.execPath, [import.meta.filename, n, bots, paces, id || "-"]); p.stdout.on("data", d => s += d); p.stderr.pipe(process.stderr); p.on("close", c => c ? no(new Error(id + " stopped")) : ok(JSON.parse(s))); }); } }));
  for (const b of bots.split(",")) for (const id of jobs) { const q = out[id][b]; console.log(`${b} ${(id || "plain").padEnd(11)} wins ${q.win.toFixed(0).padStart(3)} in 100, place ${q.place.toFixed(1)}, coins ${q.coins.toFixed(0)}, ${q.time.toFixed(1)} s, by case ${q.by.join(" ")}`); }
} else {
  const res = {}, [tw, pace] = one.split("@"); if (pace && pace !== "own") PACES[WORLD][tw] = +pace;
  for (const bot of bots.split(",")) { const all = [], by = [];
    for (const [car, up, tracks] of CASES) for (const t of tracks) { const w = [], c = CARS.find(x => x.id === car), T = TRACKS.find(x => x.id === t); if (!c || !T) throw new Error("no " + car + " or " + t);
      for (let i = 0; i < +n; i++) { Math.random = rng(i * 131 + 7); pinRaces(i); w.push(runRace(T, c, { engine: up, turbo: up, tires: up, magnet: up }, "normal", bot, LAB, 0, null, false, null, null, null, { crazy: one === "-" ? null : tw })); }
      by.push(Math.round(100 * w.filter(r => r.place === 1).length / w.length)); all.push(...w); }
    const m = f => all.reduce((a, r) => a + f(r), 0) / all.length; res[bot] = { win: 100 * m(r => r.place === 1 ? 1 : 0), place: m(r => r.place), coins: m(r => r.coins), time: m(r => r.time), by }; }
  console.log(JSON.stringify(res));
}
