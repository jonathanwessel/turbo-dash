// 💥 Last Car Out (v1.48): a race on any track with five lines along it. At each line the last car is out, until one is
// left: four lines on the way, and the finish line is the fifth. Pure rules only (no screen code), so both race engines,
// the node tests and the bots use the same ones.
//   - a line counts when every car but one has passed it: that one is out
//   - a rival that is out leaves the road (its place on the road moves far behind the start, so nothing meets it)
//   - when the player is out the race is over, in the place they were in (5 cars left: 5th)
//   - it has its own levels: the rivals of level 1 drive as on the easiest track, and each win is one level up.
//     2nd stays on the level, and a car that comes 3rd or later goes one level down. So a race is close with any
//     garage (with a track's own rivals the bot won 30 of 30 on nearly every open track, v1.48), and a faster car means a
//     higher level.
import { TRACKS, trackOpen } from "./data.js";

export const KNOCK = { lines: 5, step: 0.3, max: 99, gentle: 0.75, build: 0.6, warn: 0.07, pay: 1.5, paint: 5, share: [1, 0.6, 0.4, 0.25, 0.15, 0.1] };
/* how much faster than in a normal race the rivals pick up speed on a level. At the normal rate a fast rival is still speeding
   up when a 26 second race ends, and a Rank 37 garage won 50 of 50 on level 60 in Toy Track World */
export const rivalPick = diff => 1 + diff / 10;
/* the share of their speed the rivals drive at: they start gently and reach all of it at build of the way. With the whole speed
   from GO the bot was out at the first line, 8 seconds in, in 1 race of 4 */
export const rivalPace = race => { const u = Math.min(1, Math.max(0, race.player.dist / race.finishDist) / KNOCK.build); return KNOCK.gentle + (1 - KNOCK.gentle) * u; };
/* how hard a level is, on the scale the tracks use (track.diff) */
export const levelDiff = lvl => (lvl - 1) * KNOCK.step;
/* the level a player starts on: two under the hardest track they won on Normal or Hard, so an old save far along does not
   race twenty easy levels first */
export const startLevel = S => Math.max(1, Math.floor(Math.max(0, ...TRACKS.filter(t => S.bestD?.[t.id + ":normal"] === 1 || S.bestD?.[t.id + ":hard"] === 1).map(t => t.diff)) / KNOCK.step) - 1);
export const knockLevel = S => S.knock?.lvl || startLevel(S);
/* the next race's track in a world: its open tracks take turns, one race each (a seasonal one never) */
export function knockTrack(S, world) {
  const open = TRACKS.filter(t => t.world === world && !t.season && trackOpen(S, t));
  return open.length ? open[(S.knock?.races || 0) % open.length] : null;
}
/* the coins for a place on a level (1st here is also what the card shows) */
export const knockPay = (lvl, place) => Math.round((150 + levelDiff(lvl) * 120) * KNOCK.pay * KNOCK.share[place - 1] / 5) * 5;
/* the level after a race that ended in this place */
export const nextLevel = (lvl, place) => Math.max(1, Math.min(KNOCK.max, lvl + (place === 1 ? 1 : place > 2 ? -1 : 0)));
const FAR = -1e7;   // where a car that is out waits (both engines' distances are far smaller)

/* is this car out? (read from its place, so the Replay, which puts the places back, shows it right too) */
export const isOut = c => c.dist < FAR / 2;
/* how far along the race line k is (1 to 5, the fifth is the finish) */
export const lineAt = (race, k) => race.finishDist * k / KNOCK.lines;
/* the next line in front of the player before the finish (its distance), or null */
export function nextLine(race) {
  if (!race.knock) return null;
  for (let k = 1; k < KNOCK.lines; k++) if (lineAt(race, k) > race.player.dist) return lineAt(race, k);
  return null;
}
/* the cars still in, and whether the player is the last of them */
export const carsLeft = race => race.rivals.filter(c => !isOut(c)).length + 1;
export const isLast = race => race.rivals.every(c => isOut(c) || c.dist > race.player.dist);

/* one step of the rule. True when the player is out: the cars still in are then in race.order, ahead of the player. */
export function tickKnock(race) {
  const K = race.knock, p = race.player;
  if (!K || race.state !== "race" || p.finished) return false;
  while (K.n < KNOCK.lines - 1) {
    const line = lineAt(race, K.n + 1), live = [...race.rivals.filter(c => !isOut(c)), p];   // the player last: a dead heat goes to them
    // a word for the last car once for each sign, when the car in front of it is a few seconds from the sign
    if (K.told !== K.n && isLast(race) && Math.min(...live.filter(c => c !== p).map(c => c.dist)) > line - KNOCK.warn * race.finishDist) { K.told = K.n; race.popup("YOU'RE LAST!", "#ffe14d"); }
    if (live.filter(c => c.dist >= line).length < live.length - 1) return false;
    const last = live.reduce((a, b) => b.dist < a.dist ? b : a);
    K.n++;
    if (last === p) {
      race.order = live.filter(c => c !== p).sort((a, b) => b.dist - a.dist);
      for (const c of race.order) c.finished = true;
      race.popup("💥 OUT!", "#ffffff"); race.hooks.sfx("bam");
      return true;
    }
    last.dist = FAR * (KNOCK.lines + 1 - K.n); last.speed = 0;   // the first car out is the farthest back, so the places stay in order
    race.popup(`💥 ${last.def.name.toUpperCase()} OUT!`, "#ffffff"); race.hooks.sfx("bam");
  }
  return false;
}
