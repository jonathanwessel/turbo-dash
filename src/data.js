// Game content: cars, upgrades and tracks. Everything is bought with coins earned by racing. No real money anywhere.

export const CARS = [
  { id: "zippy",   name: "Zippy",        price: 0,    body: "#e8262b", accent: "#ffd400", type: "racer",   speed: 0.00, accel: 0.00, grip: 0.00 },
  { id: "bolt",    name: "Blue Bolt",    price: 1500, body: "#1f6fff", accent: "#ffffff", type: "sport",   speed: 0.05, accel: 0.05, grip: 0.05 },
  { id: "monster", name: "Mega Monster", price: 3000, body: "#2fbf3a", accent: "#ffe600", type: "monster", speed: 0.09, accel: 0.15, grip: 0.10 },
  { id: "shark",   name: "Shark Fin",    price: 9000, body: "#7d93ab", accent: "#ff4f6d", type: "shark",   speed: 0.14, accel: 0.10, grip: 0.15 },
  { id: "rocket",  name: "Rocket Rex",   price: 20000, body: "#ff8a00", accent: "#ffe14d", type: "rocket",  speed: 0.20, accel: 0.20, grip: 0.15 },
  { id: "galaxy",  name: "Galaxy GT",    price: 40000, body: "#7a2cff", accent: "#3cf2ff", type: "galaxy",  speed: 0.27, accel: 0.25, grip: 0.25 },
  // cup prize cars: can't be bought, only won
  { id: "greenMachine", name: "Green Machine", price: null, cup: "green", body: "#39d353", accent: "#ffffff", type: "sport", speed: 0.16, accel: 0.15, grip: 0.15 },
  { id: "goldRush", name: "Gold Rush", price: null, cup: "gold", body: "#f5b301", accent: "#ffffff", type: "racer", speed: 0.24, accel: 0.22, grip: 0.2 },
  { id: "champX", name: "Champion X", price: null, cup: "champ", body: "#1c1c24", accent: "#ffd400", type: "galaxy", speed: 0.32, accel: 0.3, grip: 0.3 },
  // earned at the School: finish 20 Math or Word Laps
  // 🌙 Moon Base cars
  // M8: 0.41 (it was 0.36), so it keeps the Moon's Tough tracks from the day it is bought. At 0.36 it held one for 3 to 5
  // days on each of 24 career seeds, only until the Moon Cup's car came
  { id: "rover", name: "Lunar Rover", price: 60000, world: "moon", body: "#e9edf3", accent: "#ff8a00", type: "rover", speed: 0.41, accel: 0.32, grip: 0.32 },
  { id: "comet", name: "Comet", price: null, cup: "moon", body: "#9fe8ff", accent: "#ffffff", type: "rocket", speed: 0.45, accel: 0.38, grip: 0.36 },
  // boss prize cars and the Fire Station's truck
  { id: "thunder", name: "Thunder King", price: null, boss: "bruno", body: "#2a2a33", accent: "#ffd400", type: "monster", speed: 0.30, accel: 0.32, grip: 0.28 },
  { id: "starfire", name: "Starfire", price: null, boss: "luna", world: "moon", body: "#ff3fe5", accent: "#3cf2ff", type: "galaxy", speed: 0.48, accel: 0.4, grip: 0.4 },
  { id: "firetruck", name: "Fire Dash", price: null, building: "fire", body: "#e8262b", accent: "#ffd400", type: "fire", speed: 0.24, accel: 0.24, grip: 0.24 },
  { id: "patrol", name: "School Resource Officer", price: null, school: true, body: "#ffffff", accent: "#1d6fb8", type: "patrol", speed: 0.18, accel: 0.22, grip: 0.3 },
  // 🌊 Deep Blue cars (added at the end so older cars keep their upgrade prices)
  { id: "sub", name: "Turbo Sub", price: 120000, world: "ocean", body: "#ffd400", accent: "#1f6fff", type: "sub", speed: 0.54, accel: 0.46, grip: 0.45 },
  // v1.40: 0.63, just ahead of the Deep Diver (which keeps the ocean with its power), so the cup's car has a place
  // whichever of the two comes first
  { id: "manta", name: "Manta Ray", price: null, cup: "ocean", body: "#1a3a7a", accent: "#3cf2ff", type: "shark", speed: 0.63, accel: 0.5, grip: 0.5 },
  { id: "kraken", name: "Kraken Cruiser", price: null, boss: "kraken", world: "ocean", body: "#7a2cff", accent: "#ff3fa4", type: "sub", speed: 0.66, accel: 0.55, grip: 0.55 },
  // ❄️ Glacier Rink cars
  { id: "frost", name: "Frost Runner", price: 220000, world: "glacier", body: "#bfefff", accent: "#1f6fff", ice: true, type: "skis", speed: 0.72, accel: 0.6, grip: 0.6 },
  { id: "polar", name: "Polar Bear", price: null, cup: "glacier", ice: true, body: "#ffffff", accent: "#3cb6ff", type: "monster", speed: 0.78, accel: 0.66, grip: 0.64 },
  // 🧸 Toy Track World cars (like every world's own cars, 5% faster at home: homeBonus in physics-common.js)
  { id: "toyRacer", name: "Toy Racer", price: 400000, world: "toy", toy: true, body: "#ff3d3d", accent: "#ffd400", type: "racer", speed: 0.9, accel: 0.78, grip: 0.7 },
  { id: "loopLegend", name: "Loop Legend", price: null, cup: "toy", toy: true, body: "#14e1ff", accent: "#ff2bd6", type: "galaxy", speed: 0.96, accel: 0.84, grip: 0.7 },
  { id: "windup", name: "Wind-Up Rocket", price: null, boss: "windup", world: "toy", toy: true, body: "#ffd400", accent: "#e8262b", type: "rocket", speed: 1.02, accel: 0.9, grip: 0.7 },
  { id: "blizzard", name: "Blizzard Wolf", price: null, boss: "fang", world: "glacier", ice: true, body: "#5a6b8a", accent: "#bff6ff", type: "skis", speed: 0.84, accel: 0.72, grip: 0.7 },
  // 🌾 Country Cup prize (v1.0; at the end so every older car keeps its upgrade prices)
  { id: "barnstormer", name: "Barnstormer", price: null, cup: "country", tier: 4, body: "#2fbf3a", accent: "#ffd400", type: "monster", speed: 0.18, accel: 0.22, grip: 0.18 },
  // 🌟 special cars (v1.19): one per world, earned by doing that world's own thing, each with a power (PERKS below).
  // tier: upgrade prices like the world's shop car (at the end of the list so older cars keep their prices)
  { id: "hopper", name: "Moon Hopper", price: null, world: "moon", perk: "hop", earn: { stat: "rings", goal: 500 }, tier: 9, body: "#7dff6a", accent: "#ffffff", type: "rover", speed: 0.44, accel: 0.4, grip: 0.38 },
  { id: "diver", name: "Deep Diver", price: null, world: "ocean", perk: "steady", earn: { stat: "pearls", goal: 900 }, tier: 15, body: "#ff8a00", accent: "#ffffff", type: "sub", speed: 0.62, accel: 0.52, grip: 0.52 },
  { id: "snowcat", name: "Snow Cat", price: null, world: "glacier", ice: true, perk: "studs", earn: { stat: "drifts", goal: 100 }, tier: 18, body: "#ff3d3d", accent: "#ffffff", type: "monster", speed: 0.8, accel: 0.68, grip: 0.66 },
  { id: "buggy", name: "Boost Buggy", price: null, world: "toy", toy: true, perk: "boost", earn: { stat: "loops", goal: 80 }, tier: 20, body: "#2fbf3a", accent: "#ff2bd6", type: "sport", speed: 0.98, accel: 0.84, grip: 0.7 },
  // ☁️ Cloud Kingdom cars (v1.29, at the end so every older car keeps its upgrade prices): the shop car, the Cloud Cup's
  // prize and Queen Nimbus's car, each a step above the Toy cars, like every world before
  { id: "glider", name: "Sky Glider", price: 700000, world: "cloud", toy: true, body: "#ffffff", accent: "#ff7ac8", type: "racer", speed: 1.06, accel: 0.94, grip: 0.74 },
  { id: "skyStreak", name: "Sky Streak", price: null, cup: "cloud", toy: true, body: "#8fd8ff", accent: "#ffd400", type: "galaxy", speed: 1.1, accel: 0.98, grip: 0.76 },
  { id: "stormCrown", name: "Storm Crown", price: null, boss: "nimbus", world: "cloud", toy: true, body: "#5a4a9a", accent: "#ffd400", type: "rocket", speed: 1.14, accel: 1.02, grip: 0.78 },
  // 🌟 Cloud Kingdom's special car (v1.30), earned with cloud bounces; between the Cup car and the boss car like the
  // Boost Buggy, with the Sky Glider's upgrade prices (tier 29)
  { id: "puff", name: "Cloud Puff", price: null, world: "cloud", toy: true, perk: "zoom", earn: { stat: "bounces", goal: 35 }, tier: 29, body: "#ff9ad5", accent: "#ffffff", type: "sport", speed: 1.12, accel: 0.98, grip: 0.76 },
  // 🌴 Dino Jungle cars (v1.43, at the end so every older car keeps its upgrade prices): the shop car, the Jungle Cup's
  // prize, and the special car earned with vine swings (its upgrades cost as much as the shop car's: tier 33)
  { id: "digger", name: "Dino Digger", price: 700000, world: "jungle", toy: true, body: "#ff9a3d", accent: "#2f9e44", type: "monster", speed: 1.2, accel: 1.08, grip: 0.8 },
  { id: "raptor", name: "Raptor Racer", price: null, cup: "jungle", toy: true, body: "#28c4a0", accent: "#ffd400", type: "shark", speed: 1.25, accel: 1.12, grip: 0.82 },
  { id: "jeep", name: "Jungle Jeep", price: null, world: "jungle", toy: true, perk: "mudder", earn: { stat: "swings", goal: 60 }, tier: 33, body: "#2f9e44", accent: "#ffe14d", type: "rover", speed: 1.24, accel: 1.1, grip: 0.82 },
  // 👑 King Chomp's car (v1.44): a dinosaur of its own, with spikes on the roof and a tail (dino, drawn in src/draw.js and
  // src/toy/view.js on the monster's body and big wheels). 1.27, not a full step up: at 1.3 it took every track the Jungle
  // Jeep was the best pick on, by the career's end
  { id: "chomper", name: "Chomper", price: null, boss: "chomp", world: "jungle", toy: true, body: "#c92a2a", accent: "#fff0c9", type: "monster", dino: true, speed: 1.27, accel: 1.16, grip: 0.84 },
  // 🚚 the Coin Truck itself (v1.50), won by catching it 24 times (src/chase.js): the middle of the longest wait before the Moon.
  // load: 2 of the 5 parts of a full box (src/chase-draw.js), since a full heap hid the road ahead of the player. At the end, so every older
  // car keeps its upgrade prices
  { id: "coinTruck", name: "Coin Truck", price: null, earn: { stat: "trucks", goal: 24 }, tier: 8, body: "#8a3cff", accent: "#ffd400", type: "monster", load: 2, speed: 0.3, accel: 0.3, grip: 0.28 },
];

/* 🌟 Special cars' powers (v1.19). The rules are in statsFor (src/stats.js), so the game, the sim and the career run
   share them. Each one only does something where its world has the thing it changes.
   - hop: jumps go 35% higher (Moon gaps and ramps), and a Moon landing springs it ahead (spring: seconds of KICK)
   - steady: water currents don't push it sideways, they carry it forward (ride: share of top speed, Deep Blue)
   - studs: it does not slide on ice, and a snowbank it smashes kicks it ahead (smash: seconds of KICK, Glacier Rink)
   - boost: boosters fling it 5% farther (Toy Track World)
   - zoom (v1.30): a landing from a jump or a cloud flings it like a booster (zoom: seconds of boost, Cloud Kingdom)
   - mudder (v1.43): mud never slows it, and each puddle or pool kicks it ahead (mudder: seconds of KICK, Dino Jungle). A
     first try, a kick after each vine, was worth 0.0% on two of the four tracks: a power needs a thing on every track
   KICK (src/engine.js) is 15% more top speed for a moment, on top of any boost: Turbo and boosts already run most of
   a fully upgraded race, so in v1.21 the first three powers were worth about 0% and the high jump -1.1%.
   pace: how much faster the power makes a whole race at home, measured with scripts/probes/perk.mjs (8 seeded kid
   races per track, fully upgraded). v1.23: Moon Hopper 3.0%, Deep Diver 2.9%, Snow Cat 3.2%, Boost Buggy 3.4%. The
   Best rule (src/best.js) counts it, so a Best pill stays honest.
   early: the same probe on an early garage (+3, no Lab: `node scripts/probes/perk.mjs <car> early`). A power is worth
   another amount there (2026-11-26, eight Moon tracks: Moon Hopper 4.4%, Deep Diver 3.0%, Snow Cat 3.9%, Boost Buggy
   0.9%, against 2.4%, 2.9%, 3.0% and 3.4% full), so the Best rule moves from `early` to `pace` as the Lab fills.
   v1.30 Cloud Puff: a landing that only added boost time was worth 0.2% full (a full car is boosted most of a race),
   so it kicks (KICK, like the Moon Hopper's spring) for `zoom` seconds: 2 s was worth 4.0% full and 5.0% early, 1.5 s
   3.6% and 4.3%, 1 s 3.0% and 3.5%, the middle of the other four (2.8% and 3.4% once it was made Tough). */
