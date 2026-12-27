// 🏁 v1.58 how close a lost race was, as a picture on the result card: a little road with the flag, the winner past it and the player's car as far behind as it
// really was, so a faster car is seen to get closer from try to try. Pictures only, no numbers. The seconds come from both engines (`behind` in onFinish).
// Pure rules and drawing, no page: src/main.js, scripts/test-gap.mjs and the newcomer probe use them.
export const GAP = {
  close: 1,        // seconds behind the winner that count as "So close!"
  span: 4,         // seconds the road shows. A car farther back stands at its start
  w: 460, h: 96,   // the picture
  line: 348,       // where the finish line is
  r: 40,           // half a racer's picture
};
/* the one rule for the words and the picture: null when there is nothing to show (a win, or a race with no field) */
export const gapOf = r => r.place > 1 && r.behind > 0 && r.standings?.length > 2 ? { behind: r.behind, close: r.behind <= GAP.close, winner: r.standings[0] } : null;
/* where the player's car stands: its front touches the line at 0 seconds, and never overlaps the winner */
export const gapX = behind => { const near = GAP.line - GAP.r - 8, far = GAP.r + 6; return near - Math.min(1, Math.max(0, behind) / GAP.span) * (near - far); };
export const winnerX = GAP.line + 16 + GAP.r + 4;
/* the road, the flag line and the arrow from the car to it. x: where the car is now (it drives in). me and winner draw a racer at (x, y) */
export function drawGap(ctx, x, { me, winner }) {
  const { w, h, line, r } = GAP, y = h / 2;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#10142a"; ctx.beginPath(); ctx.roundRect(0, 14, w, h - 28, 14); ctx.fill();
  ctx.fillStyle = "#5b6078"; ctx.beginPath(); ctx.roundRect(4, 18, w - 8, h - 36, 10); ctx.fill();
  for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) { ctx.fillStyle = (i + k) % 2 ? "#10142a" : "#ffffff"; ctx.fillRect(line + k * 8, 18 + i * 10, 8, 10); }
  const from = x + r + 8, to = line - 6;
  if (to - from > 24) {   // the way still to go
    ctx.fillStyle = "#ffd400"; for (let q = from; q < to - 22; q += 18) ctx.fillRect(q, y - 4, Math.min(10, to - 22 - q), 8);
    ctx.beginPath(); ctx.moveTo(to - 18, y - 13); ctx.lineTo(to, y); ctx.lineTo(to - 18, y + 13); ctx.closePath(); ctx.fill();
  }
  winner(winnerX, y); me(x, y);
}
