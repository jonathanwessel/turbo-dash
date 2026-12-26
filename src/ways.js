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
/* 🎯 v1.55 the track to win next, { track, onNormal }, or null: the key to a locked track, else a track never won. Main Street's sign names it and the track list
   puts the gold frame on it, both from here. A track opens when the one before it is won on Normal or Hard (or Easy, when Easy is the hardest level open). */
export function goalTrack(S) {
  const easyOnly = easyCounts(S), won = (t, d) => S.bestD[t.id + ":" + d] === 1, opener = t => won(t, "normal") || won(t, "hard") || (easyOnly && won(t, "easy")), key = t => TRACKS.some(n => n.after === t.id);
  const here = t => (t.world || "earth") === S.world && trackOpen(S, t);
  const track = TRACKS.find(t => here(t) && !opener(t) && TRACKS.some(n => n.after === t.id && !trackOpen(S, n))) || TRACKS.find(t => here(t) && !key(t) && !DIFFS.some(d => won(t, d.id)));
  return track ? { track, onNormal: !easyOnly && (S.diff === "easy" || won(track, "easy")) && !opener(track) && key(track) } : null;
}
/* ⚡🛞💪 v1.55 the kind badge on a track card says nothing until its picture card has opened, and that card waits for a second car */
export const kindsShown = (S, seen) => seen || S.owned.length > 1;
/* the line under the rank: what the next rank opens, or what the lock just tapped is waiting for ({ what, rank }), and how to get there */
export const rankLine = (S, unlock, want, ready) => {
  const far = want && want.rank > S.rank ? want : null, opens = far ? `🔒 Rank ${far.rank} opens ${far.what}.` : unlock ? `Rank ${S.rank + 1} opens ${unlock.icon} ${unlock.text}.` : `Next is Rank ${S.rank + 1}.`;
  return ready ? opens : opens + (far && far.rank > S.rank + 1 ? ` Fill the bars for Rank ${S.rank + 1} first!` : " Fill the bars to rank up!");   // a far lock names the next rank too ("Win 3 more races!" under "Rank 7" read as three wins away)
};
