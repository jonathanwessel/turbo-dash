// ✨ What's new (src/news.js): the release named in package.json has its entry, the words follow the rules for
// text players see, and the card picks the right entries. Part of `npm test`.
import { readFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { NEWS, cmpVersion, newsCard, unseen } from "../src/news.js";

const root = resolve(import.meta.dirname, "..");
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const bad = [];
const ok = (cond, msg) => { if (!cond) bad.push(msg); };

ok(NEWS[0]?.v === version, `the newest What's new entry is ${NEWS[0]?.v}, but package.json says ${version}. Add the entry to src/news.js.`);
// v1.23.0: a run wrote the CHANGELOG entry and stopped with package.json and src/news.js still on the old version,
// so the half-done release looked finished. The changelog, the version and the What's new entry land together.
const top = readFileSync(join(root, "CHANGELOG.md"), "utf8").match(/^## v(\d+\.\d+\.\d+)/m)?.[1];
ok(top === version, `the newest CHANGELOG.md entry is v${top}, but package.json says ${version}. Bump the version and add the What's new entry in the same commit as the changelog.`);
NEWS.forEach((n, i) => {
  ok(/^\d+\.\d+\.\d+$/.test(n.v), `${n.v}: not a version like 1.2.3`);
  if (i) ok(cmpVersion(NEWS[i - 1].v, n.v) > 0, `${n.v}: entries must be newest first`);
  ok(Array.isArray(n.notes) && n.notes.length >= 2 && n.notes.length <= 5, `${n.v}: needs 2 to 5 notes for the release page`);
  for (const line of n.notes || []) ok(line.length <= 110 && !/["`\n]/.test(line), `${n.v}: note too long or has a quote mark: ${line}`);
  ok(Array.isArray(n.pics) && n.pics.length <= 4, `${n.v}: at most 4 pictures on the card`);
  for (const [pic, words] of n.pics || []) {
    ok(pic && [...pic].length <= 3, `${n.v}: "${pic}" should be one picture`);
    ok(words && words.length <= 44, `${n.v}: too many words for the card (${words.length} letters): ${words}`);
    ok(!/[:;]/.test(words), `${n.v}: no colons or semicolons in game text: ${words}`);
    ok(words.trim().split(/\s+/).length <= 9, `${n.v}: keep it to 9 words: ${words}`);
  }
});

// which entries the card shows
const L = [{ v: "1.3.0", pics: [["a", "x"]] }, { v: "1.2.10", pics: [] }, { v: "1.2.9", pics: [["b", "y"]] }, { v: "1.2.0", pics: [["c", "z"]] }, { v: "1.1.0", pics: [["d", "w"]] }, { v: "1.0.0", pics: [["e", "v"]] }];
const vs = (...a) => unseen(...a, L).map(n => n.v).join(",");
ok(cmpVersion("1.2.10", "1.2.9") > 0 && cmpVersion("1.10.0", "1.9.9") > 0 && cmpVersion("2.0.0", "2.0.0") === 0, "versions compare as numbers");
ok(vs(null, "1.3.0", false) === "", "a brand-new player sees no card");
ok(vs(null, "1.3.0", true) === "1.3.0", "a player from before the card sees the newest entry only");
ok(vs("1.2.0", "1.3.0", true) === "1.3.0,1.2.9", "every entry with a picture since the version last seen");
ok(vs("1.3.0", "1.3.0", true) === "", "nothing new, no card");
ok(vs("1.2.0", "1.2.10", true) === "1.2.9", "never an entry newer than the running version");
ok(vs("0.9.0", "1.3.0", true) === "1.3.0,1.2.9,1.2.0,1.1.0,1.0.0", "a long gap shows every release with a picture");
ok(vs("1.2.9", "1.2.10", true) === "", "a release with no pictures shows no card");
// v1.81 the card in one look: the first picture of each of the newest three releases, filled up from the others when there are fewer. More has every line, each once
{ const e = (v, ...w) => ({ v, pics: w.map(x => [x, x]) }), c = l => { const q = newsCard(l); return q.best.map(r => r[1]).join("") + "|" + (q.all ? q.all.map(r => r[1]).join("") : "none"); };
  const four = c([e("4", "a", "b"), e("3", "c"), e("2", "d", "b"), e("1", "f", "g")]); ok(four === "acd|abcdfg", "the best three are the newest releases' first, and More has every line once: " + four);
  ok(c([e("2", "a", "b"), e("1", "c", "d")]) === "acb|abcd" && c([e("1", "a", "b")]) === "ab|none" && c([e("1", "a", "b", "c", "d")]) === "abc|abcd" && c([]) === "|none", "a card with fewer than three releases");
  for (const n of NEWS) { const l = unseen(n.v, NEWS[0].v, true), q = newsCard(l), words = new Set(l.flatMap(x => x.pics.map(p => p[1]))), had = (q.all || q.best).map(p => p[1]); ok(q.best.length === Math.min(3, words.size) && new Set(had).size === had.length && had.length === words.size, "since " + n.v + " a line is lost or stands twice"); } }

if (bad.length) { console.log("✖ What's new:\n  " + bad.join("\n  ")); process.exit(1); }
console.log(`What's new: ${NEWS.length} entries, newest v${NEWS[0].v}, card rules hold`);
