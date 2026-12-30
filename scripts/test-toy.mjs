// 🧸 Toy Track World geometry checks (part of npm test), v1.11:
// 1. no part of any toy track dips through the playroom floor (banked corners used to, on 7 to 25% of a track)
// 2. the start line lies on the road surface across its whole width, banked or not
// 3. the start arch stands on the road's two edges with level tops, and its banner spans the poles
//   node scripts/test-toy.mjs
import { TRACKS, is3d } from "../src/data.js";
import { buildToyTrack, toyPoint, startArch, startLine, HW, DS, FLOOR_GAP } from "../src/toy/track.js";
import fs from "node:fs";

let fails = 0, checks = 0;
const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
for (const t of TRACKS.filter(is3d)) {   // v1.29: Cloud Kingdom tracks too
  const T = buildToyTrack(t);
  let low = Infinity; for (let i = 0; i < T.N; i++) for (const x of [-(HW + 0.35), HW + 0.35]) low = Math.min(low, toyPoint(T, i * DS, x, -0.35)[1]);
  check(low >= FLOOR_GAP - 1e-4, `${t.id}: the track's underside reaches ${low.toFixed(2)}, below the floor gap ${FLOOR_GAP}`);
  const L = startLine(T), want = [toyPoint(T, -0.6, -HW, 0), toyPoint(T, -0.6, HW, 0), toyPoint(T, 0.6, -HW, 0), toyPoint(T, 0.6, HW, 0)];
  check(L.every((p, k) => dist(p, want[k]) < 0.2), `${t.id}: the start line's corners are off the road surface (${L.map((p, k) => dist(p, want[k]).toFixed(2)).join(", ")})`);
  const A = startArch(T), eL = toyPoint(T, 0, -HW - 1, 0), eR = toyPoint(T, 0, HW + 1, 0);
  check(dist(A.L, eL) < 0.2 && dist(A.R, eR) < 0.2, `${t.id}: the arch poles don't stand on the road edges`);
  check(A.top - A.L[1] >= 8.9 && A.top - A.R[1] >= 8.9 && Math.abs(A.mid[1] - (A.top - 0.6)) < 1e-6, `${t.id}: the arch tops are not level above both poles`);
  check(Math.abs(A.width - Math.hypot(eR[0] - eL[0], eR[2] - eL[2]) - 0.6) < 0.05, `${t.id}: the banner doesn't span the poles`);
}
// 4. the playroom's rug is really added to the room (v1.11.1: a comment pasted mid-line once swallowed "room.add(rug)")
{ const src = fs.readFileSync(new URL("../src/toy/view.js", import.meta.url), "utf8");
  const line = src.split(String.fromCharCode(10)).find(l => l.includes("room.add(rug)")) || "", cut = line.indexOf("//");
  check(line && (cut < 0 || line.indexOf("room.add(rug)") < cut), "the play rug is never added to the playroom (room.add(rug) is missing or inside a comment)"); }

