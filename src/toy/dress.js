// 🎪 v1.71 dress-up races in the 3D worlds (src/crazy.js LOOKS): the road stands in the land of an Earth road the player has raced, in place of the playroom, the sky or the
// jungle. The road, its loops, clouds, vines and mud are its own and stay. The land is drawn from what Earth's roads have already: their sky and hills on a round wall far off,
// their grass, and their roadside things as standing cutouts that turn to the camera, as they do on Earth.
// One picture for all the cutouts and one draw call for each kind, so it is far less work than the playroom.
import * as THREE from "three";
import { THEMES } from "../data.js";
import { SPRITES, drawBackground, drawSprite } from "../draw.js";
import { canvasTex, rng, std } from "./view.js";
import { toyPoint, HW } from "./track.js";

/* the looks whose land is dark: dimmer lights and headlights, as in Bedtime Dash, but the road stays easy to see */
export const DARK = new Set(["space", "lava", "haunted", "caves", "night"]);
export const dressed = race => race?.crazy?.look || "";
/* the color far things fade into: the sky's own at the horizon */
export const hazeOf = look => THEMES[look].haze || THEMES[look].sky[1];
const WALL_R = 880, SCALE = 1 / 125;   // SCALE: a tree is 1400 wide in Earth's units and 11 wide here, as tall as the loops' first half
const wide = type => SPRITES[type].w * SCALE;

/* Where the cutouts stand: [kind, x, z, size], beside the road on both sides and some far off. None on or right beside any part of the road, whatever its height. Pure, for the tests */
export function cutouts(T, look) {
  const kinds = [...new Set(THEMES[look].sprites)], list = THEMES[look].sprites, r = rng(T.track.seed * 37), out = [];
  const clear = (x, z, pad) => { for (let i = 0; i < T.N; i += 6) if (Math.hypot(T.px[i] - x, T.pz[i] - z) < pad) return false; return true; };
  let k = 0;
  for (let s = 8; s < T.L; s += 9) for (const side of [-1, 1]) {
    const type = list[k++ % list.length], size = 0.85 + r() * 0.4, half = wide(type) * size / 2, p = toyPoint(T, s, side * (HW + 6 + half + r() * 12), 0);
    if (clear(p[0], p[2], HW + 4 + half)) out.push([kinds.indexOf(type), p[0], p[2], size]);
  }
  for (let n = 0, tries = 0; n < 90 && tries < 600; tries++) {
    const x = (r() - 0.5) * 1000, z = (r() - 0.5) * 900, type = list[k % list.length], size = 1.2 + r() * 0.9; if (!clear(x, z, 34)) continue;
    out.push([kinds.indexOf(type), x, z, size]); k++; n++;
  }
  return { kinds, out };
}

/* the sky and the far hills on a round wall: the race's own drawing, four times around, every second one mirrored so no edge shows. The sun is a thing of its own, or there would be four */
function skyWall(land, look, small) {
  const th = { ...THEMES[look], noSun: true }, H = small ? 720 : 1440, W = H, base = Math.round(H * 0.06);
  const map = canvasTex(W, H / 2 + base, c => drawBackground(c, W, H, th, 0.1, 0.1, 0, 0.4)), around = 2 * Math.PI * WALL_R, tall = around / 4 * (H / 2 + base) / W;
  map.wrapS = THREE.MirroredRepeatWrapping; map.repeat.set(4, 1);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(WALL_R, WALL_R, tall, 48, 1, true), new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, fog: false, toneMapped: false }));
  wall.position.y = tall / 2 - tall * base / (H / 2 + base); land.add(wall);
}
function sun(land, T, look) {
  const th = THEMES[look]; if (th.cave) return;
  const map = canvasTex(128, 128, (c, w) => { const r = w / 2, disc = (q, a) => { c.globalAlpha = a; c.fillStyle = th.sun; c.beginPath(); c.arc(r, r, q, 0, 7); c.fill(); }; disc(r * 0.98, 0.18); disc(r * 0.64, 0.35); if (th.night) { c.beginPath(); c.rect(0, 0, w, w); c.arc(r * 1.17, r * 0.9, r * 0.35, 0, 7); c.clip("evenodd"); } disc(r * 0.4, 1); });   // at night a crescent
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, fog: false, depthWrite: false, toneMapped: false })), a = Math.atan2(T.fz[0], T.fx[0]) + 0.35;   // a little to the right of the way the race starts
  s.position.set(Math.cos(a) * WALL_R * 0.94, 300, Math.sin(a) * WALL_R * 0.94); s.scale.set(250, 250, 1); land.add(s);
}

