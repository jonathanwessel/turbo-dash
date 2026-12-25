// 🐾 Checks for the pet that rides along (v1.40, src/pet.js), part of npm test:
// 1. Buying and picking: the same price for every pet left, more for each next one, and only a pet you have rides.
// 2. It is only for fun: the same seeded race with and without a pet ends the same, step for step, in both engines.
// 3. When it cheers: in the air, for a moment after a pass, and at the finish; never on the start grid or for a rival
//    that passes the player. Every number it reads is on the replay's tape.
// 4. The drawing: the pet stays above the back panel (stickers, lights and plate) on every car, sitting and cheering.
import { readFileSync } from "node:fs";
globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 72; this.naturalHeight = 72; } };
const { PETS, PET_PRICES, petPrice, petsOpen, petHere, petList, adoptPet, ridePet, tickPet, startPet, petCheer, petHop, drawPet, petCarW, CHEER } = await import("../src/pet.js");
const { Race } = await import("../src/engine.js"), { ToyRace } = await import("../src/toy/race.js");
const { CARS, TRACKS, PACE, RANK_UNLOCKS } = await import("../src/data.js"), { statsFor } = await import("../src/stats.js");
const { drawCar, backPanel } = await import("../src/draw.js");
let fails = 0, checks = 0;
const check = (ok, msg) => { checks++; if (!ok) { fails++; console.log("  ✖ " + msg); } };

// 1. buying and picking
{
  const S = { rank: 1, pets: [], pet: "" };
  check(!petsOpen(S) && petsOpen({ ...S, rank: 2 }) && petsOpen({ ...S, pets: ["bunny"] }), "the Pets tab opens at the wrong time");
  check(PETS.length === 5 && PET_PRICES.length === PETS.length && PET_PRICES.every((p, i) => !i || p > PET_PRICES[i - 1]), "each next pet must cost more");
  S.rank = 19; const paid = []; for (const p of [PETS[2], PETS[0], PETS[1], PETS[4], PETS[3]]) { paid.push(petPrice(S)); check(adoptPet(S, p.id) && S.pet === p.id, `${p.id} does not ride once bought`); }
  check(paid.join() === PET_PRICES.join(), `the prices paid were ${paid}`);
  check(!adoptPet(S, "puppy") && !adoptPet(S, "dragon") && S.pets.length === 5, "a pet was bought twice, or one that does not exist");
  check(ridePet(S, "bunny") && S.pet === "bunny" && ridePet(S, "bunny") && S.pet === "", "a tap on the riding pet does not let it stay home");
  check(!ridePet({ pets: [], pet: "" }, "puppy"), "a pet the player does not have rides");
  // 🐼 v1.52 a pet with a rank of its own: not for sale before it, named by Racer Rank there, shown as the one to wait for from 5 ranks before, and a pet
  // the player has never leaves. A save already past its rank has it for sale at once
  const at = (rank, pets = []) => ({ rank, pets, pet: "" }), ids = S => petList(S).map(p => p.id).join();
  for (const p of PETS.filter(p => p.rank)) {
    check(!adoptPet(at(p.rank - 1), p.id) && adoptPet(at(p.rank), p.id) && adoptPet(at(50), p.id), `the ${p.name} is sold before Rank ${p.rank}, or not from it`);
    check(RANK_UNLOCKS[p.rank]?.icon === p.icon && RANK_UNLOCKS[p.rank].text.includes(p.name), `Racer Rank does not promise the ${p.name} at Rank ${p.rank}`);
    check(petHere(at(1, [p.id]), p), `a ${p.name} the player has is gone`);
  }
  check(ids(at(11)) === "puppy,kitten,bunny" && ids(at(12)) === "puppy,kitten,bunny,panda" && ids(at(17)) === "puppy,kitten,bunny,panda,chick" && ids(at(50)) === ids(at(19)), "the Garage shows the wrong pets at some rank");
}

