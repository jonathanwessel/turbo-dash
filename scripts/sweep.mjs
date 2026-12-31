// 📐 The screen sweep as one command (v1.11.2). It starts the dev server on port 5184, opens headless Edge with a
// throwaway profile (a brand-new test save, never a real one), runs `await __sweepAll()` from src/dev/audit.js at
// every size below, saves a screenshot of the main screens at each size and one race frame per world, then stops
// the browser and the server. Any overlap, spill, off-screen button or "null" fails the run (exit 1).
//   npm run sweep                       -> all 8 sizes, pictures in .sweep/ (git-ignored)
//   npm run sweep -- 1280x800 740x360   -> only these sizes
//   npm run sweep -- --out <folder>     -> pictures somewhere else
//   npm run sweep -- --no-race          -> skip the race frames
//   npm run sweep -- --race toy-train,toy-night -> only these race frames, no screens (for fixing a picture, v1.27)
//   npm run sweep -- --lanes 1          -> one browser only (v1.39: three share the sizes and the race frames)
// Never point this at the play server (port 5183): it serves the family's real game and save.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, existsSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const ALL = ["740x360", "915x412", "1000x448", "1024x600", "1280x800", "1920x1080", "800x1280", "360x740"];   // 360x740: an upright phone (v1.15.1)
const sizes = args.filter(a => /^\d+x\d+$/.test(a)).length ? args.filter(a => /^\d+x\d+$/.test(a)) : ALL;
const outArg = args.indexOf("--out"), out = resolve(root, outArg >= 0 ? args[outArg + 1] : ".sweep");
const RACES = !args.includes("--no-race");
{ const KNOWN = ["--out", "--no-race", "--race", "--lanes", "--probe", "--pics"], odd = args.find(a => a.startsWith("--") && !KNOWN.includes(a)); if (odd) { console.log(`✖ no option ${odd}: ${KNOWN.join(" ")}`); process.exit(1); } }   // v1.68: --help started a full sweep
const raceArg = args.indexOf("--race"), ONLY = raceArg >= 0 ? args[raceArg + 1].split(",") : null;   // v1.27: only these race frames, and no screens
const laneArg = args.indexOf("--lanes"), LANES = laneArg >= 0 ? Math.max(1, +args[laneArg + 1]) : 3;
const DEV = 5184, CDP = 9334, URL0 = `http://127.0.0.1:${DEV}/`;
const EDGE = process.env.EDGE || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const SHOTS = ["s-title", "s-hub", "s-traits", "s-garage", "s-rival", "s-tracks", "s-rank", "s-school", "s-lab", "s-trophies"];
// v1.15: pictures of cards that only open on a tap, from the same Rank 16 save (the picture review never saw them
// before): the boss tab, a boss rematch intro and its result card, and the Lab sheet
const tap = go => `document.querySelector('[data-go="${go}"]').dispatchEvent(new MouseEvent("click", { bubbles: true }))`;
const petShot = (step, prep) => `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), S = __td.S; localStorage.setItem("turbodash.tips", JSON.stringify({ traits: 1, kinds: 1${step === "tip" ? "" : ", pets: 1"} })); S.rank = Math.max(2, S.rank); ${prep} __td.goHub(); await w(60); document.getElementById('coin-n').textContent = S.coins; __td.garage.open(S.car); __td.show("s-garage"); await w(100); document.querySelector('[data-gtab="pets"]').click(); await w(300); return !document.getElementById(${JSON.stringify(step === "tip" ? "s-pettip" : "g-pets")}).hidden; })()`;
const NEWBIE = `{ name: "Tiger", rank: 1, wins: 0, races: 0, coins: 150, chips: 0, ups: { zippy: { engine: 0, turbo: 0, tires: 0, magnet: 0 } }, owned: ["zippy"], car: "zippy", world: "earth", diff: "normal", best: {}, bestD: {}, opened: {}, mastery: {}, research: {}, cups: {}, bosses: {}, claimed: [] }`;
// v1.63 a crazy race's card, and its race standing still where the twist can be seen (at: the player's segment, gap: the first rival's distance)
const crazyCard = (id, track) => `(async () => { __td.goHub(); __td.crazy("${id}"); __td.startRace(__td.TRACKS.find(t => t.id === "${track}")); return !document.getElementById("s-crazy").hidden; })()`;
const crazyRace = (id, track, at, gap) => `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); if (__td.race.update && Object.hasOwn(__td.race, "update")) { delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); } __td.goHub(); __td.crazy("${id}"); __td.startRace(__td.TRACKS.find(t => t.id === "${track}")); await w(100); document.getElementById("cz-go").click(); await w(300); const r = __td.race; r.state = "race"; r.player.dist = (${at}) * 200; r.rivals.forEach((c, i) => { c.dist = r.player.dist + (${gap} + i * 9) * 200; c.offset = c.lane = [0.5, -0.5, 0.1, 0.55, -0.4][i]; c.mood = null; }); r.raceTime = 9; r.player.speed = 9000; r.update(1 / 60); r.popups = []; r.update = () => {}; return r.crazy.id === "${id}"; })()`;
// v1.64 the same on the 3D engine, whose card waits for the engine to load
const toyCard = (id, track) => `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), el = document.getElementById("s-crazy"); if (__td.race.update && Object.hasOwn(__td.race, "update")) { delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); } __td.goHub(); __td.crazy("${id}"); __td.startRace(__td.TRACKS.find(t => t.id === "${track}")); for (let i = 1; i < 100 && el.hidden; i++) { await w(100); if (i % 15 === 0 && el.hidden) __td.startRace(__td.TRACKS.find(t => t.id === "${track}")); } return !el.hidden; })()`;
const crazyToy = (id, track, at, gap, more = "") => `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); if (!await ${toyCard(id, track)}) return false; document.getElementById("cz-go").click(); await w(400); const r = __td.race; r.state = "race"; r.count = 0; r.player.dist = ${at}; r.player.x = 0; r.prevIdx = Math.floor(r.player.dist / 0.5); r.rivals.forEach((c, i) => { c.dist = r.player.dist + ${gap} + i * 9; c.x = c.lane = [1.6, -1.6, 0.6, 2, -1.8][i]; c.speed = 50; c.mood = null; }); r.raceTime = 9; r.player.speed = 50; r.update(1 / 60); ${more} r.popups = r.popups.filter(q => /^POP|^ZOOM/.test(q.text)); r.view.snapCam = true; r.update = () => {}; await w(1100); return r.crazy.id === "${id}"; })()`;
// 👑 v1.73 the Boss tab with this boss's crazy races, won so many of them, and his race standing still with him just ahead
const bossTabShot = (world, id, won) => `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), t = JSON.parse(localStorage.getItem("turbodash.tips") || "{}"); localStorage.setItem("turbodash.tips", JSON.stringify({ ...t, best: 1, kinds: 1, knock: 1, chase: 1 })); const S = __td.S; Object.assign(S, { world: "${world}", rank: 50, research: { ...S.research, moonTires: 1, snorkel: 1, iceStuds: 1, shrinkRay: 1, skyBalloon: 1, mudTires: 1 }, opened: Object.fromEntries(__td.TRACKS.map(q => [q.id, 1])), owned: __td.CARS.map(c => c.id), bosses: { ${id}: ${4 + won} }, bossCrazy: { ${id}: ${won} } }); __td.goHub(); __td.openTracks(); await w(80); if (!document.getElementById("s-rival").hidden) document.getElementById("rw-ok").click(); await w(50); document.querySelector('[data-rtab="boss"]').click(); await w(900); return !!document.querySelector('#boss-list [data-boss="${id}"] .cc-crazy'); })()`;
const bossRun = (id, won, at, gap, side) => `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); if (__td.race.update && Object.hasOwn(__td.race, "update")) { delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); } __td.goHub(); if ("${side}" === "x") await __td.loadToy(); __td.bossIntro("${id}", ${4 + won}, ${won}); document.getElementById("bi-go").click(); await w(500); const r = __td.race, c = r.rivals[0]; r.state = "race"; r.count = 0; r.player.dist = ${at}; if ("${side}" === "x") r.prevIdx = Math.floor(r.player.dist / 0.5); c.dist = r.player.dist + ${gap}; c.${side} = c.lane = "${side}" === "x" ? 1.2 : 0.35; r.raceTime = 9; r.player.speed = c.speed = "${side}" === "x" ? 50 : 9000; r.update(1 / 60); r.popups = []; if (r.view) r.view.snapCam = true; r.update = () => {}; await w("${side}" === "x" ? 1100 : 100); return !!r.crazy && c.boss; })()`;
// 💥 🚚 v1.74 the Boss tab with both modes' crazy races, the card before one, and the race standing still with the rivals or the truck just ahead
const modeSet = (mode, world, won) => `Object.assign(__td.S, { rank: 50, research: { ...__td.S.research, moonTires: 1, snorkel: 1, iceStuds: 1, shrinkRay: 1, skyBalloon: 1, mudTires: 1 }, opened: Object.fromEntries(__td.TRACKS.map(q => [q.id, 1])), owned: __td.CARS.map(c => c.id), paints: __td.PAINTS.map(p => p.id) }); __td.modeCrazy("${mode}", "${world}", ${won});`;
const stillOff = `if (__td.race.update && Object.hasOwn(__td.race, "update")) { delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); }`;
const modeTab = (world, won, more = "") => `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), t = JSON.parse(localStorage.getItem("turbodash.tips") || "{}"); localStorage.setItem("turbodash.tips", JSON.stringify({ ...t, best: 1, kinds: 1, knock: 1, chase: 1 })); ${modeSet("knock", world, won)} ${modeSet("chase", world, won + 1)} __td.goHub(); __td.openTracks(); await w(80); if (!document.getElementById("s-rival").hidden) document.getElementById("rw-ok").click(); await w(50); document.querySelector('[data-rtab="boss"]').click(); await w(300); document.querySelector("[data-chase]").scrollIntoView({ inline: "end", block: "end" }); await w(700); return document.querySelectorAll("#boss-list .cc-crazy").length >= 2; })()`;
const modeCard = (mode, world, won) => `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); ${stillOff} __td.goHub(); ${modeSet(mode, world, won)} __td.openTracks(); __td.modeGo("${mode}"); for (let i = 0; i < 60 && document.getElementById("s-boss").hidden; i++) await w(100); return !document.getElementById("s-boss").hidden; })()`;
const modeRace = (mode, world, won, at, gap) => `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); if (!await ${modeCard(mode, world, won)}) return false; document.getElementById("bi-go").click(); await w(600); const r = __td.race, toy = "x" in r.player, u = toy ? 1 : 200, p = r.player; r.state = "race"; r.count = 0; p.dist = ${at} * u; if (toy) r.prevIdx = Math.floor(p.dist / 0.5); r.rivals.forEach((c, i) => { c.dist = p.dist + (${gap} + i * 9) * u; c[toy ? "x" : "offset"] = c.lane = (toy ? [1.4, -1.6, 0.6, 2, -1.8] : [0.4, -0.5, 0.1, 0.6, -0.4])[i]; c.speed = toy ? 50 : 9000; c.mood = null; }); r.raceTime = 9; p.speed = toy ? 50 : 9000; r.update(1 / 60); r.popups = []; if (r.view) r.view.snapCam = true; r.update = () => {}; await w(toy ? 1100 : 150); return !!r.crazy && !!r["${mode}"]; })()`;
const EXTRA = {
  // 🐾 v1.40 the Garage's pets: the first card, the three for sale with a price the coins cover, and one riding with one
  // more to buy that the coins do not cover
  "s-pettip": petShot("tip", "S.pets = []; S.pet = '';"),
  "s-pets-new": petShot("new", "window.__petCoins = S.coins; S.coins = 1400; S.pets = []; S.pet = '';"),
  "s-pets-ride": petShot("ride", "S.pets = ['bunny', 'puppy']; S.pet = 'bunny'; S.coins = 1400;"),
  // 🐼 v1.52 the pets that come with a rank: at Rank 17 one for sale and one to wait for, and later all five with one riding
  "s-pets-rank": petShot("rank", "window.__petRank = S.rank; S.rank = 17; S.pets = ['bunny', 'puppy', 'kitten']; S.pet = 'bunny'; S.coins = 65000;"),
  "s-pets-five": petShot("five", "S.rank = 19; S.pets = ['bunny', 'puppy', 'kitten', 'panda']; S.pet = 'panda'; S.coins = 65000;"),
  "s-pets-off": `(() => { const S = __td.S; if (window.__petRank) S.rank = window.__petRank; S.pets = []; S.pet = ''; if (window.__petCoins != null) S.coins = window.__petCoins; document.querySelector('[data-gtab="up"]').click(); return true; })()`,
  // v1.47: with the Best car card seen, which opened over the tab, so no picture ever showed it
  // 🎁 v1.53 the surprise in a gift: a paint and a car sticker on the player's first car, then both left off again
  "s-surprise": `(window.__suKeep = JSON.stringify({ car: __td.S.car, look: __td.S.look }), __td.S.car = "zippy", __td.S.look = {}, __td.goHub(), __td.openSurprise("blue"), true)`,
  "s-surprise-sticker": `(__td.goHub(), __td.openSurprise("flames"), true)`,
  // 📯 v1.56 a funny horn in a gift, the Garage's horn button, the card to pick one, and the race's button wearing it
  "s-surprise-horn": `(__td.goHub(), __td.openSurprise("duck"), true)`,
  "s-garage-horn": `(document.getElementById("su-ok").click(), __td.goHub(), window.__hnKeep = JSON.stringify({ horns: __td.S.horns, horn: __td.S.horn }), Object.assign(__td.S, { horns: ["classic", "duck", "cow", "robot", "elephant"], horn: "duck" }), document.querySelector('[data-go="garage"]').dispatchEvent(new MouseEvent("click", { bubbles: true })), !document.getElementById("g-horn").hidden)`,
  "s-horns": `(document.getElementById("g-horn").click(), !document.getElementById("s-horns").hidden)`,
  "s-race-horn": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); document.getElementById("hn-ok").click(); __td.goHub(); __td.startRace(__td.TRACKS.find(t => t.id === "sunny")); await w(300); __td.race.state = "race"; await w(900); return document.getElementById("btn-horn").getAttribute("aria-label") === "Horn"; })()`,
  "s-race-horn-off": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); Object.assign(__td.S, JSON.parse(window.__hnKeep)); __td.goHub(); return true; })()`,
  // 🛞 v1.59 five levels of Tires in a turn: sparks off both back wheels. The race stands still, since the picture is taken 0.7 s later
  "s-race-tires": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), S = __td.S; window.__tiKeep = JSON.stringify({ car: S.car, ups: S.ups, look: S.look }); Object.assign(S, { car: "zippy", look: {}, ups: { ...S.ups, zippy: { engine: 3, turbo: 3, tires: 5, magnet: 0 } } }); __td.goHub(); __td.startRace(__td.TRACKS.find(t => t.id === "farm")); await w(300); const r = __td.race; r.state = "race"; r.lite = false; const g = r.T.segs, i = g.findIndex((q, k) => k > 60 && g.slice(k, k + 40).every(z => Math.abs(z.curve) > 1.2)); r.player.dist = (i + 8) * 200; r.player.speed = 11000; for (let k = 0; k < 24; k++) { r.player.offset = 0; r.update(1 / 60); } r.popups = []; r.update = () => {}; return r.player.air <= 0 && r.parts.some(q => q.streak); })()`,   // lite: v1.77 full effects, since a machine under load drops to Simple by itself and the sparks were gone at one size
  "s-race-tires-off": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); Object.assign(__td.S, JSON.parse(window.__tiKeep)); __td.goHub(); return true; })()`,
  // 🎩 v1.60 a rival with a hat: the card, the race with it a little ahead and far ahead, the lost and the won card, the Garage with a hat on, a pet wearing it, and all the hats
  "s-dare": `(window.__haKeep = JSON.stringify({ hats: __td.S.hats, hat: __td.S.hat, dareLost: __td.S.dareLost, car: __td.S.car, pet: __td.S.pet, pets: __td.S.pets, horns: __td.S.horns, horn: __td.S.horn, look: __td.S.look }), document.getElementById("su-ok").click(), Object.assign(__td.S, { hats: ["party"], hat: "", dareLost: 0, car: "bolt", owned: [...new Set([...__td.S.owned, "bolt"])], pet: "", look: {} }), __td.goHub(), __td.dare({ hat: "cowboy", i: 3 }), __td.startRace(__td.TRACKS.find(t => t.id === "farm")), !document.getElementById("s-dare").hidden)`,
  "s-race-dare": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); document.getElementById("da-go").click(); await w(300); const r = __td.race; r.state = "race"; r.player.dist = 60 * 200; r.rivals.forEach((c, i) => { c.dist = r.player.dist + (i === 3 ? 7 : 30 + i * 12) * 200; c.offset = c.lane = i % 2 ? 0.45 : -0.45; c.mood = null; }); r.raceTime = 9; r.update(1 / 60); r.popups = []; r.update = () => {}; return r.rivals[3].def.hat === "cowboy"; })()`,
  "s-race-dare-far": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), r = __td.race; delete r.update; r.rivals.forEach((c, i) => { c.dist = r.player.dist + (i === 3 ? 40 : 60 + i * 12) * 200; }); r.raceTime = 9; r.update(1 / 60); r.popups = []; r.update = () => {}; await w(50); return true; })()`,
  "s-race-dare-off": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); __td.dare(null); __td.goHub(); return true; })()`,
  "s-race-dare-toy": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); Object.assign(__td.S, { hats: ["party"], hat: "party", car: "bolt" }); __td.dare({ hat: "pirate", i: 3 }); for (let k = 0; k < 60 && document.getElementById("s-dare").hidden; k++) { __td.startRace(__td.TRACKS.find(t => t.id === "bedroom")); await w(250); } document.getElementById("da-go").click(); await w(1200); const r = __td.race; r.state = "race"; r.player.dist = 40; r.rivals.forEach((c, i) => { c.dist = 40 + (i === 3 ? 9 : 26 + i * 9); c.mood = null; }); r.raceTime = 9; r.update(1 / 60); r.popups = []; r.update = () => {}; return r.rivals[3].def.hat === "pirate"; })()`,
  "s-race-dare-toy-pet": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); Object.assign(__td.S, { pets: ["bunny"], pet: "bunny" }); __td.startRace(__td.TRACKS.find(t => t.id === "bedroom")); await w(1500); const r = __td.race; r.state = "race"; r.player.dist = 40; r.rivals.forEach((c, i) => { c.dist = 40 + (i === 3 ? 25 : 45 + i * 9); c.mood = null; }); r.raceTime = 9; r.update(1 / 60); r.popups = []; r.update = () => {}; return true; })()`,
  "s-race-dare-toy-off": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); __td.dare(null); Object.assign(__td.S, { pets: [], pet: "" }); __td.goHub(); return true; })()`,
  "s-result-dare-lost": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); __td.atTrack("farm"); __td.dareResult({ hat: "cowboy", i: 3 }); __td.showResult({ place: 4, coins: 60, time: 43, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [4, 1, 2, 0, 3, 5] }); document.getElementById("r-replay").hidden = false; await w(200); return !document.getElementById("r-dare").hidden; })()`,
  "s-surprise-hat": `(__td.S.hats = ["party", "cowboy"], __td.goHub(), __td.openHat("cowboy"), true)`,
  "s-garage-hat": `(document.getElementById("su-wear").click(), Object.assign(__td.S, { horns: ["classic", "duck"], horn: "duck" }), __td.goHub(), ${tap("garage")}, !document.getElementById("g-hat").hidden)`,
  "s-garage-hat-pet": `(Object.assign(__td.S, { pets: ["puppy"], pet: "puppy" }), __td.goHub(), ${tap("garage")}, !document.getElementById("g-hat").hidden)`,
  "s-hats": `(document.getElementById("g-hat").click(), !document.getElementById("s-hats").hidden)`,
  "s-hats-all": `(__td.S.hats = __td.HATS.map(h => h.id), document.getElementById("g-hat").click(), document.querySelectorAll("#ht-grid [data-hat]").length === __td.HATS.length)`,
  "s-hats-off": `(document.getElementById("ht-ok").click(), Object.assign(__td.S, JSON.parse(window.__haKeep)), __td.goHub(), true)`,
  "s-surprise-off": `(Object.assign(__td.S, JSON.parse(window.__suKeep)), document.getElementById("su-ok").click(), __td.goHub(), true)`,
  // 🤪 v1.61 crazy races: every card, five of the races, and the won one
  "s-crazy-keep": `(window.__czKeep = JSON.stringify({ crazy: __td.S.crazy, car: __td.S.car, look: __td.S.look, pet: __td.S.pet, coins: __td.S.coins, seen: __td.S.seen, museum: __td.S.museum, lastTrack: __td.S.lastTrack }), Object.assign(__td.S, { car: "bolt", look: {}, pet: "" }), true)`,
  "s-crazy": `(async () => { __td.goHub(); __td.crazy("giant"); __td.startRace(__td.TRACKS.find(t => t.id === "farm")); return !document.getElementById("s-crazy").hidden; })()`,
  "s-crazy-coins": `(async () => { __td.goHub(); __td.crazy("coins"); __td.startRace(__td.TRACKS.find(t => t.id === "farm")); return !document.getElementById("s-crazy").hidden; })()`,
  "s-crazy-moon": `(async () => { __td.goHub(); __td.crazy("moon"); __td.startRace(__td.TRACKS.find(t => t.id === "farm")); return !document.getElementById("s-crazy").hidden; })()`,
  "s-crazy-pads": `(async () => { __td.goHub(); __td.crazy("pads"); __td.startRace(__td.TRACKS.find(t => t.id === "farm")); return !document.getElementById("s-crazy").hidden; })()`,
  "s-crazy-tiny": `(async () => { __td.goHub(); __td.crazy("tiny"); __td.startRace(__td.TRACKS.find(t => t.id === "farm")); return !document.getElementById("s-crazy").hidden; })()`,
  "s-crazy-jumps": `(async () => { __td.goHub(); __td.crazy("jumps"); __td.startRace(__td.TRACKS.find(t => t.id === "farm")); return !document.getElementById("s-crazy").hidden; })()`,
  "s-crazy-turbo": `(async () => { __td.goHub(); __td.crazy("turbo"); __td.startRace(__td.TRACKS.find(t => t.id === "farm")); return !document.getElementById("s-crazy").hidden; })()`,
  "s-crazy-boxes": `(async () => { __td.goHub(); __td.crazy("boxes"); __td.startRace(__td.TRACKS.find(t => t.id === "farm")); return !document.getElementById("s-crazy").hidden; })()`,
  "s-crazy-two": `(async () => { __td.goHub(); __td.crazy("giant+moon"); __td.startRace(__td.TRACKS.find(t => t.id === "farm")); return !document.getElementById("s-crazy").hidden; })()`,
  // 🌙 v1.62 the same on the Moon: its own look, its Star road, and two at once
  "s-crazy-stars": `(async () => { __td.goHub(); __td.crazy("stars"); __td.startRace(__td.TRACKS.find(t => t.id === "crater")); return !document.getElementById("s-crazy").hidden; })()`,
  "s-crazy-moongiant": `(async () => { __td.goHub(); __td.crazy("giant"); __td.startRace(__td.TRACKS.find(t => t.id === "crater")); return !document.getElementById("s-crazy").hidden; })()`,
  "s-crazy-moontwo": `(async () => { __td.goHub(); __td.crazy("tiny+stars"); __td.startRace(__td.TRACKS.find(t => t.id === "crater")); return !document.getElementById("s-crazy").hidden; })()`,
  // 🌊❄️ v1.63 Deep Blue and Glacier Rink
  "s-crazy-bubbles": crazyCard("bubbles", "kelp"),
  "s-crazy-seatwo": crazyCard("tiny+bubbles", "kelp"),
  "s-crazy-blocks": toyCard("blocks", "kitchen"),
  "s-crazy-pillows": toyCard("pillows", "kitchen"),
  "s-crazy-toygiant": toyCard("giant", "kitchen"),
  "s-crazy-toytwo": toyCard("tiny+blocks", "kitchen"),
  // ☁️ v1.65 Cloud Kingdom
  "s-crazy-balloons": toyCard("balloons", "windy"),
  "s-crazy-rainbows": toyCard("rainbows", "bounce"),
  "s-crazy-skytwo": toyCard("giant+balloons", "windy"),
  // 🌴 v1.66 Dino Jungle
  "s-crazy-eggs": toyCard("eggs", "stampede"),
  "s-crazy-vines": toyCard("vines", "vines"),
  "s-crazy-wildtwo": toyCard("giant+eggs", "stampede"),
  "s-crazy-three": crazyCard("giant+coins+moon", "farm"),   // v1.67 three at once: one road with all of it
  "s-crazy-three2": crazyCard("pads+tiny+turbo", "space"),
  "s-crazy-three3": crazyCard("moon+jumps+turbo", "candy"),
  "s-crazy-moonthree": crazyCard("giant+turbo+stars", "crater"),
  "s-crazy-seathree": crazyCard("tiny+turbo+bubbles", "kelp"),
  "s-crazy-icethree": crazyCard("moon+tiny+balls", "frozenlake"),
  "s-crazy-space": crazyCard("likespace", "farm"),   // v1.69 dress-up races: the favorite road in another road's look
  "s-crazy-beach": crazyCard("likebeach", "farm"),
  "s-crazy-factory": crazyCard("likefactory", "farm"),
  "s-crazy-caves": crazyCard("likecaves+coins", "farm"),
  "s-crazy-haunted": crazyCard("likehaunted+giant", "candy"),
  "s-crazy-mooncandy": crazyCard("likecandy", "crater"),   // v1.70 roads off Earth in an Earth road's look, and a look with a pair
  "s-crazy-moonpirate": crazyCard("likepirate+giant+stars", "crater"),
  "s-crazy-toycandy": toyCard("likecandy", "kitchen"),   // v1.71 a 3D road in an Earth road's look, with one of its own twists, and with a pair
  "s-crazy-skysnow": toyCard("likesnow+rainbows", "windy"),
  "s-crazy-wildspace": toyCard("likespace+giant+vines", "vines"),
  "s-crazy-toybeach": toyCard("likebeach+tiny+blocks", "kitchen"),
  "s-crazy-seafarm": crazyCard("likefarm+giant+bubbles", "kelp"),
  "s-crazy-icelava": crazyCard("likelava+balls", "frozenlake"),
  "s-crazy-seatiny": crazyCard("likehaunted+pads+tiny", "kelp"),
  "s-crazy-balls": crazyCard("balls", "frozenlake"),
  "s-crazy-icetwo": crazyCard("moon+balls", "frozenlake"),
  "s-race-crazy-giant": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); if (__td.race.update && Object.hasOwn(__td.race, "update")) { delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); } __td.goHub(); __td.crazy("giant"); __td.startRace(__td.TRACKS.find(t => t.id === "farm")); await w(100); document.getElementById("cz-go").click(); await w(300); const r = __td.race; r.state = "race"; r.player.dist = 60 * 200; r.rivals.forEach((c, i) => { c.dist = r.player.dist + (4 + i * 7) * 200; c.offset = c.lane = [0.5, -0.5, 0.1, 0.55, -0.4][i]; c.mood = null; }); r.raceTime = 9; r.player.speed = 9000; r.update(1 / 60); r.popups = []; r.update = () => {}; return r.crazy.id === "giant"; })()`,
  "s-race-crazy-tiny": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); if (__td.race.update && Object.hasOwn(__td.race, "update")) { delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); } __td.goHub(); __td.crazy("tiny"); __td.startRace(__td.TRACKS.find(t => t.id === "farm")); await w(100); document.getElementById("cz-go").click(); await w(300); const r = __td.race; r.state = "race"; r.player.dist = 60 * 200; r.rivals.forEach((c, i) => { c.dist = r.player.dist + (4 + i * 7) * 200; c.offset = c.lane = [0.5, -0.5, 0.1, 0.55, -0.4][i]; c.mood = null; }); r.raceTime = 9; r.player.speed = 9000; r.update(1 / 60); r.popups = []; r.update = () => {}; return r.crazy.id === "tiny"; })()`,
  "s-race-crazy-coins": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); if (__td.race.update && Object.hasOwn(__td.race, "update")) { delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); } __td.goHub(); __td.crazy("coins"); __td.startRace(__td.TRACKS.find(t => t.id === "snow")); await w(100); document.getElementById("cz-go").click(); await w(300); const r = __td.race; r.state = "race"; r.player.dist = (r.T.segs.findIndex((s, k) => k > 60 && r.T.segs.slice(k, k + 40).filter(q => q.coins.length).length > 5) - 19) * 200; r.rivals.forEach((c, i) => { c.dist = r.player.dist + (16 + i * 12) * 200; c.offset = c.lane = [0.5, -0.5, 0.1, 0.55, -0.4][i]; c.mood = null; }); r.raceTime = 9; r.player.speed = 9000; r.update(1 / 60); r.popups = []; r.update = () => {}; return r.crazy.id === "coins"; })()`,
  "s-race-crazy-jumps": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); if (__td.race.update && Object.hasOwn(__td.race, "update")) { delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); } __td.goHub(); __td.crazy("jumps"); __td.startRace(__td.TRACKS.find(t => t.id === "river")); await w(100); document.getElementById("cz-go").click(); await w(300); const r = __td.race; r.state = "race"; r.player.dist = (r.T.segs.findIndex((s, k) => k > 60 && s.rampStart) - 28) * 200; r.rivals.forEach((c, i) => { c.dist = r.player.dist + (4 + i * 7) * 200; c.offset = c.lane = [0.5, -0.5, 0.1, 0.55, -0.4][i]; c.mood = null; }); r.raceTime = 9; r.player.speed = 9000; r.update(1 / 60); r.popups = []; r.update = () => {}; return r.crazy.id === "jumps"; })()`,
  "s-race-crazy-moon": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); if (__td.race.update && Object.hasOwn(__td.race, "update")) { delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); } __td.goHub(); __td.crazy("moon"); __td.startRace(__td.TRACKS.find(t => t.id === "farm")); await w(100); document.getElementById("cz-go").click(); await w(300); const r = __td.race; r.state = "race"; r.player.dist = 140 * 200; r.rivals.forEach((c, i) => { c.dist = r.player.dist + (4 + i * 7) * 200; c.offset = c.lane = [0.5, -0.5, 0.1, 0.55, -0.4][i]; c.mood = null; }); r.raceTime = 9; r.player.speed = 9000; r.player.air = 1500; r.update(1 / 60); r.popups = []; r.update = () => {}; return r.crazy.id === "moon"; })()`,
  "s-race-crazy-stars": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); if (__td.race.update && Object.hasOwn(__td.race, "update")) { delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); } __td.goHub(); __td.crazy("stars"); __td.startRace(__td.TRACKS.find(t => t.id === "crater")); await w(100); document.getElementById("cz-go").click(); await w(300); const r = __td.race; r.state = "race"; r.player.dist = (r.T.segs.findIndex((s, k) => k > 60 && s.star != null && r.T.segs.slice(k, k + 80).filter(q => q.star != null).length > 2) - 30) * 200; r.rivals.forEach((c, i) => { c.dist = r.player.dist + (16 + i * 9) * 200; c.offset = c.lane = [0.5, -0.5, 0.1, 0.55, -0.4][i]; c.mood = null; }); r.raceTime = 9; r.player.speed = 9000; r.update(1 / 60); r.popups = []; r.update = () => {}; return r.crazy.id === "stars"; })()`,
  "s-race-crazy-moongiant": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); if (__td.race.update && Object.hasOwn(__td.race, "update")) { delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); } __td.goHub(); __td.crazy("giant"); __td.startRace(__td.TRACKS.find(t => t.id === "crater")); await w(100); document.getElementById("cz-go").click(); await w(300); const r = __td.race; r.state = "race"; r.player.dist = 60 * 200; r.rivals.forEach((c, i) => { c.dist = r.player.dist + (6 + i * 7) * 200; c.offset = c.lane = [0.5, -0.5, 0.1, 0.55, -0.4][i]; c.mood = null; }); r.player.offset = -0.5; r.raceTime = 9; r.player.speed = 9000; r.update(1 / 60); r.popups = []; r.update = () => {}; return r.crazy.id === "giant"; })()`,
  "s-race-crazy-bubbles": crazyRace("bubbles", "kelp", "r.T.segs.findIndex((s, k) => k > 60 && s.ventTop && s.vent && r.T.segs.slice(k, k + 70).filter(q => q.ventTop).length > 1 && r.T.segs.slice(k - 14, k + 60).every(q => Math.abs(q.p2.world.y - r.T.segs[k].p1.world.y) < 700 && Math.abs(q.curve) < 2.5)) - 1", 22),
  "s-race-crazy-balls": crazyRace("balls", "frozenlake", "r.T.segs.findIndex((s, k) => k > 60 && s.ball && r.T.segs.slice(k, k + 80).filter(q => q.ball).length > 2) + 6", 30),
  // 🧸 v1.64 the 3D ones (at: the player's place along the track, more: what happens before the picture)
  "s-race-crazy-three": crazyRace("giant+coins+moon", "farm", "r.T.segs.findIndex((s, k) => k > 60 && r.T.segs.slice(k, k + 40).filter(q => q.coins.some(c => c.big)).length > 5)", 14),   // v1.67
  "s-race-crazy-three2": crazyRace("pads+tiny+turbo", "farm", "r.T.segs.findIndex((s, k) => k > 60 && s.boost !== null) - 12", 14),
  "s-race-crazy-space": crazyRace("likespace", "farm", "60", 14),   // v1.69
  "s-race-crazy-mooncandy": crazyRace("likecandy", "crater", "r.T.segs.findIndex((s, k) => k > 60 && s.rampStart) - 32", 14),   // v1.70
  "s-race-crazy-seafarm": crazyRace("likefarm", "kelp", "r.T.segs.findIndex((s, k) => k > 60 && s.current && r.T.segs[k + 25].current) + 4", 14),
  "s-race-crazy-icelava": crazyRace("likelava+balls", "icebridge", "r.T.segs.findIndex(s => s.bridgeStart) - 6", 14),
  "s-race-crazy-candy": crazyRace("likecandy+coins", "farm", "60", 14),
  "s-race-crazy-haunted": crazyRace("likehaunted", "farm", "60", 14),
  "s-race-crazy-blocks": crazyToy("blocks", "toybox", "r.T.blocks[15].s - 26", 60),
  "s-race-crazy-smash": crazyToy("blocks", "kitchen", "r.T.blocks[8].s - 1", 60, "r.player.x = r.T.blocks[8].x; r.player.speed = 60; for (let i = 0; i < 16; i++) r.update(1 / 60);"),
  "s-race-crazy-pillows": crazyToy("pillows", "kitchen", "(r.T.clouds.find(q => q.s0 > 470 && q.x) || r.T.clouds[0]).s0 - 13", 70),
  "s-race-crazy-toycandy": crazyToy("likecandy", "kitchen", "r.T.boxes[1].s - 30", 12),   // v1.71
  "s-race-crazy-toyspace": crazyToy("likespace+giant+blocks", "bedtime", "20", 14),
  "s-race-crazy-skysnow": crazyToy("likesnow+rainbows", "windy", "20", 14),
  "s-race-crazy-wildbeach": crazyToy("likebeach+eggs", "stampede", "20", 14),
  "s-race-crazy-wildhaunt": crazyToy("likehaunted", "vines", "20", 14),
  "s-race-crazy-toygiant": crazyToy("giant", "kitchen", "r.T.boxes[1].s - 30", 6),
  "s-race-crazy-toytiny": crazyToy("tiny", "kitchen", "r.T.boxes[1].s - 30", 10),
  "s-race-crazy-toycoins": crazyToy("coins", "kitchen", "r.T.boxes[1].s - 30", 40),
  "s-race-crazy-balloons": crazyToy("balloons", "windy", "r.T.blocks[12].s - 22", 60),
  "s-race-crazy-pop": crazyToy("balloons", "windy", "r.T.blocks[12].s - 1", 60, "r.runStats.pops = 1; r.player.x = r.T.blocks[12].x; for (let i = 0; i < 8; i++) r.update(1 / 60);"),
  "s-race-crazy-rainbows": crazyToy("rainbows", "bounce", "r.T.rainbows.find(q => q.s1 - q.s0 > 90).s0 + 8", 50),
  "s-race-crazy-skygiant": crazyToy("giant+rainbows", "windy", "r.T.boxes[1].s - 30", 6),
  "s-race-crazy-eggs": crazyToy("eggs", "stampede", "r.T.blocks.find((b, k) => b.s > 100 && b.x && r.T.blocks[k + 1].s - b.s < 40 && r.T.boxes.every(x => x.s > b.s + 15 || x.s < b.s - 22) && Math.abs(r.T.k[b.i]) < 0.012).s - 17", 60),
  "s-race-crazy-hatch": crazyToy("eggs", "stampede", "r.T.blocks.find((b, k) => b.s > 100 && b.x && r.T.blocks[k + 1].s - b.s < 40 && r.T.boxes.every(x => x.s > b.s + 15 || x.s < b.s - 22) && Math.abs(r.T.k[b.i]) < 0.012).s - 1", 60, "r.player.x = r.T.blocks.find((b, k) => b.s > 100 && b.x && r.T.blocks[k + 1].s - b.s < 40 && r.T.boxes.every(x => x.s > b.s + 15 || x.s < b.s - 22) && Math.abs(r.T.k[b.i]) < 0.012).x; for (let i = 0; i < 15; i++) { r.update(1 / 60); }"),
  "s-race-crazy-vines": crazyToy("vines", "vines", "r.T.vines[4].s0 - 18", 60),
  "s-race-crazy-swing": crazyToy("vines", "vines", "r.T.vines[4].s0 - 1", 60, "r.player.x = r.T.vines[4].x; for (let i = 0; i < 26; i++) r.update(1 / 60);"),
  "s-race-crazy-eggnight": crazyToy("giant+eggs", "volcano", "r.T.blocks.find((b, k) => b.s > 100 && b.x && r.T.blocks[k + 1].s - b.s < 40 && r.T.boxes.every(x => x.s > b.s + 15 || x.s < b.s - 22) && Math.abs(r.T.k[b.i]) < 0.012).s - 16", 32),
  "s-race-crazy-off": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); __td.crazy(null); __td.goHub(); return true; })()`,
  "s-result-crazy": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); __td.atTrack("farm"); __td.crazyResult("moon"); __td.S.mastery["farm:" + __td.S.diff] = 5; __td.showResult({ place: 1, coins: 60, time: 43, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [0, 1, 2, 3, 4, 5] }); document.getElementById("r-replay").hidden = false; await w(200); return /Crazy driving/.test(document.getElementById("r-sub").textContent); })()`,
  // 👑 v1.73 crazy bosses: the tab with a card and its marks, two cards before the race, both engines' races standing still, and the won one
  "s-tracks-crazyboss": bossTabShot("earth", "bruno", 2),
  "s-tracks-crazyboss-ice": bossTabShot("glacier", "fang", 5),
  "s-tracks-crazyboss-sky": bossTabShot("cloud", "nimbus", 5),
  "s-boss-crazy": `(__td.bossIntro("bruno", 4, 0), true)`, "s-boss-crazy-eggs": `(__td.bossIntro("chomp", 8, 4), true)`, "s-boss-crazy-balls": `(__td.bossIntro("fang", 12, 8), true)`, "s-boss-crazy-tiny": `(__td.bossIntro("luna", 7, 3), true)`,
  "s-race-crazyboss": bossRun("bruno", 0, "60 * 200", "9 * 200", "offset"), "s-race-crazyboss-stars": bossRun("luna", 6, "(r.T.segs.findIndex((s, k) => k > 60 && s.star != null) - 14) * 200", "8 * 200", "offset"),
  "s-race-crazyboss-toy": bossRun("windup", 0, "r.T.boxes[1].s - 30", "12", "x"),
  "s-race-crazyboss-off": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); delete __td.race.update; document.getElementById("btn-pause").click(); await w(200); document.getElementById("btn-quit").click(); await w(300); __td.goHub(); return true; })()`,
  "s-result-crazyboss": `(async () => { __td.S.bosses.bruno = 6; __td.S.bossCrazy = { bruno: 2 }; __td.bossResult("bruno", 1); document.getElementById("r-replay").hidden = false; return document.querySelectorAll("#r-unlock .cc-crazy i").length === 8; })()`,
  // 💥 🚚 v1.74 crazy races of Last Car Out and the Coin Truck
  "s-tracks-modes": modeTab("earth", 2), "s-tracks-modes-ice": modeTab("glacier", 3), "s-tracks-modes-toy": modeTab("toy", 4),
  "s-boss-knock-giant": modeCard("knock", "earth", 0), "s-boss-knock-boxes": modeCard("knock", "moon", 5), "s-boss-chase-giant": modeCard("chase", "ocean", 0), "s-boss-chase-tiny": modeCard("chase", "glacier", 4), "s-boss-chase-eggs": modeCard("chase", "jungle", 4),
  "s-race-knock-giant": modeRace("knock", "earth", 0, 160, 7), "s-race-chase-giant": modeRace("chase", "earth", 0, 160, 9), "s-race-chase-tiny": modeRace("chase", "earth", 4, 160, 7), "s-race-chase-balls": modeRace("chase", "glacier", 8, 200, 9), "s-race-chase-giant-toy": modeRace("chase", "toy", 0, 60, 13),
  "s-race-modes-off": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); ${stillOff} __td.goHub(); return true; })()`,
  "s-result-modes": `(__td.S.world = "earth", __td.modeCrazy("chase", "earth", 2), __td.chaseResult(5), document.getElementById("r-replay").hidden = false, document.querySelectorAll("#r-unlock .cc-crazy i").length === 8)`,
  "s-result-modes-out": `(__td.modeCrazy("knock", "earth", 2), __td.knockResult(1), document.getElementById("r-replay").hidden = false, document.querySelectorAll("#r-unlock .cc-crazy i").length === 8)`,
  "s-crazy-off": `(Object.assign(__td.S, JSON.parse(window.__czKeep)), __td.goHub(), true)`,
  // 🐢 v1.54 the ways out after a run of losses: an easier track won before, and Easy on the same track beside the 🔧 button
  "s-result-way": `(async () => { const S = __td.S, w = ms => new Promise(r => setTimeout(r, ms)); window.__wayKeep ||= JSON.stringify(S); Object.assign(S, { car: "zippy", owned: ["zippy"], stats: Object.fromEntries(Object.keys(S.stats).map(k => [k, 0])), look: {}, pet: "", ups: { zippy: { engine: 5, turbo: 5, tires: 5, magnet: 0 } }, diff: "normal", world: "earth", rank: 2, coins: 0, bestD: { "beach:normal": 1 }, opened: { desert: 1, beach: 1 }, history: [{ d: "2027-01-01", t: "desert", df: "normal", p: 4, c: 10 }] }); __td.goHub(); __td.atTrack("desert"); __td.showResult({ place: 5, behind: 2.4, coins: 60, time: 43, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [2, 1, 3, 4, 0, 5] }); document.getElementById("sticker-pop").hidden = true; await w(400); document.querySelector(".chest").click(); await w(3600); if (!document.getElementById("s-surprise").hidden) document.getElementById("su-ok").click(); await w(1200); for (let k = 0; k < 6 && !document.getElementById("s-newcar").hidden; k++) { document.getElementById("nc-ok").click(); await w(250); } return !document.getElementById("s-result").hidden && !document.getElementById("btn-way").hidden; })()`,
  "s-result-way-easy": `(async () => { const S = __td.S, w = ms => new Promise(r => setTimeout(r, ms)); window.__wayKeep ||= JSON.stringify(S); Object.assign(S, { car: "zippy", owned: ["zippy"], stats: Object.fromEntries(Object.keys(S.stats).map(k => [k, 0])), look: {}, pet: "", ups: { zippy: { engine: 1, turbo: 0, tires: 0, magnet: 0 } }, diff: "normal", world: "earth", rank: 2, coins: 5000, bestD: {}, opened: { desert: 1, beach: 1 }, history: [{ d: "2027-01-01", t: "desert", df: "normal", p: 4, c: 10 }] }); __td.goHub(); __td.atTrack("sunny"); __td.showResult({ place: 5, behind: 2.4, coins: 60, time: 43, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [2, 1, 3, 4, 0, 5] }); document.getElementById("sticker-pop").hidden = true; await w(400); document.querySelector(".chest").click(); await w(3600); if (!document.getElementById("s-surprise").hidden) document.getElementById("su-ok").click(); await w(1200); for (let k = 0; k < 6 && !document.getElementById("s-newcar").hidden; k++) { document.getElementById("nc-ok").click(); await w(250); } return !document.getElementById("s-result").hidden && !document.getElementById("btn-way").hidden; })()`,
  // 🏁 v1.58 a close 2nd place, and a 4th place just as close
  "s-result-gap": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); __td.atTrack("desert"); __td.showResult({ place: 2, behind: 0.6, coins: 60, time: 43, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [1, 0, 2, 3, 4, 5] }); document.getElementById("sticker-pop").hidden = true; document.getElementById("r-replay").hidden = false; await w(1200); await w(1200); for (let k = 0; k < 6 && !document.getElementById("s-newcar").hidden; k++) { document.getElementById("nc-ok").click(); await w(250); } return !document.getElementById("s-result").hidden && !document.getElementById("r-gap").hidden; })()`,
  "s-result-gap-4": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); __td.atTrack("desert"); __td.showResult({ place: 4, behind: 0.9, coins: 60, time: 43, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [3, 1, 2, 0, 4, 5] }); document.getElementById("sticker-pop").hidden = true; document.getElementById("r-replay").hidden = false; await w(1200); await w(1200); for (let k = 0; k < 6 && !document.getElementById("s-newcar").hidden; k++) { document.getElementById("nc-ok").click(); await w(250); } return !document.getElementById("s-result").hidden && !document.getElementById("r-gap").hidden; })()`,
  // 🔑 v1.54.1 a win on Easy that opened nothing, and the lock it leaves on the list
  "s-result-way-won": `(async () => { const S = __td.S, w = ms => new Promise(r => setTimeout(r, ms)); Object.assign(S, { diff: "easy", bestD: {}, best: {}, opened: {}, mastery: {}, rank: 1, coins: 200, history: [] }); __td.goHub(); __td.atTrack("sunny"); __td.showResult({ place: 1, coins: 60, time: 43, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [0, 2, 1, 3, 4, 5] }); document.getElementById("sticker-pop").hidden = true; await w(400); document.querySelector(".chest").click(); await w(3600); if (!document.getElementById("s-surprise").hidden) document.getElementById("su-ok").click(); S.diff = "normal"; await w(1200); for (let k = 0; k < 6 && !document.getElementById("s-newcar").hidden; k++) { document.getElementById("nc-ok").click(); await w(250); } return !document.getElementById("s-result").hidden && !document.getElementById("btn-way").hidden; })()`,
  "s-tracks-way": `(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), $ = i => document.getElementById(i); __td.goHub(); ${tap("race")}; await w(200); if (!$("s-rival").hidden) $("rw-ok").click(); await w(200); document.querySelector('[data-rtab="race"]')?.click(); return !$("s-tracks").hidden && !!document.querySelector("#track-list .need .tc-need + .tc-need, #track-list .need .tc-need ~ .tc-need"); })()`,
  "s-result-way-off": `(Object.assign(__td.S, JSON.parse(window.__wayKeep)), __td.goHub(), true)`,
  "s-tracks-boss": `((() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); t.best = 1; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), __td.goHub(), ${tap("race")}, document.querySelector('[data-rtab="boss"]').click(), true)`,
  "s-boss-again": `(__td.bossIntro("bruno", 1), true)`,
  "s-result-boss": `(__td.bossResult("bruno", 1), true)`,
  // v1.17: the Best chip's card and the chips, from the same save driving Zippy (it drives its fastest car otherwise),
  // and the Garage's Best row on its fastest car
  "s-bestcar": `(__td.S.car = "zippy", (() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); delete t.best; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), __td.goHub(), ${tap("race")}, true)`,
  "s-tracks-best": `(document.querySelector('[data-rtab="races"]').click(), document.getElementById("bc-ok").click(), true)`,
  "s-garage-best": `(__td.S.car = __mid().car, __td.goHub(), ${tap("garage")}, true)`,
  // v1.18: the world preview card, which gained a 🔊 speaker (the audit already opened it, the pictures never had)
  "s-preview": `(() => { const S = __td.S, was = [S.rank, S.research]; S.rank = 19; S.research = { ...S.research, moonTires: 0 }; __td.goHub(); __td.show("s-tracks"); __td.openPreview("moon"); [S.rank, S.research] = was; return /Rank/.test(document.getElementById("pv-info").textContent); })()`,
  // v1.19: the "New car!" card of a special car, the Garage on that car (its power line), and the All cars grid with
  // the Moon open and a ring counter part way (a copy of the Rank 16 save, put back after)
  "s-newcar": `(__td.goHub(), __td.newCar("hopper"), true)`,
  // v1.30: Cloud Kingdom's special car, the Cloud Puff, on its "New car!" card
  "s-newcar-puff": `(__td.goHub(), __td.newCar("puff"), true)`,
  "s-garage-perk": `(document.getElementById("nc-drive").click(), __td.goHub(), ${tap("garage")}, true)`,
  "s-garage-earn": `(Object.assign(__td.S, { rank: 21, car: __mid().car, owned: __mid().owned, research: { ...__mid().research, moonTires: 1 }, stats: { ...__mid().stats, rings: 137 } }), __td.goHub(), ${tap("garage")}, document.getElementById("g-gridbtn").click(), [...document.querySelectorAll(".gg-head")].find(h => h.textContent.startsWith("Moon"))?.scrollIntoView(), true)`,
  // v1.20: the Moon's track list with the Moon Hopper's counter chip (same save as above), and its tap into the Garage
  "s-tracks-earn": `(__td.S.world = "moon", __td.goHub(), ${tap("race")}, true)`,
  "s-garage-earntap": `(document.getElementById("ec-chip").click(), true)`,
  // 💥 v1.48 Last Car Out: its card on the Boss tab, its first card, and its result cards (a win, the paint, out early)
  "s-tracks-knock": `((() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); t.best = 1; delete t.knock; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), Object.assign(__td.S, __mid(), { world: "earth", knock: { lvl: 17, best: 17, wins: 2, races: 5 } }), __td.goHub(), ${tap("race")}, !document.getElementById("s-rival").hidden && document.getElementById("rw-ok").click(), document.querySelector('[data-rtab="boss"]').click(), document.querySelector("[data-knock]").scrollIntoView({ inline: "center" }), true)`,
  "s-knocktip": `(document.querySelector("[data-knock]").click(), !document.getElementById("s-knocktip").hidden)`,
  "s-result-knock": `(__td.S.knock = { lvl: 17, best: 17, wins: 2, races: 5 }, __td.knockResult(1), true)`,
  "s-result-knock-paint": `(__td.S.paints = ["stock"], __td.S.knock = { lvl: 17, best: 17, wins: 4, races: 5 }, __td.knockResult(1), true)`,
  "s-result-knock-out": `(__td.S.paints = ["stock"], __td.S.knock = { lvl: 17, best: 17, wins: 2, races: 5 }, __td.knockResult(4), true)`,
  // 🚚 v1.49 the Coin Truck: the same pictures
  "s-tracks-chase": `((() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); t.best = 1; t.knock = 1; delete t.chase; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), Object.assign(__td.S, __mid(), { world: "earth", chase: { lvl: 27, best: 27, wins: 2, races: 5 } }), __td.goHub(), ${tap("race")}, !document.getElementById("s-rival").hidden && document.getElementById("rw-ok").click(), document.querySelector('[data-rtab="boss"]').click(), document.querySelector("[data-chase]").scrollIntoView({ inline: "center" }), true)`,
  "s-chasetip": `(document.querySelector("[data-chase]").click(), !document.getElementById("s-chasetip").hidden)`,
  "s-result-chase": `(__td.S.chase = { lvl: 27, best: 27, wins: 2, races: 5 }, __td.chaseResult(5), true)`,
  "s-result-chase-paint": `(__td.S.paints = ["stock"], __td.S.chase = { lvl: 27, best: 27, wins: 14, races: 25 }, __td.chaseResult(5), true)`,
  // v1.50: the count toward the truck itself, the win that gives it, its card, the Garage with it, and as a mystery
  "s-tracks-chase-car": `(Object.assign(__td.S, __mid(), { world: "earth", paints: ["stock", "chocolate"], chase: { lvl: 41, best: 43, wins: 16, races: 35 } }), __td.goHub(), ${tap("race")}, document.getElementById("s-rival").hidden || document.getElementById("rw-ok").click(), document.querySelector('[data-rtab="boss"]').click(), document.querySelector("[data-chase]").scrollIntoView({ inline: "center" }), true)`,
  ...Object.fromEntries([["cup", "greenMachine", 21], ["boss", "thunder", 21], ["rings", "hopper", 21], ["school", "patrol", 21], ["rank", "firetruck", 10], ["world", "manta", 21], ["coins", "shark", 21], ["buy", "bolt", 21]].map(([k, id, rank]) => ["s-garage-way-" + k, `(__td.goHub(), window.__wayKeep ||= JSON.stringify(__td.S), Object.assign(__td.S, { school: { ...__td.S.school, math: { ...__td.S.school.math, laps: 4 }, word: { ...__td.S.school.word, laps: 3 } }, rank: ${rank}, coins: 2000, car: "zippy", owned: ["zippy"], stats: { ...__td.S.stats, rings: 137 }, research: { ...__td.S.research, moonTires: 1 } }), __td.refreshCoins(), ${tap("garage")}, __td.garage.open("${id}"), true)`])),
  "s-garage-way-off": `(Object.assign(__td.S, JSON.parse(window.__wayKeep)), __td.refreshCoins(), __td.goHub(), true)`,
  "s-garage-truck-mystery": `(__td.goHub(), ${tap("garage")}, __td.garage.open("coinTruck"), true)`,
  "s-newcar-truck": `(__td.S.owned.push("coinTruck"), __td.goHub(), __td.newCar("coinTruck"), true)`,
  "s-garage-truck": `(document.getElementById("nc-drive").click(), __td.goHub(), ${tap("garage")}, true)`,
  "s-result-chase-car": `(__td.S.owned = __td.S.owned.filter(id => id !== "coinTruck"), __td.S.car = "zippy", __td.S.paints = ["stock", "chocolate"], __td.S.chase = { lvl: 41, best: 43, wins: 20, races: 45 }, __td.chaseResult(5), true)`,
  "s-result-chase-lost": `(__td.S.paints = ["stock"], __td.S.chase = { lvl: 27, best: 27, wins: 2, races: 5 }, __td.chaseResult(4), true)`,
  // v1.28: Toy Track World's Stunts tab glowing before its first tap, the Stunts list with medals and best points, and the
  // Stunt Show result card with a new medal (a copy of the Rank 16 save in Toy World, put back by the next picture's reload)
  "s-tracks-stunttab": `(Object.assign(__td.S, __mid(), { rank: 37, world: "toy" }), __td.S.research = { ...__td.S.research, shrinkRay: 1 }, __td.S.opened = { ...__td.S.opened, bedroom: 1, double: 1, blocks: 1 }, (() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); delete t.stunts; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), __td.goHub(), ${tap("race")}, document.getElementById("s-rival").hidden || document.getElementById("rw-ok").click(), !document.querySelector('[data-rtab="stunt"]').hidden)`,
  "s-tracks-stunt": `(__td.S.stunts = { bedroom: 1240, double: 860 }, __td.S.stuntMedals = { bedroom: 3, double: 2 }, document.querySelector('[data-rtab="stunt"]').click(), !document.getElementById("stunt-list").hidden)`,
  "s-result-stunt": `(__td.S.stunts = {}, __td.S.stuntMedals = {}, __td.stuntResult("bedroom", 870), !document.getElementById("s-result").hidden)`,
  // v1.75: the same on the Moon, and the card after a run with wobbles
  "s-tracks-stuntmoontab": `(Object.assign(__td.S, __mid(), { rank: 22, world: "moon", stunts: { crater: 4870, moonbase: 2920 }, stuntMedals: { crater: 2, moonbase: 1 } }), __td.S.research = { ...__td.S.research, moonTires: 1 }, __td.S.opened = { ...__td.S.opened, crater: 1, meteor: 1, moonbase: 1, asteroid: 1 }, (() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); delete t.stuntsmoon; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), __td.goHub(), ${tap("race")}, document.getElementById("s-rival").hidden || document.getElementById("rw-ok").click(), document.querySelector('[data-rtab="races"]').click(), !document.querySelector('[data-rtab="stunt"]').hidden)`,
  "s-tracks-stuntmoon": `(document.querySelector('[data-rtab="stunt"]').click(), !document.getElementById("stunt-list").hidden)`,
  "s-result-stuntmoon": `(__td.S.stunts = {}, __td.S.stuntMedals = {}, __td.stuntResult("crater", 4870, 40, 3), document.getElementById("r-replay").hidden = false, !document.getElementById("s-result").hidden)`,
  // 🐠 v1.79: Deep Blue's Fish tab (new, then its list with medals and a shut road), the first card, and the result cards (a first run, three urchins hit, all ten)
  "s-tracks-fishtab": `(Object.assign(__td.S, __mid(), { rank: 27, world: "ocean", hats: ["party"], fish: { best: { kelp: 10, sunken: 7, reef: 3 }, served: 20, runs: 3 } }), __td.S.research = { ...__td.S.research, moonTires: 1, snorkel: 1 }, __td.S.opened = { ...__td.S.opened, kelp: 1, sunken: 1, reef: 1, whirlpool: 1 }, (() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); delete t.fishtab; delete t.fish; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), __td.goHub(), ${tap("race")}, document.getElementById("s-rival").hidden || document.getElementById("rw-ok").click(), document.querySelector('[data-rtab="races"]').click(), !document.querySelector('[data-rtab="fish"]').hidden)`,
  "s-tracks-fish": `(document.querySelector('[data-rtab="fish"]').click(), !document.getElementById("fish-list").hidden)`,
  "s-fishtip": `(document.querySelector("#fish-list [data-fish]").click(), !document.getElementById("s-icetip").hidden)`,
  "s-result-fish": `(__td.S.hats = ["party"], __td.S.fish = { best: {}, served: 0, runs: 0 }, __td.iceResult("reef", 8), document.getElementById("r-replay").hidden = false, !document.getElementById("s-result").hidden)`,
  "s-result-fish-spiky": `(__td.iceResult("reef", 6, 3), document.getElementById("r-replay").hidden = false, !document.getElementById("s-result").hidden)`,
  "s-result-fish-all": `(__td.iceResult("reef", 10), document.getElementById("r-replay").hidden = false, !document.getElementById("s-result").hidden)`,
  // 🎩 v1.80 the sea's hats: the card of each, and the tab on the way to the second
  "s-surprise-bowl": `(async () => { window.__fishKeep = JSON.stringify({ hats: __td.S.hats, hat: __td.S.hat, fish: __td.S.fish }); __td.S.fish = { best: { reef: 8 }, served: 45, runs: 6 }; __td.iceResult("reef", 8); for (let i = 0; i < 50 && document.getElementById("s-surprise").hidden; i++) await new Promise(r => setTimeout(r, 100)); return !document.getElementById("s-surprise").hidden; })()`,
  "s-tracks-fish-second": `(document.getElementById("su-wear").click(), document.getElementById("btn-next").click(), !document.getElementById("fish-hat").hidden && !document.getElementById("s-tracks").hidden)`,
  "s-surprise-octopus": `(async () => { __td.S.fish.served = 145; __td.iceResult("reef", 8); for (let i = 0; i < 50 && document.getElementById("s-surprise").hidden; i++) await new Promise(r => setTimeout(r, 100)); return !document.getElementById("s-surprise").hidden; })()`,
  "s-fish-hat-off": `(document.getElementById("su-ok").click(), Object.assign(__td.S, JSON.parse(window.__fishKeep)), __td.goHub(), true)`,
  // 🐧 v1.82: Glacier Rink's Tower tab (new, then its list with medals and a shut road), the first card, and the result cards (a first run, three fallen off, all ten)
  "s-tracks-chicktab": `(Object.assign(__td.S, __mid(), { rank: 32, world: "glacier", hats: ["party"], chick: { best: { icecave: 10, icebridge: 7, frozenlake: 3 }, served: 20, runs: 3 } }), __td.S.research = { ...__td.S.research, moonTires: 1, snorkel: 1, iceStuds: 1 }, __td.S.opened = { ...__td.S.opened, icecave: 1, icebridge: 1, frozenlake: 1, snowball: 1 }, (() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); delete t.chicktab; delete t.chick; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), __td.goHub(), ${tap("race")}, document.getElementById("s-rival").hidden || document.getElementById("rw-ok").click(), document.querySelector('[data-rtab="races"]').click(), !document.querySelector('[data-rtab="chick"]').hidden)`,
  "s-tracks-chick": `(document.querySelector('[data-rtab="chick"]').click(), !document.getElementById("fish-list").hidden)`,
  "s-chicktip": `(document.querySelector("#fish-list [data-fish]").click(), !document.getElementById("s-icetip").hidden)`,
  "s-result-chick": `(__td.S.hats = ["party"], __td.S.chick = { best: {}, served: 0, runs: 0 }, __td.iceResult("frozenlake", 8), document.getElementById("r-replay").hidden = false, !document.getElementById("s-result").hidden)`,
  "s-result-chick-fell": `(__td.iceResult("frozenlake", 6, 3), document.getElementById("r-replay").hidden = false, !document.getElementById("s-result").hidden)`,
  "s-result-chick-all": `(__td.iceResult("frozenlake", 10), document.getElementById("r-replay").hidden = false, !document.getElementById("s-result").hidden)`,
  // 🎩 v1.80 the sea's hats: the card of each, and the tab on the way to the second
  "s-surprise-igloo": `(async () => { window.__chickKeep = JSON.stringify({ hats: __td.S.hats, hat: __td.S.hat, chick: __td.S.chick }); __td.S.chick = { best: { frozenlake: 8 }, served: 45, runs: 6 }; __td.iceResult("frozenlake", 8); for (let i = 0; i < 50 && document.getElementById("s-surprise").hidden; i++) await new Promise(r => setTimeout(r, 100)); return !document.getElementById("s-surprise").hidden; })()`,
  "s-tracks-chick-second": `(document.getElementById("su-wear").click(), document.getElementById("btn-next").click(), !document.getElementById("fish-hat").hidden && !document.getElementById("s-tracks").hidden)`,
  "s-surprise-penguin": `(async () => { __td.S.chick.served = 145; __td.iceResult("frozenlake", 8); for (let i = 0; i < 50 && document.getElementById("s-surprise").hidden; i++) await new Promise(r => setTimeout(r, 100)); return !document.getElementById("s-surprise").hidden; })()`,
  "s-chick-hat-off": `(document.getElementById("su-ok").click(), Object.assign(__td.S, JSON.parse(window.__chickKeep)), __td.goHub(), true)`,
  // 🧸 v1.83: the Teddies card on Toy Track World's Stunts tab, its list, the first card, the result cards and its hats
  "s-tracks-beartab": `(Object.assign(__td.S, __mid(), { rank: 37, world: "toy", hats: ["party"], bear: { best: { bedroom: 10, double: 7, blocks: 3 }, served: 20, runs: 3 } }), __td.S.research = { ...__td.S.research, moonTires: 1, snorkel: 1, iceStuds: 1, shrinkRay: 1 }, __td.S.opened = { ...__td.S.opened, bedroom: 1, double: 1, blocks: 1, toybox: 1 }, (() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); delete t.beartab; delete t.bear; t.stunts = 1; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), __td.goHub(), ${tap("race")}, document.getElementById("s-rival").hidden || document.getElementById("rw-ok").click(), document.querySelector('[data-rtab="stunt"]').click(), !!document.querySelector("[data-bears].fresh"))`,
  "s-tracks-bear": `(document.querySelector("[data-bears]").click(), !document.getElementById("fish-list").hidden)`,
  "s-beartip": `(document.querySelector("#fish-list [data-fish]").click(), !document.getElementById("s-icetip").hidden)`,
  "s-result-bear": `(__td.S.hats = ["party"], __td.S.bear = { best: {}, served: 0, runs: 0 }, __td.iceResult("blocks", 8), document.getElementById("r-replay").hidden = false, !document.getElementById("s-result").hidden)`,
  "s-result-bear-fell": `(__td.iceResult("blocks", 6, 3), document.getElementById("r-replay").hidden = false, !document.getElementById("s-result").hidden)`,
  "s-result-bear-all": `(__td.iceResult("blocks", 10), document.getElementById("r-replay").hidden = false, !document.getElementById("s-result").hidden)`,
  "s-surprise-sleepyhat": `(async () => { window.__bearKeep = JSON.stringify({ hats: __td.S.hats, hat: __td.S.hat, bear: __td.S.bear }); __td.S.bear = { best: { blocks: 8 }, served: 45, runs: 6 }; __td.iceResult("blocks", 8); for (let i = 0; i < 50 && document.getElementById("s-surprise").hidden; i++) await new Promise(r => setTimeout(r, 100)); return !document.getElementById("s-surprise").hidden; })()`,
  "s-tracks-bear-second": `(document.getElementById("su-wear").click(), document.getElementById("btn-next").click(), !document.getElementById("fish-hat").hidden && !document.getElementById("s-tracks").hidden)`,
  "s-surprise-teddy": `(async () => { __td.S.bear.served = 145; __td.iceResult("blocks", 8); for (let i = 0; i < 50 && document.getElementById("s-surprise").hidden; i++) await new Promise(r => setTimeout(r, 100)); return !document.getElementById("s-surprise").hidden; })()`,
  "s-bear-hat-off": `(document.getElementById("su-ok").click(), Object.assign(__td.S, JSON.parse(window.__bearKeep)), __td.goHub(), true)`,
  // 🍦 v1.77: the Ice Cream shop's roads, the ice cream run's first card, and its result cards (a first run, three cones hit, all ten)
  "s-ice": `(Object.assign(__td.S, __mid(), { world: "earth", ice: { best: { sunny: 10, beach: 8, farm: 4 }, served: 22, runs: 3 } }), __td.goHub(), document.getElementById("s-gift").hidden || __td.show("s-hub"), __td.S.daily = { ...__td.S.daily, icecream: "" }, ${tap("icecream")}, !document.getElementById("s-ice").hidden)`,
  "s-icetip": `((() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); delete t.ice; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), document.getElementById("toast").hidden = true, document.querySelector("#ice-list [data-ice]").click(), !document.getElementById("s-icetip").hidden)`,
  "s-result-ice": `(__td.S.hats = ["party"], __td.S.ice = { best: {}, served: 0, runs: 0 }, __td.iceResult("farm", 8), document.getElementById("r-replay").hidden = false, !document.getElementById("s-result").hidden)`,
  "s-result-ice-cones": `(__td.iceResult("farm", 6, 3), document.getElementById("r-replay").hidden = false, !document.getElementById("s-result").hidden)`,
  "s-result-ice-all": `(__td.iceResult("farm", 10), document.getElementById("r-replay").hidden = false, !document.getElementById("s-result").hidden)`,
  // 🎩 v1.78 the shop's hats: the card of each, and the shop on the way to the second
  "s-surprise-cone": `(async () => { window.__iceKeep = JSON.stringify({ hats: __td.S.hats, hat: __td.S.hat, ice: __td.S.ice }); __td.S.ice = { best: { farm: 8 }, served: 45, runs: 6 }; __td.iceResult("farm", 8); for (let i = 0; i < 50 && document.getElementById("s-surprise").hidden; i++) await new Promise(r => setTimeout(r, 100)); return !document.getElementById("s-surprise").hidden; })()`,
  "s-ice-second": `(document.getElementById("su-wear").click(), document.getElementById("btn-next").click(), !document.getElementById("s-ice").hidden && !document.getElementById("ice-hat").hidden)`,
  "s-surprise-sundae": `(async () => { __td.S.ice.served = 145; __td.iceResult("farm", 8); for (let i = 0; i < 50 && document.getElementById("s-surprise").hidden; i++) await new Promise(r => setTimeout(r, 100)); return !document.getElementById("s-surprise").hidden; })()`,
  "s-ice-hat-off": `(document.getElementById("su-ok").click(), Object.assign(__td.S, JSON.parse(window.__iceKeep)), __td.goHub(), true)`,
  // v1.31: the track builder: its tab glowing on Toy Track World's track list, its first card, the board half built
  // (the glowing square and the tray), closed (Race!), a big track with every piece, and a built race's result card
  "s-tracks-buildtab": `(Object.assign(__td.S, __mid(), { rank: 37, world: "toy" }), __td.S.research = { ...__td.S.research, shrinkRay: 1 }, (() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); delete t.build; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), __td.goHub(), ${tap("race")}, document.getElementById("rw-ok") && !document.getElementById("s-rival").hidden && document.getElementById("rw-ok").click(), !document.querySelector('[data-rtab="build"]').hidden && !document.getElementById("s-tracks").hidden)`,
  "s-buildtip": `(document.querySelector('[data-rtab="build"]').click(), !document.getElementById("s-buildtip").hidden)`,
  "s-build-half": `(document.getElementById("bt-ok").click(), __td.build("SSSLSLS"), !document.getElementById("s-build").hidden)`,
  "s-build-closed": `(__td.build("SSSLSLSSSLSL"), !document.getElementById("bd-go").hidden)`,
  "s-build-big": `(__td.build("SSJSBLSOSSLSSJSLRLSOSL"), !document.getElementById("bd-go").hidden)`,
  // v1.33: the new pieces' first card for a player who built before (the hill alone), the tray of seven, then with Cloud
  // Kingdom open the cloud and rainbow's card, the tray of nine, and a closed track with every new piece
  "s-piecetip-hill": `((() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); delete t.pieceH; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), __td.build("S"), __td.openTracks(), document.querySelector('[data-rtab="build"]').click(), document.querySelectorAll("#pt-rows .tr-row").length === 1 && !document.getElementById("s-piecetip").hidden)`,
  "s-build-seven": `(document.getElementById("pt-ok").click(), __td.build("SSSLSLS"), [...document.querySelectorAll("#bd-tray button")].filter(b => !b.hidden).length === 7)`,
  "s-piecetip-sky": `(__td.S.rank = 45, __td.S.research = { ...__td.S.research, skyBalloon: 1 }, (() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); delete t.pieceC; delete t.pieceW; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), __td.build("S"), __td.openTracks(), document.querySelector('[data-rtab="build"]').click(), document.querySelectorAll("#pt-rows .tr-row").length === 2 && !document.getElementById("s-piecetip").hidden)`,
  "s-build-nine": `(document.getElementById("pt-ok").click(), __td.build("SSSLSLS"), [...document.querySelectorAll("#bd-tray button")].filter(b => !b.hidden).length === 9)`,
  "s-build-sky": `(__td.build("SHJCBLWOCCLHCJWLRLSOSL"), !document.getElementById("bd-go").hidden)`,
  "s-bdend": `(__td.S.rank = 37, __td.builtResult(1), !document.getElementById("s-bdend").hidden)`,
  // v1.32: My tracks: its first card, the shelf with ten kept tracks (a refused row among them), and a kept track opened
  // in the builder, with the My tracks button beside undo and the broom
  "s-mytip": `(__td.S.myTracks = ["SSOSLSLSJBSLSL", "SJBLSLSOSLSL", "SSLRLJLSOSLSSL", "SSJSBLSOSSLSSJSLRLSOSL", "SSSSLSLSSSSLSL", "SSLSLSSSLSLS", "SSSLSSLSSSLSSL", "SSSSSLSLSSSSSLSL", "SSSSSLSSSSLSSSSSLSSSSL", "SSSL"], (() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); delete t.mytracks; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), __td.build("SSSLSLSSSLSL"), document.getElementById("bd-shelf").click(), !document.getElementById("s-mytip").hidden)`,
  "s-mytracks": `(document.getElementById("mt-ok").click(), document.querySelectorAll("#mt-list [data-mt]").length === 11)`,
  "s-build-kept": `(document.querySelector('#mt-list [data-mt="1"]').click(), !document.getElementById("s-build").hidden && !document.getElementById("bd-shelf").hidden && !document.getElementById("bd-go").hidden)`,
  // v1.34: Share a track: the share card of a long track (its picture, the picture code and the code), the code box on
  // My tracks empty, with a typo and with a good code, and a game opened from a shared track's link after ▶ PLAY
  "s-share": `(__td.build("SSJSBLSOSSLSSJSLRLSOSL"), document.getElementById("bd-send").click(), !document.getElementById("s-share").hidden)`,
  "s-code": `(document.getElementById("sh-ok").click(), __td.myTracks(), document.getElementById("mt-code").click(), !document.getElementById("s-code").hidden)`,
  "s-code-typo": `(() => { const c = __td.shareLink("SSSLSSLSSSLSSL").split("#t=")[1], i = document.getElementById("cd-in"); i.value = c.slice(0, 5) + (c[5] === "R" ? "L" : "R") + c.slice(6); i.dispatchEvent(new Event("input")); return document.getElementById("cd-add").disabled; })()`,
  "s-code-good": `(() => { const c = __td.shareLink("SSSLSSLSSSLSSL").split("#t=")[1], i = document.getElementById("cd-in"); i.value = c.match(/.{1,4}/g).join("-"); i.dispatchEvent(new Event("input")); return !document.getElementById("cd-add").disabled; })()`,
  "s-build-arrived": `(__td.arrive("#t=" + __td.shareLink("SSOSLSLSJBSLSL").split("#t=")[1]) && !document.getElementById("s-build").hidden && !document.getElementById("bd-go").hidden)`,
  // v1.28.1: a device that cannot show 3D, far into the game (a copy of the Rank 16 save at Rank 37 with every world
  // kit): the world bar with no Toy Track World, the Garage's car list ending at the Glacier cars, and Racer Rank 35 at
  // the top (the next picture turns 3D back on)
  // v1.29: Cloud Kingdom's track list with all six worlds on the bar, and Earth at Rank 40 with five worlds and More worlds
  "s-tracks-sky": `(Object.assign(__td.S, __mid(), { rank: 50, world: "cloud" }), __td.S.research = { ...__td.S.research, moonTires: 1, snorkel: 1, iceStuds: 1, shrinkRay: 1, skyBalloon: 1, mudTires: 1 }, __td.goHub(), ${tap("race")}, document.getElementById("s-rival").hidden || document.getElementById("rw-ok").click(), !document.getElementById("s-tracks").hidden && !!document.querySelector("#world-bar [data-worlds]"))`,
  "s-worlds": `(document.querySelector("#world-bar [data-worlds]").click(), document.querySelectorAll("#world-list .world-card").length === 7)`,
  "s-worlds-locked": `(__td.S.research = { ...__td.S.research, mudTires: 0 }, __td.S.rank = 44, __td.openTracks(), document.querySelector("#world-bar [data-worlds]").click(), __td.S.rank = 50, __td.S.research = { ...__td.S.research, mudTires: 1 }, !!document.querySelector("#world-list .locked"))`,
  // 🌴 v1.43 Dino Jungle's track list (its special car's counter part way), its Lab projects, its preview card while locked,
  // and its cars' "New car!" cards
  "s-tracks-jungle": `(__td.S.stats.swings = 23, __td.S.world = "jungle", __td.goHub(), ${tap("race")}, document.getElementById("s-rival").hidden || document.getElementById("rw-ok").click(), !document.getElementById("s-tracks").hidden)`,
  // 👑 v1.44 King Chomp's card on the boss tab, his intro (first, and Round 2 with the paint), and the card for his car won
  "s-tracks-chomp": `(document.querySelector('[data-rtab="boss"]').click(), !!document.querySelector('#boss-list [data-boss="chomp"]'))`,
  "s-boss-chomp": `(__td.bossIntro("chomp", 0), true)`, "s-boss-chomp-again": `(__td.bossIntro("chomp", 1), true)`, "s-result-chomp": `(delete __td.S.bosses.chomp, __td.S.owned = __td.S.owned.filter(c => c !== "chomper"), __td.bossResult("chomp", 1), true)`,
  "s-newcar-chomper": `(document.querySelector('[data-rtab="races"]').click(), __td.goHub(), __td.newCar("chomper"), true)`,
  "s-lab-jungle": `(__td.goHub(), ${tap("lab")}, (() => { const p = document.querySelector('#lab-list [data-info="jungleEngine"]'); p?.scrollIntoView({ block: "end" }); return !!p; })())`,
  "s-newcar-digger": `(__td.goHub(), __td.newCar("digger"), true)`, "s-newcar-raptor": `(__td.goHub(), __td.newCar("raptor"), true)`, "s-newcar-jeep": `(__td.goHub(), __td.newCar("jeep"), true)`,
  "s-garage-jeep": `(document.getElementById("nc-drive").click(), __td.goHub(), ${tap("garage")}, true)`,
  "s-preview-jungle": `(__td.S.research = { ...__td.S.research, mudTires: 0 }, __td.S.world = "earth", __td.goHub(), __td.show("s-tracks"), __td.openPreview("jungle"), true)`,
  // 🌙 v1.51: a Moon track that waits for a rank
  "s-tracks-rank-lock": `(Object.assign(__td.S, __mid(), { rank: 21, world: "moon" }), __td.S.research = { ...__td.S.research, moonTires: 1 }, __td.S.bestD = { ...__td.S.bestD, "crater:normal": 1, "moonbase:normal": 1, "asteroid:normal": 1, "earthrise:normal": 1 }, __td.goHub(), ${tap("race")}, document.getElementById("s-rival").hidden || document.getElementById("rw-ok").click(), document.querySelector('[data-rtab="races"]').click(), document.querySelector("#track-list .locked").scrollIntoView({ inline: "center" }), true)`,
  "s-tracks-more": `(Object.assign(__td.S, __mid(), { rank: 40, world: "earth" }), __td.S.research = { ...__td.S.research, moonTires: 1, snorkel: 1, iceStuds: 1, shrinkRay: 1, skyBalloon: 0 }, __td.goHub(), ${tap("race")}, document.getElementById("s-rival").hidden || document.getElementById("rw-ok").click(), !!document.querySelector("#world-bar [data-peek]"))`,
  "s-tracks-no3d": `(Object.assign(__td.S, __mid(), { rank: 37, world: "earth" }), __td.S.research = { ...__td.S.research, moonTires: 1, snorkel: 1, iceStuds: 1, shrinkRay: 1 }, __td.no3d(true), __td.goHub(), ${tap("race")}, document.getElementById("s-rival").hidden || document.getElementById("rw-ok").click(), ![...document.querySelectorAll("#world-bar button")].some(b => b.dataset.world === "toy" || b.dataset.peek !== undefined))`,
  "s-garage-no3d": `(__td.goHub(), ${tap("garage")}, document.getElementById("g-gridbtn").click(), (() => { const g = document.getElementById("g-grid"); g.scrollTop = g.scrollHeight; })(), ![...document.querySelectorAll(".gg-head")].some(h => /^Toy/.test(h.textContent)))`,
  "s-rank-no3d": `(__td.S.rank = 35, __td.goHub(), ${tap("rank")}, document.getElementById("rk-up").hidden && ![...document.querySelectorAll("#fronts small")].some(s => s.textContent.includes("/")))`,
  // v1.28.2: the last Racer Rank with 3D on: every gauge full with a ✔, none counting toward a rank that cannot come
  "s-rank-top": `(__td.no3d(false), __td.S.rank = 50, __td.goHub(), ${tap("rank")}, document.getElementById("rk-up").hidden && ![...document.querySelectorAll("#fronts small")].some(s => s.textContent.includes("/")))`,
  // v1.28.2: have / need, the late save cut back to Zippy alone: the All cars grid with 2000 coins (Blue Bolt gold, the
  // rest red), then the paints with 120 coins (100 gold, 150 red); the next pictures start from the Rank 16 save again
  "s-garage-prices": `(__td.no3d(false), Object.assign(__td.S, { coins: 2000, owned: ["zippy"], car: "zippy", paints: ["stock"] }), __td.refreshCoins(), __td.goHub(), ${tap("garage")}, document.getElementById("g-gridbtn").click(), !!document.querySelector("#g-grid .gc.short") && !!document.querySelector("#g-grid .gc.gold"))`,
  // v1.35: those prices are in the car painter now (Paint on an owned car opens it)
  "s-garage-paintprices": `(__td.S.coins = 120, __td.refreshCoins(), document.getElementById("g-gridbtn").click(), (() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); t.paint = 1; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), document.querySelector('[data-gtab="paint"]').click(), !document.getElementById("s-paint").hidden && !!document.querySelector("#s-paint .sw small.poor") && !!document.querySelector("#s-paint .sw small:not(.poor)"))`,
  // 🎨 v1.35 the car painter: its first card from the Garage's Paint, the painter on the Rank 16 save's car, and a
  // monster truck painted in three parts with six stickers (the stickers placed by the taps, two dragged by hand)
  "s-painttip": `(document.getElementById("pt-canvas") && (__td.no3d(false), Object.assign(__td.S, __mid(), { coins: 160 }), (() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); delete t.paint; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), __td.goHub(), ${tap("garage")}, document.getElementById("s-traits").hidden || document.getElementById("tr-ok").click(), document.querySelector('[data-gtab="paint"]').click(), !document.getElementById("s-painttip").hidden))`,
  "s-paint": `(__td.refreshCoins(), document.getElementById("ptt-ok").click(), !document.getElementById("s-paint").hidden)`,
  "s-paint-full": `(__td.S.owned.includes("monster") || __td.S.owned.push("monster"), __td.S.paints = [...new Set([...__td.S.paints, "purple", "gold", "neonGreen"])], __td.S.stickers = ["none", "flames", "stars", "bolt", "checker", "one"], __td.S.look.monster = { paint: "purple", roof: "gold", wheels: "neonGreen", stamps: [{ k: "flames", x: -0.33, y: 0.7 }, { k: "flames", x: 0.33, y: 0.7 }, { k: "stars", x: -0.2, y: 0.32 }, { k: "stars", x: 0.2, y: 0.32 }, { k: "one", x: 0, y: 0.45 }, { k: "checker", x: 0.12, y: 0.72 }] }, __td.goHub(), __td.openPainter("monster"), document.querySelector('[data-part="wheels"]').click(), !document.getElementById("s-paint").hidden)`,
  // 📷 v1.36 Photo mode: the pause card with 📷 Photo, the first card from 📷, the picture with the camera moved and brought
  // closer, the moment after 📸 (the flash and the picture taken), and the 3D picture swung round the car
  "s-pause": `(__td.no3d(false), Object.assign(__td.S, __mid()), __photoPic("pause"))`, "s-phototip": `__photoPic("tip")`, "s-photo": `__photoPic("photo")`, "s-photo-snap": `__photoPic("snap")`,
  "s-photo-toy": `__photoPic("toy")`, "s-photo-home": `__photoPic("home")`,
  // 📸 v1.37 the photo album: its first card (12 pictures of the game's own races on the wall), the full wall, one big
  "s-trophies-albumtip": `(__td.no3d(false), Object.assign(__td.S, __mid()), __albumPic("tip"))`, "s-trophies-wall": `__albumPic("wall")`, "s-trophies-big": `__albumPic("big")`,
  // 📖 v1.38 the sticker book: its first card, the book lit on the shelf, the book open (two new ones popping on), and a
  // result with the new-sticker pop beside the card
  "s-trophies-booktip": `(__td.no3d(false), Object.assign(__td.S, __mid()), __bookPic("tip"))`, "s-trophies-booktile": `__bookPic("tile")`, "s-trophies-book": `__bookPic("book")`, "s-trophies-treasure": `__bookPic("treasure")`,
  // 📺 v1.39: a real race's result card with the Replay button lit, its first card, the replay on the road and in 3D, and
  // the card after a gift (its other buttons showing)
  "s-result-replay": `(__td.no3d(false), Object.assign(__td.S, __mid()), __replayPic("result"))`, "s-replaytip": `__replayPic("tip")`, "s-replay": `__replayPic("play")`, "s-replay-toy": `__replayPic("toy")`, "s-result-gift": `__replayPic("gift")`,
  "s-result-sticker": `(__td.no3d(false), Object.assign(__td.S, __mid()), __bookPic("result"))`,
  // 🐾 v1.42 the pets' small things: their row in the book, the Car Wash and the result card (then the pets are put away)
  "s-trophies-pets": `(__td.no3d(false), Object.assign(__td.S, __mid()), __td.goHub(), localStorage.setItem("turbodash.tips", JSON.stringify({ ...JSON.parse(localStorage.getItem("turbodash.tips") || "{}"), album: 1, book: 1 })), __bookPic("pets"))`, "s-wash-pet": `__bookPic("wash")`, "s-result-pet": `__bookPic("petresult")`, "s-nopet": `__bookPic("nopet")`,
  // v1.20: the Stop playing? card a back press on Main Street opens
  // 🔰 v1.55 a new player's first screens (the save put back by the next step): the name card with a name picked, the first Main Street, the first track list, and Racer Rank from the Missions lock
  "s-name-pick": `(__td.no3d(false), window.__was = JSON.stringify(__td.S), __td.S.name = "", __td.askName(), document.querySelector('[data-nick="Tiger"]').click(), !document.getElementById("name-ok").disabled)`,
  "s-hub-first": `((() => { const t = JSON.parse(localStorage.getItem("turbodash.tips") || "{}"); window.__tips = JSON.stringify(t); delete t.kinds; localStorage.setItem("turbodash.tips", JSON.stringify(t)); })(), Object.assign(__td.S, ${NEWBIE}), __td.firstHub(), true)`,
  "s-tracks-first": `(${tap("race")}, document.getElementById("s-rival").hidden || document.getElementById("rw-ok").click(), !!document.querySelector("#track-list .goal-card"))`,
  "s-rank-lock": `(__td.goHub(), ${tap("missions")}, new Promise(ok => setTimeout(() => { const good = /Rank 7/.test(document.getElementById("rk-next").textContent) && !document.getElementById("s-rank").hidden; __td.S.name = JSON.parse(window.__was).name; Object.assign(__td.S, JSON.parse(window.__was)); localStorage.setItem("turbodash.tips", window.__tips); ok(good); }, 600)))`,
  "s-leave": `(__td.no3d(false), __td.goHub(), __td.show("s-leave"), true)`,
  // v1.21: the car kinds card the first track list opens (track kinds), and the track list after OK with the badge lit
  "s-traits-kinds": `(Object.assign(__td.S, __mid()), (() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); delete t.kinds; localStorage.setItem('turbodash.tips', JSON.stringify(t)); })(), __td.goHub(), ${tap("race")}, document.getElementById("s-rival").hidden || document.getElementById("rw-ok").click(), !document.getElementById("s-traits").hidden)`,
  "s-tracks-kinds": `(document.getElementById("tr-ok").click(), !document.getElementById("s-tracks").hidden && !!document.querySelector("#s-tracks .tc-kind.spot"))`,
  // v1.22: the Garage on a car with a home track of its own (the longest name and the longest home line)
  "s-garage-home": `(Object.assign(__td.S, __mid()), __td.S.car = "patrol", __td.goHub(), ${tap("garage")}, !document.getElementById("s-garage").hidden && !document.getElementById("g-home").hidden)`,
  // v1.22: Main Street dressed for each holiday, scrolled to the big decoration (a reload puts today's back)
  ...Object.fromEntries(["fall", "winter", "summer"].map(h => ["s-hub-" + h, `(Object.assign(__td.S, __mid()), __td.holiday("${h}"), __td.goHub(), (() => { const w = document.getElementById("town-wrap"), el = document.getElementById("holiday"); if (!el) return false; const r = el.getBoundingClientRect(); w.scrollLeft += r.left + r.width / 2 - innerWidth / 2; return !document.getElementById("s-hub").hidden; })())`])),
  // ✨ v1.81 the What's new card, which never shows on the dev server by itself: the three best things with the longest words there are, all three on the screen with nothing
  // to scroll, then More with every other line there is, whose first lines and buttons show and whose last line a scroll reaches. "On screen" is inside every box around it
  // that clips (v1.24.1: the card itself scrolled at 740x360 and hid OK under its bottom edge while a check of the screen's edges passed)
  "s-news": `(__td.news([...__td.NEWS].filter(n => n.pics.length).sort((a, b) => b.pics[0][1].length - a.pics[0][1].length)), (() => { const l = document.getElementById("news-list"), seen = el => { const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth)) return false; for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.overflowX === "visible" && s.overflowY === "visible") continue; const q = p.getBoundingClientRect(); if (r.top < q.top - 1 || r.bottom > q.bottom + 1 || r.left < q.left - 1 || r.right > q.right + 1) return false; } return true; }, btns = () => seen(document.getElementById("news-ok")) && seen(document.querySelector("#news [data-say-btn]")); return l.children.length === 3 && [...l.children].every(seen) && btns() && seen(document.getElementById("news-more")); })())`,
  "s-news-more": `(document.getElementById("news-more").click(), (() => { const l = document.getElementById("news-list"), seen = el => { const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth)) return false; for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.overflowX === "visible" && s.overflowY === "visible") continue; const q = p.getBoundingClientRect(); if (r.top < q.top - 1 || r.bottom > q.bottom + 1 || r.left < q.left - 1 || r.right > q.right + 1) return false; } return true; }, btns = () => seen(document.getElementById("news-ok")) && seen(document.querySelector("#news [data-say-btn]")); if (!(l.children.length > 40 && [...l.children].slice(0, 3).every(seen) && btns() && document.getElementById("news-more").hidden)) return false; l.lastElementChild.scrollIntoView({ block: "end" }); const ok = seen(l.lastElementChild) && btns(); l.scrollTop = 0; return ok; })())`,
  "s-lab-sheet": `(document.getElementById("news").hidden = true, Object.assign(__td.S, __mid()), __td.goHub(), ${tap("lab")}, document.querySelector('#lab-list .proj .pi')?.dispatchEvent(new MouseEvent("click", { bubbles: true })), true)`,
};
const wait = ms => new Promise(r => setTimeout(r, ms));

