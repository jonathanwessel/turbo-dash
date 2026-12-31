import { is3d, earnLine, earnHave, earnCarIn, BONUS_TRACKS, CARS, TRACKS, THEMES, WORLDS, BOSSES, PAINTS, BOSS_ROUNDS, BUILDINGS, buildingOpen, trackOpen, rankWait, nextLockedIn, worldOpen, MASTERY, starsFor, ACTIVITIES, MATH_LAP, MATH_LEVELS, MATH_CAPS, mathQuestion, mathChoices, WORD_LAP, WORD_LEVELS, wordQuestion, BANK_DAY, bankMax, bankPayOn, bankSettle, bankDeposit, bankWithdraw, bankServerTime, playableDiffs, easyCounts, GOOD_STUDENT, lapsDone, GOALS, CUPS, RIVALS, DIFFS, diffOf, FRONTS, rankGauges, DEVICE, shown, worldShown, rankCap, rankUnlock, rankNeeds, rankTitle, winsHint, RESEARCH, TRIAL_MEDALS, trialTimes, trialPay, OPEN_RANK, REWARDS, TRAITS, perkOf } from "./data.js";
import { Race, trackLen } from "./engine.js";
import { advance, newClock, resetClock, stepCounter } from "./pace.js";
import { qualityLadder, QUALITY_CAP } from "./quality.js";
import { dayKey, chip, museumAdd as logMuseum, grantCar, raceReward, chestValues as rollChests, bossReward, bossRound, bossLevel, bossSpeed, bossPrize, trackPrize, modePrize, bossPaintNext, trialReward, stuntReward, iceReward, knockReward, chaseReward, cupOrder as standings, cupEndReward, rankUp, giftInfo as giftFor, claimGift, treat, claimMission, missionsBonus, missionPay, LAPS, lapToday as lapOf, lapBonus, goodStudentPct, activeBoosts, bonusLeft, keepOpens, seasonUnlock, earnCars } from "./rules.js";
import { startEmoji, drawEmojiText } from "./emoji.js";
startEmoji();   // 🎨 the game's own emoji pictures everywhere (see src/emoji.js)
import { ToyRace } from "./toy/race.js";
import { STUNT_MEDALS, STUNT_WORLDS, stuntGoals } from "./stunt.js";
import { KNOCK, knockLevel, knockTrack, lineAt } from "./knock.js";
import { drawOutTip } from "./knock-draw.js";
import { canGoFaster, easierRace, goalTrack, heldByEasy, keyRace, kindsShown, rankLine } from "./ways.js";
import { surpriseBefore, surpriseAfter, surpriseTrial, takeSurprise, wearSurprise, POOL } from "./surprise.js";
import { applyLook } from "./paint.js";
import { CHASE, chaseLevel, chaseTrack, truckDef } from "./chase.js";
import { ICE, bearRoad, chickRoad, fishRoad, ICE_GOALS, ICE_MEDALS, iceHatNext, iceHatSay, iceMedal, iceRoad, jobOf } from "./icecream.js";
import { drawIceTip } from "./icecream-draw.js";
import { drawFishTip } from "./fish-draw.js";
import { drawChickTip } from "./chick-draw.js";
import { drawBearTip, drawTeddy } from "./bear-draw.js";
import { drawChaseTip } from "./chase-draw.js";
import { statsFor } from "./stats.js";
import { chipFor } from "./best.js";
import { townSVG, SITE_PIPS } from "./town.js";
import { holidayOn } from "./holiday.js";
import { createLab } from "./lab.js";
import { drawBox, drawCar, drawCoin, drawScene, hatTop, roofOf } from "./draw.js";
import { checkTrack, builtTrack, keepTrack, openPieces, trayPieces, walkPieces } from "./toy/build.js";
import { drawBoard, drawTrayPiece, drawPiece, openEnd } from "./build-draw.js";
import { trackCode, readCode, readLink, dropLink, shareLink } from "./toy/share.js";
import { qrModules, drawQR } from "./share-qr.js";
import { MISSIONS_RANK, todaysMissions, missionText, countRace, missionsReady } from "./missions.js";
import { NEWS, newsCard, unseen } from "./news.js";
import { startSay, stopSay, fakeVoice, canSay } from "./speak.js";
import { GAP, drawGap, gapOf, gapX } from "./gap.js";
import { faceSlots, slotAt, raceMoods, gridMoods, faceRow, drawFace } from "./faces.js";
import { HORN, MY_HORNS, drawHornBubble, hornOf } from "./horn.js";
import { HATS, dareFor, dareResult, drawHat, hatOf, wearHat } from "./hats.js";
import { SCENE, drawBossScene, drawBossTwist, drawModeTwist, turboTank } from "./boss-scene.js";
import { crazyMode, modeBeaten, modeDiff, modeTwist, modeTwists, modeWins, modeWords } from "./mode-crazy.js";
import { bossTwist, bossWords, crazyBoss, crazyWins, twistsBeaten, twistsOf } from "./boss-crazy.js";
import { TWISTS, crazyDone, crazyFor, crazyNo, drawTwist, twistOf } from "./crazy.js";
import { weekRival, weekRivalRace, weekRivalResult, weekRivalOpen, weekCardDue, weekCardSeen, WEEK_RIVAL, drawTargetBadge } from "./rival-week.js";
import { initAudio, sfx, engine, engineOff, setAudioOpts, setSong, setWater, setEngineVoice, setHorn, setRain } from "./audio.js";
import { S, load, save, exportSave, importSave, upsOf, resetSave, whenSaved, whenSaveFails, hasBefore, restoreBefore, loadGhost, saveGhost, REST_MS, stale, whenStale } from "./save.js";
import { cloudReady, cloudWhy, cloudLinked, cloudSignIn, cloudSignOut, syncNow, cloudSaved, cloudWake, onCloudStatus, cloudStatus } from "./cloud.js";
import { confetti, coinBurst } from "./fx.js";
import { carKnown, drawCarOrMystery, createGarage, lookOf, rideOf, worldOf } from "./garage.js";
import { PETS, drawPet, drawPetTip, petCarW } from "./pet.js";
import { createPainter, drawPartPic, drawPaintTip } from "./painter.js";
import { createPhotoScreen, drawPhotoTip, drawAlbumTip } from "./photo-screen.js";
import { createReplayScreen } from "./replay-screen.js";
import { loadAlbum, storeAlbum, addPhoto } from "./album.js";
import { addStickers, bookCount, petSticker, sticker } from "./book.js";
import { rareFor } from "./rare.js";
import { treasureFor, treasureOf } from "./treasure.js";
import { bookPages, bookTile, drawBookTip } from "./book-screen.js";
import { backAction, BACK_FREE, BACK_OVERLAYS } from "./backkey.js";

const VERSION = import.meta.env.DEV ? "dev" : __APP_VERSION__;
const who = () => S.name || "Racer";   // the player's own name (asked on the first run)
const $ = id => document.getElementById(id);
const canvas = $("game");
let resultT = 0;

load();
// 🌟 v1.19: a save that already collected enough rings, pearls, drifts or loops gets its special cars on load (the
// "New car!" card shows when Main Street opens)
let newCars = earnCars(S, ""), newBack = "s-hub";
if (newCars.length) save();
setAudioOpts({ music: S.music, sfx: S.sfx, volume: S.parent.volume });

const POWER_ICON = { shield: "🛡️", coins: "💰", magnet: "🧲", turbo: "⚡" };   // Super Turbo is ⚡ so it never looks like the 🚀 Turbo button
const buzz = ms => { if (S.parent.buzz && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(ms); } catch (e) { /* not allowed yet */ } };
const hooks = {
  sfx: n => { sfx(n); if (n === "bonk") buzz(60); else if (n === "bam" || n === "land") buzz(25); },
  // engine hum only during a real race (menus have the demo drive behind them, but only music)
  engine: (r, b, tun) => { if (mode === "race") engine(r, b, tun); },
  onPower: p => { $("btn-power").hidden = !p; if (p) $("power-icon").textContent = POWER_ICON[p]; },
  onFinish: r => { showSteps(); if (ladder().raceEnd() && S.opts.fx === "auto") setLite(); clearTimeout(resultT); resultT = setTimeout(() => { if (mode === "race") showResult(r); }, 1300); },
};
/* Two engines: the classic pseudo-3D road, and (from Toy Track World on) the Next Gen 3D engine. The toy engine's
   3D picture (three.js) loads the first time it's needed, so the game still starts fast. */
const classic = new Race(canvas, hooks);
let race = classic, toyRace = null, ToyView = null, toyLoading = null, toyFailed = false, toyWaiting = false;
let glCanvas = $("gl"), lostT = 0;
/* 🧸 The 3D ladder: full → light → minimal. A crash steps down one level, and this device remembers the level that
   works (its "floor"), so the next time starts there. Changing ✨ Effects clears it and tries again. */
const TIERS = ["full", "light", "min"];
let toyDiag = (() => { try { return JSON.parse(localStorage.getItem("turbodash.3d")) || {}; } catch (e) { return {}; } })();
const saveDiag = () => { try { localStorage.setItem("turbodash.3d", JSON.stringify(toyDiag)); } catch (e) { /* private mode */ } };
/* Tablets get the light 3D look (Effects: Auto or Simple); Full forces the shiny one. After a 3D crash, always light. */
/* 🧸 v1.28.1 Can this device show 3D at all? Not when the browser gives no WebGL, or when even the simplest 3D look
   kept stopping or could not start (remembered for this browser version, so an updated browser tries again, and
   changing ✨ Effects tries again too). Then the 3D worlds and all they give are hidden (DEVICE in data.js). */
function canGL() {
  if (!window.WebGLRenderingContext) return false;
  try { const c = document.createElement("canvas"), gl = c.getContext("webgl2") || c.getContext("webgl"); gl?.getExtension("WEBGL_lose_context")?.loseContext(); return !!gl; } catch (e) { return false; }
}
function set3d() {
  if (toyDiag.no3d && toyDiag.no3d !== navigator.userAgent) { delete toyDiag.no3d; saveDiag(); }
  DEVICE.no3d = !!toyDiag.no3d || !canGL();
  if (DEVICE.no3d) { toyFailed = true; if (WORLDS.find(w => w.id === S.world)?.nextGen) S.world = "earth"; }
}
function hide3d(why) {
  console.warn("Turbo Dash: no 3D on this device,", why);
  toyDiag.no3d = navigator.userAgent; saveDiag();
  DEVICE.no3d = toyFailed = true;
  if (WORLDS.find(w => w.id === S.world)?.nextGen) { S.world = "earth"; save(); }
}
set3d();
const toyTier = () => { const base = S.opts.fx === "full" ? 0 : S.opts.fx === "simple" || matchMedia("(pointer: coarse)").matches ? 1 : 0; return TIERS[Math.min(2, Math.max(base, toyDiag.floor || 0))]; };
function loadToy() {
  return toyLoading ||= import("./toy/view.js").then(m => { ToyView = m.ToyView; }).catch(e => { toyFailed = true; console.warn("Turbo Dash: Toy Track World couldn't load", e); });
}
/* The 3D picture was lost (the graphics chip reset, or the browser took it back). v1.11: the race itself doesn't
   need 3D, so only the picture is rebuilt on a fresh canvas and the race carries on: a running race pauses ("Ready?"),
   a finished one still pays. A loss counts toward a lower 3D level only when it happened on screen during a race,
   and only the second one in a session (one hiccup, or a tab left in the background, is not a broken device). */
let toyLosses = 0;
function recoverToy() {
  lostT = 0;
  const v = toyRace.view, racing = mode === "race" && race === toyRace;
  if (racing && !v?.lostHidden) toyLosses++;
  if (racing && !v?.lostHidden && toyLosses >= 2) {
    const was = TIERS.indexOf(v?.tier || "full");
    toyDiag.crashes = (toyDiag.crashes || 0) + 1; toyDiag.lastCrash = was; toyDiag.floor = Math.max(toyDiag.floor || 0, was + 1);
    if (toyDiag.floor > 2) { toyDiag.floor = 2; hide3d("the simplest 3D look stopped too"); }   // even the minimal 3D stopped: this device can't do it yet
    saveDiag(); toyLosses = 0;
  }
  const fresh = glCanvas.cloneNode(false); glCanvas.replaceWith(fresh); glCanvas = fresh;   // a lost canvas can't draw again
  try { v.dispose ? v.dispose() : v.renderer.dispose(); } catch (e) { /* already gone */ }
  toyRace.view = null;
  if (!toyFailed) try { toyRace.view = new ToyView(glCanvas, canvas, { tier: toyTier() }); toyRace.view.setLite(qLevel(ladders.toy) <= 1); toyDiag.tier = toyRace.view.tier; saveDiag(); } catch (e) { hide3d(e); }
  if (!toyFailed) {
    glCanvas.hidden = race !== toyRace;
    if (racing && toyRace.state === "race" && !toyRace.player.finished && !paused) pause();
    return;
  }
  // this device can't show 3D any more: back to Main Street's demo road, as before
  run = RACE();
  const wasRace = mode === "race";
  S.lastTrack = "sunny"; menuDemo(); resize();
  if (wasRace) openTracks();
  toast("🧸 This tablet can't show Toy Track World yet. Try updating its browser!");
}
function engineFor(track) {
  const toy = is3d(track) && !!ToyView && !toyFailed;
  if (toy) {
    toyRace ||= new ToyRace(null, hooks);
    if (toyRace.view?.lost) recoverToy();   // lost while another track was on screen: rebuild before racing
    if (!toyRace.view) try { toyRace.view = new ToyView(glCanvas, canvas, { tier: toyTier() }); toyRace.view.setLite(qLevel(ladders.toy) <= 1); toyDiag.gpu = toyRace.view.gpu; toyDiag.tier = toyRace.view.tier; saveDiag(); } catch (e) { hide3d(e); return null; }
  }
  race = toy ? toyRace : classic;
  glCanvas.hidden = !toy; canvas.classList.toggle("over", toy);
  return race;
}

/* ---------- sizing: full screen in landscape, a wide band at the top in portrait ---------- */
function resize() {
  const vw = innerWidth, vh = innerHeight, portrait = vh > vw * 1.05;
  let cw = vw, ch = vh, top = 0;
  if (portrait && mode === "race") { ch = Math.round(Math.min(vh * 0.6, vw * 1.05)); top = Math.round(vh * 0.11); }
  const k = Math.min(window.devicePixelRatio || 1, 2, QUALITY_CAP[qLevel()] / ch);
  canvas.width = Math.round(cw * k); canvas.height = Math.round(ch * k);
  Object.assign(canvas.style, { width: cw + "px", height: ch + "px", top: top + "px" });
  Object.assign(glCanvas.style, { width: cw + "px", height: ch + "px", top: top + "px" });
  Object.assign($("tint").style, { width: cw + "px", height: ch + "px", top: top + "px" });
}
const tintEl = $("tint"); let tintNow = "";
/* the classic road's full-screen tint (tunnel, rain, sea) as a layer over the canvas: only touched when it changes */
function paintTint(on) {
  const v = on && race === classic ? (classic.tint || "").replace(/,$/, "") : "";
  if (v === tintNow) return;
  tintNow = v; tintEl.hidden = !v; tintEl.style.background = v;
}
addEventListener("resize", () => { resize(); trackW = 0; pauseDrawn = false; });

/* ---------- game loop ---------- */
const clock = newClock();
// 📊 step counter (a measuring tool): on the dev server, or any build opened with #steps at the end of its address,
// one race's frame timing is shown at the finish (scripts/test-pace.mjs explains the numbers)
const STEPS_ON = import.meta.env.DEV || location.hash.includes("steps");
let steps = null;
const demoClock = newClock();
let panelUp = false, panelT = 0, pauseDrawn = false;
let mode = "menu", screen = "s-title", paused = false, last = performance.now(), goT = 0, lastReal = performance.now();
const NOT_PLAYING = ["s-rest", "s-title", "s-pause", "s-parent", "s-progress", "s-guide", "s-grownup", "s-reset", "s-update"];
// picture quality: Settings > Effects "Auto" lets the game pick a level for this device (src/quality.js);
// "Full" pins level 3 and "Simple" pins level 1. The level is remembered per device, not in the save. The classic
// road and Toy Track World each have their own ladder; slow races are forgotten when the game updates.
const qStore = (() => { try { const v = JSON.parse(localStorage.getItem("turbodash.quality")) || {}; return v.ver === VERSION ? v : { classic: { level: v.classic?.level ?? v.level }, toy: { level: v.toy?.level } }; } catch (e) { return {}; } })();
const ladders = {};
for (const k of ["classic", "toy"]) ladders[k] = qualityLadder(qStore[k] || {}, v => { qStore[k] = v; qStore.ver = VERSION; try { localStorage.setItem("turbodash.quality", JSON.stringify(qStore)); } catch (e) { /* private mode */ } });
const ladder = () => race === toyRace && toyRace ? ladders.toy : ladders.classic;
function qLevel(which = ladder()) { return S.opts.fx === "simple" ? 1 : S.opts.fx === "full" ? 3 : which.level; }
let qNow = 0;
function setLite() {
  const q = qLevel(), c = qLevel(ladders.classic), lite = c <= 1;
  classic.quality = c; classic.lite = lite; toyRace?.view?.setLite?.(qLevel(ladders.toy) <= 1);
  if (qNow && q !== qNow) resize();
  qNow = q;
}
function frame(now) {
  const raw = now - last, dt = Math.min(0.05, raw / 1000); last = now;
  // both ladders learn this screen's own frame time from every frame; only the engine on screen is judged by it
  if (!document.hidden && !paused) {
    const on = ladder(), other = on === ladders.toy ? ladders.classic : ladders.toy;
    other.frame(raw, false);
    if (on.frame(raw, mode === "race" && race.state === "race" && !race.player.finished) && S.opts.fx === "auto") setLite();
  }
  // physics once per screen frame, sized to the display (src/pace.js). Nothing runs on Main Street or inside a
  // building (its room picture covers the screen); behind a menu panel the race only moves and draws 15 times a
  // second (the panel covers 93% of it); while paused it is drawn once and then left alone (v1.10: battery and heat)
  const seen = screen !== "s-hub" && !inRoom;
  let draw = seen && !paused;
  if (!seen || paused) { resetClock(clock); if (paused && seen && !pauseDrawn) { pauseDrawn = draw = true; } }
  else if (panelUp) { panelT += dt; if (panelT >= 1 / 15) { advance(demoClock, Math.min(0.1, panelT), race); panelT = 0; } else draw = false; }
  else if (replayScr?.on) { resetClock(clock); replayScr.tick(dt); }   // 📺 the race stands still while its last seconds play
  else {
    const n = advance(clock, dt, race);
    if (steps && mode === "race" && race.state === "race" && !race.player.finished && !document.hidden && raw < 120) steps.frame(raw, n);
  }
  if (!paused) pauseDrawn = false;
  if (race === toyRace && toyRace?.view?.lost) { lostT += dt; if (lostT > 0.6) { if (replayScr?.on) $("rp-stop").click(); recoverToy(); } } else lostT = 0;
  if (draw) race.render();
  paintTint(seen);
  if (mode === "race") updateHud(dt);
  if (screen === "s-garage") garage.draw(dt);
  if (screen === "s-wash") drawWash(dt);
  if (!document.hidden && !NOT_PLAYING.includes(screen)) { const real = Math.min(1000, now - lastReal); playMs += real; S.stats.playMs += real; }
  lastReal = now;
  if (screen === "s-rest") paintRest();
  lab.tick(dt, screen === "s-lab");
  requestAnimationFrame(frame);
}

/* ---------- input ---------- */
function holdButton(el, on, off) {
  const down = e => { e.preventDefault(); el.setPointerCapture?.(e.pointerId); el.classList.add("on"); on(); };
  const up = () => { el.classList.remove("on"); off(); };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("lostpointercapture", up);
}
holdButton($("btn-left"), () => race.input.left = true, () => race.input.left = false);
holdButton($("btn-right"), () => race.input.right = true, () => race.input.right = false);
$("btn-nitro").addEventListener("pointerdown", e => {
  e.preventDefault();
  if (race.useNitro() || race.state !== "race" || race.player.finished) return;
  // not full yet: say so, so it never feels like the button is broken
  sfx("nope"); const b = $("btn-nitro"); b.classList.remove("charging"); void b.offsetWidth; b.classList.add("charging");
  if (!nitroToldAt || race.t - nitroToldAt > 6) { nitroToldAt = race.t; race.popup?.("Turbo is filling up!", "#ffd400"); }
});
let nitroToldAt = 0;
$("btn-power").addEventListener("pointerdown", e => { e.preventDefault(); race.usePower(); });
// 📯 the horn: just for fun, the closest rivals honk back (src/horn.js)
$("btn-horn").addEventListener("pointerdown", e => {
  e.preventDefault(); if (mode !== "race" || !race.honk?.()) return;
  const b = $("btn-horn"); b.classList.add("on"); setTimeout(() => b.classList.remove("on"), 140); buzz(15);
  if (coach?.stage === "horn") { coach.stage = "done"; paintCoach(); }
});
// Touching the left or right half of the race picture also steers.
const touches = new Map();
const touchSteer = () => { let l = false, r = false; for (const v of touches.values()) v ? (r = true) : (l = true); race.input.left = l; race.input.right = r; };
canvas.addEventListener("pointerdown", e => { if (mode !== "race") return; touches.set(e.pointerId, e.clientX > innerWidth / 2); touchSteer(); });
for (const ev of ["pointerup", "pointercancel", "pointerleave"]) canvas.addEventListener(ev, e => { if (touches.delete(e.pointerId)) touchSteer(); });
const keys = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right" };
addEventListener("keydown", e => { if (keys[e.key]) race.input[keys[e.key]] = true; if ((e.key === " " || e.key === "ArrowUp") && mode === "race") race.useNitro(); if ((e.key === "Enter" || e.key === "ArrowDown") && mode === "race") race.usePower(); if (e.key === "h" && mode === "race" && !e.repeat) race.honk?.(); if (e.key === "Escape" && mode === "race") pause(); });
addEventListener("keyup", e => { if (keys[e.key]) race.input[keys[e.key]] = false; });

/* ---------- screens ---------- */
const SCREENS = [...document.querySelectorAll("section.screen")].map(e => e.id);
let inRoom = false;   // inside a building: its room picture fills the screen, so the demo race isn't drawn
/* ◀ goes back to the screen you came from (a stack). Main Street, the title and a race start empty it.
   One-off cards (results, rank-up, gifts, the grown-up check…) are never gone back to. */
const NO_RETURN = new Set(["s-horns", "s-hats", "s-dare", "s-crazy", "s-replay", "s-replaytip", "s-painttip", "s-pettip", "s-share", "s-code", "s-buildtip", "s-knocktip", "s-chasetip", "s-icetip", "s-mytip", "s-piecetip", "s-bdend", "s-leave", "s-rival", "s-traits", "s-bestcar", "s-newcar", "s-surprise", "s-result", "s-rankup", "s-cupend", "s-pvend", "s-boss", "s-gift", "s-rest", "s-update", "s-pause", "s-title", "s-grownup", "s-name", "s-reset", "s-preview", "s-worlds", "s-math", "s-word"]);
let nav = [], navBack = false;
let photoScr = null;   // 📷 v1.36 (made below): leaving the photo screen any way puts the race camera back
let replayScr = null;   // 📺 v1.39 (made below): leaving the replay any way puts the finished race back
function show(id) {
  if (id !== "s-photo" && id !== "s-phototip") photoScr?.end();
  document.body.classList.toggle("photo", id === "s-photo" || id === "s-phototip");   // the race's buttons and tips hide (they lay over the first card)
  if (!navBack) { if (!id || id === "s-hub" || id === "s-title") nav.length = 0; else if (screen && screen !== id && screen !== "s-hub" && !NO_RETURN.has(screen)) nav.push(screen); }
  stopSay();   // 🔊 leaving a card (or painting it again, as the preview's ◀ ▶ do) stops its voice
  if (id !== "s-replay") replayScr?.end();
  document.body.classList.toggle("on-pause", id === "s-pause");
  if (id !== "s-result" && id !== "s-bdend") { const sp = $("sticker-pop"); if (sp) sp.hidden = true; }   // 📖 the new-sticker pop stays with its result only   // the race's tips hide on the pause card (the horn tip lay over "Paused")
  screen = id; inRoom = !!$(id)?.dataset.room; panelUp = !!$(id)?.classList.contains("panel"); panelT = 1;
  document.body.classList.toggle("on-panel", panelUp); refreshChips();
  for (const s of SCREENS) $(s).hidden = s !== id;
  const bars = id && !["s-horns", "s-hats", "s-dare", "s-crazy", "s-replay", "s-replaytip", "s-title", "s-pause", "s-leave", "s-parent", "s-progress", "s-guide", "s-name", "s-grownup", "s-reset", "s-traits", "s-bestcar", "s-newcar", "s-surprise", "s-buildtip", "s-knocktip", "s-chasetip", "s-icetip", "s-mytip", "s-piecetip", "s-share", "s-painttip", "s-pettip"].includes(id);
  $("coinbar").hidden = !bars; $("topright").hidden = id !== "s-hub";
  if (id === "s-hub") refreshHub();
  if (id === "s-hub" && newCars.length) setTimeout(() => { if (screen === "s-hub" && newCars.length) openNewCar("s-hub"); }, 500);
  paintUpdate(); armBack();
}
/* ◀ The Android back button (v1.20, the rules in src/backkey.js). One extra history step is kept while a screen
   catches back, and a back press lands on popstate. The title screen and the "Stop playing?" card leave it free, so
   the phone's own back leaves the game there. */
let backSkip = 0;
const backArmed = () => history.state?.tdBack === 1;
function armBack() {
  const want = !BACK_FREE.has(screen);
  try {
    if (want && !backArmed()) history.pushState({ tdBack: 1 }, "");
    else if (!want && backArmed() && !backSkip) { backSkip++; history.back(); }
  } catch (e) { /* history blocked: back keeps the browser's own meaning */ }
}
const onScreen = id => { const el = $(id); return !!el && !el.hidden && el.offsetParent !== null; };
addEventListener("popstate", () => {
  if (backSkip) { backSkip--; armBack(); return; }
  const overlay = BACK_OVERLAYS.map(([id]) => id).find(id => $(id) && !$(id).hidden && !$(id).closest("section[hidden]")) || null;   // v1.37: the 📸 album's pop-ups too, and only on the screen that shows
  const a = backAction({ screen, racing: mode === "race", overlay, shown: onScreen });
  if (a.pause) pause();
  else if (a.tap) $(a.tap).click();
  else if (a.leave) { sfx("click"); show("s-leave"); }
  else if (a.back) { sfx("click"); back(); }
  armBack();
});
$("lv-stay").onclick = () => { sfx("click"); goHub(); };
// 👋 Stop: an installed game closes; a browser tab that can't close goes to the title screen, where back leaves
$("lv-go").onclick = () => { sfx("click"); try { window.close(); } catch (e) { /* not allowed */ } setTimeout(() => show("s-title"), 150); };
const REOPEN = {
  "s-tracks": () => openTracks(), "s-school": () => { paintSchool(); show("s-school"); }, "s-garage": () => openGarage(garage.carId()),   // 🎨 back from the painter keeps the car painted
  "s-settings": () => { paintToggles(); show("s-settings"); }, "s-parent": () => { paintParent(); show("s-parent"); }, "s-rank": () => openRank(),
  "s-lab": () => openLab(), "s-trophies": () => openTrophies(), "s-bank": () => openBank(),
  "s-mytracks": () => openMyTracks(), "s-ice": () => openShop(),
};
function back() {
  let id; do id = nav.pop(); while (id && (id === screen || NO_RETURN.has(id)));
  navBack = true;
  try { if (!id) show("s-hub"); else (REOPEN[id] || (() => show(id)))(); } finally { navBack = false; }
}
addEventListener("resize", () => { if (coach) paintCoach(); });
function setRaceUi(on) {
  if (!on) { classic.input.axis = null; if (toyRace) toyRace.input.axis = null; setRain(false); classic.weather = null; classic.puddles = new Map(); } $("hud").hidden = !on; $("controls").hidden = !on; if (!on) $("coach-tips").hidden = true; if (!on) { $("countdown").hidden = true; $("btn-power").hidden = true; setWater(false); } }

function goFullscreen() {
  if (matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || document.fullscreenElement) return;
  const el = document.documentElement;
  if (!el.requestFullscreen) return;
  el.requestFullscreen({ navigationUI: "hide" }).then(() => window.screen.orientation?.lock?.("landscape")).catch(() => {});
}

// Touch devices: any tap goes back to full screen (kids swipe out of it by accident).
const isTouch = navigator.maxTouchPoints > 0;
for (const ev of ["click", "pointerup"]) document.addEventListener(ev, () => { if (isTouch) goFullscreen(); }, true);
/* 📱 Tilt to steer: the tablet's gravity sensor, sideways in the screen's own direction. It zeroes itself during the
   countdown (however he holds it), has a small dead zone, and reaches full lock at about 20°. Buttons still work.
   Tablets report the sensor differently, so Settings shows a live arrow and a Flip option. */
const tiltSupported = typeof DeviceMotionEvent !== "undefined" && "ontouchstart" in window && window.isSecureContext;
const isiOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let tiltZero = null, tiltNow = 0;
function tiltSide(e) {
  const g = e.accelerationIncludingGravity; if (!g || !Number.isFinite(g.x) || !Number.isFinite(g.y)) return null;
  const a = ((window.screen.orientation?.angle ?? window.orientation ?? 0) + 360) % 360;
  let sx = a === 90 ? -g.y : a === 270 ? g.y : a === 180 ? -g.x : g.x;   // gravity along the screen's left-right
  if (isiOS) sx = -sx;                                                  // iOS reports the opposite sign
  return S.opts.flip ? sx : -sx;                                        // + = tilted right
}
addEventListener("devicemotion", e => {
  if (!S.opts.tilt) return;
  const v = tiltSide(e); if (v == null) return;
  tiltNow = v;
  if (mode !== "race") { if (screen === "s-settings") paintTiltLive(); return; }
  if (race.state === "countdown" || tiltZero == null) tiltZero = v;
  let d = v - tiltZero; d = Math.abs(d) < 0.6 ? 0 : d - Math.sign(d) * 0.6;
  race.input.axis = Math.max(-1, Math.min(1, d / 2.8));
});
function paintTiltLive() {
  const d = tiltNow - (tiltZero ?? 0);
  $("set-tilt-now").textContent = !S.opts.tilt ? "Off" : Math.abs(d) < 0.8 ? "On: tilt me!" : d > 0 ? "On: right ➡️" : "On: ⬅️ left";
}
$("set-tilt").onclick = async () => {
  sfx("click");
  if (!S.opts.tilt && typeof DeviceMotionEvent?.requestPermission === "function") {   // iPhone/iPad ask first
    try { if (await DeviceMotionEvent.requestPermission() !== "granted") { toast("📱 Tilt needs motion access"); return; } } catch (e) { return; }
  }
  S.opts.tilt = !S.opts.tilt; tiltZero = null; save(); paintToggles();
  if (S.opts.tilt) toast("📱 Tilt the tablet like a steering wheel! (Buttons still work.)");
};
$("set-flip").onclick = () => { sfx("click"); S.opts.flip = !S.opts.flip; tiltZero = null; save(); paintToggles(); toast("↔️ Tilt direction flipped"); };
$("btn-full").onclick = () => { if (document.fullscreenElement) document.exitFullscreen?.(); else goFullscreen(); };

/* ---------- coins ---------- */
let shownCoins = S.coins, coinAnim = 0;
function refreshCoins(animate = true) {
  cancelAnimationFrame(coinAnim);
  const from = shownCoins, to = S.coins, t0 = performance.now(), el = $("coin-n");
  if (!animate || from === to) { shownCoins = to; el.textContent = to; return; }
  $("coinbar").classList.remove("bump"); void $("coinbar").offsetWidth; $("coinbar").classList.add("bump");
  const tick = now => {
    const p = Math.min(1, (now - t0) / 700);
    shownCoins = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); el.textContent = shownCoins;
    if (p < 1) coinAnim = requestAnimationFrame(tick);
  };
  coinAnim = requestAnimationFrame(tick);
}
// Brain Chips only show where they are spent or counted: the Turbo Lab and the Rank screen
function refreshChips() { $("chip-wrap").hidden = !S.chips || !["s-lab", "s-rank"].includes(screen); $("chip-n").textContent = S.chips; }
let toastT = 0;
function toast(text) { const t = $("toast"); t.textContent = text; t.hidden = false; t.style.animation = "none"; void t.offsetWidth; t.style.animation = ""; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600); }
/* One-time Brain Chip rewards (each key pays once). */
function awardChip(key) { if (!chip(S, key)) return false; save(); refreshChips(); setTimeout(chipNote, 900); return true; }
/* the Brain Chip message. v1.44: while a new car waits for its card, or shows on it, the message waits for the card to close
   (after a boss both came at the same moment, and the message lay over "New car!") */
