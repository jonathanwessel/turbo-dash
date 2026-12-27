// 📖 The sticker book's rules (src/book.js) and the race code that fills it. In `npm test`.
//   node scripts/test-book.mjs
import { readFileSync } from "node:fs";
import { BOOK, BOOK_ROWS, sticker, raceStickers, trackFriends, addStickers, bookCount, fillBook, petSticker, petStickers } from "../src/book.js";
import { TRACKS, THEMES, BOSSES, WORLDS, DEVICE, shown, is3d } from "../src/data.js";
import { buildTrack } from "../src/engine.js";
import { runRace } from "./racebot.mjs";
import { RARE, WILD, livesOn } from "../src/rare.js";
import { TREASURES } from "../src/treasure.js";
import { PETS } from "../src/pet.js";
import { CARS } from "../src/data.js";

let failed = 0, n = 0;
const check = (name, ok, msg = "") => { n++; if (!ok) { failed++; console.log(`  ✖ ${name}${msg ? ": " + msg : ""}`); } };
const T = id => TRACKS.find(t => t.id === id);

// 1. the book: every sticker once, each with its own picture (a picture worn twice reads as one thing), a world and a name
{
  const ids = BOOK.map(k => k.id), icons = BOOK.map(k => k.icon);
  check("every sticker id once", new Set(ids).size === ids.length, ids.join(" "));
  check("no two stickers share a picture", new Set(icons).size === icons.length, icons.filter((c, i) => icons.indexOf(c) !== i).join(" "));
  check("every sticker has a world and a name", BOOK.every(k => WORLDS.some(w => w.id === k.world) && k.name));
  check("seven rows: worlds, weather, bosses, friends, rare, treasures, pets", BOOK_ROWS.map(r => r.id).join() === "worlds,weather,bosses,friends,rare,treasures,pets");
  check("every pet has a sticker", PETS.length > 0 && PETS.every(p => sticker(petSticker(p.id))?.name === p.name));
  check("every world and every boss has a sticker", WORLDS.every(w => sticker("w:" + w.id)) && BOSSES.every(b => sticker("b:" + b.id)));
  // and no sticker wears a world's, a boss's or the race's own pictures for another thing (🤖 is Major Wind-Up's)
  check("no robot friend beside Major Wind-Up", !BOOK.some(k => k.id.startsWith("f:") && k.icon === "🤖"));
}

// 2. what a race shows
{
  const s = raceStickers(T("sunny"));
  check("Sunny Hills: Earth and the birds", s.includes("w:earth") && s.includes("f:bird") && s.length === 2, s.join(" "));
  check("Farm Fields: a cow", raceStickers(T("farm")).includes("f:cow"));
  const h = raceStickers(T("haunted"));
  check("Haunted Hill: a ghost and bats, no day birds (its sky is night)", h.includes("f:ghost") && h.includes("f:bat") && !h.includes("f:bird"), h.join(" "));
  check("rain is weather the race had", raceStickers(T("sunny"), { weather: "rain" }).includes("x:rain") && !raceStickers(T("sunny")).includes("x:rain"));
  check("snow on Snowy Peaks only with snow, and always on Snowstorm Run", raceStickers(T("snow"), { weather: "snow" }).includes("x:snow") && !raceStickers(T("snow")).includes("x:snow") && raceStickers(T("snowstorm")).includes("x:snow"));
  const b = BOSSES[0];
  check("a boss race shows its boss", raceStickers(T(b.track), { boss: b }).includes("b:" + b.id) && !raceStickers(T(b.track)).includes("b:" + b.id));
  check("Turtle Cove: turtles, fish and the sea world", ["f:turtle", "f:fish", "w:ocean"].every(id => raceStickers(T("turtles")).includes(id)));
  check("a 3D track: its world and its weather, no friends", raceStickers(T("windy")).join() === "w:cloud,x:wind" && trackFriends(T("bedroom")).length === 0, raceStickers(T("windy")).join());
  check("a built track: no friends", trackFriends({ ...T("bedroom"), built: true }).length === 0);
}