// 2. and 3. whole races
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647, real = Math.random;
const ctx = new Proxy({}, { get: (_, k) => k === "measureText" ? () => ({ width: 6 }) : k.toString().includes("Gradient") ? () => ({ addColorStop() {} }) : () => {}, set: () => true });
function run(make, id, pet) {
  Math.random = seeded(99);
  const said = [], race = make({ sfx: n => { if (n.startsWith("pet-")) said.push(race.t); }, engine() {}, onFinish(r) { race.end = r; }, onPower() {} });
  const car = { ...CARS[race instanceof ToyRace ? CARS.findIndex(c => c.id === "toyRacer") : 1], pet };
  race.setup(TRACKS.find(t => t.id === id), "race", car, statsFor(car, { engine: 3, turbo: 2, tires: 2, magnet: 0 }, {}), { diff: "easy" });
  const log = [], out = { said, log, grid: 0, air: 0, passes: 0, missed: 0, lostCheer: 0, idle: 0, full: race instanceof ToyRace ? 1 : 200 };
  let last = null;
  for (let n = 0; n < 40000 && race.state !== "done"; n++) {
    const p = race.player; race.input.left = p.offset > 0.4; race.input.right = p.offset < -0.4; if (n % 300 === 0) race.useNitro();
    const was = race.cheerT; race.update(PACE / 60);
    log.push(p.dist, p.speed, ...race.rivals.map(c => c.dist));
    const place = 1 + race.rivals.filter(c => c.dist > p.dist).length, k = petCheer(race, out.full);
    if (race.state === "countdown") out.grid = Math.max(out.grid, k);
    if (race.state === "race") {
      if (p.air >= out.full) out.air = Math.max(out.air, 1 - k);
      if (last !== null && place < last) { out.passes++; if (k < 1) out.missed++; }
      if (last !== null && place > last && race.cheerT > was) out.lostCheer++;
      if (k === 0) out.idle++;
      last = place;
    }
  }
  out.end = race.end; out.done = petCheer(race, out.full); Math.random = real; return out;
}
const classic = h => new Race({ width: 640, height: 360, getContext: () => ctx }, h), toy = h => new ToyRace(null, h);
for (const [make, id, passes] of [[classic, "sunny", true], [classic, "crater", false], [toy, "bedroom", true]]) {
  const a = run(make, id, ""), b = run(make, id, "kitten");
  check(a.end && b.end && JSON.stringify(a.end) === JSON.stringify(b.end) && a.log.length === b.log.length && a.log.every((v, i) => v === b.log[i]), `${id}: a pet changes the race`);
  check((b.passes > 0 || !passes) && b.missed === 0, `${id}: the pet missed ${b.missed} of ${b.passes} passes`);
  check(b.grid === 0 && b.lostCheer === 0 && b.idle > 0, `${id}: the pet cheers on the grid (${b.grid}), when a rival passes (${b.lostCheer}) or all the time (${b.idle} quiet steps)`);
  check(b.air === 0 && b.done === 1, `${id}: no cheer in the air or at the finish`);
  check(a.said.length === 0 && (b.said.length > 0 || !passes) && b.said.every((t, i) => !i || t - b.said[i - 1] > CHEER.quiet), `${id}: its sounds came at ${b.said.map(t => t.toFixed(1))}`);
  console.log(`  ${id.padEnd(8)} ${b.passes} passes, ${b.said.length} sounds, the race the same with a pet`);
}
// what it reads is on the tape: the race and the player are proxies that write down each name read
{
  const names = new Set(), spy = (o, pre) => new Proxy(o, { get: (t, k) => { names.add(pre + String(k)); return t[k]; } });
  for (const state of ["race", "done"]) petCheer(spy({ state, cheerT: 1, player: spy({ air: 1 }, "player.") }, "race."), 200);
  const src = readFileSync(new URL("../src/replay.js", import.meta.url), "utf8"), tape = src.slice(src.indexOf("const FIELDS"), src.indexOf("const toNum")), [cl, ty] = [tape.slice(0, tape.indexOf("toy:")), tape.slice(tape.indexOf("toy:"))];
  for (const n of names) if (n !== "race.player") for (const [k, part] of [["classic", cl], ["toy", ty]]) check(part.includes(`["${n.split(".")[1]}",`), `the pet reads ${n}, which the ${k} tape does not keep`);
  check(names.size >= 4, "the pet's reads were not seen");
}