const kids = [];
const profiles = [];
// Edge hands its work to child processes, so killing the one we started is not enough: close the browser over CDP,
// kill each started process tree and wait for it, then stop anything still using the throwaway profile.
async function cleanup() {
  for (let k = 0; k < profiles.length; k++) try { const v = await (await fetch(`http://127.0.0.1:${CDP + k}/json/version`)).json(); const b = cdp(v.webSocketDebuggerUrl); await b.ready; b.send("Browser.close").catch(() => {}); } catch {}
  if (profiles.length) await wait(1500);
  for (const k of kids) { try { process.platform === "win32" ? spawnSync("taskkill", ["/pid", String(k.pid), "/T", "/F"], { stdio: "ignore" }) : k.kill("SIGKILL"); } catch {} }
  if (process.platform === "win32") for (const profile of profiles) spawnSync("powershell", ["-NoProfile", "-Command",
    `Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*${profile.replace(/'/g, "''")}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`], { stdio: "ignore" });
}
process.on("SIGINT", async () => { await cleanup(); process.exit(130); });

async function until(what, fn, ms = 60000) {
  const t = Date.now();
  for (;;) { try { const v = await fn(); if (v) return v; } catch {} if (Date.now() - t > ms) throw new Error("timed out waiting for " + what); await wait(250); }
}

