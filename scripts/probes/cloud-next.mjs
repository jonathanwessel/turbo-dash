// 🔧 v1.33 probe: a cloud piece followed by each piece, at speeds 20 to 140: where the car lands, and whether it falls
import { CARS, UPGRADE_MAX } from "../../src/data.js";
import { statsFor } from "../../src/stats.js";
import { ToyRace } from "../../src/toy/race.js";
import { builtTrack, PIECES, checkTrack } from "../../src/toy/build.js";
import { openEnd } from "../../src/build-draw.js";
const car = id => CARS.find(c => c.id === id);
const none = { engine: 0, turbo: 0, tires: 0, magnet: 0 }, full = { engine: UPGRADE_MAX, turbo: UPGRADE_MAX, tires: UPGRADE_MAX, magnet: UPGRADE_MAX };
const LAB = { windUp: 5, skyEngine: 5, loopGrip: 5, boosterTune: 5, rainbowShine: 5, cloudSprings: 5, airCtl: 5, wallBumpers: 5 };
const WHO = [["stock Zippy", statsFor(car("zippy"), none, {}), car("zippy")], ["full Storm Crown", statsFor(car("stormCrown"), full, LAB), car("stormCrown")]];
const hooks = () => ({ sfx() {}, engine() {}, onFinish() {}, onPower() {} });
const codes = {};
for (let seed = 1; seed <= 3000 && Object.keys(codes).length < PIECES.length; seed++) {
  let a = seed; const rnd = () => (a = (a * 1103515245 + 12345) % 2147483648) / 2147483648;
  let code = "S";
  for (let k = 0; k < 48; k++) { const e = openEnd(code); if (e.closed) break; const o = PIECES.filter(p => e.can[p]); if (!o.length) break; code += o[Math.floor(rnd() * o.length)]; }
  if (!checkTrack(code).ok) continue;
  for (let i = 1; i < code.length - 1; i++) if ("SHCWJOB".includes(code[i]) && !codes[code[i + 1]]) { codes[code[i + 1]] = code.slice(0, i) + "C" + code.slice(i + 1); break; }
}
for (const P of PIECES) {
  const code = codes[P]; if (!code) { console.log(P, "no track"); continue; }
  const ci = [...code].findIndex((c, i) => c === "C" && code[i + 1] === P);
  for (const who of WHO) {
    const out = [];
    for (let v = 20; v <= 140; v += 20) {
      const r = new ToyRace(null, hooks()); r.setup(builtTrack(code), "race", who[2], who[1], { diff: "normal", trial: true });
      const T = r.T, cl = T.clouds.filter(c => true).sort((a, b) => a.s0 - b.s0);
      // the cloud of piece ci: plan s of the piece start is ci*50 - 25 (the start line is the middle of piece 0)
      const near = cl.find(c => c.s0 >= ci * 50 - 25 - 1); r.state = "race"; r.count = 0;
      const p = r.player; p.dist = near.s0 - 6; p.x = 0; p.speed = v; r.prevIdx = Math.floor(p.dist / 0.5);
      let landAt = null, fell = false, flew = false;
      for (let t = 0; t < 6 && p.dist < near.s0 + 110; t += 1 / 120) { r.update(1 / 120); if (p.fly) flew = true; if (flew && !p.fly && landAt === null && p.fallT <= 0) landAt = p.dist - near.s0; if (p.fallT > 0) fell = true; }
      out.push(`${v}:${landAt === null ? "-" : landAt.toFixed(0)}${fell ? "F" : ""}`);
    }
    console.log(`C then ${P} ${who[0].padEnd(17)} ${code}  ${out.join(" ")}`);
  }
}
