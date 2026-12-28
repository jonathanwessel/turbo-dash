// Garage: browse and buy cars, buy upgrades, buy paint and stickers. All prices are in coins earned by racing.
import { CARS, CUPS, WORLDS, shown, worldShown, BOSSES, BUILDINGS, UPGRADES, UPGRADE_MAX, PAINTS, STICKERS, TRACKS, upgradeCost, worldOpen, trackOpen, traitOf, perkOf, earnLine } from "./data.js";
import { bestTracks } from "./best.js";
import { drawCar, carFit } from "./draw.js";
import { drawEmojiText } from "./emoji.js";
import { carWay } from "./ways.js";
import { S, save, upsOf } from "./save.js";
import { UPS } from "./stats.js";
import { worldOf, homeNote } from "./physics-common.js";
import { applyLook, addStamp } from "./paint.js";
import { PETS, petHere, petList, petPrice, petsOpen, adoptPet, ridePet, drawPet, petCarW } from "./pet.js";

/* A car with its paints (body, roof, wheels) and stickers applied (src/paint.js). */
export function lookOf(car) {
  return { ...applyLook(car, S.look[car.id], PAINTS), dirt: S.dirt?.[car.id] || 0 };
}

/* the player's car with the pet that rides along (v1.40): in races, on Main Street's road and on the Garage's stage */
export const rideOf = car => ({ ...lookOf(car), pet: S.pet, hat: S.hat });   // 🎩 v1.60 and the hat it wears

/* ❓ A car you can't buy yet (a cup or boss prize, a building, the Driver School, or a world that isn't open) stays a
   mystery everywhere: "???" and a dark shape, until it's yours or in the shop. */
