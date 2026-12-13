// 📷 Photo mode's screen (v1.36; the rules are in src/photo.js). From the pause card, 📷 shows the paused race with
// nothing on it but ◀, ➕ ➖ and 📸. One finger moves the camera, two fingers pinch it closer, ➕ ➖ do the same with a
// tap, and 📸 flashes and saves the picture as a file on the device (a download: a tablet's gallery shows its
// downloaded pictures, and a share sheet is too many choices for a young child).
import { newShot, dragShot, zoomShot, photoName } from "./photo.js";
import { drawCar } from "./draw.js";
import { drawEmojiText } from "./emoji.js";

// deps: { $, sfx, buzz, race() (the race on screen), toy() (is it the 3D one), canvas, gl() (the 3D canvas), redraw()
// (draw the paused race again), tint() (the classic road's see-through layer, or "") }
export function createPhotoScreen(d) {
  const { $ } = d;
  let shot = null, last = null;
  const fingers = new Map();
  const set = s => { shot = s; d.race().photo(s); d.redraw(); };

  const pad = $("ph-drag");
  pad.addEventListener("pointerdown", e => { e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (err) { /* a pointer the page did not see go down */ } fingers.set(e.pointerId, [e.clientX, e.clientY]); });
  pad.addEventListener("pointermove", e => {
    const was = fingers.get(e.pointerId); if (!was || !shot) return;
    const W = pad.clientWidth || innerWidth, H = pad.clientHeight || innerHeight;
    if (fingers.size === 1) set(dragShot(shot, (e.clientX - was[0]) / W, (e.clientY - was[1]) / H));
    else {   // two fingers: the gap between them grows or shrinks the car by as much
      const other = [...fingers].find(([id]) => id !== e.pointerId)[1];
      const d0 = Math.hypot(was[0] - other[0], was[1] - other[1]), d1 = Math.hypot(e.clientX - other[0], e.clientY - other[1]);
      if (d0 > 8 && d1 > 8) set(zoomShot(shot, d1 / d0));
    }
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
  });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(ev, e => fingers.delete(e.pointerId));
  $("ph-in").onclick = () => { if (shot) { d.sfx("click"); set(zoomShot(shot, 1.3)); } };
  $("ph-out").onclick = () => { if (shot) { d.sfx("click"); set(zoomShot(shot, 1 / 1.3)); } };

  // the picture: the race drawn again right now (so the 3D picture is still in its buffer to copy), the 3D layer under
  // the 2D one, and the classic road's see-through tint on top, as the screen shows them
  function picture() {
    d.race().render();
    const cv = d.canvas, W = cv.width, H = cv.height, c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    if (d.toy()) g.drawImage(d.gl(), 0, 0, W, H);
    g.drawImage(cv, 0, 0);
    for (const m of (d.tint() || "").matchAll(/linear-gradient\((rgba\([^)]*\)),\s*(rgba\([^)]*\))\)/g)) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, m[1]); gr.addColorStop(1, m[2]); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    return c;
  }
  function snap() {
    if (!shot) return;
    d.sfx("snap"); d.buzz(20);
    const fl = $("ph-flash"); fl.classList.remove("on"); void fl.offsetWidth; fl.classList.add("on");
    const c = picture(), name = photoName(new Date());
    c.toBlob(b => {
      if (!b) return;
      last = { name, bytes: b.size, w: c.width, h: c.height };
      const url = URL.createObjectURL(b), a = document.createElement("a");
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      const pic = $("ph-pic"); pic.src = url; pic.hidden = false; pic.classList.remove("pop"); void pic.offsetWidth; pic.classList.add("pop");
      setTimeout(() => URL.revokeObjectURL(url), 15000);
    }, "image/png");
  }
  $("ph-snap").onclick = snap;
  // white corners around the race picture, like a camera's screen (shown in portrait, where the picture is a band)
  const finder = $("ph-finder");
  function frame() { const r = d.canvas.getBoundingClientRect(); Object.assign(finder.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" }); }
  addEventListener("resize", () => { if (shot) frame(); });

  return {
    get shot() { return shot; }, get last() { return last; },
    start() { fingers.clear(); $("ph-pic").hidden = true; set(newShot(d.toy() ? "3d" : "2d")); frame(); },
    end() { if (!shot) return; fingers.clear(); set(null); },
    snap, set,
  };
}

/* the first time: a picture card. Each row is a picture of what to do, drawn with the player's own car. */
export function drawPhotoTip(cx, W, H, kind, car) {
  cx.clearRect(0, 0, W, H);
  cx.textAlign = "center"; cx.textBaseline = "alphabetic";
  if (kind === "drag") {   // the car, a curved arrow around it, and a finger sliding along the arrow
    drawCar(cx, W / 2, H - 22, 70, { ...car, dirt: 0 }, { t: 0.4, noShadow: true });
    cx.strokeStyle = "#fff"; cx.lineWidth = 5; cx.lineCap = "round";
    cx.beginPath(); cx.ellipse(W / 2, H - 40, 66, 28, 0, Math.PI * 0.95, Math.PI * 2.05, true); cx.stroke();
    for (const [x, s] of [[W / 2 - 66, 1], [W / 2 + 66, -1]]) { cx.beginPath(); cx.moveTo(x - 9, H - 46 + s * 4); cx.lineTo(x, H - 36); cx.lineTo(x + 9, H - 46 + s * 4); cx.stroke(); }
    cx.font = "30px sans-serif"; drawEmojiText(cx, "👆", W / 2 + 60, H - 2);   // the fingertip on the arc's right end
  }
  if (kind === "zoom") {   // ➖ with a small car, ➕ with a big one
    cx.fillStyle = "#fff"; for (const x of [22, 96]) { cx.beginPath(); cx.arc(x, 52, 19, 0, 7); cx.fill(); }   // white like the buttons: ➕ ➖ are dark
    cx.font = "28px sans-serif"; drawEmojiText(cx, "➖", 22, 62); drawEmojiText(cx, "➕", 96, 62);
    drawCar(cx, 58, 80, 34, { ...car, dirt: 0 }, { t: 0.4, noShadow: true });
    drawCar(cx, 128, 104, 58, { ...car, dirt: 0 }, { t: 0.4, noShadow: true });
  }
  if (kind === "snap") {   // the 📸 button, a flash, and the picture it made
    cx.fillStyle = "#fff"; cx.save(); cx.translate(112, 54); cx.rotate(-0.08); cx.fillRect(-42, -34, 84, 62);
    cx.fillStyle = "#7fd0ff"; cx.fillRect(-36, -28, 72, 50); cx.fillStyle = "#5fb04a"; cx.fillRect(-36, 4, 72, 18);
    drawCar(cx, 0, 20, 30, { ...car, dirt: 0 }, { t: 0.4, noShadow: true }); cx.restore();
    cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(36, 62, 30, 0, 7); cx.fill(); cx.strokeStyle = "#ff3b5c"; cx.lineWidth = 5; cx.stroke();
    cx.font = "32px sans-serif"; drawEmojiText(cx, "📸", 36, 74);
    cx.font = "30px sans-serif"; drawEmojiText(cx, "👆", 54, 108);
  }
}