/* all of it: the wall, the ground and the cutouts. small: a tablet's look, with smaller pictures */
export function dressland(scene, T, look, small = false) {
  const land = new THREE.Group(), th = THEMES[look], dark = DARK.has(look);
  skyWall(land, look, small); sun(land, T, look);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(WALL_R + 4, 48), std("#ffffff", { roughness: 0.95, map: canvasTex(256, 256, (c, w) => {   // grass with round patches, as in the jungle
    c.fillStyle = th.grass[0]; c.fillRect(0, 0, w, w); c.fillStyle = th.grass[1];
    for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(24 + (i * 83) % (w - 48), 24 + (i * 137) % (w - 48), 10 + (i * 7) % 13, 0, 7); c.fill(); }
  }, 22) }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; land.add(ground);
  // every kind of cutout in one picture, side by side
  const { kinds, out } = cutouts(T, look), cell = small ? 160 : 256, LOW = 0.12, tops = kinds.map(k => SPRITES[k].top), tallest = Math.max(...tops), h = Math.ceil(cell * (tallest + LOW) / 1.8);
  const map = canvasTex(cell * kinds.length, h, c => kinds.forEach((type, k) => {
    c.save(); c.beginPath(); c.rect(k * cell + 2, 0, cell - 4, h); c.clip();
    drawSprite(c, type, (k + 0.5) * cell, h - LOW * cell / 1.8, cell / 1.8, 0.4, k + 1); c.restore();
  }));
  const mat = new THREE.MeshBasicMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false, color: dark ? "#c8c4e6" : "#ffffff", alphaToCoverage: !small });   // coverage: soft edges where the screen has edge smoothing
  land.userData.cut = kinds.map((type, k) => {
    const w = wide(type), W = w * 1.8, top = w * (tallest + LOW), geo = new THREE.PlaneGeometry(W, top).translate(0, top / 2 - w * LOW, 0), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (k + uv.getX(i)) / kinds.length);
    const at = out.filter(q => q[0] === k), im = new THREE.InstancedMesh(geo, mat, Math.max(1, at.length)), m = im.instanceMatrix.array;
    im.count = at.length; im.frustumCulled = false; im.castShadow = im.receiveShadow = false;
    at.forEach(([, x, z, size], i) => { m.set([size, 0, 0, 0, 0, size, 0, 0, 0, 0, size, 0, x, 0, z, 1], i * 16); });
    land.add(im); return { im, sizes: at.map(q => q[3]) };
  });
  land.userData.yaw = 0;
  scene.add(land);
  return land;
}

/* the cutouts turn with the camera. Only two numbers of the way it looks count, and nothing is done while they stand still or while it looks straight up in a loop */
export function dressTick(land, camera) {
  const e = camera.matrixWorld.elements, x = e[8], z = e[10]; if (Math.hypot(x, z) < 0.3) return;
  const yaw = Math.atan2(x, z); if (Math.abs(yaw - land.userData.yaw) < 0.004) return; land.userData.yaw = yaw;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  for (const { im, sizes } of land.userData.cut) {
    const m = im.instanceMatrix.array;
    for (let i = 0; i < sizes.length; i++) { const q = sizes[i], o = i * 16; m[o] = c * q; m[o + 2] = -s * q; m[o + 8] = s * q; m[o + 10] = c * q; }
    im.instanceMatrix.needsUpdate = true;
  }
}
