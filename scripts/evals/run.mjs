// AD evals from the shell: `node scripts/evals/run.mjs [--json]`. Exit 1 when a regression task misses.
import { runEvals } from "../../lib/evals/harness.mjs";

const r = runEvals(process.cwd());
if (process.argv.includes("--json")) { console.log(JSON.stringify(r, null, 2)); process.exit(0); }
let regressed = false;
for (const s of r.suites) {
  console.log(`\n${s.name} (${s.kind})  ${s.trials ? `${s.passed}/${s.trials}` : "waiting"}`);
  for (const t of s.tasks) {
    if (t.status !== "ran") { console.log(`  ·  ${t.id.padEnd(22)} waiting: ${t.reason}`); continue; }
    const miss = t.results.filter((x) => !x.pass);
    if (miss.length && s.kind === "regresion") regressed = true;
    console.log(`  ${miss.length ? "✗" : "✓"}  ${t.id.padEnd(22)} ${t.passed}/${t.total}${miss.length ? "  " + miss.map((m) => m.app).join(", ") : ""}`);
    for (const m of miss) for (const n of m.notes.slice(0, 3)) console.log(`       ${m.app}: ${n}`);
  }
}
process.exit(regressed ? 1 : 0);
