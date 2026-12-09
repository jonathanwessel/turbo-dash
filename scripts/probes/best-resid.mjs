// 🏆 what the Best rule leaves out (2026-12-09): reads the race-time caches of scripts/probes/best-fit.mjs and fits the
// rule's error (log time + log pace, compared between cars in the same garage on the same track) against what the
// rule does not count. Usage: node scripts/probes/best-resid.mjs <cache.json> [more caches...]
import { readFileSync } from "node:fs";
import { CARS, TRACKS, is3d } from "../../src/data.js";
import { paceOn } from "../../src/best.js";
const rows = [];
for (const f of process.argv.slice(2)) for (const [k, time] of Object.entries(JSON.parse(readFileSync(f, "utf8")))) {
  const [tid, cid, u, lab, n] = k.split("|"); if (n !== "3") continue;
  const t = TRACKS.find(x => x.id === tid), c = CARS.find(x => x.id === cid), ups = { engine: +u[0], turbo: +u[1], tires: +u[2], magnet: +u[3] }, L = JSON.parse(lab);
  if (Object.keys(L).length) continue;   // the random garages (no Lab) only
  rows.push({ t, c, ups, y: Math.log(time) + Math.log(paceOn(c, ups, t, L)) });
}
// demean by track (the rule's level), then least squares on features
const feats = r => { const d3 = is3d(r.t) ? 1 : 0; return [r.ups.tires, r.ups.turbo, r.ups.engine, d3 * r.ups.tires, d3 * r.ups.turbo, d3 * r.ups.engine, r.c.grip, d3 * r.c.grip, r.c.trait === "fast" ? 1 : 0, r.c.trait === "tough" ? 1 : 0, r.c.toy ? 1 : 0, d3 * (r.c.toy ? 1 : 0)]; };
const names = ["tires", "turbo", "engine", "3d*tires", "3d*turbo", "3d*engine", "grip", "3d*grip", "fast", "tough", "toycar", "3d*toycar"];
const byT = {}; for (const r of rows) (byT[r.t.id] ||= []).push(r);
const X = [], Y = [];
for (const g of Object.values(byT)) { const my = g.reduce((s, r) => s + r.y, 0) / g.length, F = g.map(feats), mf = F[0].map((_, j) => F.reduce((s, f) => s + f[j], 0) / g.length);
  g.forEach((r, i) => { X.push(F[i].map((v, j) => v - mf[j])); Y.push(r.y - my); }); }
const p = names.length, A = Array.from({ length: p }, () => Array(p + 1).fill(0));
for (let i = 0; i < X.length; i++) for (let a = 0; a < p; a++) { for (let b = 0; b < p; b++) A[a][b] += X[i][a] * X[i][b]; A[a][p] += X[i][a] * Y[i]; }
for (let i = 0; i < p; i++) { let m = i; for (let r = i + 1; r < p; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]];
  for (let r = 0; r < p; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= p; c++) A[r][c] -= f * A[i][c]; } }
const beta = A.map((row, i) => row[p] / row[i]);
const sse0 = Y.reduce((s, y) => s + y * y, 0), sse = Y.reduce((s, y, i) => s + (y - X[i].reduce((q, x, j) => q + x * beta[j], 0)) ** 2, 0);
console.log(`${rows.length} cars x tracks; rule error sd ${(100 * Math.sqrt(sse0 / Y.length)).toFixed(2)}% -> ${(100 * Math.sqrt(sse / Y.length)).toFixed(2)}% with these`);
names.forEach((n, i) => console.log(`  ${n.padEnd(12)} ${(100 * beta[i]).toFixed(3)}% time per unit`));
// per car, per engine: mean leftover
const per = {}; for (const r of rows) { const k = (is3d(r.t) ? "3d " : "2d ") + r.c.id; (per[k] ||= []).push(r.y - byT[r.t.id].reduce((s, q) => s + q.y, 0) / byT[r.t.id].length); }
console.log(Object.entries(per).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length, v.length]).sort((a, b) => b[1] - a[1]).map(([k, m, n]) => `  ${k.padEnd(18)} ${(100 * m).toFixed(2)}% (${n})`).join("\n"));
