// 🧸 Toy Track World: the Next Gen look (graphics ladder, the big leap). Real 3D with three.js: a giant sunny
// playroom, glossy plastic track pieces with walls on little stilts, loop-the-loops, booster stations with
// spinning wheels, shiny toy cars, soft shadows and reflections. Loaded only when a toy race starts.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BLOCKS, strollAt, STROLL, toyPoint, sampleAt, DS, HW, WALL_H, startArch, startLine, trainAt, trainRolling, RAIL_X, WAGON, TRAIN_CARS, TRAIN_SCALE, RAINBOW, WIND, rainbowX } from "./track.js";
import { drawEmojiText, fitWord } from "../emoji.js";
import { drawHornBubble } from "../horn.js";
import { drawTargetBadge } from "../rival-week.js";
import { drawDareBadge, drawHat } from "../hats.js";
import { drawFaceBubble, faceShow } from "../faces.js";
import { stamp, shade } from "../draw.js";
import { isOut, nextLine } from "../knock.js";
import { drawOutSign } from "../knock-draw.js";
import { heapOf, drawSpill, boxColors } from "../chase-draw.js";
import { petOf, petCheer, petHop, petWave } from "../pet.js";
import { STAMP_R } from "../paint.js";
import { jungleland, mudPatches, vineMeshes, placeVines, logBridges, herdMeshes, placeHerd, wildMesh, placeWild, wildTop, wildFoot, jungleTick, eggMeshes, placeEggs, JUNGLE_BG, JUNGLE_NIGHT } from "./jungle-view.js";
import { DARK, dressed, dressland, dressTick, hazeOf } from "./dress.js";
import { THEMES } from "../data.js";
import { drawBedBubble } from "../bear-draw.js";
import { bearMark, bearMeshes, placeBears } from "./bear-view.js";
import { cam3d, inTheWay, offPicture, IN_WAY_GAP } from "../photo.js";

const V = (a = 0, b = 0, c = 0) => new THREE.Vector3(a, b, c);
// 📷 v1.36 Photo mode: a camera on a shot (src/photo.js) around a car at pos whose directions on the track are fr (fw
// ahead, up, rt to its right), looking at the middle of the car. Exported so scripts/test-photo.mjs runs it in node.
export function photoCamera(camera, pos, fr, shot) {
  const c = cam3d(shot);
  camera.position.copy(pos).addScaledVector(fr.fw, -c.back).addScaledVector(fr.up, c.up).addScaledVector(fr.rt, c.side);
  camera.up.copy(fr.up); camera.lookAt(pos.clone().addScaledVector(fr.up, PHOTO_AIM));
}
export const PHOTO_AIM = 0.8;   // how far above the track the photo camera looks (the middle of a toy car)
export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function canvasTex(w, h, paint, repeat) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); }
  return t;
}
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, ...o });
/* 🪙 a coin's face (v1.30), drawn like the counter's coin: a dark gold rim, a bright gold middle with a ring, a shine */
function coinFace(c, w) {
  const r = w / 2, disc = (rr, fill) => { c.beginPath(); c.arc(r, r, rr, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); };
  c.fillStyle = "#c98600"; c.fillRect(0, 0, w, w);   // the cap's corners fall outside the disc, so the edge color
  disc(r, "#c98600");
  const g = c.createRadialGradient(r * 0.7, r * 0.6, r * 0.05, r, r, r * 0.88);
  g.addColorStop(0, "#fff6b0"); g.addColorStop(0.45, "#ffd21a"); g.addColorStop(1, "#f2a900");
  disc(r * 0.86, g);
  c.beginPath(); c.arc(r, r, r * 0.6, 0, Math.PI * 2); c.lineWidth = w * 0.06; c.strokeStyle = "#e39b00"; c.stroke();
  c.save(); c.translate(r * 0.66, r * 0.58); c.rotate(-0.6); c.beginPath(); c.ellipse(0, 0, r * 0.26, r * 0.12, 0, 0, Math.PI * 2);
  c.fillStyle = "rgba(255,255,255,.85)"; c.fill(); c.restore();
}
const plastic = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, ...o });

/* fewer draw calls (v1.10): parts that never move on their own are merged into one mesh per material (and per
   area of the room, so things far off screen still get skipped). Returns old material -> the material now used. */
const matKey = m => [m.type, m.color?.getHexString(), m.roughness, m.metalness, m.clearcoat, m.map?.uuid, m.transparent, m.opacity, m.emissive?.getHexString(), m.emissiveIntensity, m.side, m.vertexColors, m.depthWrite].join("|");
export function mergeStatic(root, skip = new Set(), cell = Infinity) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), groups = new Map(), used = new Map(), wp = V();
  const walk = o => {
    for (const c of [...o.children]) {
      if (skip.has(c)) continue;
      if (c.isMesh && !c.isInstancedMesh && !Array.isArray(c.material) && c.visible && !c.children.length) {
        c.getWorldPosition(wp);
        const k = matKey(c.material) + (c.castShadow ? "|c" : "") + (c.receiveShadow ? "|r" : "") + (cell < Infinity ? "|" + Math.floor(wp.x / cell) + "," + Math.floor(wp.z / cell) : "");
        if (!groups.has(k)) groups.set(k, []); groups.get(k).push(c);
      } else walk(c);
    }
  };
  walk(root);
  for (const list of groups.values()) {
    const rep = list[0].material;
    for (const m of list) used.set(m.material, rep);
    if (list.length < 2) continue;
    const indexed = list.every(m => m.geometry.index);
    const geos = list.map(m => {
      let g = m.geometry.clone(); if (!indexed && g.index) g = g.toNonIndexed();
      for (const a of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(a)) g.deleteAttribute(a);
      g.morphAttributes = {}; g.clearGroups();
      return g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    });
    if (!geos.every(g => !!g.attributes.uv === !!geos[0].attributes.uv)) continue;
    const geo = mergeGeometries(geos, false); if (!geo) continue;
    const mesh = new THREE.Mesh(geo, rep); mesh.castShadow = list[0].castShadow; mesh.receiveShadow = list[0].receiveShadow;
    for (const m of list) m.removeFromParent();
    root.add(mesh);
  }
  return used;
}

