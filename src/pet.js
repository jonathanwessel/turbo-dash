// 🐾 A pet that rides along (v1.40). The player picks a puppy, a kitten or a bunny in the Garage. It sits on the ledge
// under the car's rear window, facing the player, and cheers in the air, when the car passes a rival and at the finish.
// It is only for fun: it never changes speed, places or prizes (scripts/test-pet.mjs).
// Pure rules and one drawing: both race engines, the Garage and the 3D view use these. What the pet does in a race comes
// only from numbers the replay's tape keeps (src/replay.js), so a replay shows it cheering at the same moments.

/* icon: its sticker in the book (v1.42), fur: the coat, pale: the tummy and muzzle, dark: the ears' inside or patches.
   arm and feet: only where they are not the coat's and the tummy's color */
export const PETS = [
  { id: "puppy", name: "Puppy", icon: "🐶", fur: "#c98744", pale: "#fff0d8", dark: "#7a4620" },
  { id: "kitten", name: "Kitten", icon: "🐱", fur: "#ff9d3c", pale: "#fff3e0", dark: "#d86a10" },
  { id: "bunny", name: "Bunny", icon: "🐰", fur: "#eceaf4", pale: "#ffffff", dark: "#ff9dbb" },
  // 🐼 🐥 v1.52: two that come with a Racer Rank (`rank`), in the last short waits before the Moon (Ranks 17 to 20)
  { id: "panda", name: "Panda", icon: "🐼", fur: "#ffffff", pale: "#ffffff", dark: "#2b2b36", arm: "#2b2b36", feet: "#2b2b36", rank: 17 },
  { id: "chick", name: "Chick", icon: "🐥", fur: "#ffd92e", pale: "#fff3a8", dark: "#ff8a1f", feet: "#ff8a1f", rank: 19 },
];
export const petOf = id => PETS.find(p => p.id === id) || null;

/* Every pet costs the same, so the first pick is a real choice, and each next one costs more.
   Measured in the career (seeds 1 to 4): day 1, days 26 to 41 and days 61 to 63, in the long stretch between Big Bruno
   and the Moon when nothing else opens, and no car comes later than in a career with no pets. */
export const PET_PRICES = [1000, 25000, 55000, 60000, 65000];
export const petPrice = S => PET_PRICES[Math.min(PET_PRICES.length - 1, (S.pets || []).length)];
/* has this pet come yet? One with a rank of its own waits for it, one the player has stays */
export const petHere = (S, p) => !p.rank || S.rank >= p.rank || (S.pets || []).includes(p.id);
/* the pets the Garage shows: those that have come, and the next one to wait for once it is PET_SOON ranks away */
export const PET_SOON = 5;
export const petList = S => { const wait = PETS.filter(p => !petHere(S, p)).sort((a, b) => a.rank - b.rank)[0]; return PETS.filter(p => petHere(S, p) || (p === wait && S.rank >= p.rank - PET_SOON)); };
export const PET_RANK = 2;   // the Garage's Pets tab comes with this rank
export const petsOpen = S => S.rank >= PET_RANK || (S.pets || []).length > 0;

/* Keep a bought pet: it rides at once. The price is paid by the caller (petPrice, before this). */
export function adoptPet(S, id) {
  if (!petOf(id) || S.pets.includes(id) || !petHere(S, petOf(id))) return false;
  S.pets.push(id); S.pet = id; return true;
}
/* a tap on a pet the player has: it rides, or, when it is riding, it stays home */
export function ridePet(S, id) { if (!S.pets.includes(id)) return false; S.pet = S.pet === id ? "" : id; return true; }

/* ---------- in a race ---------- */
export const CHEER = { pass: 1.3, quiet: 3 };   // race seconds a pet cheers after a pass, and between two of its sounds

/* a new race: both engines call this in setup */
export function startPet(race) { race.cheerT = 0; race.petPlace = null; race.petSaid = -1e9; }
/* the end of a step: did the car pass a rival? Reads the race and writes only the pet's own numbers. */
export function tickPet(race, dt) {
  const p = race.player;
  if (!p.def.pet) return;
  race.cheerT = Math.max(0, race.cheerT - dt);
  if (race.state !== "race") return;
  let place = 1; for (const c of race.rivals) if (c.dist > p.dist) place++;
  if (race.petPlace !== null && place < race.petPlace) {
    race.cheerT = CHEER.pass;
    if (race.t - race.petSaid > CHEER.quiet) { race.petSaid = race.t; race.hooks.sfx("pet-" + p.def.pet); }
  }
  race.petPlace = place;
}
/* how much the pet cheers now, 0 (sitting) to 1. air: how high the car is in the engine's own units, full: how high
   counts as a jump there */
export function petCheer(race, full) {
  if (race.state === "done") return 1;
  if (race.state !== "race") return 0;
  return Math.max(Math.min(1, Math.max(0, race.player.air) / full), Math.min(1, race.cheerT / 0.25));
}