export const PERKS = {
  hop:    { id: "hop",    icon: "🦘", line: "Jumps high and springs ahead!", jump: 1.35, spring: 1, pace: 1.024, early: 1.044 },
  steady: { id: "steady", icon: "⚓", line: "The water pushes it faster!", ride: 0.13, pace: 1.029, early: 1.03 },
  studs:  { id: "studs",  icon: "🧊", line: "Smashes snow and zooms!", smash: 0.45, pace: 1.03, early: 1.039 },
  boost:  { id: "boost",  icon: "🚀", line: "Boosters fling it extra far!", booster: 1.05, pace: 1.034, early: 1.009 },
  zoom:   { id: "zoom",   icon: "🎈", line: "Jumps and bounces make it zoom!", zoom: 1, pace: 1.028, early: 1.034 },
  mudder: { id: "mudder", icon: "🐷", line: "Mud makes it zoom!", mudder: 1.4, pace: 1.015, early: 1.025 },
};
export const perkOf = car => PERKS[car?.perk] || null;
/* what a special car's earn counter shows: the picture of the thing to collect */
export const EARN_ICON = { rings: "⭕", pearls: "🦪", drifts: "❄️", loops: "🎢", bounces: "☁️", swings: "🪢", trucks: "🚚" };
/* trucks: the chases won, which the save keeps with the Coin Truck's level and not with the race counters */
export const earnHave = (S, car) => Math.min(car.earn.goal, (car.earn.stat === "trucks" ? S.chase?.wins : S.stats?.[car.earn.stat]) || 0);
/* the counter's words, one source for the Garage and the track list's chip (v1.20): "⭕ 137 / 500".
   v1.50: the Coin Truck's says what to do, since its Garage button has no world list beside it (a bare "16 / 24" read as nothing to do). v1.68: by its name, since the stock 🚚 was a red van and not the purple truck to catch */
export const earnLine = (S, car) => `${car.earn.stat === "trucks" ? "Coin Truck" : EARN_ICON[car.earn.stat]} ${earnHave(S, car)} / ${car.earn.goal}`;
/* the special car still to win in a world (null when there is none or it is already the player's): the track list
   shows its counter there, where the child collects (v1.20) */
export const earnCarIn = (S, world) => CARS.find(c => c.earn && c.world === world && !S.owned.includes(c.id)) || null;

/* ⚡🛞💪 Car traits (v1.16): every car is Fast, Grippy or Tough, and each one costs something. The rules are in
   statsFor (src/stats.js), so the game, the race sim and the career run all use the same numbers.
   - fast: curves push it outward more (it slides).
   - grippy: curves push it outward less.
   - tough: bumps (walls, trees, rails, puddles, snowbanks, other cars) take half as much speed, and it speeds up
     a little slower (it is heavy).
   v1.21: a car is 6% faster on a track of its own kind (track.kind below, kindBonus in physics-common.js). That
   replaced the old top speed change (Fast +3%, Grippy -2.5% everywhere). */
export const TRAITS = {
  fast:   { id: "fast",   icon: "⚡", name: "Fast",   line: "Zooms on ⚡ tracks. Slides on turns.", slide: 1.3 },
  grippy: { id: "grippy", icon: "🛞", name: "Grippy", line: "Zooms on 🛞 tracks. Turns well.", slide: 0.7 },
  tough:  { id: "tough",  icon: "💪", name: "Tough",  line: "Zooms on 💪 tracks. Slow to start.", accel: 0.88, bump: 0.5 },
};
// one trait per car, mixed along the car ladder so the next car up is often a different kind
const TRAIT_OF = {
  zippy: "fast", bolt: "grippy", monster: "tough", shark: "grippy", rocket: "fast", galaxy: "grippy",
  greenMachine: "fast", goldRush: "tough", champX: "fast", barnstormer: "tough", thunder: "tough", firetruck: "tough", patrol: "grippy",
  rover: "tough", comet: "fast", starfire: "grippy",
  sub: "tough", manta: "grippy", kraken: "fast",
  frost: "grippy", polar: "grippy", blizzard: "fast",
  toyRacer: "fast", loopLegend: "grippy", windup: "fast",
  hopper: "fast", diver: "grippy", snowcat: "tough", buggy: "tough",
  glider: "grippy", skyStreak: "fast", stormCrown: "tough", puff: "tough",
  digger: "grippy", raptor: "fast", jeep: "tough", chomper: "tough",
  coinTruck: "tough",
};
for (const c of CARS) c.trait = TRAIT_OF[c.id];
export const traitOf = car => TRAITS[car?.trait] || null;
/* 🏠 home tracks (v1.22): Earth's prize cars each have one Earth track of their own, where they get the same home
   bonus a world's cars get in their world (homeBonus in physics-common.js). They arrive with no upgrades after the
   garage's main car has many, so without it they were never the best pick anywhere (PLAN.md, M2 "Side cars have a
   place"). Each home fits the car's story and, where it can, its kind. */
const HOME_OF = { shark: "beach", greenMachine: "desert", barnstormer: "autumn", goldRush: "pirate", firetruck: "factory", patrol: "night", rocket: "fair", coinTruck: "caves" };
for (const c of CARS) if (HOME_OF[c.id]) c.home = HOME_OF[c.id];

// Opponent looks (they race with their own speeds, set by the track). says: what they shout as the rival of the
// week (src/rival-week.js).
export const RIVALS = [
  { name: "Rosie", body: "#ff3fa4", accent: "#ffffff", type: "sport", says: "Catch me if you can!" },
  { name: "Splash", body: "#14c8c8", accent: "#003b5c", type: "racer", says: "Splish splash, I'm too fast!" },
  { name: "Sunny", body: "#ffcc00", accent: "#222222", type: "racer", says: "Sunny days are racing days!" },
  { name: "Rocky", body: "#8a5a2b", accent: "#ffd27f", type: "monster", says: "Rocky rolls over everyone!" },
  { name: "Snowball", body: "#ffffff", accent: "#e8262b", type: "sport", says: "Brrr! I'm cool and quick!" },
];

/* ---------- Cups: three races, points for every place, a prize car for the winner ---------- */
export const CUPS = [
  { id: "green", name: "Green Cup", color: "#5be36a", tracks: ["sunny", "desert", "snow"], car: "greenMachine", bonus: 500 },
  { id: "gold", name: "Gold Cup", color: "#ffd400", tracks: ["candy", "lava", "space"], car: "goldRush", bonus: 1500 },
  { id: "champ", name: "Champion Cup", color: "#ff3fe5", tracks: ["desert", "lava", "space"], car: "champX", bonus: 3000, rank: 7 },
  { id: "moon", name: "Moon Cup", color: "#9fe8ff", tracks: ["crater", "moonbase", "asteroid"], car: "comet", bonus: 6000, rank: 21, world: "moon" },
  { id: "ocean", name: "Ocean Cup", color: "#14c8c8", tracks: ["kelp", "reef", "wreck"], car: "manta", bonus: 10000, rank: 26, world: "ocean" },
  { id: "toy", name: "Toy Cup", color: "#ff8a00", tracks: ["bedroom", "blocks", "kitchen"], car: "loopLegend", bonus: 25000, rank: 36, world: "toy" },
  { id: "cloud", name: "Cloud Cup", color: "#b8a6ff", tracks: ["rainbow", "bounce", "windy"], car: "skyStreak", bonus: 40000, rank: 41, world: "cloud" },
  { id: "jungle", name: "Jungle Cup", color: "#59c73f", tracks: ["vines", "stampede", "logs"], car: "raptor", bonus: 60000, rank: 46, world: "jungle" },
  { id: "country", name: "Country Cup", color: "#8fd35f", tracks: ["farm", "pirate", "river"], car: "barnstormer", bonus: 1000 },
  { id: "glacier", name: "Glacier Cup", color: "#bfefff", tracks: ["icecave", "frozenlake", "aurora"], car: "polar", bonus: 16000, rank: 31, world: "glacier" },
];
export const CUP_POINTS = [10, 8, 6, 4, 2, 1];
/* Every reward amount in one table (src/rules.js pays them; the career simulator uses the same rules) */
export const REWARDS = {
  coinBoost: 0.05,                        // per Coin Boost research level
  sparkle: 0.1,                           // clean-car bonus: 10% of the prize (at least 5)
  chestBase: trackDiff => 30 + 25 * trackDiff, luckyChests: 0.15,
  bossFirst: 5000, bossLoss: 0.5,   // bossLoss: a boss race that isn't won pays half its place's prize
  cupShare: [1, 0.6, 0.4, 0.25, 0.15, 0.15],
  rankUp: rank => 200 * rank, rankChipFrom: 5,
  gift: streak => 100 + 50 * Math.min(streak, 7),
  icecream: rank => 300 + 25 * rank, park: rank => 500 + 25 * rank,
  mission: rank => 100 + 25 * rank, missionsAll: rank => 200 + 50 * rank,
};

/* 👑 Bosses: a one-on-one race against a named rival on that world's hardest track. Beat them to win their car. */
export const BOSSES = [
  { id: "bruno", world: "earth", name: "Big Bruno", icon: "🦏", track: "space", rank: 9, car: "thunder", speed: 1.8, says: "Nobody beats Big Bruno on Space Road!", again: "I got faster. Bet you can't do it again!" },
  { id: "kraken", world: "ocean", name: "Captain Kraken", icon: "🐙", track: "trench", rank: 28, car: "kraken", speed: 2.4, says: "Eight arms on the wheel. You can't win!", again: "I'm back with a bigger engine. Blub blub!" },
  { id: "windup", world: "toy", name: "Major Wind-Up", icon: "🤖", track: "grandprix", rank: 38, car: "windup", speed: 3.55, says: "Tick-tock! I'm wound up and ready to WIN!", again: "I wound my key extra tight this time!" },
  { id: "nimbus", world: "cloud", name: "Queen Nimbus", icon: "🌧️", track: "storm", rank: 43, car: "stormCrown", speed: 3.85, says: "My sky, my rules! Hold on to your wheels!", again: "I told the wind to blow harder. Race me again!" },
  { id: "chomp", world: "jungle", name: "King Chomp", icon: "🦖", track: "volcano", rank: 48, car: "chomper", speed: 3.9, says: "ROAR! This is MY volcano! Can you catch me?", again: "I ate a big lunch. Now I am even faster!" },
  { id: "fang", world: "glacier", name: "Fang the Ice Wolf", icon: "🐺", track: "summit", rank: 33, car: "blizzard", speed: 2.9, says: "Ice is slippery... for YOU! Awooo!", again: "I sharpened my skis. Race me again!" },
  { id: "luna", world: "moon", name: "Captain Luna", icon: "👩‍🚀", track: "earthrise", rank: 23, car: "starfire", speed: 2.22, says: "The Moon is MY racetrack, kid!", again: "New rockets! Catch me if you can!" },
];
/* 👑 Boss rematches (v1.15): after a win the boss comes back for another round, 4% faster each time for 3 rounds
   (Round 2, 3 and 4), paying more each time. The first rematch win (Round 2) gives that boss's own paint. After
   Round 4 he comes back with a twist of the crazy races (v1.73, src/boss-crazy.js). `npm run sim -- boss` proves every round
   can be won. */
export const BOSS_ROUNDS = { max: 3, speed: 0.04, prize: [0, 2000, 3000, 4000] };
/* One place for "opens at Rank N" (keep in step with RANK_UNLOCKS) */
export const OPEN_RANK = { lab: 2, weather: 2, trial: 4, cups: 5, missions: 7, boss: 9, knock: 11, chase: 14 };
/* 🏙️ Main Street grows: new buildings open as you rank up. */
export const BUILDINGS = [
  { id: "bank", name: "Bank", rank: 1 },
  { id: "icecream", name: "Ice Cream", rank: 12 },
  { id: "fire", name: "Fire Station", rank: 15 },
  { id: "park", name: "Park", rank: 20 },
  { id: "carwash", name: "Car Wash", rank: 4 },
  { id: "museum", name: "Museum", rank: 8 },
];
export const buildingOpen = (S, id) => S.rank >= (BUILDINGS.find(b => b.id === id)?.rank || 99);

export const UPGRADES = [
  { id: "engine", name: "Engine", icon: "🔥", desc: "Go faster" },
  { id: "turbo",  name: "Turbo",  icon: "🚀", desc: "Boost more" },
  { id: "tires",  name: "Tires",  icon: "🛞", desc: "Fast in turns" },
  { id: "magnet", name: "Magnet", icon: "🧲", desc: "Grab coins" },
];
export const UPGRADE_COST = [300, 600, 1100, 1800, 2800];
export const UPGRADE_MAX = UPGRADE_COST.length;

// diff drives opponent speed. prize[i] = coins for finishing place i+1.
// after: the track you need to WIN to open this one (unlocks never depend on list order).
/* 🏙️ Bonus courses: always open, pay like any race, but live outside the progression (not in TRACKS, so no
   goal, cup, mission, Time Trial, trophy point or unlock ever depends on them). */
