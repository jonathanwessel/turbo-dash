// 🌴 v1.46 where a 3D track could show its rare friend: for each start and side, the seconds of its run an upright phone and a
// wide screen see it (strollSeen, src/toy/track.js), what is in the way, and the place findStroll picked.
//   node scripts/probes/stroll.mjs [track ids]
import { TRACKS } from "../../src/data.js";
import { buildToyTrack, strollAt, strollSeen, strollBase, toyPoint, STROLL, HW } from "../../src/toy/track.js";
const ids = process.argv.slice(2);
for (const t of TRACKS.filter(t => ["toy", "cloud", "jungle"].includes(t.world) && (!ids.length || ids.includes(t.id)))) {
  const T = buildToyTrack(t), n = STROLL.len, over = (l, s) => l.some(q => q.s0 - 6 < s + n && (q.s1 ?? q.s0) + 6 > s), rows = [], sky = t.world === "cloud";
  for (let s = 60; s + n < T.L - 30; s += 5) for (const side of [-1, 1]) {
    let up = 0, wide = 0, hid = 0, near = 0, high = 0;
    for (let u = 0; u < STROLL.run; u += 3) { const at = strollAt({ L: T.L, stroll: { s0: s } }, s + u), k = strollSeen(T, s + u, at.s, side, sky ? strollBase(T, at.s) + 5 : 2.8); if (k === null) hid += 3; else { if (k < 0.27) up += 3; if (k < 1) wide += 3; } high = Math.max(high, T.py[Math.floor(at.s / 0.5) % T.N]); }
    for (let q = s; q < s + n; q += 5) { const p = toyPoint(T, q, side * STROLL.x, 0); for (let j = 0; j < T.N; j += 5) if (Math.hypot(T.px[j] - p[0], T.pz[j] - p[2]) < 6.8) { near++; break; } }
    const why = [over(T.loops, s) && "loop", over(T.gaps, s) && "gap", over(T.boosts, s) && "gate", T.train && side === T.train.side && over([T.train], s) && "rail", near && "near" + near].filter(Boolean).join("+");
    rows.push({ s, side, up, wide, hid, high: high.toFixed(1), why });
  }
  const pick = rows.find(r => r.s === T.stroll?.s0 && r.side === T.stroll.side), tell = r => r ? `${r.s}${r.side > 0 ? "R" : "L"} up ${r.up} wide ${r.wide} hidden ${r.hid} road ${r.high} ${r.why}` : "none";
  console.log(`${t.id.padEnd(9)} picked ${tell(pick)}\n   clear: ${rows.filter(r => !r.why).sort((a, b) => b.up - a.up || b.wide - a.wide).slice(0, 3).map(tell).join(" | ")}\n   any:   ${[...rows].sort((a, b) => b.up - a.up).slice(0, 3).map(tell).join(" | ")}   (${rows.filter(r => !r.why).length} clear of ${rows.length}, ${T.L.toFixed(0)} long)`);
}