/* ---------- drawing ---------- */
const INK = "#10142a";
/* how high a cheering pet hops (share of its height) and how its paws wave at time t */
export const petHop = (t, cheer) => Math.abs(Math.sin(t * 9)) * 0.14 * cheer;
export const petWave = (t, cheer) => Math.sin(t * 18) * 0.25 * cheer;
const blinks = t => (t % 3.1) < 0.13;

/* one pet, sitting and facing the player. (x, yb) is the middle of where it sits, h its height without a hop. */
export function drawPet(ctx, x, yb, h, id, { t = 0, cheer = 0 } = {}) {
  const P = petOf(id); if (!P || h < 8) return;
  const k = h / 100, up = cheer > 0.4;
  ctx.save();
  ctx.translate(x, yb - petHop(t, cheer) * h); ctx.scale(k, k);
  ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = INK;
  const lw = Math.max(4, 1.3 / k); ctx.lineWidth = lw;
  const oval = (cx, cy, rx, ry, fill, rot = 0, edge = true) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); if (edge) ctx.stroke(); ctx.fill(); };
  const limb = (x0, y0, x1, y1) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.strokeStyle = INK; ctx.lineWidth = 14 + lw * 1.4; ctx.stroke(); ctx.strokeStyle = P.arm || P.fur; ctx.lineWidth = 14; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = lw; };
  const wave = petWave(t, cheer), wag = Math.sin(t * (up ? 16 : 5)) * 6, hy = -58;   // hy: the middle of the head
  // the tail, behind
  if (id === "puppy") limb(20, -12, 36 + wag * 0.4, -26 + wag);
  if (id === "kitten") { ctx.beginPath(); ctx.moveTo(18, -8); ctx.quadraticCurveTo(48, -6, 40 + wag, -34); ctx.lineWidth = 10 + lw * 1.4; ctx.stroke(); ctx.strokeStyle = P.fur; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = lw; }
  // ears that stand behind the head
  if (id === "bunny") for (const s of [-1, 1]) { const a = s * (0.14 + (up ? 0.16 : 0) + wave * 0.2); oval(s * 11 + Math.sin(a) * 20, hy - 34, 8.5, 21, P.fur, a); oval(s * 11 + Math.sin(a) * 20, hy - 33, 4, 14, P.dark, a, false); }
  if (id === "kitten") for (const s of [-1, 1]) {
    ctx.fillStyle = P.fur; ctx.beginPath(); ctx.moveTo(s * 29, hy - 8); ctx.lineTo(s * 27, hy - 41); ctx.lineTo(s * 5, hy - 22); ctx.closePath(); ctx.stroke(); ctx.fill();
    ctx.fillStyle = "#ffb3c4"; ctx.beginPath(); ctx.moveTo(s * 25, hy - 14); ctx.lineTo(s * 24, hy - 32); ctx.lineTo(s * 12, hy - 22); ctx.closePath(); ctx.fill();
  }
  if (id === "panda") for (const s of [-1, 1]) oval(s * 23, hy - 21, 10.5, 10.5, P.dark);
  if (id === "chick") for (const s of [-1, 0, 1]) oval(s * 6, hy - 27 - (s ? 0 : 4), 4, 8, P.fur, s * 0.5);   // a tuft of down
  // the body, its tummy and its feet
  oval(0, -20, 23, 21, P.fur); oval(0, -17, 13, 15, P.pale, 0, false);
  for (const s of [-1, 1]) oval(s * 13, -4, 9, 5.5, P.feet || P.pale);
  // the paws: down in front, or up beside the head and waving
  for (const s of [-1, 1]) if (up) limb(s * 19, -30, s * (40 + wave * 14), -56 - wave * s * 26); else if (id === "chick") oval(s * 22, -21, 6.5, 12, P.fur, -s * 0.3); else oval(s * 9, -17, 6, 9, P.arm || P.fur, s * 0.2);
  // the head
  oval(0, hy, 31, 26, P.fur);
  if (id === "puppy") {
    oval(11, hy - 5, 11, 12, P.dark, 0.2, false);
    for (const s of [-1, 1]) { const a = s * (up ? 1.0 : 0.28) + wave * 0.4; oval(s * (up ? 36 : 30), hy - (up ? 12 : -2), 9, 19, P.dark, -a); }
  }
  if (id === "kitten") { ctx.strokeStyle = P.dark; ctx.lineWidth = 4; for (const s of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(s * 8, hy - 23 + Math.abs(s) * 2); ctx.lineTo(s * 6, hy - 14); ctx.stroke(); } ctx.strokeStyle = INK; ctx.lineWidth = lw; }
  if (id === "panda") for (const s of [-1, 1]) oval(s * 13.5, hy - 3, 9, 11.5, P.dark, s * 0.45, false);
  if (id !== "chick") oval(0, hy + 11, 14, 11, P.pale, 0, false);
  // the face: bright eyes, or happy closed ones and an open smile
  ctx.fillStyle = INK; ctx.strokeStyle = id === "panda" ? "#ffffff" : INK; ctx.lineWidth = 3.6;   // on the panda's dark patches the eyes are white
  for (const s of [-1, 1]) {
    if (up) { ctx.beginPath(); ctx.arc(s * 13, hy - 1, 5.5, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); }
    else if (blinks(t)) { ctx.beginPath(); ctx.moveTo(s * 13 - 5, hy - 3); ctx.lineTo(s * 13 + 5, hy - 3); ctx.stroke(); }
    else { if (id === "panda") oval(s * 13, hy - 4, 6, 7, "#ffffff", 0, false); oval(s * 13, hy - 4, 4.8, 5.8, INK, 0, false); oval(s * 13 + 1.6, hy - 6.4, 1.8, 1.8, "#fff", 0, false); }
  }
  if (id === "chick") {   // a beak, open while it cheers
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillStyle = "#a01c3c";
    if (up) { ctx.beginPath(); ctx.moveTo(-9, hy + 8); ctx.lineTo(9, hy + 8); ctx.lineTo(0, hy + 21); ctx.closePath(); ctx.stroke(); ctx.fill(); }
    ctx.fillStyle = P.dark; ctx.beginPath(); ctx.moveTo(-11, hy + 7); ctx.lineTo(0, hy); ctx.lineTo(11, hy + 7); ctx.lineTo(0, hy + (up ? 10 : 16)); ctx.closePath(); ctx.stroke(); ctx.fill();
    ctx.restore(); return;
  }
  if (id === "panda") oval(0, hy + 5, 5.5, 4, INK, 0, false); else oval(0, hy + 5, id === "puppy" ? 6 : 4, id === "puppy" ? 4.4 : 3, id === "puppy" ? INK : "#ff6f91", 0, false);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  if (up) { ctx.fillStyle = "#a01c3c"; ctx.beginPath(); ctx.arc(0, hy + 11, 8.5, 0, Math.PI); ctx.closePath(); ctx.fill(); oval(0, hy + 17, 4.6, 2.8, "#ff8fa8", 0, false); }
  else { ctx.beginPath(); ctx.arc(-4, hy + 11, 4, 0.1, Math.PI * 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(4, hy + 11, 4, 0.1, Math.PI * 0.9); ctx.stroke(); }
  if (id === "bunny" && !up) { ctx.fillStyle = "#fff"; ctx.fillRect(-3, hy + 14, 6, 6); ctx.lineWidth = 1.6; ctx.strokeRect(-3, hy + 14, 6, 6); }
  if (id === "kitten" && h > 40) { ctx.lineWidth = 2; for (const s of [-1, 1]) for (const d of [-3, 3]) { ctx.beginPath(); ctx.moveTo(s * 17, hy + 9 + d * 0.5); ctx.lineTo(s * 33, hy + 8 + d * 1.6); ctx.stroke(); } }
  ctx.restore();
}
/* how big a pet is beside its car: its height as a share of the car's width. drawCar seats it on the ledge. */
export const PET_H = 0.42;
/* how wide a car stands in a picture W by H so that a cheering pet on it, also on a tall car, stays inside the picture
   (the Garage and the Car Wash) */