// 3. each friend a classic track claims is really beside its road, and no friend beside a road goes uncounted.
// The road's things are read from the track the race builds (src/engine.js buildTrack), not from the theme's list.
{
  const SPR = { cow: "f:cow", parrot: "f:parrot", snowman: "f:snowman", ufo: "f:ufo", duck: "f:duck", ghost: "f:ghost", jelly: "f:jelly", penguin: "f:penguin" };
  for (const t of TRACKS.filter(t => !is3d(t))) {
    const segs = buildTrack(t).segs, onRoad = new Set();
    for (const s of segs) { for (const q of s.sprites) if (SPR[q.type]) onRoad.add(SPR[q.type]); if (s.turtle) onRoad.add("f:turtle"); if (s.penguin) onRoad.add("f:penguin"); }
    const claims = new Set(trackFriends(t).filter(id => !["f:bird", "f:bat", "f:fish"].includes(id)));
    const miss = [...claims].filter(id => !onRoad.has(id)), extra = [...onRoad].filter(id => !claims.has(id));
    check(`${t.name}: the friends it claims are beside its road`, !miss.length && !extra.length, `claimed but not there: ${miss.join(" ")}; there but not claimed: ${extra.join(" ")}`);
  }
  // the sky friends are drawn by drawBackground under the same tests book.js uses
  const draw = readFileSync(new URL("../src/draw.js", import.meta.url), "utf8");
  check("the day birds are drawn under the test book.js uses", draw.includes("if (!th.stars && !th.water && !th.aurora && !th.night && !th.cave) {") && readFileSync(new URL("../src/book.js", import.meta.url), "utf8").includes("!th.stars && !th.water && !th.aurora && !th.night && !th.cave"));
  check("the bats fly on a haunted sky, the fish under water", draw.includes("if (th.haunted) bats(") && draw.includes("if (th.water) underwater("));
}

// 4. every sticker can be found: some track the game opens gives it, with the game's own weather or boss
{
  const RAINY = ["sunny", "beach", "farm", "river", "autumn", "candy", "pirate", "fair"];   // src/main.js startRace
  const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
  check("the game's rainy themes are the ones this test uses", main.includes(`const RAINY = ${JSON.stringify(RAINY).replace(/,/g, ", ")};`));
  const can = new Set(PETS.map(p => petSticker(p.id)));   // 🐾 v1.42: these come with a pet (the audit buys one and looks in the book)
  for (const t of TRACKS) {
    for (const id of raceStickers(t)) can.add(id);
    if (t.world === "earth") for (const q of TREASURES) for (const id of raceStickers(t, { treasure: q.id })) can.add(id);   // 🔑 v1.57
    for (const f of RARE) if (livesOn(f, t)) for (const id of raceStickers(t, { rare: f.id })) can.add(id);
    for (const f of WILD) if (f.home.includes(t.id)) for (const id of raceStickers(t, { rare: f.id })) can.add(id);
    if (t.world === "earth" && RAINY.includes(t.theme)) for (const id of raceStickers(t, { weather: "rain" })) can.add(id);
    if (t.world === "earth" && t.theme === "snow") for (const id of raceStickers(t, { weather: "snow" })) can.add(id);
  }
  for (const b of BOSSES) for (const id of raceStickers(T(b.track), { boss: b })) can.add(id);
  const never = BOOK.filter(k => !can.has(k.id));
  check("every sticker can be found in a race or comes with a pet", !never.length, never.map(k => k.icon + " " + k.id).join(", "));
  check("every sticker is found in its own world", BOOK.filter(k => !/^[pt]:/.test(k.id)).every(k => TRACKS.some(t => t.world === k.world && (raceStickers(t, { weather: "rain" }).includes(k.id) || raceStickers(t, { weather: "snow" }).includes(k.id) || RARE.some(f => livesOn(f, t) && raceStickers(t, { rare: f.id }).includes(k.id)) || WILD.some(f => f.home.includes(t.id) && raceStickers(t, { rare: f.id }).includes(k.id)) || BOSSES.some(b => b.track === t.id && raceStickers(t, { boss: b }).includes(k.id))))));
}

