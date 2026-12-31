// 🧸 v1.83 The teddy run in Toy Track World (the rules are BEAR in src/icecream.js): where the ten teddies sit. Pure math on the built track, no 3D library.
import { HW, WALL_H, sampleAt, strollSeen, toyPoint, DS } from "./track.js";
import { PETS } from "../pet.js";

export const SEAT = HW + 0.17;   // the middle of a wall's top, sideways from the middle of the road
export const VIEW = 60;          // how far ahead of the car a teddy is looked for: from here it can be told what it is
/* does the road itself (a hill, a jump's ramp) stand between the race's camera, for a car at s, and the point y high on this wall at sf? strollSeen counts only the walls: a teddy behind a ramp was seen for 0.3 seconds */
export function overHill(T, s, sf, side, y) {
  const c = toyPoint(T, s - 7, 0, 3), p = toyPoint(T, sf, side * SEAT, 0), dx = p[0] - c[0], dz = p[2] - c[2], len = Math.hypot(dx, dz) || 1;
  for (let q = s - 4; q < sf + 1; q += 1.5) { const i = sampleAt(T, q); if (T.flag[i] & 2) continue; const rx = T.px[i] - c[0], rz = T.pz[i] - c[2], u = (rx * dx + rz * dz) / len / len, aside = (rx * dz - rz * dx) / len; if (u > 0.05 && u < 0.99 && Math.abs(aside) < HW && T.py[i] > c[1] + (y - c[1]) * u - 0.1) return true; }
  return false;
}
/* how far of those a teddy on this wall at s is in the picture: the share of the way that a wide screen sees it, and an upright phone (which sees 0.27 to each side) */
export function bearView(T, s, side) {
  const y = toyPoint(T, s, side * SEAT, WALL_H + 0.9)[1]; let wide = 0, up = 0, n = 0;
  for (let g = VIEW; g >= 14; g -= 4) { const k = overHill(T, s - g, s, side, y) ? null : strollSeen(T, s - g, s, side, y, true, SEAT); n++; if (k !== null && k < 0.9) wide++; if (k !== null && k < 0.25) up++; }
  return { wide: wide / n, up: up / n };
}
const kept = new WeakMap();   // with the road they were found on
export function bearStops(T) { let L = kept.get(T); if (!L) kept.set(T, L = find(T)); return L; }
/* the way over both laps is cut into ten parts. In its part a teddy sits where the road is calm: no loop, gap or booster near, and it is in view for long. Never three in a row on one side */
function find(T) {
  const total = T.L * T.track.laps, first = 60, last = total - 40, part = (last - first) / 10, out = [];
  // hard: things a teddy never sits by. A gate's towers stand over the wall, over a gap there is none, and in a loop the camera is upside down
  const cost = (at, side) => {
    const s = at % T.L; let c = 0;
    for (let q = -34; q <= 6; q += DS * 2) { const f = T.flag[sampleAt(T, s + q)]; if (f & 1) c += q > -24 ? 12 : 2; if (f & 2) c += q > -26 ? 12 : 2; if (f & 4) c += q > -12 ? 12 : 1.5; }   // (a gate farther before one still hides it from afar)
    if (T.boxes.some(b => Math.abs(b.s - s) < 16)) c += 25;   // a ? box stands before it, or shines beside it
    for (let q = 0; q <= 14; q += DS * 2) if (T.flag[sampleAt(T, s + q)] & 3) c += 3;   // room to steer back
    if (s < 20 || s > T.L - 8) c += 60;   // the start arch's poles
    const v = bearView(T, s, side); c += (1 - v.wide) * 60 + (1 - v.up) * 40;
    let bend = 0; for (let q = -24; q <= 8; q += 2) bend = Math.max(bend, side * -T.k[sampleAt(T, s + q)]);   // on the outside of a bend the road pushes the car at the wall
    return c + bend * 500;
  };
  let run = 0;
  for (let k = 0; k < 10; k++) {
    const mid = first + part * (k + 0.5); let best = null;
    for (let at = mid - part * 0.38; at <= mid + part * 0.38; at += 3) for (const side of [-1, 1]) {
      if (k && at - out[k - 1].at < 95) continue;   // three seconds between two of them at least: they may sit on both walls
      if (run >= 2 && side === out[k - 1].side) continue;
      const c = cost(at, side) + Math.abs(at - mid) * 0.02 + (k && side === out[k - 1].side ? 4 : 0); if (!best || c < best.c) best = { c, at: Math.round(at), side };
    }
    run = k && best.side === out[k - 1].side ? run + 1 : 1; out.push({ at: best.at, side: best.side, who: PETS[k % PETS.length].id });
  }
  return out;
}
