// Runs commands side by side, at most `lanes` at a time (v1.39), for npm test and npm run check. Each command's output is
// kept and printed whole, in the order given, as soon as it and those before it are done. Returns the names that failed.
import { spawn } from "node:child_process";
import { resolve } from "node:path";
const root = resolve(import.meta.dirname, "..");
export async function pool(jobs, lanes, { head, times } = {}) {
  const bad = [], done = new Array(jobs.length).fill(null); let next = 0, shown = 0;
  const show = () => { while (shown < jobs.length && done[shown]) { if (head) console.log(head(jobs[shown])); process.stdout.write(done[shown]); shown++; } };
  const one = j => new Promise(ok => {
    const t = Date.now(), p = spawn(j.cmd, { cwd: root, shell: true, env: { ...process.env, ...j.env } }); let out = "";
    p.stdout.on("data", d => out += d); p.stderr.on("data", d => out += d);
    p.on("close", code => { times?.push(`${j.name} ${((Date.now() - t) / 1000).toFixed(0)}s`); if (code !== 0) bad.push(j.name); ok(out || "\n"); });
  });
  await Promise.all(Array.from({ length: Math.min(lanes, jobs.length) }, async () => { while (next < jobs.length) { const i = next++; done[i] = await one(jobs[i]); show(); } }));
  return bad;
}