export const BONUS_TRACKS = [
  { id: "downtown", name: "Downtown", icon: "🏙️", diff: 2, laps: 2, seed: 515, theme: "downtown", world: "earth", bonus: true, layout: "blocks" },
];
export const BONUS_IDS = new Set(BONUS_TRACKS.map(t => t.id));
export const TRACKS = [
  { id: "sunny",  name: "Sunny Hills",    icon: "🌳", diff: 0,   laps: 2, seed: 11, theme: "sunny",  world: "earth" },
  { id: "beach",  name: "Beach Boardwalk", icon: "🏖️", diff: 0.6, laps: 2, seed: 83, theme: "beach",  world: "earth", after: "sunny" },
  { id: "farm",   name: "Farm Fields",    icon: "🚜", diff: 0.8, laps: 2, seed: 241, theme: "farm",   world: "earth", after: "beach" },
  { id: "desert", name: "Desert Dash",    icon: "🌵", diff: 1,   laps: 2, seed: 23, theme: "desert", world: "earth", after: "beach" },
  { id: "fair",   name: "County Fair",    icon: "🎢", diff: 1.25, laps: 2, seed: 271, theme: "fair", world: "earth", after: "farm" },
  { id: "pirate", name: "Pirate Port",    icon: "🏴‍☠️", diff: 1.5, laps: 2, seed: 251, theme: "pirate", world: "earth", after: "desert" },
  { id: "snow",   name: "Snowy Peaks",    icon: "⛄", diff: 2,   laps: 2, seed: 37, theme: "snow",   world: "earth", after: "desert" },
  { id: "haunted", name: "Haunted Hill",  icon: "🦇", diff: 2.25, laps: 2, seed: 277, theme: "haunted", world: "earth", season: { from: [10, 1], to: [11, 15], icon: "🍂", when: "fall" } },
  { id: "autumn", name: "Autumn Forest",  icon: "🍂", diff: 2.5, laps: 2, seed: 97, theme: "autumn", world: "earth", after: "snow" },
  { id: "river",  name: "Piqua River Run", icon: "🛶", diff: 2.8, laps: 2, seed: 263, theme: "river",  world: "earth", after: "autumn" },
  { id: "candy",  name: "Candy Land",     icon: "🍭", diff: 3,   laps: 2, seed: 41, theme: "candy",  world: "earth", after: "snow" },
  { id: "night",  name: "Piqua Night Lights", icon: "🌃", diff: 3.4, laps: 2, seed: 313, theme: "night", world: "earth", after: "candy" },
  { id: "factory", name: "Robot Factory", icon: "🤖", diff: 3.7, laps: 2, seed: 281, theme: "factory", world: "earth", after: "night" },
  { id: "lava",   name: "Lava Mountain",  icon: "🌋", diff: 4,   laps: 2, seed: 59, theme: "lava",   world: "earth", after: "candy" },
  { id: "caves",  name: "Crystal Caves",  icon: "✨", diff: 4.5, laps: 2, seed: 283, theme: "caves", world: "earth", after: "lava" },
  { id: "space",  name: "Space Road",     icon: "🪐", diff: 5,   laps: 2, seed: 67, theme: "space",  world: "earth", after: "lava" },
  { id: "crater",   name: "Crater Hop",     icon: "🌑", diff: 7.4, laps: 2, seed: 101, theme: "moon", world: "moon" },
  // 🌙 v1.24: four more Moon tracks, each with one new thing to see, between the first four in difficulty. Each opens
  // with a win on the Moon track just below it, so the Cup, Captain Luna and the old chain stay as they were.
  // v1.51: and from a rank of its own (rank), one for each rank the Moon lasts. A player comes here with a garage that wins them all, and saw
  // all eight in two days and then nothing new for two weeks
  { id: "meteor",   name: "Meteor Shower",  icon: "🌠", diff: 7.55, laps: 2, seed: 103, theme: "moon", world: "moon", after: "crater", rank: 22, stars: true },
  { id: "moonbase", name: "Moonbase Loop",  icon: "🛰️", diff: 7.7, laps: 2, seed: 113, theme: "moon", world: "moon", after: "crater" },
  { id: "launch",   name: "Rocket Launch",  icon: "🚀", diff: 7.85, laps: 2, seed: 109, theme: "moon", world: "moon", after: "moonbase", rank: 23, rockets: true },
  { id: "asteroid", name: "Asteroid Alley", icon: "☄️", diff: 8.0, laps: 2, seed: 127, theme: "moon", world: "moon", after: "moonbase" },
  { id: "bigcrater", name: "Big Crater Jump", icon: "🕳️", diff: 8.15, laps: 2, seed: 137, theme: "moon", world: "moon", after: "asteroid", rank: 24, bigJump: true },
  { id: "earthrise", name: "Earthrise Run", icon: "🌍", diff: 8.3, laps: 2, seed: 131, theme: "moon", world: "moon", after: "asteroid" },
  { id: "darkside", name: "Dark Side Dash", icon: "🔦", diff: 8.45, laps: 2, seed: 139, theme: "moondark", world: "moon", after: "earthrise", rank: 25 },
  { id: "kelp",   name: "Kelp Forest",    icon: "🌿", diff: 8.6, laps: 2, seed: 149, theme: "ocean", world: "ocean" },
  // 🌊 v1.25: four more Ocean tracks, each with one new thing to see, between the first four in difficulty (and one
  // after Deep Trench). Each opens with a win on the Ocean track just below it, so the Cup, Captain Kraken and the old
  // chain stay as they were.
  { id: "sunken", name: "Sunken Ship",    icon: "🚢", diff: 8.75, laps: 2, seed: 151, theme: "ocean", world: "ocean", after: "kelp", shipTunnels: true },
  { id: "reef",   name: "Coral Reef",     icon: "🐠", diff: 8.9, laps: 2, seed: 157, theme: "ocean", world: "ocean", after: "kelp" },
  { id: "whirlpool", name: "Whirlpool Way", icon: "🌀", diff: 9.05, laps: 2, seed: 167, theme: "ocean", world: "ocean", after: "reef", whirls: true },
  { id: "wreck",  name: "Shipwreck Bay",  icon: "⚓", diff: 9.2, laps: 2, seed: 163, theme: "ocean", world: "ocean", after: "reef" },
  { id: "turtles", name: "Turtle Cove",   icon: "🐢", diff: 9.35, laps: 2, seed: 179, theme: "ocean", world: "ocean", after: "wreck", turtles: true },
  { id: "trench", name: "Deep Trench",    icon: "🐋", diff: 9.5, laps: 2, seed: 173, theme: "ocean", world: "ocean", after: "wreck" },
  { id: "midnight", name: "Midnight Zone", icon: "🦑", diff: 9.65, laps: 2, seed: 199, theme: "oceandark", world: "ocean", after: "trench" },
  { id: "icecave",    name: "Ice Cave",       icon: "🧊", diff: 10.9, laps: 2, seed: 181, theme: "glacier", world: "glacier" },
  // 🧊 v1.26: four more Glacier tracks, each with one new thing to see, between the first four in difficulty (and one
  // after Glacier Summit). Each opens with a win on the Glacier track just below it, so the Cup, Fang and the old chain
  // stay as they were.
  { id: "icebridge",  name: "Ice Bridge",     icon: "🌉", diff: 11.05, laps: 2, seed: 233, theme: "glacier", world: "glacier", after: "icecave", bridges: true },
  { id: "frozenlake", name: "Frozen Lake",    icon: "⛸️", diff: 11.2, laps: 2, seed: 191, theme: "glacier", world: "glacier", after: "icecave" },
  { id: "snowball",   name: "Snowball Roll",  icon: "⛄", diff: 11.35, laps: 2, seed: 239, theme: "glacier", world: "glacier", after: "frozenlake", snowballs: true },
  { id: "aurora",     name: "Aurora Pass",    icon: "🌌", diff: 11.5, laps: 2, seed: 193, theme: "glacier", world: "glacier", after: "frozenlake" },
  { id: "penguins",   name: "Penguin Slide",  icon: "🐧", diff: 11.65, laps: 2, seed: 257, theme: "glacier", world: "glacier", after: "aurora", penguins: true },
  { id: "bedroom",   name: "Bedroom Loop",        icon: "🛏️", diff: 12.2, laps: 2, seed: 211, theme: "toy", world: "toy", pal: ["#ff7a1a", "#ff9b45"] },
  // 🧸 v1.27: four more Toy tracks, each with one new thing, between the first four in difficulty (and one after the
  // Grand Prix). Each opens with a win on the Toy track just below it, so the Toy Cup, Major Wind-Up and the old chain
  // stay as they were.
  { id: "double",    name: "Double Loop",         icon: "🎢", diff: 12.35, laps: 2, seed: 293, theme: "toy", world: "toy", after: "bedroom", pal: ["#ff3fa4", "#ff7cc4"], double: true },
  { id: "blocks",    name: "Block Tower Run",     icon: "🧱", diff: 12.5, laps: 2, seed: 223, theme: "toy", world: "toy", after: "bedroom", pal: ["#1f8cff", "#52aeff"] },
  { id: "toybox",    name: "Toy Box Jump",        icon: "📦", diff: 12.65, laps: 2, seed: 305, theme: "toy", world: "toy", after: "blocks", pal: ["#ffb000", "#ffcb45"], bigJump: true },
  { id: "kitchen",   name: "Cookie Jar Dash",     icon: "🍪", diff: 12.8, laps: 2, seed: 227, theme: "toy", world: "toy", after: "blocks", pal: ["#2fbf3a", "#5bd865"] },
  { id: "choochoo",  name: "Choo-Choo Chase",     icon: "🚆", diff: 12.95, laps: 2, seed: 311, theme: "toy", world: "toy", after: "kitchen", pal: ["#e8262b", "#ff5a5e"], train: true },
  { id: "grandprix", name: "Playroom Grand Prix", icon: "🏁", diff: 13.1, laps: 2, seed: 229, theme: "toy", world: "toy", after: "kitchen", pal: ["#a63cff", "#c070ff"] },
  { id: "bedtime",   name: "Bedtime Dash",        icon: "💤", diff: 13.25, laps: 2, seed: 317, theme: "toy", world: "toy", after: "grandprix", pal: ["#12c9b8", "#4fe3d4"], night: true },
  // ☁️ v1.29 Cloud Kingdom (3D, src/toy): a step above Bedtime Dash, each track with its one new thing. Rainbow Bridge's
  // rainbow stretches speed up a car that stays on the rainbow, Cloud Bounce's clouds throw the car up, Windy Heights'
  // wind pushes it sideways, and Whirlwind Way has all three with gusts.
  { id: "rainbow",   name: "Rainbow Bridge",      icon: "🌟", diff: 13.4, laps: 2, seed: 331, theme: "cloud", world: "cloud", pal: ["#ff5fa8", "#ff8cc4"], rainbow: true },
  { id: "bounce",    name: "Cloud Bounce",        icon: "🎈", diff: 13.55, laps: 2, seed: 337, theme: "cloud", world: "cloud", after: "rainbow", pal: ["#ff7a59", "#ff9b80"], clouds: true },   // coral: a blue road read as the sky around it
  { id: "windy",     name: "Windy Heights",       icon: "💨", diff: 13.7, laps: 2, seed: 347, theme: "cloud", world: "cloud", after: "bounce", pal: ["#2fbf8a", "#5bd8a8"], wind: true },
  { id: "storm",     name: "Whirlwind Way",       icon: "🌀", diff: 13.85, laps: 2, seed: 353, theme: "cloud", world: "cloud", after: "windy", pal: ["#7a5cff", "#9d86ff"], rainbow: true, clouds: true, wind: true, gusts: true },
  // 🦕 M8 Dino Jungle (3D, hidden while its world carries soon): puddles in one lane, and vines that swing a car over a pool
  { id: "vines",     name: "Vine Swing",          icon: "🪢", diff: 15.2, laps: 2, seed: 359, theme: "jungle", world: "jungle", pal: ["#e0a63c", "#eab95a"], mud: true, vines: true },
  // v1.43: small dinosaurs run beside the road on Dino Stampede, Log Bridge's logs make the road narrow over a river, and
  // Volcano Night has all of it in the dark, under a volcano that throws lava
  { id: "stampede",  name: "Dino Stampede",       icon: "👣", diff: 16, laps: 2, seed: 367, theme: "jungle", world: "jungle", after: "vines", pal: ["#e2703a", "#f08a55"], mud: true, mudN: 5, vines: true, vineN: 1, herd: true },
  { id: "logs",      name: "Log Bridge",          icon: "🪵", diff: 17, laps: 2, seed: 373, theme: "jungle", world: "jungle", after: "stampede", pal: ["#d9b26a", "#e6c587"], mud: true, mudN: 3, vines: true, vineN: 1, logs: 3 },
  { id: "volcano",   name: "Volcano Night",       icon: "🗻", diff: 17.6, laps: 2, seed: 379, theme: "junglenight", world: "jungle", after: "logs", pal: ["#b04a8a", "#cc6aa6"], mud: true, mudN: 3, vines: true, vineN: 2, logs: 1, herd: true, night: true, volcano: true },
  { id: "summit",     name: "Glacier Summit", icon: "🏔️", diff: 11.8, laps: 2, seed: 197, theme: "glacier", world: "glacier", after: "aurora" },
  { id: "snowstorm",  name: "Snowstorm Run",  icon: "🌨️", diff: 11.95, laps: 2, seed: 269, theme: "glacierstorm", world: "glacier", after: "summit" },
];
/* ⚡🛞💪 track kinds (v1.21): each track is a Fast, a Grippy or a Tough track, and a car of that trait is 6% faster
   there (kindBonus in physics-common.js). Picked from what each trait does on the track's own road
   (scripts/probes/kinds.mjs), then shared out so every world has more than one kind and, at the end of the game, no
   car is the best on more than a third of the tracks (scripts/probes/endgame.mjs). */