// 4. the drawing: every point the pet draws, through its own moves and turns
function points(draw) {
  let m = [1, 0, 0, 1, 0, 0]; const st = [], out = []; let on = false;
  const mul = (a, b, c, d, e, f) => { m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; };
  const pt = (x, y) => out.push([m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);
  const c = new Proxy({}, { set: () => true, get: (_, k) => ({ save: () => st.push(m), restore: () => { m = st.pop(); }, translate: (x, y) => mul(1, 0, 0, 1, x, y), scale: (x, y) => mul(x, 0, 0, y, 0, 0),
    moveTo: pt, lineTo: pt, quadraticCurveTo: (a, b, x, y) => pt(x, y), ellipse: (x, y, rx, ry, r) => { for (let i = 0; i < 16; i++) { const q = i / 8 * Math.PI, u = Math.cos(q) * rx, v = Math.sin(q) * ry; pt(x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r)); } } })[k] || (() => {}) });
  draw(c); void on; return out;
}
const { PET_H } = await import("../src/pet.js");
let worst = -Infinity, wide = 0, high = 0;
for (const { id } of PETS) for (const cheer of [0, 0.5, 1]) for (let t = 0; t < 7; t += 0.05) {
  const w = 200, P = points(c => drawPet(c, 0, 0, w * PET_H, id, { t, cheer }));
  worst = Math.max(worst, ...P.map(p => p[1] / w)); wide = Math.max(wide, ...P.map(p => Math.abs(p[0]) / w)); high = Math.max(high, ...P.map(p => -p[1] / w));
}
check(worst + 0.012 < 0.03, `a pet hangs ${(100 * worst).toFixed(1)}% of the car's width down over the back panel (stickers start at 9%)`);
check(wide < 0.27, `a pet reaches ${(100 * wide).toFixed(0)}% of the car's width to a side, over the car's lights and the road (27% at most)`);
check(high < PET_H * 1.32, `a cheering pet is ${(high / PET_H).toFixed(2)} of its height tall, more than the Garage leaves room for (1.32)`);
for (const car of CARS) { let n = 0, m = 0; const count = pet => { let k = 0; drawCar(new Proxy({}, { get: (_, key) => key === "ellipse" ? () => { k++; } : key.toString().includes("Gradient") ? () => ({ addColorStop() {} }) : () => {}, set: () => true }), 0, 0, 120, { ...car, pet }, {}); return k; }; n = count(""); m = count("puppy"); check(m > n + 8, `${car.name} drives without its pet`); check(backPanel(120, car).top < 0, "no back panel"); }
check(petHop(1, 0) === 0, "a sitting pet hops"); { const r = { player: { def: {} }, t: 0 }; startPet(r); tickPet(r, 1); check(r.cheerT === 0 && r.petPlace === null, "a race with no pet keeps pet numbers"); }
// 5. v1.42: a pet's sticker is the drawing, not another animal's picture
const { svgOf, fileOf } = await import("./pet-pics.mjs");
for (const p of PETS) check(readFileSync(fileOf(p), "utf8").replace(/\r\n/g, "\n") === svgOf(p), `the ${p.id}'s picture is not its drawing (node scripts/pet-pics.mjs)`);
// 6. v1.42: a car with a pet stands smaller when a cheering pet would leave the picture, and only then
for (const [W, H] of [[420, 250], [640, 380]]) for (const type of ["racer", "monster", "rover"]) {
  const w = petCarW({ type }, W, H, "bunny"); check(w <= petCarW({ type }, W, H, "") && w * ((type === "racer" ? 0.4 : 0.61) + PET_H * 1.32) <= H * 0.85, `a ${type} with a pet is ${Math.round(w)} wide in a ${W}x${H} picture`);
}

console.log(fails ? `\n✖ ${fails} of ${checks} pet checks failed` : `All ${checks} pet checks passed (a cheering pet is ${(high / PET_H).toFixed(2)} tall, ${(100 * wide).toFixed(0)}% of the car to a side)`);
process.exit(fails ? 1 : 0);
