// 📷 Photo mode's rules (v1.36). Pure: no screen, no save, so the node tests read the same code the game runs.
// A paused race's camera is moved by a finger. A shot is three numbers, each kept inside its limits:
//   shot = { kind, turn, up, far }
// kind is "2d" (the classic road) or "3d" (Toy Track World and the 3D worlds).
//   turn: on the classic road a slide sideways (-1 to 1, the car from 30% of the screen's width left to 30% right);
//         in 3D the way round the car in turns (0 is behind it, 0.5 in front), as far round as a finger goes.
//   up:   on the classic road how high the car sits on the screen (1 is the race camera, the car at the bottom;
//         0 is a low camera near the road, the car up near the middle); in 3D how high the camera rides, from just
//         over the track (0) to nearly over the top of the car (1).
//   far:  how far the camera is from the car (0 near, 1 far).
// cam2d and cam3d turn a shot into what each engine's camera needs. The first shot of each kind is the race camera.

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// the classic road: the camera's distance behind the car is BACK0 to BACK1 times the race camera's (log scale, so a
// pinch grows the car by the same share everywhere), and the car's height on the screen is LOW to 1 of the race's
export const BACK0 = 0.75, BACK1 = 4, LOW = 0.2, SIDE = 0.3;
// the toy camera: from R0 to R1 units from the car (the toy car is about 2 long), from EL0 to EL1 radians above the track
export const R0 = 3.5, R1 = 20, EL0 = 0.08, EL1 = 1.25;
// the toy race's chase camera rides 7 behind the car and 3 above it (src/toy/view.js), which the first 3D shot matches
const RACE3 = { back: 7, up: 3 };

const logPart = (v, a, b) => Math.log(v / a) / Math.log(b / a);
export function newShot(kind) {
  if (kind === "3d") {
    const r = Math.hypot(RACE3.back, RACE3.up), el = Math.atan2(RACE3.up, RACE3.back);
    return { kind, turn: 0, up: (el - EL0) / (EL1 - EL0), far: logPart(r, R0, R1) };
  }
  return { kind: "2d", turn: 0, up: 1, far: logPart(1, BACK0, BACK1) };
}

function hold(s) {
  s.up = clamp(s.up, 0, 1); s.far = clamp(s.far, 0, 1);
  if (s.kind === "3d") s.turn = ((s.turn % 1) + 1.5) % 1 - 0.5;   // round and round, kept between -0.5 and 0.5
  else s.turn = clamp(s.turn, -1, 1);
  return s;
}

// a finger moved dx of the screen's width and dy of its height. On the classic road the car follows the finger (the
// world under the finger stays under it); in 3D a drag across the whole screen swings the camera half way round.
export function dragShot(shot, dx, dy) {
  const s = { ...shot };
  if (s.kind === "3d") { s.turn -= dx * 0.5; s.up += dy * 0.9; }
  else { s.turn += dx / SIDE; s.up += (2 * dy) / (1 - LOW); }
  return hold(s);
}

// two fingers spread to k times their gap (k > 1 is closer): the car grows k times on the screen, inside the limits.
export function zoomShot(shot, k) {
  const s = { ...shot }, [a, b] = s.kind === "3d" ? [R0, R1] : [BACK0, BACK1];
  s.far -= Math.log(k) / Math.log(b / a);
  return hold(s);
}

// the classic road's camera for a screen W/H wide: side (road half-widths, added to the camera's place), height and
// back (times the race camera's height above the road and distance behind the car). The car sits up * the race
// height's share down from the middle, so height = back * (LOW + (1 - LOW) * up). The slide keeps the car within
// SIDE of the screen's width from its middle, so it grows with the distance and with a wide screen.
export function cam2d(shot, aspect) {
  const snap = v => Math.abs(v - 1) < 1e-9 ? 1 : v;   // the first shot is the race camera exactly, not 0.9999999
  const back = snap(BACK0 * Math.pow(BACK1 / BACK0, shot.far)), r = LOW + (1 - LOW) * shot.up;
  const side = -shot.turn * SIDE * aspect * back;
  return { side: side || 0, height: snap(back * r), back };
}

// where the classic road draws a thing that the race draws at (x, y): moved by the slide and shrunk with the distance,
// around the spot on the road straight under the camera's middle (the race car's wheels are drawn at H).
export function carSpot2d(cam, W, H) {
  const k = 1 / cam.back, r = cam.height / cam.back;
  return { k, x: W / 2 - cam.side * H * k, y: H / 2 + (H / 2) * r };
}

// the toy camera's place from the car, in the car's own directions: back along the track, up from the track, and
// to the car's right. Its distance is never under R0 and it never goes under the track.
export function cam3d(shot) {
  const r = R0 * Math.pow(R1 / R0, shot.far), el = EL0 + (EL1 - EL0) * shot.up, a = shot.turn * Math.PI * 2;
  return { back: r * Math.cos(el) * Math.cos(a), up: r * Math.sin(el), side: r * Math.cos(el) * Math.sin(a) };
}

// a car in the way in 3D: its middle (at) is nearer the camera than the player by more than a car's length (so a car
// right beside the player stays), and it is within r of the line from the camera (cam) to the player's middle (aim) or
// nearer the camera than IN_WAY_NEAR of the player's distance (it looks over 1.5 times as big as the player's car, and
// a car that close was the biggest thing in the picture).
// Points are { x, y, z }. Such a car is left out of a photo (one between the chase camera and the car turns see-through).
export const IN_WAY_R = 1.6, IN_WAY_GAP = 1.5, IN_WAY_NEAR = 0.65;
export function inTheWay(cam, aim, at, r = IN_WAY_R) {
  const dx = aim.x - cam.x, dy = aim.y - cam.y, dz = aim.z - cam.z, L = Math.hypot(dx, dy, dz);
  if (!(L > 0)) return false;
  const along = ((at.x - cam.x) * dx + (at.y - cam.y) * dy + (at.z - cam.z) * dz) / L;
  if (along <= 0 || along >= L - IN_WAY_GAP) return false;
  if (Math.hypot(at.x - cam.x, at.y - cam.y, at.z - cam.z) < IN_WAY_NEAR * L) return true;
  const k = along / L;
  return Math.hypot(at.x - cam.x - dx * k, at.y - cam.y - dy * k, at.z - cam.z - dz * k) < r;
}

// a point the camera projected to the screen (x and y from -1 to 1 across the picture) lies off the picture: a car
// nearer the camera than the player whose middle is off the picture is cut by its edge, and is left out of a photo
// (seen twice: a rival's roof across the picture's bottom edge was the biggest thing in it)
export const offPicture = s => Math.abs(s.x) > 1 || Math.abs(s.y) > 1;

// the picture file's name: the game's name and the time it was taken, so two pictures never share a name
export function photoName(d) {
  const p = n => String(n).padStart(2, "0");
  return `turbo-dash-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.png`;
}