const CAM_BACK = 7;      // how far behind the player the chase camera rides along the track
const FLIP_MID = 0.7;    // 🎢 a flip turns the car around this height above its wheels (about the middle of its body)
const ROOM_CELL = 250;   // the room is merged in squares this big (world units), so far-off toys can still be skipped
let blobT = null;
const blobTex = () => blobT ||= canvasTex(64, 64, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, "rgba(0,0,0,0.6)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, w, w); });
/* the graphics chip's name (to spot PowerVR, and to show in Settings), from a tiny throwaway context. Asked once per
   session (v1.11): a rebuilt view after a lost context doesn't make another throwaway context. */
let gpuSeen = null;
function gpuName() { return gpuSeen ??= askGpu(); }
function askGpu() {
  try {
    const c = document.createElement("canvas"), gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return "";
    const ext = gl.getExtension("WEBGL_debug_renderer_info"), name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return name;
  } catch (e) { return ""; }
}
/* 🐾 v1.40 the player's pet as a little toy, sitting and facing the camera behind the car (+z). Its body is one group
   (a mesh per color), its two arms another, so it can hop and wave. About 1 high. */
export function petMesh(id) {
  const P = petOf(id), g = new THREE.Group(), still = new THREE.Group(), arms = [];
  const fur = std(P.fur, { roughness: 0.6 }), pale = std(P.pale, { roughness: 0.6 }), dark = std(P.dark, { roughness: 0.6 }), ink = std("#10142a", { roughness: 0.25 });
  const ball = (mat, x, y, z, rx, ry = rx, rz = rx, rot = 0) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), mat); m.position.set(x, y, z); m.scale.set(rx, ry, rz); m.rotation.z = rot; m.castShadow = true; still.add(m); return m; };
  ball(fur, 0, 0.24, 0, 0.24, 0.25, 0.2); ball(pale, 0, 0.23, 0.08, 0.15, 0.18, 0.15);
  for (const s of [-1, 1]) ball(P.feet ? std(P.feet, { roughness: 0.6 }) : pale, s * 0.14, 0.05, 0.14, 0.09, 0.06, 0.12);
  ball(fur, 0, 0.64, 0, 0.31, 0.27, 0.25); if (id !== "chick") ball(pale, 0, 0.55, 0.18, 0.14, 0.11, 0.1);
  const white = id === "panda" ? std("#ffffff", { roughness: 0.4 }) : null;
  if (id === "panda") for (const s of [-1, 1]) { ball(dark, s * 0.23, 0.86, 0, 0.11, 0.11, 0.07); ball(dark, s * 0.14, 0.68, 0.17, 0.095, 0.12, 0.07, s * 0.45); ball(white, s * 0.13, 0.69, 0.215, 0.06, 0.075, 0.03); }
  for (const s of [-1, 1]) ball(ink, s * 0.13, 0.69, id === "panda" ? 0.235 : 0.22, 0.045, 0.06, 0.035);
  if (id === "chick") { ball(dark, 0, 0.6, 0.27, 0.1, 0.055, 0.09); for (const s of [-1, 0, 1]) ball(fur, s * 0.06, 0.93 + (s ? 0 : 0.03), 0, 0.04, 0.09, 0.04, -s * 0.5); }
  else ball(id === "puppy" || id === "panda" ? ink : std("#ff6f91"), 0, 0.6, 0.28, 0.05, 0.035, 0.03);
  if (id === "puppy") for (const s of [-1, 1]) ball(dark, s * 0.34, 0.6, 0.04, 0.1, 0.23, 0.12, s * 0.35);
  if (id === "puppy") ball(dark, 0.13, 0.72, 0.17, 0.11, 0.11, 0.07);   // the patch around one eye
  if (id === "bunny") for (const s of [-1, 1]) { ball(fur, s * 0.13, 1.02, -0.02, 0.08, 0.24, 0.05, -s * 0.16); ball(dark, s * 0.13, 1.02, 0.02, 0.04, 0.17, 0.03, -s * 0.16); }
  if (id === "kitten") for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 4), fur); m.position.set(s * 0.19, 0.93, 0); m.rotation.z = -s * 0.25; m.castShadow = true; still.add(m); }
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), std("#a01c3c", { roughness: 0.5 })); mouth.position.set(0, 0.52, 0.27); mouth.scale.set(0.07, 0.055, 0.03); g.add(mouth);   // open while it cheers
  mergeStatic(still); g.add(still); g.userData.mouth = mouth;
  for (const s of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.26, 3, 8).translate(0, -0.16, 0), P.arm ? dark : fur); arm.position.set(s * 0.2, 0.36, 0.06); arm.castShadow = true; arm.userData.side = s; g.add(arm); arms.push(arm); }
  g.userData.arms = arms;
  return g;
}
/* sitting with its paws down, or (cheer 1) hopping with both paws up and waving. y0: where it sits */
export function posePet(g, t, cheer) {
  g.userData.y0 ??= g.position.y;
  g.position.y = g.userData.y0 + petHop(t, cheer) * 1.6;
  for (const a of g.userData.arms) a.rotation.z = a.userData.side * (0.35 + cheer * 1.85 + petWave(t, cheer));   // out to the sides, so a puppy's ears still show
  g.userData.mouth.visible = cheer > 0.4;
}
/* ---------- a toy car, front facing -z ---------- */
export function carMesh(def) {
  const g = new THREE.Group(), body = new THREE.Group(), type = def.type, monster = type === "monster" || type === "rover";
  g.add(body);
  const paint = plastic(def.body, { metalness: def.shiny ? 0.55 : 0.05 }), accent = std(def.accent, { roughness: 0.35 });
  const dark = std("#17171d", { roughness: 0.7 }), glass = plastic("#1d3866", { roughness: 0.05, metalness: 0.3 }), silver = std("#d8dde6", { metalness: 0.8, roughness: 0.25 });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; body.add(m); return m; };
  const wr = monster ? 0.56 : 0.37, ride = monster ? 0.62 : 0.3;
  add(new RoundedBoxGeometry(1.62, 0.56, 3.0, 3, 0.2), paint, 0, ride + 0.32, 0);
  add(new RoundedBoxGeometry(1.24, 0.46, 1.45, 3, 0.16), glass, 0, ride + 0.78, 0.18);
  if (["racer", "sport", "galaxy", "skis", "patrol"].includes(type)) add(new THREE.BoxGeometry(0.32, 0.02, 3.02), accent, 0, ride + 0.61, 0);
  if (["racer", "sport", "galaxy"].includes(type)) {
    add(new THREE.BoxGeometry(0.08, 0.32, 0.12), dark, -0.55, ride + 0.75, 1.35); add(new THREE.BoxGeometry(0.08, 0.32, 0.12), dark, 0.55, ride + 0.75, 1.35);
    add(new RoundedBoxGeometry(1.7, 0.08, 0.42, 2, 0.03), accent, 0, ride + 0.93, 1.38);
  }
  // the four wheels: one instanced tire mesh and one instanced hub mesh (2 draw calls, not 12), spun every frame
  const turn = new THREE.Matrix4().makeRotationZ(Math.PI / 2);
  const tw = monster ? 0.5 : 0.34, tire = new THREE.CylinderGeometry(wr, wr, tw, 18).applyMatrix4(turn);
  // 🎨 painted wheels get a wider hub (most of the wheel's side) and a band of the paint around the middle of the
  // tread: the chase camera sees the wheels from behind, where the hubs on their sides hardly show (v1.35.0's review)
  const hr = def.rims ? 0.8 : 0.5, hw = monster ? 0.52 : 0.36;
  const hubParts = [new THREE.CylinderGeometry(wr * hr, wr * hr, hw, 12).applyMatrix4(turn), new THREE.BoxGeometry(0.38, wr * 1.1, 0.12)];
  if (def.rims) hubParts.push(new THREE.CylinderGeometry(wr * 1.05, wr * 1.05, tw * 0.45, 18).applyMatrix4(turn));
  const hub = mergeGeometries(hubParts, false);
  const wheelAt = [[-0.86, -1.0], [0.86, -1.0], [-0.86, 1.0], [0.86, 1.0]].map(([x, z]) => V(x * (monster ? 1.08 : 1), wr, z));
  // 🎨 v1.35: painted wheels have hubs in the paint's color (unpainted, the silver hubs as before)
  const tires = new THREE.InstancedMesh(tire, dark, 4), hubs = new THREE.InstancedMesh(hub, def.rims ? std(def.rims, { roughness: 0.3, metalness: 0.2 }) : silver, 4);
  tires.castShadow = true; g.add(tires, hubs);
  const wheels = { tires, hubs, at: wheelAt, ang: 0 };
  spinWheels(wheels, 0);
  for (const x of [-0.55, 0.55]) add(new THREE.BoxGeometry(0.36, 0.14, 0.05), std("#ff2a2a", { emissive: "#ff1010", emissiveIntensity: 0.8 }), x, ride + 0.42, 1.51);
  // 🎨 v1.35: a painted roof is a cap on the cabin in the paint's color, and the stickers ride on a picture at the back,
  // each where the player put it on the 2D car's back panel (x across the width, y from the panel's top)
  if (def.roof) add(new RoundedBoxGeometry(1.2, 0.07, 1.36, 2, 0.03), plastic(def.roof), 0, ride + 1.03, 0.18);
  if (def.stamps?.length) {
    const tex = canvasTex(320, 96, (c, w, h) => { for (const st of def.stamps) stamp(c, st.k, (st.x + 0.5) * w, st.y * h, w * STAMP_R); });
    const decal = add(new THREE.PlaneGeometry(1.62, 0.49), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.5, depthWrite: false }), 0, ride + 0.355, 1.512);
    decal.castShadow = false;
  }
  const extra = {};
  if (type === "rocket") for (const x of [-0.95, 0.95]) { add(new THREE.CylinderGeometry(0.2, 0.2, 1.8, 12), silver, x, ride + 0.4, 0.3, Math.PI / 2); add(new THREE.ConeGeometry(0.2, 0.4, 12), std("#e8262b"), x, ride + 0.4, -0.8, -Math.PI / 2); }
  if (type === "shark") add(new THREE.ConeGeometry(0.35, 0.8, 4), paint, 0, ride + 1.15, 0.8, 0, Math.PI / 4).scale.set(0.3, 1, 1);
  if (def.dino) {   // 🦖 v1.44 King Chomp's car: spikes along the roof, teeth over the bumper, and a tail that curls up at the side
    for (const [z, h] of [[-0.35, 0.34], [0.05, 0.46], [0.45, 0.5], [0.8, 0.38]]) add(new THREE.ConeGeometry(0.27, h, 4), accent, 0, ride + 1.0 + h / 2, z, 0, Math.PI / 4).scale.set(0.5, 1, 1);
    for (const s of [-1, 1]) for (const [z, h] of [[-0.1, 0.24], [0.3, 0.3], [0.65, 0.24]]) add(new THREE.ConeGeometry(0.18, h, 4), accent, s * 0.42, ride + 0.96 + h / 2, z, 0, Math.PI / 4, -s * 0.35);
    for (let k = 0; k < 6; k++) add(new THREE.ConeGeometry(0.09, 0.2, 4), accent, -0.55 + k * 0.22, ride + 0.2, 1.52, 0, Math.PI / 4);
    const path = new THREE.CatmullRomCurve3([V(0.45, ride + 0.25, 1.2), V(0.8, ride + 0.28, 1.6), V(1.12, ride + 0.6, 1.8), V(1.2, ride + 1.05, 1.8), V(1.08, ride + 1.45, 1.75)]), n = 14, tube = new THREE.TubeGeometry(path, n, 0.25, 8), P = tube.attributes.position, c = V(0, 0, 0);
    for (let i = 0; i <= n; i++) { path.getPointAt(i / n, c); const k = 1 - 0.94 * i / n; for (let j = 0; j <= 8; j++) { const q = i * 9 + j; P.setXYZ(q, c.x + (P.getX(q) - c.x) * k, c.y + (P.getY(q) - c.y) * k, c.z + (P.getZ(q) - c.z) * k); } }
    tube.computeVertexNormals(); add(tube, paint, 0, 0, 0);
    for (const u of [0.45, 0.62, 0.78]) { path.getPointAt(u, c); add(new THREE.ConeGeometry(0.1, 0.24, 4), accent, c.x + 0.17 * (1.25 - u), c.y, c.z, 0, 0, -Math.PI / 2); }
  }
  if (type === "sub") { for (const x of [-0.95, 0.95]) add(new THREE.BoxGeometry(0.4, 0.06, 0.8), accent, x, ride + 0.4, 0.6); extra.prop = add(new THREE.BoxGeometry(0.9, 0.12, 0.05), silver, 0, ride + 0.32, 1.6); }
  if (type === "skis") { add(new THREE.BoxGeometry(1.0, 0.05, 0.08), dark, 0, ride + 1.03, 0.2); for (const [x, c] of [[-0.25, def.accent], [0.25, "#ff3fa4"]]) add(new RoundedBoxGeometry(0.14, 0.04, 2.0, 2, 0.02), std(c), x, ride + 1.07, 0.2); }
  if (type === "fire") { for (const x of [-0.4, 0.4]) add(new THREE.BoxGeometry(0.06, 0.06, 2.4), silver, x, ride + 1.05, 0.1); for (let k = 0; k < 6; k++) add(new THREE.BoxGeometry(0.8, 0.05, 0.05), silver, 0, ride + 1.05, -1 + k * 0.4); }
  if (type === "patrol") { extra.red = add(new THREE.BoxGeometry(0.4, 0.14, 0.3), std("#ff2a2a", { emissive: "#ff0000", emissiveIntensity: 1 }), -0.22, ride + 1.07, 0.18); extra.blue = add(new THREE.BoxGeometry(0.4, 0.14, 0.3), std("#2a6cff", { emissive: "#0040ff", emissiveIntensity: 1 }), 0.22, ride + 1.07, 0.18); }
  if (type === "rover") { add(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 6), silver, 0.5, ride + 1.2, 0.5); add(new THREE.SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), silver, 0.5, ride + 1.45, 0.5, Math.PI, 0, 0); }
  if (type === "galaxy") for (const [x, z] of [[-0.5, -0.8], [0.4, 0.9], [-0.3, 1.1], [0.55, -0.4]]) add(new THREE.SphereGeometry(0.06, 8, 6), std(def.accent, { emissive: def.accent, emissiveIntensity: 1 }), x, ride + 0.61, z);
  if (def.load != null) {   // 🚚 v1.49 the Coin Truck: a box on its back, and its coins in five parts that go one by one
    const box = std(boxColors(def, shade)[0], { roughness: 0.4 }), white = std("#ffffff"), gold = std("#ffd400", { roughness: 0.3, emissive: "#a06a00", emissiveIntensity: 0.55 });
    for (const x of [-0.92, 0.92]) add(new THREE.BoxGeometry(0.12, 0.7, 1.7), box, x, ride + 0.95, 0.72);
    for (const z of [-0.1, 1.54]) add(new THREE.BoxGeometry(1.94, 0.7, 0.12), box, 0, ride + 0.95, z);
    add(new THREE.BoxGeometry(1.98, 0.1, 0.16), white, 0, ride + 1.28, 1.54); add(new THREE.BoxGeometry(1.8, 0.06, 1.6), dark, 0, ride + 0.98, 0.72);
    add(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 18), gold, 0, ride + 0.94, 1.62, Math.PI / 2);
    const at = ([x, y], k, i) => [x * 1.7, ride + 1.2 + y * 1.7, 0.72 + (i - 1) * 0.4 * (k % 2 ? 1 : -1)];
    if (!def.spills) heapOf(def.load).forEach((q, n) => { add(new THREE.SphereGeometry(0.3, 12, 8), gold, ...at(q, Math.floor(n / 3), n % 3)).scale.y = 0.75; });   // v1.50 the player's own: its load never changes, so one mesh
    else extra.loads = [0, 1, 2, 3, 4].map(k => { const g = new THREE.Group(); for (const [i, q] of heapOf(5).slice(k * 3, k * 3 + 3).entries()) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), gold); m.scale.y = 0.75; m.position.set(...at(q, k, i)); g.add(m); } body.add(g); return g; });
  }
  extra.flames = [-0.42, 0.42].map(x => { const m = add(new THREE.ConeGeometry(0.17, 0.9, 10), new THREE.MeshBasicMaterial({ color: "#ffb02e", transparent: true, opacity: 0.9 }), x, ride + 0.3, 1.95, Math.PI / 2); m.castShadow = false; m.visible = false; return m; });
  // a soft round shadow right under the toy (grounds it on the plastic track)
  const blob = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.55 }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.03; blob.scale.set(1, 1.6, 1); g.add(blob);
  if (def.pet) { extra.pet = petMesh(def.pet); extra.pet.position.set(0, def.load != null ? ride + 1.32 : ["racer", "sport", "galaxy"].includes(type) ? ride + 0.97 : ride + 0.6, def.load != null ? 1.5 : 1.24);   // 🚚 on the rim of the truck's box
    body.add(extra.pet); posePet(extra.pet, 0, 0); }
  if (def.hat) {   // 🎩 v1.60 the hat's own drawing on a card that faces the camera: on the roof, or on the pet's head
    const k = def.pet ? 0.72 : 1.15, h = extra.hat = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(192, 192, (c, w) => drawHat(c, w / 2, w * 0.97, w * 0.94, def.hat, 0)), alphaTest: 0.4 }));
    h.userData.ownPic = true; h.scale.set(k, k, 1); h.center.set(0.5, 0.03); h.position.set(0, def.pet ? 0.86 : ride + (def.load != null ? 1.45 : type === "fire" || type === "patrol" ? 1.12 : 1.02), def.pet ? 0.3 : def.load != null ? 0.72 : 0.5); (def.pet ? extra.pet : body).add(h);
  }
  // every part that doesn't move on its own: one mesh per material
  const used = mergeStatic(body, new Set([...extra.flames, extra.prop, extra.red, extra.blue, extra.pet, extra.hat, ...(extra.loads || [])].filter(Boolean)));
  g.userData = { wheels, wr, extra, paint: used.get(paint) || paint, rainbow: !!def.rainbow, body, spring: { y: 0, v: 0, pitch: 0, pv: 0 }, blob };
  return g;
}
const wm = new THREE.Matrix4(), wr4 = new THREE.Matrix4();
function spinWheels(w, ang) {
  w.ang = ang; wr4.makeRotationX(ang);
  w.at.forEach((p, k) => { wm.makeTranslation(p.x, p.y, p.z).multiply(wr4); w.tires.setMatrixAt(k, wm); w.hubs.setMatrixAt(k, wm); });
  w.tires.instanceMatrix.needsUpdate = w.hubs.instanceMatrix.needsUpdate = true;
}

/* ---------- the playroom: a wooden floor, a play rug, walls, a big window and giant toys ---------- */
/* 💤 v1.27: Bedtime Dash's room at night. Glow-in-the-dark star wallpaper and a moon in the window (unlit, so they glow
   in the dim room), and a night lamp on the floor. The lights themselves dim in ToyView.mood. */
const nightPaper = () => { const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#1b2352"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff6a8"; c.shadowColor = "#fff6a8"; c.shadowBlur = 10; for (let i = 0; i < 9; i++) { const x = (i * 83) % w, y = (i * 137) % h; c.font = "48px sans-serif"; c.fillText("★", x, y); } c.shadowBlur = 0; c.fillStyle = "#8fd8ff"; for (let i = 0; i < 14; i++) c.fillRect((i * 53 + 20) % w, (i * 97 + 40) % h, 3, 3); }, 1); t.repeat.set(10, 3); return t; };
const nightWindow = () => canvasTex(320, 200, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#071040"); g.addColorStop(1, "#1d3a7a"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = "#ffffff"; for (let i = 0; i < 30; i++) c.fillRect((i * 71) % w, (i * 43) % h, 2, 2);
  c.fillStyle = "#fff4c2"; c.beginPath(); c.arc(w * 0.68, h * 0.38, 46, 0, 7); c.fill();
  c.fillStyle = "#0a1448"; c.beginPath(); c.arc(w * 0.68 + 22, h * 0.38 - 12, 42, 0, 7); c.fill();   // a crescent: the dark sky bites the moon
});
function nightLamp(room, p) {
  const lamp = new THREE.Group(); lamp.userData.nightLamp = true;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(5, 6, 3, 20), std("#ffffff")); base.position.y = 1.5; lamp.add(base);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffd98a" })); dome.position.y = 3; lamp.add(dome);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: blobGlow(), color: "#ffcf70", transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.scale.set(40, 40, 1); glow.position.y = 7; lamp.add(glow);
  lamp.scale.setScalar(1.8); lamp.position.set(p[0], 0, p[1]); room.add(lamp);
  return lamp;
}
let glowT = null;
const blobGlow = () => glowT ||= canvasTex(64, 64, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,0.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, w); });