/* a tiny CDP client over Node's built-in WebSocket */
function cdp(wsUrl) {
  const ws = new WebSocket(wsUrl), pending = new Map(); let id = 0;
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.no(new Error(m.error.message)) : p.ok(m.result); } };
  const ready = new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  const send = (method, params = {}) => new Promise((ok, no) => { const n = ++id; pending.set(n, { ok, no }); ws.send(JSON.stringify({ id: n, method, params })); });
  return { ready, send, close: () => ws.close() };
}

/* Another game's headless browser test (each game in this folder has its own scheduled task) can slow the machine
   so much that one size takes over 10 minutes (v1.14.0: a sweep timed out at 1280x800 while another game's smoke
   test ran, and the same sizes swept clean right after). So a full sweep first waits, up to 20 minutes, until no
   other headless Edge runs, and says so. A probe is short and does not wait. */
function otherHeadless() {
  if (process.platform !== "win32") return 0;
  const r = spawnSync("powershell", ["-NoProfile", "-Command",
    `(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*--headless*' -and $_.CommandLine -notlike '*--type=*' -and $_.CommandLine -notlike '*turbodash-sweep-*' }).Count`], { encoding: "utf8" });
  return parseInt(r.stdout, 10) || 0;
}
async function waitForQuiet() {
  const t = Date.now();
  for (let n = otherHeadless(), said = false; n > 0; n = otherHeadless()) {
    if (!said) { console.log(`… ${n} other headless browser(s) running (another game's test?). Waiting for them, up to 20 minutes.`); said = true; }
    if (Date.now() - t > 20 * 60000) { console.log("… still running after 20 minutes. Sweeping anyway: a timeout now may be the machine, not the game."); return; }
    await wait(15000);
  }
}

