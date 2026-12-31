// ⏱️ The frame gate for the 3D view (v1.29, M4). The rules for every game ask each map for a case in a frame gate
// measured with the processor slowed 4x at phone size; Toy Track World shipped without one. This is it.
//   npm run frames              -> every case, fails when a case's frame or script time is over its line
//   npm run frames -- --heavy   -> the same with a heavy scene added on purpose (2000 extra meshes), to see it red
//   npm run frames -- --runs 5  -> each case 5 times, to see how much one run differs from the next by luck alone
//   npm run frames -- --case replay -> only the cases with this in their name (for working on one)
// How a case is measured: the dev server on 127.0.0.1:5184 (never the play server on 5183), headless Edge with a
// throwaway profile (scripts/cdp.mjs), 740x360 (a landscape phone), the processor slowed 4x. The game's own frame
// loop is held, so only the case draws. In the page, a ToyRace (src/toy/race.js, the same module the game uses) with
// its own ToyView on canvases that fill the screen, Math.random seeded, the kid bot steering. Its clock is held: each
// frame steps the race by exactly 1/60 s of game time, never by the wall clock, so a slow frame never skips any of the
// fight and every run plays the same race. The view is built and drawn while the case loads (shaders compiled then,
// never in the measured frames), the race is stepped to its start mark, and the case prints where its fight starts
// and fails when the race moved while it was built. Then FRAMES frames run from the browser's own frame loop:
// frame = the time from one frame to the next (what the player sees), script = the time the step and the draw take.
// A case's line is its median frame and its 90th percentile, and its mean script time.
import { spawn, spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { chromium } from "./cdp.mjs";

const root = resolve(import.meta.dirname, "..");
const args = process.argv.slice(2), HEAVY = args.includes("--heavy");
const RUNS = Number(args[args.indexOf("--runs") + 1]) > 0 && args.includes("--runs") ? Number(args[args.indexOf("--runs") + 1]) : 1;
const DEV = 5184, URL0 = `http://127.0.0.1:${DEV}/`, W = 740, H = 360, SLOW = 4;
const WARM = 120, FRAMES = 300;   // game frames before the fight starts, then the measured frames (5 s of race)
/* The cases: a world's track, the car, the 3D look and Simple effects (the ladder's lowest step). "light" is the
   look a tablet starts on, "min" with Simple effects is the lowest the game ever goes. Lines in ms, written from
   runs on this machine with room for its luck (`--runs 5`, the notes in PLAN.md say the numbers). The script time
   of the same case moved from 4-5 ms to 7-8 ms between two sessions with nothing changed (the machine's load), so
   its line sits about twice over the higher reading, and each run prints "machine": the time a fixed loop takes in
   the same slowed page. A red run whose machine reading is far above the usual 13-16 ms is the machine, not the game:
   run it again when the machine is quiet, never "fix" the game blind. v1.29: Cloud Kingdom's cases race Whirlwind Way,
   which has all three of its new things (rainbow, bouncy clouds, wind).
   v1.36.1: the browser's own frame clock follows the screen it runs on. Over Remote Desktop that screen runs at 32 Hz,
   so a blank page's frames came every 31.2 ms and every case read 31.2 ms with 2 to 4 ms of script. The browser now
   starts with its frame rate limit off (--disable-frame-rate-limit: a blank page's frames come every 17 ms there, as
   they came every 18 ms on the screen the lines were written on), and each run measures and prints that clock on a
   blank page first. A clock slower than CLOCK_MAX is the machine, not the game, and the gate says so and stops.
   With no limit a frame comes as soon as the last one is drawn (a blank page's every 1.5 ms), so a frame's time is
   its real work, not a wait for the screen. The frame lines moved with it, tighter, not looser: the old median line
   (25 ms) let a frame take up to 18 ms of work under an 18 ms clock (one more ms and it waited a whole second frame,
   36 ms), so the median line is now one 60 Hz frame (16.7 ms) and the 90% line the old median one (25 ms). Readings
   over 3 runs: median 3.3-6.3 ms, 90% 4.7-8.6 ms; --heavy reads 24.7 / 34.0 ms on toy default, over both lines. */
const CLOCK_MAX = 20;
const CASES = [
  { name: "toy default (light)", world: "toy", car: "toyRacer", tier: "light", lite: false, line: { median: 16.7, p90: 25, script: 16 } },
  { name: "toy low (min, Simple)", world: "toy", car: "toyRacer", tier: "min", lite: true, line: { median: 16.7, p90: 25, script: 13 } },
  { name: "cloud default (light)", world: "cloud", track: "storm", car: "glider", tier: "light", lite: false, sky: true, line: { median: 16.7, p90: 25, script: 16 } },
  { name: "cloud low (min, Simple)", world: "cloud", track: "storm", car: "glider", tier: "min", lite: true, sky: true, line: { median: 16.7, p90: 25, script: 13 } },
  // 🦕 M8 Dino Jungle: the trees, the dinosaurs, a vine to swing on and its mud pool
  { name: "jungle default (light)", world: "jungle", track: "vines", car: "glider", tier: "light", lite: false, sky: true, line: { median: 16.7, p90: 25, script: 16 } },
  { name: "jungle low (min, Simple)", world: "jungle", track: "vines", car: "glider", tier: "min", lite: true, sky: true, line: { median: 16.7, p90: 25, script: 13 } },
  // 🌴 v1.43 its other tracks, each where its own thing is: the herd, a log bridge over its river, and the volcano at night
  { name: "stampede default (light)", world: "jungle", track: "stampede", car: "digger", tier: "light", lite: false, sky: true, near: "herd", line: { median: 16.7, p90: 25, script: 16 } },
  { name: "logs default (light)", world: "jungle", track: "logs", car: "digger", tier: "light", lite: false, sky: true, near: "bridge", line: { median: 16.7, p90: 25, script: 16 } },
  { name: "volcano default (light)", world: "jungle", track: "volcano", car: "digger", tier: "light", lite: false, sky: true, near: "herd", line: { median: 16.7, p90: 25, script: 16 } },
  // 🌴 v1.45 a rare friend running beside the car, the one with the most shapes, by day and by night
  { name: "friend default (light)", world: "jungle", track: "logs", car: "digger", tier: "light", lite: false, sky: true, near: "friend", rare: "trike", line: { median: 16.7, p90: 25, script: 16 } },
  { name: "friend low (min, Simple)", world: "jungle", track: "volcano", car: "digger", tier: "min", lite: true, sky: true, near: "friend", rare: "egg", line: { median: 16.7, p90: 25, script: 13 } },
  { name: "toy friend (light)", world: "toy", track: "grandprix", car: "toyRacer", tier: "light", lite: false, sky: true, near: "friend", rare: "horse", line: { median: 16.7, p90: 25, script: 16 } },   // v1.46
  { name: "cloud friend (light)", world: "cloud", track: "storm", car: "glider", tier: "light", lite: false, sky: true, near: "friend", rare: "dragon", line: { median: 16.7, p90: 25, script: 16 } },
  { name: "volcano low (min, Simple)", world: "jungle", track: "volcano", car: "digger", tier: "min", lite: true, sky: true, near: "herd", line: { median: 16.7, p90: 25, script: 13 } },
  // 🤪 v1.64 crazy races: the roads with the most on them, and a car driving through it
  { name: "teddies (light)", world: "toy", track: "kitchen", car: "toyRacer", tier: "light", lite: false, ice: true, line: { median: 16.7, p90: 25, script: 16 } },   // 🧸 v1.83
  { name: "teddies low (min, Simple)", world: "toy", track: "kitchen", car: "toyRacer", tier: "min", lite: true, ice: true, line: { median: 16.7, p90: 25, script: 13 } },
  { name: "crazy blocks (light)", world: "toy", track: "kitchen", car: "toyRacer", tier: "light", lite: false, crazy: "giant+blocks", line: { median: 16.7, p90: 25, script: 16 } },
  { name: "crazy blocks low (min, Simple)", world: "toy", track: "kitchen", car: "toyRacer", tier: "min", lite: true, crazy: "giant+blocks", line: { median: 16.7, p90: 25, script: 13 } },
  { name: "crazy coins (light)", world: "toy", track: "kitchen", car: "toyRacer", tier: "light", lite: false, crazy: "coins", line: { median: 16.7, p90: 25, script: 16 } },
  { name: "crazy pillows (light)", world: "toy", track: "kitchen", car: "toyRacer", tier: "light", lite: false, crazy: "pillows", line: { median: 16.7, p90: 25, script: 16 } },
  // ☁️ v1.65 the same in Cloud Kingdom: balloons in threes, and one rainbow all along the road
  { name: "crazy balloons (light)", world: "cloud", track: "storm", car: "glider", tier: "light", lite: false, crazy: "giant+balloons", line: { median: 16.7, p90: 25, script: 16 } },
  { name: "crazy balloons low (min, Simple)", world: "cloud", track: "storm", car: "glider", tier: "min", lite: true, crazy: "giant+balloons", line: { median: 16.7, p90: 25, script: 13 } },
  { name: "crazy rainbow (light)", world: "cloud", track: "storm", car: "glider", tier: "light", lite: false, crazy: "rainbows", line: { median: 16.7, p90: 25, script: 16 } },
  // 🌴 v1.66 the same in Dino Jungle: eggs with their babies beside giants, and vine after vine
  { name: "crazy eggs (light)", world: "jungle", track: "stampede", car: "digger", tier: "light", lite: false, crazy: "giant+eggs", line: { median: 16.7, p90: 25, script: 16 } },
  { name: "crazy eggs low (min, Simple)", world: "jungle", track: "stampede", car: "digger", tier: "min", lite: true, crazy: "giant+eggs", line: { median: 16.7, p90: 25, script: 13 } },
  { name: "crazy vines (light)", world: "jungle", track: "vines", car: "digger", tier: "light", lite: false, crazy: "vines", line: { median: 16.7, p90: 25, script: 16 } },
  // 🎪 v1.71 a road in an Earth road's look: the cutouts beside it with the most on the road, in the look with the most kinds, and a dark one
  { name: "dressed blocks (light)", world: "toy", track: "kitchen", car: "toyRacer", tier: "light", lite: false, crazy: "likefair+giant+blocks", line: { median: 16.7, p90: 25, script: 16 } },
  { name: "dressed eggs low (min, Simple)", world: "jungle", track: "stampede", car: "digger", tier: "min", lite: true, crazy: "likehaunted+giant+eggs", line: { median: 16.7, p90: 25, script: 13 } },
  { name: "dressed balloons (light)", world: "cloud", track: "storm", car: "glider", tier: "light", lite: false, crazy: "likecandy+giant+balloons", line: { median: 16.7, p90: 25, script: 16 } },
  // 📺 v1.39 the Replay: the race's own 3D draw with a moment of the tape put back on it each frame
  { name: "replay, toy default", world: "toy", car: "toyRacer", tier: "light", lite: false, replay: true, line: { median: 16.7, p90: 25, script: 16 } },
];
const wait = ms => new Promise(r => setTimeout(r, ms));

/* runs in the page: build the case, step it to its start mark, then measure FRAMES frames */
const inPage = async ({ c, W, H, WARM, FRAMES, HEAVY }) => {
  const { ToyRace } = await import("/src/toy/race.js");
  const { ToyView } = await import("/src/toy/view.js");
  const { statsFor } = await import("/src/stats.js");
  const { CARS, TRACKS } = await import("/src/data.js");
  const real = Math.random; let s = 12345;
  Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  document.getElementById("gate")?.remove();
  const box = document.createElement("div"); box.id = "gate";
  box.style.cssText = `position:fixed;inset:0;z-index:2147483647;background:#000`;
  const mk = z => { const e = document.createElement("canvas"); e.width = W; e.height = H; e.style.cssText = `position:absolute;inset:0;width:${W}px;height:${H}px;z-index:${z}`; box.appendChild(e); return e; };
  const gl = mk(1), ov = mk(2); document.body.appendChild(box);
  const view = new ToyView(gl, ov, { tier: c.tier }); view.setLite(c.lite);
  const track = TRACKS.find(t => c.track ? t.id === c.track : t.world === c.world), car = { ...CARS.find(k => k.id === c.car), pet: "bunny" };   // 🐾 v1.40 with a pet on it, the most a player's car draws
  const race = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {}, onPower() {} });
  race.view = view;
  race.setup(track, "race", car, statsFor(car, { engine: 0, turbo: 0, tires: 0, magnet: 0 }, {}), { diff: "normal", rare: c.rare, crazy: c.crazy, ice: c.ice }); if (c.ice) race.ice.scoops = 9;   // 🧸 v1.83 nine teddies on the car and one still on its wall
  const step = () => { const p = race.player; race.input.left = p.offset > 0.7; race.input.right = p.offset < -0.7; race.update(1 / 60); };
  while (race.state === "countdown") race.update(1 / 60);
  view.draw(race);   // builds the track's meshes and compiles every shader while the case loads
  if (HEAVY) {   // a heavy scene on purpose: 2000 separate meshes near the start (each its own draw call)
    let src = null; view.scene.traverse(o => { if (!src && o.isMesh && !o.isInstancedMesh && o.geometry?.attributes?.position?.count > 50) src = o; });
    const V3 = view.camera.position.constructor;
    for (let i = 0; i < 2000; i++) { const b = new src.constructor(src.geometry, src.material); b.position.copy(view.camera.position).add(new V3((i % 40) - 20, (i / 40 | 0) % 10, -((i / 400 | 0) * 4) - 6)); b.castShadow = true; view.scene.add(b); }
    view.draw(race);
  }
  for (let i = 0; i < WARM; i++) step();
  // a Cloud case's fight starts 30 before the track's first new thing (after the held start frames), so its frames
  // drive through the sky's new things
  if (c.sky) { const T = race.T, first = Math.min(...[T.rainbows[0], T.clouds[0], T.winds[0], T.vines[0]].filter(Boolean).map(x => x.s0)); race.player.dist = c.near === "friend" ? T.stroll.s0 + 10 : c.near === "herd" ? T.herd.s0 + 20 : c.near === "bridge" ? T.bridges[0].s0 - 30 : first - 30; if (T.vines.length && !c.near) race.player.x = T.vines[0].x; race.prevIdx = Math.floor(race.player.dist / 0.5) % T.N; }
  let play = null;
  if (c.replay) {   // the race is moved up and run to its end, and its tape is what the frames play
    const { Replay } = await import("/src/replay.js"), by = race.finishDist - race.player.dist - 26 * 5;
    for (const k of [race.player, ...race.rivals]) k.dist += by;
    race.prevIdx = Math.floor((race.player.dist % race.T.L) / 0.5) % race.T.N;
    for (let i = 0; i < 3000 && !race.tape.ready; i++) step();
    play = new Replay(race);
  }
  view.snapCam = true; view.draw(race);
  // wait a little in real time with the race held: a race whose clock ran on its own would move here
  const mark = { raceTime: race.raceTime, dist: race.player.dist };
  await new Promise(r => setTimeout(r, 500));
  const moved = race.raceTime !== mark.raceTime || race.player.dist !== mark.dist;
  const TT = race.T, at0 = race.player.dist % TT.L, seen = { rainbow: TT.rainbows.some(r => r.s1 > at0 && r.s0 < at0 + 160), clouds: TT.clouds.filter(q => q.s0 >= at0 && q.s0 < at0 + 160).length, wind: TT.winds.some(w => w.s0 < at0 + 160 && w.s1 > at0), vines: TT.vines.filter(v => v.s0 >= at0 && v.s0 < at0 + 160).length, mud: TT.muds.filter(v => v.s0 >= at0 && v.s0 < at0 + 160).length, herd: !!TT.herd && at0 >= TT.herd.s0 && at0 < TT.herd.s0 + 100, logs: TT.bridges.filter(v => v.s0 >= at0 && v.s0 < at0 + 160).length };
  const start = { track: track.id, ahead: c.sky ? `ahead: ${seen.rainbow ? "rainbow, " : ""}${seen.clouds} clouds${seen.wind ? ", wind" : ""}, ${seen.vines} vines, ${seen.mud} mud, ${seen.herd ? "the herd, " : ""}${view.wild?.visible ? "a rare friend, " : ""}${seen.logs} log bridges, ` : "", raceTime: +race.raceTime.toFixed(3), dist: +race.player.dist.toFixed(2), expectTime: c.replay ? +race.raceTime.toFixed(3) : +((WARM) / 60).toFixed(3) };
  const raf = window.__raf;
  const frames = [], scripts = [];
  await new Promise((done, fail) => {   // an error in a frame fails the case (it hung the gate without a word)
    let last = 0, n = 0;
    const tick = now => { try {
      if (last) frames.push(now - last);
      last = now;
      if (n++ >= FRAMES || (!play && race.state !== "race")) { done(); return; }
      const t0 = performance.now();
      if (play) play.tick(1 / 60); else step();
      view.draw(race);
      scripts.push(performance.now() - t0);
      raf(tick);
    } catch (e) { fail(e); } };
    raf(tick);
  });
  // the machine's own speed in this slowed page, to tell a busy machine from a slow game
  const m0 = performance.now(); let x = 0; for (let i = 0; i < 2e6; i++) x += Math.sqrt(i); const machine = performance.now() - m0 + (x < 0 ? 1 : 0);
  view.dispose(); box.remove();
  Math.random = real;
  return { start, moved, frames, scripts, machine, gpu: view.gpu, tier: view.tier, ended: race.state };
};

