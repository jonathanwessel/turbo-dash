// 📷 Photo mode's rules (src/photo.js) and the two cameras that follow a shot. In `npm test`.
//   node scripts/test-photo.mjs
import { newShot, dragShot, zoomShot, cam2d, carSpot2d, cam3d, photoName, BACK0, BACK1, LOW, R0, R1, EL0 } from "../src/photo.js";

let failed = 0, n = 0;
const check = (name, ok, msg = "") => { n++; if (!ok) { failed++; console.log(`  ✖ ${name}${msg ? ": " + msg : ""}`); } };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

// 1. the first shot of each kind is the race camera
{
  const s = newShot("2d"), c = cam2d(s, 16 / 9);
  check("2D: the first shot is the race camera", c.side === 0 && c.height === 1 && c.back === 1, JSON.stringify(c));
  const sp = carSpot2d(c, 1280, 800);
  check("2D: the first shot draws the car where the race does", near(sp.k, 1, 1e-12) && near(sp.x, 640, 1e-9) && near(sp.y, 800, 1e-9), JSON.stringify(sp));
  const t = cam3d(newShot("3d"));
  check("3D: the first shot sits where the chase camera rides (7 back, 3 up)", near(t.back, 7, 1e-9) && near(t.up, 3, 1e-9) && near(t.side, 0, 1e-9), JSON.stringify(t));
}

// 2. every shot a finger can make stays inside its limits
{
  const moves = [];
  for (let i = 0; i < 400; i++) { const a = Math.sin(i * 12.9898) * 43758.5453; moves.push([(a - Math.floor(a)) * 4 - 2, (Math.cos(i * 7.1) * 1.7), 0.3 + ((i * 37) % 23) / 6]); }
  for (const kind of ["2d", "3d"]) {
    let s = newShot(kind), bad = 0, worst = "";
    for (const [dx, dy, k] of moves) {
      s = dragShot(s, dx, dy); s = zoomShot(s, k);
      const ok = s.up >= 0 && s.up <= 1 && s.far >= 0 && s.far <= 1 && (kind === "3d" ? s.turn >= -0.5 && s.turn < 0.5 : s.turn >= -1 && s.turn <= 1);
      if (!ok) { bad++; worst = JSON.stringify(s); }
      if (kind === "3d") {
        const c = cam3d(s), r = Math.hypot(c.back, c.up, c.side);
        if (!(r >= R0 - 1e-9 && r <= R1 + 1e-9)) { bad++; worst = "distance " + r; }
        if (!(c.up >= R0 * Math.sin(EL0) - 1e-9)) { bad++; worst = "under the track " + c.up; }
      } else {
        for (const [W, H] of [[740, 360], [360, 740], [1280, 800]]) {
          const c = cam2d(s, W / H), sp = carSpot2d(c, W, H);
          if (!(sp.x >= W * 0.2 - 1e-6 && sp.x <= W * 0.8 + 1e-6)) { bad++; worst = `car at x ${sp.x.toFixed(0)} of ${W}`; }
          if (!(sp.y >= H / 2 + (H / 2) * LOW - 1e-6 && sp.y <= H + 1e-6)) { bad++; worst = `car at y ${sp.y.toFixed(0)} of ${H}`; }
          if (!(c.back >= BACK0 - 1e-9 && c.back <= BACK1 + 1e-9)) { bad++; worst = "back " + c.back; }
        }
      }
    }
    check(`${kind}: 400 drags and pinches stay inside the limits`, bad === 0, worst);
  }
}

// 3. on the classic road the car follows the finger, and a pinch grows it by the pinch
{
  const W = 1280, H = 800, s0 = { kind: "2d", turn: 0, up: 0.5, far: 0.5 };
  const at = s => carSpot2d(cam2d(s, W / H), W, H);
  const a = at(s0), b = at(dragShot(s0, 0.1, 0)), c = at(dragShot(s0, 0, 0.05));
  check("2D: a drag right by a tenth of the screen moves the car right by as much", near(b.x - a.x, 0.1 * W, 1e-6), (b.x - a.x).toFixed(2));
  check("2D: a drag down moves the car down by as much", near(c.y - a.y, 0.05 * H, 1e-6), (c.y - a.y).toFixed(2));
  const z = at(zoomShot(s0, 1.5));
  check("2D: fingers spread 1.5 times grow the car 1.5 times", near(z.k / a.k, 1.5, 1e-9), (z.k / a.k).toFixed(4));
  const back = zoomShot(zoomShot(s0, 1.3), 1 / 1.3);
  check("2D: a pinch out and back in leaves the shot as it was", near(back.far, s0.far, 1e-12));
  check("2D: the car slides at most to 30% of the screen's width from its middle", near(at({ ...s0, turn: 1 }).x, W * 0.8, 1e-6) && near(at({ ...s0, turn: -1 }).x, W * 0.2, 1e-6));
  check("2D: a far shot draws the car smaller", at({ ...s0, far: 1 }).k < at({ ...s0, far: 0 }).k && near(at({ ...s0, far: 1 }).k, 1 / BACK1, 1e-9));
}