export function playroom(scene, T) {
  const room = new THREE.Group(), night = !!T.track.night;
  const floorTex = canvasTex(512, 512, (c, w, h) => {
    for (let i = 0; i < 8; i++) { c.fillStyle = ["#d9a066", "#cf9459", "#e0aa70", "#c98d52"][i % 4]; c.fillRect(0, i * h / 8, w, h / 8); c.fillStyle = "rgba(90,50,20,.25)"; c.fillRect(0, i * h / 8, w, 3); c.fillRect(((i * 197) % w), i * h / 8, 3, h / 8); }
  }, 24);
  const dusk = night ? "#5a64a8" : "#ffffff";   // 💤 at night the floor and the rug are tinted dark blue (a color only, the same shader)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), std(dusk, { map: floorTex, roughness: 0.55 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; room.add(floor);
  // a round play rug under the track, with rings of color
  const rug = new THREE.Mesh(new THREE.CircleGeometry(300, 64), std(dusk, { map: canvasTex(512, 512, (c, w) => {
    const cols = ["#4fb6ff", "#ffd400", "#ff6b9d", "#5be36a", "#b46cff", "#ff8a00"];
    for (let i = 0; i < 12; i++) { c.fillStyle = cols[i % cols.length]; c.beginPath(); c.arc(w / 2, w / 2, w / 2 * (1 - i / 12), 0, 7); c.fill(); }
  }), roughness: 0.95 }));
  rug.rotation.x = -Math.PI / 2; rug.position.y = 0.15; rug.receiveShadow = true; room.add(rug);   // a little higher, so it never flickers into the floor far away
  // walls with star wallpaper, a baseboard and a big bright window
  let wallMat;
  if (night) wallMat = new THREE.MeshBasicMaterial({ map: nightPaper(), fog: false });   // the walls sit at the fog's far end: fogged, the stars went gray
  else {
    const paper = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#bfe4ff"; c.fillRect(0, 0, w, h); c.fillStyle = "#e9f6ff"; for (let i = 0; i < 9; i++) { const x = (i * 83) % w, y = (i * 137) % h; c.font = "40px sans-serif"; c.fillText("★", x, y); } }, 1);
    paper.repeat.set(10, 3);
    wallMat = std("#ffffff", { map: paper, roughness: 0.9 });
  }
  for (const [x, z, ry] of [[0, -700, 0], [0, 700, Math.PI], [-700, 0, Math.PI / 2], [700, 0, -Math.PI / 2]]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(1400, 420), wallMat); wall.position.set(x, 210, z); wall.rotation.y = ry; wall.receiveShadow = true; room.add(wall);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1400, 18, 4), std("#ffffff")); base.position.set(x, 9, z); base.rotation.y = ry; room.add(base);
  }
  const win = new THREE.Mesh(new THREE.PlaneGeometry(320, 200), night ? new THREE.MeshBasicMaterial({ map: nightWindow(), fog: false }) : new THREE.MeshBasicMaterial({ color: "#fffbe6" })); win.position.set(-150, 220, -698); room.add(win);
  for (const [w, h, x, y] of [[340, 14, -150, 320], [340, 14, -150, 120], [14, 214, -320, 220], [14, 214, 20, 220], [10, 200, -150, 220], [340, 8, -150, 220]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), std("#ffffff")); f.position.set(x, y, -696); room.add(f); }
  // giant toys, scattered where the track isn't
  // 🚆 nothing stands on the toy train's rail either
  // (v1.46: nor on the stretch the rare friend runs along)
  const rail = []; if (T.stroll) for (let s = T.stroll.s0; s <= T.stroll.s1; s += 8) rail.push(toyPoint(T, s, T.stroll.side * STROLL.x, 0));
  if (T.train) for (let s = T.train.s0; s <= T.train.s1; s += 8) rail.push(toyPoint(T, s, T.train.side * RAIL_X, 0));
  const r = rng(T.track.seed * 31), near = (x, z, pad) => { for (let i = 0; i < T.N; i += 20) if (Math.hypot(T.px[i] - x, T.pz[i] - z) < pad) return true; return rail.some(q => Math.hypot(q[0] - x, q[2] - z) < pad - 6); };
  const spot = pad => { for (let k = 0; k < 60; k++) { const x = (r() - 0.5) * 900, z = (r() - 0.5) * 700; if (!near(x, z, pad)) return [x, z]; } return null; };
  const letters = "ABCTURBO123";
  for (let k = 0; k < 14; k++) {
    const s = 10 + r() * 12, p = spot(s + 14); if (!p) continue;
    const col = ["#ff4f4f", "#4fb6ff", "#ffd400", "#5be36a", "#ff8ad8", "#b46cff"][k % 6], ch = letters[k % letters.length];
    const tex = canvasTex(128, 128, (c, w) => { c.fillStyle = col; c.fillRect(0, 0, w, w); c.strokeStyle = "#fff"; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, w - 16); c.fillStyle = "#fff"; c.font = "900 84px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ch, w / 2, w / 2 + 6); });
    const b = new THREE.Mesh(new RoundedBoxGeometry(s, s, s, 2, s * 0.06), std("#ffffff", { map: tex, roughness: 0.5 }));
    b.position.set(p[0], s / 2, p[1]); b.rotation.y = r() * Math.PI; b.castShadow = b.receiveShadow = true; room.add(b);
    if (k % 3 === 0) { const b2 = b.clone(); b2.position.y = s * 1.5; b2.rotation.y += 0.5; room.add(b2); }
  }
  for (let k = 0; k < 8; k++) {   // crayons lying on the floor
    const p = spot(30); if (!p) continue;
    const col = ["#e8262b", "#1f6fff", "#2fbf3a", "#ffd400", "#ff8a00", "#8a3cff"][k % 6], cr = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 34, 16), std(col, { roughness: 0.6 })); cr.add(body);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(2.2, 6, 16), std(col)); tip.position.y = 20; cr.add(tip);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 8, 16), std("#222")); band.position.y = -8; cr.add(band);
    cr.rotation.z = Math.PI / 2; cr.rotation.y = r() * Math.PI; cr.position.set(p[0], 2.2, p[1]); cr.traverse(m => { m.castShadow = true; }); room.add(cr);
  }
  for (let k = 0; k < 3; k++) {   // bouncy balls with stripes
    const p = spot(40); if (!p) continue;
    const tex = canvasTex(256, 128, (c, w, h) => { const cols = ["#ff4f4f", "#ffd400", "#4fb6ff", "#5be36a"]; for (let i = 0; i < 8; i++) { c.fillStyle = cols[(i + k) % 4]; c.fillRect(i * w / 8, 0, w / 8 + 1, h); } });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(16, 32, 20), plastic("#ffffff", { map: tex })); ball.position.set(p[0], 16, p[1]); ball.castShadow = true; room.add(ball);
  }
  { // a teddy bear sitting by the wall
    const p = spot(60) || [300, 250], bear = new THREE.Group(), fur = std("#b8793f", { roughness: 0.95 }), light = std("#e8c08a", { roughness: 0.95 });
    const s = (rad, x, y, z, m = fur) => { const o = new THREE.Mesh(new THREE.SphereGeometry(rad, 24, 16), m); o.position.set(x, y, z); o.castShadow = true; bear.add(o); return o; };
    s(26, 0, 26, 0); s(10, 0, 22, -20, light); s(19, 0, 62, 0); s(8, -15, 78, 0); s(8, 15, 78, 0); s(7, 0, 58, -16, light);
    s(3, -7, 66, -17, std("#222")); s(3, 7, 66, -17, std("#222")); s(3.2, 0, 59, -22, std("#222"));
    s(11, -22, 40, -8); s(11, 22, 40, -8); s(13, -16, 10, -18); s(13, 16, 10, -18);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(5, 2.5, 8, 16), std("#e8262b")); bow.position.set(0, 46, -16); bear.add(bow);
    bear.position.set(p[0], 0, p[1]); bear.lookAt(0, 0, 0); room.add(bear);
  }
  for (let k = 0; k < 5; k++) {   // towers of building bricks with studs on top
    const p = spot(30); if (!p) continue;
    const col = ["#e8262b", "#ffd400", "#1f6fff", "#2fbf3a", "#ff8a00"][k];
    const n = 2 + Math.floor(r() * 4);
    for (let j = 0; j < n; j++) {
      const brick = new THREE.Mesh(new THREE.BoxGeometry(16, 9.6, 8), plastic(["#e8262b", "#ffd400", "#1f6fff", "#2fbf3a", "#ff8a00"][(k + j) % 5]));
      brick.position.set(p[0] + (j % 2) * 4, 4.8 + j * 9.6, p[1]); brick.castShadow = brick.receiveShadow = true; room.add(brick);
      if (j === n - 1) for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) { const stud = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.6, 12), brick.material); stud.position.set(brick.position.x - 6 + a * 4, brick.position.y + 5.6, p[1] - 2 + b * 4); room.add(stud); }
    }
    void col;
  }
  // the lamp stands beside the track a little after the start, so it is in view in the first seconds (placed at random it was off screen)
  let lampAt = null; if (night) for (let s = 40; s < 200 && !lampAt; s += 10) for (const x of [30, -30]) { const q = toyPoint(T, s, x, 0); if (!lampAt && !near(q[0], q[2], 26)) lampAt = [q[0], q[2]]; }
  const lamp = night ? nightLamp(room, lampAt || spot(40) || [-260, 200]) : null;
  mergeStatic(room, new Set(lamp ? [lamp] : []), ROOM_CELL);
  scene.add(room);
  return room;
}

/* ---------- ☁️ v1.29 Cloud Kingdom: the sky around the track. Puffs of cloud under the track (where the playroom has
   stilts), clumps of cloud floating around and below it, and a castle on a big cloud far off. No floor: a flat sea of
   clouds below read as a white slope beside the track whenever the camera leaned on a banked curve ---------- */
const SKY_BG = "#9ed6ff";
export function skyland(scene, T) {
  const sky = new THREE.Group(), r = rng(T.track.seed * 31);
  const puffs = [];   // [x, y, z, size]
  const clump = (x, y, z, size, n = 5) => { for (let k = 0; k < n; k++) puffs.push([x + (r() - 0.5) * size * 1.6, y + (r() - 0.3) * size * 0.4, z + (r() - 0.5) * size * 1.6, size * (0.55 + r() * 0.45)]); };
  // under the track: a puff every 26 units (not under loops or gaps), a little below the road
  for (let i = 0; i < T.N; i += Math.round(26 / DS)) { if (T.flag[i] & 3) continue; const p = toyPoint(T, i * DS, 0, -2.2); clump(p[0], p[1] - 1.2, p[2], 3.4, 4); }
  const near = (x, z, pad) => { for (let i = 0; i < T.N; i += 20) if (Math.hypot(T.px[i] - x, T.pz[i] - z) < pad) return true; return false; };
  for (let k = 0, tries = 0; k < 70 && tries < 600; tries++) {   // floating clumps clear of the track, most of them below it
    const x = (r() - 0.5) * 1400, z = (r() - 0.5) * 1200, size = 9 + r() * 16, y = r() < 0.65 ? -90 + r() * 60 : -20 + r() * 110;
    if (near(x, z, size * 2 + 16) && y > -40) continue;
    clump(x, y, z, size, 6); k++;
  }
  const geo = new THREE.SphereGeometry(1, 16, 12), mat = std("#ffffff", { roughness: 0.95, emissive: "#cfdcff", emissiveIntensity: 0.3 });
  const im = new THREE.InstancedMesh(geo, mat, puffs.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  puffs.forEach(([x, y, z, sz], k) => { m4.compose(V(x, y, z), q, V(sz, sz * 0.62, sz)); im.setMatrixAt(k, m4); });
  im.castShadow = false; im.receiveShadow = false; sky.add(im);
  { // a castle on a big cloud far off: pink towers with pointed roofs
    let spot = null; for (let k = 0; k < 80 && !spot; k++) { const a = r() * Math.PI * 2, d = 420 + r() * 160, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!near(x, z, 160)) spot = [x, z]; }
    if (spot) {
      const castle = new THREE.Group(), wall = std("#ffd6ec", { roughness: 0.7 }), roof = std("#9a6bff", { roughness: 0.5 }), flagM = new THREE.MeshBasicMaterial({ color: "#ffd400", side: THREE.DoubleSide });
      for (const [x, z, h, rad] of [[0, 0, 70, 12], [-34, 10, 46, 8], [34, 10, 46, 8], [-20, -26, 38, 7], [22, -24, 40, 7]]) {
        const tw = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.08, h, 20), wall); tw.position.set(x, h / 2, z); castle.add(tw);
        const cone = new THREE.Mesh(new THREE.ConeGeometry(rad * 1.3, rad * 2.2, 20), roof); cone.position.set(x, h + rad * 1.1, z); castle.add(cone);
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.5), flagM); fl.position.set(x + 3, h + rad * 2.2 + 1.5, z); castle.add(fl);
      }
      const keep = new THREE.Mesh(new THREE.BoxGeometry(60, 26, 30), wall); keep.position.set(0, 13, 0); castle.add(keep);
      castle.position.set(spot[0], 10, spot[1]); castle.lookAt(0, 10, 0); sky.add(castle);
      const base = []; for (let k = 0; k < 9; k++) base.push([spot[0] + (r() - 0.5) * 110, 4 + r() * 6, spot[1] + (r() - 0.5) * 110, 26 + r() * 14]);
      const bm = new THREE.InstancedMesh(geo, mat, base.length); base.forEach(([x, y, z, sz], k) => { m4.compose(V(x, y, z), q, V(sz, sz * 0.5, sz)); bm.setMatrixAt(k, m4); }); sky.add(bm);
    }
  }
  scene.add(sky);
  return sky;
}
/* ☁️ the rainbow bands: six stripes painted on the road along each rainbow stretch, weaving where the race's band is */
export function rainbowBands(T) {
  if (!T.rainbows?.length) return null;
  const cols = ["#ff3b3b", "#ff9a1f", "#ffe11f", "#3fd65a", "#2f8fff", "#9a4dff"].map(c => new THREE.Color(c)), n = cols.length, w = 2 * RAINBOW.half / n;
  const pos = [], col = [];
  for (const rb of T.rainbows) for (let a = rb.s0; a < rb.s1; a += DS) {
    const b = Math.min(rb.s1, a + DS), xa = rainbowX(rb, a), xb = rainbowX(rb, b);
    for (let k = 0; k < n; k++) {
      const l = -RAINBOW.half + k * w, h = 0.06;
      pos.push(...toyPoint(T, a, xa + l, h), ...toyPoint(T, a, xa + l + w, h), ...toyPoint(T, b, xb + l, h), ...toyPoint(T, a, xa + l + w, h), ...toyPoint(T, b, xb + l + w, h), ...toyPoint(T, b, xb + l, h));
      for (let j = 0; j < 6; j++) col.push(cols[k].r, cols[k].g, cols[k].b);
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.receiveShadow = false; m.castShadow = false;
  return m;
}
/* ☁️ the bouncy clouds: a puffy white cloud in its lane on the road, which squashes when the car bounces off it */
export function cloudPads(T) {
  if (!T.clouds?.length) return null;
  const grp = new THREE.Group(), puff = new THREE.SphereGeometry(1, 16, 12), mat = std("#ffffff", { roughness: 0.9, emissive: "#ffffff", emissiveIntensity: 0.18 });
  const pads = T.clouds.map(cl => {
    const s = (cl.s0 + cl.s1) / 2, i = Math.floor(s / DS) % T.N, f = V(T.fx[i], T.fy[i], T.fz[i]), u = V(T.ux[i], T.uy[i], T.uz[i]), rt = V(T.rx[i], T.ry[i], T.rz[i]);
    const g = new THREE.Group(); g.position.set(...toyPoint(T, s, cl.x, 0)); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt, u, f.clone().negate()));
    const inner = new THREE.Group(); g.add(inner);
    for (const [x, y, z, rad] of [[0, 0.35, 0, 1.45], [-1.05, 0.25, 0.7, 1.0], [1.05, 0.25, -0.7, 1.0], [0.7, 0.3, 1.35, 0.95], [-0.75, 0.3, -1.35, 0.95]]) {
      const m = new THREE.Mesh(puff, mat); m.position.set(x, y, z); m.scale.set(rad, rad * 0.6, rad); m.castShadow = true; inner.add(m);
    }
    grp.add(g); return { g: inner, id: cl.id };
  });
  return { grp, pads };
}
/* 🧸 v1.64 Pillow road: a big soft pillow in its lane, which squashes as a cloud does */
export function pillowPads(T) {
  if (T.road !== "pillows") return null;
  const grp = new THREE.Group(), cloth = ["#ff4f9e", "#7a4cff", "#0fa5c8"].map(col => { const map = canvasTex(128, 128, (c, w) => {   // a white border, dots and a button, seen from above
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, w); c.fillStyle = col; c.fillRect(9, 9, w - 18, w - 18); c.fillStyle = "#ffffff"; for (const [x, y, r] of [[34, 34, 8], [94, 34, 8], [34, 94, 8], [94, 94, 8], [64, 64, 11]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }); return std("#ffffff", { map, roughness: 0.9, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.05 }); });
  // a square cushion: thick in the middle, thin at its edges, with its four corners pulled out
  const soft = new THREE.BoxGeometry(2, 2, 2, 12, 2, 12), P = soft.attributes.position, UV = soft.attributes.uv;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), thick = 0.1 + 0.9 * Math.sqrt(Math.max(0, (1 - x ** 4) * (1 - z ** 4))), pull = 0.86 + 0.14 * x * x * z * z; UV.setXY(i, (x + 1) / 2, (z + 1) / 2); P.setXYZ(i, x * pull, y * thick, z * pull); } soft.computeVertexNormals();
  const pads = T.clouds.map((cl, k) => {
    const s = (cl.s0 + cl.s1) / 2, i = Math.floor(s / DS) % T.N, f = V(T.fx[i], T.fy[i], T.fz[i]), u = V(T.ux[i], T.uy[i], T.uz[i]), rt = V(T.rx[i], T.ry[i], T.rz[i]);
    const g = new THREE.Group(); g.position.set(...toyPoint(T, s, cl.x, 0)); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt, u, f.clone().negate()));
    const inner = new THREE.Group(); g.add(inner);
    // it leans toward the car, so its top with the border and dots is what a player sees
    const m = new THREE.Mesh(soft, cloth[k % 3]); m.position.set(0, 1.15, 0); m.rotation.x = 0.6; m.scale.set(1.45, 0.8, 1.6); m.castShadow = true; inner.add(m); grp.add(g); return { g: inner, id: cl.id };
  });
  return { grp, pads };
}
/* 🧱 v1.64 Block road: every toy block of the towers in one mesh, each in its own color */
export function blockMesh(T, tex) {
  if (T.road !== "blocks" || !T.blocks.length) return null;
  const n = T.blocks.length * BLOCKS.high, m = new THREE.InstancedMesh(new RoundedBoxGeometry(BLOCKS.size, BLOCKS.size, BLOCKS.size, 2, 0.14), std("#ffffff", { map: tex, roughness: 0.4 }), n), c = new THREE.Color();
  for (let i = 0; i < n; i++) m.setColorAt(i, c.set(["#ff4f4f", "#3f9dff", "#3fd65a", "#b46cff", "#ff8a1f"][(i * 3 + (i >> 1)) % 5]));
  m.castShadow = true; m.frustumCulled = false; return m;
}
const bM = new THREE.Matrix4(), bB = new THREE.Matrix4(), bQ = new THREE.Quaternion(), bR = new THREE.Quaternion(), bE = new THREE.Euler(), bP = V(), bS = V(), bA = V(), bU = V(), bF = V(), bAt = [0, 0, 0], bT = new THREE.Quaternion();
/* the towers near a car at dist, at the race's time t: standing, or flying off from the moment they were hit (all of it follows from that moment, so a replay shows it too) */
export function placeBlocks(m, T, dist, t, all) {
  let lo = Infinity, hi = -1; const H = BLOCKS.high, Z = BLOCKS.size;
  for (let k = 0; k < T.blocks.length; k++) {
    const b = T.blocks[k], d = (((b.s - dist) % T.L) + T.L) % T.L, u = t - b.hitAt; if (!all && d > 230 && d < T.L - 40 && !(u >= 0 && u < 1.5)) continue;   // v1.76 a smashed tower is moved until it is gone: a fast car was past it sooner, and its blocks stood still in the air
    const fly = u >= 0 && u < 0.75, gone = u >= 0.75 && u < BLOCKS.back - 0.3, i = b.i;
    bA.set(T.rx[i], T.ry[i], T.rz[i]); bU.set(T.ux[i], T.uy[i], T.uz[i]); bF.set(-T.fx[i], -T.fy[i], -T.fz[i]); bQ.setFromRotationMatrix(bB.makeBasis(bA, bU, bF));
    for (let j = 0; j < H; j++) {
      const id = k * H + j; lo = Math.min(lo, id); hi = Math.max(hi, id);
      let x = b.x, h = Z * (j + 0.5), s = b.s, size = gone ? 0 : u >= 0 && !fly ? Math.min(1, Math.max(0, (u - BLOCKS.back + 0.3) / 0.3)) : 1; bR.copy(bQ);
      if (fly) { x += b.dir * (9 + 5 * j) * u; s += b.v * (1.1 + 0.12 * j) * u; h += (8 + 4 * j) * u - 12 * u * u; bR.multiply(bT.setFromEuler(bE.set(-6 * u, 3 * u * b.dir, -5 * u * b.dir))); size = Math.min(1, (0.75 - u) * 3); }   // off to the side and ahead, and soon gone: a smash comes every third of a second, and the road stays in view
      toyPoint(T, s, x, h, bAt); bM.compose(bP.set(bAt[0], bAt[1], bAt[2]), bR, bS.setScalar(size)); m.setMatrixAt(id, bM);
    }
  }
  if (hi >= 0) { const im = m.instanceMatrix; im.clearUpdateRanges(); if (!all) im.addUpdateRange(lo * 16, (hi - lo + 1) * 16); im.needsUpdate = true; }
}
/* 🎈 v1.65 Balloon road: every balloon on its string in one mesh, and the scraps of the popped ones in another, each three in one color */
export function balloonMesh(T) {
  if (T.road !== "balloons") return null;
  const body = new THREE.SphereGeometry(1, 20, 16); body.scale(1, 1.18, 1); const knot = new THREE.ConeGeometry(0.22, 0.32, 8); knot.translate(0, -1.28, 0); const line = new THREE.CylinderGeometry(0.045, 0.045, 1.5, 5); line.translate(0, -2.1, 0);
  const bits = []; for (let k = 0; k < 18; k++) { const a = k * 2.4, y = 1 - 2 * (k + 0.5) / 18, r = Math.sqrt(1 - y * y), g = new THREE.TetrahedronGeometry(0.12 + 0.05 * (k % 3)); g.rotateX(k); g.rotateZ(k * 1.7); g.translate(Math.cos(a) * r, y, Math.sin(a) * r); bits.push(g); }
  const n = T.blocks.length, c = new THREE.Color(), grp = new THREE.Group(), whole = new THREE.InstancedMesh(mergeGeometries([body, knot, line]), std("#ffffff", { roughness: 0.18, emissive: "#ffffff", emissiveIntensity: 0.04 }), n), pop = new THREE.InstancedMesh(mergeGeometries(bits), new THREE.MeshBasicMaterial({ color: "#ffffff" }), n);
  for (let i = 0; i < n; i++) { c.set(["#ff2f45", "#ffd21f", "#1f8cff", "#25c95a"][T.blocks[i].n % 4]); whole.setColorAt(i, c); pop.setColorAt(i, c); }
  for (const m of [whole, pop]) { m.frustumCulled = false; grp.add(m); } whole.castShadow = true; return { grp, whole, pop };
}
/* how big a balloon is drawn, ahead: how far it is before the car. One the car drove past stands between the camera and the car and hid all of it, so it shrinks away right behind the car */
export const balloonSize = ahead => Math.min(1, Math.max(0, 1 + (ahead + 0.5) / 1.5));
/* the balloons near a car at dist, at the race's time t: bobbing on their strings, or in scraps for a moment after a pop (all of it follows from the moment of the pop, so a replay shows it too) */
export function placeBalloons(M, T, dist, t, all) {
  let lo = Infinity, hi = -1;
  for (let k = 0; k < T.blocks.length; k++) {
    const b = T.blocks[k], d = (((b.s - dist) % T.L) + T.L) % T.L; if (!all && d > 230 && d < T.L - 40) continue;
    const u = t - b.hitAt, i = b.i, burst = u >= 0 && u < 0.4, size = u >= 0 && u < BLOCKS.back - 0.3 ? 0 : u >= 0 && u < BLOCKS.back ? (u - BLOCKS.back + 0.3) / 0.3 : balloonSize(d > T.L / 2 ? d - T.L : d); lo = Math.min(lo, k); hi = Math.max(hi, k);
    bA.set(T.rx[i], T.ry[i], T.rz[i]); bU.set(T.ux[i], T.uy[i], T.uz[i]); bF.set(-T.fx[i], -T.fy[i], -T.fz[i]); bQ.setFromRotationMatrix(bB.makeBasis(bA, bU, bF)); bR.copy(bQ).multiply(bT.setFromEuler(bE.set(0, 0, 0.09 * Math.sin(t * 2.2 + k))));
    toyPoint(T, b.s, b.x, 2.75 + 0.12 * Math.sin(t * 2.6 + k * 1.3), bAt); M.whole.setMatrixAt(k, bM.compose(bP.set(bAt[0], bAt[1], bAt[2]), bR, bS.setScalar(size)));
    // the scraps fly on with the car for a moment, wider and wider, and shrink away
    toyPoint(T, b.s + (burst ? b.v * 0.9 * u : 0), b.x + (burst ? b.dir * 3 * u : 0), 2.75 + 2 * u, bAt); M.pop.setMatrixAt(k, bM.compose(bP.set(bAt[0], bAt[1], bAt[2]), bQ, bS.setScalar(burst ? 0.9 + 5 * u : 0)));
  }
  if (hi >= 0) for (const m of [M.whole, M.pop]) { const im = m.instanceMatrix; im.clearUpdateRanges(); if (!all) im.addUpdateRange(lo * 16, (hi - lo + 1) * 16); im.needsUpdate = true; }
}
/* 💨 wind flags: a pole on each side of the track every 14 units along a wind stretch, its flag pointing the way the wind
   blows, so the player sees the wind coming before the car feels it. Small, red and yellow, and high on its pole: big
   white flags read as sails, and the one pointing in over the road crossed it */
