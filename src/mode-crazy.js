// 💥 🚚 v1.74 crazy races in the two modes with levels, Last Car Out (src/knock.js) and the Coin Truck (src/chase.js): once a mode has given all its prizes, each race there comes with a
// twist of the crazy races (src/crazy.js), another one after each win. Each world has its own twists and its own count. A lost race keeps its twist, and with every one won they start over.
// Pure rules: the cards, the race, the result and the career run use these (scripts/test-mode-crazy.mjs).
import { CARS, WORLDS } from "./data.js";
import { singlesIn, twistOf } from "./crazy.js";
import { KNOCK, knockLevel, levelDiff } from "./knock.js";
import { chaseLevel } from "./chase.js";

/* the wins that give a mode's last prize: the paint of Last Car Out, and the truck itself */
export const CRAZY_FROM = { knock: KNOCK.paint, chase: CARS.find(c => c.earn?.stat === "trucks").earn.goal };
/* What a twist is worth, in levels: a car that zooms on every balloon settles 8 levels higher, and one that flies over the truck in long Moon jumps 6 lower. The race is that much harder
   (or easier) than its level says, so the same level is as close with a twist as without. Under 1 level is not worth a number. Read by scripts/probes/mode-levels.mjs */
export const EASE = {
  knock: { toy: { blocks: 8, giant: 1.4 }, cloud: { balloons: 7, rainbows: 4.6 }, jungle: { eggs: 8.7, vines: 5.8 } },
  chase: { earth: { moon: -4.2 }, ocean: { bubbles: 1.5 }, glacier: { moon: -7.2, jumps: -2 }, toy: { blocks: 2.7 }, cloud: { balloons: 7.4, rainbows: 4.9, giant: -1.6 }, jungle: { eggs: 7, vines: 4.7, tiny: -1.2 } },
};
export const modeTwists = world => singlesIn(world);
export const crazyMode = (S, mode) => (S[mode]?.wins || 0) >= CRAZY_FROM[mode];
/* how many crazy races of this mode were won in this world, and how many of its twists that is */
export const modeWins = (S, mode, world) => S[mode]?.crazy?.[world] || 0;
export const modeBeaten = (S, mode, world) => Math.min(modeWins(S, mode, world), modeTwists(world).length);
/* the twist of the next race (an id of src/crazy.js), or null while there are prizes to win */
export const modeTwist = (S, mode, world) => { const l = modeTwists(world); return crazyMode(S, mode) && l.length ? l[modeWins(S, mode, world) % l.length].id : null; };
/* how hard the next race is, on the scale the tracks use: its level, and what its twist is worth */
export const modeDiff = (S, mode, world) => Math.max(0, levelDiff((mode === "chase" ? chaseLevel : knockLevel)(S) + (EASE[mode][world]?.[modeTwist(S, mode, world)] || 0)));
/* everything won so far, for the count of new things (src/surprise.js) */
export const allModeTwists = S => WORLDS.reduce((n, w) => n + modeBeaten(S, "knock", w.id) + modeBeaten(S, "chase", w.id), 0);
/* a won race with this twist: true when it is the first time here */
export function modeWon(S, mode, world) { const had = modeBeaten(S, mode, world); S[mode].crazy = { ...S[mode].crazy, [world]: modeWins(S, mode, world) + 1 }; return modeBeaten(S, mode, world) > had; }
/* the truck's own words for the twists that name the rivals */
const TRUCK = { giant: { name: "Giant truck!", word: "GIANT TRUCK!", say: "Bump the giant truck" }, tiny: { name: "Tiny truck!", word: "TINY TRUCK!", say: "Bump the tiny truck" }, balls: { say: "Steer around the snowballs" } };
export const modeWords = (mode, id) => { const q = twistOf(id); return q && { name: q.name, word: q.word, say: q.say, ...(mode === "chase" ? TRUCK[id] : null) }; };