let chipHeld = false;
function chipNote() { if (newCars.length) { chipHeld = true; return; } chipHeld = false; toast("+1 🧠 Brain Chip!"); sfx("chest"); }
function countUp(el, to, ms = 800) { const t0 = performance.now(); const step = now => { const p = Math.min(1, (now - t0) / ms); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
function earn(n, x, y) { if (!Number.isFinite(n)) return; S.coins += n; save(); refreshCoins(); if (x != null) coinBurst(x, y); }
function spend(n) {
  if (!Number.isFinite(n) || n < 0 || S.coins < n) { sfx("nope"); const b = $("coinbar"); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); return false; }
  S.coins -= n; save(); refreshCoins(); return true;
}

/* ---------- race setup ---------- */
function carStats() {
  const car = CARS.find(c => c.id === S.car) || CARS[0];
  return { car: rideOf(car), stats: statsFor(car, upsOf(car.id), S.research) };
}

function menuDemo() {
  mode = "menu"; paused = false; setRaceUi(false); engineOff(); setSong("menu"); resize();
  let track = TRACKS.find(t => t.id === S.lastTrack) || BONUS_TRACKS.find(t => t.id === S.lastTrack) || TRACKS[0];
  if (is3d(track) && !ToyView) { if (!toyFailed) loadToy().then(() => { if (mode === "menu" && ToyView) menuDemo(); }); track = TRACKS[0]; }
  const { car, stats } = carStats();
  (engineFor(track) || engineFor(track = TRACKS[0])).setup(track, "demo", car, stats);
}

let currentTrack = TRACKS[0], raceStartAt = 0, raceWeek = null;
/* Break reminder: after the parent's set play time, the next race start shows a 10-minute rest screen. */
let playMs = 0;
function restDue() {
  if (S.restUntil > Date.now()) return true;
  if (S.parent.breakMin && playMs >= S.parent.breakMin * 60000) { S.restUntil = Date.now() + REST_MS; playMs = 0; save(); return true; }
  return false;
}
function paintRest() {
  const left = Math.max(0, S.restUntil - Date.now());
  $("rest-left").textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, "0")}`;
  if (left <= 0) { S.restUntil = 0; save(); show("s-title"); }
}
/* ---------- the race being played: one object instead of separate cup/boss/trial/preview flags ----------
   run.kind: "race" | "cup" (run.cup, run.i: race 0-2, run.pts, run.diff) | "boss" (run.boss) | "trial" | "stunt" | "knock" (💥 Last Car Out) | "chase" (🚚 the Coin Truck) | "ice" (🍦 the ice cream run, and 🐠 on a Deep Blue road the baby fish run, 🐧 on a Glacier Rink road the baby penguin run, 🧸 on a Toy Track World road the teddy run) | "preview" (run.world).
   lastRun is what "Again" replays. */
const RACE = diff => diff ? { kind: "race", diff } : { kind: "race" };
let run = RACE(), lastRun = null;
/* the level this race is on: a race from the result card's Easier button (v1.54) may be one level down, and the player's own pick stays as it was */
const runDiff = () => run.kind === "race" && allowedDiffs().includes(run.diff) ? run.diff : S.diff;
const isPreview = () => run.kind === "preview";
function startRace(track) {
  const midCup = run.kind === "cup" && run.i > 0;   // never break a cup in the middle
  if (updateReady && !midCup) { updateGate(); return; }   // never start a race on an old version
  if (!midCup && restDue()) { run = RACE(); menuDemo(); show("s-rest"); return; }
  if (is3d(track) && !ToyView) {
    if (toyFailed) { sfx("nope"); toast("🧸 This tablet can't show Toy Track World yet. Try updating its browser!"); return; }
    if (toyWaiting) { toyWaiting = { track, run }; return; }   // a second tap while it loads: the last thing tapped is what starts
    toyWaiting = { track, run }; { const w = WORLDS.find(q => q.id === track.world); toast(w.id === "toy" ? "🧸 Shrinking down to toy size…" : `${w.icon} Off to ${w.name}…`); }   // v1.74 it named the toys on the way to the dinosaurs, and lay over the card that came next
    loadToy().then(() => { const w = toyWaiting; toyWaiting = false; $("toast").hidden = true; if (w.run === run && ["s-tracks", "s-boss", "s-result", "s-preview", "s-pvend", "s-build", "s-bdend", "s-knocktip", "s-chasetip", "s-icetip", "s-dare", "s-crazy"].includes(screen)) startRace(w.track); }); return;   // v1.76 "Not yet" makes a new run, so a boss race called off while 3D loaded no longer started by itself
  }
  if (!isPreview() && !track.built) surpriseBefore(S);   // 🎁 v1.53
  // before engineFor: it makes the other engine the one the frame loop draws, and an engine with no race set up in it stopped the whole game under the card
  const dare = dareOf(track); if (dare && dareShown !== dare.hat + dare.i) { dareShown = dare.hat + dare.i; openDare(dare, track); return; }   // 🎩 v1.60 the card says which rival to beat, then starts this race
  raceDare = dare;
  const crazy = crazyOf(track); if (crazy && crazyShown !== crazyId(crazy, track)) { openCrazy(crazy, track); return; }   // v1.61 a card with the twist, then this race
  raceCrazy = crazy;
  const bossQ = run.kind === "boss" ? bossTwist(S, run.boss) : null; if (bossQ && bossShown !== bossKey(run.boss)) { openBossIntro(run.boss); return; }   // 👑 v1.73 Again after a win brings another twist, so its card comes first
  const lvMode = run.kind === "knock" || run.kind === "chase" ? run.kind : null, modeQ = lvMode ? modeTwist(S, lvMode, track.world) : null; if (modeQ && modeShown !== modeKey(lvMode, track.world)) { openModeIntro(lvMode, track); return; }   // 💥 🚚 v1.74 the same in the two modes with levels
  if (!engineFor(track)) { sfx("nope"); toast("🧸 This tablet can't show Toy Track World yet. Try updating its browser!"); engineFor(TRACKS[0]); return; }
  clearTimeout(resultT); tiltZero = null;
  if (!isPreview() && track.world !== "earth" && !S.seen["w:" + track.world]) { const w = WORLDS.find(x => x.id === track.world); S.seen["w:" + track.world] = true; if (w) museumAdd(w.icon, `First race in ${w.name}`); }
  currentTrack = track; if (!isPreview() && !track.built) { S.lastTrack = track.id; save(); }   // 🔧 a built track is never the last track (it is not in TRACKS)
  const pw = isPreview() && WORLDS.find(x => x.id === run.world), pcar = pw && worldCar(pw);
  const { car, stats } = pw ? { car: pcar, stats: statsFor(pcar, UPS3, { ...S.research, ...(pw.kit ? { [pw.kit]: Math.max(1, S.research[pw.kit] || 0) } : {}) }) } : carStats();
  mode = "race"; paused = false; resize();
  if (!allowedDiffs().includes(S.diff)) S.diff = allowedDiffs()[0];
  const autoLv = S.research.autoSteer || 0, autoOk = autoLv > 0 && S.parent.autoSteer;
  const boss = run.kind === "boss" && { ...run.boss, def: CARS.find(c => c.id === run.boss.car), speed: bossSpeed(run.boss, bossLevel(S, run.boss)) };   // 👑 faster each round (v1.15)
  const trial = run.kind === "trial", stunt = run.kind === "stunt", ice = run.kind === "ice", solo = trial || stunt || ice;   // 🎢 a Stunt Show run and 🍦 an ice cream run are alone, like a Time Trial
  const knock = run.kind === "knock" ? { diff: modeDiff(S, "knock", track.world) } : null;   // 💥 v1.48 Last Car Out: its rivals come from its level, not from the track or the Easy, Normal and Hard buttons
  const chase = run.kind === "chase" ? { diff: modeDiff(S, "chase", track.world) } : null;   // 🚚 v1.49 the Coin Truck: its speed comes from its level
  // 🌧️ about one Earth race in four has weather (never in the very first races, never in Time Trials or boss races)
  const RAINY = ["sunny", "beach", "farm", "river", "autumn", "candy", "pirate", "fair"];
  const weather = track.world === "earth" && S.parent.weather && S.rank >= OPEN_RANK.weather && !trial && !ice && !boss && !knock && !chase && Math.random() < 0.25
    ? (track.theme === "snow" ? "snow" : RAINY.includes(track.theme) ? "rain" : null) : null;
  raceWeek = isPreview() ? null : weekRivalRace(S, run.kind);   // 🎯 the rival of the week (races and cups)
  const moods = gridMoods(lastMoods, RIVALS.length);   // faces on the start grid (the engines skip boss races and Time Trials)
  const rare = isPreview() || boss || solo ? null : rareFor(track, S);   // 🦌 v1.41 a rare friend beside the road, in races, cup races and Last Car Out
  const treasure = isPreview() || boss || solo || knock || chase ? null : treasureFor(track, S, rare);   // 🔑 v1.57 the running treasure chest, in races and cup races
  race.setup(track, "race", car, stats, isPreview() ? { diff: "easy", helper: S.parent.helper, moods } : { moods, weekRival: raceWeek, weather, rare, treasure, dare, crazy: crazy || bossQ || modeQ, knock, chase, diff: knock || chase ? "normal" : runDiff(), helper: S.parent.helper, autoSteer: autoOk && S.autoOn && !boss && !solo && !chase ? autoLv : 0, boss, trial, stunt, ice, ghost: trial ? loadGhost(track.id) : null });
  $("btn-auto").hidden = !autoOk; $("auto-lv").textContent = autoLv; $("btn-auto").classList.toggle("on", autoOk && S.autoOn);
  raceStartAt = Date.now(); resetClock(clock); ladder().raceStart(); steps = STEPS_ON ? stepCounter() : null;
  { const gs = isPreview() || track.built ? 0 : goodStudentPct(S, raceStartAt); $("h-gs").hidden = !gs; $("h-gs").textContent = "📚 +" + gs + "%"; }
  paintHorn(); nitroToldAt = 0; coach = S.races === 0 && !isPreview() ? { t: 0, l: 0, r: 0, stage: "steer" } : !isPreview() && !tipSeen("horn") ? { t: 0, stage: "hwait" } : null;
  // 🎢 the first Stunt Show runs: a hand points at 🚀 each time the car flies, until a flip lands (or after 4 jumps)
  powerBack = null; powerTip = !isPreview() && !tipSeen("power") && !S.stats.powers;
  if (stunt && !tipSeen("flip")) coach = { t: 0, stage: "fwait", jumps: 0 };
  paintCoach();
  chestTip = !!treasure && !tipSeen("treasure");   // 🔑 v1.57: the first race with a treasure chest says what to do, as it comes near
  starTip = !!track.stars && !tipSeen("stars");   // 🌠 v1.24: the first Meteor Shower race says what a star does, at GO
  whirlTip = !!track.whirls && !tipSeen("whirl");   // 🌀 v1.25: the first Whirlpool Way race says to steer away, at GO
  ballTip = !!track.snowballs && !tipSeen("balls");   // ⛄ v1.26: the first Snowball Roll race says to steer around the snowballs, at GO
  // ☁️ v1.29: the first race with a rainbow, a bouncy cloud or wind says what it does, at GO (one at a time, the first not seen)
  skyTip = crazy || bossQ || modeQ ? null : track.rainbow && !tipSeen("rainbow") ? "rainbow" : track.clouds && !tipSeen("clouds") ? "clouds" : track.wind && !tipSeen("wind") ? "wind"
    : track.logs && !tipSeen("logs") ? "logs" : track.herd && !tipSeen("herd") ? "herd" : track.vines && !tipSeen("vines") ? "vines" : track.mud && !tipSeen("mud") ? "mud" : null;   // 🌴 v1.43
  show(null); setRaceUi(true); requestAnimationFrame(paintCoach); setRain(!isPreview() && race.weather === "rain"); setSong("race", (crazy && twistOf(crazy).look) || track.theme); setEngineVoice(car.type); setWater(!!race.phys.water && !(crazy && twistOf(crazy).look)); $("hud").classList.toggle("trial", trial || stunt); $("hud").classList.toggle("ice", ice); $("hud").classList.toggle("fish", ice && fishRoad(track)); $("hud").classList.toggle("chick", ice && chickRoad(track)); $("hud").classList.toggle("bear", ice && bearRoad(track)); $("hud").classList.toggle("chase", !!chase); if (chase) $("hud").style.setProperty("--truck", `url(${truckUrl(chased())})`);
  if (solo || boss || chase || isPreview()) $("btn-auto").hidden = true;
  buildProgress(race.rivals.length + 1, knock ? [1, 2, 3, 4].map(k => lineAt(race, k) / race.finishDist) : []); lastCount = null; hudCache = {};
}

/* 📊 the step counter's report: a plain box over the result screen, tap to close (measuring tool only) */
function showSteps() {
  if (!steps || !steps.frames) return;
  const r = steps.report(); steps = null;
  const box = document.createElement("pre");
  box.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:9999;max-width:calc(100vw - 16px);white-space:pre-wrap;font:12px/1.35 monospace;background:#000c;color:#fff;padding:8px 10px;border-radius:8px;margin:0";
  box.textContent = `📊 steps per frame, one race (${r.frames} frames, ~${r.hz} Hz, ${r.minMs} to ${r.maxMs} ms)
