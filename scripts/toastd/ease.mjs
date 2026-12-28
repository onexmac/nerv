// How forgiving is TOASTD's climb? From the best spot on each carpet: how much room, in degrees times percent of
// strength, a pull has to reach the next one. The way up is the one whose tightest step is as easy as can be; anything
// under 60 (3 degrees by 20 %) is too much to ask of a thumb.
//   node scripts/toastd/ease.mjs <atlas.json> [arc|dart]
import fs from "node:fs";
import os from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { T } from "./climb.mjs";
const [file, flight = "arc"] = isMainThread ? process.argv.slice(2) : workerData.args;
const L = T.buildLevel(JSON.parse(fs.readFileSync(file, "utf8"))), sim = new T.Sim(L), d = sim.dog;
sim.flight = flight; sim.crates.fill(false); sim.mines.fill(false);
const C = L.carpets.filter((c) => c.crate < 0), side = (c) => c.on === "left" || c.on === "right";
const DA = 2, DP = 0.05;
if (!isMainThread) {
  const find = (on, x, y) => C.findIndex((c) => c.on === on && (!side(c) ? Math.abs(c.y - y) < 18 && x > c.x - 18 && x < c.x + c.len + 18 : Math.abs(c.x - x) < 18 && y > c.y - 12 && y < c.y + c.len + 12));
  for (let i = workerData.k; i < C.length; i += workerData.of) {
    const c = C[i], best = new Map();
    for (const k of [0, 0.25, 0.5, 0.75, 1]) {
      const n = new Map(), s = side(c) ? { x: c.on === "left" ? c.x + 16.01 : c.x - 16.01, y: c.y + 6 + (c.len - 12) * k } : { x: c.x + 12 + (c.len - 24) * k, y: c.on === "floor" ? c.y + 16.01 : c.y - 16.01 };
      if (sim.touch(s.x, s.y) >= 0) continue;
      for (let a = 0; a < 360; a += DA) for (let p = DP; p <= 1.001; p += DP) {
        Object.assign(d, { x: s.x, y: s.y, on: c.on });
        const an = (a / 180) * Math.PI, g = sim.leave(Math.cos(an), Math.sin(an));
        if (!g) continue;
        const f = sim.start(g[0], g[1], p);
        for (let q = 0; q < 220; q++) {
          const h = sim.fly(f, 1 / 120);
          if (sim.still(f.x, f.y)) break;
          if (h && h.soft) { const j = find(h.on, f.x, f.y); if (j >= 0 && j !== i) n.set(j, (n.get(j) ?? 0) + DA * DP * 100); break; }
        }
      }
      for (const [j, v] of n) if (v > (best.get(j) ?? 0)) best.set(j, v);
    }
    parentPort.postMessage([i, [...best]]);
  }
} else {
  const n = os.cpus().length, go = C.map(() => new Map());
  await Promise.all([...Array(n)].map((_, k) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { k, of: n, args: [file, flight] } }); w.on("message", ([i, m]) => (go[i] = new Map(m))); w.on("error", no); w.on("exit", ok); })));
  const B = [0, L.stages[0].to - 70, L.stages[1].to - 70], name = (c) => { const s = c.y >= B[2] ? 2 : c.y >= B[1] ? 1 : 0; return `${"OBR"[s]} ${c.on} x${Math.round(c.x)}-${Math.round(c.x + (side(c) ? 0 : c.len))} y${Math.round(c.y - B[s])}${side(c) ? "-" + Math.round(c.y + c.len - B[s]) : ""}`; };
  const goal = C.findIndex((c) => c.on === "floor" && Math.abs(c.y - L.top) < 5), w = C.map(() => 0), next = C.map(() => -1);
  w[goal] = 1e9;
  for (let r = 0; r < 250; r++) C.forEach((c, i) => { for (const [j, k] of go[i]) { const v = Math.min(k, w[j]); if (v > w[i]) { w[i] = v; next[i] = j; } } });
  // the first floor, then each hatch: a tight step early must not hide a tight one later
  const from = [C.findIndex((c) => c.on === "floor" && c.y < 5), ...L.hatches.slice(0, -1).map((h) => C.findIndex((c) => c.on === "floor" && Math.abs(c.y - h.foot) < 5 && h.x > c.x && h.x < c.x + c.len))], seen = new Set(), tight = [];
  for (let i of from) while (i !== goal && i >= 0 && !seen.has(i)) { seen.add(i); const j = next[i]; if (j < 0) { tight.push([0, i, i]); break; } tight.push([go[i].get(j), i, j]); i = j; }
  tight.sort((a, b) => a[0] - b[0]);
  console.log(flight, tight.length, "steps; tightest:");
  for (const [v, i, j] of tight.filter((t, k) => k < 3 || t[0] < 170)) {
    console.log(v < 60 ? "NO " : "   ", Math.round(v), name(C[i]), "→", name(C[j]));
    if (v < 170 && process.argv[4]) console.log("        also", [...go[i]].filter(([q]) => C[q].y > C[i].y - 30).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([q, k]) => name(C[q]) + " " + Math.round(k) + (w[q] < 60 ? "*" : "")).join(" | "));
  }
  process.exitCode = tight.some((t) => t[0] < 60) ? 1 : 0;
}
