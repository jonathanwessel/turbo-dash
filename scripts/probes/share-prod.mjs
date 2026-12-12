// 🔧 v1.34 probe: a shared track's link in a production build. Serve a build on 5185 first (npm run stage, or
// vite preview --outDir <build> --port 5185). A Rank 37 save with Toy Track World open is put in a throwaway profile,
// the game opens from a link with a track, ▶ PLAY is tapped, and the builder must open on that track; then the share
// button opens the card, whose picture code must be drawn (dark and light squares) and whose code must be the link's.
//   node scripts/probes/share-prod.mjs [url]
import { readFileSync } from "node:fs";
import { chromium } from "../cdp.mjs";
import { shareLink, plainCode } from "../../src/toy/share.js";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const base = process.argv[2] || "http://127.0.0.1:5185/";
const save = JSON.parse(readFileSync(new URL("../../src/dev/mid-save.json", import.meta.url), "utf8"));
Object.assign(save, { rank: 37, name: "Racer" }); save.research = { ...save.research, shrinkRay: 1 };
const P = "SSOSLSLSJBSLSL", link = base + "#t=" + plainCode(P);
const b = await chromium.launch();
let fail = 0;
try {
  const p = await b.newPage({ viewport: { width: 1024, height: 600 } });
  const errs = []; p.on("pageerror", e => errs.push(e.message));
  // the save goes in before the game's own scripts run (a page that closes saves its own game over it)
  await p.addInitScript(`if (!sessionStorage.getItem("seeded")) { sessionStorage.setItem("seeded", "1"); localStorage.setItem("turbodash.save", ${JSON.stringify(JSON.stringify(save))}); localStorage.setItem("turbodash.tips", ${JSON.stringify(JSON.stringify({ build: 1, mytracks: 1, pieceH: 1, kinds: 1, best: 1 }))}); }`);
  await p.goto(link); await sleep(2500);
  const r = await p.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const out = { hashAfterLoad: location.hash };
    document.getElementById("btn-play").click(); await wait(1200);
    out.screens = [...document.querySelectorAll("section.screen")].filter(s => !s.hidden).map(s => s.id);
    const send = document.getElementById("bd-send"); out.send = !send.hidden;
    send.click(); await wait(600);
    out.card = !document.getElementById("s-share").hidden;
    out.code = document.getElementById("sh-code").textContent;
    const cv = document.getElementById("sh-qr"), d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data;
    let dark = 0, light = 0; for (let i = 0; i < d.length; i += 4) (d[i] < 80 ? dark++ : light++);
    out.qr = { dark, light };
    out.kept = JSON.parse(localStorage.getItem("turbodash.save")).myTracks?.[0];
    return out;
  });
  console.log(JSON.stringify(r), errs.length ? "errors: " + errs.join(" | ") : "no page errors");
  const want = plainCode(P);
  const ok = !r.hashAfterLoad.includes("t=") && r.screens.includes("s-build") && r.send && r.card && r.code === want && r.qr.dark > 2000 && r.qr.light > 2000 && r.kept === P && !errs.length;
  if (!ok) fail = 1;
  console.log(ok ? `ok: ${link} opened the builder on ${P}, kept it first, and its share card draws the picture code with ${want}` : "FAILED");
} finally { await b.close(); }
process.exit(fail);