new clock: ${r.steps}
old clock would have run: ${r.oldSteps}
frame times: ${r.frameMs}
screen ${innerWidth}×${innerHeight} css px, devicePixelRatio ${devicePixelRatio}, canvas ${canvas.width}×${canvas.height}, effects ${classic.lite ? "simple" : "full"}
(tap to close)`;
  box.onclick = () => box.remove(); document.body.append(box);
  console.log("Turbo Dash step counter", r);
}

/* ---------- HUD ---------- */
const suffix = n => n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th";
let dots = [], lastCount = null, hudCache = {};
function buildProgress(n = 6, lines = []) {   // lines: 💥 where the lines of Last Car Out are (0 to 1)
  const box = $("h-track"); box.innerHTML = ""; dots = [];
  for (let i = 0; i < n; i++) { const d = document.createElement("i"); box.appendChild(d); dots.push(d); }
  for (const f of lines) { const u = document.createElement("u"); u.style.left = f * 100 + "%"; box.appendChild(u); }
  document.querySelector(".hud-pos").classList.remove("last");
  trackW = 0;
}
let trackW = 0;
/* write a style only when it changed (the HUD runs every frame; v1.10) */
function setStyle(el, key, prop, v) { if (hudCache[key] !== v) { hudCache[key] = v; el.style[prop] = v; } }
function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
/* 👆 the first race of a new save teaches the controls: hands point at ◀ and ▶ until he has steered both ways,
   then at 🚀 the first time Turbo is full, until he uses it */
let coach = null, powerTip = false, powerBack = null;   // ⚡ v1.55 the first power-up a player holds: a hand points at its button
/* tips shown once per device (kept under turbodash.tips, not in the save, so the save's shape does not change).
   v1.12: the first race after the horn arrives, a hand points at 📯 (a brand-new player learns to steer first) */
const TIPS_KEY = "turbodash.tips";
const tips = () => { try { return JSON.parse(localStorage.getItem(TIPS_KEY)) || {}; } catch (e) { return {}; } };
const tipSeen = id => !!tips()[id];
const markTip = id => { try { localStorage.setItem(TIPS_KEY, JSON.stringify({ ...tips(), [id]: 1 })); } catch (e) { /* storage blocked */ } };
function paintCoach() {
  // a brand-new player's first race shows only the arrows and Turbo: the horn waits until that lesson is done
  const power = coach?.stage === "power", under = power ? powerBack : coach;
  $("btn-horn").hidden = !!under && ["steer", "wait", "turbo"].includes(under.stage);
  const el = $("coach-tips"); el.hidden = !coach || coach.stage === "done" || coach.stage === "hwait" || coach.stage === "fwait";
  if (el.hidden) return;
  const steer = coach.stage === "steer", turbo = coach.stage === "turbo", horn = coach.stage === "horn", flip = coach.stage === "flip";
  $("ct-l").hidden = $("ct-r").hidden = !steer; $("ct-t").hidden = !turbo && !flip; $("ct-h").hidden = !horn; $("ct-p").hidden = !power;
  $("ct-say").innerHTML = power ? `Tap <span class="ph-chip pow">${POWER_ICON[race.power]}</span> to use it!` : steer ? "Hold ◀ or ▶ to steer!" : horn ? `Tap ${hornOf(S.horn).icon} to honk!` : flip ? "Tap 🚀 to flip!" : "Tap 🚀 for a Turbo boost!";
  // each hand sits just above its button, wherever the buttons are on this screen
  for (const [hand, btn] of [["ct-l", "btn-left"], ["ct-r", "btn-right"], ["ct-t", "btn-nitro"], ["ct-h", "btn-horn"], ["ct-p", "btn-power"]]) {
    const b = $(btn).getBoundingClientRect(), hEl = $(hand); if (!b.width) continue;
    hEl.style.left = (b.left + b.width / 2) + "px"; hEl.style.top = (b.top - 8) + "px";
  }
}
function tickCoach(dt, h) {
  // ⚡ it waits until no other hand is up, and the lesson it came over goes on after it
  if (powerTip && race.power && h.state === "race" && (!coach || ["wait", "done", "hwait", "fwait"].includes(coach.stage))) { powerTip = false; markTip("power"); powerBack = coach; coach = { stage: "power", t: 0 }; paintCoach(); }
  if (coach?.stage === "power") { coach.t += dt; if (!race.power || coach.t > 10 || h.state !== "race") { coach = powerBack; powerBack = null; paintCoach(); } return; }
  if (!coach || coach.stage === "done") return;
  coach.t += dt;
  if (race.input.left) coach.l += dt; if (race.input.right) coach.r += dt;
  if (coach.stage === "steer" && ((coach.l > 0.3 && coach.r > 0.3) || coach.t > 25)) { coach.stage = "wait"; if (coach.t <= 25) toast("👍 Great steering!"); paintCoach(); }
  if (coach.stage === "wait" && h.nitro >= 1 && h.state === "race") { coach.stage = "turbo"; coach.tt = 0; paintCoach(); }
  if (coach.stage === "turbo") { coach.tt += dt; if (h.nitroOn || coach.tt > 12) { coach.stage = "done"; paintCoach(); } }
  if (coach.stage === "hwait" && h.state === "race" && coach.t > 4) { coach.stage = "horn"; coach.ht = 0; markTip("horn"); paintCoach(); }
  if (coach.stage === "horn") { coach.ht += dt; if (coach.ht > 10) { coach.stage = "done"; paintCoach(); } }
  if (coach.stage === "fwait" && h.fly) { coach.stage = "flip"; paintCoach(); }
  if (coach.stage === "flip" && !h.fly) { coach.jumps++; coach.stage = h.flips || coach.jumps >= 4 ? "done" : "fwait"; if (coach.stage === "done") markTip("flip"); paintCoach(); }
  if (h.state === "done") { coach.stage = "done"; paintCoach(); }
}
// skyTip: none in a crazy race, whose card said what to do (v1.65: "Drive onto a cloud" with its balloon lay over a Rainbow ride). It waits for the next plain race
let chestTip = false, starTip = false, whirlTip = false, ballTip = false, skyTip = null;
const SKY_TIPS = { rainbow: "🌟 Stay on the rainbow to zoom!", clouds: "🎈 Drive onto a ☁️ to bounce up high!", wind: "💨 Wind pushes your car. Steer back!",
  vines: "🪢 Drive into the red bar to swing!", mud: "🐷 Mud is slow. Drive around it!", logs: "🪵 The bridge is thin. Stay in the middle!", herd: "👣 Run with the dinosaurs!" };
function updateHud(dt) {
  const h = race.hud();
  tickCoach(dt, h);
  if (chestTip && h.state === "race" && race.chestTold) { chestTip = false; markTip("treasure"); toast("Drive into the treasure chest!"); }
  if (starTip && h.state === "race") { starTip = false; markTip("stars"); toast("🌠 Drive through a ⭐ to zoom!"); }
  if (whirlTip && h.state === "race") { whirlTip = false; markTip("whirl"); toast("🌀 Steer away from whirlpools!"); }
  if (ballTip && h.state === "race") { ballTip = false; markTip("balls"); toast("⛄ Steer around the snowballs!"); }
  if (skyTip && h.state === "race") { markTip(skyTip); toast(SKY_TIPS[skyTip]); skyTip = null; }
  if (h.stunt) { setText("h-pos", String(h.points)); setText("h-suffix", "🎢"); }
  else if (h.ice != null) { setText("h-pos", h.ice); setText("h-suffix", "/" + ICE.friends); }   // 🍦 v1.77 the friends served so far
  else if (h.chase !== null && h.chase !== undefined) { setText("h-pos", h.chase); setText("h-suffix", "/" + CHASE.bumps); }   // 🚚 the bumps so far
  else if (h.trial) { setText("h-pos", h.time.toFixed(1)); setText("h-suffix", "s"); } else { setText("h-pos", h.pos); setText("h-suffix", suffix(h.pos)); } setText("h-lap", h.lap); setText("h-laps", h.laps); setText("h-coins", h.coins);
  // progress dots move with transform (no page layout every frame), and only when they moved a whole pixel
  if (!trackW) trackW = $("h-track").clientWidth;
  h.progress.forEach((p, i) => { const d = dots[i]; if (!d) return;
    setStyle(d, "dx" + i, "transform", `translate(${Math.round(p.f * trackW)}px,0) translate(-50%,-50%)`); setStyle(d, "dc" + i, "background", p.color);
    if (hudCache["dm" + i] !== p.me) { hudCache["dm" + i] = p.me; d.classList.toggle("me", p.me); }
    if (hudCache["dw" + i] !== p.wk) { hudCache["dw" + i] = p.wk; d.classList.toggle("wk", !!p.wk); }
    if (hudCache["do" + i] !== !!p.out) { hudCache["do" + i] = !!p.out; d.classList.toggle("out", !!p.out); } });
  if (hudCache.last !== !!h.last) { hudCache.last = !!h.last; document.querySelector(".hud-pos").classList.toggle("last", !!h.last); }   // 💥 the last car's place turns red
  setText("h-mph", h.mph); setStyle($("speedo-needle"), "needle", "transform", `rotate(${(Math.min(h.mph, 140) / 140 * 180 - 90).toFixed(0)}deg)`);
  // the tank drains while Turbo burns it (a Super Turbo power-up leaves the tank alone)
  setStyle($("nitro-fill"), "tank", "transform", `scaleY(${((h.tankBurn ?? h.nitro)).toFixed(2)})`);
  const burning = !!h.nitroOn, ready = h.nitro >= 1 && h.state === "race";
  if (hudCache.burn !== burning) { hudCache.burn = burning; $("btn-nitro").classList.toggle("burning", burning); }
  if (hudCache.ready !== ready) { hudCache.ready = ready; $("btn-nitro").classList.toggle("ready", ready); }
  const cd = $("countdown");
  if (h.state === "countdown") {
    if (h.count !== lastCount) { lastCount = h.count; cd.hidden = false; cd.textContent = h.count > 0 ? h.count : "GO!"; cd.classList.remove("pop"); void cd.offsetWidth; cd.classList.add("pop"); }
  } else if (lastCount !== "go") {
    lastCount = "go"; cd.hidden = false; cd.textContent = "GO!"; cd.classList.remove("pop"); void cd.offsetWidth; cd.classList.add("pop"); goT = 0.9;
  } else if (goT > 0) { goT -= dt; if (goT <= 0) cd.hidden = true; }
}

/* ---------- tracks ---------- */
const unlocked = i => !!TRACKS[i] && trackOpen(S, TRACKS[i]);
const MEDAL = ["", "🏆", "🥈", "🥉"];
const allowedDiffs = () => playableDiffs(S);   // the same rule track unlocks use (data.js)
function paintDiffBar() {
  $("diff-bar").innerHTML = DIFFS.filter(d => S.parent.diffs.includes(d.id)).map(d => {
    const locked = d.rank && S.rank < d.rank;
    return `<button data-diff="${d.id}" class="${S.diff === d.id ? "on" : ""} ${locked ? "locked" : ""}">${locked ? "🔒" : d.icon} ${d.name}<small>${locked ? "Rank " + d.rank : "🪙".repeat(d.id === "easy" ? 1 : d.id === "normal" ? 2 : 3)}</small></button>`;
  }).join("");
}
$("diff-bar").addEventListener("click", e => {
  const b = e.target.closest("[data-diff]"); if (!b) return;
  const d = diffOf(b.dataset.diff);
  if (d.rank && S.rank < d.rank) { lockTap(b, d.icon + " " + d.name, d.rank); return; }
  sfx("click"); S.diff = d.id; save(); openTracks();
});
/* a long track name shrinks to fit its card on one line instead of wrapping onto the trophy (v1.15.1) */
const tcName = n => `<div class="tc-name${n.length > 12 ? " long" : ""}" style="--n:${n.length}">${n}</div>`;
/* 🔒 v1.55 a tap on a lock: it shakes, and one that waits for a rank then opens Racer Rank, which says what waits there and has the bars to fill
   (a "Rank 7" said nothing about how to get there). A lock that waits for a win only shakes: its own card names the track. */
function lockTap(el, what, rank) {
  sfx("nope"); el.animate([{ transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "none" }], { duration: 300 });
  if (S.rank < (rank || 0)) lockGo(what, rank);
}
function lockGo(what, rank) { const from = screen; setTimeout(() => { if (screen === from) openRank({ what, rank }); }, 350); }
const trackLock = (el, t) => lockTap(el, `${t.icon} ${t.name}`, rankWait(S, t));
let raceTab = "races";
const cupOpen = cup => S.rank >= Math.max(OPEN_RANK.cups, cup.rank || 0) && cup.tracks.every(id => unlocked(TRACKS.findIndex(t => t.id === id)));
function paintCups() {
  const cups = CUPS.filter(c => (c.world || "earth") === S.world), nextCup = cups.find(c => !cupOpen(c));
  $("cup-list").innerHTML = cups.filter(c => cupOpen(c) || c === nextCup).map(c => {
    const open = cupOpen(c), best = S.cups[c.id + ":" + S.diff], car = CARS.find(x => x.id === c.car), need = Math.max(OPEN_RANK.cups, c.rank || 0);
    return `<button class="cup-card ${open ? "" : "locked"}" data-cup="${c.id}" style="border-color:${c.color}">
      <div class="cc-cup" style="filter:drop-shadow(0 0 10px ${c.color})">🏆</div><div class="cc-name" style="color:${c.color}">${c.name}</div>
      <div class="cc-tracks">${c.tracks.map(id => TRACKS.find(t => t.id === id).icon).join("")}</div>
      <div class="cc-best">${best ? (MEDAL[best] || "🏁") : ""}</div>
      <div class="cc-car">${S.owned.includes(car.id) ? "✔ " + car.name : "🎁 Win a mystery car"}</div>
      ${open ? "" : `<div class="tc-lock">🔒<small>${S.rank < need ? "⭐ Rank " + need : "Open all 3 tracks"}</small></div>`}</button>`;
  }).join("");
}
/* Keep the race screen simple for a 6-year-old: a mode tab only shows once it's open. */
const TAB_NAME = { trial: "⏱️ Trials", cups: "🏆 Cups", boss: "👑 Boss" };
const TAB_RANK = { races: 0, trial: OPEN_RANK.trial, cups: OPEN_RANK.cups, boss: OPEN_RANK.boss, stunt: 0, fish: 0, chick: 0, bear: 0, build: 0 };
// 🎢 v1.28: the Stunts tab is in the worlds with long jumps, Toy Track World and (v1.75) the Moon. 🔧 Build is Toy Track World's, 🐠 v1.79 Fish is Deep Blue's and 🐧 v1.82 Tower is Glacier Rink's
const JOB_WORLD = { fish: "ocean", chick: "glacier", bear: "toy" };   // the jobs with a list of their own on this screen
const JOB_FROM = { bear: "stunt" };   // 🧸 v1.83 no room for a seventh tab in Toy Track World: the teddy run opens from a card on its Stunts list, and that tab stays lit
const tabHere = id => JOB_WORLD[id] ? S.world === JOB_WORLD[id] : id === "stunt" ? STUNT_WORLDS.includes(S.world) : id !== "build" || S.world === "toy";
const stuntTip = () => S.world === "toy" ? "stunts" : "stunts" + S.world;   // the tab is new once in each world
function paintRaceTabs() {
  if (S.rank < (TAB_RANK[raceTab] || 0) || !tabHere(raceTab)) raceTab = "races";
  let shown = 0;
  document.querySelectorAll("[data-rtab]").forEach(b => {
    if (!tabHere(b.dataset.rtab)) { b.hidden = true; b.classList.remove("on", "soon"); return; }
    const need = TAB_RANK[b.dataset.rtab] || 0, ok = S.rank >= need, soon = !ok && S.rank === need - 1;
    b.hidden = !ok && !soon; shown += ok || soon; b.classList.toggle("soon", soon); b.dataset.rank = need; b.classList.toggle("on", b.dataset.rtab === (JOB_FROM[raceTab] || raceTab));
  });
  document.querySelector(".race-tabs").hidden = shown < 2;
  document.querySelector("#s-tracks h2").textContent = JOB_FROM[raceTab] ? `${JOB[raceTab].icon} ${JOB[raceTab].run}` : "Pick a track";   // 🧸 v1.83 no tab names this list
  $("track-list").hidden = raceTab !== "races"; $("cup-list").hidden = raceTab !== "cups"; $("boss-list").hidden = raceTab !== "boss"; $("trial-list").hidden = raceTab !== "trial"; $("stunt-list").hidden = raceTab !== "stunt"; $("fish-list").hidden = !JOB_WORLD[raceTab];
  $("diff-bar").style.visibility = raceTab === "trial" || raceTab === "boss" || raceTab === "stunt" || JOB_WORLD[raceTab] ? "hidden" : "";
  document.querySelector('[data-rtab="boss"]').classList.toggle("fresh", (S.rank >= OPEN_RANK.knock && !tipSeen("knock") || S.rank >= OPEN_RANK.chase && !tipSeen("chase") || ["knock", "chase"].some(m => crazyMode(S, m) && !tipSeen(m + "crazy")) || !tipSeen("bosscrazy") && BOSSES.some(b => b.world === S.world && crazyBoss(S, b) && !crazyWins(S, b))) && raceTab !== "boss");   // 💥 🚚 until the first race of each, and 👑 v1.73 until the first look at a crazy boss, and v1.74 at a crazy race of each mode
  // the new Stunts tab glows until its first tap
  document.querySelector('[data-rtab="stunt"]').classList.toggle("fresh", tabHere("stunt") && (!tipSeen(stuntTip()) || S.world === "toy" && !tipSeen("beartab")));
  for (const id in JOB_WORLD) if (!JOB_FROM[id]) document.querySelector(`[data-rtab="${id}"]`).classList.toggle("fresh", tabHere(id) && !tipSeen(id + "tab"));
  document.querySelector('[data-rtab="build"]').classList.toggle("fresh", tabHere("build") && (!tipSeen("build") || newPieces().length > 0));   // 🔧 until the builder's first visit, and 🔧 v1.33 while the tray has a piece not seen yet
  document.querySelector('[data-rtab="build"]').classList.remove("on");   // it opens its own screen, never a list here
  // the rival of the week races in races and cups only, so its chip hides on the Boss and Trials tabs (v1.15.1)
  $("rw-chip").style.visibility = $("diff-bar").style.visibility; $("ec-chip").style.visibility = raceTab === "boss" ? "hidden" : "";   // v1.72 what the car's counter counts is not won on the Boss tab
  $("diff-bar").parentElement.classList.toggle("tabs-only", raceTab === "boss");
  if (raceTab === "trial") paintTrials();
  if (raceTab === "stunt") paintStunts();
  $("fish-hat").hidden = true; if (JOB_WORLD[raceTab]) { paintJob(raceTab); paintIceHat($("fish-hat"), raceTab); } $("diff-bar").hidden = !$("fish-hat").hidden;   // 🎩 v1.80 the next hat of the sea stands where the levels do on the Races list
  if (raceTab === "cups") paintCups();
  if (raceTab === "boss") paintBosses();
}
/* 🔒 a locked card's line: the track to win first on a badge in its colors (v1.31: Trials and Stunts cards said "Open
   this track first" where a race card said "Win 🧱 first!") */
// race: on the Trials and Stunts lists the card beside it shows its own medal, so the line says that the race is what to win (v1.75 picture review)
const lockLine = (t, none = "Open this track first", race = false) => `<div class="tc-lock">🔒<small${!t.season && t.after && !rankWait(S, t) ? ' class="need"' : ""}>${rankWait(S, t) ? "⭐ Rank " + rankWait(S, t) : t.season ? `${t.season.icon} Opens in ${t.season.when}` : t.after ? `Win <b class="tc-need">${TRACKS.find(x => x.id === t.after).icon}</b> ${heldByEasy(S, TRACKS.find(x => x.id === t.after)) ? 'on <b class="tc-need">🚗</b>' : race ? "race!" : "first!"}` : none}</small></div>`;
/* ---------- ⏱️ Time Trials: alone against the clock and your own ghost ---------- */
function paintTrials() {
  $("trial-list").innerHTML = TRACKS.map((t, i) => {
    if ((t.world || "earth") !== S.world) return "";
    const th = THEMES[t.theme], open = unlocked(i), best = S.trials[t.id], medal = S.trialMedals[t.id] || 0, times = trialTimes(t, trackLen(t));
    return `<button class="track-card trial-card ${open ? "" : "locked"}" data-trial="${i}" style="background:linear-gradient(${th.sky[0]},${th.sky[1]} 55%,${th.grass[0]} 56%)">
      <div class="tc-icon">${t.icon}</div>${tcName(t.name)}
      <div class="tc-best">${TRIAL_MEDALS[medal]}</div>
      <div class="tc-time">${best ? "⏱ " + best.toFixed(1) + "s" : "⏱ no time yet"}</div>
      <div class="tc-prize">${medal < 3 ? `${TRIAL_MEDALS[medal + 1]} ${times[medal].toFixed(1)}s for 🪙${trialPay(t, medal + 1)}` : "🥇 All medals!"}</div>
      ${open ? "" : lockLine(t, undefined, true)}</button>`;
  }).join("");
}
$("trial-list").addEventListener("click", e => {
  const c = e.target.closest("[data-trial]"); if (!c) return;
  const i = +c.dataset.trial;
  if (!unlocked(i)) { trackLock(c, TRACKS[i]); return; }
  sfx("click"); run = { kind: "trial" }; startRace(TRACKS[i]);
});
function showTrialResult(r) {
  const t = currentTrack, len = trackLen(t), goalsBefore = claimable().length;
  const { time, before, oldMedal, medal, record, pay, student } = trialReward(S, t, r, len, raceStartAt || Date.now());
  if (student) setTimeout(() => toast(`📚 School bonus +🪙${student}`), 1200);
  if (record && r.rec) saveGhost(t.id, { t: time, ...r.rec });
  newCars.push(...earnCars(S, dayKey(new Date())));   // 🌟 v1.19
  surpriseTrial(S); save();   // v1.57 a Time Trial counts among the quiet races
  mode = "result"; setRaceUi(false); engineOff(); paintWays(null); paintGap(null);
  paintDareRow(null); paintRivalRow(null); paintFaces(null);   // no rivals in a Time Trial (the card is shared with races)
  const [b, s, g] = trialTimes(t, len);
  $("r-trophy").textContent = TRIAL_MEDALS[medal] || "⏱️";
  $("r-title").textContent = record ? `NEW RECORD! ${time.toFixed(1)}s` : `${time.toFixed(1)} seconds`;
  $("r-sub").textContent = !before ? `Your first time on ${t.name}! Next time, race your ghost.` : record ? `You beat your ghost by ${(before - time).toFixed(1)}s, ${who()}!` : `Your record is ${before.toFixed(1)}s. Catch your ghost!`;
  countUp($("r-prize"), pay + r.coins);   // one coin total (v1.15.1: the prize and the coins grabbed were two lines)
  $("r-goal").hidden = claimable().length <= goalsBefore;
  $("r-unlock").hidden = medal <= oldMedal;
  if (medal > oldMedal) $("r-unlock").textContent = `${TRIAL_MEDALS[medal]} New medal on ${t.name}!`;
  $("r-cup").hidden = false;
  $("r-cup").innerHTML = `<div class="rc-head">⏱️ Time Trial — ${t.icon} ${t.name}</div>
    <div class="standings">${[[b, 1], [s, 2], [g, 3]].map(([x, m]) => `<span class="${medal >= m ? "me" : ""}">${TRIAL_MEDALS[m]} ${x.toFixed(1)}s</span>`).join("")}</div>`;
  $("r-chests").hidden = true; $("r-btns").hidden = false; $("btn-next").hidden = true; $("btn-again").hidden = false;
  lastRun = { kind: "trial" }; run = RACE();
  show("s-result"); refreshCoins();
  sfx(medal > oldMedal || record ? "win" : "lose");
  if (medal > oldMedal) confetti(140); else if (record) confetti(60);
}

/* ---------- 🔧 v1.31 the track builder. The rules are in src/toy/build.js, the pictures in src/build-draw.js. The
   track being built lives here; a track raced is kept in the save (💾 v1.32 My tracks, S.myTracks). A race on it pays
   no coins and counts for nothing: it is for play. ---------- */
let buildPieces = "S", buildEnd = null, boardPx = { w: 0, h: 0 }, giftTrack = null;   // giftTrack: a track that came from a link or a code, until it is raced
/* the Build tab: the first card the first time, the track being built when there is one not kept yet, else My tracks */
function openBuild() {
  if (!tipSeen("build")) { openBuildTip(); return; }
  if (newPieces().length) { openPieceTip(); return; }
  if (S.myTracks.length && (buildPieces.length <= 1 || S.myTracks.includes(buildPieces))) { openMyTracks(); return; }
  show("s-build"); paintBuild();
}
/* 🔧 v1.33 the tray's pieces (the cloud and the rainbow once Cloud Kingdom is open), and those on it the player has not
   been shown yet. The six first pieces came with the builder's own first card. */
const tray = () => trayPieces(worldOpen(S, "cloud"));
const FIRST = "SLRJOB";
const newPieces = () => tray().filter(p => !FIRST.includes(p) && !tipSeen("piece" + p));
const PIECE_WORDS = { H: "Up and down a hill", C: "Bounce up high", W: "Go fast on a rainbow" };
/* the first time the tray has new pieces: each new piece's picture, on the road, with a few words (then the builder) */
function openPieceTip() {
  const fresh = newPieces();
  $("pt-rows").innerHTML = fresh.map(p => `<div class="tr-row"><canvas width="160" height="110"></canvas><div><b data-say>${PIECE_WORDS[p]}</b></div></div>`).join("");
  fresh.forEach((p, i) => { const cv = $("pt-rows").children[i].querySelector("canvas"), cx = cv.getContext("2d"); drawPiece(cx, "S", 30, -95, 100, 3); drawPiece(cx, p, 30, 5, 100, 3); drawPiece(cx, "S", 30, 105, 100, 3); });   // heading up, as on its tray button
  $("pt-rows").style.setProperty("--n", fresh.length); $("pt-title").textContent = fresh.length > 1 ? "New pieces!" : "New piece!";
  for (const p of fresh) markTip("piece" + p);
  sfx("chest"); show("s-piecetip");
}
$("pt-ok").onclick = () => { sfx("click"); show("s-build"); paintBuild(); };
/* 💾 v1.32 My tracks: a + card for a new track, then each kept track as a small picture of its board, raced last first.
   A tap opens it in the builder: a good one closed (Race! at once, or undo to change it), a refused one cut back to the
   piece the rules name (openPieces). Pictures are drawn once when the screen opens. */
function openMyTracks() {
  if (!tipSeen("mytracks")) { openMyTip(); return; }
  showMyTracks();
}
/* a hidden list keeps its old scroll (setting it while hidden does nothing), so the top is set once it shows */
function showMyTracks() { paintMyTracks(); show("s-mytracks"); $("mt-list").scrollTop = 0; }
/* the + card: the empty floor, and a big green + */
function drawNewCard(cx, W, H) {
  drawBoard(cx, W, H, "");
  const r = Math.min(W, H) * 0.26;
  cx.fillStyle = "#22b14c"; cx.strokeStyle = "#fff"; cx.lineWidth = r * 0.14; cx.beginPath(); cx.arc(W / 2, H * 0.42, r, 0, Math.PI * 2); cx.fill(); cx.stroke();
  cx.fillStyle = "#fff"; const a = r * 0.62, b = r * 0.18; cx.fillRect(W / 2 - a, H * 0.42 - b, a * 2, b * 2); cx.fillRect(W / 2 - b, H * 0.42 - a, b * 2, a * 2);
}
function paintMyTracks() {
  const list = $("mt-list");
  list.innerHTML = `<button class="mt-card mt-new" data-mt="new" aria-label="New track"><canvas width="320" height="240"></canvas></button>`
    + S.myTracks.map((p, i) => `<button class="mt-card" data-mt="${i}" aria-label="Track ${i + 1}"><canvas width="320" height="240"></canvas></button>`).join("");
  for (const b of list.children) { const cv = b.querySelector("canvas"), cx = cv.getContext("2d"); if (b.dataset.mt === "new") drawNewCard(cx, cv.width, cv.height); else drawBoard(cx, cv.width, cv.height, S.myTracks[+b.dataset.mt], { crop: true }); }
}
$("mt-list").addEventListener("click", e => {
  const b = e.target.closest("[data-mt]"); if (!b) return;
  sfx("click"); buildPieces = b.dataset.mt === "new" ? "S" : openPieces(S.myTracks[+b.dataset.mt] || "S").pieces;
  if (nav.at(-1) === "s-build") nav.pop();   // ◀ from the builder comes back here, not to the builder before
  show("s-build"); paintBuild();
});
/* the My tracks picture (on its first card and on the builder's button): three tracks in a fanned stack */
function drawShelfPic(cx, W, H) {
  cx.clearRect(0, 0, W, H);
  const w = W * 0.62, h = w * 0.75;
  ["SSLRLJLSOSLSSL", "SJBLSLSOSLSL", "SSSLSLSSSLSL"].forEach((p, k) => {
    const x = W * 0.04 + k * (W - w - W * 0.08) / 2, y = H * 0.06 + (2 - k) * (H - h - H * 0.12) / 2;
    cx.fillStyle = "#fff"; cx.fillRect(x - 2, y - 2, w + 4, h + 4); cx.fillStyle = "#e9c48f"; cx.fillRect(x, y, w, h);
    cx.save(); cx.translate(x, y); drawBoard(cx, w, h, p, { crop: true }); cx.restore();
  });
}
/* the first time My tracks opens: three pictures (a stack of tracks, a finger on one, the + card) */
function openMyTip() {
  const rows = [["Your tracks wait here", "shelf"], ["Tap one, then Race!", "tap"], ["Tap + for a new one", "new"]];
  $("mt-rows").innerHTML = rows.map(([w]) => `<div class="tr-row"><canvas width="160" height="110"></canvas><div><b data-say>${w}</b></div></div>`).join("");
  rows.forEach(([, kind], i) => {
    const cv = $("mt-rows").children[i].querySelector("canvas"), cx = cv.getContext("2d");
    if (kind === "shelf") { cx.save(); cx.translate(15, 0); drawShelfPic(cx, 130, 110); cx.restore(); }
    if (kind === "tap") { cx.save(); cx.translate(10, 4); drawBoard(cx, 120, 90, S.myTracks[0] || "SSSLSLSSSLSL", { crop: true }); cx.restore(); cx.font = "44px sans-serif"; cx.textAlign = "center"; cx.textBaseline = "alphabetic"; drawEmojiText(cx, "👆", 122, 108); }
    if (kind === "new") { cx.save(); cx.translate(20, 5); drawNewCard(cx, 120, 100); cx.restore(); }
  });
  markTip("mytracks"); sfx("chest"); show("s-mytip");
}
$("mt-ok").onclick = () => { sfx("click"); showMyTracks(); };
/* the first visit: three pictures (a piece to tap, a closed loop of track, a car at the start line) */
function openBuildTip() {
  const rows = [["Tap a piece", "tap"], ["Back to the start", "loop"], ["Race it!", "race"]];
  $("bt-rows").innerHTML = rows.map(([w]) => `<div class="tr-row"><canvas width="160" height="110"></canvas><div><b data-say>${w}</b></div></div>`).join("");
  rows.forEach(([, kind], i) => {
    const cv = $("bt-rows").children[i].querySelector("canvas"), cx = cv.getContext("2d");
    if (kind === "tap") { for (const [k, p] of ["S", "L", "J"].entries()) drawPiece(cx, p, 6 + k * 50, 22, 46, 3); cx.font = "44px sans-serif"; cx.textAlign = "center"; cx.textBaseline = "alphabetic"; drawEmojiText(cx, "👆", 122, 104); }
    if (kind === "loop") drawBoard(cx, 160, 110, "SSSLSLSSSLSL", { crop: true });
    if (kind === "race") { drawPiece(cx, "S", 30, -45, 100, 3, true); drawPiece(cx, "S", 30, 55, 100, 3); drawCar(cx, 80, 104, 70, lookOf(CARS.find(c => c.id === S.car) || CARS[0]), { t: 0 }); }
  });
  markTip("build"); for (const p of newPieces()) markTip("piece" + p);   // a first visit shows the whole tray at once
  sfx("chest"); show("s-buildtip");
}
$("bt-ok").onclick = () => { sfx("click"); show("s-build"); paintBuild(); };
/* the board (sized by its box, never read in a frame), the glowing square for the next piece, and the tray */
function paintBuild() {
  // the buttons follow the pieces at once; the board waits for its size (a screen that was hidden has none until the
  // resize observer measures it, and paints again then)
  const cv = $("bd-canvas"), sized = cv.width > 1 && boardPx.w > 0;
  const t = tray(), end = buildEnd = sized ? drawBoard(cv.getContext("2d"), cv.width, cv.height, buildPieces, { tray: t }) : openEnd(buildPieces, t), k = boardPx.w / cv.width, m = $("bd-next");
  m.hidden = !end.box;
  if (end.box) { const b = end.box; Object.assign(m.style, { left: b.x * k + "px", top: b.y * k + "px", width: b.q * k + "px", height: b.q * k + "px" }); m.style.setProperty("--bd-dir", end.box.dir * 90 + "deg"); }
  $("bd-tray").hidden = end.closed; $("bd-go").hidden = !end.closed;
  for (const b of $("bd-tray").children) { b.hidden = !t.includes(b.dataset.piece); b.disabled = !end.can[b.dataset.piece]; }
  // two rows of pieces: three across for six, more across when the tray has more (v1.33)
  const cols = Math.max(3, Math.ceil(t.length / 2)); $("bd-tray").style.setProperty("--cols", cols); $("bd-tray").closest(".bd-side").classList.toggle("wide", cols > 3);
  $("bd-undo").disabled = $("bd-clear").disabled = buildPieces.length <= 1;
  $("bd-shelf").hidden = !S.myTracks.length;
  $("bd-send").hidden = !end.closed;   // 🔧 v1.34 share a closed track
  $("bd-title").textContent = giftTrack && buildPieces === giftTrack ? "🎁 A new track!" : "Build a track";   // 🔧 v1.34 one that just came in
}
new ResizeObserver(([e]) => {
  const cv = $("bd-canvas"), r = e.contentRect, dpr = Math.min(2, devicePixelRatio || 1);
  boardPx = { w: r.width, h: r.height }; cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
  if (screen === "s-build") paintBuild();
}).observe($("bd-board"));
for (const b of $("bd-tray").children) { const cv = b.querySelector("canvas"); drawTrayPiece(cv.getContext("2d"), cv.width, cv.height, b.dataset.piece); }
{ // the undo picture: the last piece, pulled away by a big arrow (a curling arrow read as "again")
  const cv = $("bd-undo").querySelector("canvas"), cx = cv.getContext("2d"), W = cv.width;
  cx.globalAlpha = 0.75; drawPiece(cx, "S", W * 0.42, W * 0.1, W * 0.58, 1); cx.globalAlpha = 1;
  cx.fillStyle = "#fff"; cx.strokeStyle = "#7a1a00"; cx.lineWidth = W * 0.035; cx.lineJoin = "round"; cx.beginPath();
  cx.moveTo(W * 0.04, W * 0.5); cx.lineTo(W * 0.36, W * 0.22); cx.lineTo(W * 0.36, W * 0.38); cx.lineTo(W * 0.7, W * 0.38); cx.lineTo(W * 0.7, W * 0.62); cx.lineTo(W * 0.36, W * 0.62); cx.lineTo(W * 0.36, W * 0.78); cx.closePath(); cx.fill(); cx.stroke();
}
$("bd-tray").addEventListener("click", e => {
  const b = e.target.closest("[data-piece]"); if (!b || b.disabled || !buildEnd?.can[b.dataset.piece]) return;
  buildPieces += b.dataset.piece; paintBuild();
  if (buildEnd.closed) { sfx("win"); confetti(60); } else sfx("click");
});
{ // 💾 the My tracks button: the same stack of tracks as on the My tracks card
  const cv = $("bd-shelf").querySelector("canvas"); drawShelfPic(cv.getContext("2d"), cv.width, cv.height);
}
$("bd-shelf").onclick = () => { sfx("click"); if (nav.at(-1) === "s-mytracks") back(); else openMyTracks(); };
$("bd-undo").onclick = () => { if (buildPieces.length <= 1) return; sfx("click"); buildPieces = buildPieces.slice(0, -1); paintBuild(); };
$("bd-clear").onclick = () => { if (buildPieces.length <= 1) return; sfx("click"); buildPieces = "S"; paintBuild(); };
$("bd-go").onclick = () => {
  if (!checkTrack(buildPieces).ok) { sfx("nope"); return; }
  S.myTracks = keepTrack(S.myTracks, buildPieces); save();   // 💾 a raced track is kept (My tracks)
  giftTrack = null;
  sfx("click"); run = { kind: "built" }; startRace(builtTrack(buildPieces));
};
function showBuiltResult(r) {
  mode = "menu"; setRaceUi(false); engineOff(); setRain(false);
  $("be-medal").textContent = ["🥇", "🥈", "🥉"][r.place - 1] || "🏁";
  $("be-title").textContent = r.place === 1 ? "You won!" : `You came ${r.place}${suffix(r.place)}!`;
  const cv = $("be-board"); if (currentTrack?.pieces) drawBoard(cv.getContext("2d"), cv.width, cv.height, currentTrack.pieces, { crop: true });   // the track raced
  lastRun = { kind: "built" };
  show("s-bdend"); sfx(r.place <= 3 ? "win" : "lose"); if (r.place === 1) confetti(80);
}
$("be-again").onclick = () => { sfx("click"); run = { kind: "built" }; startRace(currentTrack); };

/* ---------- 🔧 v1.34 Share a track: a picture code (a QR code of the track's link) and the code a grown-up types.
   The rules are in src/toy/share.js. No server: the whole track is in the code. ---------- */
{ // the share button's picture: a small picture code, the same mark as the title screen's "Scan to share!"
  const cv = $("bd-send").querySelector("canvas"); drawQR(cv.getContext("2d"), 0, 0, cv.width, { size: 21, get: (r, c) => qrIcon(r, c) });
}
/* a 21-square picture code's corner squares and a few dots between them, for the button (it holds no link) */
function qrIcon(r, c) {
  const corner = (a, b) => { const y = r - a, x = c - b; if (y < 0 || x < 0 || y > 6 || x > 6) return null; return y === 0 || y === 6 || x === 0 || x === 6 || (y >= 2 && y <= 4 && x >= 2 && x <= 4); };
  for (const [a, b] of [[0, 0], [0, 14], [14, 0]]) { const k = corner(a, b); if (k !== null) return k; }
  if (r === 7 || c === 7 || r === 13 || c === 13) return false;
  return ((r * 7 + c * 3) % 5) < 2;
}
function openShare() {
  if (!checkTrack(buildPieces).ok) { sfx("nope"); return; }
  const b = $("sh-board"); drawBoard(b.getContext("2d"), b.width, b.height, buildPieces, { crop: true });
  const q = $("sh-qr"); drawQR(q.getContext("2d"), 0, 0, q.width, qrModules(shareLink(buildPieces)));
  // the code in groups of four, each group kept whole, so a long code breaks between groups on a narrow screen
  $("sh-code").innerHTML = trackCode(buildPieces).split("-").map(g => `<span>${g}</span>`).join("");
  sfx("click"); show("s-share");
}
$("bd-send").onclick = openShare;
$("sh-ok").onclick = () => { sfx("click"); show("s-build"); paintBuild(); };
/* the code box on My tracks: the board draws the pieces as they are typed, and ➕ Add lights up once the code reads */
const CODE_WHY = { empty: "Type the letters from a friend's track", letter: "Only the letters S L R J O B H C W", check: "One letter is wrong", track: "These pieces make no track" };
function openCode() { $("cd-in").value = ""; paintCode(); show("s-code"); setTimeout(() => $("cd-in").focus(), 250); }
/* the pieces typed so far that lie on the floor (a check letter on the end is not a piece yet, so it is cut while it
   runs off the floor or onto the track) */
function typedPieces(text) {
  let p = String(text).toUpperCase().replace(/0/g, "O").replace(/[^SLRJOBHCW]/g, "").slice(0, 48);
  while (p && walkPieces(p).stop) p = p.slice(0, -1);
  return p;
}
function paintCode() {
  const r = readCode($("cd-in").value), cv = $("cd-board");
  drawBoard(cv.getContext("2d"), cv.width, cv.height, r.ok ? r.pieces : typedPieces($("cd-in").value));
  $("cd-add").disabled = !r.ok;
  $("cd-why").textContent = r.ok ? "" : CODE_WHY[r.why];
}
$("cd-in").addEventListener("input", paintCode);
$("cd-in").addEventListener("keydown", e => { if (e.key === "Enter") $("cd-add").click(); });
$("mt-code").onclick = () => { sfx("click"); openCode(); };
$("cd-add").onclick = () => {
  const r = readCode($("cd-in").value); if (!r.ok) { sfx("nope"); return; }
  $("cd-in").blur(); S.myTracks = keepTrack(S.myTracks, r.pieces); save();   // on the shelf at once, first
  buildPieces = giftTrack = r.pieces; sfx("buy"); show("s-build"); paintBuild();   // ◀ from the builder goes back to My tracks
};
/* A link with a track (#t=...) opens the game: the track goes first on My tracks at once, and the address loses the
   code (a reload does not add it again). After ▶ PLAY, once Toy Track World is open, the builder opens on it with 🏁
   Race! (its first card first, if the builder is new). Before that it waits on the shelf. */
let arrived = null;
function arriveFrom(hash) {
  arrived = readLink(hash); if (!arrived) return;
  S.myTracks = keepTrack(S.myTracks, arrived); save();
  const rest = dropLink(hash);
  try { history.replaceState(null, "", location.pathname + location.search + (rest ? "#" + rest : "")); } catch (e) { /* the address stays */ }
}
function openArrived() {
  const p = arrived; arrived = null;
  if (!p || !worldOpen(S, "toy")) return false;
  S.world = "toy"; buildPieces = giftTrack = openPieces(p).pieces;
  if (!tipSeen("build")) openBuildTip(); else if (newPieces().length) openPieceTip(); else { show("s-build"); paintBuild(); }
  setTimeout(() => { sfx("chest"); confetti(80); }, 300);   // it came from someone else (the builder's title says so)
  return true;
}
arriveFrom(location.hash);
$("be-home").onclick = () => { sfx("click"); run = RACE(); menuDemo(); show("s-hub"); };   // 🏠 M8: like the other result card's
$("be-build").onclick = () => { sfx("click"); run = RACE(); menuDemo(); show("s-build"); paintBuild(); };

/* ---------- 🎢 Stunt Show: a Toy track (v1.28) or a Moon road (v1.75) alone, scored on loops, rings, air time and flips (src/stunt.js) ---------- */
function paintStunts() {
  // this world's open tracks and the next one to open, as on the Races tab
  const nextLocked = TRACKS.findIndex((t, i) => t.world === S.world && !unlocked(i));
  $("stunt-list").innerHTML = (S.world === "toy" ? `<button class="track-card trial-card stunt-card bear-card ${tipSeen("beartab") ? "" : "fresh"}" data-bears><canvas width="300" height="150"></canvas>${tcName("Teddy run")}<div class="tc-prize"><span>Off to bed!</span></div></button>` : "") + TRACKS.map((t, i) => {
    const goals = stuntGoals(t.id); if (t.world !== S.world || !goals || (!unlocked(i) && i !== nextLocked)) return "";
    const th = THEMES[t.theme], open = unlocked(i), best = S.stunts[t.id], medal = S.stuntMedals[t.id] || 0;
    // one line for the best run (its medal and points) and one for the next medal (v1.28 sweep: a medal row of its own
    // pushed onto the track's name on a short screen)
    return `<button class="track-card trial-card stunt-card ${open ? "" : "locked"}" data-stunt="${i}" style="background:linear-gradient(${th.sky[0]},${th.sky[1]} 55%,${th.grass[0]} 56%)">
      <div class="tc-icon">${t.icon}</div>${tcName(t.name)}
      ${best ? `<div class="tc-time">${STUNT_MEDALS[medal] || "🎢"} ${best}</div>` : ""}
      ${medal < 3 ? `<div class="tc-prize"><span>${STUNT_MEDALS[medal + 1]} ${goals[medal]}</span> <span>+🪙${trialPay(t, medal + 1)}</span></div>` : ""}
      ${open ? "" : lockLine(t, undefined, true)}</button>`;
  }).join("");
  const cv = $("stunt-list").querySelector("[data-bears] canvas"); if (cv) { const c = cv.getContext("2d"); c.fillStyle = "#ff7a1a"; c.fillRect(0, 118, 300, 32); c.fillStyle = "#ffffff"; c.fillRect(0, 108, 300, 12); [[58, 78, 2], [242, 78, 1], [150, 98, 0]].forEach(([x, h, k]) => drawTeddy(c, x, 114, h, k, { up: !k })); }   // 🧸 three of them on a wall
}
$("stunt-list").addEventListener("click", e => {
  if (e.target.closest("[data-bears]")) { sfx("click"); markTip("beartab"); raceTab = "bear"; paintRaceTabs(); $("fish-list").scrollLeft = $("fish-list").scrollTop = 0; return; }   // 🧸 v1.83
  const c = e.target.closest("[data-stunt]"); if (!c) return;
  const i = +c.dataset.stunt;
  if (!unlocked(i)) { trackLock(c, TRACKS[i]); return; }
  sfx("click"); run = { kind: "stunt" }; startRace(TRACKS[i]);
});
function showStuntResult(r) {
  const t = currentTrack, goalsBefore = claimable().length;
  const { points, before, oldMedal, medal, record, pay, student, goals } = stuntReward(S, t, r, raceStartAt || Date.now());
  if (student) setTimeout(() => toast(`📚 School bonus +🪙${student}`), 1200);
  newCars.push(...earnCars(S, dayKey(new Date())));   // a stunt run's loops count for the Boost Buggy
  save();
  mode = "result"; setRaceUi(false); engineOff(); paintWays(null); paintGap(null);
  paintDareRow(null); paintRivalRow(null); paintFaces(null);   // no rivals in a Stunt Show (the card is shared with races)
  $("r-trophy").textContent = STUNT_MEDALS[medal] || "🎢";
  $("r-title").textContent = record && before ? `NEW RECORD! ${points} points` : `${points} points!`;
  // a jump that lands in the middle of a flip loses its flips: after two of those the card says so, or a player who taps all the time never learns why
  $("r-sub").textContent = r.wobbles >= 2 && medal < 3 ? "Land on your wheels!" : !before ? "Tap 🚀 in the air to flip!" : record ? `That's ${points - before} more than before, ${who()}!` : `Your best is ${before} points.`;
  countUp($("r-prize"), pay + r.coins);
  $("r-goal").hidden = claimable().length <= goalsBefore;
  $("r-unlock").hidden = medal <= oldMedal;
  if (medal > oldMedal) $("r-unlock").textContent = `${STUNT_MEDALS[medal]} New medal!`;   // the heading below names the track
  if (!$("r-unlock").hidden) $("r-goal").hidden = true;   // one "what changed" line
  $("r-cup").hidden = false;
  $("r-cup").innerHTML = `<div class="rc-head">🎢 Stunt Show — ${t.icon} ${t.name}</div>
    <div class="standings">${goals.map((x, k) => `<span class="${medal > k ? "me" : ""}">${STUNT_MEDALS[k + 1]} ${x}</span>`).join("")}</div>`;
  $("r-chests").hidden = true; $("r-btns").hidden = false; $("btn-next").hidden = true; $("btn-again").hidden = false;
  lastRun = { kind: "stunt" }; run = RACE();
  show("s-result"); refreshCoins();
  sfx(medal > oldMedal || record ? "win" : "lose");
  if (medal > oldMedal) confetti(140); else if (record) confetti(60);
  // 📖 a race that found stickers keeps their pop up a moment before a new car's card covers the result (at 0.9 s the
  // card hid the pop before it was seen)
  if (newCars.length) setTimeout(() => { if (screen === "s-result" && newCars.length) openNewCar("s-result"); }, $("sticker-pop").hidden ? 900 : 2600);
}

/* ---------- 🍦 v1.77 the Ice Cream shop: an ice cream run on any open Earth road (src/icecream.js) ---------- */
/* 🎩 v1.78 the next hat of the shop and the friends still to serve, in the shop and on the result card */
const iceHatHtml = (q, job) => `<div><b>${iceHatSay(q.left, job)}</b><i><s style="width:${Math.round(q.share * 100)}%"></s></i></div><canvas width="96" height="96"></canvas>`;
function paintIceHat(el, job = "ice") { const q = iceHatNext(S, job); el.hidden = !q; el.innerHTML = q ? iceHatHtml(q, job) : ""; if (!q) return;
  // on the roof of the player's own car, whose lower part is under the picture's edge (v1.80 wider than the picture: at 98 the car was the prize): alone, an ice cream did not read as a hat. {road: 1}: nothing is made smaller to fit
  const cv = el.lastElementChild, cx = cv.getContext("2d"), me = { ...rideOf(CARS.find(c => c.id === S.car)), pet: "", dirt: 0, hat: q.hat.id }, w = 146; cx.clearRect(0, 0, 96, 96); cx.save(); cx.beginPath(); cx.roundRect(0, 0, 96, 96, 14); cx.clip(); cx.fillStyle = "#9fdcff"; cx.fillRect(0, 0, 96, 96); drawCar(cx, 48, 2 + hatTop(me) * w, w, me, { t: 0, road: 1 }); cx.restore(); }
function openShop() {
  $("ice-list").innerHTML = TRACKS.map((t, i) => {
    if (!iceRoad(t) || !unlocked(i)) return "";
    const th = THEMES[t.theme], best = S.ice.best[t.id], medal = iceMedal(best || 0);
    return `<button class="track-card trial-card stunt-card" data-ice="${i}" style="background:linear-gradient(${th.sky[0]},${th.sky[1]} 55%,${th.grass[0]} 56%)">
      <div class="tc-icon">${t.icon}</div>${tcName(t.name)}
      ${best != null ? `<div class="tc-time">${ICE_MEDALS[medal] || "🍦"} ${best} of ${ICE.friends}</div>` : ""}
      ${medal < 3 ? `<div class="tc-prize"><span>${ICE_MEDALS[medal + 1]} ${ICE_GOALS[medal]} friends</span> <span>+🪙${trialPay(t, medal + 1)}</span></div>` : ""}</button>`;
  }).join("");
  paintIceHat($("ice-hat"));
  if (screen !== "s-ice") $("ice-list").scrollLeft = $("ice-list").scrollTop = 0;
  show("s-ice");
}
let iceNext = null;   // the road picked before the first card
/* what each job says: its picture, what is counted, the first card's three lines and the result card's words */
const JOB = {
  ice: { icon: "🍦", many: "friends", title: "Ice cream run!", run: "Ice cream run", rows: ["Friends want ice cream!", "Drive close to them", "Steer around the cones!"], tip: drawIceTip, all: "All 10 friends!", some: n => `${n} of ${ICE.friends} friends`, hooray: "Yum!", lost: "Steer around the cones!", closer: "Drive closer to your friends!" },
  fish: { icon: "🐟", many: "fish", title: "Take the fish home!", run: "Baby fish run", rows: ["Baby fish are lost!", "Drive close to them", "Steer around spiky balls!"], tip: drawFishTip, all: "All 10 fish are home!", some: n => `${n} of ${ICE.friends} fish are home`, hooray: "Hooray!", lost: "Steer around spiky balls!", closer: "Drive closer to the fish!" },
  chick: { icon: "🐧", many: "penguins", title: "Take the penguins home!", run: "Penguin tower", rows: ["Baby penguins are lost!", "Drive close to them", "Tap to steer, do not hold!"], tip: drawChickTip, all: "All 10 penguins are home!", some: n => `${n} of ${ICE.friends} penguins are home`, hooray: "Hooray!", lost: "Some fell! Tap to steer, do not hold!", closer: "Drive closer to the penguins!" },
  bear: { icon: "🧸", many: "teddies", title: "Take the teddies to bed!", run: "Teddy run", rows: ["Teddies want to go to bed!", "Drive close to them", "Do not touch the wall!"], tip: drawBearTip, all: "All 10 teddies are in bed!", some: n => `${n} of ${ICE.friends} teddies are in bed`, hooray: "Good night!", lost: "Do not touch the wall!", closer: "Drive closer to the teddies!" },
};
const jobKey = t => jobOf(t).key;
/* 🐠 v1.79 the Fish tab of Deep Blue and 🐧 v1.82 the Tower tab of Glacier Rink: the job on that world's open roads, and the next one to open */
function paintJob(job) {
  const J = JOB[job], here = t => t.world === JOB_WORLD[job] && !t.built, nextLocked = TRACKS.findIndex((t, i) => here(t) && !unlocked(i));
  $("fish-list").innerHTML = TRACKS.map((t, i) => {
    const open = unlocked(i); if (!here(t) || (!open && i !== nextLocked)) return "";
    const th = THEMES[t.theme], best = S[job].best[t.id], medal = iceMedal(best || 0);
    return `<button class="track-card trial-card stunt-card ${open ? "" : "locked"}" data-fish="${i}" style="background:linear-gradient(${th.sky[0]},${th.sky[1]} 55%,${th.grass[0]} 56%)">
      <div class="tc-icon">${t.icon}</div>${tcName(t.name)}
      ${best != null ? `<div class="tc-time">${ICE_MEDALS[medal] || J.icon} ${best} of ${ICE.friends}</div>` : ""}
      ${medal < 3 ? `<div class="tc-prize"><span>${ICE_MEDALS[medal + 1]} ${ICE_GOALS[medal]} ${J.many}</span> <span>+🪙${trialPay(t, medal + 1)}</span></div>` : ""}
      ${open ? "" : lockLine(t, undefined, true)}</button>`;
  }).join("");
}
$("fish-list").addEventListener("click", e => {
  const c = e.target.closest("[data-fish]"); if (!c) return;
  const t = TRACKS[+c.dataset.fish]; if (!unlocked(+c.dataset.fish)) { trackLock(c, t); return; }
  sfx("click"); if (tipSeen(jobKey(t))) goIce(t); else { iceNext = t; openIceTip(); }
});
function goIce(t) { run = { kind: "ice" }; startRace(t); }
$("ice-list").addEventListener("click", e => {
  const c = e.target.closest("[data-ice]"); if (!c) return;
  const t = TRACKS[+c.dataset.ice]; sfx("click"); if (tipSeen("ice")) goIce(t); else { iceNext = t; openIceTip(); }
});
/* the first time: three pictures (a friend waits, drive close, steer around the cones), then the run */
function openIceTip() {
  const J = JOB[jobKey(iceNext || TRACKS[0])], rows = ["want", "near", "cone"].map((kind, i) => [J.rows[i], kind]), me = lookOf(CARS.find(c => c.id === S.car) || CARS[0]);
  $("it-title").textContent = J.title;
  $("it-rows").innerHTML = rows.map(([w]) => `<div class="tr-row"><canvas width="160" height="110"></canvas><div><b data-say>${w}</b></div></div>`).join("");
  rows.forEach(([, kind], i) => { const cv = $("it-rows").children[i].querySelector("canvas"); J.tip(cv.getContext("2d"), cv.width, cv.height, kind, me, drawCar, roofOf); });
  sfx("chest"); show("s-icetip");
}
$("it-ok").onclick = () => { sfx("click"); markTip(jobKey(iceNext || TRACKS[0])); goIce(iceNext || TRACKS[0]); };
function showIceResult(r) {
  const t = currentTrack, goalsBefore = claimable().length, job = jobKey(t), J = JOB[job];   // 🐠 v1.79 the other jobs have the same card, with their own words
  const { hat, served, before, medal, fresh, record, pay, student } = iceReward(S, t, r, raceStartAt || Date.now());
  if (student) setTimeout(() => toast(`📚 School bonus +🪙${student}`), 1200);
  newCars.push(...earnCars(S, dayKey(new Date()))); save();
  mode = "result"; setRaceUi(false); engineOff(); paintWays(null); paintGap(null); paintDareRow(null); paintRivalRow(null); paintFaces(null);
  $("r-trophy").textContent = ICE_MEDALS[iceMedal(served)] || J.icon;
  $("r-title").textContent = served === ICE.friends ? J.all : J.some(served);
  // what cost the most says so: scoops lost at the cones, or friends driven by
  $("r-sub").textContent = served === ICE.friends ? `${J.hooray} Thank you, ${who()}!` : r.dropped >= 2 ? J.lost : served < ICE_GOALS[1] ? J.closer : record && before ? `That's ${served - before} more than before, ${who()}!` : served >= ICE_GOALS[1] ? "Almost all 10!" : `Good job, ${who()}!`;
  countUp($("r-prize"), pay + r.coins);
  $("r-unlock").hidden = !fresh; if (fresh) $("r-unlock").textContent = `${ICE_MEDALS[medal]} New medal!`;
  $("r-goal").hidden = fresh || claimable().length <= goalsBefore;
  $("r-cup").hidden = false;
  $("r-cup").innerHTML = `<div class="rc-head">${J.icon} ${J.run} — ${t.icon} ${t.name}</div><div class="standings ice-goals">${ICE_GOALS.map((x, k) => `<span class="${medal > k ? "me" : ""}">${ICE_MEDALS[k + 1]} ${x}</span>`).join("")}</div><div class="ice-hat"></div>`; paintIceHat($("r-cup").lastElementChild, job); if (hat) $("r-cup").lastElementChild.hidden = true;   // its own card comes
  $("r-chests").hidden = true; $("r-btns").hidden = !!hat; $("btn-again").hidden = false; $("btn-next").hidden = false; $("btn-next").textContent = "Next ▶";
  if (hat) setTimeout(() => { $("r-btns").hidden = false; if (screen === "s-result") openSurprise({ kind: "hat", ...hat }); }, $("sticker-pop").hidden ? 1000 : 2600);   // before the buttons, as after a gift, so no quick tap skips it
  lastRun = { kind: "ice" }; nextRun = () => { menuDemo(); if (JOB_WORLD[job]) { S.world = JOB_WORLD[job]; raceTab = job; openTracks(); } else openShop(); }; run = RACE();   // Next goes to the shop's roads
  show("s-result"); refreshCoins(); sfx(fresh || record ? "win" : "lose"); if (fresh) confetti(140); else if (record) confetti(60);
  if (newCars.length && !hat) setTimeout(() => { if (screen === "s-result" && newCars.length) openNewCar("s-result"); }, $("sticker-pop").hidden ? 900 : 2600);   // with a hat too, the car's card waits for Main Street
}