/* v1.24: an earlier sweep that never ended (a run stopped part way, 2026-11-25) kept its dev server on 5184 for nine
   hours, and the next sweep's own server could not start there while the "is it up?" check was answered by the old
   one. So a sweep first stops what only an earlier sweep makes: a dev server on 5184 from this checkout and Edge
   with a turbodash sweep profile (an old sweep left without them fails on its own). Never the play server on 5183,
   and never another game's processes. */
function stopLeftovers() {
  if (process.platform !== "win32") return;
  // whatever node vite is listening on 5184 (however it was started), and Edge with a sweep profile
  const r = spawnSync("powershell", ["-NoProfile", "-Command",
    `$ids = @(Get-NetTCPConnection -LocalPort ${DEV} -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | ` +
    `Where-Object { $p = Get-CimInstance Win32_Process -Filter "ProcessId=$_"; $p.Name -eq 'node.exe' -and $p.CommandLine -like '*vite*' }) + ` +
    `@(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*turbodash-sweep-*' } | Select-Object -ExpandProperty ProcessId); ` +
    `$ids | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue; $_ }`], { encoding: "utf8" });
  const n = (r.stdout || "").trim().split(/\s+/).filter(Boolean).length;
  if (n) console.log(`stopped ${n} leftover process${n > 1 ? "es" : ""} from an earlier sweep`);
}

