// 👑 The pictures of the cards on the Boss tab (v1.72): one big scene for each, on the road it is raced on.
//   "boss"  the boss looks over the horizon, and his car is on the road before him
//   "knock" 💥 Last Car Out: the player's car is past the sign, and the last car bursts
//   "chase" 🚚 the Coin Truck: a bump, and coins fly out
// The card cuts the picture to its own shape (object-fit: cover), so all that matters stands inside SAFE, the middle part every card shows.
import { drawBox, drawCar, drawCoin, drawScene } from "./draw.js";
import { drawLand, drawLandRoad, drawTwist } from "./crazy.js";
import { burst, drawOutSign } from "./knock-draw.js";
import { drawSpill, truckTall } from "./chase-draw.js";
import { drawEmojiText } from "./emoji.js";
import { THEMES } from "./data.js";

export const SCENE = { w: 600, h: 480 }, SAFE = { x: 0.13, y: 0.09 };
const PLASTIC = new Set(["toy", "cloud", "jungle"]);

/* the road's own land: Earth, the Moon, Deep Blue and Glacier Rink from their race scenery, the 3D worlds as on the crazy race cards */
export function drawRoadLand(ctx, W, H, track) {
  const th = THEMES[track.theme];
  ctx.save();
  if (PLASTIC.has(track.world)) { drawLand(ctx, W, H, track.world); if (track.night) { ctx.fillStyle = "rgba(16,10,60,0.5)"; ctx.fillRect(0, 0, W, H); } drawLandRoad(ctx, W, H, track.pal?.[0] || th.road[0], true); }
  else { drawLand(ctx, W, H, "look", (cx, w, h, sky, half) => drawScene(cx, w, h, sky, th, half)); drawLandRoad(ctx, W, H, th.road[0], false); }
  ctx.restore();
}
/* kind: see the top. o: { track, icon, boss(ctx, x, y, w) draws the boss's car, me, rivals, truck } */
export function drawBossScene(ctx, kind, o) {
  const { w: W, h: H } = SCENE, car = (def, x, y, w) => drawCar(ctx, W * x, H * y, W * w, def, { t: 0 });
  ctx.clearRect(0, 0, W, H); drawRoadLand(ctx, W, H, o.track);
  if (kind === "boss") {
    ctx.save(); const glow = ctx.createRadialGradient(W * 0.5, H * 0.33, H * 0.1, W * 0.5, H * 0.33, H * 0.42); glow.addColorStop(0, "rgba(255,236,170,0.85)"); glow.addColorStop(1, "rgba(255,236,170,0)"); ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H * 0.8);   // a glow with no edge: a round light spot read as a space helmet
    ctx.font = `${Math.round(H * 0.42)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; drawEmojiText(ctx, o.icon, W * 0.5, H * 0.33); ctx.restore();
    ctx.save(); ctx.translate(W * 0.5, H * 0.78); ctx.scale(1, 0.62); const spot = ctx.createRadialGradient(0, 0, W * 0.08, 0, 0, W * 0.27); spot.addColorStop(0, "rgba(255,255,255,0.8)"); spot.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = spot; ctx.fillRect(-W * 0.3, -W * 0.3, W * 0.6, W * 0.6); ctx.restore();   // a light spot on the road: the purple shape of a mystery car was lost on a purple road
    o.boss(ctx, W * 0.5, H * 0.9, W * 0.36);
  } else if (kind === "knock") {
    for (const x of [0.2, 0.78]) { ctx.fillStyle = "#10142a"; ctx.fillRect(W * x, H * 0.2, W * 0.02, H * 0.46); }
    car(o.me, 0.38, 0.64, 0.2);
    drawOutSign(ctx, W * 0.18, H * 0.2, W * 0.64, H * 0.14);   // under the card's Level
    burst(ctx, W * 0.58, H * 0.73, H * 0.23); car(o.rivals[2], 0.58, 0.9, 0.28);
  } else {
    const x = 0.55, y = 0.72, w = 0.3; car({ ...o.truck, load: 3 }, x, y, w);
    drawSpill(ctx, W * x, H * y - truckTall(3) * W * w * 0.75, W * w, 0.2);
    car(o.me, 0.4, 0.93, 0.28);
  }
}
/* v1.73 a crazy boss: the twist's own picture on his road, with his face over the horizon and his car in it. o: { track, icon, def (his car), me } */
export function drawBossTwist(ctx, W, H, twist, o) {
  ctx.clearRect(0, 0, W, H);
  const X = W * (W / H < 1.3 ? (twist === "eggs" ? 0.61 : 0.39) : twist === "eggs" ? 0.66 : 0.34);   // to the side: in the middle the giant car and the flying one stood before it. Nearer to it on a tall card, which cuts the sides away
  const land = cx => { drawRoadLand(cx, W, H, o.track); cx.save();
    const glow = cx.createRadialGradient(X, H * 0.24, H * 0.05, X, H * 0.24, H * 0.3); glow.addColorStop(0, "rgba(255,236,170,0.85)"); glow.addColorStop(1, "rgba(255,236,170,0)"); cx.fillStyle = glow; cx.fillRect(0, 0, W, H * 0.6);
    cx.font = `${Math.round(H * 0.34)}px sans-serif`; cx.textAlign = "center"; cx.textBaseline = "middle"; drawEmojiText(cx, o.icon, X, H * 0.22); cx.restore(); };
  drawTwist(ctx, W, H, twist, o.me, [o.def, null, null, null], { car: drawCar, coin: drawCoin, box: drawBox, tank: turboTank, land, boss: o.def }, o.track.world);
}
/* v1.74 a crazy race of a mode with levels, on its own road. 💥 Last Car Out: its sign over the road and the last car out in front of the player. 🚚 the truck where a boss would be. o: { track, me, rivals, truck, low: the sign stands under the card's Level } */
export function drawModeTwist(ctx, W, H, mode, twist, o) {
  ctx.clearRect(0, 0, W, H);
  const out = mode === "knock", car = out ? o.rivals[2] : o.truck;
  const land = cx => { drawRoadLand(cx, W, H, o.track); if (!out) return; const top = !o.low ? 0.09 : H < 420 ? 0.27 : 0.2; for (const x of [0.27, 0.715]) { cx.fillStyle = "#10142a"; cx.fillRect(W * x, H * (top + 0.03), W * 0.015, H * (0.47 - top)); } drawOutSign(cx, W * 0.25, H * top, W * 0.5, H * 0.13); };
  drawTwist(ctx, W, H, twist, o.me, out ? [o.rivals[0], twist === "turbo" ? null : o.rivals[1], o.rivals[2], o.rivals[3]] : [o.truck, null, null, null], { car: drawCar, coin: drawCoin, box: drawBox, tank: turboTank, land, boss: car }, o.track.world);
}
/* the orange Turbo button, as on every crazy race's card */
export function turboTank(cx, x, y, r) { cx.fillStyle = "#ffa51f"; cx.strokeStyle = "#ffffff"; cx.lineWidth = r * 0.1; cx.beginPath(); cx.arc(x, y, r * 0.5, 0, 7); cx.fill(); cx.stroke(); cx.textAlign = "center"; cx.textBaseline = "middle"; cx.font = `${Math.round(r * 0.6)}px sans-serif`; drawEmojiText(cx, "🚀", x, y); }