// 4. in 3D the camera goes round the car: beside it at a quarter turn, in front at a half, and back again
{
  const s = { kind: "3d", turn: 0, up: 0.2, far: 0.4 }, r = cam3d(s);
  const q = cam3d({ ...s, turn: 0.25 }), h = cam3d({ ...s, turn: -0.5 });
  check("3D: a quarter turn puts the camera beside the car", near(q.back, 0, 1e-9) && near(q.side, r.back, 1e-9), JSON.stringify(q));
  check("3D: half a turn puts it in front, as far away", near(h.back, -r.back, 1e-9) && near(h.up, r.up, 1e-9));
  let t = s; for (let i = 0; i < 4; i++) t = dragShot(t, 0.5, 0);
  check("3D: four drags of half the screen go all the way round", near(t.turn, s.turn, 1e-9), String(t.turn));
  const a = dragShot(s, 0, 0.3);
  check("3D: a drag down lifts the camera", cam3d(a).up > r.up);
  const z = zoomShot(s, 2);
  check("3D: fingers spread twice as far bring the camera twice as close", near(Math.hypot(...Object.values(cam3d(s))) / Math.hypot(...Object.values(cam3d(z))), 2, 1e-9));
}

// 5. the 3D view's photo camera stands on the shot and looks at the car, in any of the car's directions (a loop too)
{
  const noop = () => {}, ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : /Gradient$/.test(k) ? () => ({ addColorStop: noop }) : k === "measureText" ? () => ({ width: 10 }) : noop, set: (o, k, v) => { o[k] = v; return true; } });
  globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, addEventListener: noop }) };
  const THREE = await import("three"), { photoCamera, PHOTO_AIM } = await import("../src/toy/view.js");
  const cam = new THREE.PerspectiveCamera(62, 16 / 9, 0.3, 2000), pos = new THREE.Vector3(10, 4, -30);
  let bad = 0, worst = "";
  for (const [fw, up] of [[[0, 0, -1], [0, 1, 0]], [[1, 0, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, 0, 1], [0, -1, 0]]]) {   // flat, a turn, up a loop's side, upside down
    const f = new THREE.Vector3(...fw), u = new THREE.Vector3(...up), fr = { fw: f, up: u, rt: new THREE.Vector3().crossVectors(f, u).normalize() };
    for (const s of [newShot("3d"), { kind: "3d", turn: 0.3, up: 0.7, far: 0.1 }, { kind: "3d", turn: -0.45, up: 0, far: 1 }]) {
      photoCamera(cam, pos, fr, s); cam.updateMatrixWorld();
      const c = cam3d(s), off = cam.position.clone().sub(pos);
      const want = Math.hypot(c.back, c.up, c.side), above = off.dot(u), ahead = off.dot(f), right = off.dot(fr.rt);
      const aim = pos.clone().addScaledVector(u, PHOTO_AIM).sub(cam.position).normalize(), dir = cam.getWorldDirection(new THREE.Vector3());
      if (!near(off.length(), want, 1e-6) || !near(above, c.up, 1e-6) || !near(ahead, -c.back, 1e-6) || !near(right, c.side, 1e-6)) { bad++; worst = `camera at ${off.toArray().map(v => v.toFixed(2))} for ${JSON.stringify(c)}`; }
      if (dir.dot(aim) < 0.9999) { bad++; worst = "the camera does not look at the car"; }
      if (above <= 0) { bad++; worst = "the camera is under the track"; }
    }
  }
  check("3D: the photo camera stands on the shot in the car's own directions and looks at the car", bad === 0, worst);
}