// 5. 🧸 v1.27: the four new Toy tracks, each with its new thing, and nothing of it on any other track
{
  const { CARS } = await import("../src/data.js");
  const { ToyRace, V0 } = await import("../src/toy/race.js");
  const { statsFor } = await import("../src/stats.js");
  const { trainAt, trainRolling, TRAIN_LEAD, TRAIN_CARS, WAGON, BIG, toyPoint, RAIL_X, HW, TRAIN_SCALE } = await import("../src/toy/track.js");
  const tk = id => TRACKS.find(t => t.id === id), toys = TRACKS.filter(t => t.world === "toy").sort((a, b) => a.diff - b.diff);
  check(toys.length === 8 && toys.every((t, i) => !i || (t.diff > toys[i - 1].diff && t.diff - toys[i - 1].diff <= 0.16)), `Toy World has eight tracks, each a small step harder (${toys.map(t => t.id + " " + t.diff).join(", ")})`);
  check(["double", "toybox", "choochoo", "bedtime"].every(id => tk(tk(id).after)?.world === "toy"), "each new Toy track opens with a win on a Toy track");
  const NONE = { engine: 0, turbo: 0, tires: 0, magnet: 0 }, FULL = { engine: 20, turbo: 20, tires: 20, magnet: 0 };
  const scene = (id, carId = "zippy", ups = NONE) => {
    const car = CARS.find(c => c.id === carId), r = new ToyRace(null, { sfx: n => r.sounds.push(n), engine() {}, onFinish() {} }); r.sounds = [];
    r.setup(tk(id), "race", car, statsFor(car, ups, {}), { diff: "normal" }); r.state = "race"; r.count = 0;
    for (const c of r.rivals) { c.dist = -1e6; c.base = 0; c.speed = 0; }
    return r;
  };
  const put = (r, s, v) => { const p = r.player; p.dist = s; p.x = 0; p.speed = v; r.prevIdx = Math.floor(s / DS) % r.T.N; return p; };
  // 🎢 Double Loop: every loop is two circles back to back, and a car too slow on either is put back after both
  {
    const T = buildToyTrack(tk("double")), L = T.loops;
    check(L.length === 2 && L[1].s0 === L[0].s1 && L[0].first && !L[0].last && !L[1].first && L[1].last && L[0].end === L[1].s1 && L[1].end === L[1].s1, `Double Loop has one double loop (${L.map(l => l.s0 + "-" + l.s1).join(" ")})`);
    check(TRACKS.filter(t => t.world === "toy" && t.id !== "double").every(t => buildToyTrack(t).loops.every(l => l.first && l.last && l.end === l.s1)), "no other Toy track has a double loop");
    let r = scene("double"), p = put(r, L[0].s0 + (L[0].s1 - L[0].s0) * 0.45, V0 * 0.2);
    for (let k = 0; k < 30 && !(p.fallT > 0); k++) r.update(1 / 60);
    check(p.fallT > 0 && p.backTo >= L[1].s1, `a car too slow in the first circle is put back after both (back to ${p.backTo?.toFixed(1)}, the double loop ends at ${L[1].s1})`);
    r = scene("double", "toyRacer", FULL); p = put(r, L[0].s0 - 4, r.topSpeed() * 1.3);
    for (let k = 0; k < 400 && p.dist < L[1].s1 + 4; k++) { r.update(1 / 60); p.speed = Math.max(p.speed, r.topSpeed() * 1.3); }
    check(r.runStats.loops === 2 && r.popups.some(q => q.text === "DOUBLE LOOP!"), `driving through counts two loops and says DOUBLE LOOP! (${r.runStats.loops} loops)`);
  }
  // 📦 Toy Box Jump: one big gap over a toy box, a booster before it, and every car the booster flings clears it
  {
    const T = buildToyTrack(tk("toybox")), big = T.gaps.filter(g => g.big), g = big[0];
    check(big.length === 1 && g.s1 - g.s0 >= BIG.gap - 1 && T.gaps.length === 2, `Toy Box Jump has one big gap (${big.map(g => (g.s1 - g.s0).toFixed(0)).join(" ")})`);
    check(TRACKS.filter(t => t.world === "toy" && t.id !== "toybox").every(t => buildToyTrack(t).gaps.every(q => !q.big && q.s1 - q.s0 < 20)), "no other Toy track has a big gap");
    check(!!g && T.boosts.some(b => g.s0 - b.s1 > 10 && g.s0 - b.s1 < 40), "a booster lies just before the big jump");
    for (const [carId, ups] of [["zippy", NONE], ["toyRacer", FULL]]) {
      const r = scene("toybox", carId, ups), p = put(r, g.s0 - 70, r.topSpeed()); let fell = false, coins = 0;
      const all = T.coins.filter(c => c.air && c.s > g.s0 - 1 && c.s < g.s1 + 1);
      for (let k = 0; k < 900 && !fell && (p.fly || p.dist < g.s1 + 30); k++) { r.update(1 / 60); fell = p.fallT > 0; }
      coins = all.filter(c => c.taken).length;
      check(!fell && r.popups.some(q => q.text.includes("MEGA JUMP")), `${carId} (${ups === NONE ? "no" : "full"} upgrades) clears the big jump with the booster and hears MEGA JUMP!`);
      check(coins >= all.length / 2, `${carId} picks up most coins over the big gap (${coins} of ${all.length})`);
    }
    const r = scene("toybox"), p = put(r, g.s0 - 1, V0 * 0.8); let fell = false;
    for (let k = 0; k < 200 && !fell; k++) { r.update(1 / 60); p.speed = V0 * 0.8; fell = p.fallT > 0; }
    check(fell, "a slow car with no booster drops into the toy box (the hand puts it back)");
  }
  // 🚆 Choo-Choo Chase: a toy train rolls beside the track as the car comes, near the car, and whistles when it starts
  {
    const T = buildToyTrack(tk("choochoo")), tr = T.train;
    check(!!tr && tr.s1 - tr.s0 >= 100 && tr.s0 > 60, `Choo-Choo Chase has a train rail (${tr && tr.s0 + "-" + tr.s1})`);
    check(TRACKS.filter(t => t.id !== "choochoo" && t.world === "toy").every(t => !buildToyTrack(t).train), "no other Toy track has a train");
    let clear = true; if (tr) for (let s = tr.s0 - 10; s <= tr.s1 + 10; s += DS) if (T.flag[Math.floor(s / DS) % T.N] & 3) clear = false;
    check(clear, "no loop or gap lies along the rail");
    // v1.27: the train never runs into the track: every rail point is clear of every piece of track by its own half
    // width plus the track's (seen red on the first side, which came within 3.4 of another stretch)
    let near = Infinity; if (tr) for (let s = tr.s0 - 10; s <= tr.s1 + 10; s += 1) { const q = toyPoint(T, s, tr.side * RAIL_X, 0); for (let i = 0; i < T.N; i++) near = Math.min(near, Math.hypot(T.px[i] - q[0], T.pz[i] - q[2])); }
    check(near > HW + 2.4 * TRAIN_SCALE / 1.5 + 1, `the train's rail is clear of the track everywhere (closest ${near.toFixed(1)})`);
    if (tr) {
      const ahead = d => trainAt(T, tr.s0 + d) - (tr.s0 + d);
      check(trainAt(T, tr.s0 - 80) === trainAt(T, tr.s0 - 200) && !trainRolling(T, tr.s0 - 80) && trainRolling(T, tr.s0 - TRAIN_LEAD + 1), "the train waits until the car comes, then rolls");
      // it moves only near the car: while it rolls, its last wagon is never more than 30 ahead of the car (seen red with a 60 lead)
      let far = 0, passed = false; for (let d = -TRAIN_LEAD; d < tr.s1 - tr.s0; d += 1) { if (trainRolling(T, tr.s0 + d)) far = Math.max(far, ahead(d) - TRAIN_CARS * WAGON); if (ahead(d) < 0) passed = true; }
      check(far <= 30, `the rolling train stays near the car (its last wagon at most ${far.toFixed(1)} ahead)`);
      check(passed, "the car catches the train and passes it beside the rail");
      const r = scene("choochoo", "toyRacer", FULL), p = put(r, tr.s0 - 60, r.topSpeed());
      for (let k = 0; k < 300 && p.dist < tr.s0 + 30; k++) r.update(1 / 60);
      check(r.sounds.filter(n => n === "toot").length === 1, `the train whistles once when it starts (${r.sounds.filter(n => n === "toot").length})`);
    }
  }
  // 💤 Bedtime Dash: the playroom at night (the only night track)
  check(tk("bedtime").night === true && TRACKS.filter(t => t.night && t.world === "toy").length === 1, "Bedtime Dash is the playroom's one night track");
}
// 6. the new Toy things are built and connected in the 3D view (three.js runs in node with a stand-in canvas)
{
  const noop = () => {}, ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : /Gradient$/.test(k) ? () => ({ addColorStop: noop }) : k === "measureText" ? () => ({ width: 10 }) : noop, set: (o, k, v) => { o[k] = v; return true; } });
  globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, addEventListener: noop }) };
  const view = await import("../src/toy/view.js"), THREE = await import("three");
  const tk = id => TRACKS.find(t => t.id === id), count = (o, f) => { let n = 0; o.traverse(m => { if (f(m)) n++; }); return n; };
  const night = view.playroom(new THREE.Group(), buildToyTrack(tk("bedtime"))), day = view.playroom(new THREE.Group(), buildToyTrack(tk("bedroom")));
  check(count(night, m => m.userData?.nightLamp) === 1 && count(day, m => m.userData?.nightLamp) === 0, "the night room has a night lamp, the day room none");
  check(count(night, m => m.isMesh && m.material?.isMeshBasicMaterial && m.material.map) >= 2 && count(day, m => m.isMesh && m.material?.isMeshBasicMaterial && m.material.map) === 0, "the night room's star wallpaper and window glow (unlit)");
  const T = buildToyTrack(tk("toybox")), box = view.toyBox(T), g = T.gaps.find(q => q.big), mid = toyPoint(T, (g.s0 + g.s1) / 2, 0, 0);
  check(!!box && Math.hypot(box.position.x - mid[0], box.position.z - mid[2]) < 0.5 && box.position.y === 0 && !view.toyBox(buildToyTrack(tk("blocks"))), "the toy box stands on the floor under the big gap, only on Toy Box Jump");
  const TT = buildToyTrack(tk("choochoo")), tr = view.trainMeshes(TT);
  check(!!tr && tr.pieces.length === 4 && tr.puffs.length > 0 && !view.trainMeshes(buildToyTrack(tk("kitchen"))), "the train has an engine and three wagons, only on Choo-Choo Chase");
  if (tr) { const s = TT.train.s0 + 40; view.placeTrain(tr, TT, s, 0.016, true); const at = toyPoint(TT, s, TT.train.side * 11, 0);
    check(Math.hypot(tr.pieces[0].position.x - at[0], tr.pieces[0].position.z - at[2]) < 0.5 && tr.puffs.some(m => m.visible), "the engine is drawn where trainAt puts it, and it puffs smoke"); }
  const hl = view.headlights();
  check(count(hl, m => m.isMesh && m.material.blending === THREE.AdditiveBlending) >= 3, "the headlights have two beams and a pool of light");
  // 🎨 v1.35: painted wheels show from behind. The chase camera sees a wheel's tread, so the paint is a band around it,
  // a little taller than the tire (the wider hub alone stayed inside the tire and read as no paint). Seen red without it.
  for (const type of ["racer", "monster"]) {
    const wheelsOf = def => { const w = view.carMesh({ type, body: "#1f6fff", accent: "#ffcc00", ...def }).userData.wheels; w.hubs.geometry.computeBoundingBox(); w.tires.geometry.computeBoundingBox(); return w; };
    const painted = wheelsOf({ rims: "#33dd33" }), plain = wheelsOf({});
    check(painted.hubs.geometry.boundingBox.max.y > painted.tires.geometry.boundingBox.max.y && plain.hubs.geometry.boundingBox.max.y < plain.tires.geometry.boundingBox.max.y && painted.hubs.material.color.getHexString() === "33dd33",
      `a ${type}'s painted wheels have a band of the paint around the tread, and plain wheels none`);
  }
  // reset() really adds them (a quiet "if" must not hide a part that was never connected)
  const src = fs.readFileSync(new URL("../src/toy/view.js", import.meta.url), "utf8"), reset = src.slice(src.indexOf("  reset(race) {"), src.indexOf("  /* 💤 the room's lights"));
  // 💤 v1.27: the night is dark where the player looks. The room reflection lights the floor more than the lamps do (at
  // 0.35 the night floor looked like day in the picture review), so at night it stays low, the floor and rug are tinted
  // dark, and the stars on the walls ignore the fog (fogged, they went gray). Seen red at 0.35.
  const envNight = +((src.match(/environmentIntensity = night \? ([\d.]+)/) || [])[1]);
  check(envNight > 0 && envNight <= 0.12 && src.includes("std(dusk, { map: floorTex") && src.includes("std(dusk, { map: canvasTex") && src.includes("map: nightPaper(), fog: false"), `the night room is dark (room reflection ${envNight}, floor and rug tinted, stars glow through the fog)`);
  check(/piece % 2 && e !== 3 \? c2 : c1/.test(src) && src.includes("[-HW, 0], [HW, 0]"), "the road's floor keeps one color from piece to piece (with two it read as a glass wall across the road)");   // v1.68, seen red on the old line
  // the popups are solid for most of their second (two at once were both faded and hard to read), seen red on 1 - age
  check(view.popupAlpha(0) === 1 && view.popupAlpha(0.6) === 1 && view.popupAlpha(0.95) < 0.2 && view.popupAlpha(1) === 0 && src.includes("ctx.globalAlpha = popupAlpha(q.age)"), "a Toy popup stays solid until near its end, then fades");
  check(["toyBox(T)", "trainMeshes(T)", "this.mood(", "headlights()"].every(k => reset.includes(k)) && src.includes("placeTrain(this.train"), "the view's reset builds the toy box, the train, the night lights and the headlights, and draw moves the train");
}
// 6b. 🐖 v1.68 a word never lies over the name of a rare friend: past its end on the free side, or lower when there is no room ("BOING!" lay over "A FLYING PIG!")
{
  const { wordSpot } = await import("../src/toy/view.js"); let bad = 0, n = 0, low = 0;
  for (const [W, H] of [[740, 360], [1000, 448], [1280, 800], [1920, 1080]]) for (const word of ["BOING!", "BOOSTER!", "+15", "📦 MEGA JUMP!"]) for (const at of [0.2, 0.35, 0.5, 0.65, 0.8]) for (const dir of [1, -1]) for (const x of [0.4, 0.5, 0.6]) {
    const px = Math.min(H * 0.07, W * 0.06), name = { half: "A FLYING PIG!".length * px * 0.36 }, hw = word.length * H * 0.1 * 0.39; name.x = Math.max(name.half, Math.min(W - name.half, at * W));
    const s = wordSpot(name, 1, dir, x * W, hw, W, H); n++; low += s.low; if (!s.low && Math.abs(s.x - name.x) < name.half + hw) bad++; if (s.x - hw < -1 || s.x + hw > W + 1) bad++;
  }
  check(!bad && low > 0 && low < n && wordSpot(null, 0, 1, 300, 50, 740, 360).x === 300, `a word keeps off a friend's name (${n} spots, ${low} of them lower, ${bad} wrong)`);
}
// 7. 🎢 the Stunt Show (src/stunt.js and the stunt run in src/toy/race.js): points for loops, air time and whole flips
{
  const { CARS } = await import("../src/data.js");
  const { ToyRace, V0 } = await import("../src/toy/race.js");
  const { statsFor } = await import("../src/stats.js");
  const { STUNT, landing, stuntGoals, stuntMedal } = await import("../src/stunt.js");
  const tk = id => TRACKS.find(t => t.id === id);
  // the rules on their own
  const a = landing(0.2, 0), b = landing(1, 0), c = landing(1, 1), d = landing(1, 0.5), e = landing(1, 0.95), f = landing(1, 0.05), g = landing(1.6, 2);
  check(a.points === 0 && b.points === 100 && !b.wobble && b.flips === 0, `a hop scores nothing and a second in the air scores 100 (${a.points}, ${b.points})`);
  check(c.flips === 1 && c.points === 100 + STUNT.flip && !c.wobble && g.flips === 2 && g.points === 160 + 2 * STUNT.flip, `each whole flip adds its points (${c.points}, ${g.points})`);
  check(d.wobble && d.flips === 0 && d.points === 100, "landing halfway through a flip wobbles and scores no flip");
  // v1.75: a wobble loses every flip of its jump, and so does a flip still waiting at the landing (tapping all the time)
  const lost = landing(2, 3.5), more = landing(2, 3.01, 4), queue = landing(2, 2.95, 4), begun = landing(2, 0.05, 1), good = landing(2, 2.95, 3);
  check(lost.wobble && lost.points === 200 && more.wobble && more.flips === 0 && queue.wobble && queue.points === 200, `a wobble loses every flip of its jump (${lost.points}, ${more.points}, ${queue.points})`);
  check(!begun.wobble && good.flips === 3 && !good.wobble && good.points === 200 + 3 * STUNT.flip, "a first flip barely started does no harm, and three done flips all count");
  check(e.flips === 1 && !e.wobble && f.flips === 0 && !f.wobble, "a flip all but done counts, and one barely started does no harm");
  // the medal scores: measured for every Toy track (src/stunt-table.js), still what the stunt bot measures today, bronze
  // with no flip on either garage, silver past every run with no flip, gold within reach of a run that flips each jump
  const { stuntTable, medalsFrom } = await import("./stuntbot.mjs");
  for (const t of TRACKS.filter(t => t.world === "toy")) {
    const goals = stuntGoals(t.id);
    if (!goals) { check(false, `${t.id} has Stunt Show medal scores (run node scripts/probes/stunt-medals.mjs)`); continue; }
    const row = stuntTable(t), now = medalsFrom(row), pts = ks => ks.flatMap(k => row[k].map(r => r.points));
    check(now.join() === goals.join(), `${t.id}: the medal scores are what the stunt bot measures today (${goals.join("/")} vs ${now.join("/")}, run node scripts/probes/stunt-medals.mjs)`);
    const ride = pts(["early-ride", "full-ride"]), flip = pts(["early-flip", "full-flip"]);
    check(goals[0] < goals[1] && goals[1] < goals[2] && stuntMedal(goals, goals[0] - 1) === 0 && stuntMedal(goals, goals[0]) === 1 && stuntMedal(goals, goals[2]) === 3, `${t.id}: three medal scores, each harder (${goals.join(", ")})`);
    check(Math.min(...ride) >= goals[0] && Math.max(...ride) < goals[1] && Math.min(...flip) >= goals[2], `${t.id}: bronze with no flip, silver and gold need flips, gold for flips on each jump on both garages (rides ${Math.min(...ride)} to ${Math.max(...ride)}, flips from ${Math.min(...flip)})`);
  }
  // the run: alone, no Auto Steer, and the Turbo button in the air flips the car
  const NONE = { engine: 0, turbo: 0, tires: 0, magnet: 0 }, FULL = { engine: 20, turbo: 20, tires: 20, magnet: 0 };
  const stunt = (id, carId = "toyRacer", ups = FULL) => {
    const car = CARS.find(x => x.id === carId), r = new ToyRace(null, { sfx: n => r.sounds.push(n), engine() {}, onFinish: x => { r.done = x; } }); r.sounds = [];
    r.setup(tk(id), "race", car, statsFor(car, ups, {}), { diff: "normal", stunt: true, autoSteer: 100 }); r.state = "race"; r.count = 0;
    return r;
  };
  const put = (r, s, v) => { const p = r.player; p.dist = s; p.x = 0; p.speed = v; r.prevIdx = Math.floor(s / DS) % r.T.N; return p; };
  let r = stunt("toybox");
  check(r.stunt && r.rivals.length === 0 && r.autoLvl === 0, "a Stunt Show run is alone, with no Auto Steer");
  // a flip on the big jump, tapped as the car takes off
  const big = r.T.gaps.find(q => q.big); let p = put(r, big.s0 - 70, r.topSpeed()), tapped = false, before = 0;
  for (let k = 0; k < 900 && (p.fly || p.dist < big.s1 + 10); k++) {
    r.update(1 / 60);
    if (p.fly && !tapped) { before = r.nitro; tapped = r.useNitro(); for (let n = 0; n < 6; n++) r.useNitro(); }
  }
  check(tapped && r.nitro >= before && r.popups.some(q => q.text.includes("FLIP!")) && r.points >= STUNT.flip, `Turbo in the air flips the car, keeps the tank, and the flip scores (${r.points} points)`);
  // mashing in the air never queues more than the next flip
  r = stunt("toybox"); p = put(r, big.s0 - 70, r.topSpeed()); let most = 0;
  for (let k = 0; k < 900 && (p.fly || p.dist < big.s1 + 10); k++) { r.update(1 / 60); if (p.fly) { r.useNitro(); most = Math.max(most, p.flipTo - p.flipA); } }
  check(most <= 2, `mashing Turbo queues at most the next flip (${most.toFixed(2)} turns ahead)`);
  // a flip started just before landing wobbles: no flip points, speed lost
  r = stunt("toybox"); p = put(r, big.s0 - 70, r.topSpeed()); let late = false, sp = 0, sp0 = 0;
  for (let k = 0; k < 900 && (p.fly || p.dist < big.s1 + 10); k++) { const flying = p.fly, v0 = p.speed; r.update(1 / 60); if (flying && p.fly && p.vy < 0 && p.air < 3 && !late) { late = r.useNitro(); } if (flying && !p.fly) { sp = p.speed; sp0 = v0; } }
  check(late && r.popups.some(q => q.text === "WOBBLE!") && r.points % STUNT.flip !== 0 && sp < sp0 * 0.9, `a flip still turning at the landing wobbles (${r.points} points)`);
  // on the ground the button is Turbo, as in a race
  r = stunt("bedroom"); p = put(r, 5, r.topSpeed()); r.nitro = 1;
  check(r.useNitro() && r.nitroT > 0 && r.nitro === 0, "on the ground Turbo works as in a race");
  // loops score: driving the double loop is two circles
  r = stunt("double"); const L = r.T.loops; p = put(r, L[0].s0 - 4, r.topSpeed() * 1.3);
  for (let k = 0; k < 400 && p.dist < L[1].s1 + 4; k++) { r.update(1 / 60); p.speed = Math.max(p.speed, r.topSpeed() * 1.3); }
  check(r.points === 2 * STUNT.loop, `the double loop scores two loops (${r.points})`);
  // a jump still in the air at the finish line scores its air there (a fast car on Toy Box Jump finishes mid-leap)
  r = stunt("toybox"); p = put(r, r.finishDist - 0.5, r.topSpeed()); p.fly = true; p.air = 3; p.vy = 4; p.airT = 1; r.update(1 / 60);
  check(r.done && r.done.points === 100, `a jump still in the air at the finish scores its air (${r.done && r.done.points})`);
  r = stunt("double"); p = put(r, L[1].s1 + 4, r.topSpeed()); r.points = 2 * STUNT.loop;
  // the finish hands the points over, and a race never has any
  p = put(r, r.finishDist - 0.5, r.topSpeed()); r.update(1 / 60);
  check(r.done && r.done.points === r.points && r.hud().points === r.points && r.hud().stunt, "the finish and the HUD carry the points");
  const race = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {} }); race.setup(tk("bedroom"), "race", CARS[0], statsFor(CARS[0], NONE, {}), { diff: "normal" });
  check(!race.stunt && race.rivals.length > 0, "a normal race is not a Stunt Show");
  // v1.28 picture review: a coin count popup ("+15") read as stunt points beside the points counter, so a Stunt Show
  // has none (the coins still count, on the coin counter), and a race keeps them
  const coinPop = q => q.color === "#ffd400" && /^\+\d+$/.test(q.text);
  const grab = rr => { const c = rr.T.coins.find(q => !q.air && !q.loop); rr.coins = 4; const pp = put(rr, c.s - 2 * DS, 8); for (let k = 0; k < 30 && !c.taken; k++) { pp.x = c.x; rr.update(1 / 60); } return c.taken; };
  r = stunt("bedroom"); const took = grab(r);
  const race2 = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {} }); race2.setup(tk("bedroom"), "race", CARS[0], statsFor(CARS[0], NONE, {}), { diff: "normal" }); race2.state = "race"; race2.count = 0;
  const took2 = grab(race2);
  check(took && r.coins >= 5 && !r.popups.some(coinPop) && took2 && race2.popups.some(coinPop), `a Stunt Show shows no coin count popup, a race does (stunt ${r.popups.map(q => q.text)}, race ${race2.popups.map(q => q.text)})`);
}

