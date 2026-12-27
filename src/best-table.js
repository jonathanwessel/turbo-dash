// 🏆 Measured numbers the Best rule (src/best.js) reads per track. Written by `node scripts/probes/best-table.mjs`
// (16 seeded kid races for each number). Do not edit by hand: run the probe again after a track, a power or a car
// kind changes.
// What each special car's power is worth on each track of its world, as [early garage, full garage]: 1.03 is 3%
// faster than the same car without its power. An early garage is +3 with no Lab, a full one +5 with every Lab project.
export const PERK_PACE = {
  hop: { crater: [1.03, 1.03], meteor: [1.033, 1.028], moonbase: [1.051, 1.031], launch: [1.035, 0.998], asteroid: [1.028, 1.033], bigcrater: [0.99, 1.03], earthrise: [1.039, 1.025], darkside: [1.103, 1.004] },
  steady: { kelp: [1.028, 1.029], sunken: [1.03, 1.035], reef: [1.036, 1.03], whirlpool: [1.043, 1.025], wreck: [1.028, 1.035], turtles: [1.027, 1.024], trench: [1.032, 1.02], midnight: [1.035, 1.032] },
  studs: { icecave: [1.039, 1.025], icebridge: [1.047, 1.038], frozenlake: [1.026, 1.023], snowball: [1.048, 1.025], aurora: [1.035, 1.032], penguins: [1.028, 1.029], summit: [1.038, 1.029], snowstorm: [1.021, 1.024] },
  boost: { bedroom: [1.004, 1.026], double: [1.003, 1.023], blocks: [1.003, 1.022], toybox: [1.004, 1.036], kitchen: [1.003, 1.03], choochoo: [1.006, 1.033], grandprix: [1, 1.023], bedtime: [1.003, 1.032] },
  zoom: { rainbow: [1.021, 1.022], bounce: [1.043, 1.03], windy: [1.02, 1.014], storm: [1.03, 1.029] },
  mudder: { vines: [1.022, 1.012], stampede: [1.033, 1.025], logs: [1.012, 1.003], volcano: [1.026, 1.014] },
};
// How much faster a Tough car is on each Glacier and Dino Jungle track than the rest of the rule says: it feels half of
// each snowbank, and half of the mud.
export const TOUGH_ICE = {
  icecave: 1.018, icebridge: 1.019, frozenlake: 1.012, snowball: 1.012, aurora: 1.02, penguins: 1.021, vines: 1.032, stampede: 1.026, logs: 1.028, volcano: 1.026, summit: 1.011, snowstorm: 1.012,
};
// 🛞 v1.59 the share of a lap in turns on each track, where Tires add their speed (scripts/track-curve.mjs, from the road itself).
export const TRACK_CURVE = {
  sunny: 0.371, beach: 0.461, farm: 0.46, desert: 0.394, fair: 0.394, pirate: 0.506, snow: 0.274, haunted: 0.483, autumn: 0.315, river: 0.536, candy: 0.466, night: 0.574, factory: 0.476, lava: 0.467, caves: 0.455, space: 0.548, crater: 0.482, meteor: 0.624, moonbase: 0.443, launch: 0.659, asteroid: 0.416, bigcrater: 0.5, earthrise: 0.587, darkside: 0.553, kelp: 0.407, sunken: 0.477, reef: 0.497, whirlpool: 0.559, wreck: 0.47, turtles: 0.611, trench: 0.581, midnight: 0.473, icecave: 0.628, icebridge: 0.513, frozenlake: 0.436, snowball: 0.6, aurora: 0.513, penguins: 0.581, bedroom: 0.529, double: 0.585, blocks: 0.644, toybox: 0.496, kitchen: 0.481, choochoo: 0.603, grandprix: 0.522, bedtime: 0.551, rainbow: 0.476, bounce: 0.563, windy: 0.564, storm: 0.532, vines: 0.54, stampede: 0.607, logs: 0.548, volcano: 0.522, summit: 0.558, snowstorm: 0.577,
};
