// ✅ One command for the release checks (v1.11.2): npm test, npm run perf, npm run sim -- start, npm run career,
// then the install test and the update test (headless browser, throwaway profile).
// The steps that drive a browser or measure frame time run first, one at a time on a quiet machine, and the first failure
// stops (v1.40: they take about 2 minutes, and a red picture guard used to show only after 10 minutes of careers). Then
// the steps that only compute (they measure no time) run side by side (v1.39), all of them to their end.
// A full pass on a clean, committed tree writes .check-pass (git-ignored) with the commit it passed on, and
// `npm run release` refuses to build a new release unless that file names the commit being released.
//   npm run check            -> every step below
import { spawnSync, execSync } from "node:child_process";
import { writeFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { pool } from "./pool.mjs";

const root = resolve(import.meta.dirname, "..");
const marker = join(root, ".check-pass");
const sh = cmd => execSync(cmd, { cwd: root, encoding: "utf8" }).trim();
rmSync(marker, { force: true });   // an old pass never survives a new check

const head = sh("git rev-parse HEAD"), clean = !sh("git status --porcelain");
const STEPS = [
  ["tests", "npm test"],
  ["drawing budget", "node scripts/perf.mjs"],
  ["picture guard", "node scripts/guard.mjs"],      // v1.16.1: one seeded race frame per classic world, compared with scripts/guard/
  ["3D frame gate", "node scripts/frames.mjs"],      // v1.29: the 3D view at 740x360 with the processor slowed 4x, on its default and its lowest look
  ["read aloud", "node scripts/say-test.mjs"],       // v1.18: a real tap on the speaker starts a local voice, or no speaker shows
  ["hands-off start", "node scripts/sim.mjs start"],
  ["rival of the week", "node scripts/sim.mjs rival"],   // v1.13: the rival at its cap never walls a track off
  ["boss rounds", "node scripts/sim.mjs boss"],          // v1.15: every round of every boss can be won
  ["crazy bosses", "node scripts/crazyboss.mjs"],          // v1.73: every twist of every boss is won 40 to 90 times in 100 on the garage that meets it
  ["crazy modes", "node scripts/modecrazy.mjs"],          // v1.74: every twist of Last Car Out and the Coin Truck is as close as a plain race on the same level
  ["stunt shows", "node scripts/stuntshow.mjs"],          // v1.75: M17's target, the kid bot's medals in the Stunt Show on the Moon, and tapping all the time wins no silver
  ["baby fish runs", "node scripts/icerun.mjs 60 fish"],  // v1.79: M19's target, the same in Deep Blue on the garage of the day it opens
  ["baby penguin runs", "node scripts/icerun.mjs 60 chick"],  // v1.82: M20's target, the same on Glacier Rink
  ["teddy runs", "node scripts/icerun.mjs 60 bear"],  // v1.83: the same in Toy Track World, on the 3D engine
  ["ice cream runs", "node scripts/icerun.mjs"],          // v1.77: M18's target, what each bot serves on the garage of the day the shop opens
  ["track builder bot", "node scripts/buildbot.mjs"],    // M5 target (v1.36.1): 50 tray tracks and 50 typed codes, every accepted one finished by the kid bot, every refused one names a piece
  ["best badges", "node scripts/sim.mjs best"],          // v1.17: each Best badge names a car the sim finds fastest (or within 4%)
  ["first hour", "node scripts/first-hour.mjs"],         // v1.53: a newcomer on 12 seeds, never more than two races with nothing new
  ["first week", "node scripts/first-week.mjs"],         // v1.56: the same newcomer, a visit a day (14 since v1.57), something new in each and never more than 7 minutes without
  ["first weeks with a job", "node scripts/first-week.mjs 12 60", { CAREER_ICE: "1" }],   // v1.79: M19's target, the same for a newcomer who drives an ice cream run every day
  ["favorite road", "node scripts/first-week.mjs", { CAREER_FARM: "1" }],   // v1.67: the same, by a newcomer who races one favorite road every second time
  ["one road", "node scripts/first-week.mjs", { CAREER_FAV: "farm:0.9" }],   // v1.69: a newcomer who races that road 9 times in 10, 90 visits
  ["one Moon road", "node scripts/first-week.mjs 6 230", { CAREER_FAV: "crater:0.9" }],   // v1.70: the same on the Moon, at least 85 visits after it is won
  ["one Toy road", "node scripts/first-week.mjs 6 105", { CAREER_FAV: "kitchen:0.9", WEEK_START: "scripts/visit512-save.json" }],   // v1.71: the same in Toy Track World, from a save of the bot's own (CAREER_FAV=kitchen:0.9 CAREER_SNAP=v512:scripts/visit512-save.json)
  ["career", "node scripts/career.mjs"],
  ["career, no 3D", "node scripts/career.mjs", { CAREER_NO3D: "1" }],   // v1.28.1: on a device that cannot show 3D every gauge still fills to its cap
  ["strategy bots", "node scripts/bots.mjs"],            // v1.20: speed, grip, coins and Auto Steer each reach every rank within 25% of the best
  ["install test", "node scripts/install-test.mjs"],
  ["update test", "node scripts/update-test.mjs"],
];
const ALONE = new Set(["picture guard", "3D frame gate", "read aloud", "install test", "update test"]);
const t0 = Date.now(), times = [];
for (const [name, cmd, env] of STEPS.filter(([n]) => ALONE.has(n))) {
  console.log(`\n=== ${name}: ${cmd}`);
  const t = Date.now();
  const r = spawnSync(cmd, { cwd: root, stdio: "inherit", shell: true, env: { ...process.env, ...env } });
  times.push(`${name} ${((Date.now() - t) / 1000).toFixed(0)}s`);
  if (r.status !== 0) {
    console.error(`\n✖ CHECK FAILED at "${name}" (exit ${r.status ?? r.signal}). Nothing after it ran.`);
    process.exit(1);
  }
}
const LONG = new Set(["career", "career, no 3D"]);   // v1.74 one process each and the longest, so they start first: started late, they ran on alone while the other cores had nothing left to do
const side = STEPS.filter(([n]) => !ALONE.has(n)), failed = await pool([...side.filter(([n]) => LONG.has(n)), ...side.filter(([n]) => !LONG.has(n))].map(([name, cmd, env]) => ({ name, cmd, env })), 6, { times, head: j => `\n=== ${j.name}: ${j.cmd}` });
if (failed.length) { console.error(`\n✖ CHECK FAILED at "${failed.join('", "')}". The browser steps passed before it.`); process.exit(1); }
console.log(`\n✔ All checks passed (${times.join(", ")}; ${((Date.now() - t0) / 1000).toFixed(0)}s)`);
if (clean) {
  writeFileSync(marker, JSON.stringify({ head, at: new Date().toISOString() }) + "\n");
  console.log(`  Passed on ${head.slice(0, 7)}: npm run release may build it.`);
} else console.log("  The tree has uncommitted changes, so this pass does not count for a release. Commit and check again.");
