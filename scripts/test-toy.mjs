// 🧸 Toy Track World geometry checks (part of npm test), v1.11:
// 1. no part of any toy track dips through the playroom floor (banked corners used to, on 7 to 25% of a track)
// 2. the start line lies on the road surface across its whole width, banked or not
// 3. the start arch stands on the road's two edges with level tops, and its banner spans the poles
//   node scripts/test-toy.mjs
import { TRACKS } from "../src/data.js";
import { buildToyTrack, toyPoint, startArch, startLine, HW, DS, FLOOR_GAP } from "../src/toy/track.js";
import fs from "node:fs";

let fails = 0, checks = 0;
const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
for (const t of TRACKS.filter(t => t.world === "toy")) {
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
  check(tk("bedtime").night === true && TRACKS.filter(t => t.night).length === 1, "Bedtime Dash is the one night track");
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
  // reset() really adds them (a quiet "if" must not hide a part that was never connected)
  const src = fs.readFileSync(new URL("../src/toy/view.js", import.meta.url), "utf8"), reset = src.slice(src.indexOf("  reset(race) {"), src.indexOf("  /* 💤 the room's lights"));
  // 💤 v1.27: the night is dark where the player looks. The room reflection lights the floor more than the lamps do (at
  // 0.35 the night floor looked like day in the picture review), so at night it stays low, the floor and rug are tinted
  // dark, and the stars on the walls ignore the fog (fogged, they went gray). Seen red at 0.35.
  const envNight = +((src.match(/environmentIntensity = night \? ([\d.]+)/) || [])[1]);
  check(envNight > 0 && envNight <= 0.12 && src.includes("std(dusk, { map: floorTex") && src.includes("std(dusk, { map: canvasTex") && src.includes("map: nightPaper(), fog: false"), `the night room is dark (room reflection ${envNight}, floor and rug tinted, stars glow through the fog)`);
  // the popups are solid for most of their second (two at once were both faded and hard to read), seen red on 1 - age
  check(view.popupAlpha(0) === 1 && view.popupAlpha(0.6) === 1 && view.popupAlpha(0.95) < 0.2 && view.popupAlpha(1) === 0 && src.includes("ctx.globalAlpha = popupAlpha(q.age)"), "a Toy popup stays solid until near its end, then fades");
  check(["toyBox(T)", "trainMeshes(T)", "this.mood(", "headlights()"].every(k => reset.includes(k)) && src.includes("placeTrain(this.train"), "the view's reset builds the toy box, the train, the night lights and the headlights, and draw moves the train");
}

console.log(fails ? `\n✖ ${fails} of ${checks} toy checks failed` : `All ${checks} toy checks passed`);
process.exit(fails ? 1 : 0);
