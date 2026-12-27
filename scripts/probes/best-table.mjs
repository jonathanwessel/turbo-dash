// 🏆 Writes src/best-table.js (2026-11-26): the measured numbers the Best rule (src/best.js) reads per track.
//   PERK_PACE: what each special car's power is worth on each track of its world, on an early garage (+3, no Lab)
//              and a full one, 16 seeded races each (scripts/probes/perk.mjs, eight runs at once).
//   TOUGH_ICE: how much faster a Tough car is on each Glacier track than the rest of the rule says (it feels half of
//              each snowbank), and the same for mud on each Dino Jungle track (v1.43). 2026-12-25: every car without a power,
//              at +1, +3 and +5, raced as Tough and as Fast and Grippy, and the number is the mean. It was two cars at +3, and
//              read Vine tracks 2% to 3% too low for the other cars.
// scripts/test-best.mjs fails when a track of a special car's world or a Glacier track has no number, so a new track
// is measured before it ships.   node scripts/probes/best-table.mjs   (about three minutes)
//   TRACK_CURVE (v1.59): the share of a lap in turns, read from the road. Both runs write it.
//   TRACK_TURBO (v1.59): what Turbo is worth on each track, measured. Both runs write it.
//   node scripts/probes/best-table.mjs tough   -> only the Tough numbers, the powers stay as they are (under a minute)
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CARS, TRACKS, PERKS } from "../../src/data.js";
import { curveOf } from "../track-curve.mjs";

const perkProbe = fileURLToPath(new URL("perk.mjs", import.meta.url)), me = fileURLToPath(import.meta.url);
const child = (args, env = {}) => new Promise((done, fail) => {
  const p = spawn(process.execPath, args, { env: { ...process.env, ...env } });
  let out = ""; p.stdout.on("data", d => out += d); p.stderr.on("data", d => out += d);
  p.on("close", code => { const j = out.match(/^json (.*)$/m); code || !j ? fail(new Error(out)) : done(JSON.parse(j[1])); });
});

if (process.argv[2] === "ice") {
  // one Glacier or jungle track: each car as Tough, Fast and Grippy, time x base pace (the rule without TOUGH_ICE). The ratio
  // is what being Tough is worth there beyond the rule.
  const { rng } = await import("../../src/physics-common.js"), { pinRaces, runRace } = await import("../racebot.mjs"), { basePace } = await import("../../src/best.js");
  const t = TRACKS.find(x => x.id === process.argv[3]), gains = [];
  for (const c of CARS.filter(x => !x.perk)) for (const n of [1, 3, 5]) {
    const u = { engine: n, turbo: n, tires: n, magnet: 0 };
    const px = trait => { const k = { ...c, trait }; let s = 0; for (let i = 0; i < 6; i++) { pinRaces(i); Math.random = rng(1000 + i); s += runRace(t, k, u, "normal", "kid", {}, 0, null, true).time; } return s * basePace(k, u, t); };
    const tough = px("tough"); gains.push(px("grippy") / tough, px("fast") / tough);
  }
  console.log("json " + JSON.stringify({ track: t.id, gain: +(gains.reduce((a, b) => a + b) / gains.length).toFixed(3) }));
  process.exit(0);
}

