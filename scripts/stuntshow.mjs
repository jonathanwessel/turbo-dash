// 🎢 v1.75 The Stunt Show on the Moon, played by the kid bot (scripts/stuntbot.mjs) as the Moon opens (in npm run check, M17's target). A few seconds.
//   node scripts/stuntshow.mjs [players]
// Each player has the career bot's own garage of that day (MOON_OPEN) and the four roads open then, and picks the road with the smallest medal, the first one of those.
//   - a new medal in at least 5.5 of the first 10 shows, over all players, and never under 4 for one of them. The target said 6 before there was a show. It pulls against
//     the next line: this bot never learns, and with gold in 3 shows it reads 6.2 at most, with gold in 7 shows 5.9 (1200 runs a road, 2026-12-30)
//   - gold on the first road takes 5 shows or more for the middle player, and a player who stops in time wins it
//   - tapping all the time wins no silver
import { TRACKS } from "../src/data.js"; import { stuntGoals, stuntMedal } from "../src/stunt.js"; import { MOON_OPEN, stuntRun } from "./stuntbot.mjs";
const N = +(process.argv[2] || 100), roads = ["crater", "moonbase", "asteroid", "earthrise"].map(id => TRACKS.find(t => t.id === id)); let red = 0, seed = +(process.env.STUNT_SEED || 1000);
// each run's luck comes from a scrambled number: 1000 numbers in a row gave runs so alike that gold read 9.5 in 100 from one start and 17 from another
const luck = n => { let x = Math.imul(n ^ n >>> 15, 0x2c1b3c6d); x = Math.imul(x ^ x >>> 12, 0x297a2d39); return (x ^ x >>> 15) >>> 1; };
const medal = (t, bot) => stuntMedal(stuntGoals(t.id), stuntRun(t, MOON_OPEN, bot, luck(seed++)).points), ok = (c, s) => { console.log(`${c ? "✔" : "✖"} ${s}`); red += !c; };
const news = [];
for (let p = 0; p < N; p++) {
  const has = roads.map(() => 0); let n = 0;
  for (let k = 0; k < 10; k++) { const i = has.indexOf(Math.min(...has)), m = medal(roads[i], "kid"); if (m > has[i]) { has[i] = m; n++; } }
  news.push(n);
}
// the middle player's wait comes from the share of shows that win gold: read from 160 players one by one it was 4, 4, 6 and 6 on four seeds
const SHOWS = 1000; let gold = 0; for (let k = 0; k < SHOWS; k++) gold += medal(roads[0], "kid") === 3;
news.sort((a, b) => a - b);
const mean = news.reduce((a, b) => a + b, 0) / N, wait = q => Math.ceil(Math.log(1 - q) / Math.log(1 - gold / SHOWS)), mid = wait(0.5);
ok(mean >= 5.5 && news[0] >= 4, `${N} players: a new medal in ${mean.toFixed(1)} of the first 10 shows (5.5 at least), ${news[0]} for the unluckiest (4 at least)`);
ok(mid >= 5 && mid < 40, `gold on ${roads[0].name} is won in ${(100 * gold / SHOWS).toFixed(1)} of 100 shows, so it takes the middle player ${mid} (5 at least, under 40) and an unlucky one ${wait(0.875)}`);
const all = TRACKS.filter(t => t.world === "moon"), flip = all.filter(t => medal(t, "flip") === 3), mash = all.filter(t => [0, 1, 2, 3].some(() => medal(t, "mash") > 1));
ok(all.length === 8 && flip.length === 8, `a player who stops in time wins gold on ${flip.length} of ${all.length} Moon roads`);
ok(!mash.length, `tapping all the time wins no silver${mash.length ? ", but it did on " + mash.map(t => t.name).join(", ") : ` on any of ${all.length} roads`}`);
if (red) process.exitCode = 1;