/* ---------- 👑 bosses ---------- */
const bossOpen = b => S.rank >= b.rank && trackOpen(S, TRACKS.find(t => t.id === b.track));
/* v1.72 every card here is one big scene, a name and one row: the lock's way, or the one thing the next win gives (or counts toward) */
const sceneCard = ({ cls, data, name, open, lock, pill = "", crowns = "", prize }) => `<button class="cup-card boss ${cls} ${open ? "" : "locked"}" ${data}>
      <div class="cc-scene"><canvas width="${SCENE.w}" height="${SCENE.h}"></canvas>${open ? pill : ""}</div><div class="cc-name">${name}</div>
      ${open ? crowns + `<div class="cc-prize">${prize}</div>` : lock}</button>`;
const rankLock = rank => `<div class="tc-lock">🔒<small class="need">⭐ Rank ${rank}</small></div>`;
function paintBosses() {
  const bosses = BOSSES.filter(b => b.world === S.world), nextBoss = bosses.find(b => !bossOpen(b)), list = bosses.filter(b => bossOpen(b) || b === nextBoss);
  $("boss-list").innerHTML = list.map(b => {
    const wins = S.bosses[b.id] || 0, car = CARS.find(c => c.id === b.car), t = TRACKS.find(x => x.id === b.track), paint = bossPaintNext(S, b);
    // 👑 a crown for each round won and a dark one for each still to win
    const crowns = crazyBoss(S, b) ? bossMarks(b) : wins ? `<div class="cc-crowns">${Array.from({ length: BOSS_ROUNDS.max + 1 }, (_, i) => `<i class="${i < wins ? "" : "to"}">👑</i>`).join("")}</div>` : "";
    const prize = !S.owned.includes(car.id) ? "Win this car!" : paint ? `${paintDot(paint)} Win this paint!` : `🪙 +${bossPrize(S, b)}`;   // the plus: a bare number read as what the race costs
    const pill = crazyBoss(S, b) ? `<div class="cc-all ${bossTwist(S, b) === "eggs" ? "left" : ""}">${"👑".repeat(BOSS_ROUNDS.max + 1)}</div>` : "";   // v1.73 his four crowns stay, in the corner of the picture his face is not in
    return sceneCard({ cls: "", data: `data-boss="${b.id}"`, name: b.name, open: bossOpen(b), lock: S.rank < b.rank ? rankLock(b.rank) : lockLine(t), pill, crowns, prize });
  }).join("") + knockCard() + chaseCard() || `<div class="boss-says">No boss here yet!</div>`;
  $("boss-list").scrollTop = $("boss-list").scrollLeft = 0;   // the boss first, each time the tab opens
  const me = { ...rideOf(CARS.find(c => c.id === S.car) || CARS[0]), dirt: 0 };
  for (const el of $("boss-list").querySelectorAll(".cup-card")) {
    const cx = el.querySelector("canvas").getContext("2d"), b = BOSSES.find(x => x.id === el.dataset.boss);
    if (b && crazyBoss(S, b)) { fitCard(cx); drawBossTwist(cx, SCENE.w, cx.canvas.height, bossTwist(S, b), { track: TRACKS.find(t => t.id === b.track), icon: b.icon, def: CARS.find(c => c.id === b.car), me }); }
    else if (b) drawBossScene(cx, "boss", { track: TRACKS.find(t => t.id === b.track), icon: b.icon, boss: (c, x, y, w) => drawBossCar(c, x, y, w, b) });
    else if (modeTwist(S, "knock" in el.dataset ? "knock" : "chase", S.world)) { const m = "knock" in el.dataset ? "knock" : "chase"; fitCard(cx); modeScene(cx, SCENE.w, cx.canvas.height, m, (m === "knock" ? knockTrack : chaseTrack)(S, S.world), true); }
    else if ("knock" in el.dataset) drawBossScene(cx, "knock", { track: knockTrack(S, S.world), me, rivals: RIVALS });
    else drawBossScene(cx, "chase", { track: chaseTrack(S, S.world), me, truck: chased() });
  }
}
/* a picture as wide as its place on the card, or a short phone's card cut the boss's face off */
const fitCard = cx => { const q = cx.canvas.getBoundingClientRect(); cx.canvas.height = Math.round(Math.min(SCENE.h, Math.max(300, SCENE.w * q.height / (q.width || 1)))); };
/* the boss's car, in the paint the next win gives when there is one */
function drawBossCar(cx, x, y, w, b) {
  const car = CARS.find(c => c.id === b.car), paint = bossPaintNext(S, b);
  if (paint && carKnown(car)) drawCar(cx, x, y, w, { ...car, body: paint.color, shiny: true, rainbow: false }, { t: 0 }); else drawCarOrMystery(cx, x, y, w, car, { t: 0 });
}
/* ---------- 💥 Last Car Out (v1.48, the rules in src/knock.js): a card on the Boss tab of every world. It has its own level,
   so the difficulty buttons (hidden on this tab) do not touch it ---------- */
const blaze = PAINTS.find(p => p.knock), choco = PAINTS.find(p => p.chase), paintDot = p => `<i class="paint-dot" style="background:${p.color}"></i>`;
/* v1.73 the player's own car in the paint they race for: a palette and a dot said nothing */
const painted = {}, paintedCar = p => { const c = CARS.find(q => q.id === S.car) || CARS[0], k = c.id + p.id; painted[k] ||= (() => { const cv = document.createElement("canvas"); cv.width = 240; cv.height = 170; drawCar(cv.getContext("2d"), 120, 160, 210, { ...lookOf(c), body: p.color, shiny: true, rainbow: false }, { t: 0 }); return cv.toDataURL(); })(); return `<img class="paint-car" src="${painted[k]}" alt="${p.name} paint">`; };
const winsTo = (p, need, have) => S.paints.includes(p.id) ? "" : `🏆 ${Math.min(need, have)} / ${need} ➜ ${paintedCar(p)}`;   // the wins toward a mode's paint ("" once it is won)
const outWins = () => winsTo(blaze, KNOCK.paint, S.knock.wins), truckCar = CARS.find(c => c.earn?.stat === "trucks");
/* 🚚 the paint first, then the truck itself (v1.50), shown as its own picture */
const truckWins = () => winsTo(choco, CHASE.paint, S.chase.wins) || (S.owned.includes(truckCar.id) ? "" : `🏆 ${earnHave(S, truckCar)} / ${truckCar.earn.goal} ➜ ${truckPrize()}`);
function knockCard() {
  const t = knockTrack(S, S.world), open = S.rank >= OPEN_RANK.knock; if (!t) return "";
  return sceneCard({ cls: "knock", data: "data-knock", name: "Last Car Out", open, lock: rankLock(OPEN_RANK.knock), pill: `<div class="cc-round">Your level ${knockLevel(S)}</div>`, crowns: crazyMode(S, "knock") ? modeMarks("knock", S.world) : "", prize: outWins() || `🪙 +${modePrize(S, "knock")}` });
}
/* 💥 🚚 v1.74 crazy races of the two modes (src/mode-crazy.js): the marks, and the card before the race, which is the crazy boss's card */
let modeShown = "";   // the crazy race of a mode whose card was seen
const modeKey = (mode, world) => [mode, world, modeWins(S, mode, world)].join(), modeMarks = (mode, world, now = false) => twistMarks(modeTwists(world).length, modeBeaten(S, mode, world), now);
const modeScene = (cx, W, H, mode, track, low = false) => drawModeTwist(cx, W, H, mode, modeTwist(S, mode, track.world), { track, low, me: { ...rideOf(CARS.find(c => c.id === S.car) || CARS[0]), dirt: 0 }, rivals: RIVALS, truck: chased() });
function openModeIntro(mode, track) {
  const words = modeWords(mode, modeTwist(S, mode, track.world)), truck = mode === "chase", key = modeKey(mode, track.world); $("s-boss").classList.add("crazy"); markTip(mode + "crazy");
  $("bi-name").textContent = truck ? "Coin Truck" : "Last Car Out"; $("bi-says").textContent = words.name;
  $("bi-info").innerHTML = `${stop(words.say)} <span class="keep">Win 🪙 ${modePrize(S, mode)}!</span>`;
  $("bi-marks").innerHTML = modeMarks(mode, track.world, true);
  const cv = $("bi-car"); cv.width = 640; cv.height = 340; modeScene(cv.getContext("2d"), 640, 340, mode, track);
  $("bi-go").textContent = "🏁 Race!";
  $("bi-go").onclick = () => { sfx("click"); run = { kind: mode }; modeShown = key; startRace(track); };
  $("bi-back").onclick = notYet;
  sfx("chest"); show("s-boss");
}
/* v1.76 Not yet on a boss's card: a card opened by Again or Next still has the finished race behind it, whose song played on in every menu */
function notYet() { sfx("click"); run = RACE(); if (mode !== "menu") menuDemo(); openTracks(); }
function startKnock() { const t = knockTrack(S, S.world); if (!t) return; run = { kind: "knock" }; startRace(t); }
/* the first time: three pictures (race to the sign, the last car bursts, one car left), then the race */
function openKnockTip() {
  const rows = [["Race to the sign!", "line"], ["Last car is out", "out"], ["Be the only one left!", "win"]], me = lookOf(CARS.find(c => c.id === S.car) || CARS[0]);
  $("kt-rows").innerHTML = rows.map(([w]) => `<div class="tr-row"><canvas width="160" height="110"></canvas><div><b data-say>${w}</b></div></div>`).join("");
  rows.forEach(([, kind], i) => { const cv = $("kt-rows").children[i].querySelector("canvas"); drawOutTip(cv.getContext("2d"), cv.width, cv.height, kind, me, RIVALS, drawCar); });
  sfx("chest"); show("s-knocktip");
}
$("kt-ok").onclick = () => { sfx("click"); markTip("knock"); startKnock(); };
/* the result card of the two modes with levels of their own, 💥 Last Car Out and 🚚 the Coin Truck */
function showLevelResult(r, truck) {
  const t = currentTrack, goalsBefore = claimable().length, chipsBefore = S.chips;
  const { prize, from, to, won, paint, student, fresh } = (truck ? chaseReward : knockReward)(S, t, r, { day: dayKey(new Date()), now: raceStartAt || Date.now() }), wins = truck ? (won ? truckWins() : "") : outWins();   // 🚚 a lost chase shows only its bumps: "4 of 5" beside "2 / 5" read as one count
  chipToast(S.chips > chipsBefore); if (won) modeShown = "";   // the next twist gets its card
  if (student) setTimeout(() => toast(`📚 School bonus +🪙${student}`), 1200);
  countRace(r, t.id, dayKey(new Date()), unlocked);
  newCars.push(...earnCars(S, dayKey(new Date())));
  save();
  mode = "result"; setRaceUi(false); engineOff(); paintWays(null); paintGap(null);
  paintDareRow(null); paintRivalRow(null); paintFaces(truck ? null : r.standings); if (!truck) lastMoods = raceMoods(r.standings, RIVALS.length);
  $("r-trophy").innerHTML = won ? "🏆" : truck ? truckPic(CHASE.bumps - r.bumps) : "💥";
  $("r-title").textContent = won ? (truck ? "You caught it!" : "You win!") : truck ? `${r.bumps} of ${CHASE.bumps} bumps` : `${r.place}${suffix(r.place)} place`;
  $("r-sub").textContent = won ? "You're the champ, " + who() + "!" : (truck ? r.bumps === CHASE.bumps - 1 : r.place === 2) ? "So close, " + who() + "!" : "Good try, " + who() + "!";
  countUp($("r-prize"), prize + r.coins);
  $("r-goal").hidden = claimable().length <= goalsBefore;
  $("r-unlock").hidden = !paint && !fresh; if (fresh) { $("r-unlock").innerHTML = modeMarks(truck ? "chase" : "knock", t.world); $("r-goal").hidden = true; } else if (paint) { $("r-unlock").innerHTML = `${paintDot(paint)} ${paint.name} paint!`; $("r-goal").hidden = true; }
  $("r-cup").hidden = false;
  $("r-cup").innerHTML = `<div class="rc-head">${truck ? truckPic() + " Coin Truck" : "💥 Last Car Out"}</div><div class="standings kn-lvl">${from === to ? "" : `<span>Level ${from}</span><b class="${to > from ? "up" : "down"}">➜</b>`}<span class="me${to < from ? " down" : ""}">Level ${to}${to < from ? " is easier" : ""}</span>${wins && `<span>${wins}</span>`}</div>`;   // v1.68 a lower level said nothing about why
  $("r-chests").hidden = true; $("r-btns").hidden = false; $("btn-again").hidden = true; $("btn-next").hidden = false; $("btn-next").textContent = "Next ▶";
  lastRun = null; nextRun = truck ? startChase : startKnock; run = RACE();
  show("s-result"); refreshCoins();
  sfx(won ? "win" : "lose"); if (won) confetti(paint ? 200 : 140);
  if (newCars.length) setTimeout(() => { if (screen === "s-result" && newCars.length) openNewCar("s-result"); }, $("sticker-pop").hidden ? 900 : 2600);
}
let nextRun = null;   // the result card's Next goes to the next race of the same mode
/* ---------- 🚚 the Coin Truck (v1.49, the rules in src/chase.js): the card next to Last Car Out's, with a level of its own ---------- */
const truckUrls = {};   // its own drawing, not a stock truck, with this much of its load, in the color of the truck this car chases (red for the player's own Coin Truck)
const truckUrl = def => truckUrls[def.body + def.load] ||= (() => { const cv = document.createElement("canvas"); cv.width = 240; cv.height = 240; drawCar(cv.getContext("2d"), 120, 232, 190, def, { t: 0 }); return cv.toDataURL(); })();
const chased = (load = CHASE.bumps) => ({ ...truckDef({ id: S.car }), load });
const truckPic = load => `<img class="truck-pic" src="${truckUrl(chased(load))}" alt="">`, truckPrize = () => `<img class="truck-pic prize" src="${truckUrl(truckCar)}" alt="">`;
function chaseCard() {
  const t = chaseTrack(S, S.world), open = S.rank >= OPEN_RANK.chase; if (!t || S.rank < OPEN_RANK.knock) return "";   // one locked card at a time
  return sceneCard({ cls: "chase", data: "data-chase", name: "Coin Truck", open, lock: rankLock(OPEN_RANK.chase), pill: `<div class="cc-round">Your level ${chaseLevel(S)}</div>`, crowns: crazyMode(S, "chase") ? modeMarks("chase", S.world) : "", prize: truckWins() || `🪙 +${modePrize(S, "chase")}` });
}
function startChase() { const t = chaseTrack(S, S.world); if (!t) return; run = { kind: "chase" }; startRace(t); }
function openChaseTip() {
  const rows = [["Catch the truck!", "catch"], ["Bump it! Coins fly out", "bump"], ["5 bumps before the finish!", "win"]], me = lookOf(CARS.find(c => c.id === S.car) || CARS[0]);
  $("ct-rows").innerHTML = rows.map(([w]) => `<div class="tr-row"><canvas width="160" height="110"></canvas><div><b data-say>${w}</b></div></div>`).join("");
  rows.forEach(([, kind], i) => { const cv = $("ct-rows").children[i].querySelector("canvas"); drawChaseTip(cv.getContext("2d"), cv.width, cv.height, kind, me, truckDef(), drawCar); });
  sfx("chest"); show("s-chasetip");
}
$("ct-ok").onclick = () => { sfx("click"); markTip("chase"); startChase(); };
$("boss-list").addEventListener("click", e => {
  const k = e.target.closest("[data-knock]");
  if (k) {
    if (S.rank < OPEN_RANK.knock) { lockTap(k, "💥 Last Car Out", OPEN_RANK.knock); return; }
    sfx("click"); if (tipSeen("knock")) startKnock(); else openKnockTip(); return;
  }
  const q = e.target.closest("[data-chase]");
  if (q) {
    if (S.rank < OPEN_RANK.chase) { lockTap(q, "🚚 Coin Truck", OPEN_RANK.chase); return; }
    sfx("click"); if (tipSeen("chase")) startChase(); else openChaseTip(); return;
  }
  const c = e.target.closest("[data-boss]"); if (!c) return;
  const b = BOSSES.find(x => x.id === c.dataset.boss);
  if (!bossOpen(b)) { lockTap(c, `${b.icon} ${b.name}`, b.rank); return; }
  sfx("click"); openBossIntro(b);
});
/* v1.73 a 🤪 for each twist of a crazy boss that is beaten, and a pale one for each still to beat. now: a ring around the one this race can win */
const twistMarks = (all, won, now) => `<div class="cc-crowns cc-crazy">${Array.from({ length: all }, (_, i) => `<i class="${i < won ? "" : now && i === won ? "to now" : "to"}">🤪</i>`).join("")}</div>`, bossMarks = (b, now = false) => twistMarks(twistsOf(b).length, twistsBeaten(S, b), now);
const stop = s => /[?!]$/.test(s) ? s : s + ".";   // v1.74 "What will you get?." had both
let bossShown = "";   // the crazy boss race whose card was seen
const bossKey = b => b.id + crazyWins(S, b);
function openBossIntro(b) {
  const car = CARS.find(c => c.id === b.car), t = TRACKS.find(x => x.id === b.track);
  // 👑 a rematch (v1.15): "Round N", the boss's rematch line, and in Round 2 the boss's car
  // wears the paint the player can win, so the prize is a picture
  const wins = S.bosses[b.id] || 0, paint = bossPaintNext(S, b);
  $("bi-face").textContent = b.icon; $("bi-name").textContent = b.name; $("bi-says").textContent = `"${wins ? b.again : b.says}"`;
  $("bi-info").textContent = !wins ? `${t.icon} ${t.name}. Win ${carKnown(car) ? "the " + car.name : "a mystery car"}!`
    : `Round ${bossRound(S, b)}! Win ${paint ? paint.name + " paint and " : ""}🪙 ${bossPrize(S, b)}!`;
  const twist = bossTwist(S, b), words = bossWords(twist); $("s-boss").classList.toggle("crazy", !!twist);
  if (twist) { $("bi-says").textContent = words.name; $("bi-info").innerHTML = `${stop(words.say)} <span class="keep">Win 🪙 ${bossPrize(S, b)}!</span>`; markTip("bosscrazy"); }
  $("bi-marks").innerHTML = twist ? bossMarks(b, true) : "";   // the twist in place of his old line, and his face is in the picture
  const shown = paint && carKnown(car) ? { ...car, body: paint.color, shiny: true, rainbow: false } : car;
  const cv = $("bi-car"), cx = cv.getContext("2d"); cv.width = twist ? 640 : 320; cv.height = twist ? 340 : 170;
  if (twist) drawBossTwist(cx, 640, 340, twist, { track: t, icon: b.icon, def: car, me: { ...rideOf(CARS.find(c => c.id === S.car) || CARS[0]), dirt: 0 } });
  else drawCarOrMystery(cx, cv.width / 2, cv.height - 8, 200, shown, { t: 0 });
  $("bi-go").onclick = () => { sfx("click"); run = { kind: "boss", boss: b }; bossShown = bossKey(b); startRace(t); };
  $("bi-go").textContent = "🏁 Race the boss!";
  $("bi-back").onclick = notYet;
  sfx("chest"); show("s-boss");
}
document.querySelectorAll("[data-rtab]").forEach(b => b.onclick = () => {
  if (S.rank < (TAB_RANK[b.dataset.rtab] || 0)) { lockTap(b, TAB_NAME[b.dataset.rtab], TAB_RANK[b.dataset.rtab]); return; }
  if (b.dataset.rtab === "build") { sfx("click"); openBuild(); return; }
  sfx("click"); raceTab = b.dataset.rtab; if (raceTab === "stunt") markTip(stuntTip()); if (JOB_WORLD[raceTab]) markTip(raceTab + "tab"); paintRaceTabs();
});
$("cup-list").addEventListener("click", e => {
  const c = e.target.closest("[data-cup]"); if (!c) return;
  const cup = CUPS.find(x => x.id === c.dataset.cup);
  if (!cupOpen(cup)) { lockTap(c, `🏆 ${cup.name}`, Math.max(OPEN_RANK.cups, cup.rank || 0)); return; }
  sfx("click"); startCup(cup);
});
function paintWorlds() {
  if (!worldOpen(S, S.world)) S.world = "earth";
  // the open worlds, then a "More worlds" button for every world still to come (it opens a preview card)
  const open = WORLDS.filter(w => !w.soon && worldOpen(S, w.id)), later = lockedWorlds();
  $("world-bar").hidden = open.length + (later.length ? 1 : 0) < 2;
  // 🗺️ v1.43: seven buttons do not fit a phone, and more worlds will come. From there the bar is one button, and every world is
  // on a screen of its own (openWorlds)
  if (open.length + (later.length ? 1 : 0) >= 7) {
    const w = WORLDS.find(x => x.id === S.world);
    $("world-bar").classList.remove("many"); $("world-bar").innerHTML = `<button data-worlds class="worlds" aria-label="Worlds, now ${w.name}">🗺️ ${w.icon}</button>`; return;
  }
  // v1.28.1: with four worlds or more, a short screen shows each world as its picture only (styles.css), so the buttons,
  // the tabs and the difficulties keep to two rows and the track cards keep their room
  $("world-bar").classList.toggle("many", open.length + (later.length ? 1 : 0) >= 4);
  $("world-bar").innerHTML = open.map(w => `<button data-world="${w.id}" class="${S.world === w.id ? "on" : ""}" aria-label="${w.name}"><span class="wi">${w.icon}</span><span class="wn">${w.name}</span></button>`).join("")
    // v1.29: a 🔒 picture stands in for the words when the bar shows pictures only (its words kept the bar on three rows)
    + (later.length ? `<button data-peek class="peek" aria-label="More worlds"><span class="wi">🔒</span><span class="wn">More worlds</span></button>` : "");
}
$("world-bar").addEventListener("click", e => {
  if (e.target.closest("[data-peek]")) { sfx("click"); openPreview(lockedWorlds()[0].id); return; }
  if (e.target.closest("[data-worlds]")) { sfx("click"); openWorlds(); return; }
  const b = e.target.closest("[data-world]"); if (b) goWorld(WORLDS.find(x => x.id === b.dataset.world));
});
/* 🗺️ v1.43 every world as a card: its picture, its name, and the tracks won there (a world still to come has a 🔒 and opens
   its preview card) */
function openWorlds() {
  $("world-list").innerHTML = WORLDS.filter(worldShown).map(w => {
    const L = TRACKS.filter(t => t.world === w.id && !t.season), th = THEMES[L[0].theme], open = worldOpen(S, w.id);
    return `<button class="world-card ${open ? "" : "locked"} ${S.world === w.id ? "on" : ""}" data-world="${w.id}" style="background:linear-gradient(${th.sky[0]},${th.sky[1]} 60%,${th.grass[0]} 61%)"><span class="wc-icon">${w.icon}</span><b>${w.name}</b><small>${open ? `🏆 ${L.filter(t => S.best[t.id] === 1).length} / ${L.length}` : S.rank < w.rank ? `🔒 Rank ${w.rank}` : "🔒 🔬"}</small></button>`;
  }).join("");
  show("s-worlds");
}
$("world-list").addEventListener("click", e => { const b = e.target.closest("[data-world]"); if (b) goWorld(WORLDS.find(x => x.id === b.dataset.world)); });
function goWorld(w) {
  if (w.soon) { sfx("nope"); toast(`${w.icon} ${w.name} is coming soon!`); return; }
  if (!worldOpen(S, w.id)) { sfx("click"); openPreview(w.id); return; }
  sfx("click"); S.world = w.id; save(); openTracks();
  if (w.nextGen) { loadToy(); if (!S.seen.toy) { S.seen.toy = true; save(); levelUpCard(); } }
}
/* ---------- 👀 world previews: one lap of a world that isn't open yet, in that world's own car. No prizes,
   nothing saved: the result card says how to open the world for real. ---------- */
const UPS3 = { engine: 3, turbo: 3, tires: 3, magnet: 0 };
const worldCar = w => CARS.find(c => c.world === w.id && c.price != null) || CARS.find(c => c.world === w.id) || CARS[0];
const lockedWorlds = () => WORLDS.filter(w => worldShown(w) && !worldOpen(S, w.id));
/* what still shuts a world, in one short line, or "" for an open one */
const howToOpen = w => { const kit = w.kit && !S.research[w.kit] ? RESEARCH.find(r => r.id === w.kit)?.name || "World Kit" : "", rank = S.rank < w.rank; return rank ? `Opens with Rank ${w.rank}${kit ? ` and the ${kit}` : ""}.` : kit ? `Get the ${kit} in the Turbo Lab!` : ""; };
function openPreview(worldId) {
  const w = WORLDS.find(x => x.id === worldId); if (!worldShown(w)) return;
  if (run.kind === "cup" && run.i > 0) { sfx("nope"); return; }   // never in the middle of a cup
  const car = worldCar(w), track = TRACKS.find(t => t.world === w.id);
  $("pv-name").textContent = w.name;
  $("pv-says").textContent = `Try one lap of ${track.name}!`;
  const how = howToOpen(w); $("pv-info").hidden = !how; $("pv-info").textContent = how;
  const cv = $("pv-car"), cx = cv.getContext("2d"); cx.clearRect(0, 0, cv.width, cv.height); drawCarOrMystery(cx, cv.width / 2, cv.height - 8, 200, car, { t: 0 });
  $("pv-go").onclick = () => { sfx("click"); startPreview(w); };
  // ◀ ▶ flip through every world still to come
  const L = lockedWorlds(), k = L.indexOf(w), step = d => () => { sfx("click"); openPreview(L[(k + d + L.length) % L.length].id); };
  $("pv-prev").hidden = $("pv-next").hidden = L.length < 2; $("pv-prev").onclick = step(-1); $("pv-next").onclick = step(1);
  show("s-preview");
}
function startPreview(w) {
  run = { kind: "preview", world: w.id };
  startRace({ ...TRACKS.find(t => t.world === w.id), laps: 1 });
}
function showPreviewResult(r) {
  const w = WORLDS.find(x => x.id === run.world);
  mode = "menu"; setRaceUi(false); engineOff(); setRain(false);
  $("pe-title").textContent = r.place === 1 ? "You won the preview!" : "Preview done!";
  $("pe-place").textContent = `You came ${r.place}${suffix(r.place)} in ${w.name}, ${who()}!`;
  $("pe-info").textContent = howToOpen(w);
  show("s-pvend"); sfx(r.place <= 3 ? "win" : "lose"); if (r.place === 1) confetti(80);
}
$("pv-back").onclick = () => { sfx("click"); back(); };
$("pe-again").onclick = () => { sfx("click"); startPreview(WORLDS.find(x => x.id === run.world)); };
$("pe-back").onclick = () => { sfx("click"); run = RACE(); menuDemo(); openTracks(); };
/* 🧸 the first visit to Toy Track World: the game levels up! */
function levelUpCard() {
  const el = $("levelup"); el.hidden = false; el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
  sfx("win"); confetti(160);
  $("lu-go").onclick = () => { sfx("click"); el.hidden = true; };
}
function openTracks() {
  if (weekCardDue(S)) { weekCardSeen(S); save(); openRivalCard(); return; }   // 🎯 a new rival of the week says hi once
  if (!allowedDiffs().includes(S.diff)) S.diff = allowedDiffs()[0];
  paintRivalChip(); paintEarnChip();
  paintWorlds(); paintDiffBar(); paintRaceTabs();
  const list = $("track-list"), goal = goalTrack(S)?.track, kinds = kindsShown(S, tipSeen("kinds"));   // 🎯 v1.55 the gold frame is on the track Main Street's sign names (it was on Downtown only)
  const nextLocked = TRACKS.indexOf(nextLockedIn(S, S.world));   // only the next locked track shows
  // 🏆 v1.17: on an open track where another of the player's cars is clearly faster, a Best chip shows that car
  // (src/best.js, the same rule as the Garage's Best chip)
  const bestOf = t => chipFor(S, t);
  // (a locked 🍂 seasonal track always shows, with the month it opens)
  list.innerHTML = TRACKS.map((t, i) => {
    if ((t.world || "earth") !== S.world) return "";
    const th = THEMES[t.theme], open = unlocked(i), best = S.bestD[t.id + ":" + S.diff];
    if (!open && i !== nextLocked && !t.season) return "";
    return `<button class="track-card ${open ? "" : "locked"}${t === goal ? " goal-card" : ""}" data-i="${i}" style="background:linear-gradient(${th.sky[0]},${th.sky[1]} 55%,${th.grass[0]} 56%)">
      ${kinds && TRAITS[t.kind] ? `<div class="tc-kind" data-kind="${t.kind}" aria-label="${TRAITS[t.kind].name} track">${TRAITS[t.kind].icon}</div>` : ""}<div class="tc-icon">${t.icon}</div>${tcName(t.name)}
      <div class="tc-best">${best ? (MEDAL[best] || "🏁") : ""}${open && bestOf(t) ? `<span class="tc-car" data-best="${bestOf(t).id}"><canvas width="96" height="52"></canvas><b>Best</b></span>` : ""}</div>
      ${(() => { const w = S.mastery[t.id + ":" + S.diff] || 0, s = starsFor(w), lo = MASTERY[s - 1] || 0, hi = MASTERY[s];
        // ⭐ Track Mastery: a star at 3, 10, 25, 50 and 100 wins here; the bar fills toward the next one
        if (!w) return "";   // stars and the bar appear after the first win here
        return `<div class="tc-stars" title="Win here to earn stars">${MASTERY.map((n, k) => `<i class="${k < s ? "on" : ""}">★</i>`).join("")}</div>`
          + (open ? `<div class="tc-next">${hi ? `<div class="tc-bar" title="${w} of ${hi} wins"><i style="width:${Math.round(100 * (w - lo) / (hi - lo))}%"></i></div><b class="tc-goal">⭐</b>` : "<small>⭐ All stars!</small>"}</div>` : ""); })()}
      <div class="tc-prize">🪙 +${trackPrize(S, t, S.diff)}</div>
      ${open ? "" : lockLine(t, "Reach this world first")}</button>`;
  }).join("") + (S.world === "earth" ? BONUS_TRACKS.map(t => { const th = THEMES[t.theme], best = S.bestD[t.id + ":" + S.diff];
    return `<button class="track-card bonus" data-bonus="${t.id}" style="background:linear-gradient(${th.sky[0]},${th.sky[1]} 55%,${th.grass[0]} 56%)">
      <div class="tc-ribbon">Tricky bonus!</div><div class="tc-icon">${t.icon}</div>${tcName(t.name)}
      <div class="tc-best">${best ? (MEDAL[best] || "🏁") : ""}</div>
      <div class="tc-prize">🪙 +${trackPrize(S, t, S.diff)}</div></button>`; }).join("") : "");
  for (const b of list.querySelectorAll("[data-best]")) { const cv = b.querySelector("canvas"); drawCar(cv.getContext("2d"), cv.width / 2, cv.height - 3, cv.width * 0.78, lookOf(CARS.find(c => c.id === b.dataset.best)), { t: 0, noShadow: true }); }
  show("s-tracks"); if (raceTab === "boss") paintBosses();   // v1.76 once they are on the screen: a crazy card's picture is as wide as its place, and hidden it has none (its sides were cut off)
  const cur = list.querySelector(`[data-i="${Math.max(0, TRACKS.findIndex(t => t.id === S.lastTrack))}"]`);
  cur?.scrollIntoView({ inline: "center", block: "center" });
  // ⚡🛞💪 v1.21 track kinds: the first time a player with more than one car sees the track list, the car kinds card
  // (its lines now say which tracks each kind is faster on) opens once, and after OK the badge on the card in view glows
  if (!tipSeen("kinds") && S.owned.length > 1 && list.querySelector(".tc-kind")) { openTraits(CARS.find(c => c.id === S.car), (cur || list).querySelector(".tc-kind"), "s-tracks"); return; }
  // 🏆 the first Best chip the player ever sees opens a picture card once (turbodash.tips), then the chip glows
  const chip = list.querySelector("[data-best]");
  if (chip && !tipSeen("best")) openBestCard(TRACKS[+chip.closest("[data-i]").dataset.i], CARS.find(c => c.id === chip.dataset.best));
}
/* 🏆 v1.17: the Best chip's picture card. The track's picture, the car, one line, and a button that drives that car
   (the picture review found "Pick it in the Garage" with only an OK button left the child no way to act on it) */
