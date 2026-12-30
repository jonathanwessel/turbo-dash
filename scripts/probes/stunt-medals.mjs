// 🎢 Writes src/stunt-table.js (2026-11-30): the three Stunt Show medal scores for each Toy track and (v1.75) each Moon road, measured with the
// stunt bot (scripts/stuntbot.mjs) on an early Toy garage and a full one, with and without flips, 8 runs each.
// scripts/test-toy.mjs fails when a Toy track has no row, so a new track is measured before it ships, and checks
// again that bronze needs no flip and gold does.   node scripts/probes/stunt-medals.mjs   (a few seconds)
import { writeFileSync } from "node:fs";
import { TRACKS } from "../../src/data.js";
import { stuntTable, medalsFrom } from "../stuntbot.mjs";

const lines = [];
for (const t of TRACKS.filter(x => x.world === "toy" || x.world === "moon")) {
  const row = stuntTable(t), goals = medalsFrom(row);
  lines.push(`  ${t.id}: [${goals.join(", ")}],`);
  console.log(`${t.id.padEnd(10)} medals ${goals.join(" / ")}`);
  for (const [k, runs] of Object.entries(row)) {
    const p = runs.map(r => r.points), avg = f => (runs.reduce((a, r) => a + r[f], 0) / runs.length).toFixed(1);
    console.log(`   ${k.padEnd(11)} low ${String(p[0]).padStart(5)}  middle ${String(p[p.length >> 1]).padStart(5)}  high ${String(p[p.length - 1]).padStart(5)}  flips ${avg("flips")}  wobbles ${avg("wobbles")}  rings ${avg("rings")}  jumps ${avg("jumps")}`);
  }
}
writeFileSync(new URL("../../src/stunt-table.js", import.meta.url), `// 🎢 The Stunt Show medal scores [bronze, silver, gold] for each Toy track and Moon road. Written by
// \`node scripts/probes/stunt-medals.mjs\` (the stunt bot on an early and a full garage of that world, with and without flips). Do not
// edit by hand: run the probe again after a track, the jumps or the stunt points change.
export const STUNT_GOALS = {
${lines.join("\n")}
};
`);
