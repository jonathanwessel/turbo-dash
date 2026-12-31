// 📐 Layout check (dev builds only, never in the real game): finds text and buttons that overlap, spill out of
// their boxes or fall off the screen. In the dev server console: await __sweep() checks every screen at the current
// window size; await __sweepAll() also tries a brand-new, a mid-game and the current save (and every garage car).
// __audit("#s-result") checks one. Besides layout it flags broken words (null, undefined, NaN) anywhere on screen. Run it at a few sizes (e.g. 1000x448, 1024x600, 1280x800) before a release.
import { RESEARCH, CARS, DEVICE } from "../data.js";
import { port } from "../save.js";
import { BACK_BUTTON } from "../backkey.js";
import { BOOK, bookCount, sticker } from "../book.js";
import { rareFor } from "../rare.js";
import { TREASURE, TREASURES, treasureFor, treasureSticker } from "../treasure.js";
import { newCount } from "../surprise.js";
import { worldOf } from "../physics-common.js";
import { shown } from "../data.js";
// a save the career bot really reached (Rank 16, day 62: npm run career with CAREER_SNAP=16:src/dev/mid-save.json),
// so the sweep's pictures show numbers a real player could have, not a made-up rank with 0 wins
import MID from "./mid-save.json";
window.__mid = () => port(JSON.parse(JSON.stringify(MID)));
window.__audit = (rootSel) => {
  const W = innerWidth, H = innerHeight, root = document.querySelector(rootSel);
  if (!root) return { err: "no " + rootSel };
  const vis = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || +s.opacity < 0.05 || e.hidden) return false; } const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const textRect = el => { const rs = []; for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); for (const r of rg.getClientRects()) if (r.width > 0) rs.push(r); } if (!rs.length) return null; const x0 = Math.min(...rs.map(r => r.left)), y0 = Math.min(...rs.map(r => r.top)), x1 = Math.max(...rs.map(r => r.right)), y1 = Math.max(...rs.map(r => r.bottom)); return { left: x0, top: y0, right: x1, bottom: y1 }; };
  const name = e => (e.id ? "#" + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).join(".") : "")) + ` "${(e.textContent || "").trim().slice(0, 24)}"` + (e.tagName === "IMG" && e.parentElement ? ` in ${e.parentElement.id ? "#" + e.parentElement.id : "." + String(e.parentElement.className).trim().split(/\s+/).join(".")}` : "");   // v1.28: a picture says which box it sits in
  const items = [], unreachable = [];
  for (const e of root.querySelectorAll("*")) {
    if (!vis(e)) continue;
    if (e.closest("svg")) continue;
    let r = null;
    if (["BUTTON", "CANVAS", "IMG", "INPUT", "SELECT", "TEXTAREA"].includes(e.tagName)) r = e.getBoundingClientRect();
    else r = textRect(e);
    if (!r) continue;
    // clip by scrolling ancestors (things scrolled out of view are fine)
    let scrolled = false, clipped = null, hiddenByScroll = false;
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (/(auto|scroll)/.test(s.overflowX + s.overflowY)) {
        scrolled = true; const ar = a.getBoundingClientRect();
        // the hidden part must really be reachable by scrolling (content spilling out of a fixed-height box isn't)
        const below = r.bottom - ar.bottom, right = r.right - ar.right;
        if ((below > 3 && a.scrollTop + a.clientHeight + below > a.scrollHeight + 3 && /(auto|scroll)/.test(s.overflowY)) || (right > 3 && a.scrollLeft + a.clientWidth + right > a.scrollWidth + 3 && /(auto|scroll)/.test(s.overflowX)) || (below > 3 && !/(auto|scroll)/.test(s.overflowY)))
          unreachable.push(name(e) + " in " + name(a));
        // v1.73 and the part before its start: nothing scrolls back past 0 (a centered list longer than its box put its first card there, v1.72)
        const up = ar.top + a.clientTop - a.scrollTop - r.top, back = ar.left + a.clientLeft - a.scrollLeft - r.left;
        if (up > 3 && /(auto|scroll)/.test(s.overflowY) && a.scrollHeight > a.clientHeight + 1 || back > 3 && /(auto|scroll)/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 1) unreachable.push(`${name(e)}, ${Math.round(Math.max(up, back))} px before the start of ${name(a)}`);
        if (r.bottom < ar.top + 2 || r.top > ar.bottom - 2 || r.right < ar.left + 2 || r.left > ar.right - 2) hiddenByScroll = true;   // scrolled out of view
        else r = { left: Math.max(r.left, ar.left), top: Math.max(r.top, ar.top), right: Math.min(r.right, ar.right), bottom: Math.min(r.bottom, ar.bottom) };   // only the part you can see
        break;
      }
      if (/hidden|clip/.test(s.overflowX + s.overflowY)) { const ar = a.getBoundingClientRect(); if (r.left < ar.left - 2 || r.right > ar.right + 2 || r.top < ar.top - 2 || r.bottom > ar.bottom + 2) clipped = name(a); }
    }
    if (!hiddenByScroll) items.push({ e, r, scrolled, clipped });
  }
  const issues = unreachable.map(u => "CAN'T SCROLL TO " + u);
  // v1.34: a screen's ◀ takes a tap on its middle (the turned title lay over it on a 360 px phone, so a finger on ◀
  // tapped the title, and only the script's click ever pressed it)
  for (const e of root.querySelectorAll("[data-back]")) if (vis(e)) {
    const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, at = x > 0 && y > 0 && x < W && y < H ? document.elementFromPoint(x, y) : null;
    if (at && !e.contains(at)) issues.push(`◀ UNDER ${name(at)}: a tap on the middle of ${name(e)} lands on it`);
  }
  // a screen's big green buttons must be on screen without scrolling (v1.9: Word Lap hid below the School). Small
  // Back and Done buttons at the end of the long grown-up pages (Progress, Guide, Parent Corner) are meant to be scrolled to.
  // v1.11.3: the Racer Rank hint and its Rank up button too (the hint sat below the gauges, off a 360 px screen)
  // v1.15: also inside a card that scrolls (the boss card's Race button sat under its bottom edge on a 360 px screen,
  // still inside the screen, so the old check missed it). Lists meant to scroll sideways or long pages are not cards.
  // v1.18: the 🔊 speaker on a picture card too (it sits at the end of the card's buttons)
  for (const e of root.querySelectorAll(".big-btn.go:not(.small), .rank-up-btn, .rk-hint, .say")) if (vis(e)) {
    const r = e.getBoundingClientRect(), card = e.closest(".card"), cr = card && /(auto|scroll)/.test(getComputedStyle(card).overflowY) ? card.getBoundingClientRect() : null;
    if (r.bottom > H + 2 || r.right > W + 2 || (cr && r.bottom > cr.bottom + 2)) issues.push("NEEDS SCROLLING " + name(e));
  }
  // Turbo Lab: every open card of a research with more than one level shows its level (v1.9.1: v1.7 had hidden it)
  for (const c of root.querySelectorAll("#lab-list .proj[data-info]")) {
    const r = RESEARCH.find(x => x.id === c.dataset.info); if (!r || r.max <= 1 || !vis(c) || !window.__td || window.__td.S.rank < r.rank) continue;
    const want = `${window.__td.S.research[r.id] || 0}/${r.max}`, row = c.querySelector(".plv");
    if (!row || row.dataset.lvl !== want || !vis(row)) issues.push(`LAB CARD HIDES LEVEL ${r.id} (want ${want})`);
  }
  // v1.18: with a voice on the device, every picture card that explains something shows its speaker
  if (window.__td?.canSay?.()) for (const b of root.querySelectorAll("[data-say-btn]")) if (vis(b.closest(".card")) && !vis(b)) issues.push("NO SPEAKER on " + name(b.closest(".card")));
  // v1.20: a panel that scrolls up and down must not also scroll sideways (three world chips in the Garage were 4 px
  // wider than a 360 px phone, and a sideways bar showed). Lists that scroll sideways on purpose have overflow-y hidden.
  for (const a of [root, ...root.querySelectorAll("*")]) {
    const s = getComputedStyle(a);
    if (/(auto|scroll)/.test(s.overflowY) && !/(hidden|clip)/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 1 && vis(a)) issues.push(`SCROLLS SIDEWAYS ${name(a)} (${a.scrollWidth} in ${a.clientWidth})`);
  }
  const BAD =/\b(null|undefined|NaN|Infinity)\b|\[object/;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) if (/\p{Emoji_Presentation}|\uFE0F|\u20E3/u.test(n.textContent) && n.parentElement && vis(n.parentElement)) issues.push("DEVICE EMOJI (not the game's own picture) in " + name(n.parentElement) + " → " + n.textContent.trim().slice(0, 30));
  const walker2 = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker2.nextNode());) if (BAD.test(n.textContent) && n.parentElement && vis(n.parentElement)) issues.push("BAD TEXT " + name(n.parentElement) + " → " + n.textContent.trim().slice(0, 40));
  for (const el of root.querySelectorAll("[title],[aria-label]")) for (const a of ["title", "aria-label"]) if (BAD.test(el.getAttribute(a) || "")) issues.push("BAD TEXT in " + a + " of " + name(el));
  // v1.11.3: game text has no colons or semicolons (games/CLAUDE.md "Words players see"). The grown-up pages behind
  // the grown-up check are written for a parent and may use them. Clock times (1:05) are fine.
  const GROWN = "#s-parent, #s-progress, #s-guide, #s-log, #s-grownup, #s-reset";
  const walker3 = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker3.nextNode());) if (/[^\d\s][:;](\s|$)/.test(n.textContent) && n.parentElement && vis(n.parentElement) && !n.parentElement.closest(GROWN)) issues.push("COLON IN GAME TEXT " + name(n.parentElement) + " → " + n.textContent.trim().slice(0, 40));
  // 🖼️ pictures drawn as SVG (Main Street): every label must fit on its sign board, and no button may sit on a label
  const svgVis = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const st = getComputedStyle(e); if (st.display === "none" || st.visibility === "hidden" || e.getAttribute?.("style")?.includes("display:none")) return false; } return true; };
  const svgTexts = [...root.querySelectorAll("svg text")].filter(t => t.textContent.trim() && svgVis(t));
  for (const t of svgTexts) {
    const r = t.getBoundingClientRect(); if (r.width < 2) continue;
    const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
    const board = [...t.parentElement.children].filter(c => c.tagName === "rect" && svgVis(c)).map(c => c.getBoundingClientRect())
      .filter(b => cx > b.left && cx < b.right && cy > b.top && cy < b.bottom).sort((a, b) => a.width * a.height - b.width * b.height)[0];
    if (board && board.width >= 24 && (r.left < board.left - 1 || r.right > board.right + 1)) issues.push(`SVG LABEL SPILLS "${t.textContent.trim().slice(0, 24)}" (${Math.round(r.width)}px on a ${Math.round(board.width)}px sign)`);
    if (r.right > 0 && r.left < W) for (const it of items) if (it.e.tagName === "BUTTON" && getComputedStyle(it.e).position !== "static") {
      const b = it.r, ix = Math.min(b.right, r.right) - Math.max(b.left, r.left), iy = Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top);
      if (ix > 4 && iy > 4) issues.push(`BUTTON COVERS LABEL ${name(it.e)} over "${t.textContent.trim().slice(0, 20)}"`);
    }
  }
  for (const it of items) {
    if (!it.scrolled && (it.r.left < -2 || it.r.top < -2 || it.r.right > W + 2 || it.r.bottom > H + 2)) issues.push("OFF-SCREEN " + name(it.e) + ` [${Math.round(it.r.left)},${Math.round(it.r.top)},${Math.round(it.r.right)},${Math.round(it.r.bottom)}]`);
    if (it.clipped) issues.push("CUT OFF " + name(it.e) + " by " + it.clipped);
    const e = it.e;
    const spills = () => e.scrollWidth > e.clientWidth + 3 || e.scrollHeight > e.clientHeight + 3;
    if ((e.tagName === "BUTTON" || e.classList.contains("rk-hint")) && spills()) {   // v1.11.3: the Rank hint was squashed
      // v1.11.2: a small corner badge placed outside the button on purpose (the red "!" on Main Street's arrows)
      // is not spilled text: measure again without absolutely placed badges of at most 32 px
      const badges = [...e.querySelectorAll("*")].filter(c => getComputedStyle(c).position === "absolute" && c.offsetWidth <= 32 && c.offsetHeight <= 32);
      const was = badges.map(c => c.style.display); badges.forEach(c => c.style.display = "none"); const still = spills(); badges.forEach((c, i) => c.style.display = was[i]);
      if (still) issues.push("TEXT SPILLS " + name(e));
    }
  }
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const A = items[i], B = items[j];
    if (A.e.contains(B.e) || B.e.contains(A.e)) continue;
    if (A.e.parentElement === B.e.parentElement && A.e.parentElement?.classList.contains("logo")) continue;   // the TURBO / DASH lockup is drawn tight on purpose
    if (A.e.tagName === "CANVAS" && A.e.parentElement === B.e.parentElement && A.e.parentElement?.classList.contains("cc-scene")) continue;   // v1.72 a boss card's Level stands on its scene, over the sky (scripts/test-boss-scene.mjs keeps the cars and the sign under it)
    if (A.e.closest(".gc-pic") && A.e.closest(".gc-pic") === B.e.closest(".gc-pic")) continue;   // v1.76 a car still to win, and what wins it, stand in one picture (s-garage:grid-ways reads where)
    const ix = Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left), iy = Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top);
    if (ix > 3 && iy > 3) {
      const small = Math.min((A.r.right - A.r.left) * (A.r.bottom - A.r.top), (B.r.right - B.r.left) * (B.r.bottom - B.r.top));
      if (ix * iy > 0.12 * small) issues.push("OVERLAP " + name(A.e) + "  ×  " + name(B.e));
    }
  }
  return [...new Set(issues)];
};
/* __sweepAll(): the sweep with a brand-new save, a mid-game save and the real current one (restored afterwards), then the two checks that race.
   __sweepAll("mid") runs one of these parts alone (v1.54.1: npm run sweep gives each a page of its own), and window.__steps counts the steps it ran.
   "mid1" and "mid2" are its two halves (v1.76: a part took 365 s of the 450 it may), cut at half = 2 in __sweep, where the save is back as it was */
window.__sweepAll = async part => {
  const half = +(/^(?:new|mid|now)([12])$/.exec(part)?.[1] || 0); if (half) part = part.slice(0, -1);
  if (part && !["new", "mid", "now", "races"].includes(part)) throw new Error("the audit has no part named " + part);
  const keep = JSON.stringify(window.__td.S), out = {}; window.__steps = 0;
  const as = async (label, patch) => { if (part && part !== label) return; Object.assign(window.__td.S, JSON.parse(keep), patch); const r = await window.__sweep(null, half); for (const [k, v] of Object.entries(r)) out[label + " " + k] = v; };
  await as("new", { rank: 1, wins: 0, owned: ["zippy"], car: "zippy", world: "earth", best: {}, bestD: {}, research: {}, cups: {}, bosses: {} });
  await as("mid", window.__mid());
  await as("now", {});
  Object.assign(window.__td.S, JSON.parse(keep));
  if (part && part !== "races") { window.__td.goHub(); return out; }
  window.__steps += 2;
  for (const [k, v] of Object.entries(await window.__photoCheck())) out["photo " + k] = v;   // 📷 once per size: it races
  Object.assign(window.__td.S, JSON.parse(keep));
  for (const [k, v] of Object.entries(await window.__replayCheck())) out["replay " + k] = v;   // 📺 v1.39, the same
  Object.assign(window.__td.S, JSON.parse(keep)); window.__td.goHub();
  return out;
};
/* 📺 v1.39 a race that really ends, on the classic road ("sunny") or in 3D ("bedroom"): everyone is moved up to about 7
   seconds before the line, the race runs on by itself, and its result card opens. Returns the player's place on the track. */
window.__raceEnd = async id => {
  const td = window.__td, wait = ms => new Promise(r => setTimeout(r, ms)), $ = i => document.getElementById(i), toy = id === "bedroom";
  if (toy) await td.loadToy();
  td.goHub(); await wait(60); td.startRace(td.TRACKS.find(t => t.id === id));
  for (let k = 0; k < 100 && td.race.state !== "race"; k++) await wait(100);
  if (td.race?.track?.id !== id || td.race.state !== "race") throw new Error("the race on " + id + " did not start");
  await wait(1500);
  const r = td.race, by = r.finishDist - r.player.dist - (toy ? 26 * 6 : r.stats.maxSpeed * 6);
  for (const c of [r.player, ...r.rivals]) c.dist += by;
  r.prevIdx = toy ? Math.floor((r.player.dist % r.T.L) / 0.5) % r.T.N : r.segAt(r.player.dist).index;
  for (let k = 0; k < 250 && $("s-result").hidden; k++) await wait(100);
  if ($("s-result").hidden) throw new Error("the race on " + id + " did not end on its result card");
  document.querySelectorAll("body > pre").forEach(b => b.click());   // the step counter's box, which only the dev server shows
  await wait(700);
};
/* 📺 v1.39 the Replay, the way a child gets there: a race that ends, 📺 on its result card, the first card, then the
   race again with only ◀, the tag and the bar on it, back on the result card by itself at the end, and ◀ part way the
   second time (no first card). Then in 3D, where the camera must sit behind the car from the first picture. */
window.__replayCheck = async (which = "both") => {
  const td = window.__td, $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms)), out = {};
  const top = el => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return !el.hidden && r.width > 0 && x > 0 && y > 0 && x < innerWidth && y < innerHeight && el.contains(document.elementFromPoint(x, y)); };
  const press = (el, what) => { if (!el || !top(el)) throw new Error(`${what} is not on screen and on top`); el.click(); };
  const step = async (k, fn, sel) => { try { await fn(); const iss = window.__audit(sel); if (iss.length) out[k] = iss; } catch (e) { out[k] = ["ERR " + e.message]; } };
  const seen = on => { const t = JSON.parse(localStorage.getItem("turbodash.tips") || "{}"); if (on) t.replay = 1; else delete t.replay; localStorage.setItem("turbodash.tips", JSON.stringify(t)); };
  // a card the result opens by itself (a new car) is closed with its own button first
  const settle = async () => { for (let k = 0; k < 4; k++) { await wait(1000); const up = [...document.querySelectorAll("section.screen")].find(e => !e.hidden); if (!up || up.id === "s-result") return; const b = [BACK_BUTTON[up.id] || []].flat().map($).find(e => e && top(e)); if (!b) throw new Error(`#${up.id} covers the result`); b.click(); } };
  const playing = async () => { const r = td.race, a = r.player.dist; await wait(500); const b = r.player.dist;
    if ($("s-replay").hidden) throw new Error("the replay is not on screen"); if (!(a < r.finishDist && b > a)) throw new Error(`the replay does not drive toward the line (${Math.round(a)}, ${Math.round(b)}, the line at ${r.finishDist})`);
    for (const id of ["hud", "controls", "coach-tips", "coinbar"]) if (!$(id).hidden && getComputedStyle($(id)).visibility !== "hidden") throw new Error(`#${id} shows on the replay`);
    if (!top($("rp-stop"))) throw new Error("◀ is not on screen and on top");
    // the whole of ◀ is over the frame, not only its middle (the frame lay over its edges on a tablet)
    const s = $("rp-stop").getBoundingClientRect(), eat = $("rp-frame"); eat.style.pointerEvents = "auto"; const hid = [[s.left + 12, s.top + 2], [s.left + 2, s.top + 14], [s.right - 3, s.bottom - 14]].some(([x, y]) => document.elementFromPoint(x, y) === eat); eat.style.pointerEvents = "";
    if (hid) throw new Error("the TV's frame covers a part of ◀");
    const f = $("rp-frame").getBoundingClientRect(), c = $("game").getBoundingClientRect(); if (["left", "top", "right", "bottom"].some(k => Math.abs(f[k] - c[k]) > 2)) throw new Error("the TV's frame is not on the race picture");
    if (r.popups.some(q => /^\+\d/.test(q.text))) throw new Error("the replay shows coins as if they were won again"); };
  if (which !== "toy") {
  await step("s-result", async () => { seen(false); await window.__raceEnd("sunny"); await settle(); if (!top($("r-replay"))) throw new Error("the Replay button is not on the result card and on top"); if (!$("r-replay").classList.contains("fresh")) throw new Error("the new button is not lit");
    const ring = () => getComputedStyle($("r-replay")).outlineStyle !== "none"; if (ring()) throw new Error("the button outshines the gifts still to pick");
    press(document.querySelector(".chest"), "a gift"); await wait(900); if (!ring()) throw new Error("the button is not lit once a gift is picked"); }, "#s-result");
  await step("s-replaytip", async () => { press($("r-replay"), "Replay"); await wait(400); if ($("s-replaytip").hidden) throw new Error("the first tap did not open the picture card"); }, "#s-replaytip");
  let after = 0;
  await step("s-replay", async () => { press($("rpt-ok"), "OK!"); await wait(100); await playing(); after = 1; }, "#s-replay");
  await step("s-result:back", async () => { if (!after) throw new Error("no replay ran"); for (let k = 0; k < 90 && !$("s-replay").hidden; k++) await wait(100);
    if ($("s-result").hidden) throw new Error("the replay did not go back to the result card at its end"); await wait(300);
    if (td.race.player.dist < td.race.finishDist || !td.race.player.finished) throw new Error("the finished race was not put back");
    if ($("r-replay").classList.contains("fresh")) throw new Error("the button is still lit after its first tap");
    press($("r-replay"), "Replay"); await wait(200); await playing(); press($("rp-stop"), "◀"); await wait(200); if ($("s-result").hidden) throw new Error("◀ did not go back to the result card"); }, "#s-result");
  }
  if (which !== "road") {
  await step("s-replay:toy", async () => { seen(true); await window.__raceEnd("bedroom"); await settle(); press($("r-replay"), "Replay"); await wait(60);
    const v = td.toyView, far = v.camera.position.distanceTo(v.cars.get("p").position); if (!(far < 14)) throw new Error(`the 3D camera is ${far.toFixed(0)} from the car as the replay starts`);
    await playing(); }, "#s-replay");
  await step("s-result:home", async () => { press($("rp-stop"), "◀"); await wait(200); if ($("s-result").hidden) throw new Error("◀ did not go back to the result card in 3D"); }, "#s-result");
  }
  td.goHub(); return out;
};
/* the sweep's pictures of the Replay (scripts/sweep.mjs): the result card of a real race with the new button lit, the
   first card, the replay on the classic road and in 3D */
window.__replayPic = async step => {
  const $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms));
  if (step === "result") { const t = JSON.parse(localStorage.getItem("turbodash.tips") || "{}"); delete t.replay; localStorage.setItem("turbodash.tips", JSON.stringify(t)); await window.__raceEnd("sunny"); return !$("s-result").hidden && !$("r-replay").hidden; }
  if (step === "tip") { $("r-replay").click(); await wait(300); return !$("s-replaytip").hidden; }
  if (step === "play") { $("rpt-ok").click(); await wait(2600); return !$("s-replay").hidden; }
  if (step === "toy") { if (!$("s-replay").hidden) $("rp-stop").click(); localStorage.setItem("turbodash.tips", JSON.stringify({ ...JSON.parse(localStorage.getItem("turbodash.tips") || "{}"), replay: 1 })); await window.__raceEnd("bedroom"); $("r-replay").click(); await wait(1800); return !$("s-replay").hidden; }
  if (step === "gift") { $("rp-stop").click(); await wait(200); document.querySelector(".chest").click(); await wait(400); return !$("s-result").hidden; }
  return false;
};
/* 📷 v1.36 Photo mode, the way a child gets there: a race, ⏸, 📷 on the pause card, the first card, then the race
   picture with ◀ ➕ ➖ 📸. Every button is tapped only once it is on screen and on top; a finger's drag on the picture
   (where the picture is on top) moves the camera and changes the picture; ➕ brings it closer; 📸 saves a picture as
   big as the screen's canvas; ◀ goes back to the pause card with the race camera back. Then the same in 3D (Toy Track
   World), where the drag must swing the 3D camera round the car, which proves the view reads the shot. */
// a finger dragged across the photo picture from its middle, in 8 moves (a fraction of the screen's width and height)
window.__photoDrag = async (dx, dy) => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), pad = document.getElementById("ph-drag"), x = innerWidth * 0.45, y = innerHeight * 0.5, at = document.elementFromPoint(x, y);
  if (at !== pad) throw new Error(`a finger on the picture lands on ${at?.id || at?.className || "nothing"}, not the picture`);
  const ev = (type, k) => pad.dispatchEvent(new PointerEvent(type, { pointerId: 9, isPrimary: true, bubbles: true, clientX: x + dx * innerWidth * k, clientY: y + dy * innerHeight * k }));
  ev("pointerdown", 0); for (let k = 1; k <= 8; k++) { ev("pointermove", k / 8); await wait(16); } ev("pointerup", 1); await wait(150);
};
/* the sweep's pictures of Photo mode (scripts/sweep.mjs): the pause card with 📷 Photo, the first card on the classic road, the picture with the
   camera moved, the moment after 📸, and the 3D picture swung round the car. Each returns false when its screen is not up. */
window.__photoPic = async step => {
  const td = window.__td, $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms));
  const race = async (id, ms) => { td.goHub(); await wait(60); td.startRace(td.TRACKS.find(t => t.id === id)); await wait(ms); td.pause(); await wait(250); };
  if (step === "pause") { const t = JSON.parse(localStorage.getItem("turbodash.tips") || "{}"); delete t.photo; localStorage.setItem("turbodash.tips", JSON.stringify(t)); await race("sunny", 6500); return !$("s-pause").hidden; }
  if (step === "tip") { $("btn-photo").click(); await wait(300); return !$("s-phototip").hidden; }
  if (step === "photo") { $("pht-ok").click(); await wait(300); await window.__photoDrag(0.12, -0.18); $("ph-in").click(); await wait(200); return !$("s-photo").hidden; }
  if (step === "snap") { $("ph-snap").click(); await wait(300); return !$("s-photo").hidden && !$("ph-pic").hidden; }
  if (step === "toy") { $("ph-back").click(); await wait(100); $("btn-quit").click(); await race("bedroom", 9000); $("btn-photo").click(); await wait(300); await window.__photoDrag(0.3, 0.15); return !$("s-photo").hidden; }
  if (step === "home") { $("ph-back").click(); await wait(100); $("btn-quit").click(); await wait(200); return !$("s-hub").hidden; }
  return false;
};
/* 📸 v1.37 a full album of the game's own pictures, as 📸 makes them: a classic race, a Moon race and a 3D race, each
   paused and shot from four places round the car (the same small copy 📸 keeps). The old album is cleared first. */
window.__albumFill = async () => {
  const td = window.__td, wait = ms => new Promise(r => setTimeout(r, ms));
  td.album.clear();
  const SHOTS = { "2d": [[0, 1, 0.13], [0.6, 0.5, 0.4], [-0.7, 0.2, 0.7], [0.2, 0.8, 0.05]], "3d": [[0, 0.33, 0.6], [0.3, 0.2, 0.3], [-0.2, 0.7, 0.8], [0.5, 0.25, 0.35]] };
  for (const id of ["sunny", "crater", "bedroom"]) {
    if (id === "bedroom") await td.loadToy();
    td.goHub(); await wait(60); td.startRace(td.TRACKS.find(t => t.id === id)); await wait(id === "bedroom" ? 7000 : 5000); td.pause(); await wait(200);
    const kind = id === "bedroom" ? "3d" : "2d";
    for (const [turn, up, far] of SHOTS[kind]) { td.photo.set({ kind, turn, up, far }); await wait(150); td.album.keep(td.photo.albumCopy()); await wait(5); }
    td.photo.end(); document.getElementById("btn-quit").click(); await wait(300);   // 🏠 Home on the pause card, as a child leaves (td.goHub left the race's tips and HUD dot over the room)
  }
  return td.album.list.length;
};
/* 📖 v1.38 the sticker book filled as a player at this save would have it: what the save had seen, with rain and a
   duck as the last race's new ones (fresh), and the album's first card already seen so the book's card comes next */