export function windFlags(T) {
  if (!T.winds?.length) return null;
  const grp = new THREE.Group(), pole = new THREE.CylinderGeometry(0.1, 0.1, 4.6, 8), poleM = std("#ffffff"), flags = [];
  const shape = new THREE.BufferGeometry(); shape.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, -0.7, 0, 1.5, -0.35, 0], 3)); shape.computeVertexNormals();
  for (const w of T.winds) for (let s = w.s0 + 4; s < w.s1 - 2; s += 14) for (const side of [-1, 1]) {
    const i = Math.floor(s / DS) % T.N, rt = V(T.rx[i], T.ry[i], T.rz[i]), u = V(T.ux[i], T.uy[i], T.uz[i]), f = V(T.fx[i], T.fy[i], T.fz[i]);
    const g = new THREE.Group(); g.position.set(...toyPoint(T, s, side * (HW + 1.3), 0)); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt, u, f.clone().negate()));
    const p = new THREE.Mesh(pole, poleM); p.position.y = 2.3; g.add(p);
    const fl = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ color: (s / 14 | 0) % 2 ? "#ff3b3b" : "#ffd400", side: THREE.DoubleSide }));
    fl.position.set(0, 4.55, 0); fl.scale.x = w.dir; g.add(fl); flags.push(fl);
    grp.add(g);
  }
  return { grp, flags };
}

/* ---------- 📦 v1.27: an open toy box on the floor under Toy Box Jump's big gap ---------- */
export function toyBox(T) {
  const g = T.gaps.find(q => q.big); if (!g) return null;
  const s = (g.s0 + g.s1) / 2, i = Math.floor(s / DS) % T.N, c = toyPoint(T, s, 0, 0);
  let low = Infinity; for (let k = g.i0; k <= g.i1; k++) low = Math.min(low, T.py[k % T.N]);
  const L = g.s1 - g.s0 - 3, W = 2 * HW + 7, H = Math.max(1.5, Math.min(5, low - 1.4)), t = 0.6;
  const box = new THREE.Group(); box.userData.toyBox = true;
  const side = canvasTex(256, 64, (x, w, h) => { const cols = ["#e8262b", "#1f8cff", "#ffd400", "#2fbf3a"]; for (let k = 0; k < 8; k++) { x.fillStyle = cols[k % 4]; x.fillRect(k * w / 8, 0, w / 8 + 1, h); } x.fillStyle = "#ffffff"; x.font = "900 44px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; for (let k = 0; k < 4; k++) x.fillText("★", (k + 0.5) * w / 4, h / 2 + 2); });
  const wall = plastic("#ffffff", { map: side }), inside = std("#ffd400", { roughness: 0.6 });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; box.add(m); return m; };
  add(new THREE.BoxGeometry(W, 0.4, L), inside, 0, 0.2, 0);
  for (const x of [-W / 2, W / 2]) add(new RoundedBoxGeometry(t, H, L, 2, 0.2), wall, x, H / 2, 0);
  for (const z of [-L / 2, L / 2]) add(new RoundedBoxGeometry(W, H, t, 2, 0.2), wall, 0, H / 2, z);
  // toys inside: bouncy balls and blocks, peeking over the edge
  const r = rng(T.track.seed * 53), cols = ["#ff4f4f", "#4fb6ff", "#ffd400", "#5be36a", "#ff8ad8", "#b46cff"];
  for (let k = 0; k < 14; k++) {
    const x = (r() - 0.5) * (W - 3), z = (r() - 0.5) * (L - 3), col = cols[k % cols.length];
    if (k % 2) add(new THREE.SphereGeometry(1.2, 16, 12), plastic(col), x, Math.min(H - 0.4, 1.2 + r() * H * 0.6), z);
    else add(new RoundedBoxGeometry(2, 2, 2, 2, 0.2), plastic(col), x, Math.min(H - 0.6, 1 + r() * H * 0.5), z).rotation.set(r(), r() * 3, r());
  }
  mergeStatic(box);
  box.position.set(c[0], 0, c[2]); box.rotation.y = Math.atan2(T.fx[i], T.fz[i]);
  return box;
}

/* ---------- 🚆 v1.27: the toy train on its rail beside Choo-Choo Chase ---------- */
const railPoint = (T, s, out = V()) => { const p = toyPoint(T, s, T.train.side * RAIL_X, 0); return out.set(p[0], 0.3, p[2]); };
export function trainMeshes(T) {
  if (!T.train) return null;
  const grp = new THREE.Group(), { s0, s1 } = T.train, n = Math.ceil(s1 - s0);
  const rails = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.3, 1.04), std("#c3cad6", { metalness: 0.6, roughness: 0.3 }), n * 2 + 4);
  const ties = new THREE.InstancedMesh(new THREE.BoxGeometry(4.2, 0.22, 0.7), std("#8a5a2b", { roughness: 0.85 }), Math.ceil(n / 2) + 1);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), a = V(), b = V(), dir = V(), side = V(), one = V(1, 1, 1), Y = V(0, 1, 0);
  let nr = 0, nt = 0;
  for (let k = 0; k < n; k++) {
    railPoint(T, s0 + k, a); railPoint(T, s0 + k + 1, b); dir.subVectors(b, a).normalize(); side.crossVectors(Y, dir);
    q.setFromAxisAngle(Y, Math.atan2(dir.x, dir.z)); const mid = a.clone().add(b).multiplyScalar(0.5);
    for (const x of [-1.45, 1.45]) { m4.compose(mid.clone().addScaledVector(side, x).setY(0.55), q, one); rails.setMatrixAt(nr++, m4); }
    if (k % 2 === 0) { m4.compose(mid.clone().setY(0.3), q, one); ties.setMatrixAt(nt++, m4); }
  }
  rails.count = nr; ties.count = nt; grp.add(rails, ties);
  for (const s of [s0, s1]) { const p = railPoint(T, s), stop = new THREE.Mesh(new RoundedBoxGeometry(3, 1.6, 1, 2, 0.2), plastic("#e8262b")); stop.position.set(p.x, 1, p.z); stop.rotation.y = Math.atan2(dir.x, dir.z); grp.add(stop); }
  // the engine and its wagons, built facing +z (the way the train rolls)
  const pieces = [];
  const piece = (build) => { const g = new THREE.Group(), add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; }; build(add); mergeStatic(g); g.scale.setScalar(TRAIN_SCALE); grp.add(g); pieces.push(g); return g; };
  const black = std("#1b1b22", { roughness: 0.7 }), wheel = new THREE.CylinderGeometry(0.62, 0.62, 0.4, 14), gold = std("#ffcf3a", { metalness: 0.6, roughness: 0.3 });
  const wheels = (add, zs) => { for (const z of zs) for (const x of [-1.2, 1.2]) add(wheel, black, x, 0.95, z, 0, 0, Math.PI / 2); };
  piece(add => {   // the engine: a red body, a green boiler, a tall chimney, a blue cab with a yellow roof
    add(new RoundedBoxGeometry(2.4, 1.2, 4.8, 2, 0.2), plastic("#e8262b"), 0, 1.6, 0);
    add(new THREE.CylinderGeometry(0.95, 0.95, 3, 18), plastic("#2fbf3a"), 0, 2.9, 0.7, Math.PI / 2);
    add(new THREE.CylinderGeometry(0.6, 0.45, 2.4, 14), black, 0, 4.8, 1.7);
    add(new THREE.CylinderGeometry(0.95, 0.6, 0.6, 14), black, 0, 6.2, 1.7);
    add(new RoundedBoxGeometry(2.4, 2.2, 1.7, 2, 0.2), plastic("#1f6fff"), 0, 3.2, -1.5);
    add(new RoundedBoxGeometry(2.8, 0.3, 2.1, 2, 0.1), plastic("#ffd400"), 0, 4.45, -1.5);
    add(new THREE.CylinderGeometry(0.35, 0.35, 0.2, 12), gold, 0, 2.9, 2.25, Math.PI / 2);
    add(new THREE.ConeGeometry(1.1, 1, 4), plastic("#ffd400"), 0, 1.3, 2.6, Math.PI / 2, Math.PI / 4);
    wheels(add, [-1.5, 0, 1.5]);
  });
  const cargo = [["#1f8cff", "ball"], ["#ffd400", "blocks"], ["#ff8ad8", "ball"]];
  for (let k = 0; k < TRAIN_CARS; k++) piece(add => {
    const [col, what] = cargo[k % cargo.length];
    add(new RoundedBoxGeometry(2.4, 1.4, 4.4, 2, 0.2), plastic(col), 0, 1.7, 0);
    if (what === "ball") add(new THREE.SphereGeometry(1.15, 18, 12), plastic(["#ff4f4f", "#5be36a"][k % 2]), 0, 3.2, 0);
    else for (const [x, z, c] of [[-0.5, -0.9, "#e8262b"], [0.5, 0.2, "#2fbf3a"], [-0.3, 1.2, "#1f6fff"]]) add(new RoundedBoxGeometry(1, 1, 1, 2, 0.12), plastic(c), x, 2.9, z);
    wheels(add, [-1.4, 1.4]);
  });
  // smoke puffs from the chimney while it rolls, from a small pool
  const puffMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85, depthWrite: false });
  const puffs = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), puffMat.clone()); m.visible = false; m.userData.age = 9; grp.add(m); return m; });
  return { grp, pieces, puffs, nextPuff: 0, puffT: 0 };
}
const tA = V(), tB = V(), tM = new THREE.Matrix4();
export function placeTrain(tr, T, s, dt, rolling) {
  tr.pieces.forEach((g, k) => {
    const at = s - k * WAGON; railPoint(T, at - 0.6, tA); railPoint(T, at + 0.6, tB);
    g.position.copy(tA).add(tB).multiplyScalar(0.5).setY(0); g.rotation.y = Math.atan2(tB.x - tA.x, tB.z - tA.z);
  });
  tr.puffT -= dt;
  if (rolling && tr.puffT <= 0) {   // a new puff at the chimney's top
    tr.puffT = 0.22; const m = tr.puffs[tr.nextPuff++ % tr.puffs.length], e = tr.pieces[0];
    m.position.set(0, 6.8, 1.7).applyMatrix4(tM.compose(e.position, e.quaternion, e.scale)); m.userData.age = 0; m.visible = true;
  }
  for (const m of tr.puffs) {
    if (!m.visible) continue;
    m.userData.age += dt; const a = m.userData.age;
    if (a > 1.4) { m.visible = false; continue; }
    m.position.y += dt * 3; m.scale.setScalar(TRAIN_SCALE * (1 + a * 1.6)); m.material.opacity = 0.85 * (1 - a / 1.4);
  }
}