const KIND_OF = {
  desert: "fast", farm: "fast", candy: "fast", snow: "fast", fair: "fast",
  beach: "grippy", river: "grippy", night: "grippy", lava: "grippy", space: "grippy",
  sunny: "tough", pirate: "tough", haunted: "tough", autumn: "tough", factory: "tough", caves: "tough",
  moonbase: "fast", asteroid: "fast", earthrise: "grippy", crater: "tough",
  meteor: "grippy", launch: "fast", bigcrater: "tough", darkside: "grippy",
  trench: "fast", kelp: "grippy", reef: "grippy", wreck: "tough",
  sunken: "grippy", whirlpool: "tough", turtles: "fast", midnight: "grippy",
  frozenlake: "fast", aurora: "grippy", icecave: "tough", summit: "tough",
  icebridge: "grippy", snowball: "tough", penguins: "fast", snowstorm: "grippy",
  grandprix: "fast", bedroom: "grippy", blocks: "tough", kitchen: "tough",
  double: "fast", toybox: "fast", choochoo: "fast", bedtime: "grippy",
  rainbow: "fast", bounce: "tough", windy: "grippy", storm: "tough",
  vines: "tough", stampede: "fast", logs: "grippy", volcano: "tough",
};
for (const t of TRACKS) t.kind = KIND_OF[t.id];
// A track opens when the one before it is WON (1st place) on Normal or Hard. Easy is for practice and coins,
// unless Easy is the hardest level the player can pick right now (a grown-up allows only Easy, or allows Easy and
// Hard while Hard is still rank-locked): then Easy wins count too, or nothing could ever open.
// Once open, a track stays open (S.opened, kept by keepOpens in rules.js), and a track already raced on stays open,
// so older saves never lose a track.
// 🍂 Seasonal tracks (season: { from: [month, day], to: [month, day] }) open when the game is played inside their
// window on the calendar, any year, and then stay open for good. Nothing else ever depends on them (no cup, goal or
// unlock chain), so a player who has not met the season yet is never stuck.
export const playableDiffs = S => {
  const want = S.parent?.diffs, L = DIFFS.filter(d => (!Array.isArray(want) || want.includes(d.id)) && (!d.rank || (S.rank || 0) >= d.rank)).map(d => d.id);
  return L.length ? L : ["normal"];
};
export const easyCounts = S => { const L = playableDiffs(S); return !L.includes("normal") && !L.includes("hard"); };
export const inSeason = (season, date = new Date()) => {
  const md = (date.getMonth() + 1) * 100 + date.getDate(), a = season.from[0] * 100 + season.from[1], b = season.to[0] * 100 + season.to[1];
  return a <= b ? md >= a && md <= b : md >= a || md <= b;   // a window may wrap past New Year
};
const wonBefore = (S, t) => !t.after || S.bestD[t.after + ":normal"] === 1 || S.bestD[t.after + ":hard"] === 1 || (easyCounts(S) && S.bestD[t.after + ":easy"] === 1);
export const trackOpen = (S, t) => (t.world === "earth" || worldOpen(S, t.world)) && (!!S.opened?.[t.id] || !!S.best[t.id] || (!t.season && S.rank >= (t.rank || 0) && wonBefore(S, t)));
/* v1.51 the rank a locked track still waits for, once the win it needs is there (0: it waits for something else, or is open) */
export const rankWait = (S, t) => !trackOpen(S, t) && worldOpen(S, t.world) && !t.season && wonBefore(S, t) && S.rank < (t.rank || 0) ? t.rank : 0;
/* the one locked track of a world the track list shows: one a win opens now, before one that waits for a rank */
export const nextLockedIn = (S, world) => { const L = TRACKS.filter(t => t.world === world && !t.season && !trackOpen(S, t)); return L.find(t => !rankWait(S, t) && S.rank >= (t.rank || 0)) || L.find(t => rankWait(S, t)) || L[0] || null; };
/* A world opens at its rank once its World Kit research is done (Earth is always open). */
export const worldOpen = (S, id) => { const w = WORLDS.find(x => x.id === id); return !!w && !(DEVICE.no3d && w.nextGen) && (!w.rank || (S.rank >= w.rank && (!w.kit || (S.research?.[w.kit] || 0) >= 1))); };
/* 🧸 v1.28.1 A device that cannot show 3D (no WebGL at all, or even the simplest 3D look kept crashing): the 3D
   worlds (nextGen) and everything only they give, their tracks, cars, goals, research, cup, boss and rank unlocks,
   are hidden, and the rank cap stops at the first 3D world's rank, so no gauge ever waits on a world the device cannot
   show. Set by main.js when it finds out (and by the career run's CAREER_NO3D=1), never by a race. */
export const DEVICE = { no3d: false };
/* a 3D world's track (Toy Track World, Cloud Kingdom) races on the 3D engine (src/toy) */
export const is3d = t => !!t && !!WORLDS.find(w => w.id === t.world)?.nextGen;
export const worldShown = w => !!w && !w.soon && !(DEVICE.no3d && w.nextGen);
// a track, car, cup, boss, goal, research or rank unlock: shown unless its world is hidden (a cup's car by the cup's world)
export const shown = x => worldShown(WORLDS.find(w => w.id === (x.world || (x.cup && CUPS.find(c => c.id === x.cup)?.world) || "earth")));
// v1.29: the cap stops at the rank of the first world this device does not show (a 3D world with no 3D, or one still
// coming soon), so no gauge waits on a hidden world
export const rankCap = () => Math.min(RANK_CAP, ...WORLDS.filter(w => w.rank && !worldShown(w)).map(w => w.rank));
export const rankUnlock = r => { const u = RANK_UNLOCKS[r]; return u && shown(u) ? u : null; };

/* Worlds and their physics. Earth is today's game; other worlds change how cars move. */
export const WORLDS = [
  { id: "earth", name: "Earth", icon: "🌍" },
  { id: "moon", name: "Moon Base", icon: "🌙", rank: 20, kit: "moonTires" },
  { id: "ocean", name: "Deep Blue", icon: "🌊", rank: 25, kit: "snorkel" },
  { id: "glacier", name: "Glacier Rink", icon: "🧊", rank: 30, kit: "iceStuds" },
  { id: "toy", name: "Toy Track World", icon: "🧸", rank: 35, kit: "shrinkRay", nextGen: true },
  // ☁️ v1.29: Cloud Kingdom, the second 3D world (a world still being built carries soon: true, which hides it and stops
  // the rank cap at its rank)
  { id: "cloud", name: "Cloud Kingdom", icon: "☁️", rank: 40, kit: "skyBalloon", nextGen: true },
  // 🌴 v1.43: Dino Jungle, the third 3D world
  { id: "jungle", name: "Dino Jungle", icon: "🌴", rank: 45, kit: "mudTires", nextGen: true },
];
// gravity: jump arc, top/accel: speed through the medium, grip: how well cars hold curves, air: steering in the air
export const PHYSICS = {
  earth: { gravity: 1, top: 1, accel: 1, grip: 1, air: 0.6 },
  moon: { gravity: 0.32, top: 1, accel: 1, grip: 0.85, air: 1.1, gaps: true, rings: true },
  // underwater: heavy water slows everything and makes speeding up hard; currents push you sideways; bubble vents float you up
  ocean: { gravity: 0.5, top: 0.9, accel: 0.5, grip: 0.95, air: 0.9, water: true, currents: true, vents: true },
  // on ice: cars slide (steering changes where you're going, not where you are), curves push harder,
  // drift into a curve for a DRIFT BOOST, and soft snowbanks sit in one lane
  // 🧸 Next Gen: a real 3D engine (src/toy). rival scales the rivals' speed on plastic track.
  toy: { gravity: 1, top: 1, accel: 1, grip: 1, air: 0.6, toy: true, rival: 1.0 },   // rival 1.04 -> 1.0 in v1.11: the Toy Racer is no longer required on Normal
  // ☁️ v1.29 Cloud Kingdom: the same 3D engine, with rainbows, bouncy clouds and wind (RAINBOW, CLOUD and WIND in src/toy/track.js)
  // rival 1.1 (v1.29): a Cloud track has one loop and one jump (rivals never slow in loops, the player does), so at 1.0
  // hands-off driving placed 3rd and 4th on Cloud Bounce and Windy Heights; at 1.1 it is last on all four
  cloud: { gravity: 1, top: 1, accel: 1, grip: 1, air: 0.6, toy: true, rival: 1.1, sky: true },
  // 🌴 v1.43 Dino Jungle: the 3D engine with mud, vines and log bridges (MUD, VINE and LOGS in src/toy/track.js)
  // rivalAcc 2: rivals speed up twice as fast as in the other 3D worlds. At 1 they were still speeding up when a 25 second
  // race ended, so a track's difficulty past 14 changed nothing (scripts/probes/jungle-diff.mjs: 12 wins of 12 from 15 to 19)
  jungle: { gravity: 1, top: 1, accel: 1, grip: 1, air: 0.6, toy: true, rival: 1.1, rivalAcc: 2, wild: true },
  glacier: { gravity: 0.9, top: 1, accel: 0.8, grip: 0.7, air: 0.7, ice: true, drift: true, snowbanks: true },
};
// Difficulty: Carter picks per race. Harder pays more and earns more trophy points.
export const DIFFS = [
  { id: "easy", name: "Easy", icon: "🐢", pay: 0.75, rival: 0.9, assist: 1 },
  { id: "normal", name: "Normal", icon: "🚗", pay: 1, rival: 1, assist: 0 },
  { id: "hard", name: "Hard", icon: "🔥", pay: 1.5, rival: 1.07, assist: 0, rank: 3 },
];
export const diffOf = id => DIFFS.find(d => d.id === id) || DIFFS[1];
export const prizeFor = (track, place, diff = "normal") => {
  const top = 150 + track.diff * 120;
  return Math.round(top * diffOf(diff).pay * [1, 0.6, 0.4, 0.25, 0.15, 0.15][place - 1] / 5) * 5;
};
// Upgrades on fancier cars cost a little more.
export const upgradeCost = (carId, lvl, pitCrew = 0) => {
  const car = CARS.find(c => c.id === carId), i = car?.tier ?? Math.max(0, CARS.indexOf(car));
  return Math.round(UPGRADE_COST[lvl] * (1 + 0.4 * i) * (1 - 0.03 * pitCrew) / 10) * 10;
};

