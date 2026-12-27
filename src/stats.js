// Car stats for a race: the car itself + its own upgrades + Turbo Lab research (shared by every car).
// Used by the game and by the race simulator (scripts/sim.mjs), so both always agree.
import { BASE_MAX } from "./engine.js";
import { TRAITS, PERKS } from "./data.js";

/* 🔧 v1.59 what one level of each upgrade gives. Before, one Engine level saved 4.5% of a race, one Turbo level 0.7% and one of Tires nothing: it only made the
   steering quicker, which swung a slow hand wide into the trees. Now Tires hold their speed in turns (curveTop, a share of the starter car's top speed, full in a sharp
   turn, curveShare in physics-common.js) and Turbo fills quicker and lasts longer. scripts/probes/upgrades.mjs reads each one alone. */
export const UPS = { top: 0.045, accel: 0.04, curve: 0.04, handling: 0.02, grip: 0.06, fill: 0.024, time: 0.6 };

export function statsFor(car, u, lab = {}) {
  const L = k => lab[k] || 0, T = TRAITS[car.trait] || {}, P = PERKS[car.perk] || {}, perk = car.perk;   // 🌟 a special car's power (v1.19)
  return {
    maxSpeed: BASE_MAX * (1 + car.speed + UPS.top * u.engine) * (T.top || 1),
    accel: BASE_MAX / 4.5 * (1 + car.accel + UPS.accel * u.engine) * (T.accel || 1),
    slide: T.slide || 1,                   // ⚡🛞 how hard curves push the car outward (trait)
    tough: T.bump ?? 1,                    // 💪 the share of a bump's speed loss the car feels (trait)
    curveTop: BASE_MAX * UPS.curve * u.tires,   // 🛞 this much more top speed in a sharp turn (v1.59)
    handling: 1.15 + car.grip + UPS.handling * u.tires,
    grip: Math.min(0.7, car.grip + UPS.grip * u.tires),
    nitroFill: 0.05 + UPS.fill * u.turbo,
    nitroTime: 2 + UPS.time * u.turbo + 0.15 * L("turboTanks"),
    magnet: 0.12 * u.magnet + 0.03 * L("magnetField"),
    startNitro: 0.13 * L("headStart"),
    bumper: 0.04 * L("bumper"),
    jump: (1 + 0.08 * L("bigRamps")) * (P.jump || 1),   // 🦘 hop
    spring: P.spring || 0,                 // 🦘 hop (v1.23): a Moon landing springs it ahead (extra boost seconds)
    airCtl: 1 + 0.15 * L("thrusters"),
    ringReach: 0.12 * L("ringMagnet"),
    propel: 1 + 0.08 * L("propellers"),   // underwater: speed up faster
    fins: perk === "steady" ? 1 : 0.12 * L("fins"),   // ⚓ steady: currents can't push it
    ride: P.ride || 0,                     // ⚓ steady (v1.23): a current carries it forward (share of top speed)
    pearlReach:0.1 * L("pearlDiver"),
    studs: perk === "studs" ? 1 : 0.1 * L("snowChains"),   // ice: slide less (🧊 studs: not at all)
    driftPow: 1 + 0.12 * L("driftMaster"), // ice: bigger drift boosts
    plow: 0.06 * L("snowplow"),            // ice: snowbanks slow you less
    smash: P.smash || 0,                   // 🧊 studs (v1.23): smashing a snowbank boosts it (boost seconds)
    warm: 1 + 0.08 * L("warmEngine"),      // ice: speed up faster
    loopGrip: 0.06 * L("loopGrip"),        // toy: stay on loops at lower speed
    boosterTune: (1 + 0.05 * L("boosterTune")) * (P.booster || 1), // toy: boosters fling you farther (🚀 boost)
    wallBumper: 0.15 * L("wallBumpers"),   // toy: walls slow you less
    windShield: 0.12 * L("windShield"),    // sky (v1.29): wind pushes less
    rainbowShine: 0.02 * L("rainbowShine"), // sky: more top speed on a rainbow
    cloudBoost: 1 + 0.15 * L("cloudSprings"), // sky: a longer boost after a cloud bounce
    zoom: P.zoom || 0,                     // 🎈 zoom (v1.30): a Cloud Kingdom landing flings it like a booster (boost seconds)
    skyEngine: 1 + 0.08 * L("skyEngine"),  // sky: speed up faster
    mudFlaps: 0.12 * L("mudFlaps"),        // jungle (v1.43): mud slows less
    vineCatcher: 0.12 * L("vineCatcher"),  // jungle: a vine catches the car from farther to the side
    logRollers: 0.15 * L("logRollers"),    // jungle: a log bridge's logs slow less
    vineSprings: 1 + 0.15 * L("vineSprings"), // jungle: a longer boost after a swing
    jungleEngine: 1 + 0.08 * L("jungleEngine"), // jungle: speed up faster
    mudder: P.mudder || 0,                 // 🐷 mudder (v1.43): mud kicks it ahead and never slows it (kick seconds)
    windUp: 1 + 0.08 * L("windUp"),        // toy: speed up faster   // underwater: grab pearls from farther away               // underwater: currents push less
  };
}