const pct = (a, q) => { const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(q * b.length))]; };
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;

let vite = null, browser = null;
function stopVite() { if (vite) { try { process.platform === "win32" ? spawnSync("taskkill", ["/pid", String(vite.pid), "/T", "/F"], { stdio: "ignore" }) : vite.kill("SIGKILL"); } catch {} vite = null; } }

async function main() {
  try { if ((await fetch(URL0)).ok) throw new Error(`something already serves port ${DEV}: stop it first (npm run dev, a sweep or the guard)`); } catch (e) { if (/already serves/.test(e.message)) throw e; }
  vite = spawn(process.execPath, [join(root, "node_modules/vite/bin/vite.js"), "--host", "127.0.0.1", "--port", String(DEV), "--strictPort"], { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
  let log = ""; vite.stdout.on("data", d => log += d); vite.stderr.on("data", d => log += d);
  for (let t = Date.now(); ; await wait(250)) {
    try { if ((await fetch(URL0)).ok) break; } catch {}
    if (Date.now() - t > 60000) throw new Error("the dev server did not start\n" + log);
  }
  browser = await chromium.launch({ args: ["--disable-frame-rate-limit"] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  const errors = []; page.on("pageerror", e => errors.push(e.message));
  // hold the game's own frame loop (only the case draws); the case keeps the real one as __raf
  await page.addInitScript(`(() => { const raf = window.requestAnimationFrame.bind(window); window.__raf = raf; window.__hold = true;
    window.requestAnimationFrame = cb => raf(t => window.__hold ? window.requestAnimationFrame(cb) : cb(t)); })()`);
  await page.goto(URL0);
  for (let t = Date.now(); !(await page.evaluate("!!(window.__td && document.readyState === 'complete')").catch(() => false)); await wait(250))
    if (Date.now() - t > 60000) throw new Error("the game did not load");
  await page.cdp("Emulation.setCPUThrottlingRate", { rate: SLOW });
  // the browser's own frame clock, on a blank page in the same slowed tab: the fastest a case could read
  const clock = await page.evaluate(() => new Promise(res => { const t = [], f = n => { t.push(n); if (t.length < 61) window.__raf(f); else { const d = t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b); res(d[30]); } }; window.__raf(f); }));
  console.log(`frame clock: ${clock.toFixed(1)} ms between frames on a blank page (the machine's, before any case; at most ${CLOCK_MAX})`);
  if (!(clock <= CLOCK_MAX)) throw new Error(`the machine's frame clock is ${clock.toFixed(1)} ms, over ${CLOCK_MAX} ms, before any case runs: its screen (Remote Desktop runs at 32 Hz) holds every frame, so no case can be judged. Run it again on the machine's own screen.`);
  let bad = 0;
  console.log(`3D frame gate: ${W}x${H}, processor slowed ${SLOW}x, ${FRAMES} frames per case after ${WARM} held start frames${HEAVY ? ", HEAVY scene on purpose" : ""}`);
  const only = args.indexOf("--case") >= 0 ? args[args.indexOf("--case") + 1] : "", cases = CASES.filter(c => c.name.includes(only));
  if (!cases.length) throw new Error("no case named " + only);
  for (const c of cases) {
    for (let run = 0; run < RUNS; run++) {
      const r = await Promise.race([page.evaluate(inPage, { c, W, H, WARM, FRAMES, HEAVY }), wait(45000).then(() => { throw new Error(`${c.name} did not end in 45 s`); })]);
      if (errors.length) throw new Error("the page threw: " + errors[0]);
      const m = { median: pct(r.frames, 0.5), p90: pct(r.frames, 0.9), script: mean(r.scripts) };
      const over = Object.keys(c.line).filter(k => !(m[k] <= c.line[k]));
      const clockBad = r.moved || Math.abs(r.start.raceTime - r.start.expectTime) > 1e-6 || r.frames.length < FRAMES * 0.9;
      const ok = !over.length && !clockBad;
      if (!ok) bad++;
      console.log(`${ok ? "✔" : "✖"} ${c.name}${RUNS > 1 ? ` run ${run + 1}` : ""}: frame median ${m.median.toFixed(1)} ms (line ${c.line.median}), 90% ${m.p90.toFixed(1)} ms (line ${c.line.p90}), script ${m.script.toFixed(1)} ms (line ${c.line.script})`
        + `  [${r.tier}, ${r.frames.length} frames, starts on ${r.start.track} at ${r.start.raceTime} s, ${r.start.ahead} distance ${r.start.dist}, machine ${r.machine.toFixed(1)} ms${r.ended !== "race" ? ", race " + r.ended : ""}]`);
      if (clockBad) console.log(`   ✖ the race's clock: ${r.moved ? "it moved while the case was held" : r.frames.length < FRAMES * 0.9 ? "the race ended before the frames ran" : `it starts at ${r.start.raceTime} s, not ${r.start.expectTime} s`}`);
      if (over.length) console.log(`   ✖ over its line: ${over.join(", ")}`);
    }
  }
  console.log(`graphics: ${(await page.evaluate("(() => { try { const g = document.createElement('canvas').getContext('webgl'); const e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'; } catch (e) { return 'none'; } })()"))}`);
  return bad;
}

let code = 0;
try { const bad = await main(); if (bad) { console.error(`✖ ${bad} case run${bad > 1 ? "s" : ""} over the line`); code = 1; } else console.log("✔ the 3D view holds its frame lines"); }
catch (e) { console.error("✖ frame gate:", e.message); code = 1; }
finally { try { await browser?.close(); } catch {} stopVite(); }
process.exit(code);