/* ---------- 💤 v1.27: the player's headlights on Bedtime Dash: two soft beams and a pool of light on the track ahead ---------- */
export function headlights() {
  const g = new THREE.Group(); g.userData.headlights = true;
  const add = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = false; g.add(m); return m; };
  const beam = new THREE.MeshBasicMaterial({ color: "#fff1b8", transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });   // faint: brighter, they read as a bubble on the car ahead
  for (const x of [-0.55, 0.55]) { const c = add(new THREE.Mesh(new THREE.ConeGeometry(1.7, 11, 18, 1, true), beam), x, 0.72, -7); c.rotation.x = Math.PI / 2 + 0.04; }
  for (const x of [-0.55, 0.55]) add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.05), new THREE.MeshBasicMaterial({ color: "#fffbe0" })), x, 0.72, -1.53);
  const pool = add(new THREE.Mesh(new THREE.PlaneGeometry(6.5, 12), new THREE.MeshBasicMaterial({ map: blobGlow(), color: "#ffd77a", transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })), 0, 0.06, -9);
  pool.rotation.x = -Math.PI / 2;
  return g;
}

/* ---------- 💥 v1.48 Last Car Out: the sign over the next line, built at the middle of the road facing the cars ---------- */
function outGate() {
  const grp = new THREE.Group(), ink = plastic("#10142a"), tex = canvasTex(512, 96, (c, w, h) => drawOutSign(c, 3, 3, w - 6, h - 6)), face = new THREE.MeshBasicMaterial({ map: tex });
  for (const x of [-HW - 1, HW + 1]) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 9.5, 12), ink); pole.position.set(x, 4.25, 0); grp.add(pole); }
  const sign = new THREE.Mesh(new THREE.BoxGeometry(2 * HW + 3, 2.4, 0.3), [ink, ink, ink, ink, face, face]); sign.position.set(0, 8.6, 0); grp.add(sign);
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2 * HW, 1.6), new THREE.MeshBasicMaterial({ map: canvasTex(192, 16, (c, w, h) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#e8262b"; c.fillRect(i * w / 12, 0, w / 12, h); } }) })); stripe.rotation.x = -Math.PI / 2; stripe.position.y = 0.05; grp.add(stripe);
  return grp;
}

/* ---------- the track: plastic pieces with walls, stilts, a start arch, booster stations ---------- */
function trackMeshes(T, pal, sky = false) {
  const grp = new THREE.Group(), N = T.N;
  // cross-section (right, up) of a track piece, going around: outer wall, inner wall, road, inner wall, outer wall, bottom
  const O = HW + 0.35;
  const prof = [[-O, -0.35], [-O, WALL_H], [-HW, WALL_H], [-HW, 0], [HW, 0], [HW, WALL_H], [O, WALL_H], [O, -0.35], [-O, -0.35]];
  const pos = [], col = [], c1 = new THREE.Color(pal[0]), c2 = new THREE.Color(pal[1]), joint = new THREE.Color(pal[0]).multiplyScalar(0.88), edge = new THREE.Color("#ffffff");
  const P = (i, x, h) => toyPoint(T, i * DS, x, h);
  const PIECE = 24;
  for (let e = 0; e < prof.length - 1; e++) {
    const [ax, ah] = prof[e], [bx, bh] = prof[e + 1];
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      if ((T.flag[i] & 2) || (T.flag[j] & 2)) continue;   // no track over a jump's gap
      const a0 = P(i, ax, ah), b0 = P(i, bx, bh), a1 = P(i + 1, ax, ah), b1 = P(i + 1, bx, bh);
      pos.push(...a0, ...b0, ...a1, ...b0, ...b1, ...a1);
      const piece = Math.floor(i * DS / PIECE), isJoint = (i * DS) % PIECE < DS * 1.2;
      const c = e === 1 || e === 5 ? edge : isJoint ? joint : piece % 2 && e !== 3 ? c2 : c1;   // v1.68 the floor keeps one color: floor and walls changing together read as a glass wall across the road
      for (let k = 0; k < 6; k++) col.push(c.r, c.g, c.b);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  // the road only receives shadows: casting them redrew its 30,000+ triangles in the shadow pass every frame (v1.10).
  // Shared corners are merged (an indexed mesh) and the plastic is a plain shiny material, not a clear-coated one.
  // smooth shading along each piece (v1.11): shared corners of the same color are merged, then normals are averaged
  geo.deleteAttribute("normal"); const roadGeo = mergeVertices(geo); roadGeo.computeVertexNormals();
  const road = new THREE.Mesh(roadGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.05, side: THREE.DoubleSide }));
  road.castShadow = false; road.receiveShadow = true; grp.add(road);
  // stilts down to the floor (not under loops or gaps)
  const stilt = new THREE.CylinderGeometry(0.45, 0.6, 1, 10), stMat = plastic(pal[1]), list = [];
  for (let i = 0; i < N && !sky; i += Math.round(10 / DS)) {
    if (T.flag[i] & 3) continue;
    for (const x of [-HW + 0.6, HW - 0.6]) { const p = P(i, x, -0.35); if (p[1] > 0.2) list.push(p); }
  }
  const st = new THREE.InstancedMesh(stilt, stMat, list.length), m4 = new THREE.Matrix4();
  list.forEach((p, k) => { m4.compose(V(p[0], p[1] / 2, p[2]), new THREE.Quaternion(), V(1, p[1], 1)); st.setMatrixAt(k, m4); });
  st.castShadow = false; grp.add(st);
  // loop stands: two posts beside each loop, up to its middle (a double loop has one at each end, outside both circles)
  for (const lp of sky ? [] : T.loops) {
    const mid = (lp.s0 + lp.s1) / 2, c = toyPoint(T, lp.s0, 0, 0), top = toyPoint(T, mid, 0, 0);
    for (const s of [lp.first !== false && lp.s0 + 2, lp.last !== false && lp.s1 - 2].filter(Boolean)) {
      const b = toyPoint(T, s, s < mid ? -HW - 1.4 : HW + 1.4, 0), post = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, top[1] - 3, 10), stMat);
      post.position.set(b[0], (top[1] - 3) / 2, b[2]); post.castShadow = true; grp.add(post);
    }
    void c;
  }
  // start / finish arch with a checkered banner
  const chk = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? "#111" : "#fff"; c.fillRect(i * w / 16, j * h / 4, w / 16, h / 4); } });
  const fwd = V(T.fx[0], T.fy[0], T.fz[0]), arch = new THREE.Group();
  // the poles stand on the road's two edges and reach the same height, so the banner hangs level on a banked start
  const A = startArch(T);
  for (const p of [A.L, A.R]) { const h = A.top - p[1], pole = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, h, 12), plastic("#e8262b")); pole.position.set(p[0], p[1] + h / 2, p[2]); pole.castShadow = true; arch.add(pole); }
  const c0 = A.mid, banner = new THREE.Mesh(new THREE.BoxGeometry(A.width, 1.6, 0.3), [std("#ffd400"), std("#ffd400"), std("#ffd400"), std("#ffd400"), std("#fff", { map: chk }), std("#fff", { map: chk })]);
  banner.position.set(...c0); banner.lookAt(c0[0] + fwd.x, c0[1], c0[2] + fwd.z); arch.add(banner); grp.add(arch);
  // the start line lies on the road surface itself (a flat plane floated half in, half out of a banked road)
  const SL = startLine(T), lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(SL.flat(), 3)); lineGeo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2));
  lineGeo.setIndex([0, 2, 1, 1, 2, 3]); lineGeo.computeVertexNormals();
  const line = new THREE.Mesh(lineGeo, std("#fff", { map: canvasTex(128, 16, (c, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? "#111" : "#fff"; c.fillRect(i * w / 16, j * h / 2, w / 16, h / 2); } }) }));
  line.material.side = THREE.DoubleSide; grp.add(line);
  // booster stations: a yellow gateway with two big spinning tires that fling cars forward, and glowing arrows
  const wheels = [], arrows = [];
  for (const b of T.boosts) {
    const s = (b.s0 + b.s1) / 2, i = Math.floor(s / DS) % N, f = V(T.fx[i], T.fy[i], T.fz[i]), u = V(T.ux[i], T.uy[i], T.uz[i]), rt = V(T.rx[i], T.ry[i], T.rz[i]);
    const basis = new THREE.Matrix4().makeBasis(rt, u, f.clone().negate()), q = new THREE.Quaternion().setFromRotationMatrix(basis);
    const station = new THREE.Group(); station.position.set(...toyPoint(T, s, 0, 0)); station.quaternion.copy(q);
    const yellow = plastic("#ffd400"), red = plastic("#e8262b");
    for (const x of [-HW - 1.6, HW + 1.6]) {
      const tower = new THREE.Mesh(new RoundedBoxGeometry(2.4, 4.2, 5, 2, 0.3), yellow); tower.position.set(x, 1.6, 0); tower.castShadow = true; station.add(tower);
      const wheel = new THREE.Group(); wheel.position.set(x * 0.86, 1.1, 0);
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.9, 20), std("#1b1b22", { roughness: 0.8 })); wheel.add(tire);
      const hubm = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.95, 12), red); wheel.add(hubm);
      for (let k = 0; k < 3; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.97, 0.25), std("#c9ced8", { metalness: 0.7, roughness: 0.3 })); sp.rotation.y = k * Math.PI / 3; wheel.add(sp); }
      mergeStatic(wheel); station.add(wheel); wheels.push(wheel);
    }
    const roof = new THREE.Mesh(new RoundedBoxGeometry(2 * HW + 5.6, 1.2, 5, 2, 0.3), red); roof.position.set(0, 4.1, 0); roof.castShadow = true; station.add(roof);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.1), new THREE.MeshBasicMaterial({ map: canvasTex(256, 56, (c, w, h) => { c.fillStyle = "#ffd400"; c.fillRect(0, 0, w, h); c.fillStyle = "#e8262b"; c.font = "900 40px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; drawEmojiText(c, "⚡ BOOST ⚡", w / 2, h / 2 + 2); }) }));
    sign.position.set(0, 4.1, 2.52); sign.rotation.y = Math.PI; station.add(sign);
    const sign2 = sign.clone(); sign2.position.z = -2.52; sign2.rotation.y = 0; station.add(sign2);
    grp.add(station);
    for (let k = 0; k < 3; k++) {
      const ar = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.2, 3), new THREE.MeshBasicMaterial({ color: "#3cf2ff", transparent: true, opacity: 0.85 }));
      const p = toyPoint(T, b.s0 - 8 + k * 3.4, 0, 0.05), ai = Math.floor((b.s0 - 8 + k * 3.4) / DS) % N;
      ar.position.set(...p); ar.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(T.rx[ai], T.ry[ai], T.rz[ai]), V(T.fx[ai], T.fy[ai], T.fz[ai]), V(T.ux[ai], T.uy[ai], T.uz[ai]).negate()));
      ar.scale.set(1, 1, 0.05); grp.add(ar); arrows.push(ar);
    }
  }
  mergeStatic(grp, new Set([road, st, ...wheels, ...arrows]), ROOM_CELL);
  return { grp, wheels, arrows };
}

