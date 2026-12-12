// 🔧 v1.34 probe: after ➕ Add on the code box at 360x740, what covers the builder's ◀? (dev server on 5184 first)
import { chromium } from "../cdp.mjs";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 360, height: 740 } });
  await p.goto("http://127.0.0.1:5184/");
  for (let i = 0; i < 100 && !(await p.evaluate("!!window.__td")); i++) await sleep(200);
  const r = await p.evaluate(async () => {
    const td = window.__td, wait = ms => new Promise(r => setTimeout(r, ms));
    Object.assign(td.S, { rank: 37, world: "toy", name: "Test" }); td.S.research = { ...td.S.research, shrinkRay: 1 };
    localStorage.setItem("turbodash.tips", JSON.stringify({ build: 1, mytracks: 1, pieceH: 1 }));
    td.S.myTracks = ["SSOSLSLSJBSLSL", "SJBLSLSOSLSL"]; td.myTracks(); await wait(400);
    document.getElementById("mt-code").click(); await wait(400);
    const i = document.getElementById("cd-in"), c = td.shareLink("SSSLSSLSSSLSSL").split("#t=")[1]; i.value = c; i.dispatchEvent(new Event("input")); await wait(200);
    document.getElementById("cd-add").click(); await wait(800);
    const bk = document.querySelector("#s-build [data-back]"), rr = bk.getBoundingClientRect(), x = rr.left + rr.width / 2, y = rr.top + rr.height / 2, at = document.elementFromPoint(x, y);
    const sc = document.getElementById("s-build");
    return { rect: [rr.left, rr.top, rr.width, rr.height].map(Math.round), at: at && (at.id || at.className || at.tagName), atParent: at?.closest("section")?.id, scroll: sc.scrollTop, docScroll: document.scrollingElement.scrollTop, screen: [...document.querySelectorAll("section.screen")].filter(s => !s.hidden).map(s => s.id), active: document.activeElement?.id };
  });
  console.log(JSON.stringify(r));
  await p.screenshot({ path: process.argv[2] || "share-back.png" });
} finally { await b.close(); }