window.__bookFill = async () => {
  const td = window.__td, got = td.S.book.got.filter(id => id !== "x:rain" && id !== "f:duck");
  td.S.book = { got: [...got, "x:rain", "f:duck"], fresh: ["x:rain", "f:duck"] };
  const t = JSON.parse(localStorage.getItem("turbodash.tips") || "{}"); t.album = 1; localStorage.setItem("turbodash.tips", JSON.stringify(t));
};
// the result card of a race that found two new stickers (rain and a duck), with the pop beside it
window.__bookResult = async () => {
  const td = window.__td; td.S.book.got = [...new Set(["w:earth", "f:bird", ...td.S.book.got])].filter(id => id !== "x:rain" && id !== "f:duck"); td.S.book.fresh = [];   // a player who raced before
  td.atTrack("river");
  td.showResult({ place: 2, coins: 96, time: 41, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [1, 0, 2, 3, 4, 5], seen: ["w:earth", "x:rain", "f:bird", "f:duck"] });
  await new Promise(r => setTimeout(r, 900));
  return !document.getElementById("sticker-pop").hidden;
};
window.__bookPic = async step => {
  const td = window.__td, $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms));
  if (step === "tip") { await window.__bookFill(); const t = JSON.parse(localStorage.getItem("turbodash.tips") || "{}"); delete t.book; localStorage.setItem("turbodash.tips", JSON.stringify(t)); td.goHub(); await wait(60); td.openTrophies(); await wait(400); return !$("bk-tip").hidden; }
  if (step === "tile") { $("bkt-ok").click(); await wait(200); return $("bk-tip").hidden && $("book-btn").classList.contains("glow"); }
  if (step === "book") { $("book-btn").click(); await wait(1000); return !$("bk").hidden; }
  if (step === "treasure") { $("bk-close").click(); const keep = td.S.book; td.S.book = { got: [...keep.got, ..."kite boat carrot snake key pumpkin cake ball banana pizza shoe".split(" ").map(q => "t:" + q)], fresh: ["t:shoe"] }; $("book-btn").click(); await wait(1100); td.S.book = keep; return !$("bk").hidden; }   // 🔑 v1.57
  if (step === "result") return window.__bookResult();
  // 🐾 v1.42 the book's Pets row with two of the three, the pet on a muddy car in the Car Wash, and beside the car on a result card
  if (step === "pets") { Object.assign(td.S, { pets: ["puppy", "kitten"], pet: "puppy" }); td.S.book.got = [...new Set([...td.S.book.got, "p:puppy", "p:kitten"])]; td.goHub(); await wait(60); td.openTrophies(); await wait(200); $("book-btn").click(); await wait(300); $("bk-rows").scrollTop = 9999; await wait(500); return !$("bk").hidden; }
  if (step === "wash") { $("bk-close").click(); td.S.dirt = { [td.S.car]: 3 }; td.goHub(); await wait(60); document.querySelector('[data-go="carwash"]').dispatchEvent(new MouseEvent("click", { bubbles: true })); await wait(300); return !$("s-wash").hidden; }
  if (step === "petresult") { td.atTrack("river"); td.showResult({ place: 2, coins: 96, time: 41, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [1, 0, 2, 3, 4, 5] }); await wait(400); return !$("s-result").hidden; }
  if (step === "nopet") { Object.assign(td.S, { pets: [], pet: "" }); td.S.dirt = {}; td.goHub(); await wait(60); return true; }
  return false;
};
window.__albumPic = async step => {
  const td = window.__td, $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms));
  if (step === "tip") { await window.__albumFill(); const t = JSON.parse(localStorage.getItem("turbodash.tips") || "{}"); delete t.album; localStorage.setItem("turbodash.tips", JSON.stringify(t)); td.goHub(); await wait(60); td.openTrophies(); await wait(400); return !$("al-tip").hidden; }
  if (step === "wall") { $("alt-ok").click(); await wait(200); return $("al-tip").hidden && document.querySelectorAll("#album .al-frame").length === 12; }
  if (step === "big") { document.querySelectorAll("#album .al-frame")[1].click(); await wait(300); return !$("al-big").hidden; }
  return false;
};
window.__photoCheck = async () => {
  const td = window.__td, $ = id => document.getElementById(id), wait = ms => new Promise(r => setTimeout(r, ms)), out = {}, t0 = Date.now();
  const top = el => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return !el.hidden && r.width > 0 && x > 0 && y > 0 && x < innerWidth && y < innerHeight && el.contains(document.elementFromPoint(x, y)); };
  const press = (el, what) => { if (!el || !top(el)) throw new Error(`${what} is not on screen and on top`); el.click(); };
  const step = async (k, fn, sel) => { try { await fn(); await wait(400); const iss = window.__audit(sel); if (iss.length) out[k] = iss; } catch (e) { out[k] = ["ERR " + e.message]; } };
  const tips = f => { const t = JSON.parse(localStorage.getItem("turbodash.tips") || "{}"); f(t); localStorage.setItem("turbodash.tips", JSON.stringify(t)); };
  const drag = window.__photoDrag;
  const sum = () => { const c = $("game"), g = c.getContext("2d"), d = g.getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 97) s = (s * 31 + d[i]) % 1e9; return s; };
  // a race paused the way a child pauses it, with a tap on ⏸ (v1.36.1: ⏸ sat off a 360 px upright phone while every
  // check paused from a script)
  // A 3D track waits for Toy Track World to load first (startRace alone opens no 3D race when it was never loaded, and
  // the check then read the Main Street behind it)
  const race = async (id, ms) => { if (id === "bedroom") await td.loadToy(); td.goHub(); await wait(60); td.startRace(td.TRACKS.find(t => t.id === id)); await wait(ms);
    if (td.race?.track?.id !== id) throw new Error("the race on " + id + " did not start");
    press($("btn-pause"), "⏸"); await wait(250); if ($("s-pause").hidden) throw new Error("the race did not pause"); };
  // ⏸ v1.36.1 the race's top bar at its fullest (🤖 Auto Steer, the 📚 Good Student tag and three-digit coins): each part
  // of it and each touch button lies on the screen, 4 px or more from its neighbors, and each button takes a tap on its
  // middle. Read at rest: an endless animation (the ready rocket's pulse) is stopped while the boxes are measured.
  const hudCheck = () => {
    const parts = [...document.querySelectorAll("#hud > *, #controls > *")].filter(e => !e.hidden && getComputedStyle(e).display !== "none" && getComputedStyle(e).visibility !== "hidden");
    const nm = e => e.id ? "#" + e.id : "." + String(e.className).split(" ")[0], W = innerWidth, H = innerHeight, bad = [];
    const anim = parts.map(e => e.style.animation); parts.forEach(e => e.style.animation = "none");
    const R = parts.map(e => [e, e.getBoundingClientRect()]);
    for (const [e, r] of R) {
      if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) bad.push(`${nm(e)} is off the screen [${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}]`);
      else if (e.tagName === "BUTTON" && !top(e)) bad.push(`${nm(e)} does not take a tap on its middle`);
    }
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
      const [a, A] = R[i], [b, B] = R[j], gap = Math.max(A.left - B.right, B.left - A.right, A.top - B.bottom, B.top - A.bottom);
      if (gap < 4) bad.push(`${nm(a)} and ${nm(b)} are ${Math.round(gap)} px apart`);
    }
    parts.forEach((e, i) => e.style.animation = anim[i]);
    return bad;
  };
  const fill = () => { td.S.research.autoSteer = Math.max(1, td.S.research.autoSteer || 0); td.S.parent.autoSteer = true; td.S.school.boosts = [{ p: 50, until: Date.now() + 600000 }]; };
  const snapOk = async () => {
    const before = td.photo.last, kept = td.album.list[0]; press($("ph-snap"), "📸"); await wait(900);
    // 📸 v1.37 the picture's small copy goes first on the Trophy Room's wall, kept under its own key
    const now = td.album.list[0], stored = JSON.parse(localStorage.getItem("turbodash.photos") || "[]")[0];
    if (!now || now === kept || !(now.t > (kept?.t || 0)) || stored?.t !== now.t) throw new Error("📸 put no new picture first in the album (or did not keep it under turbodash.photos)");
    const l = td.photo.last, c = $("game");
    if (!l || l === before || l.bytes < 20000 || l.w !== c.width || l.h !== c.height) throw new Error(`📸 saved no picture of the race (${JSON.stringify(l)})`);
    if (!/^turbo-dash-\d{4}-\d\d-\d\d-\d{6}\.png$/.test(l.name)) throw new Error("the picture's file name is " + l.name);
  };
  await step("race:hud", async () => { fill(); td.goHub(); await wait(60); td.startRace(td.TRACKS.find(t => t.id === "sunny")); await wait(6500); td.race.coins = 999; await wait(200);
    if ($("btn-auto").hidden || $("h-gs").hidden) throw new Error("the top bar is not at its fullest (🤖 and 📚 should show)");
    const bad = hudCheck(); if (bad.length) throw new Error("the race's top bar: " + bad.join(", "));
    press($("btn-pause"), "⏸"); await wait(250); if ($("s-pause").hidden) throw new Error("⏸ did not pause the race"); }, "#s-pause");
  await step("s-pause", async () => { tips(t => { delete t.photo; }); await race("sunny", 6500); if (!top($("btn-photo"))) throw new Error("📷 Photo is not on screen and on top");
    if (getComputedStyle($("coach-tips")).visibility !== "hidden" && !$("coach-tips").hidden) throw new Error("a race tip shows over the pause card");
    // v1.36.1: the race's touch buttons hide under the pause card (the ready rocket glowed past its corner)
    const shows = [...document.querySelectorAll("#controls > button")].filter(b => !b.hidden && getComputedStyle(b).visibility !== "hidden");
    if (shows.length) throw new Error("the race's buttons show on the pause card: " + shows.map(b => "#" + b.id).join(", "));
    // v1.36.1: in a row or stacked in portrait, ▶ Go! is never narrower than 📷 Photo or 🏠 Home (it was the narrowest in both)
    const wd = id => $(id).getBoundingClientRect().width;
    if (wd("btn-resume") < Math.max(wd("btn-photo"), wd("btn-quit")) - 1) throw new Error(`▶ Go! is ${Math.round(wd("btn-resume"))} px wide, narrower than the other buttons`); }, "#s-pause");
  await step("s-phototip", async () => { press($("btn-photo"), "📷 Photo"); await wait(300);
    if ($("s-phototip").hidden) throw new Error("📷 the first time did not open the picture card"); if ($("pht-rows").querySelectorAll("canvas").length !== 3) throw new Error("the card does not have its three pictures");
    for (const id of ["coach-tips", "controls", "hud"]) if (getComputedStyle($(id)).visibility !== "hidden" && !$(id).hidden) throw new Error(`#${id} shows over the first card`); }, "#s-phototip");
  await step("s-photo", async () => { press($("pht-ok"), "OK"); await wait(300);
    if ($("s-photo").hidden) throw new Error("OK did not open the picture");
    for (const id of ["hud", "controls", "coach-tips"]) if (getComputedStyle($(id)).visibility !== "hidden" && !$(id).hidden) throw new Error(`#${id} shows on the picture`);
    for (const id of ["ph-back", "ph-in", "ph-out", "ph-snap"]) if (!top($(id))) throw new Error(`#${id} is not on screen and on top`);
    if (innerHeight > innerWidth) { const f = $("ph-finder").getBoundingClientRect(), c = $("game").getBoundingClientRect();   // the corners frame the picture
      if (getComputedStyle($("ph-finder")).display === "none" || [["left", "left"], ["top", "top"], ["right", "right"], ["bottom", "bottom"]].some(([a]) => Math.abs(f[a] - c[a]) > 2)) throw new Error("the white corners do not frame the race picture"); }
    const s0 = { ...td.photo.shot }, p0 = sum(); await drag(0.15, -0.12);
    const s1 = td.photo.shot; if (s1.turn === s0.turn || s1.up === s0.up) throw new Error("a drag did not move the camera " + JSON.stringify(s1)); if (sum() === p0) throw new Error("a drag moved the camera but the picture stayed the same");
    press($("ph-in"), "➕"); await wait(100); if (!(td.photo.shot.far < s1.far)) throw new Error("➕ did not bring the camera closer");
    await snapOk(); }, "#s-photo");
  await step("s-pause:back", async () => { press($("ph-back"), "◀"); await wait(250);
    if ($("s-pause").hidden || td.photo.shot !== null) throw new Error("◀ did not go back to the pause card with the race camera"); if (getComputedStyle($("hud")).visibility === "hidden") throw new Error("the race's buttons stayed hidden"); }, "#s-pause");
  // 3D: the first card is seen, so 📷 opens the picture at once
  await step("s-photo:toy", async () => { await race("bedroom", 9000); press($("btn-photo"), "📷 Photo"); await wait(300);
    if ($("s-photo").hidden) throw new Error("📷 in 3D did not open the picture"); const cam = td.toyView?.camera; if (!cam) throw new Error("no 3D view");
    // a rival over the player's car on the screen and nearer the camera is left out (or see-through), and one away from it is solid.
    // Measured on the screen: each car's middle projected by the camera, within a quarter of the screen's height of the
    // player's middle is over it, past two fifths is away. One within 3.5 of the camera is right in front of it, and one nearer than the car whose middle is off the
    // screen is cut by the picture's edge. One behind the camera (sc.z of 1 or more) is in no picture: hidden there is right, and the check called it a fault once in 16 runs (v1.76, scripts/probes/behind-cam.mjs)
    const cover = (need) => { const cars = td.toyView.cars, mid = g => g.position.clone().setY(g.position.y + 0.8), pm = mid(cars.get("p")), pd = pm.distanceTo(cam.position), ps = pm.clone().project(cam); let n = 0;
      for (const [k, g] of cars) { if (!/^r/.test(k)) continue; const m = mid(g), sc = m.clone().project(cam), off = Math.hypot((sc.x - ps.x) * innerWidth / innerHeight, sc.y - ps.y), f = g.userData.fade ?? 1;
        if (m.distanceTo(cam.position) < pd - 1.5 && sc.z < 1 && off < 0.5) { n++; if (g.visible && !(f < 0.5)) throw new Error(`the rival ${k} covers the player's car in the photo and is solid`); }
        else if (m.distanceTo(cam.position) < pd - 1.5 && sc.z < 1 && (Math.abs(sc.x) > 1 || Math.abs(sc.y) > 1)) { if (g.visible) throw new Error(`the rival ${k} is cut by the picture's edge in front of the car and drawn`); }
        else if (m.distanceTo(cam.position) < 3.5 && m.distanceTo(cam.position) < pd - 1.5) { if (g.visible && !(f < 0.5)) throw new Error(`the rival ${k} is right in front of the camera and solid`); }
        else if (m.distanceTo(cam.position) < pd - 1.3 && (Math.abs(sc.x) > 1 || Math.abs(sc.y) > 1)) continue;   // v1.80 off the picture and within 0.2 of the line: the game measures a car's middle along the banked road and this check straight up, so either answer is right, and nobody sees that car
        else if (sc.z < 1 && off > 0.8 && m.distanceTo(cam.position) > 5 && (f < 0.99 || !g.visible)) throw new Error(`the rival ${k} is away from the player's car in the photo and not drawn solid`); }
      if (n < need) throw new Error(`a rival put between the camera and the car was not over the car on the screen (${n})`); };
    // one rival put between the camera and the player's car (the race paused, so it stays there), then the camera swung off it
    const r0 = td.race.rivals[0], pl = td.race.player; r0.dist = pl.dist - 2.5; r0.x = pl.x; r0.air = 0; td.photo.set(td.photo.shot); await wait(250); cover(1);
    const a = cam.position.clone(); await drag(0.4, 0.1); const moved = cam.position.distanceTo(a);
    if (!(moved > 3)) throw new Error(`a drag moved the 3D camera only ${moved.toFixed(2)}`);
    cover(0);
    press($("ph-out"), "➖"); await wait(100); await snapOk(); }, "#s-photo");
  try { press($("ph-back"), "◀"); await wait(200); press($("btn-quit"), "🏠 Home"); await wait(300); } catch (e) { out["photo home"] = ["ERR " + e.message]; td.goHub(); }
  // 📸 v1.37 the two pictures this check took hang first on the wall, newest first (the 3D one), and the save holds none
  await step("s-trophies:photos", async () => { td.goHub();
    // a card Main Street opens by itself (the daily gift, a new car) is closed as a child closes it, with its own button
    // on top (the full sweep's save had a gift waiting, and the Trophy Room sat under it)
    for (let k = 0; k < 4; k++) { await wait(700); const up = [...document.querySelectorAll("section.screen")].find(e => !e.hidden); if (!up || up.id === "s-hub") break;
      const b = [BACK_BUTTON[up.id] || []].flat().map($).find(e => e && top(e)); if (!b) throw new Error(`#${up.id} covers Main Street with no button on top to close it`); b.click(); }
    const tb = document.querySelector('[data-go="trophy"]'); tb.scrollIntoView({ inline: "center", block: "nearest" }); await wait(300); if (!top(tb)) throw new Error("the Trophy Room on Main Street is not on screen and on top"); tb.dispatchEvent(new MouseEvent("click", { bubbles: true })); await wait(300);
    if (!$("al-tip").hidden) { press($("alt-ok"), "OK"); await wait(150); }
    const imgs = [...document.querySelectorAll("#album .al-frame img")].map(i => i.getAttribute("src")), l = td.album.list;
    if (imgs.length < 2 || imgs[0] !== l[0].src || imgs[1] !== l[1].src || !(l[0].t > l[1].t) || !(l[1].t >= t0)) throw new Error("the two pictures this check took are not first on the wall, newest first");
    if ((localStorage.getItem("turbodash.save") || "").includes("data:image")) throw new Error("a picture went into the save"); }, "#s-trophies");
  return out;
};
window.__sweep = async (only, want = 0) => { let half = 1;
  const td = window.__td, wait = ms => new Promise(r => setTimeout(r, ms)), out = {};
  const go = async (k, fn, sel) => {
    if (only && !only.includes(k) || want && half !== want) return;
    window.__steps = (window.__steps || 0) + 1;
    try { await fn(); await wait(500); const root = sel || ("#" + k.split(":")[0]);
      // 📺 v1.39: every real result card has its Replay button (these cards are made with no race behind them)
      for (const [card, id] of [["#s-result", "r-replay"], ["#s-bdend", "be-replay"]]) if (root === card) document.getElementById(id).hidden = false; const iss = window.__audit(root); if (iss.length) out[k] = iss; window.__collect?.(k, root); } catch (e) { out[k] = ["ERR " + e.message]; }
  };
  const hub = g => async () => { td.goHub(); await wait(60); document.querySelector(`[data-go="${g}"]`).dispatchEvent(new MouseEvent("click", { bubbles: true })); };
  await go("s-title", () => td.show("s-title"));
  await go("s-hub", () => { td.goHub(); const box = getComputedStyle(document.getElementById("town-wrap")), sky = document.querySelector("#tsky stop").getAttribute("stop-color"), rgb = "rgb(" + [1, 3, 5].map(i => parseInt(sky.slice(i, i + 2), 16)).join(", ") + ")";
    if (box.backgroundImage !== "none" || box.backgroundColor !== rgb) throw new Error("the sky over Main Street ends in a line: " + box.backgroundColor + " " + box.backgroundImage);   // v1.68
  });
  for (const [k, f] of [["mid", 0.5], ["end", 1]]) await go("s-hub:" + k, async () => { const w = document.getElementById("town-wrap"); w.scrollLeft = (w.scrollWidth - w.clientWidth) * f; await wait(150); }, "#s-hub");
  document.getElementById("town-wrap").scrollLeft = 0;
  // 🎃🎄🎆 v1.22: Main Street dressed for each holiday, scrolled to its big decoration, which a tap must reach (a finger
  // on its top part lands on it, not on a building or a bar)
  const holidayAt = () => { const w = document.getElementById("town-wrap"), el = document.getElementById("holiday"); if (!el) throw new Error("no holiday decoration");
    const r = el.getBoundingClientRect(); w.scrollLeft += r.left + r.width / 2 - innerWidth / 2; };
  for (const h of ["fall", "winter", "summer"]) await go("s-hub:" + h, async () => {
    td.holiday(h); td.goHub(); await wait(60); holidayAt(); await wait(150);
    const r = document.getElementById("holiday").getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.12;
    const hit = document.elementFromPoint(x, y)?.closest("[data-go]");
    if (hit?.id !== "holiday") throw new Error(`the ${h} decoration's top is covered by ${hit?.dataset.go || document.elementFromPoint(x, y)?.id || "nothing"}`);
  }, "#s-hub");
  td.holiday(undefined); document.getElementById("town-wrap").scrollLeft = 0;
  // ⚡🛞💪 v1.16: the first Garage visit shows the car traits card, and the trait pill opens it again
  const forgetTip = id => { try { const t = JSON.parse(localStorage.getItem("turbodash.tips") || "{}"); delete t[id]; localStorage.setItem("turbodash.tips", JSON.stringify(t)); } catch (e) {} };
  await go("s-traits", async () => { forgetTip("traits"); await hub("garage")(); }, "#s-traits");
  await go("s-garage", hub("garage"));
  await go("s-traits:pill", async () => { document.getElementById("g-trait").click(); }, "#s-traits");
  document.getElementById("tr-ok").click();
  // 🪙 v1.28.2 have / need, as on the grid below: a paint or sticker price is gold when the coins cover it, red when not
  // and a word in place of a price ("Lab", "Boss": not for coins) is never in the "you can pay" gold
  const swatchPrices = (root = "#s-garage") => { for (const s of document.querySelectorAll(root + " .sw small")) { const m = /^(?:🪙)?\s*(\d+)$/.exec(s.textContent.trim());
    if (!m) { if (getComputedStyle(s).color === "rgb(255, 212, 0)") throw new Error(`"${s.textContent.trim()}" under a paint is in the gold of a price the player can pay`); continue; }
    const c = getComputedStyle(s).color, want = +m[1] <= td.S.coins ? "rgb(255, 212, 0)" : "rgb(255, 92, 92)"; if (c !== want) throw new Error(`paint price ${m[1]} with ${td.S.coins} coins is ${c}, not ${want}`); } };
  // 🎨 v1.35 the car painter: Paint on a car the player owns opens its first card, then the painter. Every part button,
  // sticker button and the first row of paints is tapped only once it is on screen and on top; six stickers go on, each
  // where a finger finds it on the big car (the canvas is on top there and the painter's own search finds that sticker);
  // a part painted shows on its swatch ring; ◀ goes back to the Garage on the same car. A car not owned yet shows its
  // paints locked in the Garage, as before.
  const top = el => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return !el.hidden && r.width > 0 && x > 0 && y > 0 && x < innerWidth && y < innerHeight && el.contains(document.elementFromPoint(x, y)); };
  const press = (el, what) => { if (!el || !top(el)) throw new Error(`${what} is not on screen and on top`); el.click(); };
  const scrollTo = el => el.scrollIntoView({ block: "nearest" });
  // the painted car is one the player owns but is not driving (Blue Bolt), so ◀ landing on the driven car shows
  await go("s-painttip", async () => { forgetTip("paint"); window.__paintOwned = [...td.S.owned]; if (!td.S.owned.includes("bolt")) td.S.owned.push("bolt"); td.S.ups.bolt ||= { engine: 0, turbo: 0, tires: 0, magnet: 0 };
    td.garage.open(td.S.car === "bolt" ? "zippy" : "bolt"); await wait(100); press(document.querySelector('[data-gtab="paint"]'), "Paint"); await wait(300);
    if (document.getElementById("s-painttip").hidden) throw new Error("Paint on an owned car did not open the painter's first card"); if (!top(document.getElementById("ptt-ok"))) throw new Error("OK is not on screen and on top"); }, "#s-painttip");
  await go("s-paint", async () => { press(document.getElementById("ptt-ok"), "OK"); await wait(400);
    for (const b of document.querySelectorAll("#pt-parts button, #pt-stickers button")) if (!top(b)) throw new Error((b.getAttribute("aria-label") || "a button") + " is not on screen and on top");
    if (!top(document.querySelector("#pt-paints .sw"))) throw new Error("the first paint is not on screen and on top");
    swatchPrices("#s-paint"); }, "#s-paint");
  await go("s-paint:stickers", async () => {
    const car = td.painter.car, keep = { stickers: [...td.S.stickers], paints: [...td.S.paints], look: JSON.stringify(td.S.look), coins: td.S.coins };
    window.__paintKeep = keep;
    td.S.stickers = ["none", "flames", "stars", "bolt", "checker", "one"]; td.S.paints = [...new Set([...td.S.paints, "gold", "blue"])]; td.painter.renderSide();
    press(document.querySelector('[data-part="roof"]'), "Roof"); const gold = document.querySelector('#pt-paints [data-paint="gold"]'); scrollTo(gold); await wait(80); press(gold, "the gold paint");
    press(document.querySelector('[data-part="wheels"]'), "Wheels"); const blue = document.querySelector('#pt-paints [data-paint="blue"]'); scrollTo(blue); await wait(80); press(blue, "the blue paint");
    if (!document.querySelector('#pt-paints [data-paint="blue"]').classList.contains("on")) throw new Error("the wheels' paint is not marked on its swatch");
    for (const k of ["flames", "stars", "bolt", "checker", "one", "stars"]) press(document.querySelector(`#pt-stickers [data-sticker="${k}"]`), "the " + k + " sticker");
    const l = td.S.look[car.id];
    if (l.roof !== "gold" || l.wheels !== "blue" || l.stamps.length !== 6) throw new Error(`the look after the taps is ${JSON.stringify(l)}`);
    await wait(200);
    const cv = document.getElementById("pt-canvas"), r = cv.getBoundingClientRect(), k = r.width / cv.width, w = Math.min(cv.width * 0.8, cv.height * 1.08), yb = cv.height * 0.95;
    const mon = car.type === "monster" || car.type === "rover", wh = mon ? w * 0.42 : w * 0.21, ptop = yb + (mon ? -wh * 0.72 : -wh * 0.42) - w * 0.3;
    l.stamps.forEach((s, i) => { const x = r.left + (cv.width / 2 + s.x * w) * k, y = r.top + (ptop + s.y * w * 0.3) * k;
      if (document.elementFromPoint(x, y) !== cv) throw new Error(`sticker ${i + 1} (${s.k}) is under ${document.elementFromPoint(x, y)?.id || "something"}, not on the car`); });
  }, "#s-paint");
  await go("s-garage:painted", async () => { const car = td.painter.car; press(document.querySelector("#s-paint [data-back]"), "◀"); await wait(300);
    if (document.getElementById("s-garage").hidden || td.garage.carId() !== car.id) throw new Error("◀ did not go back to the Garage on the painted car");
    const k = window.__paintKeep; Object.assign(td.S, { stickers: k.stickers, paints: k.paints, look: JSON.parse(k.look), coins: k.coins, owned: window.__paintOwned }); }, "#s-garage");
  await go("s-garage:paint", async () => { let n = 0; td.garage.open(td.garage.carId()); while (td.S.owned.includes(td.garage.carId()) && n++ < 60) document.getElementById("g-next").click();
    await wait(100); if (!document.querySelector("#s-garage .g-tabs").hidden || !document.querySelector("#g-ups .g-way")) throw new Error("a car not owned has tabs, or no way card"); }, "#s-garage");
  // 🐾 v1.40 the pets: the Pets tab opens its first card once, each pet has its price (gold when the coins cover it), a
  // bought pet rides at once, a tap on Ride! swaps it, a tap on Riding leaves the car alone, and the car on the stage
  // is drawn with it and stays inside its picture, also the tallest one with the pet cheering
  const petKeep = { pets: [...td.S.pets], pet: td.S.pet, coins: td.S.coins, owned: [...td.S.owned], rank: td.S.rank };
  const petBtn = id => document.querySelector(`#g-pets [data-pet="${id}"]`), petTab = () => document.querySelector('[data-gtab="pets"]');
  const pressPet = async (id, what) => { scrollTo(petBtn(id)); await wait(60); press(petBtn(id), what); await wait(120); };
  await go("s-pettip", async () => { forgetTip("pets"); Object.assign(td.S, { rank: 1, pets: [], pet: "", coins: 26000 }); localStorage.setItem("turbodash.tips", JSON.stringify({ ...JSON.parse(localStorage.getItem("turbodash.tips") || "{}"), traits: 1, kinds: 1 })); await hub("garage")(); await wait(400);
    if (!petTab().hidden) throw new Error("the Pets tab shows at Rank 1");
    td.S.rank = Math.max(2, petKeep.rank); td.garage.open(); await wait(60); scrollTo(petTab()); if (!petTab().classList.contains("fresh")) throw new Error("the new Pets tab does not glow");
    press(petTab(), "Pets"); await wait(300);
    if (document.getElementById("s-pettip").hidden || (await wait(300), !top(document.getElementById("pett-ok")))) throw new Error("the Pets tab did not open its first card with OK on top"); }, "#s-pettip");
  await go("s-garage:pets", async () => { press(document.getElementById("pett-ok"), "OK"); await wait(200);
    if (document.getElementById("g-pets").hidden || petTab().classList.contains("fresh")) throw new Error("OK did not go back to the pets, or the tab still glows");
    for (const b of document.querySelectorAll("#g-pets .up-buy")) { const r = b.getBoundingClientRect(); if (!top(b) || r.bottom > innerHeight - 2) throw new Error("the pets' prices are under the screen's edge when the tab opens"); }
    if (!petBtn("puppy") || !petBtn("kitten") || !petBtn("bunny") || document.querySelector("#g-pets [data-pet].poor")) throw new Error("a pet the coins cover is not in the price's gold");
    await pressPet("kitten", "the kitten's price");
    if (!td.S.book.got.includes("p:kitten") || !td.S.book.fresh.includes("p:kitten")) throw new Error("the kitten bought did not put its sticker in the book");
    if (td.S.pet !== "kitten" || td.S.coins !== 25000 || petBtn("kitten").textContent !== "✔ Riding" && !petBtn("kitten").classList.contains("max")) throw new Error(`after buying the kitten ${td.S.pet || "nothing"} rides and ${td.S.coins} coins are left`); }, "#s-garage");
  await go("s-garage:petride", async () => { await pressPet("puppy", "the puppy's price"); await pressPet("kitten", "Ride!");
    if (td.S.pet !== "kitten" || td.S.pets.length !== 2 || td.S.coins !== 0) throw new Error("Ride! did not swap the pets"); if (!petBtn("bunny").classList.contains("poor")) throw new Error("a pet the coins do not cover is not marked");
    await pressPet("kitten", "Riding"); if (td.S.pet !== "") throw new Error("a tap on Riding did not leave the pet at home"); await pressPet("kitten", "Ride!");
    if (!td.S.owned.includes("monster")) { td.S.owned.push("monster"); td.S.ups.monster ||= { engine: 0, turbo: 0, tires: 0, magnet: 0 }; }
    td.garage.open("monster"); await pressPet("puppy", "Ride!"); const cv = document.getElementById("g-car");
    for (let k = 0; k < 24; k++) { await wait(50); const row = cv.getContext("2d").getImageData(0, 0, cv.width, 1).data; if (row.some((v, i) => i % 4 === 3 && v > 40)) throw new Error("the cheering pet is cut off at the top of the Garage's picture"); } }, "#s-garage");
  // 🐼 v1.52 the pets that come with a rank: from Rank 12 the panda waits with its rank, at 17 the tab glows once and it can be bought, and all
  // five cards with the longest price stand on the screen when the tab opens
  await go("s-garage:petrank", async () => { forgetTip("pet-panda"); forgetTip("pet-chick"); Object.assign(td.S, { rank: 12, pets: ["puppy"], pet: "puppy", coins: 60000 }); td.garage.open();
    const ids = () => [...document.querySelectorAll("#g-pets [data-petcard]")].map(c => c.dataset.petcard).join();
    if (ids() !== "puppy,kitten,bunny,panda") throw new Error("at Rank 12 the pets are " + ids());
    const lock = document.querySelector('[data-petwait="panda"]'); if (!lock?.textContent.includes("17")) throw new Error("the panda does not say its rank"); lock.click(); if (td.S.pets.length !== 1) throw new Error("a pet still to come was bought");
    if (petTab().classList.contains("fresh")) throw new Error("the Pets tab glows for a pet still to come");
    Object.assign(td.S, { rank: 17, pets: ["puppy", "kitten", "bunny"] }); document.querySelector('[data-gtab="up"]').click(); td.garage.open(); await wait(60); if (!petTab().classList.contains("fresh")) throw new Error("the Pets tab does not glow for the panda");
    scrollTo(petTab()); press(petTab(), "Pets"); await wait(120); document.querySelector('[data-gtab="up"]').click(); if (petTab().classList.contains("fresh")) throw new Error("the Pets tab still glows after a look"); press(petTab(), "Pets"); await wait(100);
    const cut = () => { for (const b of document.querySelectorAll("#g-pets .up-buy")) { const r = b.getBoundingClientRect(); if ((b.dataset.pet && !top(b)) || r.bottom > innerHeight - 2) throw new Error("a pet's button is under the screen's edge when the tab opens at Rank " + td.S.rank); if (b.scrollWidth > b.clientWidth + 1) throw new Error(b.textContent + " does not fit its button"); } };
    cut(); await pressPet("panda", "the panda's price"); if (td.S.pet !== "panda" || td.S.coins !== 0) throw new Error("the panda does not ride once bought");
    Object.assign(td.S, { rank: 19 }); td.garage.open(); if (ids() !== "puppy,kitten,bunny,panda,chick") throw new Error("at Rank 19 the pets are " + ids()); scrollTo(petTab()); press(petTab(), "Pets"); await wait(100); cut(); }, "#s-garage");
  { const { pets, pet, coins, owned, rank } = petKeep; Object.assign(td.S, { pets, pet, coins, owned, rank }); }
  document.querySelector('[data-gtab="up"]').click(); td.garage.open();
  for (let k = 0; k < 40 && want !== 2; k++) {   // step through every car (stops when it's back at the first one)
    const before = document.getElementById("g-name").textContent;
    await go("s-garage:" + before, async () => {}, "#s-garage");
    document.getElementById("g-next").click(); await wait(30);
    if (k > 0 && document.getElementById("g-name").textContent === window.__firstCar) break;
    if (k === 0) window.__firstCar = before;
  }
  // 🪙 v1.28.2 have / need: every car price on the grid is gold when the coins cover it and red when they do not, read
  // from the drawn color and the player's coins, with the coins set to 0 once so a red price is really drawn
  const gridPrices = () => {
    const coins = td.S.coins;
    const cards = [...document.querySelectorAll("#g-grid .gc:not(.way)")].map(b => [b.querySelector("small"), /^(?:🪙)?\s*(\d+)$/.exec(b.querySelector("small").textContent.trim())]).filter(([, m]) => m);
    let red = 0;
    for (const [s, m] of cards) {
      const c = getComputedStyle(s).color, want = +m[1] <= coins ? "rgb(255, 212, 0)" : "rgb(255, 92, 92)";
      if (c !== want) throw new Error(`price ${m[1]} with ${coins} coins is ${c}, not ${want}`);
      if (+m[1] > coins) red++;
    }
    return { n: cards.length, red };
  };
  await go("s-garage:grid", () => { document.getElementById("g-gridbtn").click(); gridPrices(); }, "#s-garage");
  await go("s-garage:grid-short", async () => {
    const was = td.S.coins; td.S.coins = 0; document.getElementById("g-gridbtn").click(); document.getElementById("g-gridbtn").click(); await wait(60);
    const r = gridPrices(); td.S.coins = was; document.getElementById("g-gridbtn").click(); document.getElementById("g-gridbtn").click(); await wait(60);
    if (r.red !== r.n) throw new Error(`with 0 coins only ${r.red} of ${r.n} car prices are red`);   // a save with every buyable car owned has none (the middle save)
  }, "#s-garage");
  // ▦ v1.76 the way on each tile is the way on that car's own card, a shut world says its lock once, and each picture stands beside its dark shape on the tile
  await go("s-garage:grid-ways", async () => { const S = td.S, keep = JSON.stringify(S), said = new Set(), g = document.getElementById("g-grid"); let far = 0;
    try { Object.assign(S, { rank: 21, world: "earth", car: "zippy", owned: ["zippy"], coins: 900, research: { ...S.research, moonTires: 1, snorkel: 0 }, opened: Object.fromEntries(td.TRACKS.map(t => [t.id, 1])), stats: { ...S.stats, rings: 137 }, chase: { lvl: 20, best: 20, wins: 16, races: 40 } });
      td.garage.open("zippy"); td.show("s-garage"); document.getElementById("g-gridbtn").click(); await wait(60); const n = g.querySelectorAll(".gc.way").length, text = e => e.textContent.trim();
      if (g.querySelectorAll(".gg-head em").length !== [...g.querySelectorAll(".gg-head")].length - 2) throw new Error("the shut worlds do not each say their lock once");
      for (let i = 0; i < n; i++) { const t = g.querySelectorAll(".gc.way")[i], say = text(t.querySelector("b")), count = t.querySelector("small") ? text(t.querySelector("small")) : "", badge = t.querySelector(".gc-pic i").getBoundingClientRect(), box = t.getBoundingClientRect();
        if (badge.width < 40 || badge.right > box.right || badge.top < box.top || badge.bottom > t.querySelector("b").getBoundingClientRect().top + 6) throw new Error(say + ": its picture is off its tile, or over its words");
        t.click(); await wait(20); const act = text(document.getElementById("g-action")), card = document.querySelector("#g-ups .g-way b"); if (/^Try /.test(act)) far++; else if (!act.includes(say) || count !== (card ? text(card) : "")) throw new Error(`the tile says ${say} ${count}, its car says ${act} ${card ? text(card) : ""}`);
        said.add(say); document.getElementById("g-gridbtn").click(); await wait(20); }
      if (far < 12 || n - far < 8 || said.size < 12) throw new Error(`${n} tiles read, ${far} of them in shut worlds, with ${said.size} ways`);
    } finally { Object.assign(S, JSON.parse(keep)); td.garage.open(); document.getElementById("g-gridbtn").click(); } }, "#s-garage");
  await go("s-garage:grid-end", async () => { const g = document.getElementById("g-grid"); g.scrollTop = g.scrollHeight; await wait(100); }, "#s-garage");
  document.getElementById("g-gridbtn").click();
  // 🎯 v1.13: from Rank 3 the first visit of the week to the track list shows the rival of the week's card
  await go("s-rival", async () => { if (td.S.rivalWeek) td.S.rivalWeek.seen = -1; await hub("race")(); }, "#s-rival");
  await go("s-rival:max", async () => { if (td.S.rivalWeek) Object.assign(td.S.rivalWeek, { seen: -1, lvl: 5 }); await hub("race")(); }, "#s-rival");
  await go("s-tracks", hub("race"));
  // ⚡🛞💪 v1.21: with more than one car, the first track list opens the car kinds card once, and OK goes back to the
  // track list with the kind badge in view
  if (td.S.owned.length > 1) {
    await go("s-traits:kinds", async () => { forgetTip("kinds"); await hub("race")(); await wait(60); if (!document.getElementById("s-rival").hidden) document.getElementById("rw-ok").click(); if (document.getElementById("s-traits").hidden) throw new Error("the car kinds card did not open from the track list"); }, "#s-traits");
    await go("s-tracks:kinds", async () => { document.getElementById("tr-ok").click(); if (document.getElementById("s-tracks").hidden) throw new Error("OK did not go back to the track list"); }, "#s-tracks");
  }
  // 🏆 v1.17: a save with more than one car, driving Zippy, shows Best chips; the first one opens the picture card once
  if (td.S.owned.length > 1) {
    const was = td.S.car; td.S.car = "zippy";
    await go("s-bestcar", async () => { forgetTip("best"); await hub("race")(); }, "#s-bestcar");
    await go("s-tracks:best", () => document.getElementById("bc-ok").click(), "#s-tracks");
    await go("s-garage:best", async () => { td.S.car = was; await hub("garage")(); }, "#s-garage");
    td.S.car = was;
  }
  // 🌟 v1.19: the "New car!" card of every special car, filled in, and the Garage on one (its power line). v1.30:
  // every car with `earn`, read from the list, so a new world's special car is never left out
  {
    const was = { car: td.S.car, owned: [...td.S.owned] };
    for (const id of CARS.filter(c => c.earn).map(c => c.id)) await go("s-newcar:" + id, async () => { td.newCar(id); }, "#s-newcar");
    await go("s-garage:perk", async () => { td.S.car = "snowcat"; await hub("garage")(); }, "#s-garage");
    td.S.car = was.car; td.S.owned = was.owned;
  }
  // 🌟 v1.20: the Moon's track list with the Moon Hopper's counter chip, filled in, and its tap into the Garage
  {
    const keep = JSON.stringify({ rank: td.S.rank, world: td.S.world, research: td.S.research, stats: td.S.stats });
    await go("s-tracks:earn", async () => {
      Object.assign(td.S, { rank: Math.max(td.S.rank, 21), world: "moon" }); td.S.research = { ...td.S.research, moonTires: 1 }; td.S.stats = { ...td.S.stats, rings: 137 };
      td.openTracks(); await wait(60); if (!document.getElementById("s-rival").hidden) { document.getElementById("rw-ok").click(); await wait(100); }   // v1.76 on a new save the week's rival stood over the list, and this step read nothing
      if (document.getElementById("ec-chip").hidden) throw new Error("no car chip on the Moon's list");
    }, "#s-tracks");
    await go("s-garage:earn", async () => { const S = td.S, had = { hats: S.hats, hat: S.hat }, cv = document.getElementById("g-hat").firstElementChild, cx = cv.getContext("2d"); localStorage.setItem("turbodash.tips", JSON.stringify({ ...JSON.parse(localStorage.getItem("turbodash.tips") || "{}"), traits: 1 }));
      Object.assign(S, { hats: ["cowboy"], hat: "cowboy" }); cx.clearRect(0, 0, cv.width, cv.height); document.getElementById("ec-chip").click(); Object.assign(S, had); if (!cx.getImageData(0, 0, cv.width, cv.height).data.some(v => v)) throw new Error("the hat button is blank from the car chip"); }, "#s-garage");   // v1.76
    // v1.76 a car won in a race's result leaves the world alone (Next after the Coin Truck, won on the Moon, raced on Earth)
    await go("s-newcar:world", async () => { const S = td.S, had = JSON.stringify([S.owned, S.car, S.world, S.ups]); try { for (const [back, want] of [["s-result", "moon"], ["s-hub", "earth"]]) { S.world = "moon"; td.newCar("coinTruck", back); await wait(60); document.getElementById("nc-drive").click(); await wait(60); if (S.world !== want) throw new Error("Drive it! back to " + back + " goes to " + S.world); } } finally { td.newCar("hopper"); [S.owned, S.car, S.world, S.ups] = JSON.parse(had); } }, "#s-newcar");
    // 🗺️ v1.68 a car to win: its card stands in place of the upgrade cards, and its button and its card lead to where it is won
    {
      const all = JSON.stringify(td.S), up = () => [...document.querySelectorAll("section.screen")].find(e => !e.hidden)?.id, listed = id => !document.getElementById(id).hidden;
      const WAYS = [["greenMachine", "s-tracks", () => listed("cup-list")], ["thunder", "s-tracks", () => listed("boss-list")], ["hopper", "s-tracks", () => listed("track-list") && td.S.world === "moon"], ["patrol", "s-school"], ["manta", "s-preview"], ["firetruck", "s-rank"], ["bolt", "s-tracks", () => listed("track-list")], ["bolt-rich", ""]];
      for (let [id, to, ok] of WAYS) await go("s-garage:way-" + id, async () => {
        Object.assign(td.S, { rank: id === "firetruck" ? 10 : 21, world: "earth", car: "zippy", owned: ["zippy"], coins: id === "bolt-rich" ? 1500 : 900, research: { ...td.S.research, moonTires: 1 }, opened: Object.fromEntries(td.TRACKS.map(t => [t.id, 1])), stats: { ...td.S.stats, rings: 137 } }); if (td.S.rivalWeek) td.S.rivalWeek.seen = 1e9;
        localStorage.setItem("turbodash.tips", JSON.stringify({ ...JSON.parse(localStorage.getItem("turbodash.tips") || "{}"), traits: 1 })); td.goHub(); await hub("garage")(); id = id.split("-")[0]; td.garage.open(id); await wait(100);
        const card = document.querySelector("#g-ups .g-way"), act = document.getElementById("g-action"); if (!card || document.querySelector("#g-ups .up-card")) throw new Error("no way card, or upgrade cards nobody can buy");
        const iss = window.__audit("#s-garage"); if (iss.length) throw new Error("the Garage: " + iss.join(", "));
        const r = card.getBoundingClientRect(); if (r.right > innerWidth || r.left < 0 || innerWidth > innerHeight && r.bottom > innerHeight + 1) throw new Error(`the way card ends at ${Math.round(r.right)}, ${Math.round(r.bottom)}`);
        if (!to) { if (card.matches("button") || act.classList.contains("go")) throw new Error("a car to buy leads away"); return; }
        if (!top(act)) throw new Error("its button is not on screen and on top");
        for (const el of [act, card]) { td.garage.open(id); td.show("s-garage"); await wait(60); (el === act ? act : document.querySelector("#g-ups .g-way")).click(); await wait(200); if (up() === "s-rival") { document.getElementById("rw-ok").click(); await wait(100); } if (up() !== to || ok && !ok()) throw new Error(`leads to ${up()}, not ${to}, or to another tab`); }
      });
      Object.assign(td.S, JSON.parse(all)); td.goHub();
    }
    Object.assign(td.S, JSON.parse(keep)); td.openTracks(); await wait(60);
  }
  await go("s-tracks:bonus", async () => { const l = document.getElementById("track-list"); l.scrollLeft = l.scrollWidth; l.scrollTop = l.scrollHeight; await wait(150); }, "#s-tracks");
  document.getElementById("track-list").scrollLeft = document.getElementById("track-list").scrollTop = 0;
  for (const t of ["cups", "boss", "trial"]) await go("s-tracks:" + t, () => { const b = document.querySelector(`[data-rtab="${t}"]`); if (!b.hidden) b.click(); }, "#s-tracks");
  // 💥 v1.48 Last Car Out: its card on the Boss tab (locked, new, and at its longest), its first card, its result cards, and
  // the race bar with its lines and the last car's place in red
  {
    const keep = JSON.stringify({ rank: td.S.rank, world: td.S.world, knock: td.S.knock, paints: td.S.paints, coins: td.S.coins, stats: td.S.stats, races: td.S.races, wins: td.S.wins, opened: td.S.opened, history: td.S.history, museum: td.S.museum, days: td.S.days, dirt: td.S.dirt, owned: td.S.owned, ups: td.S.ups });
    // no counts from a late save on a new one: a result would earn every special car, and their cards lay over each screen after it
    td.S.stats = Object.fromEntries(Object.keys(td.S.stats).map(k => [k, 0]));
    td.newCar("rover"); document.getElementById("nc-ok").click();   // and none waiting from an audit step before this one
    const $ = id => document.getElementById(id), seen = el => { const r = el.getBoundingClientRect(), q = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!q && (el === q || el.contains(q)); };
    const tab = async (rank, knock, paints) => { localStorage.setItem("turbodash.tips", JSON.stringify({ ...JSON.parse(localStorage.getItem("turbodash.tips") || "{}"), best: 1, kinds: 1 })); Object.assign(td.S, { rank, world: "earth", knock, paints }); td.openTracks(); if (!$("s-rival").hidden) $("rw-ok").click(); await wait(60); document.querySelector('[data-rtab="boss"]').click(); await wait(120); };
    await go("s-tracks:knock-locked", async () => { await tab(10, { lvl: 0, best: 0, wins: 0, races: 0 }, ["stock"]); if (!document.querySelector(".cup-card.knock.locked")) throw new Error("no locked Last Car Out card at Rank 10"); }, "#s-tracks");
    await go("s-tracks:knock", async () => { await tab(11, { lvl: 99, best: 99, wins: 4, races: 1 }, ["stock"]); const c = document.querySelector("[data-knock]"); c.scrollIntoView({ inline: "center", block: "nearest" }); await wait(200);
      if (c.classList.contains("locked") || !seen(c)) throw new Error("the Last Car Out card is not open and on top"); }, "#s-tracks");
    await go("s-knocktip", async () => { forgetTip("knock"); document.querySelector("[data-knock]").click(); await wait(300); if ($("s-knocktip").hidden || !seen($("kt-ok"))) throw new Error("the first tap did not open the first card with Race! on top"); }, "#s-knocktip");
    for (const [k, place, knock, paints] of [["win", 1, { lvl: 88, best: 88, wins: 2, races: 9 }, ["stock"]], ["paint", 1, { lvl: 12, best: 12, wins: 4, races: 9 }, ["stock"]], ["out", 5, { lvl: 88, best: 88, wins: 2, races: 9 }, ["stock"]], ["second", 2, { lvl: 12, best: 12, wins: 9, races: 9 }, ["stock", "blaze"]]])
      await go("s-result:knock-" + k, async () => { Object.assign(td.S, { rank: 11, world: "earth", knock: { ...knock }, paints: [...paints] }); td.knockResult(place, 140); await wait(900);
        const lv = $("r-cup").querySelector(".kn-lvl .me").textContent; if (lv.replace(" is easier", "") !== "Level " + td.S.knock.lvl || !!$("r-cup").querySelector(".kn-lvl .me.down") !== / is easier$/.test(lv)) throw new Error("the card says " + lv + " and the save level " + td.S.knock.lvl);
        if ((k === "paint") !== !$("r-unlock").hidden) throw new Error("the paint line is wrong"); if ($("r-faces").hidden) throw new Error("no row of faces"); if (!seen($("btn-next"))) throw new Error("Next is under " + (document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest(".screen")?.id || "something")); }, "#s-result");
    await go("hud:knock", async () => { td.S.knock = { lvl: 12, best: 12, wins: 2, races: 9, crazy: {} }; td.startKnock(td.TRACKS.find(t => t.id === "sunny")); await wait(200); const r = td.race; r.state = "race"; r.player.dist = 9000; r.rivals.forEach((c, i) => { c.dist = i ? 9000 + i * 900 : -5e7; }); await wait(300);
      for (let k = 0; k < 27 && !document.querySelector(".hud-pos").classList.contains("last"); k++) await wait(100);   // v1.73 beside eleven other browsers the next frame came later than 0.3 s
      if (document.querySelectorAll("#h-track u").length !== 4) throw new Error("the race bar has no four lines"); if (!document.querySelector(".hud-pos").classList.contains("last") || $("h-pos").textContent !== "5") throw new Error("the last of five is not red");
      if ([...document.querySelectorAll("#h-track i.out")].length !== 1) throw new Error("the car that is out still shows on the race bar"); }, ".hud-mid");
    // left the way a child leaves: the race's own tips stay over every later screen after a goHub from a script
    if (!$("hud").hidden) { $("btn-pause").click(); await wait(250); $("btn-quit").click(); await wait(300); }
    Object.assign(td.S, JSON.parse(keep)); td.goHub(); td.openTracks(); await wait(60);
  }
  // 🌙 v1.51 a Moon track that waits for a rank says so on its lock, in the race list and the trials, and the win lock still comes first
  {
    const keep = JSON.stringify({ rank: td.S.rank, world: td.S.world, research: td.S.research, best: td.S.best, bestD: td.S.bestD, opened: td.S.opened });
    const locks = async (tab, won) => { const all = JSON.parse(keep), moon = td.TRACKS.filter(t => t.world === "moon").map(t => t.id), rid = o => Object.fromEntries(Object.entries(o || {}).filter(([k]) => !moon.includes(k.split(":")[0])));
      Object.assign(td.S, { rank: 21, world: "moon", research: { ...all.research, moonTires: 1 }, best: rid(all.best), opened: rid(all.opened), bestD: { ...rid(all.bestD), ...Object.fromEntries(won.map(id => [id + ":normal", 1])) } });
      td.openTracks(); if (!document.getElementById("s-rival").hidden) document.getElementById("rw-ok").click(); await wait(60); document.querySelector('[data-rtab="' + tab + '"]').click(); await wait(120);
      return [...document.querySelectorAll(tab === "races" ? "#track-list .tc-lock" : "#trial-list .tc-lock")].map(e => e.textContent.replace(/[^\w ]/g, "").trim()); };
    await go("s-tracks:rank-lock", async () => { const L = await locks("races", ["crater", "moonbase", "asteroid", "earthrise"]); if (L.join() !== "Rank 22") throw new Error("the locked Moon card says " + L.join()); document.querySelector("#track-list .locked").scrollIntoView({ inline: "center", block: "nearest" }); await wait(100); }, "#s-tracks");
    await go("s-tracks:rank-lock-win", async () => { const L = await locks("races", ["crater"]); if (L.length !== 1 || !/^Win/.test(L[0])) throw new Error("a rank lock hides the track a win opens (" + L.join() + ")"); }, "#s-tracks");
    await go("s-tracks:rank-lock-trials", async () => { const L = await locks("trial", ["crater", "moonbase", "asteroid", "earthrise"]); if (L.join() !== "Rank 22,Rank 23,Rank 24,Rank 25") throw new Error("the locked trials say " + L.join()); }, "#s-tracks");
    Object.assign(td.S, JSON.parse(keep)); document.querySelector('[data-rtab="races"]').click(); td.goHub(); td.openTracks(); await wait(60);
  }
  // 🚚 v1.49 the Coin Truck: the same steps (locked, at its longest, the first card, the result cards, the race bar)
  {
    const keep = JSON.stringify({ rank: td.S.rank, world: td.S.world, knock: td.S.knock, chase: td.S.chase, paints: td.S.paints, coins: td.S.coins, stats: td.S.stats, races: td.S.races, wins: td.S.wins, opened: td.S.opened, history: td.S.history, museum: td.S.museum, days: td.S.days, dirt: td.S.dirt, owned: td.S.owned, ups: td.S.ups });
    td.S.stats = Object.fromEntries(Object.keys(td.S.stats).map(k => [k, 0]));
    td.newCar("rover"); document.getElementById("nc-ok").click();
    const $ = id => document.getElementById(id), seen = el => { const r = el.getBoundingClientRect(), q = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!q && (el === q || el.contains(q)); };
    const tab = async (rank, chase, paints) => { localStorage.setItem("turbodash.tips", JSON.stringify({ ...JSON.parse(localStorage.getItem("turbodash.tips") || "{}"), best: 1, kinds: 1, knock: 1 })); Object.assign(td.S, { rank, world: "earth", chase, paints }); td.openTracks(); if (!$("s-rival").hidden) $("rw-ok").click(); await wait(60); document.querySelector('[data-rtab="races"]').click(); };
    const boss = async () => { document.querySelector('[data-rtab="boss"]').click(); await wait(120); };
    await go("s-tracks:chase-locked", async () => { await tab(10, { lvl: 0, best: 0, wins: 0, races: 0 }, ["stock"]); await boss(); if (document.querySelector("[data-chase]")) throw new Error("two locked cards at Rank 10"); await tab(13, { lvl: 0, best: 0, wins: 0, races: 0 }, ["stock"]); await boss(); if (!document.querySelector(".cup-card.chase.locked")) throw new Error("no locked Coin Truck card at Rank 13"); }, "#s-tracks");
    await go("s-tracks:chase", async () => { forgetTip("chase"); await tab(14, { lvl: 99, best: 99, wins: 4, races: 1 }, ["stock"]); if (!document.querySelector('[data-rtab="boss"]').classList.contains("fresh")) throw new Error("the Boss tab does not glow before the first chase"); await boss(); const c = document.querySelector("[data-chase]"); c.scrollIntoView({ inline: "center", block: "nearest" }); await wait(200);
      if (c.classList.contains("locked") || !seen(c)) throw new Error("the Coin Truck card is not open and on top"); }, "#s-tracks");
    await go("s-chasetip", async () => { document.querySelector("[data-chase]").click(); await wait(300); if ($("s-chasetip").hidden || !seen($("ct-ok"))) throw new Error("the first tap did not open the first card with Race! on top"); }, "#s-chasetip");
    for (const [k, bumps, chase, paints] of [["win", 5, { lvl: 88, best: 88, wins: 2, races: 9 }, ["stock"]], ["paint", 5, { lvl: 12, best: 12, wins: 14, races: 19 }, ["stock"]], ["lost", 3, { lvl: 88, best: 88, wins: 2, races: 9 }, ["stock"]], ["close", 4, { lvl: 12, best: 12, wins: 9, races: 9 }, ["stock", "chocolate"]]])
      await go("s-result:chase-" + k, async () => { Object.assign(td.S, { rank: 14, world: "earth", chase: { ...chase }, paints: [...paints] }); td.chaseResult(bumps, 140); await wait(900);
        const lv = $("r-cup").querySelector(".kn-lvl .me").textContent; if (lv.replace(" is easier", "") !== "Level " + td.S.chase.lvl || !!$("r-cup").querySelector(".kn-lvl .me.down") !== / is easier$/.test(lv)) throw new Error("the card says " + lv + " and the save level " + td.S.chase.lvl);
        if ((k === "paint") !== !$("r-unlock").hidden) throw new Error("the paint line is wrong"); if (!$("r-faces").hidden) throw new Error("a row of faces with no rivals"); if (!seen($("btn-next"))) throw new Error("Next is under " + (document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest(".screen")?.id || "something")); }, "#s-result");
    // 🚚 v1.50 the count toward the truck itself, once the paint is won, then the win that gives it and its card
    await go("s-tracks:chase-car", async () => { td.S.owned = td.S.owned.filter(id => id !== "coinTruck"); await tab(14, { lvl: 88, best: 88, wins: 23, races: 60 }, ["stock", "chocolate"]); await boss(); const c = document.querySelector("[data-chase]"); c.scrollIntoView({ inline: "center", block: "nearest" }); await wait(200);
      const q = c.querySelector(".cc-prize"); if (!q.textContent.includes("23 / 24") || !q.querySelector(".truck-pic")) throw new Error("the card says " + q.textContent + " and not 23 / 24 with the truck"); }, "#s-tracks");
    await go("s-result:chase-car", async () => { td.chaseResult(5, 140); await wait(600); if (!$("r-cup").textContent.includes("24 / 24") || !td.S.owned.includes("coinTruck")) throw new Error("the 24th win does not say so, or gives no truck"); }, "#s-result");
    await go("s-newcar:chase-car", async () => { for (let i = 0; i < 40 && $("s-newcar").hidden; i++) await wait(100); if ($("s-newcar").hidden || $("nc-name").textContent !== "Coin Truck") throw new Error("no New car card after the 24th win"); }, "#s-newcar");
    $("nc-ok").click(); await wait(100);
    await go("hud:chase", async () => { $("btn-next").click(); await wait(300); if ($("s-boss").hidden || $("bi-name").textContent !== "Coin Truck") throw new Error("Next after the last prize shows no card of the first crazy chase"); $("bi-go").click(); await wait(300); if (!td.race.chase) throw new Error("Next did not start the next chase"); const r = td.race; r.state = "race"; r.chase.bumps = 4; r.player.dist = 9000; r.rivals[0].dist = 12000; await wait(300);
      if ($("h-pos").textContent !== "4" || $("h-suffix").textContent !== "/5") throw new Error("the race bar shows " + $("h-pos").textContent + $("h-suffix").textContent + " and not 4/5"); if (!$("btn-auto").hidden) throw new Error("Auto Steer shows in a chase"); }, ".hud-mid");
    if (!$("hud").hidden) { $("btn-pause").click(); await wait(250); $("btn-quit").click(); await wait(300); }
    Object.assign(td.S, JSON.parse(keep)); td.goHub(); td.openTracks(); await wait(60);
  }
  document.querySelector('[data-rtab="races"]').click();
  // 🎢 v1.28: Toy Track World's Stunts tab (glowing before its first tap, then a list with medals and best points),
  // and the Stunt Show result card, filled in (a first run with a new medal, then a run under the best)
  {
    const keep = JSON.stringify({ rank: td.S.rank, world: td.S.world, research: td.S.research, opened: td.S.opened, best: td.S.best, bestD: td.S.bestD, stunts: td.S.stunts, stuntMedals: td.S.stuntMedals, coins: td.S.coins, stats: td.S.stats, owned: td.S.owned });
    const toy = () => { Object.assign(td.S, { rank: Math.max(td.S.rank, 37), world: "toy" }); td.S.research = { ...td.S.research, shrinkRay: 1 }; td.S.stats = { ...td.S.stats, loops: 79 }; td.S.owned = td.S.owned.filter(id => id !== "buggy"); td.S.opened = { ...td.S.opened, bedroom: 1, double: 1, blocks: 1 }; };   // v1.46: 79 of 80 loops, the longest the counter chip gets
    await go("s-tracks:stunt-tab", async () => { forgetTip("stunts"); toy(); td.openTracks(); if (!document.getElementById("s-rival").hidden) document.getElementById("rw-ok").click(); await wait(60); if (document.querySelector('[data-rtab="stunt"]').hidden) throw new Error("no Stunts tab in Toy Track World"); }, "#s-tracks");
    await go("s-tracks:stunt", async () => { td.S.stunts = { bedroom: 1240, double: 860 }; td.S.stuntMedals = { bedroom: 3, double: 2 }; document.querySelector('[data-rtab="stunt"]').click(); await wait(60); }, "#s-tracks");
    await go("s-result:stunt", async () => { td.S.stunts = {}; td.S.stuntMedals = {}; td.stuntResult("bedroom", 870); await wait(900); }, "#s-result");
    await go("s-result:stunt-again", async () => { td.stuntResult("bedroom", 640); await wait(900); }, "#s-result");
    // 🌙 v1.75 the same on the Moon: the tab is new again there, the list shows the Moon's roads only (one still shut), and a run with wobbles says how to keep the flips
    { const back = { world: td.S.world, rank: td.S.rank, research: td.S.research, owned: td.S.owned, stats: td.S.stats, opened: td.S.opened, best: td.S.best, bestD: td.S.bestD }, tab = () => document.querySelector('[data-rtab="stunt"]'), moon = () => { Object.assign(td.S, { rank: Math.max(td.S.rank, 37), world: "moon", stunts: { crater: 4870, moonbase: 2920 }, stuntMedals: { crater: 2, moonbase: 1 } }); td.S.research = { ...td.S.research, moonTires: 1 }; td.S.opened = { crater: 1, meteor: 1, moonbase: 1, launch: 1, asteroid: 1 }; };
      await go("s-tracks:stunt-moon-tab", async () => { forgetTip("stuntsmoon"); localStorage.setItem("turbodash.tips", JSON.stringify({ ...JSON.parse(localStorage.getItem("turbodash.tips") || "{}"), traits: 1, kinds: 1, best: 1 })); td.goHub(); moon(); td.openTracks(); if (!document.getElementById("s-rival").hidden) document.getElementById("rw-ok").click(); await wait(60); document.querySelector('[data-rtab="races"]').click(); await wait(60); const b = tab(), r = b.getBoundingClientRect(); if (b.hidden || !b.classList.contains("fresh")) throw new Error("no new Stunts tab on the Moon"); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!b.contains(at)) throw new Error("the Stunts tab is covered on the Moon by " + (at?.closest(".screen")?.id || at?.id || at?.className)); if (!document.querySelector('[data-rtab="build"]').hidden) throw new Error("the Build tab shows on the Moon"); }, "#s-tracks");
      // the same tab on a road list with a shut road, with Earth and the Moon open and with every world on the bar (a row more, so the shortest cards)
      for (const [k, worlds] of [["", ["moonTires"]], ["-allworlds", ["moonTires", "snorkel", "iceStuds", "shrinkRay", "skyBalloon", "mudTires"]]]) await go("s-tracks:stunt-moon-races" + k, async () => { const was = { research: back.research }; Object.assign(td.S, { rank: k ? 50 : 21, opened: { crater: 1 }, bestD: {}, best: {}, stats: { ...td.S.stats, rings: 499 }, owned: td.S.owned.filter(id => id !== "hopper") });   // 499: the counter chip at its longest makes the row that shortens the cards
        td.S.research = { ...Object.fromEntries(Object.entries(was.research).filter(([id]) => !["moonTires", "snorkel", "iceStuds", "shrinkRay", "skyBalloon", "mudTires"].includes(id))), ...Object.fromEntries(worlds.map(id => [id, 1])) };
        td.openTracks(); if (!document.getElementById("s-rival").hidden) document.getElementById("rw-ok").click(); document.querySelector('[data-rtab="races"]').click(); await wait(300); const shut = document.querySelector("#track-list .track-card.locked .tc-lock"); if (!shut) throw new Error("no shut road on the Moon's list, so its lock was not checked"); }, "#s-tracks");
      moon(); td.openTracks(); if (!document.getElementById("s-rival").hidden) document.getElementById("rw-ok").click(); await wait(60);
      await go("s-tracks:stunt-moon", async () => { tab().click(); await wait(60); const ids = [...document.querySelectorAll("#stunt-list [data-stunt]")].map(c => td.TRACKS[+c.dataset.stunt]); if (ids.length < 5 || ids.some(t => t.world !== "moon")) throw new Error("the Moon's Stunts list shows " + ids.map(t => t.id)); const lock = document.querySelector("#stunt-list .tc-need")?.closest("small").textContent || ""; if (!/^Win .*race!/.test(lock)) throw new Error("the shut road's card says " + lock); if (tab().classList.contains("fresh")) throw new Error("the tab still glows after its first tap"); }, "#s-tracks");
      await go("s-result:stunt-moon", async () => { td.S.stunts = {}; td.S.stuntMedals = {}; td.stuntResult("crater", 4870, 40, 3); await wait(900); if (!/wheels/.test(document.getElementById("r-sub").textContent)) throw new Error("the card after three wobbles does not say how to keep the flips"); if (td.S.stuntMedals.crater !== 2) throw new Error("no silver for 4870 on Crater Hop"); }, "#s-result");
      Object.assign(td.S, back); }   // all of it: left open, Cloud Kingdom put two more pieces on the builder's tray in the steps after
    // 🎩 v1.78 the shop's next hat: its picture and its words are on the screen, clear of the title and of ◀ and the coins
    const hatRow = (el, say) => { const r = el.getBoundingClientRect(), px = el.querySelector("canvas"); if (el.hidden || el.textContent !== say) throw new Error("the hat's row reads " + (el.hidden ? "nothing" : el.textContent) + ", not " + say); if (!px.getContext("2d").getImageData(0, 0, px.width, px.height).data.some(v => v)) throw new Error("the hat's picture is blank");
      for (const q of ["#s-ice h2", "#s-ice .back", "#coinbar", "#r-title", "#r-btns", ".ice-goals", ".race-tabs", "#world-bar", "#ec-chip", "#s-tracks h2", "#fish-list"]) { const o = document.querySelector(q), b = o?.getBoundingClientRect(); if (!b?.width || getComputedStyle(o).visibility === "hidden") continue; const g = document.createRange(); g.selectNodeContents(o); const t = q === "#s-ice h2" ? g.getBoundingClientRect() : b; if (r.left < t.right - 1 && t.left < r.right - 1 && r.top < t.bottom - 1 && t.top < r.bottom - 1) throw new Error("the hat's row lies on " + q); }
      if (r.left < 0 || r.right > innerWidth || r.bottom > innerHeight) throw new Error("the hat's row is off the screen"); };
    // 🐠 v1.79 the baby fish run: Deep Blue's new tab beside the four others (with two worlds and with every world on the bar), its list with a shut road, the first card, a run, its result cards, and Next back to the list
    for (const J of [{ id: "fish", world: "ocean", rank: 26, kits: 2, roads: ["kelp", "sunken", "reef", "whirlpool"], unit: "fish", car: "diver", stat: { pearls: 899 }, hats: ["bowl", "octopus"], hat: "Fish bowl", at: [50, 150], tab: "Fish", lost: /spiky/ },
      // 🐧 v1.82 the same for the baby penguin run on Glacier Rink
      { id: "chick", world: "glacier", rank: 31, kits: 3, roads: ["icecave", "icebridge", "frozenlake", "snowball"], unit: "penguins", car: "snowcat", stat: { drifts: 99 }, hats: ["igloo", "penguin"], hat: "Igloo", at: [40, 110], tab: "Tower", lost: /do not hold/ },
      // 🧸 v1.83 and for the teddy run in Toy Track World, behind a card on the Stunts tab
      { id: "bear", from: "stunt", world: "toy", rank: 37, kits: 4, roads: ["bedroom", "double", "blocks", "toybox"], unit: "teddies", car: "buggy", stat: { loops: 79 }, hats: ["nightcap", "teddy"], hat: "Sleepy hat", at: [45, 130], tab: "Stunts", lost: /wall/ }]) { const S = td.S, back = Object.fromEntries(["world", "rank", "research", "coins", J.id, "opened", "best", "bestD", "stats", "car", "owned", "gifts", "hats", "hat"].map(k => [k, S[k]])), tab = () => document.querySelector(`[data-rtab="${J.from || J.id}"]`), into = () => { tab().click(); if (J.from) document.querySelector("[data-bears]").click(); }, shows = id => { if (document.getElementById(id).hidden) throw new Error(id + " does not show, but " + [...document.querySelectorAll("section.screen")].filter(e => !e.hidden).map(e => e.id)); };
      const KIT = ["moonTires", "snorkel", "iceStuds", "shrinkRay", "skyBalloon", "mudTires"], open = (kits, had = {}) => { localStorage.setItem("turbodash.tips", JSON.stringify({ ...JSON.parse(localStorage.getItem("turbodash.tips") || "{}"), traits: 1, kinds: 1, best: 1 })); Object.assign(S, { world: J.world, rank: kits.length > J.kits ? 50 : J.rank, opened: { [J.roads[0]]: 1, [J.roads[1]]: 1, ...had }, best: {}, bestD: {}, research: { ...Object.fromEntries(Object.entries(back.research).filter(([k]) => !KIT.includes(k))), ...Object.fromEntries(kits.map(k => [k, 1])) } }); td.goHub(); td.openTracks(); if (!document.getElementById("s-rival").hidden) document.getElementById("rw-ok").click(); };
      if (!document.getElementById("s-newcar").hidden) document.getElementById("nc-ok").click(); Object.assign(S, { owned: td.CARS.map(c => c.id).filter(id => id !== J.car), stats: { ...S.stats, ...J.stat }, [J.id]: { best: {}, served: 0, runs: 0 }, hats: ["party"], hat: "" });   // 899 pearls: the counter chip at its longest
      for (const [k, kits] of [["", KIT.slice(0, J.kits)], ["-allworlds", KIT]]) await go(`s-tracks:${J.id}-tab` + k, async () => { forgetTip(J.id + "tab"); open(kits); document.querySelector('[data-rtab="races"]').click(); await wait(300); shows("s-tracks"); const b = tab(), r = b.getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (b.hidden || !b.classList.contains("fresh")) throw new Error("no new " + J.tab + " tab"); if (!b.contains(at)) throw new Error("the " + J.tab + " tab is covered by " + (at?.closest(".screen")?.id || at?.id || at?.className)); if (!document.querySelector("#track-list .track-card.locked .tc-lock")) throw new Error("no shut road on the list, so its lock was not checked"); }, "#s-tracks");
      S.owned = td.CARS.map(c => c.id);
      if (J.from) for (const [k, kits] of [["", KIT.slice(0, J.kits)], ["-allworlds", KIT]]) await go(`s-tracks:${J.id}-card` + k, async () => { open(kits); tab().click(); await wait(200); shows("s-tracks"); const c = document.querySelector("#stunt-list > [data-bears]:first-child"), r = c?.getBoundingClientRect(), l = document.getElementById("stunt-list").getBoundingClientRect(); if (!c) throw new Error("no Teddies card first on the Stunts list"); if (r.left < l.left - 1 || r.top < l.top - 1 || r.right > innerWidth || r.bottom > Math.min(innerHeight, l.bottom) + 1) throw new Error("the Teddies card is not whole on the screen"); const cv = c.querySelector("canvas").getBoundingClientRect(), nm = c.querySelector(".tc-name").getBoundingClientRect(), pr = c.querySelector(".tc-prize").getBoundingClientRect(); if (cv.height < 40) throw new Error(`the teddies are ${Math.round(cv.height)} px high`); const over = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; if (over(cv, nm) || over(cv, pr) || over(nm, pr)) throw new Error("parts of the Teddies card lie on each other"); if (document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("[data-bears]") !== c) throw new Error("the Teddies card is covered"); }, "#s-tracks");
      await go(`s-tracks:${J.id}`, async () => { S[J.id] = { best: { [J.roads[0]]: 10, [J.roads[1]]: 7 }, served: 17, runs: 2 }; open(KIT.slice(0, J.kits)); into(); await wait(200); shows("s-tracks"); const ids = [...document.querySelectorAll("#fish-list [data-fish]")].map(c => td.TRACKS[+c.dataset.fish]); if (ids.map(t => t.id).join() !== J.roads.slice(0, 3).join()) throw new Error("the list shows " + ids.map(t => t.id)); if (!/^Win .*race!/.test(document.querySelector("#fish-list .tc-need")?.closest("small").textContent || "")) throw new Error("the shut road does not say how it opens"); if (tab().classList.contains("fresh")) throw new Error("the tab still glows after its first tap"); hatRow(document.getElementById("fish-hat"), `${J.at[0] - 17} ${J.unit} to a hat!`); { const h = document.querySelector("#s-tracks h2").textContent; if (J.from ? !/Teddy run/.test(h) : h !== "Pick a track") throw new Error("the heading says " + h); } }, "#s-tracks");
      // 🎩 v1.80 the row at its longest, with every world on the bar and the counter chip, and only on this tab
      await go(`s-tracks:${J.id}-hat`, async () => { S.owned = td.CARS.map(c => c.id).filter(id => id !== J.car); S.hats = [J.hats[0]]; S[J.id] = { best: { [J.roads[0]]: 10, [J.roads[1]]: 7 }, served: 50, runs: 6 }; open(KIT); into(); await wait(200); shows("s-tracks"); hatRow(document.getElementById("fish-hat"), `${J.at[1] - 50} ${J.unit} to a hat!`); if (!document.getElementById("diff-bar").hidden) throw new Error("the levels show on the job's tab"); }, "#s-tracks");
      await go(`s-tracks:${J.id}-hat-off`, async () => { document.querySelector('[data-rtab="races"]').click(); await wait(100); if (!document.getElementById("fish-hat").hidden || document.getElementById("diff-bar").hidden) throw new Error("the fish hat shows on the Races list, or the levels do not"); S.owned = td.CARS.map(c => c.id); S.hats = J.hats; open(KIT.slice(0, J.kits)); into(); await wait(100); if (!document.getElementById("fish-hat").hidden) throw new Error("a hat to win with both won"); S.hats = ["party"]; }, "#s-tracks");
      await go(`s-icetip:${J.id}`, async () => { forgetTip(J.id); document.querySelector("#fish-list [data-fish]").click(); await wait(300); shows("s-icetip"); if (!document.getElementById("it-title").textContent.includes(J.unit)) throw new Error("the first card says " + document.getElementById("it-title").textContent); }, "#s-icetip");
      await go(`hud:${J.id}`, async () => { document.getElementById("it-ok").click(); for (let i = 0; i < 300 && !(td.race.ice && !document.getElementById("hud").hidden); i++) await wait(50); if (td.race.ice?.key !== J.id || td.race.track.id !== J.roads[0]) throw new Error("Go! did not start the run"); td.race.ice.served = td.race.ice.scoops = 10; for (let i = 0; i < 40 && !/10\/10/.test(document.querySelector(".hud-pos").textContent.replace(/\s/g, "")); i++) await wait(50); if (!/10\/10/.test(document.querySelector(".hud-pos").textContent.replace(/\s/g, ""))) throw new Error("the count reads " + document.querySelector(".hud-pos").textContent); }, "#hud");
      await go(`s-result:${J.id}`, async () => { S.hats = ["party"]; S[J.id] = { best: {}, served: 0, runs: 0 }; td.iceResult(J.roads[2], 8); await wait(900); shows("s-result"); if (S[J.id].best[J.roads[2]] !== 8 || !document.getElementById("r-title").textContent.includes(J.unit)) throw new Error("the run was not kept, or the card says " + document.getElementById("r-title").textContent); hatRow(document.querySelector("#r-cup .ice-hat"), `${J.at[0] - 8} ${J.unit} to a hat!`); const c = document.querySelector("#s-result .card"); if (c.scrollHeight > c.clientHeight + 1) throw new Error("the card scrolls"); }, "#s-result");
      await go(`s-result:${J.id}-lost`, async () => { td.iceResult(J.roads[2], 6, 3); await wait(900); shows("s-result"); if (!J.lost.test(document.getElementById("r-sub").textContent)) throw new Error("three lost, and the card does not say how to keep them"); }, "#s-result");
      await go(`s-result:${J.id}-all`, async () => { td.iceResult(J.roads[3], 10); await wait(900); shows("s-result"); }, "#s-result");
      await go(`s-surprise:${J.id}-hat`, async () => { S[J.id] = { best: {}, served: 45, runs: 5 }; S.hats = ["party"]; S.hat = ""; td.iceResult(J.roads[2], 8); await wait(300); shows("s-result"); if (!document.getElementById("r-btns").hidden) throw new Error("Next shows before the hat's card"); for (let i = 0; i < 60 && document.getElementById("s-surprise").hidden; i++) await wait(100); shows("s-surprise"); if (S.hats.join() !== "party," + J.hats[0] || document.getElementById("su-name").textContent !== J.hat) throw new Error("the hat's card says " + document.getElementById("su-name").textContent); }, "#s-surprise");
      await go(`s-result:${J.id}-hat`, async () => { document.getElementById("su-wear").click(); await wait(200); shows("s-result"); if (S.hat !== J.hats[0] || document.getElementById("r-btns").hidden) throw new Error("the hat is not on, or there is no way on"); }, "#s-result");
      await go(`s-tracks:${J.id}-next`, async () => { S.opened = Object.fromEntries(J.roads.map(r => [r, 1])); document.getElementById("btn-next").click(); await wait(300); if (!document.getElementById("s-rival").hidden) document.getElementById("rw-ok").click(); shows("s-tracks"); if (document.getElementById("fish-list").hidden) throw new Error("Next does not go back to the list"); if (td.race.ice && td.race.mode !== "demo") throw new Error("the run still drives behind the list"); document.querySelector('[data-rtab="races"]').click(); }, "#s-tracks");
      Object.assign(S, back); td.goHub(); }
    // 🍦 v1.77 the ice cream run: the shop opened from its building (with the day's treat, then without), every road with and without a medal, the first card, a run, and its result cards
    { const S = td.S, back = Object.fromEntries(["world", "rank", "coins", "daily", "ice", "opened", "stats", "car", "owned", "hats", "hat", "gifts"].map(k => [k, S[k]])), tapShop = () => document.querySelector('[data-go="icecream"]').dispatchEvent(new MouseEvent("click", { bubbles: true }));
      const roads = td.TRACKS.filter(t => t.world === "earth"), list = () => [...document.querySelectorAll("#ice-list [data-ice]")].map(c => td.TRACKS[+c.dataset.ice].id), shows = id => { if (document.getElementById(id).hidden) throw new Error(id + " does not show, but " + [...document.querySelectorAll("section.screen")].filter(e => !e.hidden).map(e => e.id)); };
      if (!document.getElementById("s-newcar").hidden) document.getElementById("nc-ok").click();   // a car won in a step before this one
      Object.assign(S, { rank: Math.max(S.rank, 12), world: "earth", owned: td.CARS.map(c => c.id), daily: { ...S.daily, icecream: "" }, ice: { best: {}, served: 0, runs: 0 }, opened: Object.fromEntries(roads.map(t => [t.id, 1])) });
      S.hats = ["party"]; S.hat = "";
      await go("s-ice", async () => { td.goHub(); if (!document.getElementById("s-gift").hidden) td.show("s-hub"); const had = S.coins; tapShop(); await wait(200); shows("s-ice"); if (S.coins <= had) throw new Error("the first tap of the day gave no treat"); if (list().length !== 16) throw new Error("the shop shows " + list().length + " roads of 16"); hatRow(document.getElementById("ice-hat"), "50 friends to a hat!"); }, "#s-ice");
      await go("s-ice:medals", async () => { S.ice = { best: Object.fromEntries(roads.map((t, i) => [t.id, [10, 7, 8, 3, 0][i % 5]])), served: 90, runs: 16 }; document.getElementById("toast").hidden = true; td.goHub(); const had = S.coins; tapShop(); await wait(200); shows("s-ice"); if (S.coins !== had) throw new Error("a second treat on one day"); }, "#s-ice");
      await go("s-icetip", async () => { forgetTip("ice"); document.querySelector("#ice-list [data-ice]").click(); await wait(300); shows("s-icetip"); }, "#s-icetip");
      await go("hud:ice", async () => { document.getElementById("it-ok").click(); for (let i = 0; i < 40 && !(td.race.ice && !document.getElementById("hud").hidden); i++) await wait(50); if (!td.race.ice || td.race.track.id !== "sunny") throw new Error("Go! did not start the run"); { const cd = document.getElementById("countdown"), g = document.createRange(); for (let i = 0; i < 40 && cd.hidden; i++) await wait(50); await wait(600); g.selectNodeContents(cd); const r = g.getBoundingClientRect(); if (!r.height || innerHeight > innerWidth && r.bottom > innerHeight * 0.37) throw new Error("the countdown reaches down to " + Math.round(r.bottom) + " of " + innerHeight + ", over the cars"); } td.race.ice.served = 10; await wait(200); if (!/10\/10/.test(document.querySelector(".hud-pos").textContent.replace(/\s/g, ""))) throw new Error("the count reads " + document.querySelector(".hud-pos").textContent); }, "#hud");
      await go("s-result:ice", async () => { S.ice = { best: {}, served: 0, runs: 0 }; td.iceResult("night", 8); await wait(900); shows("s-result"); if (S.ice.best.night !== 8) throw new Error("the run was not kept"); hatRow(document.querySelector("#r-cup .ice-hat"), "42 friends to a hat!"); if (document.querySelector("#s-result .card").scrollHeight > document.querySelector("#s-result .card").clientHeight + 1) throw new Error("the card scrolls"); }, "#s-result");
      await go("s-result:ice-cones", async () => { td.iceResult("night", 6, 3); await wait(900); shows("s-result"); if (!/cones/.test(document.getElementById("r-sub").textContent)) throw new Error("three scoops lost, and the card does not say how to keep them"); }, "#s-result");
      await go("s-result:ice-all", async () => { td.iceResult("night", 10); await wait(900); shows("s-result"); }, "#s-result");
      // the run that brings the hat: the card has no buttons until the hat's own card came, and Put it on! puts it on. The next hat is 150 friends
      await go("s-surprise:ice-hat", async () => { S.ice = { best: {}, served: 45, runs: 5 }; S.hats = ["party"]; S.hat = ""; td.iceResult("night", 8); await wait(300); shows("s-result"); if (!document.getElementById("r-btns").hidden) throw new Error("Next shows before the hat's card"); for (let i = 0; i < 60 && document.getElementById("s-surprise").hidden; i++) await wait(100); shows("s-surprise"); if (S.hats.join() !== "party,cone" || document.getElementById("su-name").textContent !== "Ice cream cone") throw new Error("the hat's card says " + document.getElementById("su-name").textContent); }, "#s-surprise");
      await go("s-result:ice-hat", async () => { document.getElementById("su-wear").click(); await wait(200); shows("s-result"); if (S.hat !== "cone" || document.getElementById("r-btns").hidden) throw new Error("the hat is not on, or there is no way on"); }, "#s-result");
      await go("s-ice:both", async () => { S.hats = ["cone", "sundae"]; document.getElementById("btn-next").click(); await wait(300); shows("s-ice"); if (!document.getElementById("ice-hat").hidden) throw new Error("a hat to win with both won"); S.hats = ["cone"]; S.ice.served = 53; document.querySelector("#s-ice [data-back]").click(); await wait(100); td.goHub(); tapShop(); await wait(200); shows("s-ice"); hatRow(document.getElementById("ice-hat"), "97 friends to a hat!"); td.iceResult("night", 3); await wait(900); }, "#s-result");
      await go("s-ice:next", async () => { document.getElementById("btn-next").click(); await wait(300); shows("s-ice"); if (td.race.ice && td.race.mode !== "demo") throw new Error("the run still drives behind the shop"); }, "#s-ice");
      document.querySelector("#s-ice [data-back]").click(); Object.assign(S, back); }
    // 🔧 v1.31 the track builder: its tab (glowing before the first visit), its first card, the board empty, half built,
    // closed, and a big track with every piece, and the result card of a race on it. The tab is tapped only once it is
    // on screen and on top where a finger lands; the glowing square must lie on the square the next piece goes on.
    const onTop = el => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return !el.hidden && r.width > 0 && x > 0 && y > 0 && x < innerWidth && y < innerHeight && el.contains(document.elementFromPoint(x, y)); };
    const tapOn = (el, what) => { if (!el || !onTop(el)) throw new Error(`${what} is not on screen and on top`); el.click(); };
    const marker = () => { const m = document.getElementById("bd-next"), e = td.buildEnd; if (!e?.box) { if (!m.hidden) throw new Error("a glowing square with no next square"); return; }
      const cv = document.getElementById("bd-canvas").getBoundingClientRect(), k = cv.width / document.getElementById("bd-canvas").width, r = m.getBoundingClientRect(), b = e.box;
      const want = { left: cv.left + b.x * k, top: cv.top + b.y * k, size: b.q * k };
      if (m.hidden || Math.abs(r.left - want.left) > 2 || Math.abs(r.top - want.top) > 2 || Math.abs(r.width - want.size) > 2) throw new Error(`the glowing square is not on the next square (at ${Math.round(r.left)},${Math.round(r.top)} size ${Math.round(r.width)}, want ${Math.round(want.left)},${Math.round(want.top)} size ${Math.round(want.size)})`); };
    await go("s-tracks:build-tab", async () => { forgetTip("build"); toy(); td.openTracks(); await wait(60); const b = document.querySelector('[data-rtab="build"]'); if (!onTop(b)) throw new Error("the Build tab is not on screen and on top in Toy Track World"); }, "#s-tracks");
    await go("s-buildtip", async () => { document.querySelector('[data-rtab="build"]').click(); await wait(300); }, "#s-buildtip");
    await go("s-build:empty", async () => { const ok = document.getElementById("bt-ok"); if (!onTop(ok)) throw new Error("OK is not on screen"); ok.click(); await wait(300); marker(); }, "#s-build");
    await go("s-build:half", async () => { td.build("SSSLSLS"); await wait(200); marker(); const t = [...document.querySelectorAll("#bd-tray button")].filter(b => !b.hidden); if (!t.every(onTop)) throw new Error("a tray piece is off screen or covered"); }, "#s-build");
    await go("s-build:closed", async () => { td.build("SSSLSLSSSLSL"); await wait(200); marker(); if (!onTop(document.getElementById("bd-go"))) throw new Error("Race! is not on screen when the track is closed"); }, "#s-build");
    await go("s-build:big", async () => { td.build("SSJSBLSOSSLSSJSLRLSOSL"); await wait(200); marker(); }, "#s-build");
    // 🔧 v1.33 new pieces: the hill's card for a player who has built before (opened from the Build tab), the tray of
    // seven before Cloud Kingdom, then with Cloud Kingdom open the cloud and rainbow's card and the tray of nine, and a
    // closed track with every new piece. Every tray piece on screen and on top.
    const trayShown = n => { const t = [...document.querySelectorAll("#bd-tray button")].filter(b => !b.hidden); if (t.length !== n) throw new Error(`${t.length} pieces on the tray, want ${n}`); if (!t.every(onTop)) throw new Error("a tray piece is off screen or covered"); };
    const pieceTip = async n => { td.openTracks(); await wait(60); tapOn(document.querySelector('[data-rtab="build"]'), "the Build tab"); await wait(300);
      const rows = document.querySelectorAll("#pt-rows .tr-row").length; if (rows !== n) throw new Error(`${rows} new pieces on the card, want ${n}`); if (!onTop(document.getElementById("pt-ok"))) throw new Error("OK is not on screen"); };
    await go("s-piecetip:hill", async () => { forgetTip("pieceH"); td.build("S"); td.show("s-tracks"); await pieceTip(1); }, "#s-piecetip");
    await go("s-build:seven", async () => { tapOn(document.getElementById("pt-ok"), "OK"); await wait(300); td.build("SSSLSLS"); await wait(200); marker(); trayShown(7); }, "#s-build");
    await go("s-piecetip:sky", async () => { td.S.rank = 45; td.S.research = { ...td.S.research, skyBalloon: 1 }; forgetTip("pieceC"); forgetTip("pieceW"); td.build("S"); td.show("s-tracks"); await pieceTip(2); }, "#s-piecetip");
    await go("s-build:nine", async () => { tapOn(document.getElementById("pt-ok"), "OK"); await wait(300); td.build("SSSLSLS"); await wait(200); marker(); trayShown(9); }, "#s-build");
    await go("s-build:sky", async () => { td.build("SHJCBLWOCCLHCJWLRLSOSL"); await wait(200); marker(); if (!onTop(document.getElementById("bd-go"))) throw new Error("Race! is not on screen when the track is closed"); }, "#s-build");
    td.S.rank = 37;
    await go("s-bdend:win", async () => { td.builtResult(1); await wait(300); }, "#s-bdend");
    await go("s-bdend:fourth", async () => { td.builtResult(4); await wait(300);
      for (const id of ["be-again", "be-build", "be-home"]) if (!onTop(document.getElementById(id))) throw new Error(`${id} is not on screen and on top when the card opens`); }, "#s-bdend");
    await go("s-hub:built", async () => { tapOn(document.getElementById("be-home"), "🏠 on the built race's card"); await wait(300); if (document.getElementById("s-hub").hidden) throw new Error("🏠 did not go to Main Street"); }, "#s-hub");
    // 💾 v1.32 My tracks: its first card (opened from the builder's My tracks button), the shelf full with a refused row
    // among the ten, a kept track opened in the builder (closed, Race! on screen), and the refused one opened cut back to
    // the piece the rules name. Every button is tapped only once it is on screen and on top.
    const MINE = ["SSOSLSLSJBSLSL", "SJBLSLSOSLSL", "SSLRLJLSOSLSSL", "SSJSBLSOSSLSSJSLRLSOSL", "SSSSLSLSSSSLSL", "SSLSLSSSLSLS", "SSSLSSLSSSLSSL", "SSSSSLSLSSSSSLSL", "SSSSSLSSSSLSSSSSLSSSSL", "SSSL"];
    await go("s-mytip", async () => { forgetTip("mytracks"); td.S.myTracks = [...MINE]; td.build("SSSLSLSSSLSL"); await wait(150); tapOn(document.getElementById("bd-shelf"), "the My tracks button"); await wait(300); }, "#s-mytip");
    await go("s-mytracks:full", async () => { tapOn(document.getElementById("mt-ok"), "OK"); await wait(300);
      const c = document.querySelectorAll("#mt-list [data-mt]"); if (c.length !== 11) throw new Error(`${c.length} cards, want the + card and 10 tracks`);
      if (document.getElementById("mt-list").scrollTop > 0) throw new Error("the list opened scrolled down");
      if (!onTop(c[0]) || !onTop(c[1])) throw new Error("the + card or the newest track is not on screen and on top"); }, "#s-mytracks");
    await go("s-build:kept", async () => { tapOn(document.querySelector('#mt-list [data-mt="1"]'), "a kept track"); await wait(300);
      if (td.buildPieces !== MINE[1]) throw new Error(`the builder opened ${td.buildPieces}, want ${MINE[1]}`); marker(); if (!onTop(document.getElementById("bd-go"))) throw new Error("Race! is not on screen on a kept track"); }, "#s-build");
    // Race! keeps the track: a race starts (the HUD shows), ends on the built race's card, and 🔧 Build and the My tracks
    // button lead back to the shelf with that track first
    await go("s-mytracks:raced", async () => { tapOn(document.getElementById("bd-go"), "Race!");
      for (let t = 0; t < 100 && document.getElementById("hud").hidden; t++) await wait(100);
      if (document.getElementById("hud").hidden) throw new Error("Race! started no race");
      td.builtResult(1); await wait(300); tapOn(document.getElementById("be-build"), "Build on the result card"); await wait(300);
      tapOn(document.getElementById("bd-shelf"), "the My tracks button"); await wait(300);
      if (td.S.myTracks[0] !== MINE[1] || td.S.myTracks.length !== 10) throw new Error("the raced track did not move to the front"); }, "#s-mytracks");
    await go("s-build:cut", async () => { const card = document.querySelector(`#mt-list [data-mt="${td.S.myTracks.indexOf("SSSL")}"]`); card.scrollIntoView({ block: "center" }); await wait(150);
      tapOn(card, "the refused track's card"); await wait(300); if (td.buildPieces !== "SSS") throw new Error(`the refused SSSL opened as ${td.buildPieces}, want SSS`); marker(); }, "#s-build");
    // 🔧 v1.34 Share a track: no share button while the track is open, the share card from the button on a closed long
    // track (its code is the link's code, the picture code and OK on screen), the code box empty, with a typo and with a
    // good code typed in small letters and spaces, ➕ Add opening the builder on it with the track first on the shelf and
    // ◀ back to My tracks, and a game opened from a link, then ▶ PLAY, opening the builder on the link's track
    const LONG = "SSJSBLSOSSLSSJSLRLSOSL", typeIn = async v => { const i = document.getElementById("cd-in"); i.value = v; i.dispatchEvent(new Event("input")); await wait(150); };
    const plainOf = p => td.shareLink(p).split("#t=")[1];
    await go("s-share", async () => { td.build("SSSLSLS"); await wait(150); if (!document.getElementById("bd-send").hidden) throw new Error("a share button on a track that is not closed");
      td.build(LONG); await wait(200); tapOn(document.getElementById("bd-send"), "the share button"); await wait(300);
      const code = document.getElementById("sh-code").textContent; if (code !== plainOf(LONG)) throw new Error(`the card shows ${code}, the link holds ${plainOf(LONG)}`);
      for (const id of ["sh-qr", "sh-ok"]) if (!onTop(document.getElementById(id))) throw new Error(id + " is not on screen and on top"); }, "#s-share");
    await go("s-code:empty", async () => { tapOn(document.getElementById("sh-ok"), "OK"); await wait(300); td.S.myTracks = MINE.slice(0, 3); td.myTracks(); await wait(300);
      tapOn(document.getElementById("mt-code"), "Type a code"); await wait(300); if (!onTop(document.getElementById("cd-in"))) throw new Error("the code box is not on screen"); }, "#s-code");
    const GOOD = "SSSLSSLSSSLSSL", gc = plainOf(GOOD), typo = gc.slice(0, 5) + (gc[5] === "R" ? "L" : "R") + gc.slice(6);
    await go("s-code:typo", async () => { await typeIn(typo); if (!document.getElementById("cd-add").disabled) throw new Error("Add lights up for a typo"); if (!document.getElementById("cd-why").textContent) throw new Error("no line says why"); }, "#s-code");
    await go("s-code:good", async () => { await typeIn(gc.toLowerCase().match(/.{1,4}/g).join(" ")); const a = document.getElementById("cd-add"); if (a.disabled || !onTop(a)) throw new Error("Add is not lit, on screen and on top for a good code"); }, "#s-code");
    await go("s-build:added", async () => { tapOn(document.getElementById("cd-add"), "Add"); await wait(300);
      if (td.buildPieces !== GOOD || td.S.myTracks[0] !== GOOD) throw new Error(`Add opened ${td.buildPieces} with ${td.S.myTracks[0]} first, want ${GOOD}`);
      if (!onTop(document.getElementById("bd-go"))) throw new Error("Race! is not on screen on an added track");
      if (!document.getElementById("bd-title").textContent.includes("A new track")) throw new Error("the title does not say the track is new"); }, "#s-build");
    await go("s-mytracks:added", async () => { tapOn(document.querySelector("#s-build [data-back]"), "◀"); await wait(300); }, "#s-mytracks");
    await go("s-build:arrived", async () => { const p = "SSOSLSLSJBSLSL", h = "#steps&t=" + plainOf(p);
      if (!td.arrive(h)) throw new Error("the link did not open the builder"); await wait(300);
      if (td.buildPieces !== p || td.S.myTracks[0] !== p) throw new Error(`the link opened ${td.buildPieces}, want ${p}`);
      if (location.hash.includes("t=")) throw new Error("the code stayed in the address"); if (!onTop(document.getElementById("bd-go"))) throw new Error("Race! is not on screen");
      if (!document.getElementById("bd-title").textContent.includes("A new track")) throw new Error("the title does not say the track is new"); }, "#s-build");
    td.S.myTracks = [];
    Object.assign(td.S, JSON.parse(keep)); td.openTracks(); await wait(60); document.querySelector('[data-rtab="races"]').click();
  }
  // the room as a player sees it after the book's first card (that card has its own shot below: a race earlier in the
  // sweep found stickers, so the first visit here opens it)
  await go("s-trophies", async () => { const t = JSON.parse(localStorage.getItem("turbodash.tips") || "{}"); t.book = 1; localStorage.setItem("turbodash.tips", JSON.stringify(t)); await hub("trophy")(); });
  // 📸 v1.37 the photo album: its first card the first time the wall has a picture, the full wall of 12 (newest first,
  // above the goals, or above the shelf in portrait), and a tap on a picture opening it big with ◀ ▶ and OK. Every
  // button is tapped only once it is on screen and on top. The pictures are the game's own (window.__albumFill).
  if (want !== 2 && td.album.list.length < 12) await window.__albumFill();
  await go("s-trophies:albumtip", async () => { forgetTip("album"); await hub("trophy")(); await wait(300);
    if (document.getElementById("al-tip").hidden) throw new Error("the first card did not open with pictures on the wall");
    if (innerHeight > innerWidth) { const card = document.querySelector("#al-tip .card").getBoundingClientRect(), w = document.getElementById("album-wrap").getBoundingClientRect(); if (card.top < w.bottom - 1) throw new Error("on an upright screen the first card covers the wall it tells about"); }
    const cvs = [...document.querySelectorAll("#alt-rows canvas")]; if (cvs.length !== 2) throw new Error("the first card does not have its two pictures");
    for (const c of cvs) { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; if (n < c.width * c.height * 0.15) throw new Error("a picture on the first card is nearly empty"); }
    if (!top(document.getElementById("alt-ok"))) throw new Error("OK on the first card is not on screen and on top"); }, "#al-tip");
  await go("s-trophies:wall", async () => { press(document.getElementById("alt-ok"), "OK"); await wait(200);
    if (!document.getElementById("album-wrap").classList.contains("glow")) throw new Error("the wall does not glow after the first card's OK");
    const fr = [...document.querySelectorAll("#album .al-frame")], list = td.album.list;
    if (fr.length !== 12 || list.length !== 12) throw new Error(`the wall has ${fr.length} pictures and the album ${list.length}, want 12`);
    fr.forEach((f, i) => { if (f.querySelector("img").getAttribute("src") !== list[i].src) throw new Error(`picture ${i + 1} on the wall is not the album's ${i + 1}`); });
    for (let i = 1; i < list.length; i++) if (!(list[i - 1].t >= list[i].t)) throw new Error("the album is not newest first");
    if (!top(fr[0])) throw new Error("the newest picture is not on screen and on top");
    const al = document.getElementById("album"); await wait(100); if (al.scrollWidth > al.clientWidth + 10 && !top(document.getElementById("al-more"))) throw new Error("pictures are off the wall's right edge and no ▶ says so");
    if (getComputedStyle(document.getElementById("al-less")).visibility !== "hidden") throw new Error("◀ shows on the wall with no pictures to its left");
    press(document.getElementById("al-more"), "▶ on the wall"); await wait(700); if (!(al.scrollLeft > 20)) throw new Error("▶ on the wall did not move it"); if (!top(document.getElementById("al-less"))) throw new Error("◀ is not on the wall once it moved"); al.scrollLeft = 0; await wait(100);
    const a = document.getElementById("album-wrap").getBoundingClientRect(), g = document.getElementById("goals").getBoundingClientRect(), sh = document.getElementById("shelf").getBoundingClientRect();
    if (innerHeight > innerWidth ? a.bottom > sh.top + 1 : a.bottom > g.top + 1) throw new Error("the wall is not above the " + (innerHeight > innerWidth ? "shelf" : "goals"));
    // each picture takes a tap on its middle once the wall is scrolled to it
    for (const f of fr) { f.scrollIntoView({ inline: "nearest", block: "nearest" }); await wait(20); if (!top(f)) throw new Error(`picture ${fr.indexOf(f) + 1} does not take a tap once scrolled to`); }
    document.getElementById("album").scrollLeft = 0; }, "#s-trophies");
  await go("s-trophies:big", async () => { const fr = [...document.querySelectorAll("#album .al-frame")], list = td.album.list, img = document.getElementById("al-img");
    if (!document.getElementById("album-wrap").classList.contains("glow")) throw new Error("the wall stopped glowing before a picture was tapped");
    press(fr[1], "the second picture"); await wait(250);
    if (document.getElementById("album-wrap").classList.contains("glow")) throw new Error("the wall still glows after a picture was tapped");
    if (document.getElementById("al-big").hidden || img.getAttribute("src") !== list[1].src) throw new Error("a tap on the second picture did not open it big");
    press(document.getElementById("al-next"), "▶"); await wait(100); if (img.getAttribute("src") !== list[2].src) throw new Error("▶ did not show the next (older) picture");
    press(document.getElementById("al-prev"), "◀"); await wait(100); press(document.getElementById("al-prev"), "◀"); await wait(100);
    if (img.getAttribute("src") !== list[0].src) throw new Error("◀ did not step back to the newest picture");
    if (getComputedStyle(document.getElementById("al-prev")).visibility !== "hidden") throw new Error("◀ shows on the newest picture, where there is none newer");
    const dots = [...document.querySelectorAll("#al-dots i")]; if (dots.length !== list.length || !dots[0].classList.contains("on") || dots.filter(d => d.classList.contains("on")).length !== 1) throw new Error("the dots under the big picture do not say it is the first of " + list.length);
    const r = img.getBoundingClientRect(), small = fr[0].querySelector("img").getBoundingClientRect();
    if (!(r.width >= small.width * 2.5) || r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) throw new Error(`the big picture is ${Math.round(r.width)} px wide (the small one ${Math.round(small.width)}) or off the screen`);
    if (!top(document.getElementById("al-close"))) throw new Error("OK is not on screen and on top"); }, "#al-big");
  await go("s-trophies:closed", async () => { press(document.getElementById("al-close"), "OK"); await wait(150); if (!document.getElementById("al-big").hidden) throw new Error("OK did not close the big picture"); }, "#s-trophies");
  // 📖 v1.38 the sticker book: its first card the first time the room has a sticker (on an upright screen low, under the
  // book it tells about), the book on the shelf lit after OK with the newest stickers on its cover and how many of all,
  // and open: every sticker this device shows in its row, found ones in color (the fresh ones marked), the rest gray,
  // each found one taking a tap that names it. Opening it ends the glow and the Main Street badge it lit. Each button
  // is tapped only once it is on screen and on top.
  if (want !== 2) await window.__bookFill();
  await go("s-trophies:booktip", async () => { forgetTip("book"); await hub("trophy")(); await wait(300);
    if (document.getElementById("bk-tip").hidden) throw new Error("the first card did not open with stickers in the book");
    if (innerHeight > innerWidth) { const card = document.querySelector("#bk-tip .card").getBoundingClientRect(), b = document.getElementById("book-btn").getBoundingClientRect(); if (card.top < b.bottom - 1) throw new Error("on an upright screen the first card covers the book it tells about"); }
    const cvs = [...document.querySelectorAll("#bkt-rows canvas")]; if (cvs.length !== 2) throw new Error("the first card does not have its two pictures");
    for (const c of cvs) { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; if (n < c.width * c.height * 0.12) throw new Error("a picture on the first card is nearly empty"); }
    if (!top(document.getElementById("bkt-ok"))) throw new Error("OK on the first card is not on screen and on top"); }, "#bk-tip");
  await go("s-trophies:booktile", async () => { press(document.getElementById("bkt-ok"), "OK"); await wait(200);
    const b = document.getElementById("book-btn"), c = bookCount(td.S, shown);
    if (!b.classList.contains("glow")) throw new Error("the book does not glow after the first card's OK");
    if (!top(b)) throw new Error("the book is not on screen and on top");
    if (!b.textContent.includes(`${c.have} / ${c.all}`)) throw new Error(`the book says "${b.querySelector(".bt-n").textContent}", want ${c.have} / ${c.all}`);
    const cover = [...b.querySelectorAll(".bt-cover i")].map(i => i.querySelector("img")?.alt || i.textContent), want = td.S.book.got.filter(id => shown(sticker(id))).slice(-3).reverse().map(id => sticker(id).icon);
    if (cover.join() !== want.join()) throw new Error(`the book's cover shows ${cover.join(" ")}, want the newest ${want.join(" ")}`);
    const sh = document.getElementById("shelf").getBoundingClientRect(), r = b.getBoundingClientRect(); if (r.top < sh.top - 1 || r.bottom > sh.bottom + 1) throw new Error("the book is not on the shelf");
    const n = b.querySelector(".bt-n"), cell = n.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(n); if (rg.getBoundingClientRect().width > cell.width + 0.5) throw new Error("the count does not fit its place"); }, "#s-trophies");
  await go("s-trophies:book", async () => { const fresh = [...td.S.book.fresh]; if (!fresh.length) throw new Error("the fill left no fresh stickers to show");
    press(document.getElementById("book-btn"), "the book"); await wait(900);
    if (document.getElementById("bk").hidden) throw new Error("a tap on the book did not open it");
    const live = BOOK.filter(shown), got = new Set(td.S.book.got), slots = [...document.querySelectorAll("#bk-rows .bk-s")];
    if (slots.length !== live.length) throw new Error(`the book has ${slots.length} spots, want ${live.length}`);
    const ids = [...document.querySelectorAll("#bk-rows .bk-s.got")].map(e => e.dataset.bk);
    if (ids.length !== live.filter(k => got.has(k.id)).length || ids.some(id => !got.has(id))) throw new Error(`the book shows ${ids.length} found stickers, the save has ${live.filter(k => got.has(k.id)).length}`);
    if (document.querySelectorAll("#bk-rows .bk-s.empty").length !== live.length - ids.length) throw new Error("the stickers not found yet are not all gray shapes");
    const marked = [...document.querySelectorAll("#bk-rows .bk-s.fresh")].map(e => e.dataset.bk); if (marked.sort().join() !== fresh.sort().join()) throw new Error(`the book marks ${marked.join(" ")} as new, want ${fresh.join(" ")}`);
    const gray = document.querySelector("#bk-rows .bk-s.empty i"); if (gray && !/grayscale\(1\)/.test(getComputedStyle(gray).filter)) throw new Error("a sticker not found yet shows in color");
    const fade = gray && +(getComputedStyle(gray).filter.match(/opacity\(([\d.]+)\)/)?.[1] ?? 1); if (gray && fade < 0.5) throw new Error(`the gray stickers are faded to ${fade}, too faint to tell apart`);
    if (gray && !/drop-shadow/.test(getComputedStyle(gray).filter)) throw new Error("the gray stickers have no dark edge (pale ones, the moon or a cloud, vanish on the page)");
    // a boss's spot has its own shape (a rounded square), so a boss never reads as a weather or a friend
    const round = el => getComputedStyle(el).borderRadius === "50%", boss = document.querySelector("#bk-rows .bk-row.bosses .bk-s"), other = document.querySelector("#bk-rows .bk-row:not(.bosses) .bk-s");
    if (!boss || !other || round(boss) || !round(other)) throw new Error("the bosses' stickers are the same shape as the rest");
    // the coin counter at the top corner lies over neither the book nor its OK (at 740x360 it covered the book's corner)
    const cb = document.getElementById("coinbar"); if (cb && !cb.hidden && cb.offsetWidth) { const q = cb.getBoundingClientRect(); for (const el of [document.querySelector("#bk .bk-book"), document.getElementById("bk-close")]) { const r = el.getBoundingClientRect(); if (q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - 1 && q.bottom > r.top + 1) throw new Error(`the coin counter lies over the book's ${el.id ? "OK" : "page"}`); } }
    if (td.S.book.fresh.length) throw new Error("opening the book left stickers marked new in the save");
    if (!top(document.getElementById("bk-close"))) throw new Error("OK is not on screen and on top");
    const rows = document.getElementById("bk-rows"); for (const sl of slots) { sl.scrollIntoView({ block: "nearest" }); await wait(10); const r = sl.getBoundingClientRect(), q = rows.getBoundingClientRect(); if (r.top < q.top - 1 || r.bottom > q.bottom + 1 || r.left < 0 || r.right > innerWidth) throw new Error(`a spot (${sl.dataset.bk || "gray"}) cannot be scrolled into the book's page`); if (sl.matches(".got") && !top(sl)) throw new Error(`the ${sl.dataset.bk} sticker does not take a tap`); }
    rows.scrollTop = 0; await wait(50); }, "#bk");
  await go("s-trophies:bookname", async () => { const b = document.querySelector("#bk-rows .bk-s.got"); press(b, "a found sticker"); await wait(120);
    if (document.getElementById("bk-name").textContent !== sticker(b.dataset.bk).name) throw new Error(`a tap on ${b.dataset.bk} says "${document.getElementById("bk-name").textContent}"`); }, "#bk");
  await go("s-trophies:bookclosed", async () => { press(document.getElementById("bk-close"), "OK"); await wait(150);
    if (!document.getElementById("bk").hidden) throw new Error("OK did not close the book");
    if (document.getElementById("book-btn").classList.contains("glow")) throw new Error("the book still glows after it was opened");
    // the Trophy Room's "!" on Main Street: lit by a new sticker alone (nothing else on the street to show), off once the
    // book was opened (one state, the book's fresh list, behind both the glow and the "!")
    const keep = { claimed: [...td.S.claimed], gift: td.S.lastGift, news: td.S.bank.news, daily: { ...td.S.daily } }, shows = () => getComputedStyle(document.getElementById("tb-trophy")).display !== "none";
    td.S.claimed = [...new Set([...td.S.claimed, ...td.goalsReady()])]; td.S.lastGift = td.today(); td.S.bank.news = 0; td.S.daily = { ...td.S.daily, icecream: td.today(), park: td.today() };
    td.S.book.fresh = [td.S.book.got[0]]; td.goHub(); await wait(150); const lit = shows();
    td.S.book.fresh = []; td.goHub(); await wait(150); const off = !shows();
    Object.assign(td.S, { claimed: keep.claimed, lastGift: keep.gift, daily: keep.daily }); td.S.bank.news = keep.news;
    if (!lit) throw new Error("a new sticker does not light the Trophy Room's ! on Main Street");
    if (!off) throw new Error("the Trophy Room's ! stays lit with no new sticker and no goal to claim"); }, "#s-hub");
  // 🦌 v1.41 a race the save's own numbers say has a rare friend really has it, started as the game starts any race (the
  // friend is drawn by the race, picked by the game: this proves the two are connected), and left with 🏠 Home
  await go("s-hub:rare", async () => { const t = td.TRACKS.find(x => x.id === "farm"), keep = { races: td.S.races, rank: td.S.rank }; let want = null;
    td.S.rank = Math.max(keep.rank, 16); for (let k = 50; k < 400 && !want; k++) { td.S.races = k; want = rareFor(t, td.S); }
    try { td.goHub(); await wait(60); td.startRace(t); await wait(300); const got = td.race?.rare?.f.id || null;
      press(document.getElementById("btn-pause"), "⏸"); await wait(250); press(document.getElementById("btn-quit"), "🏠 Home"); await wait(300);
      if (!want || got !== want) throw new Error(`the race should show ${want}, it has ${got}`);
    } finally { Object.assign(td.S, keep); } }, "#s-hub");
  // 🔑 v1.57 the same for the running treasure chest: the race the save says has one has it, and the first one says what to do as it comes near
  await go("s-hub:treasure", async () => { const t = td.TRACKS.find(x => x.id === "farm"), keep = { races: td.S.races, rank: td.S.rank, gifts: td.S.gifts, horns: td.S.horns, book: td.S.book, diff: td.S.diff }, tips = localStorage.getItem("turbodash.tips"); let want = null;
    td.S.rank = Math.max(keep.rank, TREASURE.rank); td.S.book = { ...keep.book, got: keep.book.got.filter(id => !id.startsWith("t:")) }; td.S.horns = ["classic"];
    for (let k = 50; k < 400 && !want; k++) { td.S.races = k; td.S.gifts = { n: newCount(td.S), quiet: TREASURE.quiet }; want = treasureFor(t, td.S, rareFor(t, td.S)); }
    try { const seen = JSON.parse(tips || "{}"); delete seen.treasure; localStorage.setItem("turbodash.tips", JSON.stringify({ ...seen, horn: 1 })); td.goHub(); await wait(60); td.startRace(t); await wait(300); const r = td.race, got = r?.chest?.f.id || null, toast = document.getElementById("toast"); let said = false;
      if (r?.chest) { r.state = "race"; r.count = 0; r.player.dist = (r.chest.from + 200 - 15) * 200; r.player.offset = 0; r.prevIdx = r.segAt(r.player.dist).index; for (let k = 0; k < 20 && !said; k++) { await wait(100); said = !toast.hidden && /treasure chest/.test(toast.textContent); } }
      press(document.getElementById("btn-pause"), "⏸"); await wait(250); press(document.getElementById("btn-quit"), "🏠 Home"); await wait(300);
      if (!want || got !== want) throw new Error(`the race's chest should hold ${want}, it holds ${got}`);
      if (!said) throw new Error("the first treasure chest does not say what to do");
    } finally { Object.assign(td.S, keep); if (tips === null) localStorage.removeItem("turbodash.tips"); else localStorage.setItem("turbodash.tips", tips); } }, "#s-hub");
  // 🔑 v1.57 the book opens where its newest sticker is: a treasure found last is in view at once, and with nothing new it opens at its top
  await go("s-trophies:treasure", async () => { const keep = td.S.book, tips = localStorage.getItem("turbodash.tips"), rows = document.getElementById("bk-rows");
    const open = async fresh => { td.S.book = { got: [...new Set([...keep.got, "t:shoe"])], fresh }; td.goHub(); await wait(60); td.openTrophies(); await wait(200); press(document.getElementById("book-btn"), "the book"); await wait(900); };
    try { localStorage.setItem("turbodash.tips", JSON.stringify({ ...JSON.parse(tips || "{}"), album: 1, book: 1 }));
      await open(["t:shoe"]); const s = document.querySelector('#bk-rows [data-bk="t:shoe"]').getBoundingClientRect(), q = rows.getBoundingClientRect();
      if (s.top < q.top - 1 || s.bottom > q.bottom + 1) throw new Error("the treasure just found is not in view when the book opens");
      press(document.getElementById("bk-close"), "OK"); await wait(100); await open([]); if (rows.scrollTop) throw new Error("with nothing new the book does not open at its top");
      press(document.getElementById("bk-close"), "OK"); await wait(100); td.goHub(); await wait(60);
    } finally { td.S.book = keep; if (tips === null) localStorage.removeItem("turbodash.tips"); else localStorage.setItem("turbodash.tips", tips); } }, "#s-hub");
  // 🌴 v1.45 the same in each 3D world, whose friends the 3D race draws (v1.46: Toy Track World and Cloud Kingdom too)
  for (const id of ["grandprix", "storm", "logs"]) if (shown(td.TRACKS.find(x => x.id === id))) await go("s-hub:wild-" + id, async () => { const t = td.TRACKS.find(x => x.id === id), keep = { races: td.S.races, rank: td.S.rank, research: td.S.research, world: td.S.world }; let want = null;
    td.S.rank = Math.max(keep.rank, 50); td.S.research = { ...td.S.research, shrinkRay: 1, skyBalloon: 1, mudTires: 1 }; for (let k = 50; k < 400 && !want; k++) { td.S.races = k; want = rareFor(t, td.S); }
    try { td.goHub(); await wait(60); td.startRace(t); for (let i = 0; i < 100 && !(td.toyView?.wild && td.toyView.wildId === want); i++) await wait(100); const got = td.race?.rare?.f.id || null, drawn = td.toyView?.wildId;
      press(document.getElementById("btn-pause"), "⏸"); await wait(250); press(document.getElementById("btn-quit"), "🏠 Home"); await wait(300);
      if (!want || got !== want || drawn !== want) throw new Error(`the race on ${t.name} should show ${want}, it has ${got} and draws ${drawn}`);
    } finally { Object.assign(td.S, keep); } }, "#s-hub");
  // 📖 the stickers a race found pop up beside its result card: all of them shown, on the screen, never over the card
  await go("s-result:sticker", async () => { if (!await window.__bookResult()) throw new Error("no sticker pop after a race that found new stickers");
    const p = document.getElementById("sticker-pop"), r = p.getBoundingClientRect(), c = document.querySelector("#s-result .card").getBoundingClientRect();
    if (p.querySelectorAll(".sp-stick").length !== 2) throw new Error(`the pop shows ${p.querySelectorAll(".sp-stick").length} stickers, want the 2 new ones`);
    if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) throw new Error("the pop is off the screen");
    if (r.left < c.right - 1 && r.right > c.left + 1 && r.top < c.bottom - 1 && r.bottom > c.top + 1) throw new Error("the pop lies over the result card");
    if (!td.S.book.got.includes("x:rain") || !td.S.book.fresh.includes("f:duck")) throw new Error("the race's new stickers did not go in the book");
    // a new car the race earned waits its turn: its card covered the result (and hid the pop) at 0.9 s
    await new Promise(r => setTimeout(r, 900)); const now = document.querySelector(".screen:not([hidden])")?.id; if (p.hidden || now !== "s-result") throw new Error(`the pop was gone 1.8 s after the result (now on ${now})`);
    td.goHub(); await wait(100); if (!p.hidden) throw new Error("the pop stays after the result is left"); }, "#s-hub");
  await go("s-rank", hub("rank"));
  // 🟢 v1.68 with no Next and no Easier the green button of the result card is Again, and Home never wears the brightest color
  await go("s-result:green", () => { const b = id => document.getElementById(id), ids = ["r-btns", "btn-again", "btn-next", "btn-way", "btn-home"], had = ids.map(id => b(id).hidden), color = id => getComputedStyle(b(id)).backgroundColor; ids.forEach(id => b(id).hidden = id === "btn-next" || id === "btn-way");
    td.show("s-result"); const lost = color("btn-again"); b("btn-next").hidden = false; const won = color("btn-again"), next = color("btn-next"), home = color("btn-home"); ids.forEach((id, i) => b(id).hidden = had[i]);
    td.goHub(); if (lost !== next || won === next || home === next || home === "rgb(255, 200, 38)") throw new Error(`Again ${lost} after a loss, ${won} beside Next ${next}, Home ${home}`); });
  await go("s-school", hub("school"));
  await go("s-math", async () => { await hub("school")(); await wait(60); document.getElementById("sch-math").click(); });
  await go("s-math:20pics", () => td.mathShow({ a: 10, b: 10, op: "+", ans: 20 }), "#s-math");
  await go("s-math:minus", () => td.mathShow({ a: 10, b: 7, op: "-", ans: 3 }), "#s-math");
  await go("s-math:big", () => td.mathShow({ a: 18, b: 9, op: "-", ans: 9 }), "#s-math");
  await go("s-math:done", () => td.mathDone(), "#s-math");
  await go("s-word", async () => { td.openWord(); await wait(60); });
  await go("s-word:pic-long", () => td.wordShow({ w: "carrot", pic: "🥕", mode: "pic", choices: [{ w: "carrot", pic: "🥕" }, { w: "parrot" }, { w: "carpet" }] }), "#s-word");
  await go("s-word:word-long", () => td.wordShow({ w: "rabbit", pic: "🐰", mode: "word", choices: [{ w: "rabbit", pic: "🐰" }, { w: "monkey", pic: "🐵" }, { w: "turtle", pic: "🐢" }] }), "#s-word");
  await go("s-word:done", () => td.wordDone(), "#s-word");
  await go("s-bank", () => td.openBank());
  await go("s-bank:rich", () => { Object.assign(td.S.bank, { bal: 123456, low: 120000, news: 98765, paid: 1234567, t: Date.now() - 3600e3 }); td.openBank(); }, "#s-bank");
  await go("s-log:painted", () => td.openLog(), "#s-log");
  await go("s-missions", hub("missions"));
  await go("s-lab", hub("lab"));
  await go("s-lab:levels", async () => {
    Object.assign(td.S.research, { coinBoost: 3, luckyChests: 5, headStart: 1, pitCrew: 10, superPaint: 1, autoSteer: 37 }); td.S.rank = Math.max(td.S.rank, 12);
    td.S.lab.benches = [{ p: "coinBoost", end: Date.now() + 600e3 }, { p: null, end: 0 }, { p: null, end: 0 }]; await hub("lab")();
  }, "#s-lab");
  await go("s-lab:sheet", async () => { document.querySelector('#lab-list .proj[data-info="coinBoost"] .pi')?.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, "#lab-sheet");
  await go("s-lab:sheet-done", async () => { document.getElementById("ls-close").click(); document.querySelector('#lab-list .proj[data-info="superPaint"] .pi')?.dispatchEvent(new MouseEvent("click", { bubbles: true })); }, "#lab-sheet");
  document.getElementById("ls-close").click();
  await go("s-gift", hub("gift"));
  await go("s-wash", hub("carwash"));
  // 🐾 v1.42 the pet in the Car Wash: drawn on the car (the kitten's own orange is in the picture), and a cheering pet on
  // the tallest car stays inside it once the last mud is rubbed off by a finger
  const petWas = JSON.stringify({ rank: td.S.rank, pets: td.S.pets, pet: td.S.pet, car: td.S.car, owned: td.S.owned, dirt: td.S.dirt, sparkle: td.S.sparkle, daily: td.S.daily, ups: td.S.ups });
  const orange = cv => { const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 255 && d[i + 1] === 157 && d[i + 2] === 60 && d[i + 3] === 255) n++; return n; };
  await go("s-wash:pet", async () => { const cv = document.getElementById("wash-car");
    Object.assign(td.S, { pets: ["kitten"], pet: "", car: "monster", owned: [...new Set([...td.S.owned, "monster"])], dirt: { monster: 1 } }); td.S.ups.monster ||= { engine: 0, turbo: 0, tires: 0, magnet: 0 };
    await hub("carwash")(); await wait(200); const none = orange(cv); td.S.pet = "kitten"; await wait(200); const some = orange(cv);
    if (some < none + 1000) throw new Error(`no kitten on the car in the Car Wash (${none} orange points without it, ${some} with it)`);
    const r = cv.getBoundingClientRect(), at = (type, k) => cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: "touch", buttons: 1, clientX: r.left + r.width * (0.3 + 0.4 * (k % 2)), clientY: r.top + r.height * 0.8 }));
    try { at("pointerdown", 0); } catch {} for (let k = 1; k < 8; k++) at("pointermove", k); at("pointerup", 0);
    if (td.S.dirt.monster) throw new Error("rubbing the car did not take the mud off");
    await wait(1600); for (let k = 0; k < 16; k++) { await wait(50); const row = cv.getContext("2d").getImageData(0, 0, cv.width, 1).data; if (row.some((v, i) => i % 4 === 3 && v > 40)) throw new Error("the cheering pet is cut off at the top of the Car Wash's picture"); } }, "#s-wash");
  // 🐾 v1.42 and beside the player's car on the result card: drawn there, inside the card, and a tap makes it hop
  await go("s-result:pet", async () => { td.showResult({ place: 2, coins: 96, time: 41, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [1, 0, 2, 3, 4, 5] }); await wait(300);
    const cv = document.getElementById("r-faces"), r = cv.getBoundingClientRect(), c = document.querySelector("#s-result .card").getBoundingClientRect();
    if (orange(cv) < 300) throw new Error("no kitten beside the car on the result card"); if (r.left < c.left || r.right > c.right) throw new Error("the row of faces with the pet is wider than the card");
    // the hop is read from the size of the kitten, not from equal pixels: after a few reads the browser draws the same
    // picture with other soft edges
    const was = orange(cv), x = r.left + r.width * 1.8 / 6.6, y = r.top + r.height / 2; if (document.elementFromPoint(x, y) !== cv) throw new Error("the pet on the result card is under something");
    cv.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: x, clientY: y })); const big = orange(cv); if (big < was * 1.15) throw new Error(`a tap on the pet did nothing (${was} orange points, then ${big})`); await wait(400); const now = orange(cv); if (Math.abs(now / was - 1) > 0.1) throw new Error(`the pet did not settle after its hop (${was} orange points, then ${now})`); }, "#s-result");
  // v1.42 the Garage's fullest page (a special car, cars from three worlds) with nothing scrolled: its button is on the screen
  await go("s-garage:three", async () => { Object.assign(td.S, { car: "puff", rank: 45, owned: [...new Set([...td.S.owned.filter(id => !["moon", "ocean", "glacier", "toy", "cloud"].includes(worldOf(CARS.find(c => c.id === id)))), "comet", "puff"])] }); td.S.ups.puff ||= { engine: 0, turbo: 0, tires: 0, magnet: 0 }; td.S.ups.comet ||= { engine: 0, turbo: 0, tires: 0, magnet: 0 };
    td.garage.open("puff"); td.show("s-garage"); await wait(200); if (innerWidth > innerHeight) { const r = document.getElementById("g-action").getBoundingClientRect(); if (r.bottom > innerHeight + 1) throw new Error(`the Garage's button ends ${Math.round(r.bottom - innerHeight)} px under the screen's edge`); } }, "#s-garage");
  Object.assign(td.S, JSON.parse(petWas));
  half = 2;   // v1.76 the second half starts here, on a page of its own in npm run sweep, with the first cards seen that the first half opens
  if (want === 2) localStorage.setItem("turbodash.tips", JSON.stringify({ ...JSON.parse(localStorage.getItem("turbodash.tips") || "{}"), ...Object.fromEntries("traits kinds paint pets pet-panda pet-chick best knock stunts stuntsmoon build pieceH pieceC pieceW mytracks album book".split(" ").map(k => [k, 1])) }));
  await go("s-museum", hub("museum"));
  await go("s-progress", () => { td.show("s-title"); for (let i = 0; i < 5; i++) document.getElementById("ver").click(); document.getElementById("p-progress").click(); });
  await go("s-guide", () => { td.show("s-parent"); document.getElementById("p-guide").click(); });
  await go("s-settings", () => { td.show("s-title"); document.getElementById("btn-settings").click(); });
  await go("s-parent", () => { td.show("s-title"); for (let i = 0; i < 5; i++) document.getElementById("ver").click(); });
  await go("s-preview", () => { td.show("s-tracks"); td.openPreview("moon"); });
  await go("s-preview:toy", () => td.openPreview("toy"), "#s-preview");
  // 🧸 v1.28.1: a device that cannot show 3D, far into the game (Rank 37 with the Shrink Ray): no Toy world, cars,
  // research or Toy goals anywhere, and the Racer Rank screen tops out at Rank 35
  {
    const keep = JSON.stringify({ rank: td.S.rank, world: td.S.world, research: td.S.research });
    const topGauges = () => { const g = [...document.querySelectorAll("#fronts .front")]; if (g.length !== 4 || g.some(f => !f.classList.contains("full") || f.querySelector("small").textContent.includes("/"))) throw new Error("a gauge at the top rank still counts: " + g.map(f => f.querySelector("small").textContent).join(", ")); };
    const far = () => { Object.assign(td.S, { rank: 37, world: "earth" }); td.S.research = { ...td.S.research, moonTires: 1, snorkel: 1, iceStuds: 1, shrinkRay: 1 }; td.no3d(true); };
    // the full game far in (3D on): all seven worlds on the world bar (v1.29: Cloud Kingdom too, v1.43: Dino Jungle), on Earth, whose cards have the most rows
    await go("s-tracks:allworlds", async () => { Object.assign(td.S, { rank: 50, world: "earth" }); td.S.research = { ...td.S.research, moonTires: 1, snorkel: 1, iceStuds: 1, shrinkRay: 1, skyBalloon: 1, mudTires: 1 }; td.goHub(); await wait(60); td.openTracks(); await wait(60);
      const b = document.querySelectorAll("#world-bar button"); if (b.length !== 1 || b[0].dataset.worlds === undefined) throw new Error("with seven worlds the bar should be one Worlds button, got " + b.length); }, "#s-tracks");
    // 🗺️ v1.43 its screen, opened with a tap: a card per world, each on the screen or a scroll away, and a tap goes there
    await go("s-worlds", async () => { document.querySelector("#world-bar [data-worlds]").click(); await wait(400); const c = [...document.querySelectorAll("#world-list .world-card")]; if (c.length !== 7 || c.some(q => q.classList.contains("locked"))) throw new Error("the Worlds screen should hold seven open worlds, got " + c.length);
      const cut = c.filter(q => [...q.children].some(k => k.getBoundingClientRect().right > q.getBoundingClientRect().right + 1 || k.getBoundingClientRect().left < q.getBoundingClientRect().left - 1)); if (cut.length) throw new Error("a name is wider than its card: " + cut.map(q => q.dataset.world).join(", ")); }, "#s-worlds");
    await go("s-worlds:tap", async () => { document.querySelector('#world-list [data-world="ocean"]').click(); await wait(60); if (td.S.world !== "ocean" || document.getElementById("s-tracks").hidden) throw new Error("a tap on Deep Blue did not open its tracks"); }, "#s-tracks");
    await go("s-worlds:locked", async () => { td.S.research = { ...td.S.research, mudTires: 0 }; td.openTracks(); await wait(60); document.querySelector("#world-bar [data-worlds]").click(); await wait(60); const j = document.querySelector('#world-list [data-world="jungle"]'); if (!j.classList.contains("locked")) throw new Error("Dino Jungle is not locked before its research"); j.click(); await wait(60); if (document.getElementById("s-preview").hidden) throw new Error("a locked world does not open its preview"); td.S.research = { ...td.S.research, mudTires: 1 }; }, "#s-preview");
    // 🌴 v1.43 Dino Jungle's own list, its cup, its Lab projects at the end of the Lab, and its preview card while it is locked
    await go("s-tracks:jungle", async () => { td.S.world = "jungle"; td.goHub(); await wait(60); td.openTracks(); await wait(60); if (document.querySelectorAll("#track-list .track-card").length < 2) throw new Error("the jungle shows no open track and next one"); }, "#s-tracks");
    // 👑 v1.44 King Chomp: his card on the boss tab, and his intro the first time and in Round 2 (with the paint)
    const chompKeep = JSON.stringify([td.S.bosses, td.S.owned, td.S.ups, td.S.car]);
    await go("s-tracks:jungle-boss", async () => { document.querySelector('[data-rtab="boss"]').click(); await wait(60); const b = document.querySelector('#boss-list [data-boss="chomp"]'); if (!b || b.getBoundingClientRect().width < 60) throw new Error("no King Chomp on the jungle's boss tab"); }, "#s-tracks");
    // v1.45 a boss whose track is still locked says which win opens it, in the track card's own words (it said "Open Volcano Night")
    await go("s-tracks:boss-lock", async () => { const S = td.S, keep = { opened: S.opened, best: S.best, bestD: S.bestD }, drop = (o, k) => Object.fromEntries(Object.entries(o || {}).filter(([q]) => !k.some(x => q === x || q.startsWith(x + ":"))));
      S.opened = drop(S.opened, ["volcano"]); S.best = drop(S.best, ["volcano"]); S.bestD = drop(S.bestD, ["volcano", "logs"]);
      try { td.openTracks(); await wait(60); document.querySelector('[data-rtab="boss"]').click(); await wait(60); const s = document.querySelector('#boss-list [data-boss="chomp"] .tc-lock small'), said = s && s.textContent.trim() + (s.querySelector("img")?.alt || "");
        if (!s || !/^Win/.test(said) || !/🪵/.test(said) || s.scrollWidth > s.clientWidth + 1 && getComputedStyle(s).display !== "inline") throw new Error("the locked King Chomp says " + said);
      } finally { Object.assign(S, keep); } }, "#s-tracks");
    td.openTracks(); await wait(60);
    document.querySelector('[data-rtab="races"]').click();
    // his car's spikes and tail stand out past every other car: nothing of it may touch the edge of its picture (they were cut off)
    const whole = id => { const cv = document.getElementById(id), g = cv.getContext("2d"), W = cv.width, H = cv.height, hit = (x, y, w, h) => { const d = g.getImageData(x, y, w, h).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) return true; return false; };
      if (!hit(0, 0, W, H)) throw new Error("no car in #" + id); if (hit(0, 0, W, 1) || hit(0, 0, 1, H) || hit(W - 1, 0, 1, H)) throw new Error("the car is cut off at the edge of #" + id); };
    await go("s-boss:chomp", () => { td.bossIntro("chomp", 0); whole("bi-car"); }, "#s-boss");
    await go("s-boss:chomp-again", () => { td.bossIntro("chomp", 1); whole("bi-car"); }, "#s-boss");
    await go("s-newcar:chomper", async () => { td.goHub(); td.newCar("chomper"); await wait(60); whole("nc-car"); }, "#s-newcar");
    await go("s-garage:chomper", async () => { document.getElementById("nc-drive").click(); td.goHub(); await hub("garage")(); await wait(200); whole("g-car"); }, "#s-garage");
    // 🚚 v1.50 the Coin Truck is the tallest car: won, on the Garage's stage with and without a pet, and as a mystery with its count
    await go("s-newcar:truck", async () => { td.goHub(); td.S.owned.push("coinTruck"); td.newCar("coinTruck"); await wait(60); whole("nc-car"); }, "#s-newcar");
    for (const pet of ["", "bunny"]) await go("s-garage:truck" + (pet && "-pet"), async () => { if (!pet) document.getElementById("nc-drive").click(); const had = td.S.pet; td.S.pet = pet; td.goHub(); await hub("garage")(); td.garage.open("coinTruck"); await wait(200); whole("g-car"); td.S.pet = had; }, "#s-garage");
    await go("s-garage:truck-mystery", async () => { const had = [td.S.owned, td.S.chase, td.S.car, td.S.rank]; Object.assign(td.S, { rank: Math.max(16, td.S.rank), owned: td.S.owned.filter(id => id !== "coinTruck"), car: "zippy", chase: { lvl: 20, best: 20, wins: 16, races: 40 } }); td.garage.open("coinTruck"); await wait(200); whole("g-car"); const says = document.getElementById("g-action").textContent, n = document.querySelector("#g-ups .g-way b")?.textContent; if (n !== "16 / 24") throw new Error("the card counts " + n); [td.S.owned, td.S.chase, td.S.car, td.S.rank] = had; if (says.trim() !== "Catch the Coin Truck ▶")
       throw new Error("the Garage says " + says); }, "#s-garage");
    [td.S.bosses, td.S.owned, td.S.ups, td.S.car] = JSON.parse(chompKeep); td.goHub();
    await go("s-lab:jungle", async () => { await hub("lab")(); await wait(60); const p = document.querySelector('#lab-list [data-info="jungleEngine"]'); if (!p) throw new Error("no jungle research in the Lab"); p.scrollIntoView({ block: "end" }); await wait(100); }, "#s-lab");
    await go("s-lab:top", async () => { await hub("lab")(); await wait(100); const h = document.querySelector("#lab-list .tier-head").getBoundingClientRect(), all = [document.getElementById("s-lab"), document.getElementById("lab-list"), document.getElementById("lab-list").parentElement]; if (all.some(e => e.scrollTop > 0)) throw new Error("the Lab opens scrolled down, its first row at " + Math.round(h.top)); }, "#s-lab");
    document.querySelector('#lab-list [data-info="jungleEngine"]')?.scrollIntoView({ block: "end" });
    await go("s-lab:sheet-jungle", async () => { document.querySelector('#lab-list [data-info="mudFlaps"] .pi').dispatchEvent(new MouseEvent("click", { bubbles: true })); await wait(60); }, "#lab-sheet");
    document.getElementById("ls-close").click();
    await go("s-preview:jungle", async () => { td.S.research = { ...td.S.research, mudTires: 0 }; td.S.world = "earth"; td.goHub(); td.show("s-tracks"); td.openPreview("jungle"); await wait(60); }, "#s-preview");
    // v1.29: five worlds open and the More worlds button (Cloud Kingdom at Rank 40 before its Sky Balloon), the other full bar
    await go("s-tracks:moreworlds", async () => { Object.assign(td.S, { rank: 40, world: "earth" }); td.S.research = { ...td.S.research, moonTires: 1, snorkel: 1, iceStuds: 1, shrinkRay: 1, skyBalloon: 0 }; td.goHub(); await wait(60); td.openTracks(); await wait(60);
      const bar = [...document.querySelectorAll("#world-bar button")]; if (bar.length !== 6 || bar.at(-1).dataset.peek === undefined) throw new Error("the world bar should hold five worlds and More worlds, got " + bar.length); }, "#s-tracks");
    await go("s-tracks:no3d", async () => { far(); td.goHub(); await wait(60); td.openTracks(); await wait(60);
      if ([...document.querySelectorAll("#world-bar button")].some(b => b.dataset.world === "toy" || b.dataset.peek !== undefined)) throw new Error("Toy Track World on the world bar with no 3D"); }, "#s-tracks");
    await go("s-garage:no3d", async () => { await hub("garage")(); await wait(60); document.getElementById("g-gridbtn").click(); await wait(60); const g = document.getElementById("g-grid"); g.scrollTop = g.scrollHeight; await wait(100);
      if ([...document.querySelectorAll(".gg-head")].some(h => /^Toy/.test(h.textContent))) throw new Error("Toy cars in the Garage with no 3D"); }, "#s-garage");
    document.getElementById("g-gridbtn").click();
    await go("s-lab:no3d", async () => { await hub("lab")(); await wait(60); if (document.querySelector('#lab-list [data-info="shrinkRay"]')) throw new Error("Toy research in the Lab with no 3D"); }, "#s-lab");
    await go("s-trophies:no3d", async () => { await hub("trophy")(); await wait(60); if (/Toy Track World/.test(document.getElementById("goals").textContent)) throw new Error("Toy goals with no 3D"); }, "#s-trophies");
    await go("s-rank:no3d", async () => { td.S.rank = 35; await hub("rank")(); await wait(60); if (!document.getElementById("rk-up").hidden) throw new Error("Rank up past 35 with no 3D"); topGauges(); }, "#s-rank");
    td.no3d(false);
    // 🏆 v1.28.2: the top rank with 3D on (Rank 40): every gauge full with a ✔, none counting toward a rank that cannot come
    await go("s-rank:top", async () => { td.S.rank = 50; await hub("rank")(); await wait(60); if (!document.getElementById("rk-up").hidden) throw new Error("Rank up past 50"); topGauges(); }, "#s-rank");   // v1.43: the cap is 50
    Object.assign(td.S, JSON.parse(keep)); td.goHub();
  }
  for (const s of ["s-pvend", "s-name", "s-rankup", "s-cupend", "s-log", "s-grownup", "s-reset", "s-rest", "s-update", "s-pause", "s-leave", "s-boss"]) await go(s, () => td.show(s));
  await go("s-result:pick", async () => { td.showResult({ place: 3, coins: 108, time: 40, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [2, 1, 0, 3, 4, 5] }); }, "#s-result");
  await go("s-result:done", async () => { document.querySelector('.chest[data-i="1"]').click(); await wait(900); }, "#s-result");
  // 🎁 v1.53 a gift with a surprise in it: the pick keeps its coins, the buttons wait for the card, Put it on! paints the car and goes back to the
  // result, and Later leaves the car alone. Then the card with the longest name, and with a car that is full of stickers
  {
    const S = td.S, $ = id => document.getElementById(id), was = JSON.stringify({ car: S.car, owned: S.owned, paints: S.paints, stickers: S.stickers, look: S.look, coins: S.coins, bestD: S.bestD, best: S.best, rank: S.rank, horns: S.horns, horn: S.horn }), top = el => { const r = el.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("button") === el; };
    const due = async () => { td.atTrack("sunny"); td.surpriseDue(); td.showResult({ place: 4, coins: 60, time: 43, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [2, 1, 3, 0, 4, 5] }); await wait(300); };
    await go("s-result:surprise", async () => { Object.assign(S, { rank: 1, car: "zippy", paints: ["stock"], stickers: ["none"], look: {} }); await due(); const c = document.querySelector(".chest"); if (!top(c)) throw new Error("the gift is not on top"); c.click(); await wait(150);
      if (!/🪙|You got/.test($("r-pick").textContent) || !$("r-btns").hidden) throw new Error("the buttons came before the surprise's card"); if (S.paints.length !== 2) throw new Error("the picked gift gave no paint"); }, "#s-result");
    await go("s-surprise", async () => { await wait(600); if ($("s-surprise").hidden || $("su-head").textContent !== "New paint!") throw new Error("no card for the paint in the gift"); }, "#s-surprise");
    await go("s-result:surprise-on", async () => { if (!top($("su-wear"))) throw new Error("Put it on! is not on top"); $("su-wear").click(); await wait(150); if ($("s-result").hidden || $("r-btns").hidden || !top($("btn-again"))) throw new Error("no way on after Put it on!"); if (S.look.zippy?.paint !== S.paints[1]) throw new Error("the paint is not on the car"); }, "#s-result");
    await go("s-surprise:sticker", async () => { await due(); document.querySelector(".chest").click(); await wait(1300); if ($("s-surprise").hidden || $("su-head").textContent !== "New car sticker!" || S.stickers.length !== 2) throw new Error("the second surprise is not a car sticker"); }, "#s-surprise");
    await go("s-result:surprise-ok", async () => { $("su-ok").click(); await wait(150); if ($("s-result").hidden || $("r-btns").hidden || S.look.zippy.stamps.length) throw new Error("Later put the sticker on, or did not go back"); }, "#s-result");
    await go("s-surprise:long", async () => { td.openSurprise([...td.SURPRISES].sort((a, b) => b.name.length - a.name.length)[0].id); await wait(60); }, "#s-surprise");
    await go("s-surprise:full", async () => { S.look.zippy = { paint: "blue", roof: "stock", wheels: "stock", stamps: Array.from({ length: 6 }, (_, i) => ({ k: "stars", x: -0.3 + i * 0.12, y: 0.5 })) }; td.openSurprise("one"); await wait(60); if (!$("su-wear").hidden) throw new Error("a car full of stickers offers one more"); }, "#s-surprise");
    // 📯 v1.56 a funny horn: from Rank 4 the gift holds one, Use it! puts it on the horn button, and the Garage's button opens the card to pick another
    const wears = (id, code) => $(id).innerHTML.includes(code), duck = "1f986", plain = "1f4ef";
    await go("s-surprise:horn", async () => { $("su-ok").click(); Object.assign(S, { rank: 4, horns: ["classic"], horn: "classic", owned: ["zippy"], car: "zippy" }); await due(); document.querySelector(".chest").click(); await wait(1300); if ($("s-surprise").hidden || $("su-head").textContent !== "New horn!" || S.horns.length !== 2 || !$("su-icon").hidden) throw new Error("no card for the horn in the gift"); }, "#s-surprise");
    await go("s-result:horn-on", async () => { if ($("su-wear").textContent !== "Use it!" || !top($("su-wear"))) throw new Error("Use it! is not on top"); $("su-wear").click(); await wait(150); if ($("s-result").hidden || !top($("btn-again")) || S.horn !== S.horns[1] || wears("btn-horn", plain)) throw new Error("the new horn is not on the horn button"); }, "#s-result");
    await go("s-garage:horn", async () => { Object.assign(S, { horns: ["classic"], horn: "classic" }); await hub("garage")(); await wait(150); if (!$("g-horn").hidden) throw new Error("a horn button with one horn"); Object.assign(S, { horns: ["classic", "duck", "elephant"], horn: "duck" }); await hub("garage")(); await wait(300); $("g-horn").scrollIntoView({ block: "nearest" }); if (!top($("g-horn")) || !wears("g-horn", duck)) throw new Error("the Garage's horn button is not on top with its duck"); }, "#s-garage");
    await go("s-horns", async () => { $("g-horn").click(); await wait(350); const b = [...document.querySelectorAll("#hn-grid [data-horn]")]; if ($("s-horns").hidden || b.length !== 3 || document.querySelectorAll("#hn-grid .far").length !== 8 || !b.every(top) || !top($("hn-ok"))) throw new Error("the horns are not all there to tap"); if (document.querySelector("#hn-grid .on")?.dataset.horn !== "duck") throw new Error("the picked horn is not marked"); }, "#s-horns");
    await go("s-horns:all", async () => { S.horns = [...S.horns, "cow", "train", "bell", "frog", "robot", "ship", "ufo", "ghost"]; document.querySelector('#hn-grid [data-horn="classic"]').click(); await wait(200); const b = [...document.querySelectorAll("#hn-grid [data-horn]")]; if (S.horn !== "classic" || !wears("btn-horn", plain) || b.length !== 11 || !b.every(top)) throw new Error("a tap did not pick the horn, or some of the 11 are off the card");
      for (const x of b) { const t = x.querySelector("b"), r = document.createRange(); r.selectNodeContents(t); if (r.getBoundingClientRect().width > x.clientWidth - 2) throw new Error(t.textContent + " is wider than its tile"); } }, "#s-horns");
    await go("s-garage:horn-back", async () => { $("hn-ok").click(); await wait(150); if ($("s-garage").hidden || !wears("g-horn", plain)) throw new Error("OK did not go back to the Garage with the picked horn"); }, "#s-garage");
    Object.assign(S, JSON.parse(was)); td.goHub(); $("su-ok").click(); td.goHub();
  }
  // 🎩 v1.60 a rival with a hat, as a child meets it: the card, the race with that hat in it, a lost one (the rival keeps it), a won one (New hat!, Put it on!), and the Garage's hats
  {
    const S = td.S, $ = id => document.getElementById(id), was = JSON.stringify({ hats: S.hats, hat: S.hat, dareLost: S.dareLost, car: S.car, owned: S.owned, pet: S.pet, pets: S.pets, horns: S.horns, horn: S.horn, coins: S.coins, best: S.best, bestD: S.bestD, rank: S.rank, wins: S.wins, races: S.races, history: S.history, gifts: S.gifts, book: S.book, rivalWeek: S.rivalWeek, mastery: S.mastery, stats: S.stats, days: S.days, dirt: S.dirt }), tips = localStorage.getItem("turbodash.tips");
    const top = el => { const r = el.getBoundingClientRect(); return !el.hidden && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("button") === el; }, D = { hat: "wizard", i: 4 }, farm = td.TRACKS.find(t => t.id === "farm");
    const end = async (standings, d = D) => { td.goHub(); td.atTrack("farm"); td.dareResult(d); td.showResult({ place: standings.indexOf(0) + 1, coins: 60, time: 43, behind: 0, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings }); await wait(300); };
    localStorage.setItem("turbodash.tips", JSON.stringify({ ...JSON.parse(tips || "{}"), horn: 1, traits: 1 }));
    await go("s-dare", async () => { Object.assign(S, { hats: [], hat: "", dareLost: 0, car: "zippy", owned: ["zippy"], pet: "" }); td.goHub(); await wait(60); td.dare(D); td.startRace(farm); await wait(120); if ($("s-dare").hidden || !top($("da-go")) || !/Snowball/.test($("da-say").textContent)) throw new Error("no card for the rival with a hat, or Race! is not on top"); }, "#s-dare");
    await go("race:dare", async () => { press($("da-go"), "Race!"); await wait(400); const r = td.race; if (!r || r.mode !== "race" || r.rivals[4].def.hat !== "wizard" || r.rivals.filter(c => c.def.hat).length !== 1) throw new Error("the race has no rival with the hat"); press($("btn-pause"), "⏸"); await wait(250); press($("btn-quit"), "🏠 Home"); await wait(300);
      td.startRace(farm); await wait(200); if (!$("s-dare").hidden) throw new Error("the same hat's card came twice"); press($("btn-pause"), "⏸"); await wait(250); press($("btn-quit"), "🏠 Home"); await wait(200); td.dare(null); }, "#s-hub");
    await go("s-dare:toy", async () => { const bed = td.TRACKS.find(t => t.id === "bedroom"); if (!td.toyView && !(await new Promise(ok => { td.startRace(bed); let n = 0; const iv = setInterval(() => { td.startRace(bed); if (td.toyView || ++n > 40) { clearInterval(iv); ok(!!td.toyView); } }, 250); }))) return;
      td.goHub(); td.atTrack("farm"); td.goHub(); await wait(100); td.dare(D); const was = td.race; td.startRace(bed); await wait(300); if ($("s-dare").hidden) throw new Error("no card before a 3D race"); if (td.race !== was) throw new Error("the card is over another engine, which stops the game when no race was ever set up in it");
      press($("da-go"), "Race!"); await wait(900); const r = td.race, t0 = r.t; if (r.track.id !== "bedroom" || r.rivals[4].def.hat !== "wizard") throw new Error("the 3D race did not start with the hat"); await wait(300); if (!(td.race.t > t0)) throw new Error("the 3D race stands still after the card");
      press($("btn-pause"), "⏸"); await wait(250); press($("btn-quit"), "🏠 Home"); await wait(300); td.dare(null); }, "#s-hub");
    await go("s-result:dare-lost", async () => { await end([5, 1, 2, 0, 3, 4]); if ($("r-dare").hidden || !$("r-rival").hidden || !/Snowball keeps/.test($("r-dare-say").textContent) || S.hats.length || S.dareLost !== 1) throw new Error("a lost hat is not told, or was won"); if (!top(document.querySelector(".chest"))) throw new Error("the gift is not on top"); }, "#s-result");
    await go("s-result:dare-lost-end", async () => { document.querySelector(".chest").click(); await wait(1300); if (!$("s-surprise").hidden) { $("su-ok").click(); await wait(150); } if (!top($("btn-again"))) throw new Error("Again is not on top"); }, "#s-result");
    await go("s-surprise:hat", async () => { await end([1, 2, 0, 5, 3, 4]); if (!$("r-dare").hidden || S.hats.join() !== "wizard") throw new Error("the hat was not won"); document.querySelector(".chest").click(); await wait(1300); if ($("s-surprise").hidden || $("su-head").textContent !== "New hat!" || !$("su-icon").hidden || S.hat) throw new Error("no card for the hat"); }, "#s-surprise");
    await go("s-result:hat-on", async () => { if (!top($("su-wear"))) throw new Error("Put it on! is not on top"); $("su-wear").click(); await wait(150); if ($("s-result").hidden || !top($("btn-again")) || S.hat !== "wizard") throw new Error("the hat is not on, or no way on"); }, "#s-result");
    await go("s-garage:hat", async () => { Object.assign(S, { hats: [], hat: "", horns: ["classic", "duck"], horn: "duck" }); await hub("garage")(); await wait(150); if (!$("g-hat").hidden) throw new Error("a hat button with no hat"); Object.assign(S, { hats: ["party", "cowboy"], hat: "party" }); await hub("garage")(); await wait(300); $("g-hat").scrollIntoView({ block: "nearest" }); for (const id of ["g-hat", "g-horn", "g-action"]) if (!top($(id))) throw new Error(`${id} is covered with a hat and a horn`); }, "#s-garage");
    await go("s-hats", async () => { press($("g-hat"), "the hat button"); await wait(350); const b = [...document.querySelectorAll("#ht-grid [data-hat]")]; if ($("s-hats").hidden || b.length !== 2 || document.querySelectorAll("#ht-grid .far").length !== td.HATS.length - 2 || !b.every(top) || !top($("ht-ok")) || document.querySelector("#ht-grid .on")?.dataset.hat !== "party") throw new Error("the hats are not all there to tap"); }, "#s-hats");
    await go("s-hats:all", async () => { S.hats = td.HATS.map(h => h.id); document.querySelector('#ht-grid [data-hat="party"]').click(); await wait(200); if (S.hat) throw new Error("a tap on the hat worn did not take it off"); const b = [...document.querySelectorAll("#ht-grid [data-hat]")]; if (b.length !== td.HATS.length || !b.every(top) || !top($("ht-ok"))) throw new Error("some hats are off the card"); { const c = $("ht-grid").parentElement; if (c.scrollHeight > c.clientHeight + 1) throw new Error("the hats card scrolls"); } b[13].click(); await wait(100); if (S.hat !== "wizard") throw new Error("a tap did not put the hat on"); }, "#s-hats");
    await go("s-garage:hat-back", async () => { $("ht-ok").click(); await wait(200); if ($("s-garage").hidden) throw new Error("OK did not go back to the Garage"); }, "#s-garage");
    td.dare(null); td.dareResult(null); Object.assign(S, JSON.parse(was)); if (tips === null) localStorage.removeItem("turbodash.tips"); else localStorage.setItem("turbodash.tips", tips); td.goHub();
  }
  // v1.61 a crazy race as a child meets it: every card, the race with the twist in it (once per race), Not now (the plain race), and the result
  {
    const S = td.S, $ = id => document.getElementById(id), was = JSON.stringify({ crazy: S.crazy, seen: S.seen, museum: S.museum, lastTrack: S.lastTrack, hats: S.hats, car: S.car, owned: S.owned, pet: S.pet, coins: S.coins, best: S.best, bestD: S.bestD, rank: S.rank, wins: S.wins, races: S.races, history: S.history, gifts: S.gifts, book: S.book, rivalWeek: S.rivalWeek, mastery: S.mastery, stats: S.stats, days: S.days, dirt: S.dirt, diff: S.diff }), tips = localStorage.getItem("turbodash.tips");
    const top = el => { const r = el.getBoundingClientRect(); return !el.hidden && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("button") === el; }, farm = td.TRACKS.find(t => t.id === "farm"), leave = async () => { press($("btn-pause"), "⏸"); await wait(250); press($("btn-quit"), "🏠 Home"); await wait(300); };
    localStorage.setItem("turbodash.tips", JSON.stringify({ ...JSON.parse(tips || "{}"), horn: 1, traits: 1 }));
    Object.assign(S, { car: "zippy", owned: ["zippy"], pet: "", dirt: {} }); td.goHub(); await wait(60);
    for (const id of [...td.TWISTS.filter(q => !["stars", "bubbles", "balls", "blocks", "pillows", "balloons", "rainbows", "eggs", "vines"].includes(q.id)).map(q => q.id), "giant+turbo"]) await go("s-crazy:" + id, async () => { td.goHub(); td.crazy(id); td.startRace(farm); await wait(120); if ($("s-crazy").hidden || !top($("cz-go")) || !top($("cz-no")) || !$("cz-name").textContent || !$("cz-say").textContent) throw new Error("no card for the twist, or one of its buttons is not on top"); }, "#s-crazy");
    const crater = td.TRACKS.find(t => t.id === "crater");   // 🌙 v1.62 the same on the Moon, whose Star road lies in its race and not on the plain road
    for (const id of ["stars", "giant+turbo"]) await go("s-crazy:moon-" + id, async () => { td.goHub(); td.crazy(id); td.startRace(crater); await wait(120); if ($("s-crazy").hidden || !top($("cz-go")) || !top($("cz-no")) || !$("cz-name").textContent || !$("cz-say").textContent) throw new Error("no card for the twist, or one of its buttons is not on top"); }, "#s-crazy");
    // 🌊❄️ v1.63 Deep Blue and Glacier Rink: a card with their own twist on it, and that twist in the race
    for (const [id, two, on, has, least] of [["bubbles", "tiny+bubbles", "kelp", s => s.ventTop, 22], ["balls", "moon+balls", "frozenlake", s => s.ball, 30]]) { const t = td.TRACKS.find(q => q.id === on);
      await go("s-crazy:" + two, async () => { td.goHub(); td.crazy(two); td.startRace(t); await wait(120); if ($("s-crazy").hidden || !top($("cz-go")) || !top($("cz-no")) || !$("cz-name").textContent || !$("cz-say").textContent) throw new Error("no card for the twist, or one of its buttons is not on top"); }, "#s-crazy");
      await go("race:crazy-" + id, async () => { td.goHub(); td.crazy(id); td.startRace(t); await wait(120); press($("cz-go"), "Race!"); await wait(400); const k = td.race.T.segs.filter(has).length; if (td.race.crazy?.id !== id || k < least) throw new Error(`${k} of its things on the road of ${id}`); await leave(); }, "#s-hub"); }
    // 🧸 v1.64 Toy Track World, on the 3D engine
    if (!DEVICE.no3d) { const t = td.TRACKS.find(q => q.id === "kitchen");
      for (const id of ["blocks", "pillows", "tiny+blocks"]) await go("s-crazy:toy-" + id, async () => { td.goHub(); td.crazy(id); td.startRace(t); for (let i = 1; i < 60 && $("s-crazy").hidden; i++) { await wait(100); if (i % 15 === 0 && $("s-crazy").hidden) td.startRace(t); } if ($("s-crazy").hidden || !top($("cz-go")) || !top($("cz-no")) || !$("cz-name").textContent || !$("cz-say").textContent) throw new Error("no card for the twist, or one of its buttons is not on top"); }, "#s-crazy");
      await go("race:crazy-blocks", async () => { td.goHub(); td.crazy("giant+blocks"); td.startRace(t); await wait(120); press($("cz-go"), "Race!"); await wait(500); if (td.race.crazy?.id !== "giant+blocks" || td.race.rivalSize < 1.5 || !(td.race.T.blocks?.length >= 48)) throw new Error("the 3D race has no twist"); await leave(); }, "#s-hub"); }
    // 🎪 v1.71 a 3D road in an Earth road's look: the longest words, the land that stands around it, and the plain race after it back in its own world
    if (!DEVICE.no3d) { const t = td.TRACKS.find(q => q.id === "bedtime"), open = async (id, track) => { td.goHub(); td.crazy(id); td.startRace(track); for (let i = 1; i < 60 && $("s-crazy").hidden; i++) { await wait(100); if (i % 15 === 0 && $("s-crazy").hidden) td.startRace(track); } };
      for (const [id, track] of [["likecaves+tiny+pillows", "kitchen"], ["likehaunted+tiny+rainbows", "windy"], ["likecaves+tiny+vines", "vines"]]) await go("s-crazy:" + id, async () => { await open(id, td.TRACKS.find(q => q.id === track)); if ($("s-crazy").hidden || !top($("cz-go")) || !top($("cz-no")) || $("cz-say").textContent.split(/, | and /).length !== 3) throw new Error("no card for a dressed 3D road, or one of its buttons is not on top"); }, "#s-crazy");
      await go("race:crazy-toylook", async () => { await open("likecandy+giant+blocks", t); press($("cz-go"), "Race!"); await wait(600); const v = td.race.view, r = v.room?.userData; if (td.race.track.id !== "bedtime" || !r?.cut?.some(q => q.im.count > 10 && q.im.parent) || v.night || td.race.rivalSize < 1.5 || !(td.race.T.blocks?.length >= 40)) throw new Error("the bedtime road is not in Candy Land by day, or lost its twists"); await leave();
        td.crazy(null); S.gifts.quiet = 0; td.startRace(t); await wait(700); if (td.race.crazy || td.race.view.room.userData.cut || !td.race.view.night) throw new Error("the plain race after it is not in its own room at night"); await leave(); }, "#s-hub"); }
    // ☁️ v1.65 Cloud Kingdom
    if (!DEVICE.no3d) { const t = td.TRACKS.find(q => q.id === "windy"), open = async id => { td.goHub(); td.crazy(id); td.startRace(t); for (let i = 1; i < 60 && $("s-crazy").hidden; i++) { await wait(100); if (i % 15 === 0 && $("s-crazy").hidden) td.startRace(t); } };
      for (const id of ["balloons", "rainbows", "giant+rainbows"]) await go("s-crazy:cloud-" + id, async () => { await open(id); if ($("s-crazy").hidden || !top($("cz-go")) || !top($("cz-no")) || !$("cz-name").textContent || !$("cz-say").textContent) throw new Error("no card for the twist, or one of its buttons is not on top"); }, "#s-crazy");
      await go("race:crazy-balloons", async () => { await open("balloons"); press($("cz-go"), "Race!"); await wait(500); if (td.race.crazy?.id !== "balloons" || !(td.race.T.blocks?.length >= 42)) throw new Error("the sky race has no balloons"); await leave(); }, "#s-hub"); }
    // 🌴 v1.66 Dino Jungle
    if (!DEVICE.no3d) { const t = td.TRACKS.find(q => q.id === "stampede"), open = async id => { td.goHub(); td.crazy(id); td.startRace(t); for (let i = 1; i < 60 && $("s-crazy").hidden; i++) { await wait(100); if (i % 15 === 0 && $("s-crazy").hidden) td.startRace(t); } };
      for (const id of ["eggs", "vines", "giant+vines"]) await go("s-crazy:jungle-" + id, async () => { await open(id); if ($("s-crazy").hidden || !top($("cz-go")) || !top($("cz-no")) || !$("cz-name").textContent || !$("cz-say").textContent) throw new Error("no card for the twist, or one of its buttons is not on top"); }, "#s-crazy");
      await go("race:crazy-eggs", async () => { await open("eggs"); press($("cz-go"), "Race!"); await wait(500); if (td.race.crazy?.id !== "eggs" || !(td.race.T.blocks?.length >= 20)) throw new Error("the jungle race has no eggs"); await leave(); }, "#s-hub"); }
    await go("race:crazy-stars", async () => { td.goHub(); td.crazy("stars"); td.startRace(crater); await wait(120); press($("cz-go"), "Race!"); await wait(400); if (td.race.crazy?.id !== "stars" || td.race.T.segs.filter(s => s.star != null).length < 25) throw new Error("the Star road has no stars"); await leave(); }, "#s-hub");
    await go("race:crazy", async () => { td.goHub(); td.crazy("giant"); td.startRace(farm); await wait(120); press($("cz-go"), "Race!"); await wait(400); if (td.race.crazy?.id !== "giant" || td.race.rivalSize < 1.5) throw new Error("the race has no twist"); await leave();
      td.startRace(farm); await wait(200); if (!$("s-crazy").hidden || td.race.crazy?.id !== "giant") throw new Error("the card came twice for one race, or the twist is gone"); await leave(); }, "#s-hub");
    for (const [id, on] of [["moon+pads+tiny", "farm"], ["moon+tiny+balls", "frozenlake"]]) { const t = td.TRACKS.find(q => q.id === on);   // v1.67 three at once, with the longest words there are, and all of it in the race
      await go("s-crazy:" + id, async () => { td.goHub(); td.crazy(id); td.startRace(t); await wait(120); if ($("s-crazy").hidden || !top($("cz-go")) || !top($("cz-no")) || $("cz-say").textContent.split(/, | and /).length !== 3) throw new Error("no card for three at once, or one of its buttons is not on top"); }, "#s-crazy");
      await go("race:crazy-" + id, async () => { td.goHub(); td.crazy(id); td.startRace(t); await wait(120); press($("cz-go"), "Race!"); await wait(400); const r = td.race, k = r.T.segs.filter(on === "farm" ? s => s.boost !== null : s => s.ball).length; if (r.crazy?.id !== id || r.rivalSize > 0.9 || !(r.phys.gravity < 0.5) || k < 30) throw new Error("one of the three is not in the race"); await leave(); }, "#s-hub"); }
    for (const id of ["likenight", "likefactory", "likecaves+giant"]) await go("s-crazy:" + id, async () => { td.goHub(); td.crazy(id); td.startRace(farm); await wait(120); if ($("s-crazy").hidden || !top($("cz-go")) || !top($("cz-no")) || !$("cz-say").textContent) throw new Error("no card for a dress-up race, or one of its buttons is not on top"); }, "#s-crazy");   // v1.69 the longest words there are
    await go("race:crazy-likespace", async () => { td.goHub(); td.crazy("likespace+giant"); td.startRace(farm); await wait(120); press($("cz-go"), "Race!"); await wait(400); const r = td.race; if (r.track.id !== "farm" || !r.T.theme.stars || r.rivalSize < 1.5 || S.lastTrack !== "farm") throw new Error("the farm road does not look like Space Road"); await leave(); td.crazy(null); }, "#s-hub");
    for (const [id, track] of [["likecaves+pads+tiny", "crater"], ["likehaunted+pads+tiny", "kelp"], ["likecaves+balls", "frozenlake"]]) await go("s-crazy:" + id + "-" + track, async () => { td.goHub(); td.crazy(id); td.startRace(td.TRACKS.find(t => t.id === track)); await wait(120); if ($("s-crazy").hidden || !top($("cz-go")) || !top($("cz-no")) || !$("cz-say").textContent) throw new Error("no card for a dress-up race off Earth, or one of its buttons is not on top"); }, "#s-crazy");   // v1.70 the longest words
    await go("race:crazy-moonlook", async () => { const crater = td.TRACKS.find(t => t.id === "crater"); td.goHub(); td.crazy("likecandy+giant+stars"); td.startRace(crater); await wait(120); press($("cz-go"), "Race!"); await wait(400); const r = td.race, p = $("btn-pause").getBoundingClientRect(); if (r.track.id !== "crater" || r.T.theme.stars || !r.phys.gaps || r.rivalSize < 1.5 || !r.T.segs.some(s => s.star != null) || !r.T.segs.some(s => s.gap)) throw new Error("the Moon road in Candy Land lost its look, its gaps or its twists"); if (innerWidth >= 700 && innerHeight >= 560 && Math.min(p.width, p.height) < 60) throw new Error("the pause button is small on a tablet"); await leave(); td.crazy(null); }, "#s-hub");
    await go("race:crazy-no", async () => { td.crazy("moon"); S.gifts.quiet = 9; td.startRace(farm); await wait(120); press($("cz-no"), "Not now"); await wait(400); if (!$("s-crazy").hidden || td.race.crazy || td.race.phys.gravity !== 1 || S.gifts.quiet !== 0) throw new Error("Not now did not start the plain race"); await leave(); }, "#s-hub");
    await go("race:crazy-own", async () => { // by the rules, from the save alone
      td.crazy(null); Object.assign(S, { rank: 8, hats: td.HATS.map(h => h.id), crazy: { n: 0, met: [] }, diff: "normal", bestD: { ...S.bestD, "farm:normal": 1 }, book: { got: [...new Set([...S.book.got, ...TREASURES.map(q => treasureSticker(q.id))])], fresh: [] } }); S.gifts = { n: newCount(S), quiet: 9 };
      td.startRace(farm); await wait(120); if ($("s-crazy").hidden) throw new Error("no crazy race comes by itself"); press($("cz-go"), "Race!"); await wait(300); if (!td.race.crazy) throw new Error("its race has no twist"); await leave(); }, "#s-hub");
    await go("s-result:crazy", async () => { S.crazy = { n: 0, met: [] }; td.atTrack("farm"); td.crazyResult("coins"); S.mastery["farm:" + S.diff] = 5; td.showResult({ place: 1, coins: 300, time: 43, behind: 0, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [0, 1, 2, 3, 4, 5] }); await wait(300); if (S.crazy.n !== 1 || S.crazy.met[0] !== "coins:farm" || !/Crazy driving/.test($("r-sub").textContent)) throw new Error("a won crazy race is not told or not kept"); if (!top(document.querySelector(".chest"))) throw new Error("the gift is not on top"); document.querySelector(".chest").click(); await wait(1300); if (!$("s-surprise").hidden) { $("su-ok").click(); await wait(150); } if (!top($("btn-again"))) throw new Error("Again is not on top"); }, "#s-result");
    td.crazy(null); td.crazyResult(null); Object.assign(S, JSON.parse(was)); if (tips === null) localStorage.removeItem("turbodash.tips"); else localStorage.setItem("turbodash.tips", tips); td.goHub();
  }
  // 🐢 v1.54 the ways out after lost races, each reached as a child does (the gift, then the button): a track already won, the same track on Easy with the
  // 🔧 button (the widest row), a first loss with neither, and a win. Then Easier starts that race, and 🔧 opens the Garage on the player's car
  {
    const S = td.S, $ = id => document.getElementById(id), keys = ["car", "owned", "ups", "coins", "bestD", "best", "history", "diff", "world", "rank", "gifts", "paints", "stickers", "opened", "mastery", "lastTrack", "races", "wins", "dirt", "sparkle", "days", "stats", "seen", "rivalWeek"], was = JSON.stringify(Object.fromEntries(keys.map(k => [k, S[k]])));
    const top = el => { const r = el.getBoundingClientRect(); return !el.hidden && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("button") === el; }, lost = { d: "2027-01-01", t: "desert", df: "normal", p: 4, c: 10 };
    const end = async (track, place, o) => { Object.assign(S, { car: "zippy", owned: ["zippy"], ups: { zippy: { engine: 0, turbo: 0, tires: 0, magnet: 0 } }, diff: "normal", world: "earth", rank: 2, coins: 0, bestD: { "sunny:normal": 1 }, opened: { desert: 1 }, history: [lost] }, o); if (o.poor) S.ups.zippy = { engine: 5, turbo: 5, tires: 5, magnet: 0 };
      td.atTrack(track); await res(place); };
    const res = async place => { td.showResult({ place: place, behind: place > 1 ? 2.4 : 0, coins: 60, time: 43, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [2, 1, 3, 0, 4, 5] }); S.gifts.quiet = 0; if (!$("btn-way").hidden || !$("btn-faster").hidden) throw new Error("the ways out show before the gift is picked");
      const c = document.querySelector(".chest"); await wait(300); if (!top(c)) throw new Error("the gift is not on top"); c.click(); await wait(2200); if (!$("s-surprise").hidden) { $("su-ok").click(); await wait(100); } };
    await go("s-result:way", async () => { await end("desert", 5, { poor: 1 }); if (!top($("btn-way")) || !$("btn-next").hidden || !$("btn-faster").hidden) throw new Error("no Easier button in the place of Next, or a 🔧 with no coins"); if (!$("way-diff").hidden) throw new Error("a track on the same level wears a level's mark"); }, "#s-result");
    await go("s-result:way-easy", async () => { await end("sunny", 5, { coins: 5000, bestD: {} }); for (const b of ["btn-again", "btn-faster", "btn-way", "btn-home"]) if (!top($(b))) throw new Error(b + " is not on top"); if ($("way-diff").hidden) throw new Error("Easy on the same track has no mark"); if (/faster/.test($("r-sub").textContent)) throw new Error("the words say a faster car, and the green button Easier"); }, "#s-result");
    await go("s-result:way-race", async () => { $("btn-way").click(); await wait(400); if (td.race.track.id !== "sunny" || td.race.diff.id !== "easy" || S.diff !== "normal") throw new Error(`Easier went to ${td.race.track.id} on ${td.race.diff.id}, and the player's level is ${S.diff}`); });
    // 🔑 v1.54.1 that Easy race won, which opens nothing: the green button goes on to Normal, a line says what that opens, and so does the lock on the list
    await go("s-result:way-won", async () => { Object.assign(S, { bestD: {}, best: {}, opened: {}, mastery: {}, rank: 1 }); td.startRace(td.TRACKS.find(t => t.id === "sunny")); await wait(200); await res(1); if (!top($("btn-way")) || !$("btn-next").hidden || !$("btn-faster").hidden) throw new Error("no way on after a win on Easy");
      if ($("way-text").textContent !== "Normal ▶" || $("way-diff").hidden || $("r-unlock").hidden || !/Normal/.test($("r-unlock").textContent)) throw new Error("the card does not say Normal: " + $("way-text").textContent + ", " + $("r-unlock").textContent); }, "#s-result");
    await go("s-tracks:way", async () => { td.goHub(); await wait(60); if ($("next-plate").hidden || !/on Normal/.test($("np-text").textContent)) throw new Error("Main Street's sign does not say on Normal: " + $("np-text").textContent); document.querySelector('[data-go="race"]').dispatchEvent(new MouseEvent("click", { bubbles: true })); await wait(100); if (!$("s-rival").hidden) $("rw-ok").click(); await wait(100); document.querySelector('[data-rtab="race"]')?.click(); await wait(100);
      const l = [...document.querySelectorAll("#track-list .track-card.locked small.need")]; if (!l.length || !l.some(e => / on /.test(e.textContent) && e.querySelectorAll(".tc-need").length === 2)) throw new Error("the lock does not show 🚗 Normal: " + l.map(e => e.textContent).join(" | ")); }, "#s-tracks");
    await go("s-result:way-on", async () => { Object.assign(S, { bestD: {}, best: {}, opened: {}, mastery: {} }); td.atTrack("sunny"); S.diff = "easy"; await res(1); S.diff = "normal"; if ($("btn-way").hidden) throw new Error("no way on"); $("btn-way").click(); await wait(400); if (td.race.track.id !== "sunny" || td.race.diff.id !== "normal") throw new Error(`Normal went to ${td.race.track.id} on ${td.race.diff.id}`); });
    // 🏁 v1.58 how close a lost race was: a medal and the road on one row with the rival's line under them, a 5th place with the road alone, a tap plays it again, a win has none
    const near = (place, behind, standings) => { td.atTrack("desert"); td.showResult({ place, behind, coins: 60, time: 43, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings }); $("r-replay").hidden = false; }, gapTop = () => { const r = $("r-gap").getBoundingClientRect(); return r.width > 150 && Math.abs(r.width / r.height - 460 / 96) < 0.15 && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === $("r-gap"); };
    await go("s-result:gap", async () => { S.sparkle = "2027-01-01"; near(2, 0.6, [1, 0, 2, 3, 4, 5]); td.rivalRow({ up: true, name: "Snowball", i: 4, bonus: 1250 }); await wait(1100); if ($("r-gap").hidden || $("r-trophy").hidden || !gapTop()) throw new Error("no road beside the medal, or it is squeezed or covered: " + $("r-gap").getBoundingClientRect().width); if (!/^So close/.test($("r-sub").textContent)) throw new Error("a close race does not say so: " + $("r-sub").textContent); }, "#s-result");
    await go("s-result:gap-far", async () => { near(5, 3, [1, 2, 3, 4, 0, 5]); await wait(1100); for (let k = 0; k < 40 && !$("toast").hidden; k++) await wait(100);   // the car wash's bonus line from the race before lies over it for 2.6 s on a short phone
      if ($("r-gap").hidden || !$("r-trophy").hidden || /close/i.test($("r-title").textContent + $("r-sub").textContent)) throw new Error("a far race has no road, or says close: " + $("r-title").textContent);
      if (!gapTop()) { const q = $("r-gap").getBoundingClientRect(), e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); throw new Error("the road is squeezed or under " + (e?.id || e?.className) + " " + e?.textContent.slice(0, 40)); }
      const at = () => { const d = $("r-gap").getContext("2d").getImageData(0, 48, 460, 1).data; for (let x = 0; x < 460; x++) if (d[x * 4] > 240 && d[x * 4 + 1] > 200 && d[x * 4 + 2] < 60) return x; return -1; }, far = at();   // the left edge of the car's gold ring
      near(3, 0.5, [1, 2, 0, 3, 4, 5]); await wait(1100); const rest = at(); if (!(far >= 0 && rest > far + 100)) throw new Error("a closer race does not stand closer: " + far + ", " + rest);
      $("r-gap").click(); await wait(40); if (at() >= rest) throw new Error("a tap does not play it again"); await wait(1200); if (at() !== rest) throw new Error("the car did not come back to its place"); }, "#s-result");
    await go("s-result:gap-none", async () => { near(1, 0, [0, 1, 2, 3, 4, 5]); await wait(200); if (!$("r-gap").hidden || $("r-trophy").hidden) throw new Error("a win shows the road"); }, "#s-result");
    await go("s-result:way-none", async () => { await end("desert", 5, { history: [], poor: 1 }); if (!$("btn-way").hidden || !$("btn-faster").hidden || !top($("btn-again"))) throw new Error("a way out after one loss"); }, "#s-result");
    await go("s-garage:way", async () => { await end("desert", 5, { coins: 5000 }); if (!top($("btn-faster"))) throw new Error("no 🔧 button with coins for an upgrade"); if (/faster/.test($("r-sub").textContent) !== $("btn-way").hidden) throw new Error("the words and the green button disagree"); $("btn-faster").click(); await wait(200); if ($("tr-ok") && !$("s-traits").hidden) { $("tr-ok").click(); await wait(100); } if ($("s-garage").hidden || td.garage.carId() !== "zippy" || !top(document.querySelector('#g-ups [data-buy="engine"]'))) throw new Error("🔧 does not open the Garage on the car's upgrades"); });
    Object.assign(S, JSON.parse(was)); td.goHub();
  }
  // 🔰 v1.55 a new player's way through: a name with no typing, RACE! in view, the track to win in the one gold frame, a lock that leads to Racer Rank, bars that
  // lead to where they are filled, and the hand at the first power-up. Every tap is on a thing on screen and on top.
  {
    const S = td.S, $ = id => document.getElementById(id), was = JSON.stringify(S), at = () => document.querySelector(".screen:not([hidden])")?.id, tips0 = localStorage.getItem("turbodash.tips");
    const top = el => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, on = document.elementFromPoint(x, y); return r.width > 0 && !!on && (el === on || el.contains(on)); };
    const press = async (el, what) => { if (!el) throw new Error("no " + what); el.scrollIntoView({ inline: "center", block: "nearest" }); await wait(60); if (!top(el)) throw new Error(what + " is not on screen and on top"); el.dispatchEvent(new MouseEvent("click", { bubbles: true })); await wait(100); };
    const fresh = (o = {}) => Object.assign(S, { rank: 1, wins: 0, races: 0, owned: ["zippy"], car: "zippy", ups: { zippy: { engine: 0, turbo: 0, tires: 0, magnet: 0 } }, world: "earth", diff: "normal", best: {}, bestD: {}, opened: {}, mastery: {}, research: {}, cups: {}, bosses: {}, claimed: [] }, o);
    const tracks = async () => { td.goHub(); await wait(60); document.querySelector('[data-go="race"]').dispatchEvent(new MouseEvent("click", { bubbles: true })); await wait(80); if (at() === "s-rival") { $("rw-ok").click(); await wait(80); } if (at() !== "s-tracks") throw new Error("the track list did not open, but " + at()); document.querySelector('[data-rtab="races"]').click(); await wait(60); };
    const lock = async (el, what, words) => { await press(el, what); await wait(420); if (at() !== "s-rank" || !$("rk-next").textContent.includes(words)) throw new Error(`${what} leads to ${at()}, which says ${$("rk-next").textContent}`); };
    await go("s-name:pick", async () => { S.name = ""; td.askName(); await wait(350); if (!$("name-ok").disabled || document.activeElement === $("name-in")) throw new Error("OK with no name, or the keyboard over the names");
      const all = [...document.querySelectorAll("[data-nick]")]; if (all.length < 4) throw new Error("no names to tap"); for (const b of all) { if (!top(b)) throw new Error("the name " + b.dataset.nick + " is not on screen"); b.click(); if ($("name-in").value !== b.dataset.nick || !b.classList.contains("on") || document.querySelectorAll("[data-nick].on").length !== 1) throw new Error(b.dataset.nick + " is not picked"); }
      if ($("name-ok").disabled || !top($("name-ok"))) throw new Error("a picked name does not open OK"); }, "#s-name");
    S.name = JSON.parse(was).name;
    await go("s-hub:race", async () => { fresh(); td.firstHub(); await wait(150); const r = document.querySelector('[data-go="race"]').getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth) throw new Error(`RACE! is off the first Main Street (${Math.round(r.left)} to ${Math.round(r.right)} of ${innerWidth})`);
      const left = [...document.querySelectorAll("#town .tbadge")].some(b => b.style.display !== "none" && b.getBoundingClientRect().right < 0); if ($("town-l-dot").hidden === left) throw new Error("the ◀ and the marks off to the left disagree"); }, "#s-hub");
    await go("s-tracks:goal", async () => { fresh(); forgetTip("kinds"); await tracks(); const g = [...document.querySelectorAll("#track-list .goal-card")]; td.goHub(); await wait(60); const sign = $("np-text").textContent; await tracks();
      if (g.length !== 1 || g[0].classList.contains("locked") || !sign.includes(g[0].querySelector(".tc-name").textContent)) throw new Error(`the sign says ${sign}, the gold frame is on ${g.map(e => e.textContent).join(" | ")}`);
      const gold = getComputedStyle(document.querySelector("#track-list .goal-card")).borderTopColor; if ([...document.querySelectorAll("#track-list .track-card:not(.goal-card)")].some(e => getComputedStyle(e).borderTopColor === gold)) throw new Error("another card wears the gold frame too");
      if (document.querySelector("#track-list .tc-kind")) throw new Error("the kind badges show before their card"); if ([...document.querySelectorAll("#track-list .tc-prize")].some(e => !e.textContent.includes("+"))) throw new Error("a prize reads as a price"); }, "#s-tracks");
    await go("s-rank:lock", async () => { fresh(); await tracks(); await lock(document.querySelector('[data-diff="hard"]') || document.querySelector("#diff-bar .locked"), "the Hard button", "Rank 3 opens"); $("s-rank").querySelector("[data-back]").click(); await wait(80); if (at() !== "s-tracks") throw new Error("◀ goes to " + at());
      td.goHub(); await wait(60); await lock(document.querySelector('[data-go="missions"]'), "the Missions board", "Missions. Fill the bars for Rank 2 first"); }, "#s-rank");
    await go("s-rank:bars", async () => { for (const [id, to] of [["wins", "s-tracks"], ["trophies", "s-trophies"], ["garage", "s-garage"]]) { fresh(); td.goHub(); await wait(60); $("rank-pill").click(); await wait(80); const bars = [...document.querySelectorAll("#fronts [data-front]")]; if (bars.length !== 3 || bars.some(b => /0 \/ 0/.test(b.textContent))) throw new Error("a bar with nothing to fill shows");
        await press(bars.find(b => b.dataset.front === id), "the bar " + id); if (at() === "s-rival") { $("rw-ok").click(); await wait(80); } if (at() === "s-traits") { $("tr-ok").click(); await wait(80); } if (at() !== to) throw new Error(`the bar ${id} goes to ${at()}`); }
      fresh({ rank: 5 }); td.goHub(); await wait(60); $("rank-pill").click(); await wait(80); await press(document.querySelector('#fronts [data-front="research"]'), "the bar research"); if (at() !== "s-lab") throw new Error("the bar research goes to " + at());
      fresh(); td.goHub(); await wait(60); $("rank-pill").click(); await wait(80); await press($("rk-hint"), "the hint"); if (at() === "s-rank") throw new Error("the hint goes nowhere"); td.goHub(); await wait(60); $("rank-pill").click(); await wait(80); }, "#s-rank");
    await go("race:power", async () => { fresh({ races: 3 }); S.stats = { ...S.stats, powers: 0 }; localStorage.setItem("turbodash.tips", JSON.stringify({ horn: 1 })); td.startRace(td.TRACKS.find(t => t.id === "sunny")); await wait(200); const r = td.race; r.state = "race"; await wait(100); if (!$("ct-p").hidden && !$("coach-tips").hidden) throw new Error("the hand shows with no power-up");
      r.power = "turbo"; r.hooks.onPower("turbo"); await wait(200); const h = $("ct-p").getBoundingClientRect(), b = $("btn-power").getBoundingClientRect(); if ($("coach-tips").hidden || $("ct-p").hidden || !h.width) throw new Error("no hand at the first power-up"); if (Math.abs(h.left + h.width / 2 - b.left - b.width / 2) > 6 || h.bottom > b.top + 12) throw new Error("the hand is not over the button"); if (!$("ct-say").querySelector(".pow")) throw new Error("the picture in the words has no ground of its own"); if (!/to use it/.test($("ct-say").textContent)) throw new Error("the words say " + $("ct-say").textContent);
      if (!top($("btn-power"))) throw new Error("the power-up button is covered"); r.usePower(); await wait(200); if (!$("coach-tips").hidden) throw new Error("the hand stays after the tap"); r.power = "coins"; r.hooks.onPower("coins"); await wait(200); if (!$("coach-tips").hidden) throw new Error("the hand comes twice"); }, "#controls");
    if (!only || only.includes("race:power")) { $("btn-pause").click(); await wait(80); $("btn-quit").click(); await wait(80); }
    if (tips0) localStorage.setItem("turbodash.tips", tips0); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, JSON.parse(was)); td.goHub();
  }
  await go("s-result:rival", async () => { td.showResult({ place: 1, coins: 108, time: 40, stats: { stunts: 1, turbos: 1, bams: 0, powers: 0, pads: 0, rings: 0, pearls: 0, drifts: 0, loops: 0 }, standings: [0, 1, 2, 3, 4, 5] }); td.rivalRow({ up: true, name: "Snowball", i: 4, bonus: 1250 }); await wait(900); }, "#s-result");
  // 👑 v1.15 (last, so the boss's track never leaks into the result cards above): the boss intro the first time, in Round 2 (with the paint to win) and after the last round, the boss tab
  // with crowns, and a boss result card (each filled in, not the empty placeholder td.show gives)
  // v1.72 a card is one picture, a name and one row, and the row fits the card: its words are measured, not scrollWidth
  const $ = id => document.getElementById(id);
  const bossCards = (where = "") => { const list = document.getElementById("boss-list"), one = list.querySelector(".cup-card"); list.scrollTop = list.scrollLeft = 0; { const l = list.getBoundingClientRect(), q = one.getBoundingClientRect(); if (q.top < l.top - 1 || q.left < l.left - 1) throw new Error(where + " the first card starts " + Math.round(Math.max(l.top - q.top, l.left - q.left)) + " px before its list, where no scroll reaches"); }
    for (const c of document.querySelectorAll("#boss-list .cup-card")) { const n = where + " " + c.querySelector(".cc-name").textContent, cv = c.querySelector("canvas"), box = c.getBoundingClientRect(), rows = c.querySelectorAll(":scope > .cc-prize, :scope > .tc-lock");
    if (rows.length !== 1) throw new Error(n + " has " + rows.length + " rows for its prize or lock");
    const pic = cv.getBoundingClientRect(); if (pic.height < box.height * 0.4) throw new Error(n + ": the picture takes " + Math.round(pic.height) + " of " + Math.round(box.height) + " px");
    const d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data, seen = new Set(); for (let i = 0; i < d.length; i += 4 * 997) seen.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); if (seen.size < 12) throw new Error(n + ": the picture has " + seen.size + " colors, so it was not painted");
    for (const el of [rows[0], c.querySelector(".cc-name"), ...c.querySelectorAll(".cc-crowns")]) { const r = document.createRange(); r.selectNodeContents(el); const q = r.getBoundingClientRect(); if (q.left < box.left + 4 || q.right > box.right - 4 || q.bottom > box.bottom) throw new Error(n + ": " + el.textContent.trim() + " is " + Math.round(q.width) + " px wide in a card of " + Math.round(box.width)); } } };
  const bossTab = async () => { localStorage.setItem("turbodash.tips", JSON.stringify({ ...JSON.parse(localStorage.getItem("turbodash.tips") || "{}"), best: 1, kinds: 1 })); td.openTracks(); await wait(60); if (!document.getElementById("s-rival").hidden) document.getElementById("rw-ok").click(); await wait(30); document.querySelector('[data-rtab="boss"]').click(); await wait(60); };   // as a player gets there: the rival of the week's card first
  const bossWorld = td.S.world, bossOpened = JSON.stringify(td.S.opened), bossKeep = JSON.stringify(td.S.bosses), ownKeep = JSON.stringify(td.S.owned), paintKeep = JSON.stringify(td.S.paints);
  await go("s-boss:first", () => td.bossIntro("bruno", 0), "#s-boss");
  await go("s-boss:again", () => td.bossIntro("bruno", 1), "#s-boss");
  await go("s-boss:last", () => td.bossIntro("windup", 4), "#s-boss");
  await go("s-tracks:boss-rounds", async () => { td.S.world = "earth"; td.S.bosses.bruno = 2; td.S.opened = { ...td.S.opened, space: 1 }; td.S.rank = Math.max(td.S.rank, 9); await bossTab(); bossCards(); const up = document.querySelectorAll('[data-boss="bruno"] .cc-crowns i'), won = [...up].filter(i => !i.classList.contains("to")).length; if (up.length !== 4 || won !== 2) throw new Error("Bruno shows " + won + " of " + up.length + " crowns after 2 wins"); }, "#s-tracks");
  // v1.72 the same cards with every one locked or never won, and with every prize taken (coins are left), in every world
  await go("s-tracks:boss-cards", async () => { const S = td.S, keep = JSON.stringify({ world: S.world, rank: S.rank, bosses: S.bosses, owned: S.owned, car: S.car, paints: S.paints, knock: S.knock, chase: S.chase, research: S.research, opened: S.opened });
    try { for (const all of [0, 1, 4]) for (const w of new Set(td.TRACKS.map(t => t.world))) {
      Object.assign(S, JSON.parse(keep), { world: w, rank: 50, research: Object.fromEntries(RESEARCH.map(r => [r.id, r.max])), opened: Object.fromEntries(td.TRACKS.map(t => [t.id, 1])) }); if (all) { S.paints = all === 1 ? ["stock"] : td.PAINTS.map(p => p.id); S.owned = td.CARS.map(c => c.id); S.bosses = Object.fromEntries(["bruno", "kraken", "windup", "nimbus", "chomp", "fang", "luna"].map(b => [b, all])); S.knock = { lvl: 99, best: 99, wins: 99, races: 1 }; S.chase = { lvl: 99, best: 99, wins: 99, races: 1 }; } else { S.bosses = {}; S.owned = ["zippy"]; S.car = "zippy"; S.paints = ["stock"]; }
      await bossTab(); const cards = document.querySelectorAll("#boss-list .cup-card:not(.locked)").length; if (S.world !== w || cards !== 3) throw new Error(w + " shows " + cards + " open cards of 3, in " + S.world); bossCards(w + [" new", " won once", , , " all won"][all]); if (all === 1 && !/Win this paint!/.test(document.querySelector("#boss-list [data-boss] .cc-prize").textContent)) throw new Error(w + ": no paint to win after one win");
      if (all === 1) { const l = document.getElementById("boss-list"); l.scrollTop = l.scrollLeft = 9999; await bossTab(); if (l.scrollTop + l.scrollLeft > 1) throw new Error(w + ": the Boss tab opens scrolled by " + Math.round(l.scrollTop + l.scrollLeft) + " px, past the boss"); } }
    } finally { Object.assign(S, JSON.parse(keep)); await bossTab(); } }, "#s-tracks");
  // 👑 v1.73 crazy bosses: a glowing tab until the first look, his card in every world with the marks, every twist's card before the race, the race, and the ways on after it
  await go("s-tracks:boss-crazy", async () => { const S = td.S, keep = JSON.stringify({ world: S.world, rank: S.rank, bosses: S.bosses, bossCrazy: S.bossCrazy, owned: S.owned, research: S.research, opened: S.opened }), ids = { earth: ["bruno", 8], moon: ["luna", 7], ocean: ["kraken", 7], glacier: ["fang", 9], toy: ["windup", 6], cloud: ["nimbus", 6], jungle: ["chomp", 6] };
    try { for (const [w, [id, n]] of Object.entries(ids)) for (const won of [0, n - 1, n]) {
      Object.assign(S, JSON.parse(keep), { world: w, rank: 50, research: Object.fromEntries(RESEARCH.map(r => [r.id, r.max])), opened: Object.fromEntries(td.TRACKS.map(t => [t.id, 1])), owned: td.CARS.map(c => c.id), bosses: { [id]: 4 + won }, bossCrazy: won ? { [id]: won } : {} });
      const tips = JSON.parse(localStorage.getItem("turbodash.tips") || "{}"); delete tips.bosscrazy; localStorage.setItem("turbodash.tips", JSON.stringify({ ...tips, knock: 1, chase: 1, knockcrazy: 1, chasecrazy: 1 })); td.openTracks(); await wait(40); document.querySelector('[data-rtab="races"]').click(); await wait(20); const glow = document.querySelector('[data-rtab="boss"]').classList.contains("fresh"); if (glow !== !won) throw new Error(w + ": with " + won + " crazy wins the Boss tab " + (glow ? "glows" : "does not glow"));
      await bossTab(); bossCards(w + " crazy " + won); const c = document.querySelector(`#boss-list [data-boss="${id}"]`), all = c.querySelectorAll(".cc-crazy i"), on = [...all].filter(i => !i.classList.contains("to")).length; if (S.world !== w || all.length !== n || on !== won) throw new Error(`${w}: ${on} of ${all.length} marks for ${won} crazy wins of ${n}`);
      if ((c.querySelector(".cc-all")?.textContent || c.querySelector(".cc-all")?.innerHTML || "").length < 4) throw new Error(w + ": his four crowns are gone"); if (!c.querySelector(".cc-prize").textContent.includes(won < n ? "+3000" : "+1000")) throw new Error(w + ": the prize reads " + c.querySelector(".cc-prize").textContent); }
    } finally { Object.assign(S, JSON.parse(keep)); } await bossTab(); }, "#s-tracks");
  let introAt = 0; for (const [id, n] of [["bruno", 8], ["luna", 7], ["kraken", 7], ["fang", 9], ["windup", 6], ["nimbus", 6], ["chomp", 6]]) await go("s-boss:crazy-" + id, async () => { const said = new Set(); for (let k = 0; k < n; k++) { td.bossIntro(id, 4 + k, k); await wait(30); if (!$("bi-face").checkVisibility || $("bi-face").checkVisibility()) throw new Error("his face stands twice"); if (!top($("bi-go"))) throw new Error("Race the boss! is not on screen and on top"); said.add($("bi-says").textContent); if (!/[a-z][.?] Win .*3000!$/.test($("bi-info").textContent.replace(/\s+/g, " "))) throw new Error("his card says " + $("bi-info").textContent); const dots = document.querySelectorAll("#bi-marks i"), ring = document.querySelectorAll("#bi-marks .now"); if (dots.length !== n || ring.length !== 1 || dots[k] !== ring[0]) throw new Error("the ring is not on mark " + (k + 1) + " of " + dots.length); const cv = $("bi-car"), r = cv.getBoundingClientRect(); if (r.width < 150 || Math.abs(r.width / r.height - 640 / 340) > 0.05) throw new Error("the picture is " + Math.round(r.width) + "x" + Math.round(r.height)); } if (said.size !== n) throw new Error(id + " names " + said.size + " twists of " + n); introAt++; }, "#s-boss");
  if (!only && want !== 1 && introAt !== 7) { out["s-boss:crazy"] = [introAt + " bosses were read, not 7"]; }
  await go("s-result:boss-crazy", async () => { const S = td.S; if (!S.owned.includes("thunder")) S.owned.push("thunder"); S.bosses.bruno = 6; S.bossCrazy = { bruno: 2 }; td.bossResult("bruno", 1); await wait(300); const on = document.querySelectorAll("#r-unlock .cc-crazy i:not(.to)").length, all = document.querySelectorAll("#r-unlock .cc-crazy i").length; if ($("r-title").textContent !== "BOSS BEATEN!" || on !== 3 || all !== 8) throw new Error($("r-title").textContent + " with " + on + " of " + all + " marks"); }, "#s-result");
  // Again after a win goes to the next twist's card, and his race has that twist
  await go("s-boss:crazy-again", async () => { document.querySelector(".chest").click(); await wait(1200); if (!$("s-surprise").hidden) { $("su-ok").click(); await wait(100); } $("btn-again").click(); await wait(100); if ($("s-boss").hidden || $("bi-says").textContent !== "Boost road!") throw new Error("Again shows " + ($("s-boss").hidden ? "no card" : $("bi-says").textContent)); }, "#s-boss");
  await go("race:boss-crazy", async () => { $("bi-go").click(); await wait(300); const r = td.race; if (r.crazy?.id !== "pads" || r.rivals.length !== 1 || !r.rivals[0].boss) throw new Error("his race has " + r.crazy?.id + " and " + r.rivals.length + " rivals"); $("btn-pause").click(); await wait(80); $("btn-quit").click(); await wait(80); td.S.bossCrazy = {}; }, "#s-hub");
  // 💥 🚚 v1.74 crazy races of the two modes with levels: the tab glows until the first look, the card in every world with its marks, every card before the race, both result cards, and Next after each
  const MODE_N = { earth: 8, moon: 7, ocean: 7, glacier: 9, toy: 6, cloud: 6, jungle: 6 }, modeKeep = JSON.stringify({ world: td.S.world, rank: td.S.rank, knock: td.S.knock, chase: td.S.chase, paints: td.S.paints, owned: td.S.owned, research: td.S.research, opened: td.S.opened, bosses: td.S.bosses, bossCrazy: td.S.bossCrazy, coins: td.S.coins, wins: td.S.wins, races: td.S.races, museum: td.S.museum, history: td.S.history, days: td.S.days });
  const modeAll = () => Object.assign(td.S, JSON.parse(modeKeep), { rank: 50, research: Object.fromEntries(RESEARCH.map(r => [r.id, r.max])), opened: Object.fromEntries(td.TRACKS.map(t => [t.id, 1])), owned: td.CARS.map(c => c.id), paints: td.PAINTS.map(p => p.id) }), marksIn = q => [...document.querySelectorAll(q + " .cc-crazy i")];
  let modeCards = 0, modeIntros = 0;
  await go("s-tracks:mode-crazy", async () => { for (const [w, n] of Object.entries(MODE_N)) for (const won of [0, n - 1, n]) { modeAll(); td.S.bosses = {}; for (const m of ["knock", "chase"]) td.modeCrazy(m, w, won, { lvl: 99, best: 99 });
      const tips = JSON.parse(localStorage.getItem("turbodash.tips") || "{}"); delete tips.knockcrazy; delete tips.chasecrazy; localStorage.setItem("turbodash.tips", JSON.stringify({ ...tips, knock: 1, chase: 1, bosscrazy: 1, ...(won ? { knockcrazy: 1, chasecrazy: 1 } : {}) })); td.openTracks(); await wait(30); document.querySelector('[data-rtab="races"]').click(); await wait(20); if (document.querySelector('[data-rtab="boss"]').classList.contains("fresh") !== !won) throw new Error(w + ": the Boss tab glows wrong with " + won + " crazy wins");
      await bossTab(); bossCards(w + " modes " + won); for (const m of ["knock", "chase"]) { const l = marksIn(`#boss-list [data-${m}]`), on = l.filter(i => !i.classList.contains("to")).length; if (td.S.world !== w || l.length !== n || on !== won) throw new Error(`${w} ${m}: ${on} of ${l.length} marks for ${won} crazy wins of ${n}`); if (!/^\S* ?\+\d+$/.test(document.querySelector(`#boss-list [data-${m}] .cc-prize`).textContent.trim())) throw new Error(m + ": the prize reads " + document.querySelector(`#boss-list [data-${m}] .cc-prize`).textContent); modeCards++; } } }, "#s-tracks");
  for (const m of ["knock", "chase"]) await go("s-boss:mode-" + m, async () => { for (const [w, n] of Object.entries(MODE_N)) { const said = new Set(); for (let k = 0; k < n; k++) { modeAll(); td.modeCrazy(m, w, k, { lvl: 99, best: 99 }); td.modeGo(m); for (let i = 0; i < 40 && ($("s-boss").hidden || marksIn("#bi-marks").findIndex(q => q.classList.contains("now")) !== k); i++) await wait(50); if ($("s-boss").hidden) throw new Error(w + ": no card before crazy race " + (k + 1));
      if (!top($("bi-go")) || !top($("bi-back"))) throw new Error("Race! or Not yet is not on screen and on top"); if (/boss/i.test($("s-boss").querySelector(".boss-card").textContent)) throw new Error("the card talks of a boss"); if ($("bi-name").textContent !== (m === "knock" ? "Last Car Out" : "Coin Truck")) throw new Error("the card is called " + $("bi-name").textContent);
      said.add($("bi-says").textContent); if (!/[a-z][.?] Win .*\d!$/.test($("bi-info").textContent.replace(/\s+/g, " "))) throw new Error("the card says " + $("bi-info").textContent); const l = marksIn("#bi-marks"); if (l.length !== n || l.findIndex(q => q.classList.contains("now")) !== k || l.filter(q => q.classList.contains("now")).length !== 1) throw new Error(w + ": the ring is not on mark " + (k + 1) + " of " + l.length); const r = $("bi-car").getBoundingClientRect(); if (r.width < 150 || Math.abs(r.width / r.height - 640 / 340) > 0.05) throw new Error("the picture is " + Math.round(r.width) + "x" + Math.round(r.height)); modeIntros++; } if (said.size !== n) throw new Error(w + " names " + said.size + " twists of " + n); } }, "#s-boss");
  if (!only && want !== 1 && (modeCards !== 42 || modeIntros !== 98)) out["s-boss:mode"] = [modeCards + " cards of 42 and " + modeIntros + " cards before the race of 98 were read"];
  for (const m of ["knock", "chase"]) await go("s-result:mode-crazy-" + m, async () => { const click = async id => { if (!top($(id))) throw new Error(id + " is not on screen and on top"); $(id).click(); await wait(120); }, end = async (won) => { m === "knock" ? td.knockResult(won ? 1 : 4, 140) : td.chaseResult(won ? 5 : 3, 140); await wait(300); };
      modeAll(); td.S.world = "earth"; td.modeCrazy(m, "earth", 2); td.modeGo(m); await wait(60); const name = $("bi-says").textContent; await click("bi-go"); if (td.race.crazy?.id !== "moon" || !td.race[m] || name !== "Moon jumps!") throw new Error("the race has " + td.race.crazy?.id + " after a card that says " + name); await click("btn-pause"); await click("btn-quit");
      $("r-dare").hidden = false; await end(false); if (!$("r-dare").hidden) throw new Error("a rival of an older race still keeps the hat"); if (!$("r-unlock").hidden) throw new Error("a lost race shows marks"); await click("btn-next"); if (!$("s-boss").hidden || td.race.crazy?.id !== "moon") throw new Error("Next after a loss shows the card again, or another twist"); await click("btn-pause"); await click("btn-quit");
      const said = $("bi-info").querySelector(".keep").textContent; td.S[m].lvl = 88; await end(true); const l = marksIn("#r-unlock"); if (l.length !== 8 || l.filter(q => !q.classList.contains("to")).length !== 3) throw new Error("a won race shows " + l.length + " marks"); { const pays = 140 + +said.replace(/\D/g, ""); for (let i = 0; i < 40 && $("r-prize").textContent.replace(/\D/g, "") !== String(pays); i++) await wait(100); if ($("r-prize").textContent.replace(/\D/g, "") !== String(pays)) throw new Error("the card said " + said + " and the win shows " + $("r-prize").textContent); } await click("btn-next"); if ($("s-boss").hidden || $("bi-says").textContent !== "Boost road!") throw new Error("Next after a win shows no new card"); await click("bi-back"); if ($("s-tracks").hidden) throw new Error("Not yet does not go back to the list"); if (td.mode !== "menu") throw new Error("Not yet leaves the finished race and its song on: " + td.mode);
      await bossTab(); $("s-tracks").hidden = true; td.openTracks(); await wait(60); { const cv = document.querySelector(`#boss-list [data-${m}] canvas`), r = cv.getBoundingClientRect(), want = Math.min(480, Math.max(300, 600 * r.height / r.width)); if (Math.abs(cv.height - want) > 25) throw new Error(`the picture is ${cv.height} high for a place that asks ${Math.round(want)}`); } await end(true); }, "#s-result");
  Object.assign(td.S, JSON.parse(modeKeep));
  await bossTab();
  document.querySelector('[data-rtab="races"]').click();
  await go("s-result:boss", async () => { td.S.bosses.bruno = 1; if (!td.S.owned.includes("thunder")) td.S.owned.push("thunder"); td.bossResult("bruno", 1); await wait(300); }, "#s-result");
  // v1.44 a boss beaten for the first time: the New car! card opens with his car, and the Brain Chip message waits until it closes
  await go("s-newcar:boss", async () => { delete td.S.bosses.bruno; delete td.S.chipLog["boss:bruno"]; td.S.owned = td.S.owned.filter(c => c !== "thunder"); td.bossResult("bruno", 1); await wait(3400);
    const t = document.getElementById("toast"); if (document.getElementById("s-newcar").hidden || document.getElementById("nc-name").textContent !== "Thunder King") throw new Error("a boss's car has no New car card"); if (!t.hidden && /Chip/.test(t.textContent)) throw new Error("the Brain Chip message lies over the New car card"); }, "#s-newcar");
  await go("s-newcar:boss-closed", async () => { document.getElementById("nc-ok").click(); await wait(100); const t = document.getElementById("toast"); if (t.hidden || !/Chip/.test(t.textContent)) throw new Error("the Brain Chip message never came"); if (document.getElementById("s-result").hidden) throw new Error("OK on the New car card does not go back to the gifts"); t.hidden = true; }, "#s-result");
  await go("s-result:boss-lost", async () => { td.bossResult("bruno", 2); await wait(300); }, "#s-result");
  Object.assign(td.S, { world: bossWorld, opened: JSON.parse(bossOpened), bosses: JSON.parse(bossKeep), owned: JSON.parse(ownKeep), paints: JSON.parse(paintKeep) });
  td.show("s-title");
  return out;
};

