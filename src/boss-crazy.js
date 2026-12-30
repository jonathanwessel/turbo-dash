// 👑 v1.73 crazy bosses (M16): after his fourth crown a boss comes back with a twist of the crazy races (src/crazy.js), another one after each win, on his own road.
// A lost race keeps its twist. With every twist beaten they start over, and nothing is taken away.
// Pure rules: the boss's cards, his race, the result and the career run use these (scripts/test-boss-crazy.mjs).
import { BOSSES, BOSS_ROUNDS } from "./data.js";
import { singlesIn, twistOf } from "./crazy.js";

/* his speed in a crazy race: a share of the player's own top speed, as the rivals' pace is there, so it is a close race with any car. He fires Turbo, so it is lower than theirs.
   Read by scripts/probes/boss-crazy.mjs with the garages that win the fourth crown (scripts/boss-garages.mjs) and the last one */
export const BOSS_PACE = {
  bruno: { moon: 1.31 }, luna: { boxes: 1.325 }, kraken: { tiny: 1.25, coins: 1.27 }, fang: { moon: 1.315, balls: 1.32 },
  windup: { tiny: 1.23, boxes: 1.235, pillows: 1.25, blocks: 1.405 }, nimbus: { balloons: 1.45, rainbows: 1.31 }, chomp: { coins: 1.225, boxes: 1.22, tiny: 1.21, eggs: 1.36, vines: 1.3 },
};
const BASE = { bruno: 1.32, luna: 1.315, kraken: 1.255, fang: 1.33, windup: 1.22, nimbus: 1.28, chomp: 1.215 };
export const bossPace = (id, twist) => BOSS_PACE[id]?.[twist] ?? BASE[id];
/* on the classic roads a longer Turbo carries a car on for more of the race, so he is that much faster (Big Bruno is met with a tank of 5.2 seconds, and an old player comes back with 6.5). The 3D worlds have lift3d */
export const tankLift = stats => 0.05 * (stats.nitroTime - 6.5);

/* the coins of a crazy win: the first time each twist is beaten, and after that */
export const CRAZY_BOSS = { first: 3000, again: 1000 };

export const twistsOf = b => singlesIn(b.world);
/* how many crazy races against this boss were won, and how many of his twists that is */
export const crazyWins = (S, b) => S.bossCrazy?.[b.id] || 0;
export const twistsBeaten = (S, b) => Math.min(crazyWins(S, b), twistsOf(b).length);
export const crazyBoss = (S, b) => (S.bosses[b.id] || 0) > BOSS_ROUNDS.max;
/* the twist of his next race (an id of src/crazy.js), or null while there are crowns to win */
export const bossTwist = (S, b) => { const l = twistsOf(b); return crazyBoss(S, b) ? l[crazyWins(S, b) % l.length].id : null; };
/* everything beaten so far, for the count of new things (src/surprise.js) */
export const allTwists = S => BOSSES.reduce((n, b) => n + twistsBeaten(S, b), 0);
export const crazyPrize = (S, b) => crazyWins(S, b) < twistsOf(b).length ? CRAZY_BOSS.first : CRAZY_BOSS.again;
/* his own words for the twists that name the rivals */
const OWN = { giant: { name: "Giant boss!", word: "GIANT BOSS!", say: "Find a way past" }, balls: { say: "Steer around the snowballs" } };
export const bossWords = id => { const q = twistOf(id); return q && { name: q.name, word: q.word, say: q.say, ...OWN[id] }; };