// 6. the classic road draws the car on the road under a moved camera. Measured from the drawing itself: the player's
//    wheels get a paint no other car has, and where those rims are painted is compared with the road the engine
//    projected at the car's place (its middle, its height and its width), against the same in the race picture.
{
  globalThis.Image ??= class { constructor() { this.complete = true; this.naturalWidth = 72; this.naturalHeight = 72; } };
  const { Race, SEG } = await import("../src/engine.js"), { CARS, TRACKS, PACE } = await import("../src/data.js"), { statsFor } = await import("../src/stats.js");
  const W = 1280, H = 800, RIM = "#0a0b0c", calls = [], rim = [];
  let m = [1, 0, 0, 1, 0, 0]; const st = [];
  const mul = (a, b, c, d, e, f) => { m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; };
  const tf = { save() { st.push(m); }, restore() { m = st.pop() || m; }, translate(x, y) { mul(1, 0, 0, 1, x, y); }, scale(x, y) { mul(x, 0, 0, y, 0, 0); }, rotate(a) { const c = Math.cos(a), s = Math.sin(a); mul(c, s, -s, c, 0, 0); }, transform(...a) { mul(...a); }, setTransform(...a) { m = a; } };
  const pts = { moveTo: a => [a], lineTo: a => [a], arcTo: a => [a, a.slice(2)], quadraticCurveTo: a => [a, a.slice(2)], rect: a => [a, [a[0] + a[2], a[1] + a[3]]], roundRect: a => [a, [a[0] + a[2], a[1] + a[3]]], fillRect: a => [a, [a[0] + a[2], a[1] + a[3]]] };
  const props = { font: "10px sans-serif" };
  const ctx = new Proxy({}, { get: (_, k) => k in props ? props[k] : /Gradient$/.test(k) ? () => ({ addColorStop() {} }) : k === "measureText" ? () => ({ width: 5 }) : (...a) => {
      calls.push([k, m.map(v => +v.toFixed(6)).join(), a.map(v => typeof v === "number" ? +v.toFixed(6) : typeof v).join()]);
      if (props.fillStyle === RIM && pts[k]) for (const [x, y] of pts[k](a)) rim.push([m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);
      tf[k]?.(...a); },
    set: (_, k, v) => { props[k] = v; calls.push(["=" + String(k), String(v)]); return true; } });
  const r = new Race({ width: W, height: H, getContext: () => null }, { sfx() {}, engine() {}, onFinish() {} }); r.ctx = ctx;
  const car = { ...CARS[0], rims: RIM }; r.setup(TRACKS.find(t => t.id === "sunny"), "race", car, statsFor(CARS[0], { engine: 0, turbo: 0, tires: 0, magnet: 0 }, {}), { diff: "normal" });
  for (let i = 0; i < 200; i++) r.update(PACE / 60);
  const segs = r.T.segs, N = segs.length, flat = k => segs[(k + N) % N].curve === 0 && segs[(k + N) % N].p1.world.y === segs[(k + N) % N].p2.world.y && segs[(k + N) % N].p1.world.y === segs[k0y].p1.world.y;
  let k0y = 0; const k0 = segs.findIndex((s, k) => k > 40 && (k0y = k, [...Array(31).keys()].every(j => flat(k - 24 + j))));
  check("6: the test finds a straight flat stretch on Sunny Hills", k0 > 0);
  r.player.dist = (k0 + 2) * SEG + SEG * 0.3 - r.startZ; r.player.offset = 0.3; r.camOff = 0.1; r.player.air = 0; r.shake = 0; r.steerVis = 0;
  for (const c of r.rivals) c.dist = r.player.dist + 40 * SEG;   // the rivals far ahead, out of the way
  const pin = () => { let x = 7; Math.random = () => ((x = (x * 16807) % 2147483647) / 2147483647); };   // the same picture twice is the same calls
  const draw = shot => { pin(); calls.length = 0; rim.length = 0; m = [1, 0, 0, 1, 0, 0]; r.photo(shot); r.render(); return calls.slice(); };
  // where the car is drawn, measured against the road at its place: the rims' middle and bottom and their width, in
  // the road's half-widths there (the road's own projection, lerped to the car's spot on its piece)
  const ps = r.segAt(r.player.dist), pct = ((r.startZ + r.player.dist) % SEG) / SEG, lerp = (a, b) => a + (b - a) * pct;
  const measure = () => {
    const xs = rim.map(p => p[0]), ys = rim.map(p => p[1]), w = lerp(ps.p1.screen.w, ps.p2.screen.w);
    const roadX = lerp(ps.p1.screen.x, ps.p2.screen.x) + w * r.player.offset, roadY = lerp(ps.p1.screen.y, ps.p2.screen.y);
    return { n: rim.length, x: ((Math.min(...xs) + Math.max(...xs)) / 2 - roadX) / w, y: (roadY - Math.max(...ys)) / w, wide: (Math.max(...xs) - Math.min(...xs)) / w, px: w };
  };
  const race = draw(null), inRace = measure(), same = draw(newShot("2d"));
  check("6: the first 2D shot draws the very same picture as the race camera", race.length > 100 && race.join("|") === same.join("|"), `${race.length} calls against ${same.length}`);
  check("6: the race picture's rims are found", inRace.n >= 8 && inRace.wide > 0.2, JSON.stringify(inRace));
  let worst = 0, said = "";
  for (const s of [{ turn: 0, up: 0.5, far: 0.5 }, { turn: 0.8, up: 1, far: 0.9 }, { turn: -0.6, up: 0.1, far: 0.05 }, { turn: 0.3, up: 0.3, far: 1 }]) {
    draw({ kind: "2d", ...s }); const at = measure();
    // in road half-widths at the car: the same middle, height and width as the race picture, within 0.6% of the road's
    // half-width there (the road's corners are rounded to whole pixels, so the race picture itself is 0.3% off)
    const off = Math.max(Math.abs(at.x - inRace.x), Math.abs(at.y - inRace.y), Math.abs(at.wide - inRace.wide));
    if (!(at.n === inRace.n) || off > worst || !(off >= 0)) { worst = at.n === inRace.n ? off : Infinity; said = `${JSON.stringify(s)}: ${JSON.stringify(at)} against the race's ${JSON.stringify(inRace)}`; }
  }
  check("6: a moved 2D camera draws the car on the road where the car is, as big as the road there (within 0.6%)", worst <= 0.006, `${(worst * 100).toFixed(2)}%: ${said}`);
  draw({ kind: "2d", turn: 0.5, up: 0.4, far: 0.6 });
  check("6: photo(null) puts the race camera back", draw(null).join("|") === race.join("|"));
  // 8. the rival of the week's target badge (its red rings) is in the race picture and never in a photo
  const near = r.rivals[0], moved = { kind: "2d", turn: 0.2, up: 0.6, far: 0.4 };
  near.dist = r.player.dist + 6 * SEG; near.offset = 0; near.mood = null;
  const reds = cs => cs.filter(c => c[0] === "=fillStyle" && c[1] === "#e8262b").length;
  near.week = false; const raceOff = reds(draw(null)), photoOff = reds(draw(moved));
  near.week = true; const raceOn = reds(draw(null)), photoOn = reds(draw(moved));
  near.week = false; draw(null);
  check("8: the target badge is drawn in the race and not in a photo", raceOn > raceOff && photoOn === photoOff, `race ${raceOff}->${raceOn}, photo ${photoOff}->${photoOn}`);
}

// 9. a car between the 3D photo camera and the player is in the way; one beside the player, behind the camera or off
//    to the side is not
{
  const { inTheWay, IN_WAY_R, IN_WAY_GAP, IN_WAY_NEAR } = await import("../src/photo.js");
  const cam = { x: 0, y: 2, z: 0 }, aim = { x: 0, y: 0.8, z: -10 }, on = k => ({ x: 0, y: 2 + (0.8 - 2) * k, z: -10 * k });
  check("9: a car on the line half way is in the way", inTheWay(cam, aim, on(0.5)));
  check("9: a car just off the line is in the way, one past its reach is not", inTheWay(cam, aim, { ...on(0.75), x: IN_WAY_R * 0.9 }) && !inTheWay(cam, aim, { ...on(0.75), x: IN_WAY_R * 1.1 }));
  check("9: a car right beside the player is not", !inTheWay(cam, aim, on(1 - (IN_WAY_GAP * 0.5) / Math.hypot(1.2, 10))));
  check("9: a car behind the camera or past the player is not", !inTheWay(cam, aim, on(-0.2)) && !inTheWay(cam, aim, on(1.3)));
  const side = (k, x) => ({ ...on(k), x });   // off to the side of the line, k of the way to the player
  check("9: a car off the line close to the camera is in the way, one as far off the line farther on is not", inTheWay(cam, aim, side(0.15, 3.2)) && !inTheWay(cam, aim, side(0.7, 3.2)));
}

{
  const { offPicture } = await import("../src/photo.js");
  check("9: a middle past the picture's bottom or side is off the picture, one inside is not", offPicture({ x: 0, y: -1.3 }) && offPicture({ x: 1.1, y: 0 }) && !offPicture({ x: 0.9, y: -0.9 }));
}

// 10. 📸 v1.37 the photo album (src/album.js): the last 12 pictures, newest first, a broken entry skipped, kept under
//     its own key and never in the save, and a full device drops the oldest pictures first
{
  const { ALBUM_KEY, ALBUM_MAX, readAlbum, addPhoto, albumSize, loadAlbum, storeAlbum, okPhoto } = await import("../src/album.js");
  const pic = (t, w = 640, h = 360) => ({ t, src: "data:image/jpeg;base64," + "QUJD".repeat(30 + (t % 7)), w, h });
  let list = [];
  for (let t = 1; t <= 13; t++) list = addPhoto(list, pic(t * 1000));
  check("10: 13 pictures keep the newest 12", list.length === ALBUM_MAX && ALBUM_MAX === 12, String(list.length));
  check("10: newest first, the oldest fell off", list[0].t === 13000 && list[11].t === 2000 && list.every((p, i) => !i || list[i - 1].t > p.t), list.map(p => p.t / 1000).join(","));
  const late = addPhoto(list, pic(500));   // v1.76 a clock moved back: the new picture still goes on the wall, first, and it is that picture
  check("10: a picture taken with the clock set back is on the wall", late.length === 12 && late[0].src === pic(500).src && late[1].t === 13000 && readAlbum(JSON.stringify(late))[0].src === pic(500).src);
  const broken = [pic(9000), { t: "x", src: "data:image/jpeg;base64,QUJD" }, null, 7, { t: 8000, src: "javascript:alert(1)", w: 9, h: 9 }, { t: 7000, src: pic(1).src }, pic(6000, 0, 10), pic(5000)];
  const read = readAlbum(JSON.stringify(broken));
  check("10: broken entries are skipped (no size, not a picture, not a number)", read.length === 2 && read[0].t === 9000 && read[1].t === 5000, JSON.stringify(read.map(p => p.t)));
  check("10: something that is not a list reads as an empty album", readAlbum("{}").length === 0 && readAlbum("not json").length === 0 && readAlbum(null).length === 0);
  check("10: a picture's src must be a whole data: picture", !okPhoto({ ...pic(1), src: pic(1).src + "<" }) && !okPhoto({ ...pic(1), src: "data:text/html;base64,QUJD".padEnd(100, "Q") }));
  const sz = albumSize(2560, 1440), tall = albumSize(720, 1480), small = albumSize(300, 200);
  check("10: the small copy keeps the shape, its longest side 640", sz.w === 640 && sz.h === 360 && tall.h === 640 && tall.w === 311 && small.w === 300 && small.h === 200, JSON.stringify([sz, tall, small]));
  // a store like localStorage that holds at most `room` characters in all, with a save already in it
  const store = room => { const m = new Map([["turbodash.save", "S".repeat(1000)]]), used = () => [...m.values()].reduce((a, v) => a + v.length, 0);
    return { m, getItem: k => m.has(k) ? m.get(k) : null, removeItem: k => m.delete(k), setItem(k, v) { const was = m.get(k); m.set(k, String(v)); if (used() > room) { was === undefined ? m.delete(k) : m.set(k, was); throw new Error("QuotaExceededError"); } } }; };
  const big = store(1e7), kept = storeAlbum(big, list);
  check("10: the album is kept under turbodash.photos and read back the same", ALBUM_KEY === "turbodash.photos" && kept === 12 && JSON.stringify(loadAlbum(big)) === JSON.stringify(list));
  check("10: the album never writes the save", big.m.get("turbodash.save") === "S".repeat(1000) && [...big.m.keys()].every(k => k.startsWith("turbodash.")));
  const one = JSON.stringify(list.slice(0, 1)).length, tight = store(1000 + JSON.stringify(list.slice(0, 5)).length + 5), k5 = storeAlbum(tight, list);
  check("10: a full device keeps the newest pictures that fit and drops the oldest", k5 === 5 && loadAlbum(tight)[0].t === 13000 && loadAlbum(tight).length === 5 && tight.m.get("turbodash.save").length === 1000, String(k5));
  const none = store(1000 + one - 10), k0 = storeAlbum(none, list);
  check("10: when not even one fits, nothing is kept and the save is untouched", k0 === 0 && loadAlbum(none).length === 0 && none.m.get("turbodash.save").length === 1000, String(k0));
  check("10: a store that throws reads as an empty album", loadAlbum({ getItem() { throw new Error("blocked"); } }).length === 0);
}

// 7. a picture's file name says the game and the time
check("7: the file name", photoName(new Date(2026, 11, 3, 9, 5, 7)) === "turbo-dash-2026-12-03-090507.png", photoName(new Date(2026, 11, 3, 9, 5, 7)));

console.log(failed ? `✖ photo: ${failed} of ${n} checks failed` : `✔ photo: ${n} checks`);
process.exit(failed ? 1 : 0);
