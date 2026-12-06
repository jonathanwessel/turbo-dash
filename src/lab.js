// Turbo Lab: Professor Bolt researches permanent boosts for every car. Real-time timers that keep going while
// the tablet is off. Paid with coins only; a running project can be rushed for extra coins.
import { RESEARCH, shown, researchCost, researchTime, researchChips, researchRank, benchesFor, BENCH_RANKS } from "./data.js";
import { S, save } from "./save.js";

const fmt = s => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}` : `${m}:${String(x).padStart(2, "0")}`; };
export const levelOf = id => S.research[id] || 0;

export function createLab({ $, sfx, spend, celebrate, onChange }) {
  const benches = () => {
    const n = benchesFor(S.rank);
    while (S.lab.benches.length < n) S.lab.benches.push({ p: null, end: 0 });
    return S.lab.benches.slice(0, n);
  };
  const busy = id => benches().some(b => b.p === id);
  const left = b => (b.end - Date.now()) / 1000;
  const doneBenches = () => benches().filter(b => b.p && left(b) <= 0);
  const freeBench = () => benches().find(b => !b.p);
  const rushCost = b => Math.max(10, Math.ceil(left(b) / 60) * 30);

  const needsDone = r => (r.needs || []).every(id => levelOf(id) >= 1);
  function start(r) {
    const lvl = levelOf(r.id), bench = freeBench(), chips = researchChips(r, lvl);
    if (S.rank < researchRank(r, lvl) || !needsDone(r) || lvl >= r.max || busy(r.id)) { sfx("nope"); return; }
    if (!bench) { sfx("nope"); flash("bench"); return; }
    if (S.chips < chips) { sfx("nope"); flash("bench"); return; }
    if (!spend(researchCost(r, lvl))) return;
    S.chips -= chips;
    bench.p = r.id; bench.end = Date.now() + researchTime(r, lvl) * 1000;
    save(); sfx("buy"); render(); onChange();
  }
  function collect(b) {
    const r = RESEARCH.find(x => x.id === b.p);
    S.research[r.id] = levelOf(r.id) + 1;
    b.p = null; b.end = 0; save();
    sfx("chest"); celebrate(); render(); onChange();
    $("prof-say").textContent = r.max === 1 ? `${r.icon} ${r.name} is done!` : `${r.icon} ${r.name} is now level ${S.research[r.id]}!`;   // say what changed
  }
  /* the level on a card and in the sheet: a segment per level (up to 10), or a bar for long ones; none for one-level items.
     State stays on the card (level, working, done, locked); the sheet explains (what it does, how long it takes). */
  const levelRow = (r, lvl, running) => r.max === 1 ? "" : `<div class="plv" data-lvl="${lvl}/${r.max}" aria-label="Level ${lvl} of ${r.max}">${
    r.max <= 10 ? `<span class="pseg">${Array.from({ length: r.max }, (_, i) => `<i class="${i < lvl ? "on" : i === lvl && running ? "next" : ""}"></i>`).join("")}</span>`
      : `<span class="pbar"><i style="width:${Math.round(100 * lvl / r.max)}%"></i></span>`}</div>`;   // no "3/10" beside it (v1.15.1: the bar already says it; the sheet says the number)
  function rush(b) {
    if (!spend(rushCost(b))) return;
    b.end = Date.now(); save(); collect(b);
  }
  function flash(what) { const el = $("lab-benches"); el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }

  let lastDone = -1;
  function render() {
    const bs = benches();
    lastDone = doneBenches().length;
    $("lab-benches").innerHTML = bs.map((b, i) => {
      if (!b.p) return `<div class="bench empty" aria-label="Empty bench ${i + 1}"><div class="bi">🧪</div></div>`;
      const r = RESEARCH.find(x => x.id === b.p), t = left(b), total = researchTime(r, levelOf(r.id));
      if (t <= 0) return `<button class="bench done" data-collect="${i}"><div class="bi">${r.icon}</div><b>${r.name}</b><span class="collect">✔ Tap to collect!</span></button>`;
      return `<div class="bench run"><div class="bi spin">${r.icon}</div><b>${r.name}${r.max > 1 ? " · Lv " + (levelOf(r.id) + 1) : ""}</b>
        <div class="bar"><i style="width:${Math.round(100 * (1 - t / total))}%"></i></div><span class="timer" data-timer="${i}">⏱ ${fmt(t)}</span>
        <button class="rush" data-rush="${i}">⚡ Rush 🪙${rushCost(b)}</button></div>`;
    }).join("") + (bs.length < 4 ? `<div class="bench locked"><div class="bi">🔒</div><small>Rank ${BENCH_RANKS[bs.length]}</small></div>` : "");

    // 🧸 v1.28.1: a device that cannot show 3D never sees the 3D worlds' research (DEVICE in data.js)
    const tiers = [...new Set(RESEARCH.filter(shown).map(r => r.tier))].sort((a, b) => a - b);   // every tier, so new worlds' kits always show
    // open tiers, plus the next locked one (its cards dimmed); tiers further out stay hidden
    const nextTier = tiers.find(t => S.rank < RESEARCH.find(r => shown(r) && r.tier === t).rank);
    $("lab-list").innerHTML = tiers.filter(t => S.rank >= RESEARCH.find(r => shown(r) && r.tier === t).rank || t === nextTier).map(tier => {
      const items = RESEARCH.filter(r => shown(r) && r.tier === tier), needRank = items[0].rank, open = S.rank >= needRank;
      // each row of projects gets a number badge (no grown-up word); a locked row says which Rank opens it
      return `<div class="tier-head"><span class="tier-n">${tier}</span>${open ? "" : `🔒 Rank ${needRank}`}</div>` + items.map(r => {
        const lvl = levelOf(r.id), max = lvl >= r.max, running = busy(r.id), cost = max ? 0 : researchCost(r, lvl), chips = max ? 0 : researchChips(r, lvl);
        const rk = researchRank(r, lvl), need = (r.needs || []).find(id => levelOf(id) < 1), needR = need && RESEARCH.find(x => x.id === need);
        const ok = open && S.rank >= rk && !need;
        const can = ok && !max && !running && freeBench() && S.coins >= cost && S.chips >= chips;
        // the full price, written like the coin counter (v1.12: "39k" did not match it); finished reads MAX! like the Garage
        const label = max ? "MAX!" : running ? "⏱ Working" : S.rank < rk ? "🔒 Rank " + rk : need ? `🔒 ${needR.icon} first` : `🪙${cost}${chips ? " 🧠" + chips : ""}`;
        return `<div class="proj ${ok ? "" : "locked"} ${max ? "maxed" : ""} ${r.big ? "teaser big" : ""}" data-info="${r.id}">
          <div class="pi">${r.icon}</div><b>${r.name}</b><small class="ptag">${r.tag}</small>${open ? levelRow(r, lvl, running) : ""}
          <button class="pbtn ${can ? "" : "poor"}" data-start="${r.id}">${label}</button></div>`;
      }).join("");
    }).join("");
  }

  $("lab-benches").addEventListener("click", e => {
    const c = e.target.closest("[data-collect]"), r = e.target.closest("[data-rush]");
    if (c) collect(benches()[+c.dataset.collect]);
    else if (r) rush(benches()[+r.dataset.rush]);
  });
  $("lab-list").addEventListener("click", e => {
    const b = e.target.closest("[data-start]");
    if (b) { start(RESEARCH.find(r => r.id === b.dataset.start)); return; }
    const c = e.target.closest("[data-info]"); if (c) openSheet(RESEARCH.find(r => r.id === c.dataset.info));
  });
  // tap a card (not its button) for the details: what it does, its level and how long it takes
  function openSheet(r) {
    const lvl = levelOf(r.id), max = lvl >= r.max;
    $("ls-icon").textContent = r.icon; $("ls-name").textContent = r.name; $("ls-desc").textContent = r.desc;
    $("ls-lv").innerHTML = levelRow(r, lvl, busy(r.id));
    $("ls-meta").textContent = max ? "All done!" : `${r.max === 1 ? "" : `Level ${lvl} of ${r.max}. `}The next level takes ${fmt(researchTime(r, lvl))}.`;
    $("ls-go").hidden = max; $("ls-go").onclick = () => { $("lab-sheet").hidden = true; start(r); };
    $("lab-sheet").hidden = false; sfx("click");
  }
  $("ls-close").onclick = () => { $("lab-sheet").hidden = true; sfx("click"); };

  // once a second: update countdowns, re-render when something finishes
  let acc = 0;
  function tick(dt, visible) {
    acc += dt; if (acc < 1) return; acc = 0;
    const d = doneBenches().length;
    if (d !== lastDone) { lastDone = d; if (visible) render(); onChange(); } else if (!visible) onChange();
    if (visible) for (const el of document.querySelectorAll("[data-timer]")) { const b = benches()[+el.dataset.timer]; if (b && b.p) el.textContent = "⏱ " + fmt(left(b)); }
  }
  const status = () => {
    const bs = benches(), running = bs.filter(b => b.p);
    if (!bs.length) return { done: false, text: "" };
    if (doneBenches().length) return { done: true, text: "DONE!" };
    if (running.length) return { done: false, text: fmt(Math.min(...running.map(left))) };
    return { done: false, text: "", idle: true };
  };
  return { open: render, render, tick, status };
}
