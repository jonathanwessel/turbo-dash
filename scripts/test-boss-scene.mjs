// 👑 Checks for the pictures on the Boss tab's cards (v1.72, src/boss-scene.js), part of npm test:
//   - every boss's card shows his face, his car and his own road's land, and the other two cards show the player's car
//   - the cars, the face, the sign's burst and the truck stand inside SAFE, the part no card shape cuts away
//   node scripts/test-boss-scene.mjs
globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 72; } };
const { SCENE, SAFE, drawBossScene } = await import("../src/boss-scene.js"), { BOSSES, CARS, RIVALS, TRACKS } = await import("../src/data.js"), { truckDef } = await import("../src/chase.js");
let bad = 0, n = 0; const check = (ok, msg) => { n++; if (!ok) { bad++; console.log("  ✖ " + msg); } };
/* a context that writes down its colors, the places cars are put (drawCar moves there first) and the emoji pictures */
function pen() {
  const log = { colors: [], moves: [], pics: [], nan: 0 };
  const ctx = new Proxy({ font: "10px x", canvas: { width: SCENE.w, height: SCENE.h } }, {
    get: (o, k) => k in o ? o[k] : (...a) => { if (a.some(v => typeof v === "number" && !Number.isFinite(v))) log.nan++; if (k === "translate") log.moves.push(a); if (k === "drawImage") log.pics.push(a.slice(1)); if (/^create/.test(k)) return { addColorStop: (_, c) => log.colors.push(c) }; if (k === "measureText") return { width: 5 }; },
    set: (o, k, v) => { o[k] = v; if (k === "fillStyle" && typeof v === "string") log.colors.push(v); return true; } });
  return { ctx, log };
}
const { w: W, h: H } = SCENE, inside = (x, w) => x - w / 2 >= W * SAFE.x && x + w / 2 <= W * (1 - SAFE.x), me = { ...CARS[0], body: "#123456" }, lands = new Map();
for (const b of BOSSES) {
  const { ctx, log } = pen(), at = []; drawBossScene(ctx, "boss", { track: TRACKS.find(t => t.id === b.track), icon: b.icon, boss: (c, x, y, w) => at.push([x, y, w]) });
  const face = log.pics.at(-1);
  check(!log.nan, b.id + " draws with a number that is none");
  check(at.length === 1 && inside(at[0][0], at[0][2]) && at[0][1] <= H * (1 - SAFE.y), b.id + "'s car is not whole in every card shape");
  check(face && face[2] > H * 0.35 && inside(face[0] + face[2] / 2, face[2]) && face[1] >= H * SAFE.y, b.id + "'s face is small, cut or missing: " + face);
  lands.set(b.id, log.colors.slice(0, 12).join());
}
check(new Set(lands.values()).size === BOSSES.length, "two bosses share one land");
for (const track of TRACKS) for (const kind of ["knock", "chase"]) {
  const { ctx, log } = pen(); drawBossScene(ctx, kind, { track, me, rivals: RIVALS, truck: truckDef() });
  check(!log.nan && log.colors.includes("#123456"), `${kind} on ${track.id}: the player's car is not in the picture`);
  check(log.colors.includes(kind === "knock" ? RIVALS[2].body : truckDef().body), `${kind} on ${track.id}: no ${kind === "knock" ? "last car" : "truck"}`);
  const cars = log.moves.slice(kind === "knock" ? -2 : -2); check(cars.every(([x, y]) => x > W * SAFE.x && x < W * (1 - SAFE.x) && y <= H * (1 - SAFE.y) + H * 0.03), `${kind} on ${track.id}: a car stands at the edge`);
}
if (bad) { console.log(`✖ ${bad} of ${n} boss scene checks failed`); process.exit(1); }
console.log(`All ${n} boss scene checks passed`);