export const THEMES = {
  sunny:  { sky: ["#4fb6ff", "#bfe9ff"], hills: ["#5cc46a", "#3fa553"], grass: ["#5fd068", "#4dbd57"], rumble: ["#ffffff", "#e8262b"], road: ["#6b6f78", "#656972"], lane: "#ffffff", sun: "#fff59a", sprites: ["tree", "tree", "bush", "flower"], clouds: true, city: "#a9cbe8" },
  desert: { sky: ["#ffb14d", "#ffe7a8"], hills: ["#e09a52", "#c97f3b"], grass: ["#f2cf86", "#e8c274"], rumble: ["#ffffff", "#ff7a00"], road: ["#8a7561", "#826d59"], lane: "#fff4d6", sun: "#fff3c4", sprites: ["cactus", "cactus", "rock", "palm"], clouds: false, mesas: "#d98a4a", tunnels: "rock" },
  snow:   { sky: ["#7fb2e6", "#e6f3ff"], snow: true, hills: ["#ffffff", "#d6e6f5"], grass: ["#f4f9ff", "#e3eef9"], rumble: ["#1f6fff", "#ffffff"], road: ["#5d6a7a", "#576474"], lane: "#ffffff", sun: "#ffffff", sprites: ["pine", "pine", "snowman"], clouds: true, mountains: "#9db8d6", tunnels: "ice" },
  candy:  { sky: ["#ff8ad8", "#ffd6f3"], hills: ["#b46cff", "#9a4cf2"], grass: ["#7ef2c8", "#6ee3b8"], rumble: ["#ffffff", "#ff3fa4"], road: ["#c18bd6", "#b882cc"], lane: "#ffffff", sun: "#fffbe0", sprites: ["lollipop", "lollipop", "candycane", "cupcake"], clouds: true },
  lava:   { sky: ["#3a0b0b", "#ff6a2a"], haze: "#5e2418", hills: ["#5a1d12", "#3e130c"], grass: ["#4a2a22", "#402219"], rumble: ["#ffd400", "#222222"], road: ["#2c2c30", "#28282c"], lane: "#ffb000", sun: "#ffcf4d", sprites: ["volcanorock", "lavaflame", "volcanorock"], clouds: false, mountains: "#2a0f0b", tunnels: "cave" },
  beach:  { sky: ["#38b6ff", "#c9f1ff"], hills: ["#2fa8ff", "#1f8ad6"], grass: ["#f7e08a", "#efd57a"], rumble: ["#ffffff", "#2fa8ff"], road: ["#a87a4f", "#9c7046"], lane: "#fff4d6", sun: "#fff7b0", sprites: ["palm", "umbrella", "sandcastle", "surfboard"], clouds: true },
  autumn: { sky: ["#ff6a5f", "#ffc27b"], sunY: 0.62, mountains: "#8a4a6a", hills: ["#c9572b", "#a8431f"], grass: ["#d98c3a", "#cf8233"], rumble: ["#ffffff", "#b3261e"], road: ["#6b5a50", "#655448"], lane: "#ffe9c0", sun: "#fff0c8", sprites: ["autumnTree", "autumnTree", "pumpkin", "hay", "mushroom"], clouds: true },
  moon:   { sky: ["#02030f", "#1a2550"], hills: ["#6a7080", "#4f5565"], grass: ["#8f95a3", "#868c9a"], rumble: ["#3cf2ff", "#2a2f3a"], road: ["#3d4250", "#3a3f4c"], lane: "#3cf2ff", sun: "#fff8e0", sprites: ["moonrock", "crater", "dish", "moonrock", "dome", "crater"], clouds: false, stars: true, earth: true, detail: 2 },
  // 🔦 v1.24: the Moon's dark side. No sun and no Earth in the sky, so the headlights and the lamps light the way
  moondark: { sky: ["#000003", "#050816"], hills: ["#1b1e26", "#15171e"], grass: ["#252832", "#21242d"], rumble: ["#3cf2ff", "#111318"], road: ["#1e2129", "#1b1e26"], lane: "#3cf2ff", sun: "#c8d0ff", noSun: true, sprites: ["moonrock", "crater", "dome", "moonrock", "dish", "crater"], clouds: false, stars: true, lights: true, detail: 2 },
  // 🦑 v1.25: the Midnight Zone, deep under the sea. No light from the surface, so the headlights and the lamps light the
  // way past glowing jellyfish
  oceandark: { sky: ["#000610", "#03203a"], hills: ["#06303a", "#04232c"], grass: ["#4a4636", "#433f30"], rumble: ["#bff6ff", "#ff3fa4"], road: ["#1f2f3a", "#1c2b35"], lane: "#bff6ff", sun: "#d9fbff", sprites: ["jelly", "anemone", "jelly", "kelp", "jelly", "shellrock"], clouds: false, water: true, deep: true, lights: true, detail: 3 },
  ocean:  { sky: ["#062a4f", "#1b8fb8"], hills: ["#0f5d6e", "#0b4656"], grass: ["#d8c08a", "#cdb47c"], rumble: ["#ffffff", "#ff7a59"], road: ["#3a5566", "#36505f"], lane: "#bff6ff", sun: "#d9fbff", sprites: ["kelp", "coral", "kelp", "shellrock", "coral", "jelly", "treasure", "anemone"], clouds: false, water: true, detail: 3 },
  glacier: { sky: ["#0a1a4a", "#6aa8e8"], hills: ["#eef8ff", "#a9cdec"], grass: ["#f4faff", "#eaf4fc"], rumble: ["#2fa8ff", "#ffffff"], road: ["#a6d8f2", "#a0d2ec"], lane: "#3b7fc4", sun: "#e8fbff", sprites: ["icepine", "icecrystal", "igloo", "icepine", "penguin", "snowfort", "icecrystal", "icepine"], clouds: false, aurora: true, ice: true, snow: true, detail: 4 },
  // 🌨️ v1.26: Snowstorm Run. A gray sky with no sun and no northern lights, thick snow blowing sideways and a white
  // haze, so the headlights and the lamps come on
  glacierstorm: { sky: ["#5d6a7e", "#c3ccd8"], hills: ["#e6edf4", "#b9c6d4"], grass: ["#eef3f8", "#e4ebf2"], rumble: ["#2fa8ff", "#ffffff"], road: ["#9cc2da", "#97bcd4"], lane: "#3b7fc4", sun: "#e8fbff", noSun: true, haze: "#e9eef4", sprites: ["icepine", "snowfort", "icepine", "igloo", "icepine", "icecrystal"], clouds: false, ice: true, snow: true, storm: true, lights: true, detail: 4 },
  // grass lavender, not white: the track card's lower half is grass, and a white one hid the white track name
  cloud:  { sky: ["#8fd0ff", "#fdf0ff"], hills: ["#ffffff", "#f3f0ff"], grass: ["#b9a6f2", "#b09cec"], rumble: ["#ff5fa8", "#ffffff"], road: ["#b8a6ff", "#b8a6ff"], lane: "#ffffff", sun: "#fffbe6", sprites: ["bush"], clouds: true },
  jungle: { sky: ["#7fd8f0", "#d8f8e8"], hills: ["#2f9e44", "#24803a"], grass: ["#6cc94f", "#5fbb45"], rumble: ["#ffd400", "#ffffff"], road: ["#e0a63c", "#e0a63c"], lane: "#ffffff", sun: "#fffbe6", sprites: ["bush"], clouds: true },
  // 🗻 v1.43 Volcano Night's card (its race picture is src/toy/jungle-view.js)
  junglenight: { sky: ["#2a2358", "#6a3a7a"], hills: ["#1b4a2c", "#153a22"], grass: ["#1f5a30", "#1a4d29"], rumble: ["#ffd400", "#ffffff"], road: ["#b04a8a", "#b04a8a"], lane: "#ffffff", sun: "#ffb52e", sprites: ["bush"], clouds: false, stars: true },
  toy:    { sky: ["#bfe4ff", "#e8f6ff"], hills: ["#ffffff", "#ffffff"], grass: ["#d9a066", "#cf9459"], rumble: ["#ff7a1a", "#ffffff"], road: ["#ff7a1a", "#ff7a1a"], lane: "#ffffff", sun: "#fffbe6", sprites: ["bush"], clouds: false },
  farm:   { sky: ["#5ec2ff", "#d6f0ff"], hills: ["#7bc95a", "#5aa846"], grass: ["#8fd35f", "#80c552"], rumble: ["#ffffff", "#c0392b"], road: ["#727680", "#6b6f78"], lane: "#ffffff", sun: "#fff59a", sprites: ["barn", "hay", "cow", "windmill", "corn", "corn", "cow", "tree"], clouds: true },
  pirate: { sky: ["#ff9a5a", "#ffe0a8"], hills: ["#2f9fd8", "#1f7fb8"], grass: ["#f2d98a", "#e8cd7a"], rumble: ["#ffffff", "#2b2b33"], road: ["#9c7a55", "#92704b"], lane: "#fff4d6", sun: "#fff1b0", sprites: ["palm", "pirateship", "barrel", "parrot", "cannon", "treasure", "palm", "barrel"], clouds: true },
  river:  { sky: ["#6fc0ff", "#d8f2ff"], hills: ["#4fae5a", "#3d9a4a"], grass: ["#6cc970", "#60bd64"], rumble: ["#ffffff", "#1d6fb8"], road: ["#6b6f78", "#656972"], lane: "#ffffff", sun: "#fff59a", sprites: ["tree", "cattail", "duck", "canoe", "coveredbridge", "bush", "cattail", "tree"], clouds: true, river: true },
  downtown: { sky: ["#7fb6e6", "#d8ecff"], hills: ["#9aa6b8", "#8794a8"], grass: ["#b9bcc4", "#adb1ba"], rumble: ["#ffffff", "#8f96a3"], road: ["#4a4e57", "#464a53"], lane: "#ffffff", sun: "#fff7c0", sprites: ["building", "shop", "shop", "building", "house", "trafficlight"], clouds: true, city: "#8592ab" },
  night:  { sky: ["#05081f", "#25306a"], hills: ["#1b2344", "#141a36"], grass: ["#1d3328", "#182b22"], rumble: ["#ffd400", "#2c2f3a"], road: ["#3a3e4c", "#363a47"], lane: "#ffe680", sun: "#f3f0d2", sprites: ["shop", "lamp", "tree", "shop", "house"], clouds: false, stars: true, city: "#121733", night: true, tunnels: "brick" },
  // v1.9
  fair:    { sky: ["#45b0ff", "#c8ecff"], hills: ["#62c46a", "#48a957"], grass: ["#7fd36a", "#72c65e"], rumble: ["#ffffff", "#ff3d8a"], road: ["#6f7380", "#696d7a"], lane: "#ffffff", sun: "#fff59a", sprites: ["tent", "balloons", "cottoncandy", "tree", "balloons", "hay", "tent", "flower"], clouds: true, fair: true },
  haunted: { sky: ["#1e0f3a", "#7a3f9e"], sunY: 0.3, mountains: "#2a1840", hills: ["#3a2a52", "#2c1f42"], grass: ["#3d4a3a", "#354232"], rumble: ["#ff8a00", "#1a1424"], road: ["#3e3a48", "#3a3644"], lane: "#ffb000", sun: "#fff2c8", sprites: ["spookytree", "jackolantern", "ghost", "hauntedhouse", "spookytree", "pumpkin", "ghost", "jackolantern"], clouds: false, stars: true, haunted: true, lights: true },
  factory: { sky: ["#ff8a4a", "#ffd9a0"], sunY: 0.55, hills: ["#7a7470", "#66605c"], grass: ["#a9a49c", "#9f9a92"], rumble: ["#ffd400", "#222222"], road: ["#55565c", "#505157"], lane: "#ffd400", sun: "#fff0c0", sprites: ["gear", "robot", "crate", "smokestack", "crate", "gear", "robot", "crate"], clouds: false, factory: "#5a4f4c", tunnels: "brick" },
  caves:   { sky: ["#0a0518", "#3a2470"], haze: "#2a1f4a", mountains: "#1e1438", hills: ["#2e2050", "#241840"], grass: ["#3a2d5a", "#33274f"], rumble: ["#3cf2ff", "#ff3fe5"], road: ["#2c2838", "#292535"], lane: "#3cf2ff", sun: "#ffffff", sprites: ["crystal", "stalagmite", "glowshroom", "minecart", "crystal", "glowshroom", "stalagmite", "crystal"], clouds: false, cave: true, tunnels: "crystal" },
  space:  { sky: ["#05021a", "#2a1460"], hills: ["#3b1f8a", "#2a1566"], grass: ["#10062e", "#180a40"], rumble: ["#3cf2ff", "#ff3fe5"], road: ["#1b1440", "#17113a"], lane: "#3cf2ff", sun: "#ffe8ff", sprites: ["planet", "crystal", "ufo"], clouds: false, stars: true },
};


// Paint is bought once and can go on any car. color null = the car's own color.
export const PAINTS = [
  { id: "stock", name: "Original", color: null, price: 0 },
  { id: "red", name: "Red", color: "#e8262b", price: 100 },
  { id: "blue", name: "Blue", color: "#1f6fff", price: 100 },
  { id: "green", name: "Green", color: "#2fbf3a", price: 100 },
  { id: "yellow", name: "Yellow", color: "#ffd400", price: 150 },
  { id: "pink", name: "Pink", color: "#ff5fc8", price: 150 },
  { id: "purple", name: "Purple", color: "#8a3cff", price: 150 },
  { id: "orange", name: "Orange", color: "#ff8a00", price: 150 },
  { id: "black", name: "Black", color: "#2a2a33", price: 250 },
  { id: "white", name: "White", color: "#f4f4f4", price: 250 },
  { id: "chrome", name: "Chrome", color: "#c9d6e3", price: 500, shiny: true },
  { id: "gold", name: "Gold", color: "#f5b301", price: 800, shiny: true },
  { id: "rainbow", name: "Rainbow", color: "#ff3fa4", price: 1200, rainbow: true },
  { id: "neonGreen", name: "Neon Green", color: "#39ff14", price: 900, shiny: true, lab: "superPaint" },
  { id: "neonPink", name: "Neon Pink", color: "#ff2bd6", price: 900, shiny: true, lab: "superPaint" },
  { id: "neonBlue", name: "Neon Blue", color: "#14e1ff", price: 900, shiny: true, lab: "superPaint" },
  // 👑 v1.15: won by beating a boss in Round 2 (never sold)
  { id: "bronze", name: "Bronze", color: "#c47a3a", price: null, shiny: true, boss: "bruno" },
  { id: "starlight", name: "Starlight", color: "#b49cff", price: null, shiny: true, boss: "luna" },
  { id: "seaglass", name: "Sea Glass", color: "#2fe0c0", price: null, shiny: true, boss: "kraken" },
  { id: "icewolf", name: "Ice Wolf", color: "#a6ecff", price: null, shiny: true, boss: "fang" },
  { id: "gumball", name: "Gumball", color: "#ff4f7b", price: null, shiny: true, boss: "windup" },
  { id: "thundercloud", name: "Thundercloud", color: "#7d6bd6", price: null, shiny: true, boss: "nimbus" },
  { id: "dinoskin", name: "Dino Skin", color: "#8aa82e", price: null, shiny: true, boss: "chomp" },
  // 💥 v1.48: won with 5 wins in Last Car Out (never sold)
  { id: "blaze", name: "Blaze", color: "#ff5a1f", price: null, shiny: true, knock: true, win: "💥" },
  // 🚚 v1.49: won by catching the Coin Truck 15 times
  { id: "chocolate", name: "Chocolate", color: "#7b4420", price: null, shiny: true, chase: true, win: "🚚" },
];
export const STICKERS = [
  { id: "none", name: "None", icon: "✖", price: 0 },
  { id: "flames", name: "Flames", icon: "🔥", price: 150 },
  { id: "stars", name: "Stars", icon: "⭐", price: 150 },
  { id: "bolt", name: "Lightning", icon: "⚡", price: 200 },
  { id: "checker", name: "Checkers", icon: "🏁", price: 200 },
  { id: "one", name: "Number 1", icon: "1️⃣", price: 300 },
];