if (process.argv[2] === "turbo") {
  // v1.59 what Turbo is worth on one track: four slow cars and six fast ones with Turbo 0, 2 and 5, the race time each saves over the share of the race Turbo is on
  const { rng } = await import("../../src/physics-common.js"), { pinRaces, runRace } = await import("../racebot.mjs"), { turboShare } = await import("../../src/best.js"), { statsFor } = await import("../../src/stats.js");
  const t = TRACKS.find(x => x.id === process.argv[3]), k = [["zippy", "bolt", "monster", "shark"], ["toyRacer", "skyStreak", "stormCrown", "raptor", "jeep", "chomper"]].map(ids => { const got = [];   // slow cars, then fast ones
    for (const id of ids) {
      const c = CARS.find(x => x.id === id), up = turbo => ({ engine: 3, turbo, tires: 2, magnet: 0 }), px = n => { let s = 0; for (let i = 0; i < 24; i++) { pinRaces(i); Math.random = rng(1000 + i); s += runRace(t, c, up(n), "normal", "kid", {}, 0, null, true).time; } return s; };
      const t0 = px(0), d0 = turboShare(statsFor(c, up(0))); for (const n of [2, 5]) { const r = t0 / px(n), d = turboShare(statsFor(c, up(n))); got.push([(r - 1) / (d - r * d0), d - d0]); }   // (1 + k d) / (1 + k d0) = r
    }
    return +(got.reduce((a, [q, w]) => a + q * w, 0) / got.reduce((a, [, w]) => a + w, 0)).toFixed(3); });
  console.log("json " + JSON.stringify({ track: t.id, k }));
  process.exit(0);
}

const specials = CARS.filter(c => PERKS[c.perk]), glacier = TRACKS.filter(t => t.world === "glacier" || t.world === "jungle");
const keep = process.argv[2] === "tough" ? (await import("../../src/best-table.js")).PERK_PACE : null;
const lanes = async (list, f, n = 12) => { const out = []; let at = 0; await Promise.all(Array.from({ length: n }, async () => { while (at < list.length) { const i = at++; out[i] = await f(list[i]); } })); return out; };
const turbo = await lanes(TRACKS, t => child([me, "turbo", t.id]));
const [perks, ice] = await Promise.all([
  keep ? [] : Promise.all(specials.flatMap(c => [true, false].map(early => child([perkProbe, c.id, early ? "early" : "full"], { RACES: "16" })))),
  Promise.all(glacier.map(t => child([me, "ice", t.id]))),
]);
const table = keep || {};
for (const r of perks) for (const [t, v] of Object.entries(r.per)) ((table[r.perk] ||= {})[t] ||= [0, 0])[r.early ? 0 : 1] = v;
const perkLines = Object.entries(table).map(([perk, tr]) => `  ${perk}: { ${Object.entries(tr).map(([t, [e, f]]) => `${t}: [${e}, ${f}]`).join(", ")} },`);
const iceLine = `  ${ice.map(r => `${r.track}: ${r.gain}`).join(", ")},`;
const turboLine = `  ${turbo.map(r => `${r.track}: [${r.k.join(", ")}]`).join(", ")},`;
const curveLine = `  ${TRACKS.map(t => `${t.id}: ${curveOf(t)}`).join(", ")},`;
writeFileSync(new URL("../../src/best-table.js", import.meta.url), `// 🏆 Measured numbers the Best rule (src/best.js) reads per track. Written by \`node scripts/probes/best-table.mjs\`
// (16 seeded kid races for each number). Do not edit by hand: run the probe again after a track, a power or a car
// kind changes.
// What each special car's power is worth on each track of its world, as [early garage, full garage]: 1.03 is 3%
// faster than the same car without its power. An early garage is +3 with no Lab, a full one +5 with every Lab project.
export const PERK_PACE = {
${perkLines.join("\n")}
};
// How much faster a Tough car is on each Glacier and Dino Jungle track than the rest of the rule says: it feels half of
// each snowbank, and half of the mud.
export const TOUGH_ICE = {
${iceLine}
};
// 🛞 v1.59 the share of a lap in turns on each track, where Tires add their speed (scripts/track-curve.mjs, from the road itself).
export const TRACK_CURVE = {
${curveLine}
};
// 🚀 v1.59 how much faster a car would be on each track with Turbo on all the time [a slow car, a fast one] (24 seeded races for each of 4 and 6 cars at Turbo 0, 2 and 5).
export const TRACK_TURBO = {
${turboLine}
};
`);
console.log(perkLines.join("\n") + "\n" + iceLine);