// 5. keeping them: new ones once, in order, the fresh list, and a hidden world's sticker never counts
{
  const S = {};
  const a = addStickers(S, ["w:earth", "f:bird", "f:bird", "nope"]);
  check("new stickers are kept once, unknown ones dropped", a.join() === "w:earth,f:bird" && S.book.got.join() === "w:earth,f:bird" && S.book.fresh.join() === "w:earth,f:bird", JSON.stringify(S.book));
  const b = addStickers(S, ["f:bird", "f:cow"]);
  check("only the new one comes back", b.join() === "f:cow" && S.book.got.length === 3 && S.book.fresh.length === 3);
  DEVICE.no3d = true;
  const c = addStickers(S, ["w:toy", "x:wind", "w:moon"], shown), cnt = bookCount(S, shown);
  DEVICE.no3d = false;
  check("a world this device cannot show gives no sticker", c.join() === "w:moon", c.join());
  check("the count on a device with no 3D leaves the 3D stickers out", cnt.all === BOOK.filter(k => !["toy", "cloud", "jungle"].includes(k.world)).length && cnt.have === 4, JSON.stringify(cnt));
  check("the full count", bookCount(S).all === BOOK.length);
}

// 5b. a save from before v1.42 with pets: their stickers join once, as new ones
{
  const S = { pets: ["bunny", "puppy"], book: { got: ["w:earth"], fresh: [] } };
  petStickers(S); const once = JSON.stringify(S.book); petStickers(S);
  check("the pets a player has join the book once, as new", once === JSON.stringify({ got: ["w:earth", "p:bunny", "p:puppy"], fresh: ["p:bunny", "p:puppy"] }) && JSON.stringify(S.book) === once, JSON.stringify(S.book));
}

// 6. an old save's book holds what it had already seen
{
  const s = fillBook({ races: 40, rank: 20, best: { farm: 1 }, bestD: { "pirate:normal": 2 }, seen: { "w:moon": true }, bosses: { bruno: 1 } });
  check("an old save: Earth, its tracks' friends, its worlds and bosses, nothing fresh", ["w:earth", "f:cow", "f:parrot", "f:bird", "w:moon", "b:bruno"].every(id => s.got.includes(id)) && !s.got.includes("f:duck") && !s.got.includes("x:rain") && s.fresh.length === 0, JSON.stringify(s));
  check("an old save's book is in the book's order", s.got.join() === BOOK.map(k => k.id).filter(id => s.got.includes(id)).join());
  check("a new save's book is empty", fillBook({ races: 0, rank: 1, best: {}, bestD: {} }).got.length === 0);
}

// 7. the race code puts what it showed on the finish, on both engines (the career run fills the book from these)
{
  const zippy = CARS.find(c => c.id === "zippy"), ups = { engine: 5, turbo: 5, tires: 5, magnet: 5 };
  const r1 = runRace(T("farm"), zippy, ups, "easy", "good", {}, 0, null, false, "rain");
  check("a classic race's finish says what it showed", JSON.stringify(r1.seen) === JSON.stringify(raceStickers(T("farm"), { weather: "rain" })) && r1.seen.includes("x:rain") && r1.seen.includes("f:cow"), JSON.stringify(r1.seen));
  const b = BOSSES.find(x => x.id === "bruno");
  const r2 = runRace(T(b.track), CARS.find(c => c.id === "thunder"), ups, "normal", "good", {}, 0, { ...b, def: CARS.find(c => c.id === b.car), speed: 0.5 });
  check("a boss race's finish shows the boss", (r2.seen || []).includes("b:bruno"), JSON.stringify(r2.seen));
  const toyRacer = CARS.find(c => c.id === "toyRacer");
  const r3 = runRace(T("bedroom"), toyRacer, ups, "easy", "good", { shrinkRay: 1 });
  check("a 3D race's finish says what it showed", JSON.stringify(r3.seen) === JSON.stringify(["w:toy"]), JSON.stringify(r3.seen));
}

console.log(failed ? `\n${failed} of ${n} sticker book checks FAILED` : `All ${n} sticker book checks passed`);
process.exit(failed ? 1 : 0);