const YEAR_ROUND = TRACKS.filter(t => !t.season);   // seasonal tracks never count toward a goal
const tracksOpen = S => YEAR_ROUND.filter(t => shown(t) && trackOpen(S, t)).length;
const yearRound = () => YEAR_ROUND.filter(shown);
export const GOALS = [
  { id: "win1", icon: "🏆", name: "Win a race", goal: 1, reward: 100, have: S => S.wins },
  { id: "win5", icon: "🏆", name: "Win 5 races", goal: 5, reward: 250, have: S => S.wins },
  { id: "win25", icon: "🏆", name: "Win 25 races", goal: 25, reward: 800, have: S => S.wins },
  { id: "coin300", icon: "🪙", name: "Grab 300 road coins", goal: 300, reward: 150, have: S => S.stats.roadCoins },
  { id: "coin2000", icon: "🪙", name: "Grab 2000 road coins", goal: 2000, reward: 600, have: S => S.stats.roadCoins },
  { id: "jump10", icon: "🦘", name: "Do 10 big jumps", goal: 10, reward: 150, have: S => S.stats.stunts },
  { id: "jump100", icon: "🦘", name: "Do 100 big jumps", goal: 100, reward: 700, have: S => S.stats.stunts },
  { id: "turbo25", icon: "🚀", name: "Use Turbo 25 times", goal: 25, reward: 200, have: S => S.stats.turbos },
  { id: "bam10", icon: "💥", name: "BAM 10 cars with Turbo", goal: 10, reward: 250, have: S => S.stats.bams },
  { id: "car2", icon: "🚗", name: "Buy a new car", goal: 1, reward: 150, have: S => S.owned.length - 1 },
  { id: "carall", icon: "🚗", name: "Own every car", get goal() { return CARS.filter(shown).length; }, reward: 1500, have: S => S.owned.filter(id => shown(CARS.find(c => c.id === id) || {})).length },
  { id: "paint1", icon: "🎨", name: "Paint your car", goal: 1, reward: 100, have: S => S.paints.length - 1 },
  { id: "maxup", icon: "⭐", name: "Max out an upgrade", goal: UPGRADE_MAX, reward: 300, have: S => Math.max(0, ...Object.values(S.ups).flatMap(u => Object.values(u))) },
  { id: "tracks", icon: "🗺️", name: "Open every track", get goal() { return yearRound().length; }, reward: 500, have: tracksOpen },
  { id: "golds", icon: "🥇", name: "Win on every track", get goal() { return yearRound().length; }, reward: 1500, have: S => yearRound().filter(t => S.best[t.id] === 1).length },
  { id: "gift3", icon: "🎁", name: "Open gifts 3 days in a row", goal: 3, reward: 300, have: S => S.giftStreak },
  { id: "lab1", icon: "🔬", name: "Finish a research", goal: 1, reward: 150, have: S => Object.values(S.research).reduce((a, b) => a + b, 0) },
  { id: "lab10", icon: "🔬", name: "Finish 10 research levels", goal: 10, reward: 500, have: S => Object.values(S.research).reduce((a, b) => a + b, 0) },
  { id: "lab30", icon: "🔬", name: "Finish 30 research levels", goal: 30, reward: 1500, have: S => Object.values(S.research).reduce((a, b) => a + b, 0) },
  { id: "rank5", icon: "⭐", name: "Reach Rank 5", goal: 5, reward: 600, have: S => S.rank },
  { id: "cup1", icon: "🏆", name: "Win a cup", goal: 1, reward: 500, have: S => Object.values(S.cups).filter(p => p === 1).length },
  { id: "cupall", icon: "🏆", name: "Win 3 different cups", goal: 3, reward: 2000, have: S => new Set(Object.entries(S.cups).filter(([, p]) => p === 1).map(([k]) => k.split(":")[0])).size },
  { id: "chips3", icon: "🧠", name: "Collect 3 Brain Chips", goal: 3, reward: 400, have: S => Object.keys(S.chipLog || {}).length },
  { id: "auto1", icon: "🧠", name: "Auto Steer level 1", goal: 1, reward: 2000, have: S => S.research.autoSteer || 0 },
  { id: "auto10", icon: "🧠", name: "Auto Steer level 10", goal: 10, reward: 8000, have: S => S.research.autoSteer || 0 },
  { id: "rank10", icon: "⭐", name: "Reach Rank 10", goal: 10, reward: 2000, have: S => S.rank },
  { id: "moon1", icon: "🌙", name: "Win a race on the Moon", goal: 1, reward: 5000, have: S => TRACKS.filter(t => t.world === "moon" && S.best[t.id] === 1).length },
  { id: "rings25", icon: "⭕", name: "Fly through 25 boost rings", goal: 25, reward: 3000, have: S => S.stats.rings || 0 },
  { id: "ocean1", icon: "🌊", name: "Win a race under the sea", goal: 1, reward: 8000, have: S => TRACKS.filter(t => t.world === "ocean" && S.best[t.id] === 1).length },
  { id: "glacier1", icon: "🧊", name: "Win a race on the ice", goal: 1, reward: 12000, have: S => TRACKS.filter(t => t.world === "glacier" && S.best[t.id] === 1).length },
  { id: "drift50", icon: "❄️", name: "Do 50 drift boosts", goal: 50, reward: 6000, have: S => S.stats.drifts || 0 },
  { id: "toy1", world: "toy", icon: "🧸", name: "Win a race in Toy Track World", goal: 1, reward: 25000, have: S => TRACKS.filter(t => t.world === "toy" && S.best[t.id] === 1).length },
  { id: "loops25", world: "toy", icon: "🎢", name: "Drive through 25 loop-the-loops", goal: 25, reward: 10000, have: S => S.stats.loops || 0 },
  { id: "cloud1", world: "cloud", icon: "☁️", name: "Win a race in Cloud Kingdom", goal: 1, reward: 40000, have: S => TRACKS.filter(t => t.world === "cloud" && S.best[t.id] === 1).length },
  { id: "cloudAll", world: "cloud", icon: "🌟", name: "Win on every Cloud Kingdom track", goal: 4, reward: 30000, have: S => TRACKS.filter(t => t.world === "cloud" && S.best[t.id] === 1).length },
  { id: "jungle1", world: "jungle", icon: "🌴", name: "Win a race in Dino Jungle", goal: 1, reward: 150000, have: S => TRACKS.filter(t => t.world === "jungle" && S.best[t.id] === 1).length },
  { id: "swings25", world: "jungle", icon: "🪢", name: "Swing on 25 vines", goal: 25, reward: 60000, have: S => S.stats.swings || 0 },
  { id: "jungleAll", world: "jungle", icon: "🗻", name: "Win on every Dino Jungle track", goal: 4, reward: 90000, have: S => TRACKS.filter(t => t.world === "jungle" && S.best[t.id] === 1).length },
  { id: "pearls50", icon: "🦪", name: "Collect 50 pearls", goal: 50, reward: 5000, have: S => S.stats.pearls || 0 },
  { id: "trial1", icon: "⏱️", name: "Earn a Time Trial medal", goal: 1, reward: 300, have: S => Object.values(S.trialMedals || {}).filter(m => m > 0).length },
  { id: "trialGold5", icon: "⏱️", name: "Gold Time Trial medal on 5 tracks", goal: 5, reward: 2500, have: S => Object.values(S.trialMedals || {}).filter(m => m >= 3).length },
  // 🎢 v1.28 Stunt Show: a medal pays like a Time Trial medal of the same track (about 1,000 to 3,800 coins), so the goals
  // sit beside toy1 (25,000) and loops25 (10,000)
  // v1.75: the first Stunt Show is on the Moon now, so both goals can be won there (and on a device with no 3D)
  { id: "stunt1", world: "moon", icon: "🎢", name: "Earn a Stunt Show medal", goal: 1, reward: 5000, have: S => Object.values(S.stuntMedals || {}).filter(m => m > 0).length },
  { id: "stuntGold4", world: "moon", icon: "🎢", name: "Gold Stunt Show medal on 4 tracks", goal: 4, reward: 20000, have: S => Object.values(S.stuntMedals || {}).filter(m => m >= 3).length },
  { id: "boss1", icon: "👑", name: "Beat a boss", goal: 1, reward: 4000, have: S => Object.keys(S.bosses || {}).length },
  // 💥 v1.48 Last Car Out (src/knock.js)
  { id: "out1", icon: "💥", name: "Win a Last Car Out race", goal: 1, reward: 2000, have: S => S.knock?.wins || 0 },
  { id: "out30", icon: "💥", name: "Reach Level 30 in Last Car Out", goal: 30, reward: 8000, have: S => S.knock?.best || 0 },
  // 🚚 v1.49 the Coin Truck (src/chase.js)
  { id: "truck1", icon: "🚚", name: "Catch the Coin Truck", goal: 1, reward: 2500, have: S => S.chase?.wins || 0 },
  { id: "truck25", icon: "🚚", name: "Catch the Coin Truck 25 times", goal: 25, reward: 10000, have: S => S.chase?.wins || 0 },
  { id: "school1", icon: "🚦", name: "Finish a Math or Word Lap", goal: 1, reward: 300, have: S => lapsDone(S) },
  { id: "license3", icon: "📚", name: "Finish 20 Math or Word Laps", goal: 20, reward: 2000, have: S => lapsDone(S) },
  { id: "power10", icon: "❓", name: "Use 10 power-ups", goal: 10, reward: 200, have: S => S.stats.powers || 0 },
  { id: "power100", icon: "❓", name: "Use 100 power-ups", goal: 100, reward: 800, have: S => S.stats.powers || 0 },
];

/* ---------- Racer Rank: four fronts that must all be full to rank up ---------- */
export const RANK_CAP = 50;   // raised by later releases (each new world adds 5); rankCap() is the device's cap
/* (v1.8: the License gauge is gone; the School now gives a short Good Student coin bonus instead) */
export const rankNeeds = (r, S) => ({
  wins: Math.round(Math.min(2.5 * r * r, 12 * Math.pow(r, 1.6))),   // gentle early ranks (Rank 3 at 10 wins), the same long climb later
  trophies: Math.round(4.5 * Math.pow(r, 1.35)),
  garage: Math.round(6 * Math.pow(r, 1.2)),
  research: r < 2 ? 0 : Math.round(2 * Math.pow(r - 1, 1.25)),
});
export const rankTitle = r => r >= 60 ? "Turbo God" : r >= 50 ? "Mega Legend" : r >= 40 ? "Legend" : r >= 30 ? "Superstar" : r >= 20 ? "Champion" : r >= 10 ? "Pro" : r >= 5 ? "Racer" : "Rookie";
export const RANK_UNLOCKS = {
  2: { icon: "🔬", text: "Turbo Lab" },
  3: { icon: "🔥", text: "Hard races" },
  4: { icon: "⏱️", text: "Time Trials + a 2nd lab bench" },
  5: { icon: "🏆", text: "Cups" },
  6: { icon: "⚗️", text: "Lab tier 2" },
  7: { icon: "📋", text: "Daily missions + the Champion Cup" },
  8: { icon: "🤖", text: "Robot Brain research" },
  9: { icon: "🦏", text: "Boss: Big Bruno + a 3rd lab bench" },
  10: { icon: "🧠", text: "Auto Steer research" },
  11: { icon: "💥", text: "Last Car Out races" },
  12: { icon: "🍦", text: "Ice Cream Shop" },
  14: { icon: "🚚", text: "Coin Truck chases" },
  15: { icon: "🚒", text: "Fire Station (and a fire truck!) + a 4th lab bench" },
  17: { icon: "🐼", text: "Panda pet" },   // v1.52: the pets' own ranks (src/pet.js)
  19: { icon: "🐥", text: "Chick pet" },
  20: { icon: "🌙", text: "Moon Base (research Moon Tires) + Park" },
  21: { icon: "🏆", text: "Moon Cup" },
  22: { icon: "🌠", text: "Meteor Shower on the Moon" },
  23: { icon: "👩‍🚀", text: "Boss: Captain Luna + Rocket Launch" },
  24: { icon: "🕳️", text: "Big Crater Jump on the Moon" },
  25: { icon: "🌊", text: "Deep Blue (research Snorkel Seals) + Dark Side Dash" },
  26: { icon: "🏆", text: "Ocean Cup" },
  28: { icon: "🐙", text: "Boss: Captain Kraken" },
  30: { icon: "🧊", text: "Glacier Rink (research Ice Studs)" },
  31: { icon: "🏆", text: "Glacier Cup" },
  33: { icon: "🐺", text: "Boss: Fang the Ice Wolf" },
  35: { world: "toy", icon: "🧸", text: "TOY TRACK WORLD (research the Shrink Ray)" },
  36: { world: "toy", icon: "🏆", text: "Toy Cup" },
  38: { world: "toy", icon: "🤖", text: "Boss: Major Wind-Up" },
  40: { world: "cloud", icon: "☁️", text: "CLOUD KINGDOM (research the Sky Balloon)" },
  41: { world: "cloud", icon: "🏆", text: "Cloud Cup" },
  43: { world: "cloud", icon: "🌧️", text: "Boss: Queen Nimbus" },
  45: { world: "jungle", icon: "🌴", text: "DINO JUNGLE (research the Mud Tires)" },
  46: { world: "jungle", icon: "🏆", text: "Jungle Cup" },
  48: { world: "jungle", icon: "🦖", text: "Boss: King Chomp" },
};
const MEDAL_PTS = [0, 3, 2, 1], CUP_PTS = [0, 8, 5, 3];
/* Track Mastery: keep winning a track on a difficulty to earn up to 5 stars (each one is a trophy point). */
export const MASTERY = [3, 10, 25, 50, 100];
export const starsFor = wins => MASTERY.filter(n => wins >= n).length;
/* The Racer Rank hint names a small next step: the wins left to the next multiple of 10 (or to the gauge, if that
   is closer), so a player at 574 of 640 sees "Win 6 races!", not a far total. No "more" (v1.81): beside a bar that is 66 short, "6 more" read as a wrong count. */