const worldKey = race => race.T.track.id + (race.T.road ? "~" + race.T.road : "") + (dressed(race) && "@" + dressed(race));   // v1.64 a crazy race's road is a world of its own, and v1.71 so is a road in another look
export class ToyView {
  /* opts.light: the tablet look. No edge smoothing, simple shadows, plain (not clear-coated) plastic, no reflection
     map and 75% resolution: far less work and memory for a tablet's graphics chip, so its 3D doesn't give up. */
  /* opts.tier: "full" (shiny), "light" (tablets: no edge smoothing, simple shadows, plain plastic, no reflections,
     75% resolution) or "min" (no shadows at all, flat-lit plastic, 65% resolution). PowerVR graphics chips (Pixel 10)
     always get "min": their drivers give up on big shadow and plastic shaders. */
  constructor(glCanvas, overlay, opts = {}) {
    this.gl = glCanvas; this.ov = overlay; this.ctx = overlay.getContext("2d");
    this.gpu = gpuName();
    let tier = opts.tier || (opts.light ? "light" : "full");
    if (/PowerVR|Imagination/i.test(this.gpu)) tier = "min";
    this.tier = tier; this.light = tier !== "full"; this.min = tier === "min";
    const R = this.renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: !this.light, powerPreference: this.min ? "default" : "high-performance" });
    R.shadowMap.enabled = !this.min; R.shadowMap.type = this.light ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; R.toneMapping = this.min ? THREE.NoToneMapping : THREE.NeutralToneMapping; R.toneMappingExposure = 1.0;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color("#bfe4ff"); this.scene.fog = new THREE.Fog("#bfe4ff", 260, 900);   // the same color as the sky behind it (v1.11)
    // Shiny reflections need a room "environment map", which needs half-float render targets. Many tablets can't
    // render to those, and a broken map blows the whole picture out to white. No support: no map (safe look).
    this.diag = { why: "" };
    R.debug.onShaderError = (gl, program, vs, fs) => { this.diag.why = this.diag.why || "shader"; this.badShader = true; };
    const gl = R.getContext(), halfOk = R.capabilities.isWebGL2 ? !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float")) : !!gl.getExtension("EXT_color_buffer_half_float");
    if (halfOk && !this.light) { const pm = new THREE.PMREMGenerator(R); this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); }
    else this.diag.why = "no half-float targets";
    this.scene.environmentIntensity = 0.8;
    this.checkT = 0; this.safe = this.light; this.quietSafe = this.light;   // the light look starts plain (no "Simple 3D" note)
    glCanvas.addEventListener("webglcontextlost", e => { e.preventDefault(); this.diag.why = "context lost"; this.lost = true; this.lostHidden = document.hidden; });
    glCanvas.addEventListener("webglcontextrestored", () => { this.lost = false; });
    this.camera = new THREE.PerspectiveCamera(62, 16 / 9, 0.3, 2000);
    this.hemi = new THREE.HemisphereLight("#fff6e0", "#c08a55", this.light ? 1.6 : 1.1); this.scene.add(this.hemi);   // brighter without reflections
    const sun = this.sun = new THREE.DirectionalLight("#fff1d0", 2.4);
    sun.castShadow = !this.min; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 400 }); sun.shadow.bias = -0.0005;
    this.scene.add(sun, sun.target);
    const rim = this.rim = new THREE.DirectionalLight("#d6ecff", 0.9); rim.position.set(80, 60, 140); this.scene.add(rim);   // a cool rim light from behind
    this.coinGeo = new THREE.CylinderGeometry(0.75, 0.75, 0.18, 20);
    // v1.30: a coin's faces are painted like the coin on the counter (a dark gold rim, a bright middle, a shine) and
    // not lit, so no light or tone mapping turns them brown or peach. A lit metal coin read as a "mud splat", and a lit
    // bright yellow one as a flat orange disc, in two picture reviews. The edge stays lit, a darker gold.
    this.coinFace = new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, coinFace), toneMapped: false });
    this.coinMat = [std("#e0a000", { roughness: 0.35, emissive: "#a86a00", emissiveIntensity: 0.4 }), this.coinFace, this.coinFace];   // side, top, bottom
    this.boxTex = canvasTex(128, 128, (c, w) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, w); c.fillStyle = "#222"; c.font = "900 96px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", w / 2, w / 2 + 8); });
    // 🧱 v1.64 a toy block's side: a white frame and a star, colored block by block
    this.blockTex = canvasTex(128, 128, (c, w) => { c.fillStyle = "#e9e9e9"; c.fillRect(0, 0, w, w); c.strokeStyle = "#ffffff"; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, w - 16); c.fillStyle = "#ffffff"; c.font = "900 84px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("★", w / 2, w / 2 + 4); });
    this.trackId = null; this.cars = new Map(); this.camPos = V(); this.camUp = V(0, 1, 0); this.lastT = 0; this.sparks = [];
  }

  /* build (or reuse) everything for this race */
  reset(race) {
    const T0 = race.T, look = dressed(race), night = look ? DARK.has(look) : !!T0.track.night;
    const T = look && night !== !!T0.track.night ? { ...T0, track: { ...T0.track, night } } : T0;   // v1.71 in another look the light is the look's own: a bedtime road is bright in Candy Land
    if (this.trackId !== worldKey(race)) {
      if (this.world) { this.scene.remove(this.world); this.world.traverse(m => { if (m.isInstancedMesh) m.dispose(); m.geometry?.dispose(); (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => { x?.map?.dispose(); x?.dispose?.(); }); }); }
      this.world = new THREE.Group(); this.scene.add(this.world);
      const pal = T.track.pal || ["#ff7a1a", "#ff9b45"];
      const sky = T.track.world === "cloud" && !look;   // ☁️ v1.29: Cloud Kingdom races in the sky, not in the playroom
      const wild = T.track.world === "jungle" && !look;   // 🦕 M8: the Dino Jungle, on the ground like the playroom
      this.room = look ? dressland(this.world, T, look, this.light) : sky ? skyland(this.world, T) : wild ? jungleland(this.world, T) : playroom(this.world, T);
      this.tm = trackMeshes(T, pal, sky); this.world.add(this.tm.grp);
      this.rainbow = rainbowBands(T); if (this.rainbow) this.world.add(this.rainbow);
      this.pads = pillowPads(T) || cloudPads(T); if (this.pads) this.world.add(this.pads.grp);
      this.flags = windFlags(T); if (this.flags) this.world.add(this.flags.grp);
      this.mud = mudPatches(T); if (this.mud) this.world.add(this.mud);
      this.vines = vineMeshes(T); if (this.vines) this.world.add(this.vines.grp);
      const logs = logBridges(T); if (logs) this.world.add(logs);   // 🪵 v1.43
      this.herd = herdMeshes(T); if (this.herd) this.world.add(this.herd.grp);   // 👣 v1.43
      this.coins = new THREE.InstancedMesh(this.coinGeo, this.coinMat, T.coins.length); this.coins.castShadow = true; this.world.add(this.coins);
      this.blocks = blockMesh(T, this.blockTex); if (this.blocks) this.world.add(this.blocks);   // 🧱 v1.64
      this.balloons = balloonMesh(T); if (this.balloons) this.world.add(this.balloons.grp);   // 🎈 v1.65
      this.eggs = eggMeshes(T); if (this.eggs) this.world.add(this.eggs.grp);   // 🥚 v1.66
      const nb = T.boxes.length * 3;
      this.boxes = new THREE.InstancedMesh(new RoundedBoxGeometry(1.6, 1.6, 1.6, 2, 0.25), plastic("#ffffff", { map: this.boxTex, transparent: true, opacity: 0.95 }), Math.max(1, nb));
      this.boxes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, nb) * 3), 3); this.world.add(this.boxes);
      // v1.27: the new Toy tracks' things (each null on a track without it), and the room's lights for this track
      this.box = toyBox(T); if (this.box) this.world.add(this.box);
      this.train = trainMeshes(T); if (this.train) this.world.add(this.train.grp);
      this.mood(night, sky, wild, look);
      this.trackId = worldKey(race); this.blocksFor = null;
    }
    // free the old cars (and the old shield) so GPU memory doesn't grow race after race
    const free = o => o.traverse(m => { if (m.isInstancedMesh) m.dispose(); m.geometry?.dispose(); (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => x?.dispose?.()); });
    for (const g of this.cars.values()) { this.scene.remove(g); g.traverse(m => { if (m.userData.ownPic) m.material.map?.dispose(); }); free(g); }
    if (this.shield) { this.scene.remove(this.shield); free(this.shield); }
    this.friendFor(race);   // 🌴 v1.45 this race's rare friend, or none
    this.cars = new Map();
    const make = (key, def, ghost) => { const g = carMesh(def); this.carShadows(g); if (ghost) g.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.4; m.castShadow = false; } }); this.scene.add(g); this.cars.set(key, g); return g; };
    const me = make("p", race.player.def); me.scale.setScalar(race.mySize || 1);   // v1.64 tiny cars, giant rivals
    if (night) me.add(headlights());   // 💤 headlights on at bedtime
    race.rivals.forEach((c, k) => { const g = make("r" + k, c.def); g.scale.setScalar(race.rivalSize || 1); if (c.week && !race.dare) g.add(this.targetBadge()); if (c.dare) g.add(this.dareBadge(c.def.hat));
      const Z = race.rivalSize || 1, b = Z !== 1 && g.children.find(o => o.userData.badge); if (b) { b.position.y = 1.9 + (b.position.y - 1.9) / Z; b.scale.divideScalar(Z); } });   // the mark keeps its own size, right over a giant's or a tiny car's roof
    if (race.trial && race.ghost) make("g", race.ghostDef, true);
    if (this.gate) { this.scene.remove(this.gate); this.gate.traverse(m => [].concat(m.material || []).forEach(x => x.map?.dispose())); free(this.gate); this.gate = null; }
    if (this.bears) { this.scene.remove(this.bears.grp); free(this.bears.grp); this.bears = null; }
    if (race.ice) { this.bears = bearMeshes(race, night); this.scene.add(this.bears.grp); if (this.lite) this.bears.grp.traverse(m => { m.castShadow = false; }); }   // 🧸 v1.83 the teddy run
    if (race.knock) { this.gate = outGate(); this.scene.add(this.gate); }   // 💥 v1.48 the next line of Last Car Out
    this.shield = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 16), new THREE.MeshBasicMaterial({ color: "#3cf2ff", transparent: true, opacity: 0.18 })); this.scene.add(this.shield);
    this.snapCam = true;
    if (this.safe) { this.safe = false; this.goSafe(); }   // everything just built gets the safe look too
  }

  /* 🌴 v1.45 the rare friend of this race. A sweep or a test can bring another one to a race that runs (draw looks) */
  friendFor(race) {
    const id = race.rare?.f.id || null; if (this.wildId === id && this.wildRace === race.raceSeq) return;
    if (this.wild) { this.scene.remove(this.wild); this.wild.traverse(m => { m.geometry?.dispose(); m.material?.dispose?.(); }); }
    this.wildId = id; this.wildRace = race.raceSeq; this.wild = id ? wildMesh(id, !!race.T.track.night) : null;
    if (this.wild) { this.scene.add(this.wild); if (this.safe) { this.safe = false; this.goSafe(); } }
  }

  /* 💤 the room's lights: the sunny playroom, or the dim blue room at bedtime (only colors and strengths change, so
     every material keeps the shader it was built with) */
  mood(night, sky = false, wild = false, look = "") {
    const bg = night ? wild ? JUNGLE_NIGHT : "#1b2352" : sky ? SKY_BG : wild ? JUNGLE_BG : "#bfe4ff";   // the night wallpaper's own blue, so no dark wedge shows above the walls
    this.scene.background.set(bg); this.scene.fog.color.set(bg); this.scene.fog.near = night ? 50 : 260; this.scene.fog.far = night ? 330 : sky ? 1100 : 900;   // at night the far floor sinks into the dark
    this.hemi.color.set(night ? "#8c9dff" : "#fff6e0"); this.hemi.groundColor.set(night ? "#2a2050" : sky ? "#e4dcff" : wild ? "#7fb35a" : "#c08a55"); this.hemi.intensity = (this.light ? 1.6 : 1.1) * (night ? 0.3 : 1);
    this.sun.color.set(night ? "#9fb4ff" : "#fff1d0"); this.sun.intensity = night ? 0.35 : 2.4;
    this.rim.intensity = night ? 0.35 : 0.9; this.scene.environmentIntensity = night ? 0.09 : 0.8;   // the room reflection lights the floor most: at 0.35 the night floor looked like day
    if (look) {   // v1.71 the look's own sky above its painted wall, and its haze. In the dark ones the road is lit more than at bedtime, since nothing else on it glows
      this.scene.background.set(THEMES[look].sky[0]); this.scene.fog.color.set(hazeOf(look)); this.scene.fog.near = night ? 90 : 260; this.scene.fog.far = night ? 620 : 900; this.hemi.groundColor.set(THEMES[look].grass[1]);
      if (night) { this.hemi.intensity = (this.light ? 1.6 : 1.1) * 0.7; this.sun.intensity = 1.1; this.scene.environmentIntensity = 0.3; }
    }
    this.night = night;
  }

  /* Right after the first frames, look at a few pixels: if the picture is blown out to plain white (or a shader
     failed to build on this tablet's graphics chip), switch to the safe look: no reflections, plainer materials. */
  watchdog(W, H) {
    if (this.safe || this.checkT > 40) return;
    this.checkT++;
    if (this.badShader) { this.goSafe(); return; }
    if (this.checkT !== 8 && this.checkT !== 40) return;
    const gl = this.renderer.getContext(), px = new Uint8Array(4);
    let white = 0, n = 0;
    for (const [u, v] of [[0.2, 0.3], [0.5, 0.3], [0.8, 0.3], [0.2, 0.6], [0.5, 0.6], [0.8, 0.6], [0.3, 0.85], [0.5, 0.85], [0.7, 0.85]]) {
      gl.readPixels(Math.floor(W * u), Math.floor(H * v), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); n++;
      if (px[0] > 180 && px[1] > 215 && px[2] > 235) white++;   // white, or just the pale sky / fog: nothing drawn there
    }
    this.diag.white = white + "/" + n;
    if (white >= 8) { this.diag.why = this.diag.why || "white picture"; this.goSafe(); }
  }
  goSafe() {
    if (this.safe) return;
    this.safe = true;
    this.scene.environment?.dispose(); this.scene.environment = null;   // free the reflection map's memory too (v1.11)
    // one new material per old one, so meshes that shared a material still share one (v1.10: the safe look used to
    // make a new material for every mesh, 193 became 335)
    const made = new Map(), swap = m => { if (!m) return m; if (!made.has(m)) made.set(m, make(m)); return made.get(m); };
    const make = m => {
      if (this.min && m && (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) {
        const l = new THREE.MeshLambertMaterial({ color: m.color, map: m.map, vertexColors: m.vertexColors, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, transparent: m.transparent, opacity: m.opacity, side: m.side });
        m.dispose(); return l;
      }
      if (!m || !m.isMeshPhysicalMaterial) return m;
      const s = new THREE.MeshStandardMaterial({ color: m.color, map: m.map, vertexColors: m.vertexColors, roughness: Math.max(0.5, m.roughness), metalness: Math.min(0.2, m.metalness), emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, transparent: m.transparent, opacity: m.opacity, side: m.side });
      m.dispose(); return s;
    };
    this.scene.traverse(o => { if (o.material) o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material); });
    // the things that animate a material keep pointing at the one now in use (v1.11: rainbow paint and the coin
    // twinkle used to stop after the swap)
    for (const g of this.cars.values()) { const d = g.userData; if (made.has(d.paint)) d.paint = made.get(d.paint); }
    this.coinMat = this.coinMat.map(m => made.get(m) || m);   // the coin faces are unlit and stay, so their twinkle keeps going
    this.safeMats = true; this.safeMsg = !this.quietSafe;
    console.warn("Turbo Dash: Toy Track World switched to the safe 3D look (" + this.diag.why + ")");
  }

  /* Simple effects (or the tablet look): a smaller shadow map, a slightly lower resolution (v1.10), and the cars
     only keep their soft round blob shadows instead of real ones (v1.10) */
  /* everything this view holds on the graphics chip (v1.11: called when a lost context is replaced) */
  dispose() {
    for (const o of [this.world, ...this.cars.values(), this.shield].filter(Boolean)) o.traverse(m => { if (m.isInstancedMesh) m.dispose(); m.geometry?.dispose(); (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => { x?.map?.dispose(); x?.dispose?.(); }); });
    this.scene.environment?.dispose(); this.sun.shadow.map?.dispose();
    this.renderer.dispose();
  }

  setLite(lite) {
    lite = lite || this.light;
    if (this.lite === lite) return;
    this.lite = lite; this.cam = null;
    for (const g of this.cars.values()) this.carShadows(g);
    if (this.min) return;   // no shadows to resize
    const n = lite ? 512 : 1024; this.sun.shadow.mapSize.set(n, n); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null;
  }
  /* 🎯 the rival of the week's target badge: a sprite that rides above its car (one texture for the whole view; the
     sprite's own material is freed with the car, the texture stays) */
  targetBadge() {
    this.badgeTex ||= canvasTex(128, 160, (x, w) => drawTargetBadge(x, w / 2, 154, 46));
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.badgeTex, transparent: true, depthWrite: false }));
    s.scale.set(1.3, 1.625, 1); s.position.set(0, 3.1, 0); s.renderOrder = 2; s.userData.badge = true;
    return s;
  }
  /* 🎩 v1.60 the mark over the rival with a hat, in the same way (its picture is this hat's, freed with the car) */
  dareBadge(id) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 160, (x, w) => drawDareBadge(x, w / 2, 154, 46, id)), transparent: true, depthWrite: false }));
    s.scale.set(1.5, 1.875, 1); s.position.set(0, 4, 0); s.renderOrder = 2; s.userData.badge = s.userData.ownPic = true;
    return s;
  }
  /* fade a whole car toward an opacity (1 = solid). Each car has its own materials, so only this car changes. */
  fadeCar(g, to, dt) {
    const d = g.userData, was = d.fade ?? 1;
    const now = Math.abs(to - was) < 0.02 ? to : was + (to - was) * (1 - Math.exp(-dt * 10));
    if (now === was && d.fadeSet) return;
    d.fade = now; d.fadeSet = true;
    g.traverse(m => {
      if (!m.material || m === d.blob) return;
      for (const x of Array.isArray(m.material) ? m.material : [m.material]) {
        const o = x.userData.o0 ||= { t: x.transparent, o: x.opacity };
        const tr = o.t || now < 0.99;
        if (x.transparent !== tr) { x.transparent = tr; x.needsUpdate = true; }
        x.opacity = o.o * now;
      }
    });
  }
  carShadows(g) { const on = !this.lite; g.traverse(m => { if (m.isMesh && m !== g.userData.blob && !m.material?.transparent) m.castShadow = on; }); }

  /* 📺 v1.39 the race jumped to another moment (a replay starts or ends): the camera snaps to the car instead of gliding
     there, and the landing already counted on that moment's car is not a new bump */
  cut(race) {
    this.snapCam = true; this.lastT = race.t; this.landSeen = race.player.landN || 0;
    race.rivals.forEach((c, k) => { const g = this.cars.get("r" + k); if (g) g.userData.wasAir = c.air || 0; });
  }

  /* place a car on the track (s along, x sideways, h above) facing forward, tilted with the track */
  place(g, T, s, x, h, yaw = 0) {
    const L = T.L, ss = ((s % L) + L) % L, f = ss / DS, i = Math.floor(f) % T.N, j = (i + 1) % T.N, u = f - Math.floor(f);
    const mix = (A, B, C) => V(A[i] + (A[j] - A[i]) * u, B[i] + (B[j] - B[i]) * u, C[i] + (C[j] - C[i]) * u);
    const fw = mix(T.fx, T.fy, T.fz).normalize(), up = mix(T.ux, T.uy, T.uz).normalize(), rt = V().crossVectors(fw, up).normalize();
    up.crossVectors(rt, fw).normalize();
    g.position.set(...toyPoint(T, s, x, h));
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt, up, fw.clone().negate()));
    if (yaw) g.rotateY(yaw);
    return { fw, up, rt };
  }

  /* the toy's body on its springs: a kick on landing, a little rattle at speed, a lean into turns */
  bounce(g, dt, kick, speed, lean) {
    const d = g.userData, s = d.spring; if (!d.body || dt <= 0) return;
    if (kick) { s.v -= Math.min(6, kick * 0.18); s.pv += Math.min(1.2, kick * 0.03); }
    s.v += (-160 * s.y - 11 * s.v) * dt; s.y += s.v * dt;
    s.pv += (-120 * s.pitch - 9 * s.pv) * dt; s.pitch += s.pv * dt;
    const rattle = this.lite ? 0 : (Math.random() - 0.5) * 0.03 * Math.min(1, speed / 40);
    d.body.position.y = Math.max(-0.18, s.y) + rattle;
    d.body.rotation.x = s.pitch * 0.25; d.body.rotation.z = -lean * 0.07;
  }

  spinCar(g, speed, dt, fast, t) {
    const d = g.userData;
    if (speed * dt) spinWheels(d.wheels, (d.wheels.ang - speed * dt / d.wr) % (Math.PI * 2));
    for (const fl of d.extra.flames) { fl.visible = fast; if (fast) fl.scale.set(1, 0.8 + Math.random() * 0.6, 1); }
    if (d.extra.prop) d.extra.prop.rotation.z += dt * 20;
    if (d.extra.red) { const on = Math.sin(t * 12) > 0; d.extra.red.material.emissiveIntensity = on ? 1.5 : 0.1; d.extra.blue.material.emissiveIntensity = on ? 0.1 : 1.5; }
    if (d.rainbow) d.paint.color.setHSL((t * 0.2) % 1, 0.9, 0.55);
  }

  draw(race) {
    const T = race.T, R = this.renderer, W = this.ov.width, H = this.ov.height;
    if (!this.world || this.trackId !== worldKey(race)) this.reset(race);
    const key = W + "x" + H;
    if (this.cam !== key) { const k = (this.min ? 0.65 : this.light ? 0.75 : 1) * (this.lite ? 0.85 : 1); R.setPixelRatio(1); R.setSize(Math.round(W * k), Math.round(H * k), false); this.camera.aspect = W / H; this.camera.updateProjectionMatrix(); this.cam = key; }
    const t = race.t, dt = Math.min(0.05, Math.max(0, t - this.lastT)); this.lastT = t;
    const p = race.player, fast = race.nitroT > 0 || race.boostT > 0;
    // cars
    const pg = this.cars.get("p");
    const fr = this.place(pg, T, p.dist, p.x, Math.max(-12, p.air), -(race.steerVis || 0) * 0.18);
    // 🎢 a Stunt Show flip (src/stunt.js): the whole toy turns nose first over its side axis, around its middle
    const flip = (p.flipA || 0) % 1, pPos = pg.position.clone();   // the camera follows the car's place, not its flip
    if (flip) { pg.translateY(FLIP_MID); pg.rotateX(-flip * Math.PI * 2); pg.translateY(-FLIP_MID); }
    // ☁️ v1.29 the round shadow stays down on the road while the car is in the air (it rode up with the car, so a car in
    // the air looked like it sat on whatever was under it), smaller and fainter the higher the car is; none over a gap
    const blob = pg.userData.blob, inAir = p.air > 0.2 && p.fallT <= 0, overGap = T.flag[Math.floor((((p.dist % T.L) + T.L) % T.L) / DS) % T.N] & 2;
    const bk = inAir ? Math.max(0.4, 1 - p.air * 0.1) : 1;
    blob.visible = !flip && !(inAir && overGap); blob.position.y = (T.muds.length ? 0.14 : 0.03) - (inAir ? p.air : 0);   // 🦕 over the mud, which is painted on the road
    blob.scale.set(bk, 1.6 * bk, 1); blob.material.opacity = 0.55 * bk;
    this.spinCar(pg, p.speed, dt, fast, t);
    if (pg.userData.extra.pet) posePet(pg.userData.extra.pet, t, petCheer(race, 1));   // 🐾 v1.40
    const kick = (p.landN || 0) !== this.landSeen ? p.landV : 0; this.landSeen = p.landN || 0;
    this.bounce(pg, dt, kick, p.speed, race.steerVis || 0);
    if (this.bears && race.ice) placeBears(this.bears, race, pg, t);   // 🧸
    // 📷 in a photo, a rival between the camera and the player is left out (the camera is placed here first, and
    // again below where the race camera would go)
    const phCam = this.shot ? (photoCamera(this.camera, pPos, fr, this.shot), this.camera.updateMatrixWorld(), this.camera.position.clone()) : null, phAim = phCam && pPos.clone().addScaledVector(fr.up, PHOTO_AIM);
    const inPhotoWay = at => inTheWay(phCam, phAim, at) || (at.distanceTo(phCam) < phAim.distanceTo(phCam) - IN_WAY_GAP && offPicture(at.clone().project(this.camera)));
    race.rivals.forEach((c, k) => {
      const g = this.cars.get("r" + k); if (!g) return; this.place(g, T, c.dist, c.x, c.air || 0, c.knockT > 0 ? Math.sin(t * 30) * 0.4 : 0); this.spinCar(g, c.speed, dt, false, t);
      // a rival in the gap between the camera and the player turns see-through, so it never fills the picture (v1.13)
      const gap = p.dist - c.dist, way = phCam ? inPhotoWay(g.position.clone().addScaledVector(fr.up, PHOTO_AIM)) : gap > 0.4 && gap < CAM_BACK + 1.5 * (race.rivalSize || 1) && p.fallT <= 0;
      g.visible = !(phCam && way) && !isOut(c);   // 📷 a car in the way of the photo camera is left out (see-through, it read as a glitch in a still picture)
      this.fadeCar(g, way && !phCam ? 0.2 : 1, this.shot ? 1 : dt);
      if (g.userData.extra.loads) g.userData.extra.loads.forEach((q, i) => { q.visible = i < c.def.load; });   // 🚚
      if (c.week || c.dare) { const b = g.children.find(o => o.userData.badge); if (b) b.visible = !this.shot && !(c.mood && faceShow(race) > 0); }   // the face shows first; 📷 a photo has no badge
      const up = g.userData.wasAir > 0.3 && !(c.air > 0.3); g.userData.wasAir = c.air || 0;
      this.bounce(g, dt, up ? 8 : 0, c.speed, 0);
    });
    this.coinFace.color.setScalar(0.86 + 0.14 * Math.max(0, Math.sin(t * 6)));   // coins twinkle (the face is unlit, so its color is the twinkle)
    if (this.gate) {   // 💥 v1.48 it stands over the next line, square to the road there
      const line = nextLine(race); this.gate.visible = line !== null && (line - p.dist < 400 || race.state === "countdown");   // (drawn once in the countdown, so its shader is built before the race)
      if (this.gate.visible) { const i = sampleAt(T, line), m = new THREE.Matrix4().makeBasis(V(T.rx[i], T.ry[i], T.rz[i]), V(T.ux[i], T.uy[i], T.uz[i]), V(-T.fx[i], -T.fy[i], -T.fz[i])); this.gate.position.set(...toyPoint(T, line, 0, 0)); this.gate.quaternion.setFromRotationMatrix(m); }
    }
    const gg = this.cars.get("g");
    if (gg) { const gp = race.state !== "countdown" && race.ghostAt(race.raceTime); gg.visible = !!gp; if (gp) this.place(gg, T, gp.dist, gp.x, gp.air); }
    this.shield.visible = race.shieldT > 0 && (race.shieldT > 1.5 || Math.sin(t * 30) > 0);
    if (this.shield.visible) this.shield.position.copy(pg.position).addScaledVector(fr.up, 0.9);
    // coins and boxes
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), zero = V(0, 0, 0), one = V(1, 1, 1), e = new THREE.Euler();
    // coins spin, but only the ones near the player are re-sent to the graphics chip (v1.10; a picked-up coin once)
    const taken = T.coins.reduce((n, c) => n + (c.taken ? 1 : 0), 0), all = taken !== this.coinsTaken || this.coinsFor !== T;
    this.coinsTaken = taken; this.coinsFor = T;
    const near = c => { const d = ((c.s - p.dist) % T.L + T.L) % T.L; return d < 220 || d > T.L - 30; };
    let lo = Infinity, hi = -1;
    T.coins.forEach((c, k) => {
      if (!all && !near(c)) return;
      lo = Math.min(lo, k); hi = Math.max(hi, k);
      if (c.taken) { m4.compose(zero, q, zero); this.coins.setMatrixAt(k, m4); return; }
      const ci = c.i, up = V(T.ux[ci], T.uy[ci], T.uz[ci]);
      const pos = V(...toyPoint(T, c.s, c.x, c.h + 1)); e.set(Math.PI / 2, 0, t * 3 + k); q.setFromEuler(e);
      if (Math.abs(up.y) < 0.9) q.premultiply(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), up));
      m4.compose(pos, q, c.big ? bS.setScalar(c.big) : one); this.coins.setMatrixAt(k, m4);
    });
    const im = this.coins.instanceMatrix;
    if (hi >= 0) { im.clearUpdateRanges(); if (!all) im.addUpdateRange(lo * 16, (hi - lo + 1) * 16); im.needsUpdate = true; }
    const col = new THREE.Color();
    T.boxes.forEach((b, k) => b.xs.forEach((bx, n) => {
      const id = k * 3 + n, gone = b.until[n] > t;
      e.set(Math.sin(t * 2 + id) * 0.25, t * 1.7 + id, 0); q.setFromEuler(e);   // spin upright with a small wobble (a full tumble showed the "?" upside down)
      m4.compose(V(...toyPoint(T, b.s, bx, 1.4 + Math.sin(t * 3 + id) * 0.2)), q, gone ? zero : one); this.boxes.setMatrixAt(id, m4);
      col.setHSL(((t * 0.4 + id * 0.13) % 1), 0.9, 0.6); this.boxes.setColorAt(id, col);
    }));
    this.boxes.instanceMatrix.needsUpdate = true; if (this.boxes.instanceColor) this.boxes.instanceColor.needsUpdate = true;
    if (this.blocks) { placeBlocks(this.blocks, T, p.dist, t, this.blocksFor !== race.raceSeq); this.blocksFor = race.raceSeq; }   // 🧱 v1.64
    if (this.balloons) { placeBalloons(this.balloons, T, p.dist, t, this.blocksFor !== race.raceSeq); this.blocksFor = race.raceSeq; }   // 🎈 v1.65
    if (this.eggs) { placeEggs(this.eggs, T, race, t, this.blocksFor !== race.raceSeq); this.blocksFor = race.raceSeq; }   // 🥚 v1.66
    for (const w of this.tm.wheels) w.rotation.y += dt * 14;
    if (this.train) placeTrain(this.train, T, trainAt(T, p.dist), dt, trainRolling(T, p.dist));
    // ☁️ a cloud squashes flat and springs back when the player bounces off it, and breathes a little otherwise
    if (this.pads) for (const pd of this.pads.pads) {
      const b = race.bounceAt, k = b && b.id === pd.id ? (t - b.t) / 0.45 : 9;
      const sq = k >= 0 && k < 1 ? Math.sin(Math.PI * k) * (1 - k * 0.4) : 0, idle = 0.04 * Math.sin(t * 3 + pd.id);
      pd.g.scale.set(1 + 0.25 * sq, 1 - 0.55 * sq + idle, 1 + 0.25 * sq);
    }
    if (this.vines) placeVines(this.vines, T, race, t);   // 🦕
    if (this.herd) placeHerd(this.herd, T, race, t);   // 👣
    this.friendFor(race); if (this.wild) placeWild(this.wild, T, race, t);   // 🌴
    if (this.room?.userData.dinos) jungleTick(this.room, t); if (this.room?.userData.cut) dressTick(this.room, this.camera);   // 🎪
    if (this.flags) this.flags.flags.forEach((fl, k) => { fl.rotation.y = 0.25 * Math.sin(t * 9 + k); });
    this.tm.arrows.forEach((a, k) => { a.material.opacity = 0.35 + 0.6 * Math.max(0, Math.sin(t * 8 - k * 1.2)); });
    // sun follows the player so the shadows are crisp nearby
    this.sun.position.copy(pPos).add(V(-60, 120, -90)); this.sun.target.position.copy(pPos);
    // chase camera: behind and above, turning with the track (upside down in loops!)
    const falling = p.fallT > 0;
    if (!falling) {
      // the camera rides the track itself a few steps behind the car, so it stays on the inside of loops and curves
      // (v1.13: closer and a little lower than before, so the player's car is big and low in the picture)
      const back = this.place(this.camProbe ||= new THREE.Object3D(), T, p.dist - CAM_BACK, p.x * 0.6, 0);
      const want = this.camProbe.position.clone().addScaledVector(back.up, 3.0 + Math.max(0, p.air) * (p.cloud || p.vine >= 0 ? 0.2 : 0.6));   // ☁️ a cloud bounce: the car climbs in the picture
      const k = this.snapCam ? 1 : 1 - Math.exp(-dt * 7);
      // smooth the camera's offset from the car, not its place in the room: smoothing the place made it trail
      // further behind the faster the car went (v1.13), so the car looked small at race speed
      const off = want.sub(pPos); if (this.snapCam || !this.camOff) this.camOff = off.clone(); else this.camOff.lerp(off, k);
      this.camPos.copy(pPos).add(this.camOff); this.camUp.lerp(fr.up, this.snapCam ? 1 : 1 - Math.exp(-dt * 5)).normalize(); this.snapCam = false;
      this.look = pPos.clone().addScaledVector(fr.fw, 8).addScaledVector(fr.up, 1.0);
    }
    const shake = race.shake > 0 && !this.shot ? race.shake * 0.4 : 0;
    this.camera.position.copy(this.camPos).add(V((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake, 0));
    this.camera.up.copy(this.camUp); this.camera.lookAt(this.look);
    // 📷 v1.36 Photo mode (src/photo.js): the camera on the shot, placed in the car's own directions (back along the
    // track, up from it, to its right) and looking at the car, so it circles the car in a loop as on the floor
    if (this.shot) photoCamera(this.camera, pPos, fr, this.shot);
    this.camera.fov = 62 + (fast && !this.shot ? 8 : 0) * 1; this.camera.updateProjectionMatrix();
    if (this.safeMsg) { this.safeMsg = false; race.popup("🧸 Simple 3D", "#ffffff"); }
    if (this.lost) { this.overlay(race, W, H, t, fast, falling); return; }
    R.render(this.scene, this.camera);
    this.watchdog(this.gl.width, this.gl.height);
    this.overlay(race, W, H, t, fast, falling);
  }

  /* where the friend's name is now (shares of the screen) and how solid, or null: from its first steps to the end of its run */
  friendTag(race) {
    if (!this.wild?.visible) return null;
    const u = strollAt(race.T, race.player.dist).u, a = Math.min(1, (u + 12) / 6, (STROLL.run * 0.9 - u) / 8); if (a <= 0) return null;
    const v = wildTop(this.wild).clone().project(this.camera); if (v.z > 1 || Math.abs(v.x) > 1.05) return null;
    const x = (v.x + 1) / 2, y = (1 - v.y) / 2, low = wildFoot(this.wild).project(this.camera);
    return { x, y, low: (1 - low.y) / 2, a };
  }
  /* 2D things on top: speed lines, the toy hand, Auto Steer robot, popups */
  overlay(race, W, H, t, fast, falling) {
    if (this.shot) { if (this.ovHad) { this.ctx.clearRect(0, 0, W, H); this.ovHad = false; } return; }   // 📷 a photo has nothing on top
    const honking = race.rivals.some(c => c.honkT > 0), you = faceShow(race), faces = you > 0 && race.rivals.some(c => c.mood);
    const tag = this.friendTag(race);   // 🌴 the rare friend's name over it as it starts to run
    const ctx = this.ctx, windy = !!race.wind && !falling, need = fast || falling || windy || race.autoTarget !== null || race.popups.length > 0 || honking || you > 0 || tag || !!race.ice;
    if (!need && !this.ovHad) return;   // nothing on it now or last frame: leave the clear canvas alone (v1.10)
    this.ovHad = need; ctx.clearRect(0, 0, W, H);
    if (fast) {
      ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = Math.max(1, H * 0.004); ctx.beginPath();
      for (let k = 0; k < 20; k++) { const a = Math.random() * Math.PI * 2, r0 = H * (0.38 + Math.random() * 0.2), r1 = r0 + H * (0.15 + Math.random() * 0.2); ctx.moveTo(W / 2 + Math.cos(a) * r0 * 1.6, H * 0.5 + Math.sin(a) * r0); ctx.lineTo(W / 2 + Math.cos(a) * r1 * 1.6, H * 0.5 + Math.sin(a) * r1); }
      ctx.stroke();
    }
    if (windy) {   // 💨 gusts blow across the picture around and above the car, the way the wind pushes it: each a line that
      // ends in a curl (straight lines low on the screen read as skid marks on the road)
      const dir = Math.sign(race.wind), a = Math.min(1, Math.abs(race.wind) / WIND.push);
      ctx.strokeStyle = `rgba(255,255,255,${(0.85 * a).toFixed(2)})`; ctx.lineWidth = Math.max(2.5, H * 0.009); ctx.lineCap = "round"; ctx.beginPath();
      for (let k = 0; k < 9; k++) {
        const ph = (t * 1.1 + k * 0.381) % 1, y = H * (0.22 + 0.4 * ((k * 0.618) % 1)) + Math.sin(t * 3 + k) * H * 0.012, len = W * (0.09 + 0.05 * ((k * 0.37) % 1)), rr = H * 0.028;
        const x = dir > 0 ? W * (-0.15 + ph * 1.3) : W * (1.15 - ph * 1.3), ex = x + dir * len;
        ctx.moveTo(x, y); ctx.quadraticCurveTo(x + dir * len * 0.5, y - H * 0.015, ex, y);
        ctx.arc(ex, y - rr, rr, Math.PI / 2, dir > 0 ? -Math.PI / 2 - 1.2 : Math.PI * 1.5 + 1.2, dir < 0);   // the curl at its end
      }
      ctx.stroke();
    }
    if (falling) {
      const p = race.player, k = Math.max(0, Math.min(1, 1.4 - p.fallT)), y = -H * 0.3 + k * H * 0.55;
      ctx.font = `${Math.round(H * 0.4)}px system-ui`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; drawEmojiText(ctx, "🖐️", W / 2, y);
    }
    if (race.autoTarget !== null && Math.sin(t * 6) > -0.6) { ctx.font = `${Math.round(H * 0.06)}px system-ui`; ctx.textAlign = "center"; drawEmojiText(ctx, "🤖", W * 0.58, H * 0.72); }
    if (race.ice && !falling) { const v = V(), s = bearMark(race, v); if (s) { v.project(this.camera); if (v.z < 1 && Math.abs(v.x) < 1.1) drawBedBubble(ctx, (v.x + 1) / 2 * W, (1 - v.y) / 2 * H, Math.min(H, W) * 0.05, s.side, H * 0.2); } }   // 🧸 the next teddy wants to go to bed
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (race.chase) {   // 🚚 v1.49 the coins fly out of the truck, over the picture
      const g = this.cars.get("r0"), a = g.position.clone().add(V(0, 1.8, 0)).project(this.camera), b = g.position.clone().add(V(0, 1.8, 0)).add(V(1, 0, 0).applyQuaternion(g.quaternion).multiplyScalar(1.9)).project(this.camera);
      if (a.z < 1) drawSpill(ctx, (a.x + 1) / 2 * W, (1 - a.y) / 2 * H, Math.min(H * 0.5, Math.hypot((b.x - a.x) * W, (b.y - a.y) * H) / 2), race.t - race.chase.hitAt);
    }
    if (honking) race.rivals.forEach((c, k) => {   // 📯 a rival that honked back: a little horn over its car
      const g = c.honkT > 0 && this.cars.get("r" + k); if (!g) return;
      const v = g.position.clone().add(V(0, 1.6 * (race.rivalSize || 1), 0)).project(this.camera); if (v.z > 1 || Math.abs(v.x) > 0.85 || Math.abs(v.y) > 0.9) return;
      const r = H * 0.035 * (0.6 + 0.4 * Math.min(1, (0.9 - c.honkT) * 8));
      ctx.globalAlpha = Math.min(1, c.honkT * 4); drawHornBubble(ctx, (v.x + 1) / 2 * W, (1 - v.y) / 2 * H, r, drawEmojiText);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
    });
    // on the start grid every rival shows its face over the car (the target badge waits until the faces are gone)
    if (faces) { const a = faceShow(race); race.rivals.forEach((c, k) => {
      const g = c.mood && !(c.honkT > 0) && this.cars.get("r" + k); if (!g) return;
      const v = g.position.clone().add(V(0, 1.6 * (race.rivalSize || 1), 0)).project(this.camera); if (v.z > 1 || Math.abs(v.x) > 0.85 || Math.abs(v.y) > 0.9) return;
      ctx.globalAlpha = a; drawFaceBubble(ctx, (v.x + 1) / 2 * W, (1 - v.y) / 2 * H, H * 0.04, c.mood, c.def);
    }); }
    // on the start grid a bouncing yellow arrow points at the player's own car, so it stands out in the pack (v1.15.1)
    const pg = you > 0 && this.cars.get("p");
    if (pg) { const v = pg.position.clone().add(V(0, 2.2, 0)).project(this.camera);
      if (v.z <= 1 && Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.9) {
        const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H - Math.abs(Math.sin(t * 5)) * H * 0.025, s = H * 0.035;
        ctx.globalAlpha = you; ctx.fillStyle = "#ffd400"; ctx.strokeStyle = "#10142a"; ctx.lineWidth = Math.max(2, s * 0.22); ctx.lineJoin = "round";
        ctx.beginPath(); ctx.moveTo(x - s, y - s * 1.1); ctx.lineTo(x + s, y - s * 1.1); ctx.lineTo(x, y + s * 0.4); ctx.closePath(); ctx.stroke(); ctx.fill();
      } }
    let name = null;   // the friend's name on the screen: { x, half }
    if (tag) {
      const px = Math.round(Math.min(H * 0.07, W * 0.06)), half = race.rare.f.word.length * px * 0.36;
      ctx.globalAlpha = tag.a; ctx.font = `900 ${px}px system-ui,sans-serif`; ctx.lineWidth = px * 0.18; ctx.strokeStyle = "rgba(0,0,0,0.75)";
      const at = tagSpot(tag, W, H, px, half); drawEmojiText(ctx, race.rare.f.word, at.x, at.y, true, "#ffffff"); name = { x: at.x, half };
    }
    ctx.globalAlpha = 1;
    race.popups.forEach((q, i) => {
      // a newer popup pushes the older ones up a row, eased so nothing hops ("BAM!" and "BOOSTER!" once sat on top of each other)
      const row = race.popups.length - 1 - i; q.lift = q.lift === undefined ? row : q.lift + (row - q.lift) * 0.25;
      // v1.27: solid for most of its second, then a quick fade, so two at once are both readable (they faded from the start)
      const s = 1 + Math.min(0.3, q.age * 2); ctx.globalAlpha = popupAlpha(q.age);
      const px = fitWord(q.text, H * 0.08 * s, W).px; ctx.font = `900 ${Math.round(px)}px system-ui,sans-serif`; ctx.lineWidth = H * 0.012; ctx.strokeStyle = "rgba(0,0,0,0.6)";
      // 🌴 v1.45 while a rare friend shows its name, a word slides to the other side of the road ("SPLAT!" lay over one)
      const hw = q.text.length * px * 0.39, spot = wordSpot(name, tag ? tag.a : 0, race.rare ? -race.T.stroll.side : 1, W / 2 + q.x * W, hw, W, H);
      if (spot.low) q.low = true;   // it stays low: a word that moved up again would hop
      const qx = spot.x, qy = H * (race.ice && W < H * 1.2 ? 0.86 : q.low ? 0.56 : 0.42) - q.age * H * 0.15 - q.lift * H * 0.11;   // an upright phone has no room aside, so there the word waits lower
      drawEmojiText(ctx, q.text, qx, qy, true, q.color);
    });
    ctx.globalAlpha = 1;
  }
}
/* 🌴 v1.46 where a friend's name goes: over its head, or under its feet when it is too high on the screen for that (the name lay
   over a dragon), and beside the speedometer, never under it. px: the letters' size, half: half the name's width */
