// 🐢 v1.54 a way out of a run of losses (M12). After the second race in a row without a win, the result card's green button goes to an easier race: a track the
// player has already won, or the same track one step easier. Nothing here makes a race easier than its card says: the player still has to win it.
// Pure rules: the game and the first hour's bot both use them (scripts/test-ways.mjs).
import { DIFFS, TRACKS, UPGRADES, UPGRADE_MAX, easyCounts, playableDiffs, shown, trackOpen, upgradeCost } from "./data.js";

export const WAYS = { losses: 2 };
/* races in a row without a win, the last race counted (the save's own race history, newest first) */
export const lossRun = S => { const i = (S.history || []).findIndex(h => h.p === 1); return i < 0 ? (S.history || []).length : i; };

/* the easier race to offer after this one, { track, diff }, or null: the hardest track of the same world that is easier than this one and already won at this
   level, else this same track one level down, else null (the first track on Easy has nothing below it) */
export function easierRace(S, track, diff) {
  if (lossRun(S) < WAYS.losses) return null;
  const won = TRACKS.filter(t => t.world === track.world && t.diff < track.diff && shown(t) && trackOpen(S, t) && S.bestD[t.id + ":" + diff] === 1).sort((a, b) => b.diff - a.diff)[0];
  if (won) return { track: won, diff };
  const can = playableDiffs(S), down = DIFFS.slice(0, Math.max(0, DIFFS.findIndex(d => d.id === diff))).reverse().find(d => can.includes(d.id));
  return down ? { track, diff: down.id } : null;
}
/* v1.54.1 the track this one is the key to, when it was won on Easy only: an Easy win opens no track (unless a parent allows nothing harder), so a track won on
   Easy can still hold the next one shut */
export const heldByEasy = (S, track) => easyCounts(S) || S.bestD[track.id + ":easy"] !== 1 || S.bestD[track.id + ":normal"] === 1 || S.bestD[track.id + ":hard"] === 1 ? null
  : TRACKS.find(t => t.after === track.id && !t.season && shown(t) && !trackOpen(S, t)) || null;
/* the race to offer after a win on Easy that opened nothing: the same track on the next level the player may pick, { track, diff, opens }, or null */
export function keyRace(S, track, diff) {
  const opens = diff === "easy" ? heldByEasy(S, track) : null, up = opens && DIFFS.find(d => d.id !== "easy" && playableDiffs(S).includes(d.id));
  return up ? { track, diff: up.id, opens } : null;
}
/* the coins cover an upgrade that makes the player's own car faster (Magnet does not), so "Make your car faster" has something to tap */
export const canGoFaster = S => UPGRADES.some(u => { const l = S.ups[S.car]?.[u.id] || 0; return u.id !== "magnet" && l < UPGRADE_MAX && S.coins >= upgradeCost(S.car, l, S.research?.pitCrew || 0); });