let bestSpot = null;
function openBestCard(track, car) {
  $("bc-track").innerHTML = track.icon + kindDot(track.kind);   // v1.21: the track's sign beside its picture
  const cv = $("bc-car"), cx = cv.getContext("2d"); cx.clearRect(0, 0, cv.width, cv.height);
  const glow = cx.createRadialGradient(120, 126, 6, 120, 126, 112);   // a light spot, so a dark car shows (as on the car kinds card)
  glow.addColorStop(0, "rgba(255,255,255,0.55)"); glow.addColorStop(1, "rgba(255,255,255,0)"); cx.fillStyle = glow; cx.fillRect(0, 0, cv.width, cv.height);
  drawCar(cx, cv.width / 2, cv.height - 6, cv.width * 0.7, lookOf(car), { t: 0.4 });
  const now = CARS.find(c => c.id === S.car) || CARS[0];
  // v1.23: the car being driven is a small picture beside its name, so a child who can't read the name still sees
  // which car is slower (from the v1.21.0 picture review). "than", the picture and the name stay together on one line.
  $("bc-says").innerHTML = `${car.name} is faster here <span class="bc-now">than <canvas width="96" height="56"></canvas> ${now.name}.</span>`;
  { const nc = $("bc-says").querySelector("canvas"); drawCar(nc.getContext("2d"), nc.width / 2, nc.height - 3, nc.width * 0.78, lookOf(now), { t: 0, noShadow: true }); }
  markTip("best"); bestSpot = track.id; bestPick = car.id; sfx("chest"); show("s-bestcar");
}
let bestPick = null;
/* 🌟 v1.19: "New car!" when a special car is earned. The car, its power as a picture and a few words, and a button
   that drives it now. Several in a row (an old save that earned more than one) show one after the other. */
function openNewCar(back) {
  const car = newCars[0]; if (!car) return; newBack = back || newBack;
  const pk = perkOf(car), cv = $("nc-car"), cx = cv.getContext("2d"); cx.clearRect(0, 0, cv.width, cv.height);
  const glow = cx.createRadialGradient(120, 126, 6, 120, 126, 112);
  glow.addColorStop(0, "rgba(255,255,255,0.55)"); glow.addColorStop(1, "rgba(255,255,255,0)"); cx.fillStyle = glow; cx.fillRect(0, 0, cv.width, cv.height);
  drawCar(cx, cv.width / 2, cv.height - 6, cv.width * 0.7, lookOf(car), { t: 0.4 });
  $("nc-name").textContent = car.name; $("nc-perk").textContent = pk?.icon || ""; $("nc-says").textContent = pk?.line || "";
  sfx("chest"); confetti(90); show("s-newcar");
}
function closeNewCar(drive) {
  const car = newCars.shift();
  if (drive && car && S.owned.includes(car.id)) { S.car = car.id; if (newBack !== "s-result" && worldOpen(S, worldOf(car))) S.world = worldOf(car); save(); }   // v1.76 not from a result: Next after the Coin Truck, won on the Moon, raced on Earth
  sfx("click");
  if (newCars.length) openNewCar(); else if (newBack === "s-result") show("s-result"); else goHub();
  if (chipHeld) chipNote();
}
$("nc-drive").onclick = () => closeNewCar(true);
$("nc-ok").onclick = () => closeNewCar(false);
$("bc-drive").onclick = () => {
  if (bestPick && S.owned.includes(bestPick)) { S.car = bestPick; save(); }
  sfx("click"); bestSpot = bestPick = null; openTracks();
};
$("bc-ok").onclick = () => {
  sfx("click"); show("s-tracks");
  const i = TRACKS.findIndex(t => t.id === bestSpot), el = $("track-list").querySelector(`[data-i="${i}"] .tc-car`);
  if (el) { el.scrollIntoView({ inline: "center", block: "nearest" }); el.classList.remove("spot"); void el.offsetWidth; el.classList.add("spot"); setTimeout(() => el.classList.remove("spot"), 3200); }
  bestSpot = null;
};
$("track-list").addEventListener("click", e => {
  const c = e.target.closest(".track-card"); if (!c) return;
  if (c.dataset.bonus) { sfx("click"); run = RACE(); startRace(BONUS_TRACKS.find(t => t.id === c.dataset.bonus)); return; }
  const i = +c.dataset.i;
  if (!unlocked(i)) { trackLock(c, TRACKS[i]); return; }
  sfx("click"); run = RACE(); startRace(TRACKS[i]);
});

/* ---------- 🎯 rival of the week (rules in src/rival-week.js) ---------- */
const pipsHtml = (lvl, color) => Array.from({ length: WEEK_RIVAL.cap }, (_, k) => `<i class="${k < lvl ? "on" : ""}" style="--rc:${color}"></i>`).join("");
function drawRivalCar(cv, def) { const cx = cv.getContext("2d"); cx.clearRect(0, 0, cv.width, cv.height); drawCar(cx, cv.width / 2, cv.height - 6, cv.width * 0.62, def, { t: 0 }); }
function paintRivalChip() {
  const el = $("rw-chip"), on = weekRivalOpen(S); el.hidden = !on; if (!on) return;
  const w = weekRival(S);
  drawRivalCar($("rw-chip-car"), w.def); $("rw-chip-pips").innerHTML = pipsHtml(w.lvl, w.def.body);
}
function openRivalCard() {
  const w = weekRival(S);
  $("rw-name").textContent = w.name; $("rw-says").textContent = `"${w.def.says}"`;
  $("rw-pips").innerHTML = pipsHtml(w.lvl, w.def.body);
  $("rw-info").textContent = w.max ? `${w.name} is at top speed!` : `Beat ${w.name}. Win 🪙!`;
  drawRivalCar($("rw-car"), w.def);
  { const cv = $("rw-car"); drawTargetBadge(cv.getContext("2d"), cv.width / 2, cv.height * 0.36, 20); }   // the same badge it wears in a race
  sfx("chest"); show("s-rival");
}
$("rw-ok").onclick = () => { sfx("click"); openTracks(); };
$("rw-chip").onclick = () => { sfx("click"); openRivalCard(); };
/* 🌟 v1.20: the special car still to win in this world, as its mystery shape and its counter ("⭕ 137 / 500"), on
   the track list where the child collects. The words come from earnLine, the same as the Garage's. A tap opens the
   Garage on that car. */
function paintEarnChip() {
  const car = earnCarIn(S, S.world), el = $("ec-chip"); el.hidden = !car; el.dataset.car = car?.id || ""; if (!car) return;
  $("ec-chip-n").innerHTML = earnLine(S, car).replace(/^\S+/, i => `<i>${i}</i>`) + ` ${car.earn.stat} <i>→</i>`;   // v1.46 "137 / 500 rings → the car": a bare count said neither what to collect nor what it wins
  const cv = $("ec-chip-car"), cx = cv.getContext("2d"); cx.clearRect(0, 0, cv.width, cv.height);
  drawCarOrMystery(cx, cv.width / 2, cv.height - 4, cv.width * 0.62, car, { t: 0 });
}
$("ec-chip").onclick = () => { const id = $("ec-chip").dataset.car; if (!id) return; sfx("click"); openGarage(id); };   // v1.76 the Garage's one way in: its hat button was blank from here
/* ---------- faces and reactions (rules and drawing in src/faces.js) ---------- */
let lastMoods = null;   // how the last race went for each rival: their faces on the next start grid (this play time only)
/* the result card's row of faces in finishing order, the player's own car in a gold ring in its place. A tapped
   face pops up bigger for a moment (big: its place in the row). */
let faceRowNow = [], faceBigT = 0;
function paintFaces(standings, big = -1) {
  const cv = $("r-faces");
  if (standings !== undefined) { const show = !!standings && standings.length === RIVALS.length + 1; cv.hidden = !show; faceRowNow = show ? faceRow(standings, RIVALS.length) : []; if (!show) return; }
  const D = 120, slots = faceSlots(faceRowNow, S.pet), end = slots.at(-1); cv.width = Math.round((end.x + end.w) * D); cv.height = D;
  const ctx = cv.getContext("2d"); ctx.clearRect(0, 0, cv.width, cv.height);
  faceRowNow.forEach(({ k, mood }, n) => {
    const x = (slots[n].x + slots[n].w / 2) * D, y = D / 2;
    if (k === 0 && S.pet) {   // 🐾 v1.42: the pet sits beside the car, still cheering
      const w = slots[n].w * D / 2;
      for (const [c, r] of [["#10142a", 52], ["#ffd400", 46], ["#fff7c2", 38]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x - w + 60 - r, y - r, 2 * (w - 60 + r), 2 * r, r); ctx.fill(); }
      drawCar(ctx, x - 34, y + 27, 76, lookOf(CARS.find(c => c.id === S.car) || CARS[0]), { t: 0 });
      drawPet(ctx, x + 40, y + 36, n === big ? 84 : 74, S.pet, { t: 0, cheer: 1 });
    } else if (k === 0) drawMe(ctx, x, y, 1);
    else drawFace(ctx, x, y, n === big ? 58 : 48, mood, RIVALS[k - 1]);
  });
}
/* tap the player's own place: the horn, or the pet beside the car calls and hops. Tap a rival's face: they honk in their own voice (the same voice as in a race) and their face pops up */
$("r-faces").addEventListener("click", e => {
  const r = $("r-faces").getBoundingClientRect(), n = slotAt(faceSlots(faceRowNow, S.pet), (e.clientX - r.left) / r.width), f = faceRowNow[n];
  if (!f) return;
  if (f.k === 0 && !S.pet) { sfx("horn"); return; }
  sfx(f.k === 0 ? "pet-" + S.pet : "horn" + ((f.k - 1) % HORN.voices + 1)); buzz(10);
  paintFaces(undefined, n); clearTimeout(faceBigT); faceBigT = setTimeout(() => paintFaces(undefined), 260);
});
/* the player's own car in its gold ring (k: its size, 1 in the row of faces) */
function drawMe(ctx, x, y, k) {
  for (const [c, r] of [["#10142a", 52], ["#ffd400", 46], ["#fff7c2", 38]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r * k, 0, Math.PI * 2); ctx.fill(); }
  drawCar(ctx, x, y + 27 * k, 76 * k, lookOf(CARS.find(c => c.id === S.car) || CARS[0]), { t: 0 });
}
/* 🏁 v1.58 how close a lost race was (src/gap.js): the car drives in to where it was when the winner crossed the line. A tap plays it again with the horn */
let gapNow = null, gapRun = 0;
function paintGap(g) {
  gapNow = g; gapRun++; const cv = $("r-gap"); cv.hidden = !g; $("r-trophy").hidden = !!g && !g.medal; if (!g) return;   // a 4th place or lower has no medal, only the road
  cv.setAttribute("aria-label", g.close ? "Close behind the winner" : "Behind the winner");
  const ctx = cv.getContext("2d"), to = gapX(g.behind), from = Math.min(to, GAP.r + 6), t0 = performance.now(), run = gapRun, me = (x, y) => drawMe(ctx, x, y, GAP.r / 52), winner = (x, y) => drawFace(ctx, x, y, GAP.r, "happy", RIVALS[g.winner - 1]);
  const frame = () => { if (run !== gapRun) return; const p = Math.min(1, (performance.now() - t0) / 900), e = 1 - (1 - p) ** 3; drawGap(ctx, from + (to - from) * e, { me, winner }); if (p < 1) requestAnimationFrame(frame); };
  frame();
}
$("r-gap").onclick = () => { if (gapNow) { sfx("horn"); paintGap(gapNow); } };
function paintRivalRow(wk) {
  $("r-rival").hidden = !(wk && wk.up); if (!wk || !wk.up) return;
  $("r-rival-name").textContent = wk.name;
  // the beaten rival's own grumpy face says who it was (it was a small colored dot)
  const fc = $("r-rival-face"), fx = fc.getContext("2d"); fx.clearRect(0, 0, fc.width, fc.height); drawFace(fx, fc.width / 2, fc.height / 2, fc.width / 2 - 3, "grumpy", RIVALS[wk.i]);
  countUp($("r-rival-n"), wk.bonus);
}

/* ---------- cups ---------- */
function startCup(cup) { run = { kind: "cup", cup, i: 0, pts: [0, 0, 0, 0, 0, 0], diff: S.diff }; startRace(TRACKS.find(t => t.id === cup.tracks[0])); }
const racerName = k => k === 0 ? who() : RIVALS[k - 1].name, racerColor = k => k === 0 ? (CARS.find(c => c.id === S.car) || CARS[0]).body : RIVALS[k - 1].body;
const cupOrder = () => standings(run.pts);
function paintCupResult() {
  const c = run, order = cupOrder();
  $("r-cup").hidden = false;
  $("r-cup").innerHTML = `<div class="rc-head">🏆 ${c.cup.name} — race ${c.i + 1} of 3</div>
    <div class="rc-map">${c.cup.tracks.map((id, j) => `<span class="${j < c.i ? "done" : j === c.i ? "done now" : ""}">${TRACKS.find(t => t.id === id).icon}</span>`).join("")}</div>
    <div class="standings">${order.map((k, n) => `<span class="${k === 0 ? "me" : ""}" style="border-color:${racerColor(k)}">${n + 1}. ${racerName(k)} ${c.pts[k]}</span>`).join("")}</div>`;
}
function showCupEnd() {
  const c = run, res = cupEndReward(S, c.cup, c.diff, c.pts, dayKey(new Date())), { order, place, coins } = res;
  const prizes = [`🪙 ${coins}`];
  if (res.car) { const car = CARS.find(x => x.id === c.cup.car); prizes.push(`🚗 ${car.name}!`); museumAdd("🚗", `Won the ${car.name}`); }
  if (res.chip) { prizes.push("🧠 Brain Chip"); chipToast(true); }
  save(); run = RACE();
  $("ce-title").textContent = c.cup.name + "!";
  $("ce-place").textContent = place <= 3 ? `${place}${suffix(place)} place, ${who()}!` : `${place}${suffix(place)} — try again!`;
  $("ce-prizes").innerHTML = prizes.map(p => `<span>${p}</span>`).join("");
  drawPodium(order);
  show("s-cupend"); refreshCoins(); sfx(place <= 3 ? "win" : "lose"); if (place <= 3) confetti(place === 1 ? 220 : 100);
}
function drawPodium(order) {
  const cv = $("podium"), ctx = cv.getContext("2d"), W = cv.width, H = cv.height;
  ctx.clearRect(0, 0, W, H);
  const steps = [{ k: order[1], x: W * 0.22, h: 70, n: 2, c: "#c0c8d6" }, { k: order[0], x: W * 0.5, h: 105, n: 1, c: "#ffd400" }, { k: order[2], x: W * 0.78, h: 45, n: 3, c: "#e09a52" }];
  for (const s of steps) {
    ctx.fillStyle = s.c; ctx.fillRect(s.x - 80, H - s.h, 160, s.h);
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(s.x - 80, H - s.h, 160, 8);
    ctx.fillStyle = "#4a2600"; ctx.font = "900 38px system-ui"; ctx.textAlign = "center"; ctx.fillText(s.n, s.x, H - s.h / 2 + 14);
    const def = s.k === 0 ? lookOf(CARS.find(c => c.id === S.car) || CARS[0]) : RIVALS[s.k - 1];
    drawCar(ctx, s.x, H - s.h - 4, 120, def, { t: 0 });
    ctx.fillStyle = "#fff"; ctx.font = "900 20px system-ui"; ctx.fillText(racerName(s.k), s.x, H - s.h - 100);
  }
}
$("ce-ok").onclick = () => { sfx("click"); menuDemo(); openTracks(); };

/* ---------- 🧼 Car Wash: scrub the mud off; a clean car's next race pays a little more (once a day) ---------- */
let washHand = false, washCheer = 0, washRub = 0, washBubbles = [], washLast = null, washT = 0;
function openWash() { washRub = washCheer = 0; washHand = true; washBubbles = []; paintWashSay(); show("s-wash"); }
function paintWashSay() {
  const d = S.dirt[S.car] || 0;
  $("wash-say").textContent = d ? "Scrub the mud off! 🫧" : S.sparkle ? "✨ Sparkly! More coins in your next race!" : "✨ All clean!";
  $("wash-tip").hidden = !d || !!S.sparkle || S.daily.wash === today();   // the bonus comes once a day
}
function scrub(e) {
  washHand = false; washCheer = 0.6;   // 🐾 v1.42: the pet on the car cheers while it is scrubbed, and when it is clean
  const r = $("wash-car").getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  if (washLast) washRub += Math.hypot(x - washLast.x, y - washLast.y);
  washLast = { x, y };
  for (let k = 0; k < 2; k++) washBubbles.push({ x: x + (Math.random() - 0.5) * 0.06, y: y + (Math.random() - 0.5) * 0.06, r: 0.012 + Math.random() * 0.025, life: 1 });
  const d = S.dirt[S.car] || 0;
  if (d && washRub > 0.6) {
    washRub = 0; S.dirt[S.car] = d - 1; sfx("coin"); buzz(15);
    if (d - 1 === 0) {
      delete S.dirt[S.car];
      if (S.daily.wash !== today()) { S.daily.wash = today(); S.sparkle = today(); }
      sfx("win"); confetti(90);
    }
    save(); paintWashSay();
  }
}
$("wash-car").addEventListener("pointerdown", e => { e.preventDefault(); $("wash-car").setPointerCapture?.(e.pointerId); washLast = null; scrub(e); });
$("wash-car").addEventListener("pointermove", e => { if (e.buttons || e.pointerType === "touch") scrub(e); });
$("wash-car").addEventListener("pointerup", () => { washLast = null; });
function drawWash(dt) {
  const cv = $("wash-car"), ctx = cv.getContext("2d"), W = cv.width, H = cv.height; washT += dt;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "rgba(127,216,255,0.25)"; ctx.fillRect(0, H * 0.86, W, H * 0.14);
  const car = CARS.find(c => c.id === S.car) || CARS[0];
  washCheer = Math.max(0, washCheer - dt);
  const clean = S.sparkle && !(S.dirt[S.car] || 0);
  drawCar(ctx, W / 2, H * 0.9, petCarW(car, W, H, S.pet), rideOf(car), { t: washT, petCheer: clean ? 1 : Math.min(1, washCheer / 0.25) });
  if (!(S.dirt[S.car] || 0)) for (let k = 0; k < 4; k++) { const a = washT * 2 + k * 1.6; ctx.fillStyle = "#fff"; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(a * 2); ctx.font = `${Math.round(H * 0.08)}px system-ui`; drawEmojiText(ctx, "✨", W * (0.25 + 0.5 * ((k * 0.37) % 1)), H * (0.25 + 0.15 * (k % 2))); }
  ctx.globalAlpha = 1;
  // 👆 v1.42 a hand rubs the last splat to go (on the left) until a finger does it (nothing in the picture showed what to do)
  if (washHand && (S.dirt[S.car] || 0)) { ctx.font = `${Math.round(H * 0.2)}px system-ui`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; drawEmojiText(ctx, "👆", W / 2 + petCarW(car, W, H, S.pet) * (-0.28 + 0.09 * Math.sin(washT * 3.2)), H * 0.8); }
  for (const b of washBubbles) { b.life -= dt * 0.8; b.y -= dt * 0.08; ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, b.life)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(b.x * W, b.y * H, b.r * W, 0, 7); ctx.stroke(); }
  washBubbles = washBubbles.filter(b => b.life > 0).slice(-120);
}
/* ---------- 🏛️ Museum: a timeline of his firsts ---------- */
function openMuseum() {
  const M = S.museum || [];
  $("mu-sum").textContent = M.length ? `${M.length} moments, ${M.filter(e => e.icon === "🏆").length} cups, ${M.filter(e => e.text.startsWith("First win")).length} first wins, ${M.filter(e => e.text.startsWith("Beat")).length} bosses` : "";
  const nice = d => d ? new Date(d + "T12:00:00").toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }) : "Before 1.0";
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  $("mu-list").innerHTML = M.length ? M.map(e => `<div class="mu-item"><span class="mu-ico">${esc(e.icon)}</span><b>${esc(e.text)}</b><small>${nice(e.d)}</small></div>`).join("")
    : `<div class="mu-empty">🏛️ The museum is waiting for your first trophy, ${who()}! Win races to fill it.</div>`;
  show("s-museum");
}

/* ---------- 🏛️ Museum log and races per day ---------- */
function museumAdd(icon, text) { logMuseum(S, icon, text, dayKey(new Date())); }
const yesterdayKey = () => { const y = new Date(); y.setDate(y.getDate() - 1); return dayKey(y); };
/* chips a rule just paid: the same toast awardChip shows */
function chipToast(got) { if (!got) return; save(); refreshChips(); setTimeout(chipNote, 900); }

/* ---------- results + treasure chests ---------- */
let chestValues = [], chestDone = false, nextTrack = null, surprise = null;
function showResult(r) {
  nextRun = null;
  if (isPreview()) { showPreviewResult(r); return; }
  replayScr.paint();   // 📺 v1.39
  stickerPop(addStickers(S, r.seen, shown)); save();   // 📖 v1.38: what the race showed goes in the sticker book
  if (run.kind === "built") { showBuiltResult(r); return; }
  if (run.kind === "trial") { showTrialResult(r); return; }
  if (run.kind === "stunt") { showStuntResult(r); return; }
  if (run.kind === "ice") { showIceResult(r); return; }
  if (run.kind === "knock" || run.kind === "chase") { showLevelResult(r, run.kind === "chase"); return; }
  const goalsBefore = claimable().length;
  const ti = TRACKS.indexOf(currentTrack), openBefore = TRACKS.filter(t => trackOpen(S, t));
  const diff = runDiff(), bossRace = run.kind === "boss", chipsBefore = S.chips;
  const { prize, sparkle, starUp, student } = raceReward(S, currentTrack, r, { diff, boss: bossRace, cup: run.kind === "cup" ? run : null, day: dayKey(new Date()), now: raceStartAt || Date.now() });
  if (student) setTimeout(() => toast(`📚 School bonus +🪙${student}`), 1200);
  const sparkleMsg = sparkle ? `✨ Sparkly car bonus +🪙${sparkle}` : "";
  chipToast(S.chips > chipsBefore);
  // 🎯 finished ahead of the rival of the week: they get faster, and the first beats of the week pay a bonus
  const wk = raceWeek && r.standings ? weekRivalResult(S, currentTrack, r.standings, diff, new Date(raceStartAt || Date.now())) : null;
  const hat = raceDare && r.standings ? { ...raceDare, won: dareResult(S, raceDare, r.standings) } : null; raceDare = null;   // 🎩 v1.60
  const crazy = !bossRace && run.kind === "race" ? raceCrazy : null; raceCrazy = null; if (crazy) crazyDone(S, currentTrack, crazy);   // v1.61
  paintDareRow(hat && !hat.won ? hat : null); paintRivalRow(hat && !hat.won ? null : wk);   // one line about a rival
  // the rivals ahead of the player are happy, the ones behind are grumpy (and still are on the next start grid)
  const faced = !bossRace && r.standings?.length === RIVALS.length + 1;
  paintFaces(faced ? r.standings : null); if (faced) lastMoods = raceMoods(r.standings, RIVALS.length);
  if (!bossRace) countRace(r, currentTrack.id, dayKey(new Date()), unlocked);
  keepOpens(S);
  newCars.push(...earnCars(S, dayKey(new Date())));   // 🌟 v1.19
  save();
  mode = "result"; setRaceUi(false); engineOff(); paintWays(null); paintGap(null);
  const gap = bossRace ? null : gapOf(r);
  $("r-trophy").textContent = MEDAL[r.place] || "🏁";
  $("r-title").textContent = r.place <= 3 ? `${r.place}${suffix(r.place)} place!` : `${r.place}${suffix(r.place)} place. ${gap?.close ? "So\u00a0close!" : "Good\u00a0try!"}`;
  paintGap(gap && { ...gap, medal: r.place <= 3 });   // 🏁 v1.58
  let total = prize + r.coins;   // one coin total: the prize, the coins grabbed on the road, and a boss's prize (v1.15.1)
  const cheers = r.place === 1 ? ["Way to go, " + who() + "!", "You're the champ, " + who() + "!", "Super fast, " + who() + "!"]
    : r.place <= 3 ? [(gap?.close ? "So close, " : "Great driving, ") + who() + "!"] : [run.kind !== "cup" && !easierRace(S, currentTrack, diff) && canGoFaster(S) ? "Make your car faster, " + who() + "!" : "Keep going, " + who() + "!"];   // v1.54: only with the 🔧 button that goes there, and never beside a green Easier, which says another thing
  $("r-sub").textContent = starUp ? `⭐ New star on ${currentTrack.name}!` : crazy && r.place <= 3 ? `Crazy driving, ${who()}!` : cheers[Math.floor(Math.random() * cheers.length)];   // v1.55: on the card (its pop-up lay over the cup)
  $("r-goal").hidden = claimable().length <= goalsBefore;
  const fresh = TRACKS.filter(t => trackOpen(S, t) && !openBefore.includes(t));
  const next = fresh[0] || (currentTrack.bonus ? null : TRACKS.slice(ti + 1).find(t => trackOpen(S, t))), nowOpen = !!next;
  nextTrack = next;
  $("r-unlock").hidden = !fresh.length;
  if (sparkleMsg) setTimeout(() => toast(sparkleMsg), 1400);   // the result card keeps one "what changed" line
  if (fresh.length) $("r-unlock").textContent = `🔓 ${fresh.map(t => t.icon + " " + t.name).join(" and ")} ${fresh.length > 1 ? "are" : "is"} open!`;
  const key = r.place === 1 && run.kind === "race" ? keyRace(S, currentTrack, diff) : null;   // 🔑 v1.54.1 won on Easy, which opened nothing: say what will
  if (key) { $("r-unlock").hidden = false; $("r-unlock").textContent = `🔒 Win on ${diffOf(key.diff).icon} ${diffOf(key.diff).name} to open ${key.opens.icon}`; }
  chestValues = rollChests(S, currentTrack, diff);
  chestDone = false;
  document.querySelectorAll(".chest").forEach(c => { c.className = "chest"; c.textContent = "🎁"; });
  $("r-chests").hidden = false; $("r-btns").hidden = true; $("r-pick").textContent = "Pick a gift!";
  $("r-cup").hidden = true;
  if (bossRace) {
    const b = run.boss, car = CARS.find(c => c.id === b.car);
    if (r.place === 1) {
      const { first, round, bonus, car: gotCar, chip: gotChip, paint, twist, fresh } = bossReward(S, b, dayKey(new Date())); bossShown = "";
      if (gotCar) { museumAdd("🚗", `Won the ${car.name}`); newCars.push(car); }   // v1.44: its New car! card (a boss's car only had a line with a plain 🚗)
      save(); chipToast(gotChip);
      // v1.15: the round is in the title and the line under it is only the prize (a longer line ran off the card)
      // the boss's coins go into the one total, so the line under the title is only the car or the paint
      total += bonus;
      const msg = first ? `🚗 ${car.name}!` : paint ? `🎨 ${paint.name} paint!` : "";
      $("r-unlock").textContent = msg; $("r-unlock").hidden = !msg && !fresh; if (fresh) $("r-unlock").innerHTML = bossMarks(b);   // v1.73 one more 🤪
      $("r-title").textContent = first || twist ? "BOSS BEATEN!" : `ROUND ${round} WON!`;
    } else { $("r-title").textContent = `${b.name} wins!`; $("r-sub").textContent = canGoFaster(S) ? "Make your car faster, " + who() + "!" : "Good try, " + who() + "!"; }
    lastRun = { kind: "boss", boss: b }; run = RACE();
  } else lastRun = run.kind === "cup" ? null : RACE(run.diff);
  endedRace = bossRace && r.place === 1 || lastRun === null ? null : { track: currentTrack, diff, boss: bossRace, won: r.place === 1 };   // 🐢 v1.54: its ways on show once the gift is picked
  surprise = surpriseAfter(S); save();   // 🎁 v1.53: last, once all the race won is in the save
  if (hat?.won) surprise = { kind: "hat", ...hatOf(hat.hat) };   // 🎩 its card opens after the gift, like a surprise. The hat is in the save already
  countUp($("r-prize"), total);
  if (run.kind === "cup") { paintCupResult(); $("btn-next").hidden = false; $("btn-again").hidden = true; $("btn-next").textContent = run.i < 2 ? "Next race ▶" : "🏆 Cup results!"; }
  else { $("btn-next").hidden = !nowOpen; $("btn-again").hidden = false; $("btn-next").textContent = "Next ▶"; }
  if (!$("r-unlock").hidden) $("r-goal").hidden = true;   // one "what changed" line: an unlock beats a goal reminder
  show("s-result"); refreshCoins();
  sfx(r.place <= 3 ? "win" : "lose");
  if (r.place <= 3) confetti(r.place === 1 ? 160 : 80);
  // 📖 a race that found stickers keeps their pop up a moment before a new car's card covers the result (at 0.9 s the
  // card hid the pop before it was seen)
  if (newCars.length) setTimeout(() => { if (screen === "s-result" && newCars.length) openNewCar("s-result"); }, $("sticker-pop").hidden ? 900 : 2600);
}
document.querySelectorAll(".chest").forEach(c => c.addEventListener("click", () => {
  if (chestDone) return; chestDone = true;
  const i = +c.dataset.i;
  document.querySelectorAll(".chest").forEach((o, j) => { o.className = "chest " + (j === i ? "open" : "other"); o.innerHTML = `<i>🪙</i><b>${chestValues[j]}</b>`; });
  sfx("chest");
  const rect = c.getBoundingClientRect();
  earn(chestValues[i], rect.left + rect.width / 2, rect.top + rect.height / 2);
  $("r-pick").textContent = `🎁 You got 🪙${chestValues[i]}!`;
  paintWays(endedRace);   // after the gift, whose coins may pay for an upgrade
  // 🎁 v1.53 a surprise in it: the player's at once, and its card opens before the buttons come, so no quick tap on Next skips it
  const got = surprise; surprise = null;
  if (got?.kind === "hat" || takeSurprise(S, got)) { save(); setTimeout(() => { $("r-btns").hidden = false; if (screen === "s-result") openSurprise(got); }, 1000); }
  else setTimeout(() => { $("r-btns").hidden = false; }, 600);
}));
/* 🐢 v1.54 the ways out after a lost race (the rules in src/ways.js). Easier takes the green button's place after the second race in a row without a win, with
   the picture of the track it goes to (and 🐢 or 🚗 when that is a level down). 🔧 Faster car goes to the Garage when the coins cover an upgrade.
   v1.54.1 after a win on Easy that opened nothing, the same button goes to the same track on Normal, whose win opens the next one */