export function tagSpot(tag, W, H, px, half) {
  const over = tag.y * H - px * 0.7, y = over >= H * 0.23 ? over : Math.max(H * 0.23, tag.low * H + px), left = y < H * 0.4 ? Math.min(W, H) * 0.27 : 4;
  return { x: Math.max(half + left, Math.min(W - half - 4, tag.x * W)), y };
}
/* v1.68 where a word goes while a friend's name shows: past the end of the name on the other side of the road, or under both when there is no room
   there ("BOING!" lay over "A FLYING PIG!"). name: { x, half } or null, a: how solid the name is, dir: the free side (1 right, -1 left), hw: half the word */
export function wordSpot(name, a, dir, x, hw, W, H) {
  const lim = Math.min(hw, W / 2), keep = v => Math.max(lim, Math.min(W - lim, v)); if (!name) return { x: keep(x), low: false };
  const clear = name.x + dir * (name.half + hw + H * 0.03), want = dir > 0 ? Math.max(x, clear) : Math.min(x, clear);
  return W < H || keep(want) !== want ? { x: keep(x), low: true } : { x: keep(x + (want - x) * a), low: false };
}
/* how solid a popup is at its age (it lives one second): solid until 0.65 s, then it fades out */
export const popupAlpha = age => Math.max(0, Math.min(1, (1 - age) / 0.35));
