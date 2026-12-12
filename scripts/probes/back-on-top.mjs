// 🔧 v1.34 probe: the audit's ◀ check on the builder at 360x740 (dev server on 5184 first)
import { chromium } from "../cdp.mjs";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 360, height: 740 } });
  await p.goto("http://127.0.0.1:5184/");
  for (let i = 0; i < 100 && !(await p.evaluate("!!window.__audit && !!window.__td")); i++) await sleep(200);
  console.log(JSON.stringify(await p.evaluate(async () => { window.__td.build("SSSLSLSSSLSL"); await new Promise(r => setTimeout(r, 2500)); return window.__audit("#s-build").filter(i => i.includes("◀")); })));
} finally { await b.close(); }