let endedRace = null, wayTo = null;
function paintWays(ended) {
  wayTo = ended && !ended.boss ? (ended.won ? keyRace : easierRace)(S, ended.track, ended.diff) : null;
  $("btn-faster").hidden = !ended || ended.won || !canGoFaster(S); $("btn-way").hidden = !wayTo;
  if (!wayTo) return;
  const th = THEMES[wayTo.track.theme], other = wayTo.diff !== ended.diff;
  $("btn-next").hidden = true;   // it goes to a harder track. The track list still has them all
  $("way-pic").style.background = `linear-gradient(${th.sky[0]},${th.sky[1]} 55%,${th.grass[0]} 56%)`; $("way-pic").textContent = wayTo.track.icon;
  $("way-text").textContent = ended.won ? diffOf(wayTo.diff).name + " ▶" : "Easier ▶"; $("way-diff").hidden = !other; $("way-diff").textContent = diffOf(wayTo.diff).icon;
  $("btn-way").setAttribute("aria-label", `${ended.won ? "Race" : "Easier race"}, ${wayTo.track.name}, ${diffOf(wayTo.diff).name}`);
}
$("btn-way").onclick = () => { if (!wayTo) return; sfx("click"); run = RACE(wayTo.diff === S.diff ? null : wayTo.diff); startRace(wayTo.track); };
$("btn-faster").onclick = () => { sfx("click"); run = RACE(); menuDemo(); openGarage(S.car); };
/* 🎁 v1.53 the card of a paint or a car sticker found in a gift: the player's own car wearing it, and a button that puts it on */
let suItem = null, dueNext = false;   // dueNext: a check asked for a surprise in the next result (window.__td)
function openSurprise(q) {
  suItem = q;
  const horn = q.kind === "horn", hat = q.kind === "hat", car = CARS.find(c => c.id === S.car), wear = horn || hat ? null : wearSurprise(S.look[car.id], q), cv = $("su-car"), cx = cv.getContext("2d"); cx.clearRect(0, 0, cv.width, cv.height);
  const glow = cx.createRadialGradient(120, 126, 6, 120, 126, 112); glow.addColorStop(0, "rgba(255,255,255,0.55)"); glow.addColorStop(1, "rgba(255,255,255,0)"); cx.fillStyle = glow; cx.fillRect(0, 0, cv.width, cv.height);
  drawCar(cx, cv.width / 2, cv.height - 6, cv.width * 0.7, { ...(hat ? rideOf(car) : applyLook(car, wear || S.look[car.id], PAINTS)), dirt: 0, ...(hat ? { hat: q.id } : {}) }, { t: 0.4 });
  if (horn) drawHornBubble(cx, 176, 100, 38, drawEmojiText, q.icon);   // 📯 v1.56 the car honks its new horn
  $("su-head").textContent = horn ? "New horn!" : hat ? "New hat!" : q.kind === "paint" ? "New paint!" : "New car sticker!"; $("su-name").textContent = q.name;
  $("su-icon").innerHTML = hat ? "" : q.kind === "paint" ? `<i class="paint-dot" style="background:${q.color}"></i>` : q.icon;
  $("su-icon").hidden = horn || hat;   // it is in the bubble
  $("su-wear").hidden = !wear && !horn && !hat; $("su-wear").textContent = horn ? "Use it!" : "Put it on!";   // a car with all the stickers it can hold keeps them
  sfx("chest"); confetti(90); show("s-surprise");
  if (horn) setTimeout(() => { if (screen === "s-surprise" && suItem === q) sfx("honk-" + q.id); }, 700);   // after the gift's own sound
}
$("su-wear").onclick = () => { if (suItem?.kind === "hat") { if (S.hat !== suItem.id) wearHat(S, suItem.id); save(); sfx("buy"); show("s-result"); return; } if (suItem?.kind === "horn") { useHorn(suItem.id); sfx("horn"); show("s-result"); return; } const w = suItem && wearSurprise(S.look[S.car], suItem); if (w) { S.look[S.car] = w; save(); } sfx("buy"); show("s-result"); };
$("su-ok").onclick = () => { sfx("click"); show("s-result"); };
/* 🎩 v1.60 hats (the rules in src/hats.js). The dare of a race that is about to start, in races and cup races */
let raceDare = null, dareShown = "", dareNext = null;   // dareShown: the last dare whose card was seen, so a second try starts at once
function dareOf(track) {
  if (dareNext && run.kind === "race") return dareNext;   // a check asked for one (window.__td)
  if (run.kind !== "race" && run.kind !== "cup" || crazyOf(track)) return null;
  const rare = rareFor(track, S); return dareFor(track, S, { rare, treasure: treasureFor(track, S, rare), week: weekRivalRace(S, run.kind) });
}
function openDare(d, track) {
  const cv = $("da-pic"), cx = cv.getContext("2d"), W = cv.width, H = cv.height, r = RIVALS[d.i]; cx.clearRect(0, 0, W, H);
  drawCar(cx, W * 0.24, H - 8, 150, { ...r, hat: d.hat }, { t: 0 });
  drawCar(cx, W * 0.78, H - 8, 150, { ...rideOf(CARS.find(c => c.id === S.car)), dirt: 0, hat: d.hat }, { t: 0 });
  cx.beginPath(); cx.moveTo(W * 0.46, H * 0.56); cx.lineTo(W * 0.52, H * 0.56); cx.lineTo(W * 0.52, H * 0.44); cx.lineTo(W * 0.575, H * 0.63); cx.lineTo(W * 0.52, H * 0.82); cx.lineTo(W * 0.52, H * 0.7); cx.lineTo(W * 0.46, H * 0.7); cx.closePath();
  cx.lineJoin = "round"; cx.lineWidth = 8; cx.strokeStyle = "#10142a"; cx.stroke(); cx.fillStyle = "#ffd400"; cx.fill();
  $("da-say").textContent = `Beat ${r.name}!`; $("da-go").onclick = () => { sfx("click"); startRace(track); };
  sfx("chest"); show("s-dare");
}
/* v1.61 crazy races (the rules in src/crazy.js), in plain races only. crazyShown: the race whose card was seen, so starting it again after a pause shows no second card */
let raceCrazy = null, crazyShown = "", crazyNext = null;   // crazyNext: a check asked for one (window.__td)
const crazyId = (id, track) => [id, track.id, S.races].join();
function crazyOf(track) {
  if (run.kind !== "race" || dareNext) return null; if (crazyNext) return crazyNext;
  const rare = rareFor(track, S); return crazyFor(track, S, runDiff(), { rare, treasure: treasureFor(track, S, rare) });
}
function openCrazy(id, track) {
  const cv = $("cz-pic"), q = drawTwist(cv.getContext("2d"), cv.width, cv.height, id, { ...rideOf(CARS.find(c => c.id === S.car)), dirt: 0 }, RIVALS, { car: drawCar, coin: drawCoin, box: drawBox, scene: (cx, W, H, sky, look, half) => drawScene(cx, W, H, sky, THEMES[look], half), tar: look => THEMES[look].road[0], road: track.pal?.[0], tank: turboTank }, track.world);
  $("cz-name").textContent = q.name; $("cz-say").textContent = q.say;
  $("cz-go").onclick = () => { sfx("click"); crazyShown = crazyId(id, track); startRace(track); };
  $("cz-no").onclick = () => { sfx("click"); crazyNo(S); crazyNext = null; save(); startRace(track); };   // the same race without it, and the next one comes some races later
  sfx("chest"); show("s-crazy");
}
/* the rival kept its hat: its happy face with the hat on */
function paintDareRow(d) {
  $("r-dare").hidden = !d; if (!d) return;
  const cv = $("r-dare-face"), cx = cv.getContext("2d"); cx.clearRect(0, 0, 96, 112); drawFace(cx, 48, 76, 32, "happy", RIVALS[d.i]); drawHat(cx, 48, 52, 52, d.hat, 0);
  $("r-dare-say").textContent = `${RIVALS[d.i].name} keeps the hat!`;
}
const hatPic = (cv, id) => { const cx = cv.getContext("2d"); cx.clearRect(0, 0, cv.width, cv.height); drawHat(cx, cv.width / 2, cv.height * 0.95, cv.width * 0.92, id, 0); };
function paintHatBtn() { if (S.hats.length) hatPic($("g-hat").firstElementChild, S.hat || S.hats[0]); }
/* the card with all the hats: the player's own to tap, and a gift for each one still to win */
function paintHats() {
  $("ht-grid").innerHTML = HATS.map(h => S.hats.includes(h.id) ? `<button class="hn ht${h.id === S.hat ? " on" : ""}" data-hat="${h.id}" aria-label="${h.name}"><canvas width="96" height="96"></canvas></button>` : `<span class="hn ht far">${h.ice && buildingOpen(S, "icecream") || h.fish && worldOpen(S, "ocean") || h.chick && worldOpen(S, "glacier") || h.bear && worldOpen(S, "toy") ? `<canvas width="96" height="96" data-far="${h.id}"></canvas>` : "<b>?</b>"}</span>`).join("");   // 🍦 🐠 🐧 the shop and the jobs' tabs show their hats, so they are no secret here
  for (const b of $("ht-grid").querySelectorAll("[data-hat]")) hatPic(b.firstElementChild, b.dataset.hat); for (const c of $("ht-grid").querySelectorAll("[data-far]")) hatPic(c, c.dataset.far);
  paintHatBtn();
}
$("g-hat").onclick = () => { sfx("click"); paintHats(); show("s-hats"); };
$("ht-grid").addEventListener("click", e => { const b = e.target.closest("[data-hat]"); if (!b || !wearHat(S, b.dataset.hat)) return; save(); sfx(S.hat ? "buy" : "click"); buzz(15); paintHats(); });
$("ht-ok").onclick = () => { sfx("click"); show("s-garage"); };
/* 📯 v1.56 the horn the player picked: its sound, and its picture on the race's horn button and the Garage's */
function paintHorn() { const h = hornOf(S.horn); setHorn(h.id); $("btn-horn").textContent = h.icon; $("g-horn").innerHTML = h.icon + (h.id === "classic" ? "" : "<small>📯</small>"); }   // the Garage's has a little 📯 on it: a duck alone read as a pet
function useHorn(id) { if (!S.horns.includes(id)) return; S.horn = id; save(); paintHorn(); }
/* the card with all the horns: the player's own to tap, and a gift for each one still to find */
function paintHorns() {
  $("hn-grid").innerHTML = MY_HORNS.map(h => S.horns.includes(h.id) ? `<button class="hn${h.id === S.horn ? " on" : ""}" data-horn="${h.id}"><i>${h.icon}</i><b>${h.name}</b></button>` : `<span class="hn far"><i>🎁</i><b>?</b></span>`).join("");
}
$("g-horn").onclick = () => { sfx("horn"); paintHorns(); show("s-horns"); };
$("hn-grid").addEventListener("click", e => { const b = e.target.closest("[data-horn]"); if (!b) return; useHorn(b.dataset.horn); sfx("horn"); buzz(15); paintHorns(); });
$("hn-ok").onclick = () => { sfx("click"); show("s-garage"); garage.render(); };
$("btn-again").onclick = () => { sfx("click"); run = lastRun ? { ...lastRun } : RACE(); startRace(currentTrack); };
$("btn-next").onclick = () => {
  sfx("click");
  if (run.kind === "cup") { if (run.i < 2) { run.i++; startRace(TRACKS.find(t => t.id === run.cup.tracks[run.i])); } else showCupEnd(); return; }
  if (nextRun) { nextRun(); return; }
  if (nextTrack) { run = RACE(); startRace(nextTrack); }
};
$("btn-home").onclick = () => { sfx("click"); if (run.kind === "cup" && run.i >= 2) { showCupEnd(); return; } run = RACE(); menuDemo(); show("s-hub"); };

/* ---------- daily gift ---------- */
const giftReady = () => S.lastGift !== dayKey(new Date());
const giftInfo = () => giftFor(S, dayKey(new Date()), yesterdayKey());
function openGift() {
  const ready = giftReady();
  $("s-gift").classList.toggle("later", !ready);
  if (ready) {
    const g = giftInfo();
    $("gift-icon").textContent = "🎁"; $("gift-head").textContent = "Free Gift!";
    $("gift-day").textContent = `Day ${g.streak}` + (g.streak > 1 ? " in a row! 🔥" : "");
    $("gift-amt").textContent = g.amount; $("gift-take").textContent = "Collect!";
    show("s-gift"); sfx("chest"); return;
  }
  // today's gift is already opened: show tomorrow's so he knows to come back
  const next = REWARDS.gift((S.giftStreak || 0) + 1);
  $("gift-icon").textContent = "💤"; $("gift-head").textContent = "Come back tomorrow!";
  $("gift-day").textContent = `Tomorrow: Day ${(S.giftStreak || 0) + 1} 🔥`;
  $("gift-amt").textContent = next; $("gift-take").textContent = "OK!";
  show("s-gift"); sfx("click");
}
$("gift-take").onclick = () => {
  if (!giftReady()) { show("s-hub"); return; }
  const g = claimGift(S, dayKey(new Date()), yesterdayKey());
  const r = $("gift-take").getBoundingClientRect();
  save(); refreshCoins(); coinBurst(r.left + r.width / 2, r.top); chipToast(g.chip);
  sfx("buy"); confetti(90);
  show("s-hub");
};

/* ---------- trophy room + goals ---------- */
const claimable = () => GOALS.filter(g => shown(g) && !S.claimed.includes(g.id) && g.have(S) >= g.goal);
function openTrophies() {
  $("shelf").innerHTML = bookBtn() + TRACKS.filter(shown).map(t => { const b = Math.min(...DIFFS.map(d => S.bestD[t.id + ":" + d.id] || 99)) < 99 ? Math.min(...DIFFS.map(d => S.bestD[t.id + ":" + d.id] || 99)) : 0; return `<div class="${b ? "" : "none"}"><b>${b ? (MEDAL[b] || "🏁") : "🏆"}</b>${t.icon} ${t.name}</div>`; }).join("");
  const rank = g => S.claimed.includes(g.id) ? 2 : g.have(S) >= g.goal ? 0 : 1;
  const list = GOALS.filter(shown).sort((a, b) => rank(a) - rank(b));
  $("goals").innerHTML = list.map(g => {
    const have = Math.min(g.goal, g.have(S)), done = S.claimed.includes(g.id), ready = !done && have >= g.goal;
    return `<div class="goal ${ready ? "ready" : done ? "done" : ""}"><span class="gi">${g.icon}</span>
      <div class="gm"><b>${g.name}</b><div class="bar"><i style="width:${Math.round(100 * have / g.goal)}%"></i></div><small>${have} / ${g.goal}</small></div>
      ${ready ? `<button data-goal="${g.id}">🪙 ${g.reward}</button>` : `<span class="gp">${done ? "✔ Got it" : `<small>🎁</small> 🪙${g.reward}`}</span>`}</div>`;
  }).join("");
  paintAlbum(); $("al-big").hidden = true; $("al-tip").hidden = true; $("bk").hidden = true; $("bk-tip").hidden = true;
  show("s-trophies");
  if (album.length && !tipSeen("album")) openAlbumTip();
  else if (S.book.got.length && !tipSeen("book")) openBookTip();
}
/* 📖 v1.38 the sticker book (the rules in src/book.js): it sits on top of the trophy shelf with its newest stickers on
   its cover and how many of all, and glows while it holds stickers found since it was last opened. A tap opens it: a
   row for each kind of sticker, the found ones in color, the rest as gray shapes. The first time the room has a
   sticker, a picture card says what it is. */
