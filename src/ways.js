// 🐢 v1.54 a way out of a run of losses (M12). After the second race in a row without a win, the result card's green button goes to an easier race: a track the
// player has already won, or the same track one step easier. Nothing here makes a race easier than its card says: the player still has to win it.
// Pure rules: the game and the first hour's bot both use them (scripts/test-ways.mjs).
import { BOSSES, BUILDINGS, CUPS, DIFFS, EARN_ICON, GOOD_STUDENT, OPEN_RANK, TRACKS, UPGRADES, UPGRADE_MAX, WORLDS, buildingOpen, earnHave, easyCounts, lapsDone, playableDiffs, shown, trackOpen, upgradeCost, worldOpen } from "./data.js";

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
/* 🗺️ v1.68 the way to a car that is not the player's yet, or null for one that is: { go, say, pics, have, need, count }.
     go: where its button leads: "buy" (it is bought right there), "coins" (races to save up), "world" (its preview), "tracks" (world and tab), "rank" (rank and what it opens), "school", or "town" (the building gives it)
     say: the button's words, which name what the tap does. A button "Fire Station, Rank 15" beside a padlock and a bare "137 / 500" did not.
     pics: the big pictures on its card, [icon, still locked]. have and need fill its bar, and count is the line under the bar. */
const EARN_SAY = { rings: "Get rings", pearls: "Get pearls", drifts: "Smash snow", loops: "Drive loops", bounces: "Bounce on clouds", swings: "Swing on vines", trucks: "Catch the Coin Truck" };
export function carWay(S, car) {
  if (S.owned.includes(car.id)) return null;
  const T = id => TRACKS.find(t => t.id === id), none = { have: 0, need: 0, count: "" };
  const cup = CUPS.find(c => c.id === car.cup), boss = BOSSES.find(b => b.id === car.boss), bld = BUILDINGS.find(b => b.id === car.building);
  const world = car.world || cup?.world || "earth", w = WORLDS.find(x => x.id === world);
  const rankFirst = (rank, what, pics) => ({ go: "rank", say: "⭐ Rank up first", rank, what, pics, have: S.rank, need: rank, count: `Rank ${S.rank} / ${rank}` });
  if (!worldOpen(S, world)) return { ...(S.rank < (w.rank || 0) ? rankFirst(w.rank, "", [[w.icon, false]]) : { ...none, pics: [[w.icon, false], ["🔬", true]] }), go: "world", say: "Try " + w.name, world };   // no padlock: its button does open it, for a lap
  if (car.price != null) return { go: S.coins >= car.price ? "buy" : "coins", say: "🏁 Win coins", pics: [["🪙", false]], have: Math.min(S.coins, car.price), need: car.price, count: S.coins >= car.price ? "" : `${S.coins} / ${car.price}` };
  if (cup) {
    const need = Math.max(OPEN_RANK.cups, cup.rank || 0), pics = [["🏆", false], ...cup.tracks.map(id => [T(id).icon, !trackOpen(S, T(id))])];
    if (S.rank < need) return rankFirst(need, "the " + cup.name, [["🏆", true]]);
    return { ...none, go: "tracks", say: `🏆 Win the ${cup.name}`, world, tab: cup.tracks.every(id => trackOpen(S, T(id))) ? "cups" : "races", pics };   // a cup with a track still shut is won on the track list first
  }
  if (boss) {
    if (S.rank < boss.rank) return rankFirst(boss.rank, boss.name, [[boss.icon, true]]);
    const open = trackOpen(S, T(boss.track));
    return { ...none, go: "tracks", say: `👑 Beat ${boss.name}`, world, tab: open ? "boss" : "races", pics: open ? [[boss.icon, false]] : [[boss.icon, true], [T(boss.track).icon, true]] };
  }
  if (bld) return buildingOpen(S, bld.id) ? { ...none, go: "town", say: `🚒 Visit the ${bld.name}`, pics: [["🚒", false]] } : rankFirst(bld.rank, "the " + bld.name, [["🚒", true]]);
  if (car.school) return { go: "school", say: "🚦 Drive School laps", pics: [["🧮", false], ["📚", false]], have: Math.min(lapsDone(S), GOOD_STUDENT.patrolLaps), need: GOOD_STUDENT.patrolLaps, count: `${Math.min(lapsDone(S), GOOD_STUDENT.patrolLaps)} / ${GOOD_STUDENT.patrolLaps}` };
  if (car.earn) {
    const truck = car.earn.stat === "trucks", pics = [[truck ? "truck" : EARN_ICON[car.earn.stat], false]];
    if (truck && S.rank < OPEN_RANK.chase) return rankFirst(OPEN_RANK.chase, "the Coin Truck", [["truck", true]]);
    return { go: "tracks", say: EARN_SAY[car.earn.stat], world, tab: truck ? "boss" : "races", pics, have: earnHave(S, car), need: car.earn.goal, count: `${earnHave(S, car)} / ${car.earn.goal}` };
  }
  return null;
}
/* ▦ v1.76 the same way on a small tile of All cars: { icon, shut, color, say, count }, or null for a car that is the player's. Four cars of a shut world all said
   "Deep Blue, Rank 25": the world's heading says that once now (worldLock), and each tile shows what its own car asks for. */
const KITS = Object.fromEntries(WORLDS.filter(w => w.kit).map(w => [w.kit, 1]));
export function tileWay(S, car) {
  const now = carWay(S, car); if (!now) return null;
  const far = now.go === "world", w = far ? carWay({ ...S, rank: 99, research: { ...S.research, ...KITS } }, car) : now;
  return { icon: w.pics[0][0], shut: far || w.pics[0][1], color: CUPS.find(c => c.id === car.cup)?.color || "", say: far && car.price != null ? "Buy with coins" : w.say.replace(/^\P{L}+/u, ""), count: far ? "" : w.count };
}
/* what a shut world waits for, or "" for an open one */
export const worldLock = (S, w) => worldOpen(S, w.id) ? "" : S.rank < (w.rank || 0) ? `🔒 Rank ${w.rank}` : "🔒 Turbo Lab";
/* ⚡🛞💪 v1.55 the kind badge on a track card says nothing until its picture card has opened, and that card waits for a second car */
export const kindsShown = (S, seen) => seen || S.owned.length > 1;
/* the line under the rank: what the next rank opens, or what the lock just tapped is waiting for ({ what, rank }), and how to get there */
export const rankLine = (S, unlock, want, ready) => {
  const far = want && want.rank > S.rank ? want : null, opens = far ? `🔒 Rank ${far.rank} opens ${far.what}.` : unlock ? `Rank ${S.rank + 1} opens ${unlock.icon} ${unlock.text}.` : `Next is Rank ${S.rank + 1}.`;
  return ready ? opens : opens + (far && far.rank > S.rank + 1 ? ` Fill the bars for Rank ${S.rank + 1} first!` : " Fill the bars to rank up!");   // a far lock names the next rank too ("Win 3 more races!" under "Rank 7" read as three wins away)
};