async function main() {
  mkdirSync(out, { recursive: true });
  stopLeftovers();
  if (args.indexOf("--probe") < 0 && args.indexOf("--pics") < 0) await waitForQuiet();
  // 1. the dev server, on 127.0.0.1 only
  const vite = spawn(process.execPath, [join(root, "node_modules/vite/bin/vite.js"), "--host", "127.0.0.1", "--port", String(DEV), "--strictPort"], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
  kids.push(vite);
  let viteLog = ""; vite.stdout.on("data", d => viteLog += d); vite.stderr.on("data", d => viteLog += d);
  await until("the dev server", async () => (await fetch(URL0)).ok, 60000).catch(e => { throw new Error(e.message + "\n" + viteLog); });
  // 2. headless Edge with a throwaway profile, one for each lane (each has its own save, port and folder of pictures)
  const openLane = async k => {
  const profile = mkdtempSync(join(tmpdir(), "turbodash-sweep-")); profiles.push(profile);
  const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${CDP + k}`, `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--mute-audio", "about:blank"], { stdio: "ignore" });
  kids.push(edge);
  const page = await until("headless Edge", async () => (await (await fetch(`http://127.0.0.1:${CDP + k}/json/list`)).json()).find(t => t.type === "page"));
  const c = cdp(page.webSocketDebuggerUrl); await c.ready;
  await c.send("Page.enable"); await c.send("Runtime.enable");
  // 📷 v1.36: a picture 📸 saves lands in the sweep's own folder (never the machine's Downloads), and is counted at the end
  const saved = join(out, "downloads", String(k)); mkdirSync(saved, { recursive: true });
  await c.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: resolve(saved) });
  const js = async (expr, ms = 600000) => {
    const r = await Promise.race([c.send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }), wait(ms).then(() => { throw new Error("timed out: " + expr.slice(0, 60)); })]);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const shot = async name => { const r = await c.send("Page.captureScreenshot", { format: "png" }); writeFileSync(join(out, name + ".png"), Buffer.from(r.data, "base64")); };
  // v1.76 one page of about 300 hung as it loaded, at the end of a clean 20 minute sweep, with no word of why. It says what the page was doing now, and tries once more: a game that cannot start fails twice
  const open = async () => { await c.send("Page.navigate", { url: URL0 }); await wait(500); await until("the game", () => js("!!(window.__td && window.__sweepAll && document.readyState === 'complete')", 5000), 60000); };
  const load = async () => { try { await open(); } catch (e) { if (!/timed out/.test(e.message)) throw e;
      const at = await js("JSON.stringify({ at: location.href, state: document.readyState, game: !!window.__td, audit: !!window.__sweepAll, files: performance.getEntriesByType('resource').length, age: Math.round(performance.now() / 1000), kind: performance.getEntriesByType('navigation')[0]?.type })", 5000).catch(() => "the page does not answer");
      console.log("… lane " + k + ": the game did not load in 60 s (" + at + "). Once more."); await open(); } await js("document.fonts.ready.then(() => true)", 20000); await wait(800);
    // v1.18: a machine with no local voice still shows the 🔊 speaker in the pictures (this one has local voices)
    await js("(window.__td.canSay() || window.__td.fakeVoice(), true)"); };

  return { c, js, shot, load, saved };
  };
  rmSync(join(out, "downloads"), { recursive: true, force: true });
  const probe = args.indexOf("--probe");
  // probes run at every size named, side by side. --pics a,b also takes those pictures (names from EXTRA above). Both can
  // be given more than once: each one is a job of its own, on its own fresh page
  const all = flag => args.flatMap((a, i) => a === flag ? [args[i + 1]] : []), pics = all("--pics").map(p => p.split(","));
  if (probe >= 0 || pics.length) {
    // 5 lanes: each one mostly waits for a race to run
    const list = sizes.flatMap(s => [...all("--probe").map((e, n) => [s, e, n]), ...pics.map(p => [s, null, 0, p])]), many = sizes.length > 1 || pics.length; let bad = 0;
    await Promise.all(Array.from({ length: Math.min(laneArg >= 0 ? LANES : 5, list.length) }, async (_, k) => {
      const { c, js, shot, load } = await openLane(k);
      for (let job; (job = list.shift());) {
        const [size, expr, n, names] = job;
        const [w, h] = size.split("x").map(Number);
        await c.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
        await load();
        if (expr) { const v = await js(expr); console.log((many ? size + " " : "") + JSON.stringify(v, null, 1)); await shot(many ? `probe-${size}-${n}` : "probe"); }
        else for (const name of names) { if ((await js(EXTRA[name])) === false) { bad++; console.log(`✖ ${size} ${name}: the screen did not open`); } await wait(700); await shot(`${size}-${name}`); }
      }
      c.close();
    }));
    return bad;
  }
  const report = {}, t0 = Date.now();
  const lanes = []; for (let k = 0; k < Math.min(LANES, ONLY ? ONLY.length : RACES ? LANES : sizes.length); k++) lanes.push(await openLane(k));
  // v1.54.1: a size is seven jobs (four until v1.76), each on a fresh page and a fresh save: the audit's parts (the same steps as in one go). The pictures follow "now1" on its page,
  // where every first card has been seen (on a page of their own the Best car card lay over the track list), and that longest job starts first. One audit in one go had
  // grown to 679 s against a limit of 900. Every part must come back with steps, and every size with as many steps as the others
  const PARTS = ["now1", "now2", "mid1", "mid2", "new1", "new2", "races"], done = Object.fromEntries(sizes.map(s => [s, { steps: {}, secs: {} }]));
  const queue = ONLY ? [] : PARTS.flatMap(part => sizes.map(size => [size, part]));
  await Promise.all(lanes.map(async ({ c, js, shot, load }) => { for (let job; (job = queue.shift());) { const [size, part] = job;
    const [w, h] = size.split("x").map(Number);
    await c.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await load(); await js("(localStorage.clear(), true)"); await load();
    report[size] ||= {};
    // v1.15: another game's headless test can also start after the sweep did (twice in the v1.15.0 run, both sizes
    // then swept clean on a quiet machine), so a size that times out waits for a quiet machine and runs once more
    // v1.53: the audit had grown to 620 s against a limit of 600, so sizes ran twice and nothing said so. The limit is AUDIT_MAX now, and a part near
    // it says so, from three quarters of the limit (scripts/probes/audit-time.mjs says which steps take it)
    const AUDIT_MAX = 450000; let issues, a0 = Date.now();
    try { issues = await js(`__sweepAll("${part}")`, AUDIT_MAX); }
    catch (e) {
      if (!/timed out/.test(e.message)) throw e;
      console.log(`… ${size} ${part} timed out with ${otherHeadless()} other headless browser(s) running. Waiting for a quiet machine, then this size once more.`);
      await waitForQuiet(); await load(); a0 = Date.now(); issues = await js(`__sweepAll("${part}")`, AUDIT_MAX);
    }
    const secs = Math.round((Date.now() - a0) / 1000);
    Object.assign(report[size], issues); done[size].steps[part] = await js("window.__steps"); done[size].secs[part] = secs;
    if (secs > AUDIT_MAX * 0.00075) console.log(`   ${size} ${part}: ${secs}s of ${AUDIT_MAX / 1000}, NEAR ITS LIMIT`);
    if (part === "now1") { const p0 = Date.now();
    // the main screens with a real mid-game save (the career bot's Rank 16), so most of Main Street and the menus
    // are open. Toasts are hidden: a pop-up left over from the sweep (a School lap's bonus) is not part of a screen.
    // v1.76 the first cards the audit's other half has seen by then
    await js("localStorage.setItem('turbodash.tips', JSON.stringify({ ...JSON.parse(localStorage.getItem('turbodash.tips') || '{}'), chase: 1, bosscrazy: 1, knockcrazy: 1, chasecrazy: 1 })), true");
    await js("Object.assign(__td.S, __mid()); __td.refreshCoins(); document.head.insertAdjacentHTML('beforeend', '<style>#toast,#fx{display:none!important}</style>'); true");
    // each screen opened the way the player opens it (its Main Street button), so it is painted from this save. The
    // first tap on Race shows the rival of the week's card (s-rival), the second the track list.
    // v1.16: the first tap on Garage shows the car traits card (s-traits), the second the Garage itself.
    const GO = { "s-traits": "garage", "s-garage": "garage", "s-rival": "race", "s-tracks": "race", "s-rank": "rank", "s-school": "school", "s-lab": "lab", "s-trophies": "trophy" };
    for (const s of SHOTS) {
      if (s === "s-traits") await js("(() => { const t = JSON.parse(localStorage.getItem('turbodash.tips') || '{}'); delete t.traits; localStorage.setItem('turbodash.tips', JSON.stringify(t)); return true; })()");
      await js(s === "s-title" ? "(__td.show('s-title'), true)" : `(__td.goHub(), ${GO[s] ? `document.querySelector('[data-go="${GO[s]}"]').dispatchEvent(new MouseEvent("click", { bubbles: true })), ` : ""}true)`);
      await wait(500); await shot(`${size}-${s}`);
    }
    // v1.21: a step may return false when its screen did not open (the first kinds pictures showed the rival card
    // and the Garage instead, and nothing noticed). That fails the sweep.
    for (const [name, expr] of Object.entries(EXTRA)) {
      if ((await js(expr)) === false) { (report[size] ||= {})["picture " + name] = ["the screen for this picture did not open"]; console.log(`   ✖ picture ${name}: the screen did not open`); }
      await wait(700); await shot(`${size}-${name}`);
    }
    done[size].secs.pictures = Math.round((Date.now() - p0) / 1000);
    }
    if (queue.some(q => q[0] === size) || Object.keys(done[size].secs).length <= PARTS.length) continue;   // another lane still has a part of this size
    const bad = report[size], n = Object.keys(bad).length, d = done[size];
    console.log(`${size.padEnd(10)} ${n ? "✖ " + n + " screens with problems" : "✔ every screen fits"}  (${Object.values(d.steps).reduce((x, y) => x + y, 0)} steps: ${[...PARTS, "pictures"].map(p => `${p} ${d.secs[p]}s`).join(", ")})`);
    for (const [k, v] of Object.entries(bad)) console.log(`   ${k}: ${[].concat(v).slice(0, 4).join(" | ")}`);
  } }));
  // no part lost: each one ran at every size, with the same number of steps
  if (!ONLY) for (const part of PARTS) { const counts = sizes.map(s => done[s].steps[part] || 0);
    if (counts.some(n => !n || n !== counts[0])) { report["audit " + part] = { steps: [counts.join(", ")] }; console.log(`✖ the audit's part "${part}" ran ${counts.join(", ")} steps at ${sizes.join(", ")}`); } }
  // one race frame per world, at tablet size. v1.15: from the Rank 16 save with the horn tip seen, so the pictures
  // show what a playing child sees (the horn, no first-race lesson). One brand-new frame stays, for the lesson, and
  // one Toy Track World frame mid-race on the first sharp curve (scripts/probes/toy-curve.js), which a start-line
  // frame can never show.
  if (RACES) {
    const played = "Object.assign(__td.S, __mid()); localStorage.setItem('turbodash.tips', JSON.stringify({ horn: 1 })); __td.S.rank = 40;";
    // v1.24: a frame of each new Moon track where its new thing is in view (a start-line frame would not show it):
    // a star landing ahead, a rocket lifting off, the car in the air over a big crater, the dark side's headlights
    const near = (test, back, fast = false) => `(() => { const r = __td.race, i = r.T.segs.findIndex((s, k) => k > 60 && (${test})); if (i < 0) return false; r.player.dist = (i - ${back}) * 200 - 3100; r.prevIdx = r.segAt(r.player.dist).index; ${fast ? "r.player.speed = r.stats.maxSpeed;" : ""} return true; })()`;
    // v1.27: a Toy track frame puts the car at a place along the plastic track (an expression of the toy track T)
    const toyNear = expr => `(() => { const r = __td.race, T = r.T, s = (${expr}); if (!(s > 0)) return false; r.player.dist = s; r.player.x = 0; r.prevIdx = Math.floor(s / 0.5) % T.N; if (__td.toyView) __td.toyView.snapCam = true; return true; })()`;
    // v1.28: places the car before the big jump and taps 🚀 as soon as it flies, so the frame shows it turning over
    // v1.29: a played save at Rank 45 with the Sky Balloon done, and the car placed in the lane of the first cloud just before it
    const sky = played + " __td.S.rank = 45; __td.S.research.skyBalloon = 1;";
    const inLane = (list, before) => `(() => { const ok = ${toyNear(`T.${list}[0].s0 - ${before}`)}; const r = __td.race; if (ok) { r.player.x = r.T.${list}[0].x; r.player.speed = r.topSpeed(); } return ok; })()`;   // in the lane of the first of them, at full speed
    const wild = sky + " __td.S.rank = 50; __td.S.research.mudTires = 1;";   // 🌴 v1.43 with Dino Jungle open
    const jungleTip = `(() => { localStorage.setItem('turbodash.tips', JSON.stringify({ horn: 1 })); __td.startRace(__td.TRACKS.find(t => t.id === "vines"));
      return new Promise(ok => { const t0 = Date.now(), iv = setInterval(() => { const t = document.getElementById("toast"); if ((!t.hidden && /swing/.test(t.textContent)) || Date.now() - t0 > 8000) { clearInterval(iv); ok(!t.hidden); } }, 50); }); })()`;
    const jeepMud = `(() => { const r = __td.race, ok = ${toyNear("T.muds.find(m => !m.pool && m.s0 > 300).s0 - 6")}; if (ok) r.player.x = r.T.muds.find(m => !m.pool && m.s0 > 300).x; return ok; })()`;
    const jeep = wild + " if (!__td.S.owned.includes('jeep')) __td.S.owned.push('jeep'); __td.S.ups.jeep = { engine: 2, turbo: 2, tires: 2, magnet: 0 }; __td.S.car = 'jeep';";
    // 👑 v1.44 starts the boss's race from his card, waits out the countdown, and puts him a few car lengths ahead
    const bossRace = ahead => `(async () => { __td.bossIntro("chomp", 0); document.getElementById("bi-go").click(); await new Promise(ok => setTimeout(ok, 9000)); const ok = ${toyNear("150")}, r = __td.race, c = r.rivals[0]; if (!ok || !c?.boss) return false; c.dist = r.player.dist + ${ahead}; c.x = 1.4; c.lane = 1.4; r.player.x = -1.4; r.player.speed = c.speed; return true; })()`;
    const cloudBounce = `(() => { const ok = ${toyNear("T.clouds[0].s0 - 9")}; const r = __td.race; if (ok) r.player.x = r.T.clouds[0].x; return ok; })()`;
    const skyTipShot = id => `(() => { localStorage.setItem('turbodash.tips', JSON.stringify({ horn: 1, rainbow: 1, clouds: 1 })); __td.startRace(__td.TRACKS.find(t => t.id === ${JSON.stringify(id)}));
      return new Promise(ok => { const t0 = Date.now(), iv = setInterval(() => { const t = document.getElementById("toast"); if ((!t.hidden && /Wind/.test(t.textContent)) || Date.now() - t0 > 8000) { clearInterval(iv); ok(!t.hidden); } }, 50); }); })()`;
    // v1.30: the Cloud Puff in the lane of the first cloud, shot when its landing says ZOOM (it flings ahead)
    const puffZoom = `(() => { const ok = ${cloudBounce}; const r = __td.race, has = () => r.popups.some(q => q.text === "🎈 ZOOM!"); if (!ok) return false;
      return new Promise(done => { const t0 = Date.now(), iv = setInterval(() => { if (has() || Date.now() - t0 > 6000) { clearInterval(iv); done(has()); } }, 20); }); })()`;
    const puff = sky + " if (!__td.S.owned.includes('puff')) __td.S.owned.push('puff'); __td.S.ups.puff = { engine: 2, turbo: 2, tires: 2, magnet: 0 }; __td.S.car = 'puff';";
    const stuntFlip = `(() => { const ok = ${toyNear("T.gaps.find(g => g.big).s0 - 8")}; const r = __td.race, iv = setInterval(() => { if (r.player.fly) { r.useNitro(); clearInterval(iv); } }, 10); setTimeout(() => clearInterval(iv), 3000); return ok; })()`;
    // 🌙 v1.75 a Moon run: the car takes the first ramp and flips twice, and the race stands still with the flip at `at` (0.5 is upside down), or as the landing's word shows
    const moonShow = played + " __td.stunt = true; localStorage.setItem('turbodash.tips', JSON.stringify({ horn: 1, flip: 1 }));";
    const moonFlip = at => `(() => { const r = __td.race, p = r.player, ok = ${near("s.rampStart", 5, true)}; if (!ok) return false; r.state = "race"; r.nitroT = 0; let taps = 0, i = 0;
      while (i++ < 900 && !(p.air > 0)) r.update(1 / 80); for (; i < 1800; i++) { if (taps < 2 && r.useNitro()) taps = Math.round(p.flipTo); r.update(1 / 80); if (${JSON.stringify(at)} === "land" ? r.flips > 0 : p.flipA >= ${JSON.stringify(at)}) break; }
      const done = ${JSON.stringify(at)} === "land" ? r.flips === 2 : p.air > 0; r.update = () => {}; return done; })()`;
    // 🍦 v1.77 an ice cream run: friend k is `gap` pieces ahead and the car on their side, or a cone. The race stands still `after` steps later. what: "wait", "serve" (the scoop is over, the friend cheers), "cone"
    const iceShow = played + " __td.ice = true;";
    // 🐧 v1.82 the car between two stops with n on the roof, the tower leaning (1 falls), and one that fell `ago` seconds before
    const leanShot = (n, sway, ago = 0) => `(() => { const ok = ${iceShot("wait", 0, 0).replace("p.dist = (q.at - 0)", `p.dist = (I.stops[${n}].at - 70)`)}, r = __td.race, I = r.ice; I.scoops = ${n}; r.sway = ${sway}; if (${ago}) { I.fellAt = r.t - ${ago}; I.fellTo = -1; } r.update = () => {}; return ok; })()`;
    const iceShot = (what, k, gap, steps = 1) => `(() => { const r = __td.race, p = r.player, I = r.ice; if (!I) return false; r.state = "race"; const q = ${JSON.stringify(what)} === "cone" ? I.cones[${k}] : I.stops[${k}], x = ${JSON.stringify(what)} === "cone" ? q.x : ${JSON.stringify(what)} === "wait" ? 0 : q.side * 0.62;
      const drive = () => { p.offset = x; r.camOff = x; }; p.dist = (q.at - ${gap}) * 200; p.speed = r.stats.maxSpeed; r.prevIdx = r.segAt(p.dist).index; I.next = I.stops.findIndex(s => s.at * 200 > p.dist); I.cone = I.cones.findIndex(c => c.at * 200 > p.dist); if (I.cone < 0) I.cone = I.cones.length; I.stops.forEach((s, i) => { s.got = i < I.next ? 1 : 0; }); I.served = I.next; I.scoops = I.keeps ? I.next : 10 - I.next; r.popups = [];
      drive(); let i = 0; const done = () => ${JSON.stringify(what)} === "wait" ? true : ${JSON.stringify(what)} === "cone" ? q.hit : q.got; while (i++ < 400 && !done()) { drive(); r.update(1 / 80); } if (!done()) return false; for (i = 0; i < ${steps}; i++) { drive(); r.update(1 / 80); } r.update = () => {}; return true; })()`;
    // 🧸 v1.83 a teddy run: "wait" (teddy k is gap ahead, the car in the middle), "hop" (steps later one is in the air), "wall" (steps after the car touched the wall with 7 on it), "home" (the beds). The race stands still
    const bearShot = (what, k, gap = 0, steps = 1) => `(() => { const r = __td.race, p = r.player, I = r.ice, w = ${JSON.stringify(what)}; if (!I?.bear) return false; r.state = "race"; r.raceTime = 20; const q = I.stops[${k}], x = w === "hop" ? q.side * 2.4 : 0; p.dist = w === "home" ? r.finishDist - ${gap} : q.at - ${gap}; p.x = x; p.speed = r.topSpeed(); r.prevIdx = Math.floor((p.dist % r.T.L) / 0.5) % r.T.N;
      I.stops.forEach((s, i) => { s.got = i < ${k} ? 1 : 0; s.when = -9; }); I.next = ${k}; I.scoops = I.served = ${k}; if (__td.toyView) __td.toyView.snapCam = true; let i = 0; r.popups = [];
      if (w === "hop") { while (i++ < 400 && !q.got) { p.x = x; r.update(1 / 80); } if (q.got !== 1) return false; } if (w === "wall") { p.x = 3; r.input.right = true; while (i++ < 200 && !I.dropped) r.update(1 / 80); r.input.right = false; if (!I.dropped) return false; }
      for (i = 0; i < ${steps}; i++) { if (w === "hop") p.x = x; r.update(1 / 80); } r.update = () => {}; return true; })()`;
    const painted = id => ` if (!__td.S.owned.includes("${id}")) __td.S.owned.push("${id}"); __td.S.ups["${id}"] ||= { engine: 3, turbo: 3, tires: 3, magnet: 0 }; __td.S.car = "${id}"; __td.S.paints = [...new Set([...__td.S.paints, "blue", "gold", "neonGreen"])]; __td.S.stickers = ["none", "flames", "stars", "one"]; __td.S.look["${id}"] = { paint: "blue", roof: "gold", wheels: "neonGreen", stamps: [{ k: "flames", x: -0.33, y: 0.7 }, { k: "flames", x: 0.33, y: 0.7 }, { k: "stars", x: 0, y: 0.32 }, { k: "one", x: 0, y: 0.72 }] };`;
    // v1.41: brings a rare friend to the race and puts the car `u` road pieces into the friend's run, at full speed
    const friend = (id, u = 250) => `(() => { const r = __td.race; r.bringFriend(${JSON.stringify(id)}); if (!r.rare) return false; r.player.dist = (r.rare.from + ${u} - 15) * 200; r.player.offset = 0; r.player.speed = r.stats.maxSpeed; r.prevIdx = r.segAt(r.player.dist).index; return true; })()`;
    // 🔑 v1.57 the treasure chest, the car `u` road pieces into its run. caught: the car in its lane, shot when it opens
    const chest = (id, u, caught = false) => `(() => { const r = __td.race; r.bringChest(${JSON.stringify(id)}); if (!r.chest) return false; r.player.dist = (r.chest.from + ${u} - 15) * 200; r.player.offset = ${caught ? "r.chest.side * 0.5" : "0"}; r.player.speed = r.stats.maxSpeed; r.prevIdx = r.segAt(r.player.dist).index;
      return ${caught ? 'new Promise(ok => { const t0 = Date.now(), iv = setInterval(() => { r.player.offset = r.chest.side * 0.5; if (r.chest.taken || Date.now() - t0 > 6000) { clearInterval(iv); ok(r.chest.taken); } }, 10); })' : "true"}; })()`;
    const stroll = (id, u) => `(() => { __td.race.bringFriend(${JSON.stringify(id)}); if (!__td.race.rare) return false; const ok = ${toyNear("T.stroll.s0 + " + u)}; __td.race.player.speed = __td.race.topSpeed(); return ok; })()`;   // 🌴 v1.45
    const riding = (pet, id) => ` if (!__td.S.owned.includes("${id}")) __td.S.owned.push("${id}"); __td.S.ups["${id}"] ||= { engine: 3, turbo: 3, tires: 3, magnet: 0 }; __td.S.car = "${id}"; __td.S.pets = ["${pet}"]; __td.S.pet = "${pet}";`;
    // 💥 v1.48 puts the cars near the next line of Last Car Out: "sign" before it, "gone" just past it with the last rival behind, "last" with every rival ahead
    const outShot = kind => `(() => { const r = __td.race, p = r.player, toy = "x" in p, u = toy ? 0.13 : 200, line = r.finishDist / 5, at = line - (toy ? 26 : 200 * 26); p.dist = ${kind === "gone"} ? line + 10 * u : at; if (toy) { p.x = 0; r.prevIdx = Math.floor((p.dist % r.T.L) / 0.5) % r.T.N; if (__td.toyView) __td.toyView.snapCam = true; } else { p.offset = 0; r.prevIdx = r.segAt(p.dist).index; } p.speed = toy ? 26 : 9000;
      r.rivals.forEach((c, i) => { c.dist = ${kind === "gone"} && i === 4 ? line - 300 * u : p.dist + (i + 1) * (toy ? 5 : 1100); if (${kind === "sign"} && i > 1) c.dist = p.dist - i * 60 * u; c.speed = p.speed; }); return !!r.knock; })()`;
    // 🚚 v1.49 the Coin Truck `gap` road pieces ahead with this load left. bump: the car touches it now, so the words and sparks show
    const truckShot = (gap, load, bump = false) => `(() => { const r = __td.race, p = r.player, c = r.rivals[0], toy = "x" in p; if (!r.chase) return false; r.state = "race"; p.dist = toy ? 60 : 30000; if (toy) { p.x = 0; c.x = ${bump ? 0 : 1.4}; r.prevIdx = Math.floor((p.dist % r.T.L) / 0.5) % r.T.N; if (__td.toyView) __td.toyView.snapCam = true; } else { p.offset = 0; c.offset = ${bump ? 0.1 : 0.4}; r.prevIdx = r.segAt(p.dist).index; } p.speed = c.speed = toy ? 26 : 9000; c.dist = p.dist + ${gap} * r.chase.u; r.chase.bumps = 5 - ${load}; c.def.load = ${load}; r.chase.safeT = ${bump ? 0 : 9}; return true; })()`;
    const heldPower = `(() => { const r = __td.race; r.power = "turbo"; r.hooks.onPower("turbo"); return true; })()`;   // ⚡ v1.55 the hand at the first power-up a player holds
    const newPower = played + " __td.S.stats.powers = 0;";
    const FRAMES = [["earth-new", "earth", ""], ["earth-power", "earth", newPower, "sunny", heldPower], ["earth-power-phone", "earth", newPower, "sunny", heldPower, 250, [740, 360]], ...["earth", "moon", "ocean", "glacier", "toy"].map(w => [w, w, played]), ["toy-curve", "toy", played],
      ["moon-stars", "moon", played, "meteor", near("s.star != null", 30)], ["moon-rocket", "moon", played, "launch", near("s.rocket", 18)],
      ["moon-crater", "moon", played, "bigcrater", near("s.rampStart", 10)], ["moon-dark", "moon", played, "darkside"],
      // v1.25: the new Ocean tracks, each where its new thing is in view: a ship ahead, a whirlpool, a turtle over the road, the dark deep
      ["ocean-ship", "ocean", played, "sunken", near("s.tunnelStart", 24)], ["ocean-whirl", "ocean", played, "whirlpool", near("s.whirlTop", 16)],
      ["ocean-turtle", "ocean", played, "turtles", near("s.turtle", 32)], ["ocean-dark", "ocean", played, "midnight"],
      // v1.26: the new Glacier tracks, each where its new thing is in view: a bridge ahead, a snowball rolling in, penguins sliding, the storm
      ["glacier-bridge", "glacier", played, "icebridge", near("s.bridgeStart", 20)], ["glacier-ball", "glacier", played, "snowball", near("s.ball", 70)],
      ["glacier-penguin", "glacier", played, "penguins", near("s.penguin", 24)], ["glacier-storm", "glacier", played, "snowstorm"],
      // v1.27: the new Toy tracks: the double loop ahead, the car in the air over the toy box, the train rolling beside the car, the night room
      ["toy-double", "toy", played, "double", toyNear("T.loops[0].s0 - 45")], ["toy-jump", "toy", played, "toybox", toyNear("T.gaps.find(g => g.big).s0 - 8"), 750],
      ["toy-train", "toy", played, "choochoo", toyNear("T.train && T.train.s0 + 30")], ["toy-night", "toy", played, "bedtime"],
      // v1.28: a Stunt Show run on Toy Box Jump: the first run's hand at 🚀 while the car flies, and a flip in the air
      ["toy-stunt-tip", "toy", played + " __td.stunt = true;", "toybox", toyNear("T.gaps.find(g => g.big).s0 - 8"), 600],
      ["toy-stunt-flip", "toy", played + " __td.stunt = true; localStorage.setItem('turbodash.tips', JSON.stringify({ horn: 1, flip: 1 }));", "toybox", stuntFlip, 700],
      // 🌙 v1.75 the same on the Moon: the hand while the car flies, the car upside down over a gap (tablet and phones), and the word at a landing with two flips
      ["moon-stunt-tip", "moon", played + " __td.stunt = true;", "crater", near("s.rampStart", 5, true), 700], ["moon-stunt-flip", "moon", moonShow, "crater", moonFlip(0.45), 60], ["moon-stunt-land", "moon", moonShow, "crater", moonFlip("land"), 60],
      ["moon-stunt-phone", "moon", moonShow, "asteroid", moonFlip(0.3), 60, [740, 360]], ["moon-stunt-upright", "moon", moonShow, "asteroid", moonFlip(1.2), 60, [360, 740]],
      // 🐠 v1.79 the baby fish run: one waits ahead, one on its way to the car, nine around it, an urchin ahead and one hit, in the dark, and on phones
      ["fish-wait", "ocean", iceShow, "kelp", iceShot("wait", 1, 40), 60], ["fish-join", "ocean", iceShow, "reef", iceShot("serve", 3, 24, 14), 60], ["fish-nine", "ocean", iceShow, "turtles", iceShot("wait", 9, 40), 60], ["fish-spiky-ahead", "ocean", iceShow + riding("puppy", "zippy") + " __td.S.hats = ['top']; __td.S.hat = 'top';", "wreck", `(() => ${iceShot("wait", 5, 0).replace("p.dist = (q.at - 0)", "p.dist = (I.cones[4].at - 14)")})()`, 60],
      // 🎩 v1.80 the sea's hats: the bowl among the car's own fish and on a pet's head, the octopus on a road and in 3D
      ["fish-bowl", "ocean", iceShow + riding("", "zippy") + " __td.S.hats = ['bowl']; __td.S.hat = 'bowl';", "kelp", iceShot("wait", 8, 40), 60], ["hat-bowl-pet", "ocean", played + riding("puppy", "zippy") + " __td.S.hats = ['bowl']; __td.S.hat = 'bowl';", "reef", undefined, 250, [740, 360]],
      ["hat-octopus", "earth", played + riding("", "bolt") + " __td.S.hats = ['octopus']; __td.S.hat = 'octopus';", "sunny"], ["hat-octopus-toy", "toy", played + riding("", "toyRacer") + " __td.S.hats = ['octopus']; __td.S.hat = 'octopus';", "bedroom"], ["hat-bowl-toy", "toy", played + riding("", "zippy") + " __td.S.hats = ['bowl']; __td.S.hat = 'bowl';", "bedroom"],
      ["fish-spiky-hit", "ocean", iceShow, "kelp", iceShot("cone", 5, 10, 22), 60], ["fish-home", "ocean", iceShow, "reef", `(() => { const ok = ${iceShot("wait", 9, 20)}; const r = __td.race; r.player.dist = r.finishDist - 26 * 200; r.camOff = r.player.offset = 0; r.ice.scoops = r.ice.served = 8; return ok; })()`, 60], ["fish-dark", "ocean", iceShow, "midnight", iceShot("wait", 4, 30), 60], ["fish-phone", "ocean", iceShow, "whirlpool", iceShot("wait", 6, 34), 60, [740, 360]], ["fish-upright", "ocean", iceShow, "sunken", iceShot("wait", 8, 45), 60, [360, 740]], ["fish-upright-join", "ocean", iceShow, "trench", iceShot("serve", 5, 24, 12), 60, [360, 740]],
      // 🐧 v1.82 the baby penguin run: one waits ahead, one hops up, ten on the roof, the tower about to fall, one falls, home, in the storm, and on phones
      ["chick-wait", "glacier", iceShow, "icecave", iceShot("wait", 1, 40), 60], ["chick-hop", "glacier", iceShow, "frozenlake", iceShot("serve", 3, 24, 14), 60], ["chick-nine", "glacier", iceShow, "penguins", iceShot("wait", 9, 40), 60], ["chick-lean", "glacier", iceShow, "aurora", leanShot(7, 0.9), 60], ["chick-fall", "glacier", iceShow, "icebridge", leanShot(6, 0.5, 0.35), 60],
      ["chick-home", "glacier", iceShow, "frozenlake", `(() => { const ok = ${iceShot("wait", 9, 20)}; const r = __td.race; r.player.dist = r.finishDist - 26 * 200; r.camOff = r.player.offset = 0; r.ice.scoops = r.ice.served = 10; return ok; })()`, 60], ["chick-storm", "glacier", iceShow, "snowstorm", iceShot("wait", 4, 30), 60], ["chick-phone", "glacier", iceShow, "summit", iceShot("wait", 9, 34), 60, [740, 360]], ["chick-upright", "glacier", iceShow, "snowball", iceShot("wait", 8, 45), 60, [360, 740]], ["chick-upright-lean", "glacier", iceShow, "icecave", leanShot(9, -0.9), 60, [360, 740]],
      // 🍦 v1.77 the ice cream run: a friend waits ahead, a scoop in the air, the friend with an ice cream, a cone hit, at night, with a pet and a hat on, and on phones
      ["ice-wait", "earth", iceShow, "sunny", iceShot("wait", 1, 40), 60], ["ice-toss", "earth", iceShow, "farm", iceShot("serve", 2, 24, 9), 60], ["ice-served", "earth", iceShow, "candy", iceShot("serve", 3, 24, 26), 60], ["ice-cone", "earth", iceShow, "beach", iceShot("cone", 2, 10, 18), 60],
      ["ice-cone-ahead", "earth", iceShow + riding("puppy", "zippy") + " __td.S.hats = ['top']; __td.S.hat = 'top';", "desert", `(() => { const c = __td.race.ice.cones[1]; return ${iceShot("wait", 2, 0).replace("p.dist = (q.at - 0)", "p.dist = (I.cones[1].at - 14)")}; })()`, 60], ["ice-night", "earth", iceShow, "night", iceShot("serve", 4, 24, 26), 60],
      ["ice-phone", "earth", iceShow, "snow", iceShot("wait", 0, 34), 60, [740, 360]], ["ice-phone-served", "earth", iceShow, "pirate", iceShot("serve", 1, 24, 26), 60, [740, 360]], ["ice-upright", "earth", iceShow, "farm", iceShot("wait", 1, 60), 60, [360, 740]], ["ice-upright-served", "earth", iceShow, "beach", iceShot("serve", 2, 24, 22), 60, [360, 740]],
      // 💥 v1.48 Last Car Out: the sign ahead with two cars before it, a rival going out behind the player, the player last (red), in 3D and on phones
      ["out-sign", "earth", played + " __td.knock = true;", "candy", outShot("sign"), 120], ["out-gone", "earth", played + " __td.knock = true;", "sunny", outShot("gone"), 350], ["out-last", "moon", played + " __td.knock = true;", "crater", outShot("last"), 250], ["out-toy", "toy", played + " __td.knock = true;", "bedroom", outShot("sign"), 120], ["out-jungle-night", "jungle", wild + " __td.knock = true;", "volcano", outShot("sign"), 120],
      ["out-phone", "earth", played + " __td.knock = true;", "beach", outShot("last"), 250, [740, 360]], ["out-upright", "earth", played + " __td.knock = true;", "beach", outShot("gone"), 350, [360, 740]],
      // 🚚 v1.49 the Coin Truck: full and near, a bump, nearly empty and farther off, in 3D, at night and on phones
      ["truck-full", "earth", played + " __td.chase = true;", "candy", truckShot(5, 5), 120], ["truck-bump", "earth", played + " __td.chase = true;", "sunny", truckShot(0.8, 4, true), 260], ["truck-low", "ocean", played + " __td.chase = true;", "kelp", truckShot(9, 1), 120],
      ["truck-toy", "toy", played + " __td.chase = true;", "bedroom", truckShot(7, 4), 120], ["truck-toy-bump", "toy", played + " __td.chase = true;", "bedroom", truckShot(2, 3, true), 350], ["truck-night", "jungle", wild + " __td.chase = true;", "volcano", truckShot(8, 5), 120],
      // v1.50: the truck as the player's own car, on its home track, with a pet, painted, behind the red one, and in 3D
      ["mytruck", "earth", played + riding("", "coinTruck"), "caves"], ["mytruck-pet", "earth", played + riding("puppy", "coinTruck"), "sunny"], ["mytruck-phone", "earth", played + riding("", "coinTruck"), "sunny", undefined, 250, [740, 360]], ["mytruck-chase", "earth", played + riding("", "coinTruck") + " __td.chase = true;", "candy", truckShot(5, 4), 120],
      ["mytruck-toy", "toy", played + riding("", "coinTruck"), "bedroom"], ["mytruck-toy-pet", "toy", played + riding("bunny", "coinTruck") + " __td.chase = true;", "bedroom", truckShot(7, 4), 120], ["mytruck-painted", "earth", played + painted("coinTruck"), "sunny"],
      ["truck-phone", "earth", played + " __td.chase = true;", "beach", truckShot(5, 3), 120, [740, 360]], ["truck-upright", "earth", played + " __td.chase = true;", "beach", truckShot(5, 3), 120, [360, 740]],
      // v1.29: Cloud Kingdom (still hidden from players, started here by its track): the rainbow just ahead, the car
      // bouncing off a cloud in its lane, the car in a side wind, and Whirlwind Way with all three
      ["cloud-rainbow", "cloud", sky, "rainbow", toyNear("T.rainbows[0].s0 - 7")], ["cloud-bounce", "cloud", sky, "bounce", cloudBounce, 560],
      ["cloud-wind", "cloud", sky, "windy", toyNear("T.winds[0].s0 + 10"), 700], ["cloud-storm", "cloud", sky, "storm", toyNear("T.clouds[0].s0 - 18")],
      // v1.29: the first race with wind says what it does at GO (a toast). The 3D engine is loaded by then, so the race
      // starts again with the tip not yet seen, and the frame waits for the toast
      ["cloud-tip", "cloud", sky, "windy", skyTipShot("windy"), 150],
      // v1.30: the Cloud Puff lands off a cloud and zooms ahead (its power)
      ["cloud-zoom", "cloud", puff, "bounce", puffZoom, 120],
      // v1.31: a race on a built track (every piece), the car on the start straight, then with a loop just ahead
      ["toy-built", "toy", played, "built:SSJSBLSOSSLSSJSLRLSOSL"], ["toy-built-loop", "toy", played, "built:SSJSBLSOSSLSSJSLRLSOSL", toyNear("T.loops[0].s0 - 40")],
      // v1.33: a built track with every new piece: the hill just ahead at the start, the car bouncing off a cloud, and a rainbow ahead
      ["toy-built-hill", "toy", played, "built:SHJCBLWOCCLHCJWLRLSOSL"], ["toy-built-cloud", "toy", played, "built:SHJCBLWOCCLHCJWLRLSOSL", toyNear("T.clouds[1].s0 - 9"), 450],
      ["toy-built-rainbow", "toy", played, "built:SHJCBLWOCCLHCJWLRLSOSL", toyNear("T.rainbows[0].s0 - 7")],
      // 🦕 M8 Dino Jungle : the start, a puddle ahead, the vine just ahead in
      // the car's lane, the car swinging over the pool (at a phone's size too), and a car in the mud
      ["jungle-start", "jungle", sky, "vines"], ["jungle-mud", "jungle", sky, "vines", toyNear("T.muds.find(m => !m.pool && m.s0 > 300).s0 - 13")],
      ["jungle-vine", "jungle", sky, "vines", inLane("vines", 16), 100], ["jungle-swing", "jungle", sky, "vines", inLane("vines", 8), 700],
      ["jungle-swing-phone", "jungle", sky, "vines", inLane("vines", 8), 700, [740, 360]],
      // v1.43: the herd running beside the car, a log bridge ahead and the car on it, and Volcano Night's start, volcano and bridge
      ["jungle-herd", "jungle", sky, "stampede", toyNear("T.herd.s0 + 20"), 300], ["jungle-herd-phone", "jungle", sky, "stampede", toyNear("T.herd.s0 + 60"), 300, [740, 360]],
      ["jungle-logs", "jungle", sky, "logs", toyNear("T.bridges[0].s0 - 26")], ["jungle-logs-on", "jungle", sky, "logs", toyNear("T.bridges[1].s0 + 4")],
      ["jungle-night", "jungle", sky, "volcano"], ["jungle-night-herd", "jungle", sky, "volcano", toyNear("T.herd.s0 + 30"), 300], ["jungle-lava", "jungle", sky, "volcano", toyNear("(() => { let best = 0, at = 1; const v = __td.toyView.room.userData.lava; for (let i = 80; i < T.N - 80; i += 4) { const dx = v.x - T.px[i], dz = v.z - T.pz[i], c = (dx * T.fx[i] + dz * T.fz[i]) / Math.hypot(dx, dz) - (T.flag[i] & 3 ? 9 : 0); if (c > best) { best = c; at = i / 2; } } return at; })()")], ["jungle-night-logs", "jungle", sky, "volcano", toyNear("T.bridges[0].s0 - 20")],
      ["jungle-tip", "jungle", wild, "vines", jungleTip, 700], ["jungle-tip-phone", "jungle", wild, "vines", jungleTip, 700, [740, 360]], ["jungle-zoom", "jungle", jeep, "vines", jeepMud, 450],
      ["jungle-night-vine", "jungle", sky, "volcano", inLane("vines", 16), 100],
      // 👑 v1.44 King Chomp at the start of his race, his car ahead on the road, the player in it by day with a pet, and at a phone's size
      ["jungle-boss", "jungle", wild, "volcano", bossRace(8)], ["jungle-boss-phone", "jungle", wild, "volcano", bossRace(12), 250, [740, 360]],
      ["jungle-chomper", "jungle", wild + riding("puppy", "chomper"), "stampede"], ["earth-chomper", "earth", played + riding("", "chomper"), "sunny"],
      // 🎨 v1.35 a painted car (a roof, wheels and stickers) as the race shows it, in 2D and in 3D
      ["earth-painted", "earth", played + painted("zippy"), "sunny"], ["toy-painted", "toy", played + painted("toyRacer"), "bedroom"],
      // 🐾 v1.40 a pet on the car: sitting on the start straight and cheering in the air, in 2D and in 3D, and on the tallest car
      ["earth-pet", "earth", played + riding("puppy", "zippy"), "sunny"], ["earth-pet-air", "earth", played + riding("kitten", "bolt"), "sunny", near("s.ramp", 4, true), 420],
      ["earth-pet-tall", "earth", played + riding("bunny", "monster"), "snow"],
      ["earth-panda", "earth", played + riding("panda", "zippy"), "sunny"], ["earth-chick-air", "earth", played + riding("chick", "bolt"), "sunny", near("s.ramp", 4, true), 420],   // 🐼 🐥 v1.52
      ["toy-panda", "toy", played + riding("panda", "toyRacer"), "bedroom"], ["toy-chick-air", "toy", played + riding("chick", "zippy"), "toybox", toyNear("T.gaps.find(g => g.big).s0 - 8"), 750],
      ["toy-pet", "toy", played + riding("bunny", "toyRacer"), "bedroom"], ["toy-pet-air", "toy", played + riding("puppy", "zippy"), "toybox", toyNear("T.gaps.find(g => g.big).s0 - 8"), 750],
      ["chest", "earth", played, "sunny", chest("kite", 200)], ["chest-near", "earth", played, "candy", chest("cake", 285)], ["chest-caught", "earth", played, "beach", chest("boat", 325, true), 500], ["chest-night", "earth", played, "night", chest("firework", 240)],
      ["chest-phone", "earth", played, "beach", chest("boat", 250), 250, [740, 360]], ["chest-caught-phone", "earth", played, "caves", chest("crown", 325, true), 300, [740, 360]], ["chest-upright", "earth", played, "farm", chest("carrot", 250), 250, [360, 740]], ["chest-caught-upright", "earth", played, "fair", chest("ticket", 325, true), 300, [360, 740]],
      // 🦌 v1.41 each rare friend running along with the car, and its name popping up as it comes near, on two phone sizes too
      ["rare-deer", "earth", played, "farm", friend("deer")], ["rare-hotair", "earth", played, "river", friend("hotair")], ["rare-owl", "earth", played, "autumn", friend("owl")],
      ["rare-elephant", "earth", played, "desert", friend("elephant")], ["rare-dino", "earth", played, "caves", friend("dino")], ["rare-unicorn", "earth", played, "candy", friend("unicorn")],
      ["rare-word", "earth", played, "sunny", friend("deer", 145), 500], ["rare-word-phone", "earth", played, "beach", friend("elephant", 145), 500, [740, 360]], ["rare-upright", "earth", played, "farm", friend("hotair", 170), 250, [360, 740]],
      // 🌙 🌊 🧊 v1.47 the Moon's, Deep Blue's and Glacier Rink's, on the dark and stormy tracks too, and on two phone sizes
      ["rare-alien", "moon", played, "moonbase", friend("alien")], ["rare-astronaut", "moon", played, "earthrise", friend("astronaut")], ["rare-alien-dark", "moon", played, "darkside", friend("alien")],
      ["rare-crab", "ocean", played, "kelp", friend("crab")], ["rare-dolphin", "ocean", played, "trench", friend("dolphin")], ["rare-seahorse", "ocean", played, "wreck", friend("seahorse")], ["rare-seahorse-dark", "ocean", played, "midnight", friend("seahorse")],
      ["rare-seal", "glacier", played, "icebridge", friend("seal")], ["rare-yeti", "glacier", played, "icecave", friend("yeti")], ["rare-mammoth", "glacier", played, "summit", friend("mammoth")], ["rare-yeti-storm", "glacier", played, "snowstorm", friend("yeti")],
      ["rare-dolphin-phone", "ocean", played, "sunken", friend("dolphin", 145), 500, [740, 360]], ["rare-astronaut-phone", "moon", played, "meteor", friend("astronaut", 145), 500, [740, 360]], ["rare-mammoth-upright", "glacier", played, "summit", friend("mammoth", 110), 250, [360, 740]],
      // 🧸 v1.83 the teddy run: one waits ahead, one hops over, nine on the car, one is knocked off, the beds, at night, a tall car, and on phones
      ["bear-wait", "toy", iceShow, "bedroom", bearShot("wait", 1, 34), 150], ["bear-hop", "toy", iceShow, "blocks", bearShot("hop", 3, 24, 13), 150], ["bear-nine", "toy", iceShow, "kitchen", bearShot("wait", 9, 45), 150], ["bear-wall", "toy", iceShow, "grandprix", bearShot("wall", 7, 60, 14), 150], ["bear-home", "toy", iceShow, "double", bearShot("home", 9, 30), 150],
      ["bear-night", "toy", iceShow, "bedtime", bearShot("wait", 4, 30), 150], ["bear-tall", "toy", iceShow + riding("bunny", "monster"), "choochoo", bearShot("wait", 6, 40), 150], ["bear-phone", "toy", iceShow, "toybox", bearShot("wait", 5, 34), 150, [740, 360]], ["bear-upright", "toy", iceShow, "bedroom", bearShot("wait", 9, 40), 150, [360, 740]], ["bear-upright-hop", "toy", iceShow, "kitchen", bearShot("hop", 6, 24, 13), 150, [360, 740]],
      // 🌴 v1.45 each of the jungle's rare friends running along with the car, by day and by night, and at two phone sizes
      ["wild-trike", "jungle", wild, "logs", stroll("trike", 45)], ["wild-ptero", "jungle", wild, "stampede", stroll("ptero", 45)], ["wild-monkey", "jungle", wild, "logs", stroll("monkey", 45)], ["wild-egg", "jungle", wild, "volcano", stroll("egg", 45)],
      ["wild-egg-day", "jungle", wild, "vines", stroll("egg", 45)], ["wild-trike-night", "jungle", wild, "volcano", stroll("trike", 45)], ["wild-phone", "jungle", wild, "stampede", stroll("trike", 20), 250, [740, 360]], ["wild-upright", "jungle", wild, "logs", stroll("monkey", 5), 250, [360, 740]],
      // 🧸 ☁️ v1.46 Toy Track World's and Cloud Kingdom's, each on a track of its own, by night too, and on two phone sizes
      ["wild-horse", "toy", sky, "grandprix", stroll("horse", 40)], ["wild-soldier", "toy", sky, "kitchen", stroll("soldier", 40)], ["wild-frog", "toy", sky, "bedroom", stroll("frog", 40)], ["wild-plane", "toy", sky, "double", stroll("plane", 40)], ["wild-plane-night", "toy", sky, "bedtime", stroll("plane", 40)],
      ["wild-pig", "cloud", sky, "bounce", stroll("pig", 45)], ["wild-butterfly", "cloud", sky, "rainbow", stroll("butterfly", 45)], ["wild-whale", "cloud", sky, "storm", stroll("whale", 45)], ["wild-dragon", "cloud", sky, "windy", stroll("dragon", 45)],
      ["wild-toy-phone", "toy", sky, "blocks", stroll("horse", 15), 250, [740, 360]], ["wild-toy-upright", "toy", sky, "bedroom", stroll("soldier", 5), 250, [360, 740]], ["wild-cloud-phone", "cloud", sky, "rainbow", stroll("whale", 15), 250, [740, 360]], ["wild-cloud-upright", "cloud", sky, "storm", stroll("whale", 5), 250, [360, 740]]];
    if (ONLY) { const miss = ONLY.filter(n => !FRAMES.some(f => f[0] === n)); if (miss.length) throw new Error("no race frame named " + miss.join(", ")); }
    const shots = FRAMES.filter(f => !ONLY || ONLY.includes(f[0]));
    await Promise.all(lanes.map(async ({ c, js, shot, load }) => {
    await c.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    await load();   // a lane that swept no size is still on about:blank, where localStorage is refused
    for (let next; (next = shots.shift());) {
      const [name, world, prep, trackId, post, after = 250, size = [1280, 800]] = next;
      await c.send("Emulation.setDeviceMetricsOverride", { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: false });
      await js("(localStorage.clear(), true)"); await load();
      if (name === "toy-curve") { await js(`(() => { ${prep} return true; })()`); await js(readFileSync(join(root, "scripts", "probes", "toy-curve.js"), "utf8").split(/\r?\n/).filter(l => !l.startsWith("//")).join("\n"), 30000); }
      else {
        const find = trackId ? `x.id === ${JSON.stringify(trackId)}` : `x.world === ${JSON.stringify(world)}`;
        // v1.31: "built:<pieces>" races a track made in the builder
        const start = trackId?.startsWith("built:") ? `__td.show("s-build"); __td.startBuilt(${JSON.stringify(trackId.slice(6))});` : `__td.show("s-tracks"); if (__td.ice) __td.startIce(t); else if (__td.stunt) __td.startStunt(t); else if (__td.knock) __td.startKnock(t); else if (__td.chase) __td.startChase(t); else __td.startRace(t);`;
        await js(`(() => { ${prep} const t = __td.TRACKS.find(x => ${find}); if (!${JSON.stringify(prep)}) __td.S.rank = 40; ${start} return true; })()`);
        await wait(["toy", "cloud", "jungle"].includes(world) ? 9000 : 6000);   // the countdown, and the 3D engine loading for Toy World (and Cloud Kingdom)
        if (post && !(await js(post))) { console.log(`race ${name.padEnd(10)} ✖ its new thing is not on the track`); report["race " + name] = { start: ["its new thing is not on the track"] }; continue; }
        if (post) await wait(after);
      }
      const on = await js("!!__td.race && document.getElementById('hud') && !document.getElementById('hud').hidden");
      const horn = await js("!document.getElementById('btn-horn').hidden");
      await shot(`race-${name}`);
      const bad = !on ? "the race did not start" : prep && !horn ? "the horn is hidden in a played save's race" : "";
      console.log(`race ${name.padEnd(10)} ${bad ? "✖ " + bad : "✔ picture saved"}`);
      if (bad) report["race " + name] = { start: [bad] };
    }
    }));
  }
  for (const l of lanes) l.c.close();
  // 📷 every size's 📸 taps saved a picture file (the audit's two and the pictures' one): a real PNG on disk
  if (!ONLY) {
    const pngs = lanes.flatMap(({ saved }) => readdirSync(saved).filter(f => /^turbo-dash-.*\.png$/.test(f) && readFileSync(join(saved, f)).subarray(1, 4).toString() === "PNG"));
    if (pngs.length < sizes.length) report["photo files"] = { saved: [`📸 saved ${pngs.length} picture files at ${sizes.length} sizes`] };
    console.log(`photo files: ${pngs.length} pictures saved by 📸`);
  }
  if (!ONLY) writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 1) + "\n");
  const bad = Object.values(report).reduce((a, r) => a + Object.keys(r).length, 0);
  console.log(`\n${bad ? `✖ ${bad} problems` : "✔ Sweep clean"} at ${sizes.length} sizes in ${((Date.now() - t0) / 1000).toFixed(0)}s. Pictures and report.json in ${out}`);
  return bad ? 1 : 0;
}

let code = 1;
try { code = await main(); }
catch (e) { console.error("✖ sweep failed: " + e.message + (/navigated|closed/.test(e.message) ? "\n  (the page reloaded: was a source file saved while the sweep ran? The dev server reloads on every save.)" : "")); }
finally {
  await cleanup(); await wait(1000);
  for (const profile of profiles) if (existsSync(profile)) try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); } catch {}
}
process.exit(code);