const bookBtn = () => { const c = bookCount(S, shown); return `<button class="book-tile${S.book.fresh.length ? " glow" : ""}" id="book-btn" aria-label="Sticker book">${bookTile(S, shown, c.have, c.all)}</button>`; };
function openBook() {
  $("bk-rows").innerHTML = bookPages(S, shown); $("bk-name").textContent = "";
  const rows = $("bk-rows"); $("bk").hidden = false; rows.scrollTop = 0;
  // v1.57 it opens at its top, or at the newest sticker when that one is below the fold (a treasure on a phone popped on where nobody saw it)
  const last = rows.querySelector(`[data-bk="${S.book.fresh.at(-1)}"]`), box = rows.getBoundingClientRect(), at = last && last.getBoundingClientRect();
  if (at && at.bottom > box.bottom) rows.scrollTop = at.top - box.top - box.height / 2 + at.height / 2;
  if (S.book.fresh.length) { S.book.fresh = []; save(); }   // they pop on now, and the book stops glowing
}
function openBookTip() {
  const rows = [["See new things, get stickers", "find"], ["Find them all!", "all"]];
  $("bkt-rows").innerHTML = rows.map(([w]) => `<div class="tr-row"><canvas width="160" height="110"></canvas><div><b data-say>${w}</b></div></div>`).join("");
  rows.forEach(([, kind], i) => { const cv = $("bkt-rows").children[i].querySelector("canvas"); drawBookTip(cv.getContext("2d"), cv.width, cv.height, kind); });
  markTip("book"); sfx("chest"); $("bk-tip").hidden = false;
}
$("shelf").addEventListener("click", e => { if (!e.target.closest("#book-btn")) return; sfx("click"); openBook(); });
$("bk-rows").addEventListener("click", e => {
  const b = e.target.closest("[data-bk]"); if (!b) return;
  sfx("click"); $("bk-name").textContent = sticker(b.dataset.bk)?.name || "";
  b.classList.remove("wiggle"); void b.offsetWidth; b.classList.add("wiggle");
});
$("bk-close").onclick = () => { sfx("click"); $("bk").hidden = true; const top = $("shelf").scrollTop; $("shelf").innerHTML = bookBtn() + $("shelf").innerHTML.replace(/^<button class="book-tile[\s\S]*?<\/button>/, ""); $("shelf").scrollTop = top; };
// after the first card the book it told about glows until it is opened (on a phone the card covered it)
$("bkt-ok").onclick = () => { sfx("click"); $("bk-tip").hidden = true; $("book-btn")?.classList.add("glow"); };
/* 📖 the stickers a race just found pop up beside the result card for a moment (never over it) */
let popT = 0;
function stickerPop(ids) {
  const el = $("sticker-pop"); clearTimeout(popT);
  if (!ids.length) { el.hidden = true; return; }
  $("sp-row").innerHTML = ids.slice(0, 4).map(id => `<span class="sp-stick">${sticker(id).icon}</span>`).join("");
  el.classList.toggle("many", ids.length > 1); el.hidden = false; placePop();
  setTimeout(placePop, 60); setTimeout(() => sfx("chest"), 500);
  popT = setTimeout(() => { el.hidden = true; }, 5000);
}
// where it goes: beside the open card, in the widest free space (left of it on a wide screen, below or above it on an
// upright one); measured once when it shows, never in the frame loop. Both boxes are read as laid out (offset sizes,
// which leave out transforms): the card pops in scaled down, and read mid-pop it looked narrow enough to sit beside
// on an upright tablet, and the pop landed over it.
const laidOut = el => { let x = 0, y = 0; for (let e = el; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { left: x, top: y, right: x + el.offsetWidth, bottom: y + el.offsetHeight, width: el.offsetWidth, height: el.offsetHeight }; };
function placePop() {
  const el = $("sticker-pop"); if (el.hidden) return;
  const card = [...document.querySelectorAll(".screen:not([hidden]) .card")].find(c => c.offsetWidth > 0);
  const p = { width: el.offsetWidth, height: el.offsetHeight }, W = innerWidth, H = innerHeight;
  let x = 12, y = (H - p.height) / 2;
  if (card) {
    const c = laidOut(card);
    if (c.left >= p.width + 16) { x = (c.left - p.width) / 2; y = (H - p.height) / 2; }
    else if (H - c.bottom >= p.height + 12) { x = (W - p.width) / 2; y = c.bottom + (H - c.bottom - p.height) / 2; }
    else if (c.top >= p.height + 12) { x = (W - p.width) / 2; y = (c.top - p.height) / 2; }
    else { x = Math.max(4, c.left - p.width * 0.4); y = Math.max(4, c.top - p.height * 0.4); }
  }
  el.style.left = Math.round(x) + "px"; el.style.top = Math.round(y) + "px";
}
/* 📸 v1.37 the photo album (the rules in src/album.js): the last 12 pictures 📸 took hang on a wall in the Trophy Room,
   newest first, kept under turbodash.photos (never in the save). A tap opens one big, and ◀ ▶ step through them. The
   first time the wall has a picture, a picture card says what it is. */
const STORE = (() => { try { return localStorage; } catch (e) { return null; } })();
let album = loadAlbum(STORE), albumAt = 0;
function keepPhoto(e) {
  album = addPhoto(loadAlbum(STORE), e);
  const kept = storeAlbum(STORE, album);
  if (kept) album = album.slice(0, kept);   // a full device keeps the newest that fit (none kept: this visit still shows them)
}
function paintAlbum() {
  const el = $("album"); $("album-wrap").hidden = !album.length;
  el.innerHTML = album.map((p, i) => `<button class="al-frame" data-al="${i}" aria-label="Picture ${i + 1}"><img src="${p.src}" alt=""></button>`).join("");   // v1.37 read: no 📸 sign before them (it is the race's camera button, and read as one here)
  el.scrollLeft = 0; $("album-wrap").classList.remove("glow"); requestAnimationFrame(albumArrows);
}
function openAlbumTip() {
  const rows = [["Your pictures hang here", "wall"], ["Tap one to see it big", "big"]];
  $("alt-rows").innerHTML = rows.map(([w]) => `<div class="tr-row"><canvas width="160" height="110"></canvas><div><b data-say>${w}</b></div></div>`).join("");
  const img = new Image();
  img.onload = () => rows.forEach(([, kind], i) => { const cv = $("alt-rows").children[i].querySelector("canvas"); drawAlbumTip(cv.getContext("2d"), cv.width, cv.height, kind, img); });
  img.src = album[0].src;
  markTip("album"); sfx("chest"); $("al-tip").hidden = false;
}
function openBig(i) {
  albumAt = Math.max(0, Math.min(album.length - 1, i));
  $("al-img").src = album[albumAt].src;
  $("al-prev").classList.toggle("gone", albumAt === 0); $("al-next").classList.toggle("gone", albumAt >= album.length - 1);
  $("al-dots").innerHTML = album.map((p, i) => `<i class="${i === albumAt ? "on" : ""}"></i>`).join("");   // which picture, of how many
  $("al-big").hidden = false;
}
$("album").addEventListener("click", e => { const b = e.target.closest("[data-al]"); if (!b) return; sfx("click"); $("album-wrap").classList.remove("glow"); openBig(+b.dataset.al); });
// ◀ ▶ on the wall's edges when pictures are off to that side, as on Main Street (v1.37 read: on an upright phone four
// pictures filled the wall exactly, and nothing said there were more)
// They sit at the wall's two ends, beside the pictures, and keep their place when there is nothing that way.
function albumArrows() { const w = $("album"), max = w.scrollWidth - w.clientWidth; $("al-less").classList.toggle("gone", w.scrollLeft < 10); $("al-more").classList.toggle("gone", max < 10 || w.scrollLeft > max - 10); }
$("album").addEventListener("scroll", albumArrows, { passive: true });
$("al-less").onclick = () => { sfx("click"); $("album").scrollBy({ left: -$("album").clientWidth * 0.7, behavior: "smooth" }); };
$("al-more").onclick = () => { sfx("click"); $("album").scrollBy({ left: $("album").clientWidth * 0.7, behavior: "smooth" }); };
$("al-prev").onclick = () => { sfx("click"); openBig(albumAt - 1); };
$("al-next").onclick = () => { sfx("click"); openBig(albumAt + 1); };
$("al-close").onclick = () => { sfx("click"); $("al-big").hidden = true; };
// after the first card, the wall it told about glows a moment (on a phone the card covered it)
$("alt-ok").onclick = () => { sfx("click"); $("al-tip").hidden = true; $("album-wrap").classList.add("glow"); };
$("goals").addEventListener("click", e => {
  const b = e.target.closest("[data-goal]"); if (!b) return;
  const g = GOALS.find(x => x.id === b.dataset.goal);
  if (S.claimed.includes(g.id)) { sfx("click"); return; }
  if (g.have(S) < g.goal) { sfx("nope"); return; }
  S.claimed.push(g.id);
  const r = b.getBoundingClientRect();
  earn(g.reward, r.left + r.width / 2, r.top + r.height / 2);
  sfx("chest"); confetti(70);
  const top = $("goals").scrollTop; openTrophies(); $("goals").scrollTop = top;
});

/* ---------- racer rank: all four fronts must be full ---------- */
const frontsNow = () => { const need = rankNeeds(S.rank, S); return FRONTS.map(f => ({ ...f, have: f.have(S), need: need[f.id] })); };
const rankReady = () => S.rank < rankCap() && frontsNow().every(f => f.have >= f.need);
function openRank(want = null) {
  const fr = rankGauges(S), ready = rankReady(), maxed = S.rank >= rankCap();
  $("rk-num").textContent = S.rank; $("rk-title").textContent = rankTitle(S.rank);
  const un = rankUnlock(S.rank + 1);
  $("rk-next").textContent = maxed ? (DEVICE.no3d ? "Top rank for now!" : "Top rank for now! More ranks are coming.") : rankLine(S, un, want, ready);
  if (!maxed && un && $("rk-next").textContent.includes(un.icon)) $("rk-next").innerHTML = $("rk-next").innerHTML.replace(un.icon, `<i class="rk-pic">${un.icon}</i>`);   // v1.68 on a light sign: the panda's black ears were lost on the dark room, and it read as a skull
  const todo = fr.filter(f => !f.full);   // gauges still to fill (a 0 / 0 gauge is already full, and at the cap all are)
  const lowest = todo.length ? todo.reduce((a, f) => (f.have / f.need < a.have / a.need ? f : a)) : null;
  $("fronts").innerHTML = fr.filter(f => maxed || f.need > 0).map(f => `<button class="front ${f.full ? "full" : f === lowest ? "behind" : ""}" data-front="${f.id}"><div class="fi">${f.icon}</div><b>${f.name}</b>
      <div class="gauge"><i style="width:${f.pct}%"></i></div><small>${f.label}</small><i class="fgo">▶</i></button>`).join("");   // v1.55: a bar with nothing to fill yet is not shown (Research said 0 / 0 before the Lab opens)
  $("rk-up").hidden = !ready;
  $("rk-hint").textContent = ready || maxed || !lowest ? "" : (lowest.id === "wins" ? `🏁 ${winsHint(lowest.have, lowest.need)}` : `${lowest.icon} ${lowest.hint}`) + " ▶";
  $("rk-hint").dataset.front = lowest?.id || "";
  show("s-rank");
}
/* 👆 v1.55 a bar, or the hint above them, goes to the place that fills it */
const FRONT_GO = { wins: () => { raceTab = "races"; openTracks(); }, trophies: () => openTrophies(), garage: () => openGarage(), research: () => openLab() };
$("s-rank").addEventListener("click", e => { const go = FRONT_GO[e.target.closest("[data-front]")?.dataset.front]; if (go) { sfx("click"); go(); } });
$("rk-up").onclick = () => {
  if (!rankReady()) return;
  const { coins: reward, chip: gotChip } = rankUp(S, dayKey(new Date()), rankTitle(S.rank + 1));
  save(); chipToast(gotChip);
  $("ru-num").textContent = S.rank; $("ru-title").textContent = `You are a ${rankTitle(S.rank)}!`;
  const un = rankUnlock(S.rank);
  $("ru-unlock").textContent = un ? `${un.icon} ${un.text} unlocked!` : "";
  $("ru-coins").textContent = reward;
  show("s-rankup"); sfx("win"); confetti(180);
};
$("ru-take").onclick = () => { sfx("buy"); refreshCoins(); openRank(); };
$("rank-pill").onclick = () => { sfx("click"); openRank(); };

/* ---------- 🚦 School (Math Laps and Word Laps) ---------- */
const COACH = () => ["Hi " + who() + "! Ready for a lap?", "Math makes great drivers!", "Buckle up, let's learn!", "You're a math racer, " + who() + "!", "Reading makes great drivers too!", "You can do it, " + who() + "!"];
function openSchool() {
  { const L = COACH(); $("coach-say").textContent = L[Math.floor(Math.random() * L.length)]; }
  paintSchool(); show("s-school");
}
/* 📚 the Good Student bonus: each lap adds +10% race coins (+20% if perfect) for 30 minutes; they stack */
const minsLeft = until => Math.max(1, Math.ceil((until - Date.now()) / 60000));
function paintSchool() {
  const now = Date.now(), pct = goodStudentPct(S, now), boosts = activeBoosts(S, now).sort((a, b) => a.until - b.until);
  const left = bonusLeft(S, dayKey(new Date())), laps = lapsDone(S), need = GOOD_STUDENT.patrolLaps;
  $("gs-panel").innerHTML = `<div class="gs-big ${pct ? "on" : ""}"><b>${pct ? "+" + pct + "%" : "No bonus yet"}</b><small>${pct ? "more coins from every race" : "Do a lap. Get more coins!"}</small></div>
    <div class="gs-list">${boosts.map(b => `<span>📚 +${b.p}% <small>${minsLeft(b.until)} min</small></span>`).join("")}</div>
    ${left === 0 ? `<div class="gs-done">That's all the bonuses for today. Great work, ${who()}!</div>` : ""}
    ${S.owned.includes("patrol") ? "" : `<div class="gs-patrol">🚓 <div class="bar"><i style="width:${Math.min(100, Math.round(100 * laps / need))}%"></i></div><small>${Math.min(laps, need)} / ${need} laps</small></div>`}`;
}
// grown-up settings for the Math School (behind the grown-up check)
$("sch-log").onclick = () => { sfx("click"); grownUp("s-school", openLog); };
const lapsToday = () => LAPS.map(a => lapOf(S, a, dayKey(new Date()))).filter(Boolean);
function openLog() { paintLog(); show("s-log"); }
function paintLog() {
  const sc = S.school, m = sc.math, w = sc.word, today = lapsToday(), pct = x => x.right + x.wrong ? Math.round(100 * x.right / (x.right + x.wrong)) : 0;
  const qs = today.reduce((n, e) => n + e.m, 0), ts = today.reduce((n, e) => n + e.t, 0);
  $("log-today").textContent = `Today: ${qs} questions and +${ts * GOOD_STUDENT.pct}% of bonus earned${sc.capT ? ` (most +${sc.capT * GOOD_STUDENT.pct}%)` : ""}. All time: ${m.laps} Math Laps (${pct(m)}% right), ${w.laps} Word Laps (${pct(w)}% right).`;
  $("log-lvl").innerHTML = [["add10", "Adding to 10"], ["10", "+ and − to 10"], ["20", "+ and − to 20"]].map(([v, l]) => `<button data-lvl="${v}" class="${sc.mathMax === v ? "on" : ""}">${l}</button>`).join("");
  $("log-wlvl").innerHTML = [["3", "3 letters"], ["4", "4 letters"], ["5", "Longer words"]].map(([v, l]) => `<button data-wlvl="${v}" class="${sc.wordMax === v ? "on" : ""}">${l}</button>`).join("");
  $("log-cap").innerHTML = MATH_CAPS.map(n => `<button data-cap="${n}" class="${sc.capT === n ? "on" : ""}">${n ? "+" + n * GOOD_STUDENT.pct + "%" : "No limit"}</button>`).join("");
  const name = id => id === "math" ? { icon: "🧮", name: "Math Laps" } : id === "word" ? { icon: "📚", name: "Word Laps" } : ACTIVITIES.find(a => a.id === id);
  $("log-hist").innerHTML = sc.log.slice(0, 12).map(e => `<span>${e.d.slice(5)}</span><span>${name(e.a)?.icon || ""} ${name(e.a)?.name || ""}</span><span>${e.m} ${LAPS.includes(e.a) ? "questions" : "min"}</span><span>${LAPS.includes(e.a) ? "+" + e.t * GOOD_STUDENT.pct + "%" : "🎟️ " + e.t}</span>`).join("");
}
$("s-log").addEventListener("click", e => {
  const v = e.target.closest("[data-lvl]"), c = e.target.closest("[data-cap]"), wv = e.target.closest("[data-wlvl]");
  if (v) { S.school.mathMax = v.dataset.lvl; S.school.math.lv = Math.min(S.school.math.lv, MATH_LEVELS[v.dataset.lvl]); save(); }
  if (wv) { S.school.wordMax = wv.dataset.wlvl; S.school.word.lv = Math.min(S.school.word.lv, WORD_LEVELS[wv.dataset.wlvl]); save(); }
  if (c) { S.school.capT = +c.dataset.cap; save(); }
  if (v || c || wv) { sfx("click"); paintLog(); }
});
$("log-back").onclick = () => { sfx("click"); back(); };

/* ---------- 🧮 Math Lap: 5 questions with pictures to count; every lap adds a Good Student bonus ---------- */
const MATH_PICS = ["🚗", "🚙", "🪙", "⭐", "🍎", "🦆", "🎈", "🍪"];
let mqSeen = new Set(), mq = null, mqN = 0, mqMiss = 0, mqFirst = true, mqLock = false, mqPic = "🚗";
function openMath() { mqSeen = new Set(); mqN = 0; mqMiss = 0; mqPic = MATH_PICS[Math.floor(Math.random() * MATH_PICS.length)]; $("s-math").classList.remove("finished"); $("math-done").hidden = true; nextMath(); show("s-math"); }
const lapTrack = (n, total) => Array.from({ length: total }, (_, i) => `<i class="${i < n ? "done" : i === n ? "car" : ""}">${i < n ? "⭐" : i === n ? "🏎️" : "⚪"}</i>`).join("") + `<i class="done">${n >= total ? "🏎️" : "🏁"}</i>`;
function paintLap() { $("math-lap").innerHTML = lapTrack(mqN, MATH_LAP); }
function nextMath(force) {
  const m = S.school.math, top = MATH_LEVELS[S.school.mathMax] || 3;
  let q = force; if (!q) for (let k = 0; k < 30; k++) { q = mathQuestion(Math.min(m.lv, top)); if (!mqSeen.has(q.a + q.op + q.b)) break; }   // no repeats in a lap
  mqSeen.add(q.a + q.op + q.b);
  mq = q; mqFirst = true; mqLock = false; paintLap();
  const grp = (n, gone = 0) => `<div class="grp">${Array.from({ length: n }, (_, i) => `<span class="${i >= n - gone ? "gone" : ""}">${mqPic}</span>`).join("")}</div>`;
  $("math-pics").hidden = q.a > 10 || q.b > 10;
  $("math-pics").innerHTML = q.a > 10 || q.b > 10 ? "" : q.op === "+" ? grp(q.a) + `<span class="op">+</span>` + grp(q.b) : grp(q.a, q.b);
  $("math-q").textContent = `${q.a} ${q.op === "+" ? "+" : "−"} ${q.b} = ?`;
  $("math-ans").innerHTML = mathChoices(q.ans).map(n => `<button data-n="${n}">${n}</button>`).join("");
}
$("math-ans").addEventListener("click", e => {
  const b = e.target.closest("[data-n]"); if (!b || mqLock || b.classList.contains("no")) return;
  const m = S.school.math;
  if (+b.dataset.n !== mq.ans) {
    sfx("nope"); b.classList.add("no"); mqMiss++; m.wrong++; mqFirst = false;
    const g = $("math-ans"); g.classList.remove("shake"); void g.offsetWidth; g.classList.add("shake"); save(); return;
  }
  mqLock = true; b.classList.add("yes"); sfx("coin"); m.right++; mqN++;
  $("math-q").textContent = `${mq.a} ${mq.op === "+" ? "+" : "−"} ${mq.b} = ${mq.ans}`; paintLap();
  // the lap counts the moment the last answer is right (leaving during the little pause can't lose it)
  const done = mqN >= MATH_LAP && creditMath();
  setTimeout(() => { if (screen !== "s-math") return; if (!done) nextMath(); else if (mqN >= MATH_LAP) showMathDone(done); }, 750);
});
function finishLap() { showMathDone(creditMath()); }
function creditMath() {
  const sc = S.school, m = sc.math, top = MATH_LEVELS[sc.mathMax] || 3, perfect = mqMiss === 0;
  m.laps++;
  // two perfect laps in a row move up a level; a lap with lots of tries moves back down
  m.p = perfect ? m.p + 1 : 0;
  if (m.p >= 2 && m.lv < top) { m.lv++; m.p = 0; } else if (mqMiss >= 4 && m.lv > 1) m.lv--;
  return lapCredit("math", perfect, MATH_LAP);
}
function showMathDone(res) { lapShow(res, "math-win", "Great math"); $("s-math").classList.add("finished"); $("math-done").hidden = false; }
/* a finished lap: the bonus and the School Resource Officer car after 20 laps (saved at once), then the message */
function lapCredit(kind, perfect, questions) {
  const { pct } = lapBonus(S, kind, perfect, questions, dayKey(new Date()), Date.now()), total = goodStudentPct(S, Date.now());
  const car = lapsDone(S) >= GOOD_STUDENT.patrolLaps && grantCar(S, "patrol");
  if (car) museumAdd("🚓", "Earned the School Resource Officer car at the School");
  save();
  return { pct, total, car, perfect };
}
function lapShow({ pct, total, car, perfect }, winId, praise) {
  $(winId).innerHTML = pct ? `${perfect ? "🌟 Perfect lap!" : "🏁 Lap done!"} +${pct}% 🪙<small>${perfect ? "No mistakes, " + who() + "!" : praise + ", " + who() + "!"} Races pay +${total}% coins for ${GOOD_STUDENT.mins} minutes.</small>`
    : `🏁 Lap done!<small>That's all the bonuses for today. Great practice, ${who()}!</small>`;
  sfx(pct ? "win" : "buy"); confetti(pct ? 120 : 50);
  if (car) setTimeout(() => { toast("🚓 You earned the School Resource Officer car!"); sfx("win"); confetti(160); }, 1800);
}
$("sch-math").onclick = () => { sfx("click"); openMath(); };
$("math-again").onclick = () => { sfx("click"); openMath(); };
$("math-school").onclick = () => { sfx("click"); paintSchool(); show("s-school"); };
$("math-back").onclick = () => { sfx("click"); back(); };

/* ---------- 📚 Word Lap at the School: match words and pictures; every lap adds a Good Student bonus ----------
   Half the questions show a picture (tap its word), half show a word (tap its picture). Same bonus and daily
   limit as a Math Lap; two perfect laps move up a level (3-letter words, then look-alike words, 4 letters, longer). */
let wqSeen = new Set(), wq = null, wqN = 0, wqMiss = 0, wqLock = false;
function openWord() { wqSeen = new Set(); wqN = 0; wqMiss = 0; $("s-word").classList.remove("finished"); $("word-done").hidden = true; nextWord(); show("s-word"); }
function nextWord(force) {
  const w = S.school.word, top = WORD_LEVELS[S.school.wordMax] || 4;
  const q = force || wordQuestion(Math.min(w.lv, top), Math.random, wqSeen);
  wqSeen.add(q.w); wq = q; wqLock = false; $("word-lap").innerHTML = lapTrack(wqN, WORD_LAP);
  const pic = q.mode === "pic";
  $("word-ask").textContent = pic ? "Which word is it?" : "Which picture is it?";
  $("word-show").className = "word-show " + (pic ? "is-pic" : "is-word");
  $("word-show").textContent = pic ? q.pic : q.w;
  $("word-ans").className = "math-ans word-ans " + (pic ? "words" : "pics");
  $("word-ans").innerHTML = q.choices.map(c => `<button data-w="${c.w}">${pic ? c.w : c.pic}</button>`).join("");
}
$("word-ans").addEventListener("click", e => {
  const b = e.target.closest("[data-w]"); if (!b || wqLock || b.classList.contains("no")) return;
  const w = S.school.word;
  if (b.dataset.w !== wq.w) {
    sfx("nope"); b.classList.add("no"); wqMiss++; w.wrong++;
    const g = $("word-ans"); g.classList.remove("shake"); void g.offsetWidth; g.classList.add("shake"); save(); return;
  }
  wqLock = true; b.classList.add("yes"); sfx("coin"); w.right++; wqN++;
  $("word-show").className = "word-show is-both"; $("word-show").textContent = wq.pic + " " + wq.w; $("word-lap").innerHTML = lapTrack(wqN, WORD_LAP);
  const done = wqN >= WORD_LAP && creditWord();
  setTimeout(() => { if (screen !== "s-word") return; if (!done) nextWord(); else if (wqN >= WORD_LAP) showWordDone(done); }, 900);
});
function finishWord() { showWordDone(creditWord()); }
function creditWord() {
  const sc = S.school, w = sc.word, top = WORD_LEVELS[sc.wordMax] || 4, perfect = wqMiss === 0;
  w.laps++;
  w.p = perfect ? w.p + 1 : 0;
  if (w.p >= 2 && w.lv < top) { w.lv++; w.p = 0; } else if (wqMiss >= 4 && w.lv > 1) w.lv--;
  return lapCredit("word", perfect, WORD_LAP);
}
function showWordDone(res) { lapShow(res, "word-win", "Great reading"); $("s-word").classList.add("finished"); $("word-done").hidden = false; }
$("sch-word").onclick = () => { sfx("click"); openWord(); };
$("word-again").onclick = () => { sfx("click"); openWord(); };
$("word-school").onclick = () => { sfx("click"); paintSchool(); show("s-school"); };
$("word-back").onclick = () => { sfx("click"); back(); };

/* ---------- 🏦 Piqua National Bank ---------- */
function bankTick() { const paid = bankSettle(S.bank, S.rank); if (paid) { S.bank.news += paid; S.stats.coinsEarned += paid; save(); } }
const big = n => Math.round(n).toLocaleString("en-US");
function waitText(ms) { const m = Math.max(1, Math.ceil(ms / 60000)), h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : `${m} min`; }
function openBank() { bankTick(); paintBank(); show("s-bank"); if (S.bank.news) { sfx("chest"); confetti(90); } }
function paintBank() {
  const b = S.bank, cap = bankMax(S.rank), room = Math.max(0, cap - b.bal), pay = bankPayOn(b, S.rank);
  $("bk-bal").textContent = big(b.bal);
  $("bk-news").hidden = !b.news;
  if (b.news) { $("bk-news").innerHTML = `The bank paid you <b>+${big(b.news)} 🪙</b> while you were away!`; b.news = 0; save(); }
  $("bk-pay").innerHTML = b.bal ? (pay ? `<b>+${big(pay)} 🪙</b> on payday, in ${waitText(b.t + BANK_DAY - Date.now())}` : `New coins start earning at the next payday, in ${waitText(b.t + BANK_DAY - Date.now())}.`)
    : `Put coins in the bank. Every day it adds <b>7 for every 100</b>!`;
  $("bk-new").hidden = !(b.bal > b.low && pay);
  const ins = [100, 500, Math.min(S.coins, room)], outs = [100, 500, b.bal];
  $("bk-in").innerHTML = ins.map((n, i) => `<button data-in="${i}" ${n > 0 && n <= S.coins && n <= room ? "" : "disabled"}>${i === 2 ? "All I can" : "🪙 " + big(n)}</button>`).join("");
  $("bk-out").innerHTML = outs.map((n, i) => `<button data-out="${i}" ${n > 0 && n <= b.bal ? "" : "disabled"}>${i === 2 ? "All of it" : "🪙 " + big(n)}</button>`).join("");
  $("bk-cap").textContent = `of ${big(cap)}`;   // the limit lives on the vault plate; the total paid is in Parent Progress
}
$("s-bank").addEventListener("click", e => {
  const i = e.target.closest("[data-in]"), o = e.target.closest("[data-out]"); if (!i && !o) return;
  if ((i || o).disabled) return;
  const b = S.bank, room = Math.max(0, bankMax(S.rank) - b.bal);
  if (i) { const n = [100, 500, Math.min(S.coins, room)][+i.dataset.in]; if (!(n > 0) || n > S.coins || n > room) { sfx("nope"); return; } S.coins -= n; bankDeposit(b, n); sfx("buy"); }
  else { const n = bankWithdraw(b, [100, 500, b.bal][+o.dataset.out]); if (!n) { sfx("nope"); return; } S.coins += n; coinsSeen += n; sfx("coin"); }   // taking coins out isn't earning them
  save(); refreshCoins(); paintBank();
  const v = $("bk-bal"); v.classList.remove("bump"); void v.offsetWidth; v.classList.add("bump");
});

/* ---------- daily missions ---------- */
function openMissions() {
  const M = todaysMissions(dayKey(new Date()), unlocked);
  $("mis-list").innerHTML = M.list.map((m, i) => {
    const { icon, text } = missionText(m), ready = !m.claimed && m.have >= m.goal;
    return `<div class="mis ${ready ? "ready" : m.claimed ? "done" : ""}"><div class="mi">${icon}</div><b>${text}</b>
      <div class="bar"><i style="width:${Math.round(100 * m.have / m.goal)}%"></i></div><small>${m.have} / ${m.goal}</small>
      <button data-mis="${i}">${m.claimed ? "✔ Done" : "🪙 " + missionPay(S, m)}</button></div>`;
  }).join("");
  const all = M.list.every(m => m.claimed);
  const bonus = all && missionsBonus(S, M);
  if (bonus) { save(); chipToast(bonus.chip); refreshCoins(); confetti(140); sfx("win"); }
  $("mis-bonus").className = "mis-bonus " + (M.bonus ? "got" : "");
  $("mis-bonus").textContent = M.bonus ? "✔ All done today! New missions tomorrow." : `Finish all 3 → 🧠 Brain Chip + 🪙 ${REWARDS.missionsAll(S.rank)}`;
  show("s-missions");
}
$("mis-list").addEventListener("click", e => {
  const b = e.target.closest("[data-mis]"); if (!b) return;
  const m = S.missions.list[+b.dataset.mis];
  if (m.claimed) { sfx("click"); return; }
  if (m.have < m.goal) { sfx("nope"); return; }
  const r = b.getBoundingClientRect(), got = claimMission(S, m);
  save(); refreshCoins(); coinBurst(r.left + r.width / 2, r.top); sfx("chest"); void got;
  setTimeout(() => { if (screen === "s-missions") openMissions(); }, 350);
});

/* ---------- hub, garage, settings ---------- */
/* 🗺️ v1.68 from the Garage to where a car is won (carWay in src/ways.js says where) */
function goWay(way) {
  if (way.go === "tracks" || way.go === "coins") { raceTab = way.tab || "races"; goWorld(WORLDS.find(w => w.id === (way.world || S.world))); return; }
  sfx("click");
  if (way.go === "world") openPreview(way.world);
  else if (way.go === "rank") openRank({ what: way.what, rank: way.rank });
  else if (way.go === "school") openSchool();
  else show("s-hub");
}
const garage = createGarage({ $, sfx, spend, onWay: goWay, truckPic: () => truckPic(), celebrate: () => confetti(100), onCar: car => museumAdd("🚗", `Got the ${car.name}`), onPreview: w => openPreview(w), onTrait: car => openTraits(car), onPaint: car => openPainter(car),
  onPets: car => openPetTip(car), onPet: p => { museumAdd("🐾", `Got a ${p.name}`); addStickers(S, [petSticker(p.id)], shown); }, petsNew: () => !tipSeen("pets") || newPets().length > 0 });
/* 🐼 v1.52 the pets that came with a rank and were not looked at yet: the Garage's badge and its Pets tab glow until the tab opens */
const newPets = () => PETS.filter(p => p.rank && S.rank >= p.rank && !S.pets.includes(p.id) && !tipSeen("pet-" + p.id));
/* 🐾 v1.40 the Pets tab's first card: the pet rides on the car, and it cheers */
function openPetTip(car) {
  for (const p of newPets()) markTip("pet-" + p.id);
  if (tipSeen("pets")) return;
  const def = lookOf(S.owned.includes(car.id) ? car : CARS.find(c => c.id === S.car)), rows = [["Pick a pet", "pick"], ["It cheers for you", "cheer"]];
  $("pett-rows").innerHTML = rows.map(([w]) => `<div class="tr-row"><canvas width="160" height="110"></canvas><div><b data-say>${w}</b></div></div>`).join("");
  rows.forEach(([, kind], i) => { const cv = $("pett-rows").children[i].querySelector("canvas"); drawPetTip(cv.getContext("2d"), cv.width, cv.height, kind, def, drawCar); });
  markTip("pets"); sfx("chest"); show("s-pettip");
}
$("pett-ok").onclick = () => { sfx("click"); show("s-garage"); garage.render(); garage.seePets(); };
/* 🎨 v1.35 the car painter (src/painter.js), from the Garage's Paint on a car the player owns. The first time, a picture
   card first: a part to pick, a color to tap, a sticker dragged onto the car. */
const painter = createPainter({ $, sfx, spend, celebrate: () => confetti(100) });
function openPainter(car) {
  for (const b of $("pt-parts").children) { const cv = b.querySelector("canvas"); drawPartPic(cv.getContext("2d"), cv.width, cv.height, car, b.dataset.part); }
  painter.open(car);
  if (!tipSeen("paint")) { openPaintTip(car); return; }
  show("s-paint"); painter.paint();
}
function openPaintTip(car) {
  const rows = [["Pick a part", "part"], ["Pick a color", "color"], ["Drag a sticker", "drag"]];
  $("ptt-rows").innerHTML = rows.map(([w]) => `<div class="tr-row"><canvas width="160" height="110"></canvas><div><b data-say>${w}</b></div></div>`).join("");
  rows.forEach(([, kind], i) => { const cv = $("ptt-rows").children[i].querySelector("canvas"); drawPaintTip(cv.getContext("2d"), cv.width, cv.height, kind, car); });
  markTip("paint"); sfx("chest"); show("s-painttip");
}
$("ptt-ok").onclick = () => { sfx("click"); show("s-paint"); painter.paint(); };
/* ⚡🛞💪 car traits (v1.16, rules in statsFor): a picture card of the three kinds of car. It shows once, the first
   time the Garage opens (remembered in turbodash.tips, not the save), and again from the trait pill beside a car's
   name. Each row draws a car of that kind: the car on show when it is that kind, else a starter car of it. After
   the first card the pill on the car glows for a moment (the spotlight). */
const TRAIT_CARS = { fast: "zippy", grippy: "bolt", tough: "monster" };
/* ⚡🛞💪 v1.21: the round track sign as it looks on a track card, for the lines that name it */
const kindDot = kind => TRAITS[kind] ? `<i class="kind-dot" data-kind="${kind}">${TRAITS[kind].icon}</i>` : "";
function openGarage(id) { paintHorn(); paintHatBtn(); garage.open(id); show("s-garage"); if (!tipSeen("traits")) openTraits(CARS.find(c => c.id === S.car), $("g-trait")); }
/* spot: the thing that glows after OK (the Garage's trait pill, or a track card's kind badge, v1.21), back: the
   screen OK goes back to */
let traitSpot = null, traitBack = "s-garage";
function openTraits(car, spot = null, back = "s-garage") {
  // each sentence on its own line (a lone word wrapped onto a line by itself in the picture review)
  $("tr-rows").innerHTML = Object.values(TRAITS).map(t => `<div class="tr-row" data-trait="${t.id}"><canvas width="160" height="95"></canvas><div><b data-say>${t.icon} ${t.name}</b>${t.line.split(/(?<=\.) /).map(x => `<small data-say>${x.replace(t.icon, kindDot(t.id))}</small>`).join("")}</div></div>`).join("");
  for (const row of $("tr-rows").querySelectorAll(".tr-row")) {
    const id = row.dataset.trait, c = car && car.trait === id && carKnown(car) ? car : CARS.find(x => x.id === TRAIT_CARS[id]);
    const cx = row.querySelector("canvas").getContext("2d"), glow = cx.createRadialGradient(80, 84, 4, 80, 84, 74);
    glow.addColorStop(0, "rgba(255,255,255,0.55)"); glow.addColorStop(1, "rgba(255,255,255,0)"); cx.fillStyle = glow; cx.fillRect(0, 0, 160, 95);   // a light spot, so a dark car shows
    // the picture says the kind: a Fast car with its flames on, a Grippy car with its wheels turned
    drawCar(cx, 80, 90, 104, lookOf(c), { t: 0.4, nitro: id === "fast", steer: id === "grippy" ? 0.8 : 0 });
  }
  markTip("traits"); markTip("kinds"); traitSpot = spot; traitBack = back; sfx("chest"); show("s-traits");
}
$("tr-ok").onclick = () => {
  sfx("click"); show(traitBack);
  const el = traitSpot; if (el) { el.scrollIntoView?.({ inline: "center", block: "nearest" }); el.classList.remove("spot"); void el.offsetWidth; el.classList.add("spot"); setTimeout(() => el.classList.remove("spot"), 3200); }
  traitSpot = null; traitBack = "s-garage";
};
let giftShownThisVisit = false;
/* 🎃🎄🎆 holiday decorations (v1.22): Main Street is drawn for today's holiday, and drawn again when the calendar moves
   into another one while the game is open (the dev hook __td.holiday sets one for the sweep) */
let devHoliday, townHoliday;
const holidayNow = () => devHoliday !== undefined ? devHoliday : holidayOn(new Date());
function paintTown() { const h = holidayNow(); if (h === townHoliday && $("town")) return; townHoliday = h; $("town-wrap").innerHTML = townSVG(h); }
paintTown();
const tb = (id, on) => { $(id).style.display = on ? "" : "none"; };
const today = () => dayKey(new Date());
function refreshHub() {
  paintTown();
  for (const b of BUILDINGS) if ($("bld-" + b.id)) {
    const open = buildingOpen(S, b.id); $("bld-" + b.id).style.display = open ? "" : "none"; $("site-" + b.id).style.display = open ? "none" : "";
    if (!open && $("site-" + b.id + "-0")) {
      // the site grows over the last SITE_PIPS ranks before it opens: dirt → foundation + crane → tall walls
      const done = Math.max(0, SITE_PIPS - (b.rank - S.rank)), stage = done >= 4 ? 2 : done >= 2 ? 1 : 0;
      for (let k = 0; k < 3; k++) $("site-" + b.id + "-" + k).style.display = k === stage ? "" : "none";
      document.querySelectorAll(`#site-${b.id} .pip`).forEach(p => p.setAttribute("fill", +p.dataset.pip < done ? "#5be36a" : "#fff"));
    }
  }
  // "!" badges: only the two that matter most show at once (money to collect > something to claim > rank up >
  // something to buy or learn), so Main Street never blinks everywhere
  bankTick();
  const ls = lab.status(), want = [];
  const badge = (id, on, pri) => want.push({ id, on: !!on, pri });
  badge("tb-gift", giftReady(), 1); badge("tb-bank", S.bank.news > 0, 1);
  badge("tb-icecream", buildingOpen(S, "icecream") && S.daily.icecream !== today(), 1); badge("tb-park", buildingOpen(S, "park") && S.daily.park !== today(), 1);
  badge("tb-trophy", claimable().length > 0 || S.book.fresh.length > 0, 2);   // 📖 v1.38: new stickers in the book too
  badge("tb-fire", buildingOpen(S, "fire") && !S.owned.includes("firetruck"), 2);
  if (S.rank >= MISSIONS_RANK) todaysMissions(dayKey(new Date()), unlocked);
  badge("tb-missions", S.rank >= MISSIONS_RANK && missionsReady(), 2);
  badge("tb-lab", S.rank >= OPEN_RANK.lab && ls.done, 2);
  badge("tb-rank", rankReady(), 3);
  badge("tb-garage", newPets().length > 0, 2); badge("tb-garage", garage.affordable(), 4);
  badge("tb-school", !goodStudentPct(S, Date.now()) && bonusLeft(S, dayKey(new Date())) > 0, 4);
  badge("tb-carwash", buildingOpen(S, "carwash") && (S.dirt[S.car] || 0) >= 3, 4);
  badge("tb-lab", S.rank >= OPEN_RANK.lab && ls.idle && !ls.done, 4);
  const top2 = new Set(want.filter(w => w.on).sort((a, b) => a.pri - b.pri).map(w => w.id).filter((id, k, a) => a.indexOf(id) === k).slice(0, 2));
  for (const id of new Set(want.map(w => w.id))) tb(id, top2.has(id));
  $("lab-lock").style.display = S.rank >= OPEN_RANK.lab ? "none" : "";
  $("mis-lock").style.display = S.rank >= MISSIONS_RANK ? "none" : "";
  $("lab-timer").textContent = ls.text;
  paintNext();
  $("rp-rank").textContent = S.rank; $("rp-title").textContent = rankTitle(S.rank);
  // wide screens: fill and trim the sky; squarer or portrait screens: show the whole street
  paintTownArrows();
}
addEventListener("resize", () => { if (screen === "s-hub") refreshHub(); });
/* ➡️ the "Next" sign on Main Street: one thing to do next, one tap to get there */
function nextStep() {
  if (rankReady()) return { icon: "⭐", text: "Rank up!", go: () => openRank() };
  const goal = goalTrack(S); if (goal) return { icon: goal.track.icon, text: `Win ${goal.track.name}${goal.onNormal ? " on Normal" : ""}`, go: () => openTracks() };
  const todo = frontsNow().filter(f => f.need > 0 && f.have < f.need);
  if (!todo.length) return null;
  const low = todo.reduce((a, f) => (f.have / f.need < a.have / a.need ? f : a));
  return { icon: low.icon, text: low.id === "wins" ? "Win more races" : low.hint, go: () => openRank() };
}
let nextGo = null;
function paintNext() {
  const n = nextStep(); $("next-plate").hidden = !n; if (!n) return;
  $("np-icon").textContent = n.icon; $("np-text").textContent = n.text; nextGo = n.go;
  const pill = $("rank-pill"); $("next-plate").style.top = (pill.offsetTop + pill.offsetHeight + 8) + "px";   // always just under the rank pill
}
$("next-plate").onclick = () => { sfx("click"); nextGo?.(); };
$("town-wrap").addEventListener("click", e => {
  const b = e.target.closest("[data-go]"); if (!b) return;
  const go = b.dataset.go;
  const nope = () => { sfx("nope"); b.classList.remove("shake"); void b.getBBox(); b.classList.add("shake"); };
  if (go === "holiday") { sfx("jingle"); b.classList.remove("hop"); void b.getBBox(); b.classList.add("hop"); confetti(40); return; }
  if (go === "race") { sfx("click"); openTracks(); }
  else if (go === "garage") { sfx("click"); openGarage(); }
  else if (go === "gift") { sfx("click"); openGift(); }
  else if (go === "trophy") { sfx("click"); openTrophies(); }
  else if (go === "rank") { sfx("click"); openRank(); }
  else if (go === "school") { sfx("click"); openSchool(); }
  else if (go === "bank") { sfx("click"); openBank(); }
  else if (go === "carwash" || go === "museum") {
    if (!buildingOpen(S, go)) { const site = BUILDINGS.find(x => x.id === go); nope(); lockGo(site.name, site.rank); return; }
    sfx("click"); if (go === "carwash") openWash(); else openMuseum();
  }
  else if (["icecream", "fire", "park"].includes(go)) {
    if (!buildingOpen(S, go)) { const site = BUILDINGS.find(x => x.id === go); nope(); lockGo(site.name, site.rank); return; }
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 3;
    if (go === "icecream") {
      const got = treat(S, "icecream", today());
      openShop(); if (!got) { sfx("click"); return; }   // 🍦 v1.77 the day's treat, and the shop with its runs
      save(); refreshCoins(); coinBurst(x, y); sfx("chest"); toast(`🍦 Yum! Today's treat +🪙${got.coins}`); return;
    } else if (go === "park") {
      const nd = new Date(), dn = Math.floor(Date.UTC(nd.getFullYear(), nd.getMonth(), nd.getDate()) / 86400000);
      const got = treat(S, "park", today(), dn);
      if (!got) { sfx("click"); toast("🧺 The picnic is packed up. Come back tomorrow!"); return; }
      save(); refreshCoins(); coinBurst(x, y); sfx("chest"); toast(`🧺 Picnic in the park +🪙${got.coins}`); chipToast(got.chip);
    } else if (go === "fire") {
      if (!treat(S, "fire", today())) { sfx("click"); toast("🚒 Fire Dash is waiting in your garage!"); return; }
      save(); sfx("win"); confetti(150); toast("🚒 The firefighters gave you Fire Dash!");
    }
    refreshHub();
  }
  else if (go === "missions") { if (S.rank < MISSIONS_RANK) { nope(); lockGo("📋 Missions", MISSIONS_RANK); } else { sfx("click"); openMissions(); } }
  else if (go === "lab") { if (S.rank < OPEN_RANK.lab) { nope(); lockGo("🔬 Turbo Lab", OPEN_RANK.lab); } else { sfx("click"); openLab(); } }
});
const lab = createLab({ $, sfx, spend, celebrate: () => confetti(90), onChange: () => { refreshChips(); if (screen === "s-hub") refreshHub(); } });
const PROF = () => ["Hi " + who() + "! What should we invent?", "Beep boop! Science time!", "Bubbles! Fizz! Pop!", "Let's make you super fast, " + who() + "!"];
function openLab() { { const L = PROF(); $("prof-say").textContent = L[Math.floor(Math.random() * L.length)]; } lab.open(); show("s-lab");
  for (const e of [$("s-lab"), $("lab-list"), $("lab-list").parentElement]) e.scrollTop = 0; }   // v1.43: it opened where it was last scrolled, with its benches under the ◀
/* 🏁 v1.55 the first Main Street of a visit has RACE! in view (an upright phone opened on the Garage and the Gifts, with RACE! off to the right) */
let raceShown = false;
function showRace() {
  if (raceShown) return; raceShown = true;
  const w = $("town-wrap"), v = w.getBoundingClientRect(), r = w.querySelector('[data-go="race"]').getBoundingClientRect();
  if (r.left < v.left || r.right > v.right) w.scrollLeft += r.left + r.width / 2 - (v.left + v.width / 2);
}
function goHub() {
  const season = seasonUnlock(S); keepOpens(S); if (season.length) save();
  show("s-hub"); showRace();
  // 🍂 a seasonal track just opened: one celebration (it stays open for good)
  season.forEach((t, k) => setTimeout(() => { toast(`${t.season.icon} ${t.icon} ${t.name} is open! It's yours to keep.`); sfx("win"); confetti(140); }, 700 + 2600 * k));
  if (giftReady() && !giftShownThisVisit) { giftShownThisVisit = true; setTimeout(() => { if (screen === "s-hub") openGift(); }, season.length ? 700 + 2600 * season.length : 400); }   // after any celebration
}
document.querySelectorAll("[data-back]").forEach(b => b.onclick = () => { sfx("click"); back(); });

const FX_NAMES = { auto: "Auto", full: "Full", simple: "Simple" };
$("set-fx").onclick = () => { S.opts.fx = { auto: "full", full: "simple", simple: "auto" }[S.opts.fx] || "auto"; save(); setLite(); toyDiag.floor = 0; delete toyDiag.no3d; saveDiag(); toyFailed = false; set3d(); paintToggles(); sfx("click"); };
function paintToggles() {
  $("set-fx-now").textContent = FX_NAMES[S.opts.fx] + (S.opts.fx === "auto" ? ` (${["", "simple", "lighter", "full"][ladders.classic.level]} now)` : "");
  $("set-tilt").hidden = !tiltSupported; $("set-flip").hidden = !tiltSupported || !S.opts.tilt;
  $("set-tilt").classList.toggle("off", !S.opts.tilt); paintTiltLive();
  $("set-name-now").textContent = S.name || "Tap to add";
  $("btn-music").classList.toggle("off", !S.music); $("btn-sfx").classList.toggle("off", !S.sfx);
  $("set-music").textContent = S.music ? "On" : "Off"; $("set-sfx").textContent = S.sfx ? "On" : "Off";
}
$("btn-music").onclick = () => { S.music = !S.music; save(); setAudioOpts({ music: S.music }); paintToggles(); sfx("click"); };
$("btn-sfx").onclick = () => { S.sfx = !S.sfx; save(); setAudioOpts({ sfx: S.sfx }); paintToggles(); sfx("click"); };
paintToggles(); setLite();

function pause() { if (mode !== "race" || race.state === "done") return; paused = true; engineOff(); show("s-pause"); }
$("btn-play").onclick = () => {
  initAudio(); goFullscreen(); sfx("click");
  if (S.opts.tilt && typeof DeviceMotionEvent?.requestPermission === "function") DeviceMotionEvent.requestPermission().catch(() => {});
  if (!S.name) askName(); else { goHub(); openArrived(); }   // 🔧 v1.34 a shared track's link opens the builder on it
  cloudWake().then(r => { if (r === "loaded") location.reload(); });   // quietly reconnect Google Save (needs this tap)
};
let coinsSeen = S.coins, coinsSave = S;
whenSaved(() => {
  if (coinsSave !== S) { coinsSave = S; coinsSeen = S.coins; }          // a different save was loaded
  if (S.coins > coinsSeen) S.stats.coinsEarned += S.coins - coinsSeen;
  coinsSeen = S.coins; cloudSaved();
});
// the tablet's storage is full or blocked: say so once, quietly (the game keeps playing)
let saveFailTold = false;
whenSaveFails(e => { console.warn("Turbo Dash: could not save", e); if (!saveFailTold) { saveFailTold = true; toast("💾 Couldn't save. The tablet's storage may be full."); } });
/* 📲 Install as an app: a button on the title screen only, shown only when this device can install the game
   (Chrome/Edge/Android offer it through "beforeinstallprompt"; iPhone/iPad need Share → Add to Home Screen)
   and it isn't already installed (running as an app). Never on the http:// home-network address (not installable). */
let installEvt = null;
const runningAsApp = () => ["standalone", "fullscreen", "minimal-ui"].some(m => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone === true;
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const iosSafari = isIOS && /Safari/.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
function paintInstall() { $("btn-install").hidden = runningAsApp() || !window.isSecureContext || !(installEvt || iosSafari); }
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; paintInstall(); });
addEventListener("appinstalled", () => { installEvt = null; paintInstall(); toast("📲 Installed! Turbo Dash is on the home screen now."); });
$("btn-install").onclick = async () => {
  sfx("click");
  if (installEvt) { const e = installEvt; installEvt = null; e.prompt(); try { await e.userChoice; } catch (err) { /* closed */ } paintInstall(); }
  else if (iosSafari) $("install-help").hidden = false;
};
$("install-ok").onclick = () => { sfx("click"); $("install-help").hidden = true; };
paintInstall();
/* ✨ What's new: after an update, the title screen shows a card with every change since this device last played,
   as pictures and a few words (src/news.js). One tap closes it. A brand-new player never sees it. The version
   last seen is kept under its own key, turbodash.news, so the save's shape does not change.
   v1.81: the three best things are big pictures, and More opens every line as a list (newsCard). A 🔊 speaker reads what
   shows. The sweep opens both at every size through the dev hook __td.news. */
function openNews(list, done = () => {}) {
  const { best, all } = newsCard(list), row = ([pic, words]) => `<div class="news-row"><span class="news-pic">${pic}</span><span data-say>${words}</span></div>`, box = $("news-list");
  box.innerHTML = best.map(row).join(""); box.classList.add("best"); box.scrollTop = 0; $("news-more").hidden = !all;
  $("news").hidden = false;
  $("news-more").onclick = () => { sfx("click"); stopSay(); box.innerHTML = all.map(row).join(""); box.classList.remove("best"); box.scrollTop = 0; $("news-more").hidden = true; };
  $("news-ok").onclick = () => { sfx("click"); stopSay(); done(); $("news").hidden = true; };
}
if (VERSION !== "dev") {
  const NEWS_KEY = "turbodash.news";
  let seen = null; try { seen = localStorage.getItem(NEWS_KEY); } catch (e) { /* storage blocked */ }
  const mark = () => { try { localStorage.setItem(NEWS_KEY, VERSION); } catch (e) { /* storage blocked */ } };
  const list = unseen(seen, VERSION, S.races > 0);
  if (!list.length) mark();
  else openNews(list, mark);
}
/* 👋 "What's your name?" — on the first run (and after a reset), and from Settings. */
function askName(from = "s-hub") {
  $("name-in").value = S.name || ""; paintNameOk(); $("name-back").hidden = from === "s-hub"; show("s-name");
  if (from !== "s-hub") setTimeout(() => $("name-in").focus(), 250);   // v1.55: not on the first run, where the keyboard would cover the names to tap
}
const paintNameOk = () => { const v = $("name-in").value.trim(); $("name-ok").disabled = !v; for (const b of document.querySelectorAll("[data-nick]")) b.classList.toggle("on", b.dataset.nick === v); };
// 🐯 v1.55 a child who cannot type yet taps a racer name
$("name-picks").addEventListener("click", e => { const b = e.target.closest("[data-nick]"); if (!b) return; sfx("click"); $("name-in").value = b.dataset.nick; $("name-in").blur(); paintNameOk(); });
$("name-in").addEventListener("input", paintNameOk);
$("name-in").addEventListener("keydown", e => { if (e.key === "Enter") $("name-ok").click(); });
$("name-ok").onclick = () => {
  const n = $("name-in").value.replace(/[<>&"]/g, "").trim().slice(0, 14); if (!n) { sfx("nope"); return; }
  S.name = n.charAt(0).toUpperCase() + n.slice(1); save(); sfx("buy"); $("name-in").blur();
  toast(`👋 Hi ${S.name}! Let's race!`); confetti(60);
  if (nav.length) back(); else goHub();
};
$("name-back").onclick = () => { sfx("click"); back(); };
$("set-name").onclick = () => { sfx("click"); askName("s-settings"); };
function paintCloud() {
  const ok = cloudReady(), linked = cloudLinked();
  $("g-in").hidden = linked || !ok; $("g-now").hidden = !linked || !ok; $("g-out").hidden = !linked;
  $("g-msg").textContent = !ok ? cloudWhy() : cloudStatus() || (linked ? "Signed in. Progress is saved to Google after races." : "");
}
onCloudStatus(() => { if (screen === "s-parent") paintCloud(); });
$("g-in").onclick = async () => { await cloudSignIn(); paintCloud(); if (cloudStatus().startsWith("Loaded")) setTimeout(() => location.reload(), 1200); };
$("g-now").onclick = async () => { const r = await syncNow(true); paintCloud(); if (r === "loaded") setTimeout(() => location.reload(), 1200); };
$("g-out").onclick = () => { if (confirm("Stop saving to Google? Progress stays on this tablet.")) { cloudSignOut(); paintCloud(); } };
$("p-undo").onclick = () => { if (confirm("Go back to the save from before the last reset or load?")) { restoreBefore(); location.reload(); } };
$("btn-pause").onclick = () => { sfx("click"); pause(); };
$("btn-auto").onclick = () => {
  S.autoOn = !S.autoOn; save(); sfx("click");
  race.autoLvl = S.autoOn ? (S.research.autoSteer || 0) : 0;
  $("btn-auto").classList.toggle("on", S.autoOn);
};
$("btn-resume").onclick = () => { sfx("click"); paused = false; show(null); };
/* 📷 v1.36 Photo mode (src/photo-screen.js, the rules in src/photo.js): 📷 on the pause card shows the paused race
   with ◀, ➕ ➖ and 📸 on it. The first time, a picture card first: drag, come closer, snap. */
photoScr = createPhotoScreen({ $, sfx, buzz, race: () => race, toy: () => race === toyRace, canvas, gl: () => glCanvas,
  redraw: () => { pauseDrawn = false; }, tint: () => race === classic ? classic.tint || "" : "", keep: e => keepPhoto(e) });
/* 📺 v1.39 the Replay (src/replay-screen.js, the rules in src/replay.js): the button in the corner of the result card (a
   race, a cup, a boss, a Time Trial, a Stunt Show) and of a built track's card */
replayScr = createReplayScreen({ $, canvas, sfx, engine, engineOff, race: () => race, screen: () => screen, show,
  seen: () => tipSeen("replay"), markSeen: () => markTip("replay"), buttons: { "s-result": "r-replay", "s-bdend": "be-replay" },
  done: at => { if (at === "s-result" && newCars.length) setTimeout(() => { if (screen === "s-result" && newCars.length) openNewCar("s-result"); }, 900); } });   // a new car's card waited for the replay
function openPhoto() {
  if (mode !== "race" || !paused) return;
  photoScr.start();
  if (!tipSeen("photo")) { openPhotoTip(); return; }
  show("s-photo");
}
function openPhotoTip() {
  const rows = [["Drag to look around", "drag"], ["Tap <span class=\"ph-chip\">➕</span> to come closer", "zoom"], ["Tap 📸 for a picture", "snap"]];   // ➕ is dark, so it sits on white as on its button
  $("pht-rows").innerHTML = rows.map(([w]) => `<div class="tr-row"><canvas width="160" height="110"></canvas><div><b data-say>${w}</b></div></div>`).join("");
  rows.forEach(([, kind], i) => { const cv = $("pht-rows").children[i].querySelector("canvas"); drawPhotoTip(cv.getContext("2d"), cv.width, cv.height, kind, race.player.def); });
  markTip("photo"); sfx("chest"); show("s-phototip");
}
$("btn-photo").onclick = () => { sfx("click"); openPhoto(); };
$("pht-ok").onclick = () => { sfx("click"); show("s-photo"); };
$("ph-back").onclick = () => { sfx("click"); show("s-pause"); };
$("btn-quit").onclick = () => { sfx("click"); run = RACE(); menuDemo(); show("s-hub"); };
// coming back to the game: draw the paused race again (a phone may have dropped the canvas while it was hidden)
/* v1.76 another copy of the game on this device saved after this one: load that save, as soon as this copy is looked at again (src/save.js) */
whenStale(() => { if (!document.hidden) location.reload(); });
for (const [who, ev] of [[document, "visibilitychange"], [window, "pageshow"], [window, "focus"]]) who.addEventListener(ev, () => { if (!document.hidden && stale()) location.reload(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { pause(); stopSay(); } else pauseDrawn = false; });
startSay();   // 🔊 the speaker button on picture cards (src/speak.js), only with a voice on the device

/* ---------- parent corner: tap the version label 5 times ---------- */
let verTaps = [];
$("ver").onclick = () => {
  const now = Date.now(); verTaps = verTaps.filter(t => now - t < 3000); verTaps.push(now);
  if (verTaps.length >= 5) { verTaps = []; $("p-code").value = exportSave(); $("p-msg").textContent = ""; paintParent(); show("s-parent"); }
};
function paintParent() {
  paintCloud(); $("p-undo").hidden = !hasBefore();
  $("p-break").innerHTML = [0, 20, 30, 45, 60].map(m => `<button data-pb="${m}" class="${S.parent.breakMin === m ? "on" : ""}">${m ? m + " min" : "Off"}</button>`).join("");
  $("p-auto").innerHTML = [true, false].map(v => `<button data-pa="${v}" class="${S.parent.autoSteer === v ? "on" : ""}">${v ? "Yes" : "No"}</button>`).join("");
  $("p-weather").innerHTML = [true, false].map(v => `<button data-pw="${v}" class="${S.parent.weather === v ? "on" : ""}">${v ? "On" : "Off"}</button>`).join("");
  $("p-buzz").innerHTML = [true, false].map(v => `<button data-pz="${v}" class="${S.parent.buzz === v ? "on" : ""}">${v ? "On" : "Off"}</button>`).join("");
  $("p-vol").value = Math.round(S.parent.volume * 100);
  $("p-rest-row").hidden = !(S.restUntil > Date.now());
  const nm = id => (TRACKS.find(t => t.id === id) || BONUS_TRACKS.find(t => t.id === id))?.icon || "", df = id => diffOf(id).icon;
  $("p-hist").innerHTML = S.history.length ? S.history.slice(0, 20).map(h => `<span>${h.d.slice(5)}</span><span>${nm(h.t)}</span><span>${df(h.df)}</span><span>${h.p}${suffix(h.p)}</span><span>🪙${h.c}</span>`).join("") : "<span>No races yet.</span>";
  $("p-diffs").innerHTML = DIFFS.map(d => `<button data-pd="${d.id}" class="${S.parent.diffs.includes(d.id) ? "on" : ""}">${d.icon} ${d.name}</button>`).join("");
  $("p-helper").innerHTML = ["Off", "A little", "Lots"].map((n, i) => `<button data-ph="${i}" class="${S.parent.helper === i ? "on" : ""}">${n}</button>`).join("");
}
$("s-parent").addEventListener("click", e => {
  const d = e.target.closest("[data-pd]"), h = e.target.closest("[data-ph]");
  if (d) { const id = d.dataset.pd, L = S.parent.diffs; if (L.includes(id)) { if (L.length > 1) L.splice(L.indexOf(id), 1); } else L.push(id); save(); paintParent(); }
  if (h) { S.parent.helper = +h.dataset.ph; save(); paintParent(); }
  const pb = e.target.closest("[data-pb]"), pz = e.target.closest("[data-pz]");
  if (pb) { S.parent.breakMin = +pb.dataset.pb; playMs = 0; save(); paintParent(); }
  if (pz) { S.parent.buzz = pz.dataset.pz === "true"; save(); paintParent(); }
  const pw = e.target.closest("[data-pw]");
  if (pw) { S.parent.weather = pw.dataset.pw === "true"; save(); paintParent(); }
  const pa = e.target.closest("[data-pa]");
  if (pa) { S.parent.autoSteer = pa.dataset.pa === "true"; save(); paintParent(); }
});
$("p-copy").onclick = async () => {
  const code = exportSave(); $("p-code").value = code;
  try { await navigator.clipboard.writeText(code); $("p-msg").textContent = "Copied! Paste it somewhere safe (a note or a text to yourself)."; }
  catch (e) { $("p-code").select(); $("p-msg").textContent = "Select the code above and copy it."; }
};
$("p-load").onclick = () => {
  const code = $("p-code").value;
  const same = (() => { try { const a = JSON.parse(decodeURIComponent(escape(atob(code.trim().replace(/^TD1-/, ""))))), b = JSON.parse(JSON.stringify(S)); for (const o of [a, b]) { delete o.savedAt; if (o.stats) { delete o.stats.playMs; delete o.stats.coinsEarned; } } return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return false; } })();
  if (same) { $("p-msg").textContent = "That's the save already on this tablet."; return; }
  if (!confirm("Replace the progress on this tablet with the pasted code?")) return;
  try { importSave(code); location.reload(); }
  catch (e) { $("p-msg").textContent = e.newer ? "That code is from a newer Turbo Dash. Update this one first, then load it." : "That code didn't work. Check that the whole code was pasted."; }
};
$("p-close").onclick = () => { if (nav.length) back(); else show("s-title"); };
$("p-progress").onclick = () => { sfx("click"); openProgress(); };
$("p-guide").onclick = () => { sfx("click"); show("s-guide"); $("guide-body").scrollTop = 0; };
document.querySelectorAll("[data-backto]").forEach(b => b.addEventListener("click", () => { sfx("click"); back(); }));
/* 📊 Progress: everything stays on this tablet */
function openProgress() {
  const st = S.stats, hrs = st.playMs / 3600000, rate = S.races ? Math.round(100 * S.wins / S.races) : 0;
  const time = hrs < 1 ? Math.round(hrs * 60) + " min" : hrs.toFixed(1) + " h";
  const tiles = [["⏱️", time, "played"], ["🏁", S.races, "races"], ["🏆", S.wins, `wins (${rate}%)`], ["🪙", Math.round(st.coinsEarned).toLocaleString(), "coins earned"], ["⭐", "Rank " + S.rank, rankTitle(S.rank)], ["🚗", S.owned.filter(id => CARS.some(c => c.id === id && shown(c))).length + " / " + CARS.filter(shown).length, "cars"]];
  $("pg-tiles").innerHTML = tiles.map(([i, v, l]) => `<div class="pg-tile"><span>${i}</span><b>${v}</b><small>${l}</small></div>`).join("");
  const days = [...Array(14)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = dayKey(d); return { n: S.days[k] || 0, l: d.toLocaleDateString([], { weekday: "narrow" }), today: i === 13 }; });
  const max = Math.max(1, ...days.map(d => d.n));
  $("pg-days").innerHTML = days.map(d => `<div class="pg-day ${d.today ? "today" : ""}"><i style="height:${Math.round(100 * d.n / max)}%"></i><b>${d.n || ""}</b><small>${d.l}</small></div>`).join("");
  // the next rank: each gauge, and a rough "hours of play" from his own pace so far
  const fr = frontsNow().filter(f => f.need > 0), maxed = S.rank >= rankCap();
  let est = 0;
  for (const f of fr) if (f.have < f.need) { const perHour = hrs > 0.2 ? f.have / hrs : 0; est = Math.max(est, perHour > 0 ? (f.need - f.have) / perHour : Infinity); }
  $("pg-next").innerHTML = maxed ? "Top rank for now! 🎉" : `<b>Next: Rank ${S.rank + 1}</b> ${fr.map(f => `<span class="${f.have >= f.need ? "ok" : ""}">${f.icon} ${Math.min(f.have, f.need)}/${f.need}</span>`).join(" ")}
    <small>${rankReady() ? "Ready to rank up now! Tap the Rank tower." : !isFinite(est) || hrs <= 0.2 ? "Play a little more to see an estimate." : `About ${est < 1 ? Math.max(5, Math.round(est * 60)) + " minutes" : est.toFixed(1) + " hours"} of play at his pace.`}</small>`;
  const best = Object.entries(S.mastery || {}).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => { const [id, df] = k.split(":"), t = TRACKS.find(x => x.id === id); return t ? `<span>${t.icon} ${t.name} <small>${n} wins (${df})</small></span>` : ""; }).join("");
  $("pg-best").innerHTML = best || "<span>No wins yet.</span>";
  const mm = S.school.math, wm = S.school.word, old = (S.school.log || []).filter(e => e.a !== "math").reduce((a, e) => a + (e.m || 0), 0);
  $("pg-bank").textContent = S.bank.paid ? `🏦 The bank has paid ${S.bank.paid.toLocaleString("en-US")} coins of interest so far (it keeps up to ${bankMax(S.rank).toLocaleString("en-US")} at Rank ${S.rank}).` : "";
  $("pg-school").innerHTML = `<span>🧮 Math Laps <b>${mm.laps}</b></span><span>📚 Word Laps <b>${wm.laps}</b></span><span>✔ Right <b>${mm.right + wm.right}</b></span><span>✖ Tries again <b>${mm.wrong + wm.wrong}</b></span><span>📈 Math level <b>${["", "+ to 5", "+ to 10", "± to 10", "± to 20"][mm.lv]}</b></span><span>📖 Word level <b>${["", "3 letters", "3 letters, look-alikes", "4 letters", "Longer words"][wm.lv]}</b></span>${old ? `<span>📚 Logged before 1.1 <b>${old} min</b></span>` : ""}` + `<small>School: ${S.owned.includes("patrol") ? "School Resource Officer car earned" : lapsDone(S) + " of " + GOOD_STUDENT.patrolLaps + " laps to the School Resource Officer car"}, Good Student bonus now +${goodStudentPct(S, Date.now())}%</small>`;
  show("s-progress");
}
$("p-vol").oninput = () => { S.parent.volume = $("p-vol").value / 100; setAudioOpts({ volume: S.parent.volume }); save(); };
$("p-endrest").onclick = () => { S.restUntil = 0; playMs = 0; save(); paintParent(); };
/* ---------- settings ---------- */
const NAMES3D = { full: "full", light: "light", min: "minimal" };
$("btn-settings").onclick = () => {
  sfx("click");
  const chip = (toyDiag.gpu || "").replace(/^ANGLE \(|\)$/g, "").replace(/, (OpenGL|Vulkan)[^,]*$/i, "").slice(0, 40);
  $("set-ver").textContent = (VERSION === "dev" ? "dev build" : "v" + VERSION) + (DEVICE.no3d ? ", 3D off" : toyDiag.tier ? `, 3D ${NAMES3D[toyDiag.tier]}${toyDiag.crashes ? `, stopped ${toyDiag.crashes}×` : ""}${chip ? ` (${chip})` : ""}` : "");
  paintToggles(); show("s-settings");
};
/* Grown-up check: a two-digit multiplication typed on a number pad (no answers to pick from), and a
   30-second wait after two wrong answers, so guessing doesn't get a child in. */
let guPass = null, guAns = 0, guTyped = "", guMiss = 0, guLockUntil = 0, guTimer = 0;
function grownUp(_from, onPass) {
  guPass = onPass;
  const a = 12 + Math.floor(Math.random() * 17), b = 3 + Math.floor(Math.random() * 7);
  guAns = a * b; guTyped = "";
  $("gq").textContent = `What is ${a} × ${b}?`;
  $("ga").innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-k="${n}">${n}</button>`).join("") + `<button data-k="del" class="del">⌫</button><button data-k="ok" class="ok">OK</button>`;
  paintGu(); show("s-grownup");
}
function paintGu() {
  const wait = Math.ceil((guLockUntil - Date.now()) / 1000);
  $("gu-in").textContent = guTyped || "?";
  $("gu-msg").textContent = wait > 0 ? `Please wait ${wait} s, then try again.` : guMiss ? "Not quite. Try this one." : "";
  clearTimeout(guTimer); if (wait > 0) guTimer = setTimeout(() => { if (screen === "s-grownup") paintGu(); }, 500);
}
$("ga").addEventListener("click", e => {
  const b = e.target.closest("[data-k]"); if (!b) return;
  if (Date.now() < guLockUntil) { sfx("nope"); paintGu(); return; }
  const k = b.dataset.k;
  if (k === "del") guTyped = guTyped.slice(0, -1);
  else if (k !== "ok") { if (guTyped.length < 4) guTyped += k; }
  else if (+guTyped === guAns && guTyped) { if (!guPass) return; guMiss = 0; sfx("click"); const f = guPass; guPass = null; f(); return; }
  else {
    sfx("nope"); guMiss++; const g = $("ga"); g.classList.remove("shake"); void g.offsetWidth; g.classList.add("shake");
    if (guMiss % 2 === 0) guLockUntil = Date.now() + 30000;
    grownUp(null, guPass); return;
  }
  sfx("click"); paintGu();
});
$("gu-cancel").onclick = () => { sfx("click"); clearTimeout(guTimer); guPass = null; back(); };
$("set-parent").onclick = () => { sfx("click"); grownUp("s-settings", () => { $("p-code").value = exportSave(); $("p-msg").textContent = ""; paintParent(); show("s-parent"); }); };
$("set-reset").onclick = () => { sfx("click"); grownUp("s-settings", openReset); };
/* Reset: grown-up check, then hold for 3 seconds, then a last "are you sure". */
let holdT = 0, holdStart = 0;
function openReset() { $("rs-step1").hidden = false; $("rs-step2").hidden = true; $("rs-fill").style.width = "0"; show("s-reset"); }
const holdDone = () => { cancelAnimationFrame(holdT); holdT = 0; sfx("nope"); $("rs-step1").hidden = true; $("rs-step2").hidden = false; };
const holdTick = () => { const p = Math.min(1, (performance.now() - holdStart) / 3000); $("rs-fill").style.width = (p * 100) + "%"; if (p >= 1) holdDone(); else holdT = requestAnimationFrame(holdTick); };
$("rs-hold").addEventListener("pointerdown", e => { e.preventDefault(); try { $("rs-hold").setPointerCapture(e.pointerId); } catch (err) { /* fine without capture */ } holdStart = performance.now(); cancelAnimationFrame(holdT); holdT = requestAnimationFrame(holdTick); });
for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) $("rs-hold").addEventListener(ev, () => { if (holdT) { cancelAnimationFrame(holdT); holdT = 0; $("rs-fill").style.width = "0"; } });
$("rs-no").onclick = $("rs-no2").onclick = () => { sfx("click"); back(); };
$("rs-yes").onclick = () => { if (cloudLinked()) cloudSignOut(); resetSave(); location.reload(); };
$("p-reset").onclick = () => { sfx("click"); openReset("s-parent"); };
// tap the moon 5 times on the break screen to reach Parent Corner
let moonTaps = [];
$("rest-moon").onclick = () => { const n = Date.now(); moonTaps = moonTaps.filter(t => n - t < 3000); moonTaps.push(n); if (moonTaps.length >= 5) { moonTaps = []; $("p-code").value = exportSave(); paintParent(); show("s-parent"); } };
// a short buzz on taps (Parent Corner can turn it off)
document.addEventListener("pointerdown", e => { if (e.target.closest("button, .bld")) buzz(10); }, true);

/* ---------- versions & offline ---------- */
let updateReady = false;
function paintUpdate() { $("update").hidden = !(updateReady && screen && screen !== "s-parent" && screen !== "s-update" && run.kind !== "cup"); }
function doUpdate() { save(); location.reload(); }
// A new version is waiting and Carter tried to race: stop, show a big notice, and update by itself in a few seconds.
let gateTimer = 0;
function updateGate() {
  clearInterval(gateTimer);
  menuDemo(); show("s-update"); sfx("chest");
  let left = 4;
  const tick = () => { $("upd-count").textContent = left; if (left-- <= 0) { clearInterval(gateTimer); doUpdate(); } };
  tick(); gateTimer = setInterval(tick, 1000);
}
$("upd-now").onclick = () => { clearInterval(gateTimer); doUpdate(); };
$("ver").textContent = VERSION === "dev" ? "dev build" : "v" + VERSION;
if (VERSION !== "dev") {
  const check = async () => {
    try {
      const r = await fetch("version.json?t=" + Date.now(), { cache: "no-store" }); if (!r.ok) return;
      bankServerTime(S.bank, Date.parse(r.headers.get("Date") || ""));   // 🏦 the bank trusts the server's clock, not the tablet's
      const { version } = await r.json();
      if (version && version !== VERSION) { $("upd-v").textContent = "v" + version; updateReady = true; paintUpdate(); }
    } catch (e) { /* offline */ }
  };
  setInterval(check, 60000); setTimeout(check, 5000);
  window.__tdCheckUpdate = check;   // the update test asks for a check right away (scripts/update-test.mjs)
  $("update").onclick = doUpdate;
}
if (import.meta.env.PROD && "serviceWorker" in navigator && window.isSecureContext) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(e => console.warn("Turbo Dash: offline cache unavailable", e)));
}

if (import.meta.env.DEV) import("./dev/audit.js");
if (import.meta.env.DEV) window.__td = { CARS, PAINTS, firstHub: () => { raceShown = false; $("town-wrap").scrollLeft = 0; goHub(); }, askName, news: list => { show("s-title"); openNews(list || NEWS.filter(n => n.pics.length)); }, NEWS, holiday: h => { devHoliday = h; paintTown(); if (screen === "s-hub") refreshHub(); }, fakeVoice, canSay, get toyDiag() { return toyDiag; }, resetDiag: () => { toyDiag = {}; saveDiag(); toyFailed = false; },
  // 🧸 v1.28.1: play as a device that cannot show 3D (for the sweep; nothing is remembered, a reload puts it back)
  no3d: on => { if (on) { DEVICE.no3d = toyFailed = true; if (WORLDS.find(w => w.id === S.world)?.nextGen) S.world = "earth"; } else { toyFailed = false; set3d(); } }, get toyView() { return toyRace?.view; }, BONUS_TRACKS, openPreview, get previewRun() { return isPreview() ? run : null; }, get run() { return run; }, fps: () => { const q = ladder(); return { ms: +q.allMs.toFixed(1), fps: Math.round(1000 / q.allMs), raceMs: +q.ms.toFixed(1), vsync: +q.vsync.toFixed(1), level: qLevel(), lite: classic.lite }; }, forceSlow: () => { ladder().level = Math.max(1, ladder().level - 1); setLite(); }, ladders, openMath, openLog, refreshCoins: () => refreshCoins(false), mathShow: q => nextMath(q), mathDone: () => { openMath(); finishLap(); }, openWord, openBank, bankTime: ms => { S.bank.t -= ms; save(); }, wordShow: q => nextWord(q), get wordQ() { return wq; }, wordDone: () => { openWord(); finishWord(); }, wordQuestion, get race() { return race; }, rivalRow: wk => paintRivalRow(wk), loadToy, levelUpCard, get S() { return S; }, newCar: (id, back = "s-hub") => { grantCar(S, id); newCars = [CARS.find(c => c.id === id)]; openNewCar(back); }, get mode() { return mode; }, startRace: t => { startRace(t); if (screen === "s-dare" && !dareNext) $("da-go").onclick(); } /* 🎩 a check that starts a race gets the race, not the card before it */, TRACKS, showResult: r => { if (!dueNext) S.gifts.quiet = 0; dueNext = false; showResult(r); }, startStunt: t => { run = { kind: "stunt" }; startRace(t); }, startIce: t => goIce(t), openShop: () => openShop(), iceResult: (id, served, dropped = 0, coins = 40) => { currentTrack = TRACKS.find(t => t.id === id); run = { kind: "ice" }; showResult({ place: 1, coins, time: 60, served, dropped, stats: { stunts: 2, turbos: 1, bams: 0, powers: 0, pads: 3, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [0] }); }, startKnock: t => { run = { kind: "knock" }; startRace(t); }, knockTip: openKnockTip, startChase: t => { run = { kind: "chase" }; startRace(t); }, chaseResult: (bumps, coins = 40) => { currentTrack = chaseTrack(S, S.world); run = { kind: "chase" }; showResult({ place: bumps >= CHASE.bumps ? 1 : 2, bumps, coins, time: 33, stats: { stunts: 1, turbos: 1, bams: bumps, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: bumps >= CHASE.bumps ? [0, 1] : [1, 0] }); }, knockResult: (place, coins = 40) => { currentTrack = knockTrack(S, S.world); run = { kind: "knock" }; const rest = [1, 2, 3, 4, 5]; showResult({ place, coins, time: 40, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [...rest.slice(0, place - 1), 0, ...rest.slice(place - 1)] }); }, stuntResult: (id, points, coins = 40, wobbles = 0) => { currentTrack = TRACKS.find(t => t.id === id); run = { kind: "stunt" }; showResult({ place: 1, coins, time: 30, points, wobbles, stats: { stunts: 4, turbos: 1, bams: 0, powers: 0, pads: 3, rings: 0, pearls: 0, drifts: 0, loops: 4 }, standings: [0] }); }, show, openTracks, openTrophies, openRank, garage, goHub, startCup, CUPS, importSave, exportSave, fakeUpdate: () => { updateReady = true; paintUpdate(); },
  // 🔧 v1.31 sweep: the builder with these pieces, and a built race's result card in this place
  build: pieces => { buildPieces = pieces || "S"; show("s-build"); paintBuild(); }, get buildEnd() { return buildEnd; }, get buildPieces() { return buildPieces; },
  myTracks: () => openMyTracks(), openBuild: () => openBuild(),
  // 🎨 v1.35 sweep: the painter on a car (the first card if not seen yet), and the painter itself
  openPainter: id => openPainter(CARS.find(c => c.id === (id || S.car))), painter,
  // 📷 v1.36 sweep: the photo screen and its state (the last picture saved), the pause card, and the first card again
  get photo() { return photoScr; }, pause: () => pause(),
  // 📸 v1.37 sweep: the album (its pictures, newest first), one picture put on it, and the Trophy Room opened
  album: { get list() { return album; }, keep: e => keepPhoto(e), clear: () => { album = []; storeAlbum(STORE, []); } }, openTrophies: () => openTrophies(),
  // 📖 v1.38 sweep: the goals ready to claim and today, so a check can quiet Main Street's other "!" badges
  goalsReady: () => claimable().map(g => g.id), today: () => dayKey(new Date()),
  atTrack: id => { currentTrack = TRACKS.find(t => t.id === id); run = RACE(); mode = "race"; },   // a result shown by a check is a plain race's, on this track
  // 🔧 v1.34 sweep: a game opened from a shared track's link, then ▶ PLAY (the same two steps as a real start)
  arrive: hash => { arriveFrom(hash); goHub(); return openArrived(); }, get arrived() { return arrived; }, shareLink: p => shareLink(p),
  startBuilt: pieces => { buildPieces = pieces; run = { kind: "built" }; startRace(builtTrack(pieces)); },
  builtResult: place => { run = { kind: "built" }; currentTrack = builtTrack("SSSLSLSSSLSL"); showBuiltResult({ place, coins: 0, time: 40 }); },
  // 🎁 v1.53 sweep: a race's result with a surprise due in its gift, and the card of any one
  surpriseDue: () => { surpriseBefore(S); S.gifts.quiet = 98; dueNext = true; }, openSurprise: id => openSurprise(POOL.find(q => q.id === id)), SURPRISES: POOL,
  // 🎩 v1.60 sweep: a race with this hat on this rival (null: back to the rules), its card opened again, a result whose race had it, and a hat's card
  dare: d => { dareNext = d; dareShown = ""; }, dareResult: d => { raceDare = d; }, openHat: id => openSurprise({ kind: "hat", ...hatOf(id) }), HATS,
  // v1.61 sweep: the next races have this twist (null: back to the rules), and a result whose race had it
  crazy: id => { crazyNext = id; crazyShown = ""; }, crazyResult: id => { raceCrazy = id; }, TWISTS,
  // 👑 v1.15 sweep: a boss's intro after `wins` wins, and a boss race's result card (the sweep and probes only)
  modeCrazy: (mode, world, won, more = {}) => { S.world = world; S[mode] = { lvl: 88, best: 88, wins: 40 + won, races: 90 + won, ...more, crazy: won ? { [world]: won } : {} }; modeShown = ""; }, modeGo: mode => mode === "knock" ? startKnock() : startChase(),   // 💥 🚚 v1.74
  bossIntro: (id, wins, crazy = 0) => { const b = BOSSES.find(x => x.id === id); S.bossCrazy = { ...S.bossCrazy, [id]: crazy }; if (wins) { S.bosses[id] = wins; if (!S.owned.includes(b.car)) grantCar(S, b.car); } else delete S.bosses[id]; openBossIntro(b); },
  bossResult: (id, place) => { const b = BOSSES.find(x => x.id === id), keep = currentTrack; run = { kind: "boss", boss: b }; currentTrack = TRACKS.find(t => t.id === b.track); showResult({ place, coins: 90, time: 60, stats: { stunts: 0, turbos: 2, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: place === 1 ? [0, 1] : [1, 0] }); currentTrack = keep; } };   // the track goes back, so later sweep cards are not on the boss's track

refreshCoins(false); refreshChips();
menuDemo();
show("s-title");
requestAnimationFrame(frame);

/* Main Street scrolls sideways once it's full: arrows at the edges, with a "!" when something off screen is waiting. */
function paintTownArrows() {
  const w = $("town-wrap"), max = w.scrollWidth - w.clientWidth;
  $("town-l").hidden = w.scrollLeft < 10; $("town-r").hidden = w.scrollLeft > max - 10 || max < 10;
  const off = f => ![...document.querySelectorAll("#town .tbadge")].some(b => b.style.display !== "none" && f(b.getBoundingClientRect()));
  $("town-r-dot").hidden = off(r => r.left > innerWidth); $("town-l-dot").hidden = off(r => r.right < 0);   // v1.55 both ways: an upright phone opens in the middle of the street
}
$("town-wrap").addEventListener("scroll", paintTownArrows, { passive: true });
$("town-l").onclick = () => { sfx("click"); $("town-wrap").scrollBy({ left: -innerWidth * 0.7, behavior: "smooth" }); };
$("town-r").onclick = () => { sfx("click"); $("town-wrap").scrollBy({ left: innerWidth * 0.7, behavior: "smooth" }); };

/* 🏁 the launch splash: about a second and a half, and a tap skips it */
{
  const sp = $("splash"), done = () => { if (!sp.isConnected) return; sp.classList.add("out"); setTimeout(() => sp.remove(), 450); };
  sp.addEventListener("pointerdown", e => {
    e.preventDefault(); e.stopPropagation(); done();
    const swallow = ev => { ev.stopPropagation(); ev.preventDefault(); };
    document.addEventListener("click", swallow, true); setTimeout(() => document.removeEventListener("click", swallow, true), 500);
  });
  setTimeout(done, 1500);
}