export const winsStep = (have, need) => Math.max(1, Math.min(need, (Math.floor(have / 10) + 1) * 10) - have);
export const FRONTS = [
  { id: "wins", icon: "🏁", name: "Wins", hint: "Win races!", have: S => S.wins },
  { id: "trophies", icon: "🏆", name: "Trophies", hint: "Get medals on every track and claim goals!",
    have: S => {
      // only difficulties the parent allows count, scaled so a 1- or 2-difficulty game can still fill the gauge
      const allowed = S.parent?.diffs?.length ? S.parent.diffs : ["easy", "normal", "hard"], ok = k => allowed.includes(k.split(":")[1]) && !BONUS_IDS.has(k.split(":")[0]);
      const sum = (m, f) => Object.entries(m || {}).filter(([k]) => ok(k)).reduce((a, [, v]) => a + f(v), 0);
      const per = sum(S.bestD, p => MEDAL_PTS[p] || 0) + sum(S.cups, p => CUP_PTS[p] || 0) + sum(S.mastery, starsFor);
      return Math.round(per * 3 / allowed.length) + S.claimed.length + 10 * Object.keys(S.bosses || {}).length;
    } },
  { id: "garage", icon: "🔧", name: "Garage", hint: "Buy cars and upgrades!",
    have: S => S.owned.reduce((a, id) => a + 5 + Object.values(S.ups[id] || {}).reduce((x, y) => x + y, 0), 0) },
  { id: "research", icon: "🔬", name: "Research", hint: "Finish research in the Turbo Lab!",
    have: S => Object.values(S.research || {}).reduce((a, b) => a + b, 0) },
];
/* how far the player is from this rank to the next, 0 to 1: the share of the gauge that is the farthest behind */
export const rankShare = S => {
  const from = rankNeeds(Math.max(1, S.rank - 1), S), to = rankNeeds(S.rank, S);
  return Math.min(...FRONTS.map(f => Math.max(0, Math.min(1, (f.have(S) - from[f.id]) / Math.max(1, to[f.id] - from[f.id])))));
};
/* 🏆 v1.28.2 The Racer Rank gauges as the screen shows them. Below the cap each gauge counts toward the next rank. At the
   cap there is no next rank, so every gauge is full with a ✔ and no count, and none waits to be filled. */
export const rankGauges = S => {
  const top = S.rank >= rankCap(), need = top ? null : rankNeeds(S.rank, S);
  return FRONTS.map(f => {
    const have = f.have(S);
    if (top) return { ...f, have, need: 0, full: true, pct: 100, label: "✔" };
    const n = need[f.id], full = have >= n;
    return { ...f, have, need: n, full, pct: n ? Math.min(100, Math.round(100 * have / n)) : 100, label: `${full ? "✔ " : ""}${Math.min(have, n)} / ${n}` };
  });
};

/* ---------- the old School log (before v1.1 a grown-up logged real-world time); only used to name old rows in Progress ---------- */
export const ACTIVITIES = [
  { id: "read", icon: "📚", name: "Reading" },
  { id: "outside", icon: "🌳", name: "Playing outside" },
  { id: "help", icon: "🧹", name: "Helping out" },
  { id: "make", icon: "🎨", name: "Making something" },
  { id: "move", icon: "🚲", name: "Exercise" },
];
/* ---------- 🧮 Math Laps at the School: each lap adds a Good Student coin bonus ----------
   Levels: 1 adding to 5 · 2 adding to 10 · 3 adding and taking away to 10 · 4 adding and taking away to 20.
   A grown-up picks the top level: "add10" (adding to 10), "10" (to 10), "20" (to 20). Never a negative answer. */
export const MATH_LAP = 5;                // questions in a lap
export const MATH_LEVELS = { add10: 2, "10": 3, "20": 4 };
export const MATH_CAPS = [3, 6, 10, 0];   // daily limit in +10% bonus steps, Math and Word Laps together (0 = no limit)
export function mathQuestion(lv, rnd = Math.random) {
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const top = lv >= 4 ? 20 : lv >= 2 ? 10 : 5, minus = lv >= 3 && rnd() < 0.5;
  if (minus) { const a = int(lv >= 4 ? 6 : 2, top), b = int(1, Math.min(a, lv >= 4 ? 10 : a)); return { a, b, op: "-", ans: a - b }; }
  const sum = int(2, top), a = int(1, sum - 1); return { a, b: sum - a, op: "+", ans: sum };
}
export function mathChoices(ans, rnd = Math.random) {
  const c = new Set([ans]);
  for (const d of [1, -1, 2, -2, 3, -3, 10, 4]) { if (c.size >= 4) break; if (ans + d >= 0 && rnd() < 0.8) c.add(ans + d); }
  for (let d = 1; c.size < 4; d++) c.add(ans + d);
  return [...c].sort((x, y) => x - y);
}
// v1.6 calmer races: the game runs every race at 3/4 time (cars, rivals, jumps, Turbo, everything together), so
// the road comes at you 25% slower but every track, jump and race result is exactly what it was. The race clock,
// best times, Time Trial medals and ghosts all count race seconds, so old records stay fair.
export const PACE = 0.75;
export const MPH = 45;                 // the speedometer: a starter car's top speed reads 45 mph

/* ---------- 🏦 Piqua National Bank: coins kept in the bank earn 7% every real day ----------
   Put in 100, and a day later there are 107. Interest is paid on the smallest amount that stayed in the bank the
   whole day (coins put in later than an hour into a bank day start earning the day after), and only on coins up to the bank's
   limit, which grows with rank. The first coins in an empty bank start their day right away. */
export const BANK_RATE = 0.07, BANK_DAY = 24 * 60 * 60 * 1000, BANK_GRACE = 60 * 60 * 1000;
/* v1.9.1, the device clock can't print money. bank.t (the start of the current bank day) never moves backwards, so
   setting the clock back and forward again pays nothing extra. bank.srv is the latest time a web server reported
   (the update check reads it); the bank never pays past that time plus BANK_OFFLINE, so moving the clock forward
   pays at most that much until the game is online again, and then the real backlog pays out (up to BANK_MAX_DAYS).
   With no server time at all, one payout covers at most BANK_UNSURE_DAYS. */
export const BANK_OFFLINE = 3 * BANK_DAY, BANK_MAX_DAYS = 90, BANK_UNSURE_DAYS = 7;
export const bankMax = rank => 400 * Math.max(1, rank);
export const bankPayOn = (bank, rank) => Math.round(Math.min(bank.low, bankMax(rank)) * BANK_RATE);
/* the latest time the bank believes: the device clock, but never past the server's time + BANK_OFFLINE */
export const bankNow = (bank, now = Date.now()) => bank.srv > 0 ? Math.min(now, bank.srv + BANK_OFFLINE) : now;
/* a time a server reported (ms); only ever moves forward */
export function bankServerTime(bank, ms) { if (Number.isFinite(ms) && ms > (bank.srv || 0)) bank.srv = ms; }
/* pays every full day since the last payday; returns the coins paid */
export function bankSettle(bank, rank, now = Date.now()) {
  const at = bankNow(bank, now);
  if (!bank.bal) { bank.bal = 0; bank.low = 0; bank.t = at; return 0; }
  // a bank day that starts past the server time + BANK_OFFLINE came from a wrong clock (or an older version): it
  // restarts at the trusted time, so a tablet whose clock was wrong and then fixed doesn't freeze its bank
  if (bank.srv > 0 && bank.t > bank.srv + BANK_OFFLINE) bank.t = at;
  if (!(at >= bank.t)) return 0;   // the clock went backwards: nothing is paid until it passes this bank day again
  const days = Math.floor((at - bank.t) / BANK_DAY), pays = Math.min(days, bank.srv > 0 ? BANK_MAX_DAYS : BANK_UNSURE_DAYS); let paid = 0;
  for (let i = 0; i < pays; i++) { const pay = bankPayOn(bank, rank); bank.bal += pay; paid += pay; bank.low = bank.bal; }
  if (days > 0) bank.t += days * BANK_DAY;
  bank.paid = (bank.paid || 0) + paid;
  return paid;
}
export function bankDeposit(bank, n, now = Date.now()) {
  if (!(n > 0)) return;
  const at = bankNow(bank, now);
  if (!bank.bal) { bank.t = at; bank.low = 0; }   // an empty bank: the day starts now
  if (at - bank.t < BANK_GRACE && at >= bank.t) bank.low += n;     // coins added in the first hour of a bank day earn that day
  bank.bal += n;
}
export function bankWithdraw(bank, n) {
  n = Math.min(n, bank.bal); if (!(n > 0)) return 0;
  bank.bal -= n; bank.low = Math.min(bank.low, bank.bal); return n;
}

/* ---------- 📚 Word Lap at the School: read a word, match it to a picture ----------
   Levels: 1 three-letter words, choices look different · 2 three-letter words, choices look alike (cat, cap, can)
   · 3 four-letter words · 4 longer words. Half the questions show the picture (pick the word), half show the word
   (pick the picture). A grown-up picks the top level: "3", "4" or "5" (longer words). */
export const WORD_LAP = 5;
export const WORD_LEVELS = { "3": 2, "4": 3, "5": 4 };
// every word here has its own picture; a picture word is never also a fair answer for another picture
export const WORDS = [
  ["cat", "🐱"], ["dog", "🐶"], ["sun", "☀️"], ["bus", "🚌"], ["pig", "🐷"], ["bed", "🛏️"], ["hat", "🎩"], ["box", "📦"],
  ["car", "🚗"], ["bee", "🐝"], ["cow", "🐮"], ["fox", "🦊"], ["egg", "🥚"], ["map", "🗺️"], ["bat", "🦇"], ["ant", "🐜"],
  ["owl", "🦉"], ["key", "🔑"], ["pie", "🥧"], ["pen", "🖊️"],
  ["fish", "🐟"], ["frog", "🐸"], ["duck", "🦆"], ["star", "⭐"], ["cake", "🎂"], ["boat", "⛵"], ["tree", "🌳"], ["moon", "🌙"],
  ["ball", "⚽"], ["kite", "🪁"], ["lion", "🦁"], ["bear", "🐻"], ["drum", "🥁"], ["corn", "🌽"],
  ["milk", "🥛"], ["sock", "🧦"], ["shoe", "👟"], ["door", "🚪"], ["bell", "🔔"], ["gift", "🎁"],
  ["truck", "🚚"], ["train", "🚆"], ["horse", "🐴"], ["apple", "🍎"], ["house", "🏠"], ["snake", "🐍"], ["robot", "🤖"],
  ["pizza", "🍕"], ["zebra", "🦓"], ["tiger", "🐯"], ["whale", "🐳"], ["cloud", "☁️"], ["chair", "🪑"], ["clock", "⏰"],
  ["sheep", "🐑"], ["mouse", "🐭"], ["plane", "✈️"], ["rocket", "🚀"], ["turtle", "🐢"], ["banana", "🍌"], ["rabbit", "🐰"],
  ["monkey", "🐵"], ["cookie", "🍪"], ["pencil", "✏️"], ["carrot", "🥕"],
].map(([w, pic]) => ({ w, pic }));
// look-alike words that are never shown as a picture (so they can never be a right answer by mistake)
const LOOKALIKE = ("can cap cut hot hut hit hop top tip tap pan pin pot rug run sit bag big bit bun dig dot fan fin fun hug jam " +
  "jog lid lip log mad man mat mop mud nap nod nut pat pet rat ten tub web wet win yes zip " +
  "and art own owe leg peg beg see bet sum fix fog how now bow hey hen tie lie " +
  "dish wish from flag drop dock deck luck stop step stay care cane coat beat boot free trap trip noon mood band bend tall wall call " +
  "bite kick lime line bean shop slip drip mild mile rock lock sack show doll good lift left born horn silk mill rest best nest " +
  "make lake bake tuck barn cord core " +
  "track trick trunk brain grain hours shake robin rocks pocket prize tired timer while white could cloth chain charm " +
  "click block sleep sheet plant place plate little purple ribbon money rookie pebble parrot carpet").split(" ");
const wlen = lv => lv <= 2 ? [3, 3] : lv === 3 ? [4, 4] : [5, 6];
const alike = (a, b) => { let n = 0; for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] === b[i]) n++; return n + (a[0] === b[0] ? 1 : 0) + [...new Set(b)].filter(c => a.includes(c)).length * 0.5; };
export function wordQuestion(lv, rnd = Math.random, seen = new Set()) {
  const [lo, hi] = wlen(lv), pool = WORDS.filter(x => x.w.length >= lo && x.w.length <= hi);
  const fresh = pool.filter(x => !seen.has(x.w)), ans = (fresh.length ? fresh : pool)[Math.floor(rnd() * (fresh.length || pool.length))];
  const mode = rnd() < 0.5 ? "pic" : "word";   // "pic": show the picture, pick the word · "word": show the word, pick the picture
  const pick = (cands, n) => {
    const scored = cands.filter(c => c !== ans.w).map(c => ({ c, s: (lv >= 2 ? alike(ans.w, c) : -alike(ans.w, c)) + rnd() * (lv >= 2 ? 0.8 : 1.5) }));
    if (lv < 2) scored.forEach(x => { if (x.c[0] === ans.w[0]) x.s -= 9; });   // level 1: no two choices start alike
    return scored.sort((a, b) => b.s - a.s).slice(0, n).map(x => x.c);
  };
  const near = w => w.length >= lo - (lv >= 4 ? 1 : 0) && w.length <= hi + (lv >= 4 ? 1 : 0);
  let others;
  if (mode === "pic") others = pick([...new Set([...pool.map(x => x.w), ...LOOKALIKE.filter(near)])], 2);
  else others = pick(pool.map(x => x.w), 2);
  const words = [ans.w, ...others].sort(() => rnd() - 0.5);
  return { w: ans.w, pic: ans.pic, mode, choices: words.map(w => ({ w, pic: WORDS.find(x => x.w === w)?.pic || null })) };
}
/* 📚 Good Student bonus (v1.8): every Math or Word Lap adds +10% race coins (+20% for a perfect lap) for 30 real
   minutes. Bonuses stack, each with its own 30 minutes, up to the daily limit a grown-up sets. Nothing is permanent. */