/* Layout snapshot for refactoring the stylesheet: every visible element's box and key styles on every screen the
   sweep visits. await __snap() returns it; __snapDiff(a, b) lists what moved or changed. */
const SNAP_STYLES = ["fontSize", "fontFamily", "fontWeight", "color", "backgroundColor", "backgroundImage", "borderTopWidth", "borderTopColor", "borderRadius", "boxShadow", "opacity", "textAlign", "lineHeight", "letterSpacing", "textTransform", "transform"];
window.__snap = async (only) => {
  const snap = {};
  window.__collect = (k, rootSel) => {
    const root = document.querySelector(rootSel), seen = new Map(), out = {};
    if (!root) return;
    for (const e of root.querySelectorAll("*")) {
      if (e.closest("svg") && e.tagName !== "svg") continue;
      const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
      const cs = getComputedStyle(e); if (cs.visibility === "hidden" || cs.display === "none") continue;
      const base = (e.id ? "#" + e.id : e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).join(".") : "")) + "|" + (e.textContent || "").trim().slice(0, 12);
      const n = (seen.get(base) || 0) + 1; seen.set(base, n);
      out[base + "#" + n] = { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), s: SNAP_STYLES.map(p => String(cs[p]).slice(0, 80)).join(";") };
    }
    snap[k] = out;
  };
  try { await window.__sweep(only); } finally { window.__collect = null; }
  return snap;
};
window.__snapDiff = (a, b, px = 2) => {
  const res = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const A = a[k] || {}, B = b[k] || {}, d = [];
    for (const id of new Set([...Object.keys(A), ...Object.keys(B)])) {
      const x = A[id], y = B[id];
      if (!x || !y) { d.push((x ? "gone " : "new ") + id); continue; }
      if (Math.abs(x.x - y.x) > px || Math.abs(x.y - y.y) > px || Math.abs(x.w - y.w) > px || Math.abs(x.h - y.h) > px) d.push(`moved ${id} [${x.x},${x.y},${x.w}x${x.h}] -> [${y.x},${y.y},${y.w}x${y.h}]`);
      if (x.s !== y.s) { const xs = x.s.split(";"), ys = y.s.split(";"); d.push("style " + id + " " + SNAP_STYLES.filter((p, i) => xs[i] !== ys[i]).map(p => p + ":" + xs[SNAP_STYLES.indexOf(p)] + "->" + ys[SNAP_STYLES.indexOf(p)]).join(", ")); }
    }
    if (d.length) res[k] = d;
  }
  return res;
};
