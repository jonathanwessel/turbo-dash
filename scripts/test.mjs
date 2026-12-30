// Every node test, several side by side (v1.39: they share nothing, so one does not wait for the next). Each one's
// output is printed whole, in this order, and any failure fails the run after all of them have finished.
//   npm test
import { join } from "node:path";
import { pool } from "./pool.mjs";
const TESTS = [
  "test-syntax.mjs",
  "test-saves.mjs",
  "test-school.mjs",
  "test-bank.mjs",
  "test-rules.mjs",
  "test-physics.mjs",
  "test-pace.mjs",
  "test-draw.mjs",
  "test-toy.mjs",
  "test-build.mjs",
  "test-paint.mjs",
  "test-photo.mjs",
  "test-book.mjs",
  "test-rare.mjs",
  "test-wild.mjs",
  "test-pet.mjs",
  "test-replay.mjs",
  "test-knock.mjs",
  "test-chase.mjs",
  "test-boss-scene.mjs",
  "test-boss-crazy.mjs",
  "test-surprise.mjs",
  "test-treasure.mjs",
  "test-hats.mjs",
  "test-crazy.mjs",
  "test-dress.mjs",
  "test-ways.mjs",
  "test-gap.mjs",
  "test-upgrades.mjs",
  "test-cloud.mjs",
  "test-jungle.mjs",
  "test-no3d.mjs",
  "test-spelling.mjs",
  "test-words.mjs",
  "test-horn.mjs",
  "test-rival-week.mjs",
  "test-faces.mjs",
  "test-best.mjs",
  "test-earn.mjs",
  "test-back.mjs",
  "test-say.mjs",
  "test-news.mjs",
  "test-holiday.mjs",
  "emoji.mjs --check",
];
const bad = await pool(TESTS.map(t => ({ name: t, cmd: "node " + join("scripts", t) })), 6);
if (bad.length) { console.log(`\n✖ ${bad.length} of ${TESTS.length} test files failed: ${bad.join(", ")}`); process.exit(1); }
console.log(`\n✔ All ${TESTS.length} test files passed`);