export const carKnown = car => S.owned.includes(car.id) || (car.price != null && !(car.world && !worldOpen(S, car.world)));
// a world's own car shows that world's icon: it is 5% faster there (the home bonus, v1.11)
export const carName = car => carKnown(car) ? car.name + (homeNote(car) ? " " + homeNote(car).icon : "") : "???";
let off = null;
const MYSTERY = "rgb(104,88,170)";   // the mystery-car shape: a soft purple that shows on light and dark cards
/* draw a car; a mystery car is drawn as a dark silhouette with a ❓ (on its own layer, so nothing behind it darkens) */
export function drawCarOrMystery(ctx, x, yb, w, car, o = {}) {
  w = carFit(ctx, x, yb, w, car);
  if (carKnown(car)) { drawCar(ctx, x, yb, w, o.pet ? rideOf(car) : lookOf(car), o); return; }
  const W = ctx.canvas.width, H = ctx.canvas.height;
  off ||= document.createElement("canvas"); if (off.width !== W || off.height !== H) { off.width = W; off.height = H; }
  const c = off.getContext("2d"); c.clearRect(0, 0, W, H);
  drawCar(c, x, yb, w, { ...car, stamps: [], dirt: 0 }, { ...o, noShadow: true, nitro: false });
  c.globalCompositeOperation = "source-atop"; c.fillStyle = MYSTERY; c.fillRect(0, 0, W, H); c.globalCompositeOperation = "source-over";
  ctx.drawImage(off, 0, 0);
  ctx.font = `900 ${Math.round(w * 0.42)}px system-ui,sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = w * 0.07; ctx.strokeStyle = "#1b1433"; ctx.strokeText("?", x, yb - w * 0.3); ctx.fillStyle = "#ffffff"; ctx.fillText("?", x, yb - w * 0.3);   // v1.47: big and white in the middle of the shape (a dark red one hung off to its side)
}

// which world a car belongs to: its own world, or the world of the cup that gives it (Earth otherwise)
export { worldOf };
/* What the car's button says: driving it, drive it, or how to get it (buy, a cup, a boss, a building, a new world). */
export function howToGet(car, grid = false) {
  const owned = S.owned.includes(car.id), driving = S.car === car.id;
  const cup = car.cup && CUPS.find(c => c.id === car.cup), home = grid ? car.world || "earth" : worldOf(car), far = !worldOpen(S, home) && !owned, w = far && WORLDS.find(x => x.id === home);   // (v1.68: the button of a cup's car in a shut world leads to that world first)
  const boss = car.boss && BOSSES.find(b => b.id === car.boss), bld = car.building && BUILDINGS.find(b => b.id === car.building);
  return driving ? "✔ Driving" : owned ? (grid ? "✔ Yours" : "Drive it!") : far ? (grid ? `${w.name}, Rank ${w.rank}` : `Try ${w.name}`) : cup ? `🏆 Win the ${cup.name}`
    : boss ? `👑 Beat ${boss.name}` : bld ? `🚒 ${bld.name}${S.rank < bld.rank ? `, Rank ${bld.rank}` : ""}` : car.school ? "🚦 20 School laps" : car.earn ? earnText(car) : car.price != null ? `🪙 ${car.price}` : "🔒 Coming soon";
}

/* 🌟 a special car's counter (v1.19): the picture of what to collect, and have / need ("⭕ 34 / 120") */
export const earnText = car => earnLine(S, car);

export function createGarage({ $, sfx, spend, celebrate, onCar, onPreview, onTrait, onPaint, onPets, onPet, petsNew, onWay, truckPic }) {
  const cvs = $("g-car"), ctx = cvs.getContext("2d");
  let idx = 0, t = 0, zoom = 0, tab = "up", petT = 0;   // petT: seconds the pet on the stage still cheers

  let grid = false;
  function open(carId = S.car) { idx = Math.max(0, CARS.findIndex(c => c.id === carId && shown(c))); grid = false; showGrid(); render(); }

  /* ▦ All cars: a card per car, by world, with how to get it. Owned cars in full color, cars you can buy now
     dimmed, and the rest as dark shapes still to discover. Tap a card to see that car. */
  function showGrid() {
    $("g-grid").hidden = !grid; document.querySelector("#s-garage .garage").hidden = grid;
    $("g-gridbtn").classList.toggle("on", grid); $("g-gridbtn").textContent = grid ? "🚗 One car" : "▦ All cars";
    if (!grid) return;
    const html = [];
    for (const w of WORLDS.filter(worldShown)) {
      const list = CARS.map((c, i) => [c, i]).filter(([c]) => worldOf(c) === w.id); if (!list.length) continue;
      html.push(`<h3 class="gg-head">${w.name}<small>${list.filter(([c]) => S.owned.includes(c.id)).length} / ${list.length}</small></h3>`);
      for (const [c, i] of list) {
        const owned = S.owned.includes(c.id), buy = !owned && c.price != null && !(c.world && !worldOpen(S, c.world));
        // 🪙 v1.28.2 have / need: a price the player can pay is gold, one they cannot pay yet is red (one test, two looks)
        html.push(`<button class="gc ${owned ? "mine" : ""} ${S.car === c.id ? "driving" : ""} ${buy ? (S.coins >= c.price ? "gold" : "short") : ""}" data-gi="${i}"><canvas width="160" height="95"></canvas><b>${owned || buy ? c.name + (c.ice ? " ❄️" : "") : "???"}</b><small>${howToGet(c, true)}</small></button>`);
      }
    }
    $("g-grid").innerHTML = html.join(""); $("g-grid").scrollTop = 0;
    for (const b of $("g-grid").querySelectorAll("[data-gi]")) {
      const c = CARS[+b.dataset.gi], cv = b.querySelector("canvas"), x = cv.getContext("2d"), owned = S.owned.includes(c.id);
      const buy = !owned && c.price != null && !(c.world && !worldOpen(S, c.world));
      drawCar(x, 80, 88, 96, lookOf(c), { t: 0, noShadow: !owned });
      if (!owned) {
        x.globalCompositeOperation = "source-atop"; x.fillStyle = buy ? "rgba(20,10,50,0.45)" : MYSTERY; x.fillRect(0, 0, 160, 95); x.globalCompositeOperation = "source-over";
        x.font = "26px system-ui"; x.textAlign = "right"; x.textBaseline = "top"; if (!buy || S.coins < c.price) drawEmojiText(x, buy ? "🔒" : "❓", 156, 2);   // v1.68 no padlock on a car the coins cover
      }
      // ⚡🛞💪 the car's trait in the top left corner, for a car that is no longer a mystery
      if ((owned || buy) && traitOf(c)) { x.font = "26px system-ui"; x.textAlign = "left"; x.textBaseline = "top"; drawEmojiText(x, traitOf(c).icon, 4, 2); }
    }
  }
  $("g-gridbtn").onclick = () => { sfx("click"); grid = !grid; showGrid(); if (!grid) render(); };
  $("g-grid").addEventListener("click", e => {
    const b = e.target.closest("[data-gi]"); if (!b) return;
    sfx("click"); idx = +b.dataset.gi; zoom = 1; grid = false; showGrid(); render();
  });

  function stats(car) {
    const u = upsOf(car.id);
    return [
      ["Speed", (car.speed + UPS.top * u.engine) / 0.545],
      ["Power", (car.accel + UPS.accel * u.engine) / 0.45],
      ["Turning", (car.grip + 0.07 * u.tires) / 0.6],
      ["Turbo", u.turbo / UPGRADE_MAX],
    ];
  }

  function render() {
    const car = CARS[idx], owned = S.owned.includes(car.id), driving = S.car === car.id;
    // v1.68 a mystery car has nothing to upgrade or paint and no speed to show: no tabs, and no four empty bars
    if (!carKnown(car)) tab = "up";
    document.querySelector("#s-garage .g-tabs").hidden = !carKnown(car); $("g-stats").style.visibility = carKnown(car) ? "" : "hidden";
    if (tab === "paint" && owned && onPaint) tab = "up";   // 🎨 an owned car is painted in the painter, not here
    $("g-name").textContent = carName(car); $("g-name").classList.toggle("long", carName(car).length > 14);   // a long name and the trait pill share one line $("g-name").title = carKnown(car) && homeNote(car) ? homeNote(car).text : "";
    $("g-home").hidden = !carKnown(car) || !homeNote(car); $("g-home").textContent = homeNote(car)?.text || "";
    const pk = perkOf(car); $("g-perk").hidden = !carKnown(car) || !pk; $("g-perk").textContent = pk ? `${pk.icon} ${pk.line}` : "";   // 🌟 v1.19
    // ⚡🛞💪 the trait pill beside the name (v1.16). A tap opens the card with all three kinds of car.
    const tr = traitOf(car); $("g-trait").hidden = !carKnown(car) || !tr;
    if (tr) { $("g-trait").textContent = `${tr.icon} ${tr.name}`; $("g-trait").dataset.trait = tr.id; }
    // 🏆 v1.17: the open tracks where this car is the best of the player's cars (src/best.js, the same rule as the
    // Best chip on the track cards): the first few track pictures, then how many more
    const bestOn = bestTracks(S, car, TRACKS.filter(t => trackOpen(S, t)));
    $("g-best").hidden = !bestOn.length;
    $("g-best").innerHTML = bestOn.length ? `<b>Best</b>${bestOn.slice(0, 5).map(t => `<i>${t.icon}</i>`).join("")}${bestOn.length > 5 ? `<small>+${bestOn.length - 5} more</small>` : ""}` : "";
    const here = worldOf(car);
    // like the race screen: the worlds he can race in (or owns a car from), plus just the next one as a goal
    const nextW = WORLDS.find(w => worldShown(w) && !worldOpen(S, w.id));
    const chips = WORLDS.filter(w => worldShown(w) && CARS.some(c => worldOf(c) === w.id) && (worldOpen(S, w.id) || (w === nextW && S.rank >= (w.rank || 0) - 5) || CARS.some(c => worldOf(c) === w.id && S.owned.includes(c.id))));
    $("g-worlds").hidden = chips.length < 2;
    // v1.42: three long names took two lines each on a short phone and pushed Drive it! under the edge
    // v1.19: with cars from more than three worlds the names ran sideways into the upgrade cards (1024x600), so then
    // each chip shows its world's picture instead of its name
    const many = chips.length > (innerHeight <= 430 ? 2 : 3); $("g-worlds").classList.toggle("many", many);
    $("g-worlds").innerHTML = chips.map(w => {
      const list = CARS.filter(c => worldOf(c) === w.id), mine = list.filter(c => S.owned.includes(c.id)).length;
      return `<button data-gworld="${w.id}" class="${w.id === here ? "on" : ""}" aria-label="${w.name}"><span>${many ? w.icon : w.name}</span><small>🚗${mine}/${list.length}</small></button>`;
    }).join("");
    $("g-stats").innerHTML = stats(car).map(([k, v]) => `<span>${k}</span><div class="bar"><i style="width:${carKnown(car) ? Math.round(8 + 92 * Math.min(1, v)) : 0}%"></i></div>`).join("");
    const btn = $("g-action");
    // cars that can't be bought say how to earn them (a cup, a boss, a building, the Driver School, a new world)
    const far = car.world && !worldOpen(S, car.world) && !owned, buyable = car.price != null && !far;
    // ✔ Driving only shows a state, so it is a flat mark, not a sign that looks like a button (v1.15.1 review)
    const way = carWay(S, car), leads = !!way && way.go !== "buy";   // 🗺️ v1.68 a car to win: the button goes to where it is won (it only shook)
    btn.className = "big-btn " + (driving ? "state" : owned || leads ? "go" : buyable && S.coins >= car.price ? "gold" : "");
    btn.textContent = leads ? way.say + " ▶" : howToGet(car); btn.classList.toggle("leads", leads); $("g-horn").hidden = !driving || S.horns.length < 2; $("g-hat").hidden = !driving || !S.hats.length;   // 🎩 v1.60 // 📯 v1.56 beside the car that honks it
    document.querySelectorAll("[data-gtab]").forEach(b => b.classList.toggle("on", b.dataset.gtab === tab));
    $("g-ups").hidden = tab !== "up"; $("g-paint").hidden = tab !== "paint"; $("g-pets").hidden = tab !== "pets";
    { const b = document.querySelector('[data-gtab="pets"]'); b.hidden = !petsOpen(S); b.classList.toggle("fresh", !b.hidden && !!petsNew?.()); b.parentElement.classList.toggle("three", !b.hidden); }
    if (tab === "up") renderUps(car, owned); else if (tab === "pets") renderPets(); else renderPaint(car, owned);
  }

  // on an upright phone the pets sit below the car: the tab brings their buttons up onto the screen
  const seePets = () => $("g-pets").scrollIntoView({ block: "nearest" });

  /* 🐾 the pets (v1.40): a card each, sold for coins (the same price for every pet left), then a tap to let it ride */
  function renderPets() {
    const price = petPrice(S), list = petList(S);
    $("g-pets").classList.toggle("many", list.length > 3); $("g-pets").innerHTML = list.map(p => {
      const has = S.pets.includes(p.id), on = S.pet === p.id;
      if (!petHere(S, p)) return `<div class="up-card pet-card wait" data-petcard="${p.id}"><canvas width="150" height="150"></canvas><b>${p.name}</b><button class="up-buy wait" data-petwait="${p.id}">🔒 Rank ${p.rank}</button></div>`;   // 🐼 v1.52
      return `<div class="up-card pet-card ${on ? "on" : ""}" data-petcard="${p.id}"><canvas width="150" height="150"></canvas><b>${p.name}</b>
        <button class="up-buy ${on ? "max" : has ? "ride" : S.coins >= price ? "" : "poor"}" data-pet="${p.id}">${on ? "✔ Riding" : has ? "Ride!" : "🪙 " + price}</button></div>`;
    }).join("");
    for (const c of $("g-pets").querySelectorAll("[data-petcard]")) drawPet(c.querySelector("canvas").getContext("2d"), 75, 144, 118, c.dataset.petcard, { t: 1, cheer: S.pet === c.dataset.petcard ? 1 : 0 });
  }
  $("g-pets").addEventListener("click", e => {
    if (e.target.closest("[data-petwait]")) { sfx("nope"); return; }
    const b = e.target.closest("[data-pet]"); if (!b) return;
    const id = b.dataset.pet;
    if (S.pets.includes(id)) { ridePet(S, id); sfx(S.pet === id ? "pet-" + id : "click"); }
    else { if (!spend(petPrice(S))) return; adoptPet(S, id); onPet?.(PETS.find(p => p.id === id)); sfx("buy"); sfx("pet-" + id); celebrate(); }
    save(); petT = S.pet ? 2.5 : 0;
    // the pet rides on a car the player has: show the one they drive when a car not theirs is on the stage
    if (S.pet && !S.owned.includes(CARS[idx].id)) idx = CARS.findIndex(c => c.id === S.car);
    render();
  });

  /* 🗺️ v1.68 a car that is not the player's yet: what to win or save for, as big pictures and a bar. It stood under four upgrade cards with
     padlocks and prices that nobody could pay, whatever their coins. A tap goes there, like the button under the car. */
  function wayCard(car) {
    const w = carWay(S, car), leads = w.go !== "buy";
    const pics = w.pics.map(([icon, shut]) => `<span class="gw-pic${shut ? " shut" : ""}"><i>${icon === "truck" ? truckPic() : icon}</i>${shut ? "<em>🔒</em>" : ""}</span>`).join("");
    const bar = w.need ? `<span class="bar"><i style="width:${Math.round(100 * w.have / w.need)}%"></i></span>` : "", count = w.count ? `<b class="${w.go === "coins" ? "poor" : ""}">${w.count}</b>` : "";
    return `<${leads ? "button data-way" : "div"} class="g-way n${w.pics.length}" aria-label="${leads ? w.say : howToGet(car)}"><span class="gw-pics">${pics}</span>${bar}${count}</${leads ? "button" : "div"}>`;
  }

  function renderUps(car, owned) {
    if (!owned) { $("g-ups").innerHTML = wayCard(car); return; }
    const ups = upsOf(car.id);
    $("g-ups").innerHTML = UPGRADES.map(u => {
      const lvl = ups[u.id], max = lvl >= UPGRADE_MAX, cost = max ? 0 : upgradeCost(car.id, lvl, S.research.pitCrew || 0);
      return `<div class="up-card" data-up="${u.id}"><div class="up-icon">${u.icon}</div><b>${u.name}</b><small>${u.desc}</small>
        <div class="pips">${Array.from({ length: UPGRADE_MAX }, (_, i) => `<i class="${i < lvl ? "on" : ""}"></i>`).join("")}</div>
        <button class="up-buy ${max ? "max" : S.coins >= cost ? "" : "poor"}" data-buy="${u.id}">${max ? "MAX!" : "🪙 " + cost}</button></div>`;
    }).join("");
  }

  function renderPaint(car, owned) {
    const look = S.look[car.id] || {}, cur = look.paint || "stock", onCar = new Set((look.stamps || []).map(s => s.k));
    const swatch = p => p.rainbow ? "conic-gradient(#ff3d3d,#ff9d00,#ffe600,#3ddc5a,#2fa8ff,#8a3cff,#ff3d3d)" : (p.color || car.body);
    const label = (has, price) => has ? "" : `<small class="${S.coins >= price ? "" : "poor"}">🪙${price}</small>`;
    $("g-paint").innerHTML = (owned ? "" : `<div class="g-note">Buy ${car.name} first to paint it!</div>`) +
      `<div class="sw-title">🎨 Paint</div><div class="swatches">` +
      // 👑 a boss paint (v1.15) is never sold: it shows a crown until it is won in Round 2 against that boss
      PAINTS.filter(p => !p.boss || shown(BOSSES.find(b => b.id === p.boss))).map(p => { const has = S.paints.includes(p.id), lab = p.lab && !S.research[p.lab], boss = (p.boss || p.win) && !has; return `<button class="sw ${cur === p.id ? "on" : ""} ${has ? "" : "locked"} ${lab || boss ? "lablock" : ""}" data-paint="${p.id}" title="${p.name}"><i style="background:${swatch(p)}">${lab ? "🔬" : boss ? (p.win || "👑") : ""}</i>${lab ? "<small>Lab</small>" : boss ? `<small>${p.win ? "Win" : "Boss"}</small>` : label(has, p.price)}</button>`; }).join("") +
      `</div><div class="sw-title">✨ Stickers</div><div class="swatches">` +
      STICKERS.map(k => { const has = S.stickers.includes(k.id); return `<button class="sw st ${(k.id === "none" ? !onCar.size : onCar.has(k.id)) ? "on" : ""} ${has ? "" : "locked"}" data-sticker="${k.id}" title="${k.name}"><i>${k.icon}</i>${label(has, k.price)}</button>`; }).join("") +
      `</div>`;
  }

  function setLook(key, id) {
    const car = CARS[idx];
    S.look[car.id] = { ...(S.look[car.id] || {}), [key]: id }; save();
  }

  $("g-worlds").addEventListener("click", e => {
    const b = e.target.closest("[data-gworld]"); if (!b) return;
    const i = CARS.findIndex(c => worldOf(c) === b.dataset.gworld); if (i < 0) return;
    sfx("click"); idx = i; zoom = 1; render();
  });
  $("g-trait").onclick = () => { sfx("click"); onTrait?.(CARS[idx]); };
  // ◀ ▶ step over cars of a world this device cannot show (🧸 v1.28.1)
  const step = d => { do idx = (idx + d + CARS.length) % CARS.length; while (!shown(CARS[idx])); };
  $("g-prev").onclick = () => { sfx("click"); step(-1); zoom = 1; render(); };
  $("g-next").onclick = () => { sfx("click"); step(1); zoom = 1; render(); };
  // 🎨 v1.35: Paint on a car the player owns opens the car painter; on one not owned yet it shows the paints, locked
  document.querySelectorAll("[data-gtab]").forEach(b => b.onclick = () => {
    sfx("click");
    if (b.dataset.gtab === "paint" && onPaint && S.owned.includes(CARS[idx].id)) { tab = "up"; render(); onPaint(CARS[idx]); return; }
    tab = b.dataset.gtab; render();
    if (tab === "pets") { seePets(); onPets?.(CARS[idx]); }
  });
  $("s-garage").addEventListener("click", e => { if (e.target.closest("[data-way]")) $("g-action").click(); });   // 🗺️ the card and the button lead to one place
  $("g-action").onclick = () => {
    const car = CARS[idx];
    if (S.car === car.id) { sfx("click"); return; }
    if (S.owned.includes(car.id)) { S.car = car.id; save(); sfx("click"); zoom = 1; render(); return; }
    if (car.world && !worldOpen(S, car.world) && onPreview) { sfx("click"); onPreview(car.world); return; }   // 👀 try that world
    const way = carWay(S, car); if (way && way.go !== "buy") { onWay(way); return; }
    if (car.price == null || (car.world && !worldOpen(S, car.world))) { sfx("nope"); return; }
    if (!spend(car.price)) return;
    S.owned.push(car.id); S.car = car.id; onCar?.(car); save();
    sfx("buy"); celebrate(); zoom = 1; render();
  };
  $("g-ups").addEventListener("click", e => {
    const b = e.target.closest("[data-buy]"); if (!b) return;
    const car = CARS[idx];
    if (!S.owned.includes(car.id)) { sfx("nope"); return; }
    const ups = upsOf(car.id), id = b.dataset.buy, lvl = ups[id];
    if (lvl >= UPGRADE_MAX) { sfx("click"); return; }
    if (!spend(upgradeCost(car.id, lvl, S.research.pitCrew || 0))) return;
    ups[id]++; save(); sfx("buy");
    render();
    $("g-ups").querySelector(`[data-up="${id}"]`)?.classList.add("flash");
    if (ups[id] === UPGRADE_MAX) celebrate();
  });
  $("g-paint").addEventListener("click", e => {
    const b = e.target.closest("[data-paint],[data-sticker]"); if (!b) return;
    const car = CARS[idx];
    if (!S.owned.includes(car.id)) { sfx("nope"); return; }
    const isPaint = !!b.dataset.paint, id = b.dataset.paint || b.dataset.sticker;
    const list = isPaint ? S.paints : S.stickers, item = (isPaint ? PAINTS : STICKERS).find(x => x.id === id);
    if (item.lab && !S.research[item.lab]) { sfx("nope"); return; }
    if (item.price == null && !list.includes(id)) { sfx("nope"); return; }   // 👑 a boss paint is won, never bought
    if (!list.includes(id)) {
      if (!spend(item.price)) return;
      list.push(id); sfx("buy"); celebrate();
    } else sfx("click");
    // 🎨 v1.35: a sticker goes on the car at the next free spot (✖ takes them all off)
    if (isPaint) setLook("paint", id);
    else { const l = S.look[car.id] || {}; S.look[car.id] = id === "none" ? { ...l, stamps: [] } : addStamp({ stamps: [], ...l }, id); save(); }
    zoom = 1; render();
  });

  function draw(dt) {
    t += dt; zoom = Math.max(0, zoom - dt * 3); petT = Math.max(0, petT - dt);
    const W = cvs.width, H = cvs.height, car = CARS[idx];
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H * 0.88, 10, W / 2, H * 0.88, W * 0.5);
    g.addColorStop(0, "rgba(255,212,0,0.55)"); g.addColorStop(1, "rgba(255,212,0,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(W / 2, H * 0.88, W * 0.48, H * 0.14, 0, 0, 7); ctx.fill();
    const pet = !!S.pet && S.owned.includes(car.id);
    const w = petCarW(car, W, H, pet) * (1 + zoom * (pet ? 0 : 0.08));
    drawCarOrMystery(ctx, W / 2, H * 0.9 + Math.sin(t * 3) * 3, w, car, { t, steer: Math.sin(t * 1.3) * 0.5, nitro: Math.sin(t * 0.8) > 0.6, pet: pet || (!!S.hat && S.owned.includes(car.id)), petCheer: petT > 0 ? Math.min(1, petT / 0.25) : 0 });
    if (!S.owned.includes(car.id) && carKnown(car) && S.coins < car.price) { ctx.font = `${Math.round(H * 0.16)}px system-ui`; ctx.textAlign = "right"; ctx.textBaseline = "alphabetic"; drawEmojiText(ctx, "🔒", W - 8, H * 0.2); }
  }

  const affordable = () => CARS.some(c => shown(c) && c.price != null && !S.owned.includes(c.id) && S.coins >= c.price) || S.owned.some(id => UPGRADES.some(u => upsOf(id)[u.id] < UPGRADE_MAX && S.coins >= upgradeCost(id, upsOf(id)[u.id], S.research.pitCrew || 0)));
  // the picture guard (scripts/guard.mjs) holds the car still: one fixed pose, no bounce left over from the clock
  const pose = at => { t = at; zoom = 0; draw(0); };
  return { open, render, seePets, draw, affordable, pose, carId: () => CARS[idx].id };
}