export function petCarW(car, W, H, pet) {
  const tall = car.type === "monster" || car.type === "rover" ? 0.61 : 0.4;
  return pet ? Math.min(W * 0.62, H * 0.84 / (tall + PET_H * 1.32)) : W * 0.62;
}

/* the Pets tab's first card: a finger's ring on one of the three pets, and that pet on the car, cheering over a jump
   (with one pet on the car in both pictures, they read as two pets to choose from). car: the player's car as drawn;
   carDraw: drawCar (passed in, since src/draw.js reads this file) */
export function drawPetTip(ctx, W, H, kind, car, carDraw) {
  ctx.clearRect(0, 0, W, H);
  if (kind === "pick") {
    ctx.fillStyle = "rgba(255,255,255,.14)"; ctx.beginPath(); ctx.roundRect(3, 3, W - 6, H - 6, 12); ctx.fill();
    ctx.fillStyle = "rgba(255,212,0,.28)"; ctx.strokeStyle = "#ffd400"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(W / 2 - 27, 12, 54, H - 24, 10); ctx.fill(); ctx.stroke();
    PETS.slice(0, 3).forEach((p, i) => drawPet(ctx, W / 2 + (i - 1) * 50, H - 24, i === 1 ? 58 : 44, p.id, { t: 1 }));
    return;
  }
  const jump = kind === "cheer", w = 78, y = jump ? H - 24 : H - 6;
  ctx.save(); ctx.beginPath(); ctx.roundRect(3, 3, W - 6, H - 6, 12); ctx.clip();
  ctx.fillStyle = "#8fd3ff"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#5fd068"; ctx.fillRect(0, H * 0.62, W, H);
  ctx.fillStyle = "#6b6f78"; ctx.beginPath(); ctx.moveTo(W * 0.42, H * 0.62); ctx.lineTo(W * 0.58, H * 0.62); ctx.lineTo(W * 0.95, H); ctx.lineTo(W * 0.05, H); ctx.closePath(); ctx.fill();
  if (jump) { ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(W / 2, H - 9, 40, 5, 0, 0, Math.PI * 2); ctx.fill(); }
  carDraw(ctx, W / 2, y, w, { ...car, dirt: 0, pet: "kitten" }, { t: 0.17, noShadow: jump, petCheer: jump ? 1 : 0 });
  ctx.restore();
}