// 8. 🎢 the Stunt Show on screen and in the save: the reward rule, the HUD, the flip drawn, and each part connected
{
  const fs2 = await import("node:fs");
  const { stuntReward } = await import("../src/rules.js");
  const { trialPay } = await import("../src/data.js");
  const { stuntGoals } = await import("../src/stunt.js");
  const t = TRACKS.find(x => x.id === "bedroom"), [b, sv, g] = stuntGoals(t.id), run = p => ({ points: p, coins: 10, time: 30, stats: { stunts: 2, turbos: 0, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 2 } });
  const S = { coins: 0, stunts: {}, stuntMedals: {}, stats: {}, school: { earned: 0, log: [], capT: 6, boosts: [] } };
  let r = stuntReward(S, t, run(b - 10));
  check(r.medal === 0 && r.pay === 0 && S.coins === 10 && S.stunts.bedroom === b - 10 && !S.stuntMedals.bedroom, "a run under bronze pays only its road coins and keeps the best points");
  r = stuntReward(S, t, run(sv));
  check(r.medal === 2 && r.pay === trialPay(t, 1) + trialPay(t, 2) && S.stuntMedals.bedroom === 2 && r.record, `bronze and silver at once pay both medals (${r.pay})`);
  const c0 = S.coins; r = stuntReward(S, t, run(sv + 5));
  check(r.pay === 0 && S.coins === c0 + 10 && r.record && S.stunts.bedroom === sv + 5, "a medal already won never pays twice");
  r = stuntReward(S, t, run(g)); const c1 = S.coins; r = stuntReward(S, t, run(b));
  check(S.stuntMedals.bedroom === 3 && S.stunts.bedroom === g && !r.record && r.medal === 1 && S.coins === c1 + 10, "a worse run keeps the best points and the gold");
  check(S.stats.loops === 10, `a stunt run's loops count, as in a race (${S.stats.loops})`);
  // the screen code is connected to the stunt run (a part that is never connected would sit quiet)
  const main = fs2.readFileSync(new URL("../src/main.js", import.meta.url), "utf8"), view = fs2.readFileSync(new URL("../src/toy/view.js", import.meta.url), "utf8");
  const html = fs2.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  check(html.includes('data-rtab="stunt"') && html.includes('id="stunt-list"') && main.includes('if (raceTab === "stunt") paintStunts();'), "the Stunts tab and its list are on the track screen");
  check(main.includes("boss, trial, stunt, ice, ghost:") && main.includes('const trial = run.kind === "trial", stunt = run.kind === "stunt",'), "a stunt run starts the Toy race in its Stunt Show mode");
  check(main.includes('if (run.kind === "stunt") { showStuntResult(r); return; }') && main.includes("stuntReward(S, t, r,"), "the finish of a stunt run goes to its own result card and reward");
  check(main.includes('if (h.stunt) { setText("h-pos", String(h.points));'), "the HUD shows the points in a stunt run");
  check(main.includes('if (stunt && !tipSeen("flip")) coach =') && main.includes('coach.stage === "fwait" && h.fly'), "the first stunt runs point a hand at 🚀 while the car flies");
  check(view.includes("pg.rotateX(-flip * Math.PI * 2)") && view.includes("const flip = (p.flipA || 0) % 1"), "the 3D view turns the car over while it flips");
  // the HUD's flight and flip count come from the race (the hand at 🚀 waits for both)
  const { CARS } = await import("../src/data.js"), { ToyRace } = await import("../src/toy/race.js"), { statsFor } = await import("../src/stats.js");
  const tr = new ToyRace(null, { sfx() {}, engine() {}, onFinish() {} }); tr.setup(TRACKS.find(x => x.id === "toybox"), "race", CARS[0], statsFor(CARS[0], { engine: 3, turbo: 3, tires: 3, magnet: 0 }, {}), { diff: "normal", stunt: true }); tr.state = "race"; tr.count = 0;
  const big = tr.T.gaps.find(q => q.big), pp = tr.player; pp.dist = big.s0 - 70; pp.x = 0; pp.speed = tr.topSpeed(); tr.prevIdx = Math.floor(pp.dist / DS) % tr.T.N;
  let flew = false; for (let k = 0; k < 900 && (pp.fly || pp.dist < big.s1 + 10); k++) { tr.update(1 / 60); if (tr.hud().fly) { if (!flew) tr.useNitro(); flew = true; } }   // one tap (v1.75: tapping all the time loses the flips)
  check(flew && tr.hud().flips >= 1 && !tr.hud().fly, `the HUD says when the car flies and counts landed flips (${tr.hud().flips})`);
}

console.log(fails ? `\n✖ ${fails} of ${checks} toy checks failed` : `All ${checks} toy checks passed`);
process.exit(fails ? 1 : 0);
