// 📺 The Replay's screen (v1.39; the rules are in src/replay.js). The result card's Replay button plays the race's last
// seconds again on the race itself, with nothing on it but a Replay tag, a bar and ◀. It goes back to the result card by
// itself at the end. The first time, a picture card first.
import { Replay } from "./replay.js";
import { MPH } from "./data.js";
import { drawCar } from "./draw.js";
import { drawEmojiText } from "./emoji.js";

// deps: { $, sfx, engine, engineOff, race() (the race on screen), screen() (the screen shown), show(id), seen() and
// markSeen() (the first card), done(from) (back on the result card), buttons: { screen id: its Replay button's id } }
export function createReplayScreen(d) {
  const { $ } = d, bar = $("rp-fill");
  let play = null, from = null;
  const can = () => d.race().tape?.finishT != null;
  const begin = () => {
    d.race().tape.close(); play = new Replay(d.race());
    bar.style.transform = "scaleX(0)"; d.show("s-replay");
  };
  const back = () => { const to = from; d.show(to); d.done(to); };   // leaving the screen ends the replay (show calls end)
  function open(at) {
    d.sfx("click");
    if (!can()) { paint(); return; }
    from = at;
    if (d.seen()) { begin(); return; }
    for (const cv of document.querySelectorAll("#rpt-rows canvas")) drawReplayTip(cv.getContext("2d"), cv.width, cv.height, cv.dataset.kind, d.race().player.def);
    d.markSeen(); paint(); d.sfx("chest"); d.show("s-replaytip");
  }
  /* the button on each result card: only with a finish on the tape, and lit until its first tap */
  function paint() { for (const id of Object.values(d.buttons)) { $(id).hidden = !can(); $(id).classList.toggle("fresh", !d.seen()); } }
  for (const [at, id] of Object.entries(d.buttons)) $(id).onclick = () => open(at);
  $("rpt-ok").onclick = () => { d.sfx("click"); if (can()) begin(); else back(); };
  $("rp-stop").onclick = () => { d.sfx("click"); back(); };
  return {
    get on() { return !!play; }, get play() { return play; }, paint,
    tick(dt) {
      const more = play.tick(dt, d.sfx), r = d.race();
      bar.style.transform = `scaleX(${play.part.toFixed(4)})`;
      d.engine(r.hud().mph / MPH, r.nitroT > 0 || r.boostT > 0, !!r.inTunnel);
      if (!more) back();
    },
    end() { if (!play) return; const p = play; play = null; p.end(); d.engineOff(); },
  };
}

/* the first card's pictures: the finish on a TV, and a finger on ◀ */
export function drawReplayTip(cx, W, H, kind, car) {
  cx.clearRect(0, 0, W, H); cx.textAlign = "center"; cx.textBaseline = "alphabetic";
  if (kind === "tv") {
    cx.strokeStyle = "#fff"; cx.lineWidth = 5; cx.lineCap = "round";
    cx.beginPath(); cx.moveTo(62, 4); cx.lineTo(80, 18); cx.lineTo(98, 4); cx.stroke();   // its antenna
    cx.fillStyle = "#fff"; cx.beginPath(); cx.roundRect(14, 16, 132, 90, 12); cx.fill();
    cx.save(); cx.beginPath(); cx.roundRect(21, 23, 118, 76, 7); cx.clip();
    cx.fillStyle = "#7fd0ff"; cx.fillRect(21, 23, 118, 34); cx.fillStyle = "#5fb04a"; cx.fillRect(21, 57, 118, 44);
    cx.fillStyle = "#6a6f7c"; cx.beginPath(); cx.moveTo(70, 57); cx.lineTo(90, 57); cx.lineTo(136, 101); cx.lineTo(24, 101); cx.closePath(); cx.fill();
    for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { cx.fillStyle = (i + j) % 2 ? "#111" : "#fff"; cx.fillRect(38 + i * 7, 30 + j * 7, 7, 7); }   // the finish banner on its two poles
    cx.fillStyle = "#e8262b"; cx.fillRect(34, 28, 5, 50); cx.fillRect(121, 28, 5, 50);
    drawCar(cx, 80, 96, 46, { ...car, dirt: 0 }, { t: 0.4, noShadow: true });
    cx.restore();
  }
  if (kind === "back") {
    cx.fillStyle = "#2a3040"; cx.strokeStyle = "#fff"; cx.lineWidth = 6; cx.beginPath(); cx.roundRect(46, 14, 64, 64, 18); cx.fill(); cx.stroke();
    cx.fillStyle = "#fff"; cx.beginPath(); cx.moveTo(64, 46); cx.lineTo(90, 30); cx.lineTo(90, 62); cx.closePath(); cx.fill();   // ◀ as on its button
    cx.font = "40px sans-serif"; drawEmojiText(cx, "👆", 96, 106);
  }
}