export const GOOD_STUDENT = { pct: 10, mins: 30, patrolLaps: 20 };
export const lapsDone = S => (S.school?.math?.laps || 0) + (S.school?.word?.laps || 0);

/* ---------- Turbo Lab research. Real-time timers; levels count toward the Research rank gauge. ---------- */
// tier: lab tier (needs that rank). cost/time grow 45% / 35% per level. Effects are read through S.research[id].
// tag: the two-word line on the Lab card (like the Garage cards); desc: the longer line in the card's sheet
export const RESEARCH = [
  { id: "coinBoost", tier: 1, rank: 2, max: 10, icon: "🪙", name: "Coin Boost", desc: "+5% race prizes", tag: "More coins", c0: 600, t0: 300 },
  { id: "luckyChests", tier: 1, rank: 2, max: 5, icon: "🎁", name: "Lucky Gifts", desc: "Bigger gifts after a race", tag: "Bigger gifts", c0: 750, t0: 400 },
  { id: "headStart", tier: 1, rank: 2, max: 5, icon: "🚦", name: "Head Start", desc: "Start races with Turbo", tag: "Start faster", c0: 900, t0: 450 },
  { id: "pitCrew", tier: 1, rank: 2, max: 10, icon: "🔧", name: "Pit Crew", desc: "Upgrades 3% cheaper", tag: "Cheaper upgrades", c0: 750, t0: 400 },
  { id: "turboTanks", tier: 2, rank: 6, max: 10, icon: "🚀", name: "Turbo Tanks", desc: "Turbo lasts longer", tag: "Longer turbo", c0: 2000, t0: 1200 },
  { id: "bigRamps", tier: 2, rank: 6, max: 5, icon: "🦘", name: "Bigger Ramps", desc: "Jump higher", tag: "Jump higher", c0: 2200, t0: 1200 },
  { id: "bumper", tier: 2, rank: 6, max: 5, icon: "🛡️", name: "Bumper Shield", desc: "Bonks slow you less", tag: "Softer bonks", c0: 2000, t0: 1200 },
  { id: "magnetField", tier: 2, rank: 6, max: 10, icon: "🧲", name: "Magnet Field", desc: "Every car grabs more", tag: "Bigger magnet", c0: 2100, t0: 1200 },
  { id: "superPaint", tier: 2, rank: 6, max: 1, icon: "✨", name: "Super Paint", desc: "Neon paints", tag: "Glow paint", c0: 5000, t0: 3600 },
  // tier 3: the Robot Brain chain (one level each, in order), then Auto Steer
  { id: "rbEyes", tier: 3, rank: 8, max: 1, icon: "👀", name: "Robot Eyes", desc: "See the road ahead", tag: "See ahead", c0: 8000, t0: 7200 },
  { id: "rbEars", tier: 3, rank: 8, max: 1, icon: "👂", name: "Robot Ears", desc: "Hear the rivals", tag: "Hear rivals", c0: 12000, t0: 10800, needs: ["rbEyes"] },
  { id: "rbMap", tier: 3, rank: 8, max: 1, icon: "🗺️", name: "Map Memory", desc: "Remember every curve", tag: "Know curves", c0: 18000, t0: 14400, needs: ["rbEars"] },
  { id: "rbReflex", tier: 3, rank: 9, max: 1, icon: "⚡", name: "Reflexes", desc: "Super-quick steering", tag: "Quick steering", c0: 25000, t0: 21600, needs: ["rbMap"] },
  { id: "rbSocket", tier: 3, rank: 9, max: 1, icon: "🔌", name: "Brain Chip Socket", desc: "Ready for Auto Steer", tag: "Robot plug", c0: 35000, t0: 28800, needs: ["rbReflex"], chips: () => 1 },
  // THE big one: 100 levels. Costs coins, Brain Chips and hours; each level needs a higher rank.
  { id: "autoSteer", tier: 3, rank: 10, max: 100, icon: "🧠", name: "AUTO STEER", desc: "The car drives itself", tag: "Drives itself", big: true, needs: ["rbSocket"],
    cost: lvl => Math.round(60000 * Math.pow(1.035, lvl) / 1000) * 1000,
    time: lvl => Math.round(Math.min(24, Math.pow(1.035, lvl)) * 3600),
    chips: lvl => 4 + Math.floor((lvl + 1) / 10),
    rankAt: lvl => 9 + Math.ceil((lvl + 1) / 2) },
  // tier 4: World Kits and moon tech (Rank 20)
  { id: "moonTires", tier: 4, rank: 20, max: 1, icon: "🛞", name: "Moon Tires", desc: "Drive on the Moon!", tag: "Moon driving", c0: 50000, t0: 21600 },
  { id: "thrusters", tier: 4, rank: 20, max: 5, icon: "🚀", name: "Thrusters", desc: "Steer better in the air", tag: "Air steering", c0: 30000, t0: 7200, needs: ["moonTires"] },
  { id: "ringMagnet", tier: 4, rank: 21, max: 5, icon: "⭕", name: "Ring Magnet", desc: "Catch boost rings easier", tag: "Easy rings", c0: 32000, t0: 7200, needs: ["moonTires"] },
  // tier 5: the Deep Blue kit and underwater tech (Rank 25)
  { id: "snorkel", tier: 5, rank: 25, max: 1, icon: "🤿", name: "Snorkel Seals", desc: "Drive under the sea!", tag: "Sea driving", c0: 90000, t0: 28800 },
  { id: "propellers", tier: 5, rank: 25, max: 5, icon: "🌀", name: "Propellers", desc: "Speed up faster underwater", tag: "Sea speed", c0: 50000, t0: 10800, needs: ["snorkel"] },
  { id: "fins", tier: 5, rank: 26, max: 5, icon: "🐟", name: "Fins", desc: "Currents push you less", tag: "Beat currents", c0: 52000, t0: 10800, needs: ["snorkel"] },
  { id: "pearlDiver", tier: 5, rank: 27, max: 5, icon: "🦪", name: "Pearl Diver", desc: "Grab pearls from farther away", tag: "Grab pearls", c0: 54000, t0: 10800, needs: ["snorkel"] },
  // tier 6: the Glacier Rink kit and ice tech (Rank 30)
  { id: "iceStuds", tier: 6, rank: 30, max: 1, icon: "🧊", name: "Ice Studs", desc: "Drive on the ice!", tag: "Ice driving", c0: 150000, t0: 36000 },
  { id: "snowChains", tier: 6, rank: 30, max: 5, icon: "⛓️", name: "Snow Chains", desc: "Slide less on ice", tag: "Less sliding", c0: 80000, t0: 14400, needs: ["iceStuds"] },
  { id: "driftMaster", tier: 6, rank: 31, max: 5, icon: "❄️", name: "Drift Master", desc: "Bigger drift boosts", tag: "Bigger drifts", c0: 84000, t0: 14400, needs: ["iceStuds"] },
  { id: "snowplow", tier: 6, rank: 32, max: 5, icon: "🚜", name: "Snowplow", desc: "Snowbanks slow you less", tag: "Plow snow", c0: 88000, t0: 14400, needs: ["iceStuds"] },
  // tier 7: the Shrink Ray opens Toy Track World (Rank 35), then plastic-track tech
  { id: "shrinkRay", world: "toy", tier: 7, rank: 35, max: 1, icon: "🪄", name: "Shrink Ray", desc: "Shrink down to toy size!", tag: "Toy size", c0: 250000, t0: 43200 },
  { id: "loopGrip", world: "toy", tier: 7, rank: 35, max: 5, icon: "🎢", name: "Loop Grip", desc: "Stay on loops when slower", tag: "Loop grip", c0: 120000, t0: 18000, needs: ["shrinkRay"] },
  { id: "boosterTune", world: "toy", tier: 7, rank: 36, max: 5, icon: "⚡", name: "Booster Tune", desc: "Boosters fling you farther", tag: "Bigger boosts", c0: 125000, t0: 18000, needs: ["shrinkRay"] },
  { id: "wallBumpers", world: "toy", tier: 7, rank: 37, max: 5, icon: "🧽", name: "Wall Bumpers", desc: "Walls slow you less", tag: "Soft walls", c0: 130000, t0: 18000, needs: ["shrinkRay"] },
  { id: "windUp", world: "toy", tier: 7, rank: 38, max: 5, icon: "🔑", name: "Wind-Up Motor", desc: "Speed up faster on toy tracks", tag: "Toy speed", c0: 135000, t0: 18000, needs: ["shrinkRay"] },
  // tier 8: the Sky Balloon opens Cloud Kingdom (Rank 40), then sky tech
  { id: "skyBalloon", world: "cloud", tier: 8, rank: 40, max: 1, icon: "🎈", name: "Sky Balloon", desc: "Float up to the clouds!", tag: "Sky ride", c0: 400000, t0: 50400 },
  { id: "windShield", world: "cloud", tier: 8, rank: 40, max: 5, icon: "💨", name: "Wind Shield", desc: "Wind pushes you less", tag: "Beat wind", c0: 200000, t0: 21600, needs: ["skyBalloon"] },
  { id: "rainbowShine", world: "cloud", tier: 8, rank: 41, max: 5, icon: "🌟", name: "Rainbow Shine", desc: "Rainbows make you faster", tag: "Rainbow speed", c0: 205000, t0: 21600, needs: ["skyBalloon"] },
  { id: "cloudSprings", world: "cloud", tier: 8, rank: 42, max: 5, icon: "☁️", name: "Cloud Springs", desc: "Longer boosts after a bounce", tag: "Cloud boost", c0: 210000, t0: 21600, needs: ["skyBalloon"] },
  { id: "skyEngine", world: "cloud", tier: 8, rank: 43, max: 5, icon: "✈️", name: "Sky Engine", desc: "Speed up faster in the sky", tag: "Sky speed", c0: 215000, t0: 21600, needs: ["skyBalloon"] },
  // tier 9: the Mud Tires open Dino Jungle (Rank 45), then jungle tech
  { id: "mudTires", world: "jungle", tier: 9, rank: 45, max: 1, icon: "🌴", name: "Mud Tires", desc: "Drive into the jungle!", tag: "Mud driving", c0: 300000, t0: 50400 },
  { id: "mudFlaps", world: "jungle", tier: 9, rank: 45, max: 5, icon: "🐷", name: "Mud Flaps", desc: "Mud slows you less", tag: "Beat mud", c0: 135000, t0: 21600, needs: ["mudTires"] },
  { id: "vineCatcher", world: "jungle", tier: 9, rank: 46, max: 5, icon: "🐵", name: "Monkey Grip", desc: "Catch vines from farther away", tag: "Easy vines", c0: 138000, t0: 21600, needs: ["mudTires"] },
  { id: "logRollers", world: "jungle", tier: 9, rank: 48, max: 5, icon: "🪵", name: "Log Rollers", desc: "Logs slow you less", tag: "Soft logs", c0: 144000, t0: 21600, needs: ["mudTires"] },
  { id: "vineSprings", world: "jungle", tier: 9, rank: 47, max: 5, icon: "🪢", name: "Vine Springs", desc: "Longer boosts after a swing", tag: "Vine boost", c0: 141000, t0: 21600, needs: ["mudTires"] },
  { id: "jungleEngine", world: "jungle", tier: 9, rank: 49, max: 5, icon: "🦁", name: "Jungle Engine", desc: "Speed up faster in the jungle", tag: "Jungle speed", c0: 147000, t0: 21600, needs: ["mudTires"] },
  { id: "warmEngine", tier: 6, rank: 33, max: 5, icon: "♨️", name: "Warm Engine", desc: "Speed up faster on ice", tag: "Ice speed", c0: 92000, t0: 14400, needs: ["iceStuds"] },
];
export const researchCost = (r, lvl) => r.cost ? r.cost(lvl) : Math.round(r.c0 * Math.pow(1.45, lvl) / 10) * 10;   // lvl = current level (0-based next)
export const researchTime = (r, lvl) => r.time ? r.time(lvl) : Math.round(r.t0 * Math.pow(1.4, lvl));              // seconds
export const researchChips = (r, lvl) => r.chips ? r.chips(lvl) : 0;
export const researchRank = (r, lvl) => r.rankAt ? r.rankAt(lvl) : r.rank;
export const BENCH_RANKS = [2, 4, 9, 15];   // Turbo Lab benches open at these ranks
export const benchesFor = rank => BENCH_RANKS.filter(r => rank >= r).length;

/* ⏱️ Time Trials: race alone against the clock (and your own ghost). Medal times come from the track's length:
   gold needs a fast, well-upgraded car driven well; bronze is reachable mid-game. Each medal pays once. */
export const TRIAL_MEDALS = ["", "🥉", "🥈", "🥇"];
const TOY_TRIAL = 1.3;   // toy tracks are measured in their own units (boosters make them quick)
export const trialTimes = (track, length) => {
  const ph = PHYSICS[track.world] || PHYSICS.earth, k = (ph.toy ? 26 * TOY_TRIAL : 10000) * ph.top * (1.6 + 0.045 * track.diff);
  const gold = length * track.laps / k;
  return [gold * 1.32, gold * 1.15, gold].map(x => Math.round(x * 10) / 10);   // [bronze, silver, gold] seconds
};
export const trialMedal = (track, length, time) => { const [b, s, g] = trialTimes(track, length); return time <= g ? 3 : time <= s ? 2 : time <= b ? 1 : 0; };
export const trialPay = (track, medal) => Math.round([0, 200, 400, 800][medal] * (1 + 0.3 * track.diff) / 10) * 10;
