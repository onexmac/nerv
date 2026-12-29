// How forgiving is TOASTD's climb? From the best spot on each carpet: how much room, in degrees times percent of
// strength, a pull has to reach the next one. The way up is the one whose tightest step is as easy as can be; anything
// under 60 (3 degrees by 20 %) is too much to ask of a thumb. The tower is one climb, and so is each room: there a chain
// is a place to hold on, at the best moment of its swing, a door is open (the shots are for bot.mjs) and every sling
// swaps the blocks.
//   node scripts/toastd/ease.mjs <atlas.json> [arc|dart]
import fs from "node:fs";
import os from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { T } from "./climb.mjs";
const [file, flight = "arc"] = isMainThread ? process.argv.slice(2) : workerData.args;
const L = T.buildLevel(JSON.parse(fs.readFileSync(file, "utf8"))), sim = new T.Sim(L), d = sim.dog;
sim.flight = flight; sim.crates.fill(false); sim.mines.fill(false);
sim.doors.forEach((q) => { q.open = true; });
const C = [], side = (c) => c.on === "left" || c.on === "right";
for (const c of L.carpets) if (c.crate < 0) {
  // swap blocks side by side are one floor
  const by = c.swap === undefined ? null : C.find((q) => q.swap === c.swap && q.y === c.y && Math.abs(q.x + q.len - c.x) < 3);
  if (by) by.len = c.x + c.len - by.x; else C.push({ ...c });
}
const LINK = C.length;
L.chains.forEach((c, i) => C.push({ on: "chain", chain: i, x: c.x, y: c.y - c.len, len: 0 }));
const DA = 2, DP = 0.05;
/** Where he can sling from: five places along a carpet; on a chain, five on the way out and the same five on the way back. */
function starts(c) {
  const five = [0, 0.25, 0.5, 0.75, 1], still = { chain: -1, vx: 0, vy: 0 };
  if (c.on === "chain") return five.flatMap((k) => [1, -1].map((way) => {
    const l = L.chains[c.chain].len + T.SWING.paws + T.SWING.body, th = (k * 2 - 1) * T.SWING.wide * 0.85, om = way * Math.sqrt(2 * (T.SWING.g / l) * (Math.cos(th) - Math.cos(T.SWING.wide)));
    return { on: c.on, chain: c.chain, th, x: c.x + Math.sin(th) * l, y: L.chains[c.chain].y - Math.cos(th) * l, vx: om * l * Math.cos(th), vy: om * l * Math.sin(th), phase: 0 };
  }));
  const phases = c.swap !== undefined ? [1 - c.swap] : L.swaps.some((q) => Math.abs(q.y - c.y) < 400) ? [0, 1] : [0];
  return five.flatMap((k) => phases.map((phase) => ({ ...still, on: c.on, phase, ...(side(c) ? { x: c.on === "left" ? c.x + 16.01 : c.x - 16.01, y: c.y + 6 + (c.len - 12) * k } : { x: c.x + 12 + (c.len - 24) * k, y: c.on === "floor" ? c.y + 16.01 : c.y - 16.01 }) })));
}
if (!isMainThread) {
  const find = (on, x, y) => C.findIndex((c) => c.on === on && on !== "chain" && (!side(c) ? Math.abs(c.y - y) < 18 && x > c.x - 18 && x < c.x + c.len + 18 : Math.abs(c.x - x) < 18 && y > c.y - 12 && y < c.y + c.len + 12));
  for (let i = workerData.k; i < C.length; i += workerData.of) {
    const c = C[i], best = new Map();
    for (const { phase, th, ...s } of starts(c)) {
      const n = new Map();
      sim.phase = phase; sim.chains.forEach((q, k) => { q.th = k === c.chain ? th : 0; });
      if (sim.touch(s.x, s.y) >= 0) continue;
      for (let a = 0; a < 360; a += DA) for (let p = DP; p <= 1.001; p += DP) {
        Object.assign(d, s);
        const an = (a / 180) * Math.PI, g = sim.leave(Math.cos(an), Math.sin(an));
        if (!g) continue;
        const f = sim.start(g[0], g[1], p);
        for (let q = 0; q < 220; q++) {
          const h = sim.fly(f, 1 / 120);
          if (sim.still(f.x, f.y)) break;
          if (h && h.soft) { const j = h.on === "chain" ? LINK + h.i : h.lip ? find("floor", h.lip.x + h.lip.way * 14, h.lip.y + 16.01) : find(h.on, f.x, f.y); if (j >= 0 && j !== i) n.set(j, (n.get(j) ?? 0) + DA * DP * 100); break; }
        }
      }
      for (const [j, v] of n) if (v > (best.get(j) ?? 0)) best.set(j, v);
    }
    parentPort.postMessage([i, [...best]]);
  }
} else {
  const n = os.cpus().length, go = C.map(() => new Map());
  await Promise.all([...Array(n)].map((_, k) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { k, of: n, args: [file, flight] } }); w.on("message", ([i, m]) => (go[i] = new Map(m))); w.on("error", no); w.on("exit", ok); })));
  const base = L.stages.map((q, k) => (k < 3 ? (k ? q.from - 70 : 0) : 0));
  L.rooms.forEach((q) => { if (!q.pool) base[L.stages.findIndex((g) => q.from < g.to)] = q.from; else base[3] ||= q.from; });
  const name = (c) => { const k = L.stages.findIndex((q) => c.y < q.to), y = c.y - base[k]; return `${c.on}${c.swap === undefined ? "" : " swap" + c.swap} x${Math.round(c.x)}-${Math.round(c.x + (side(c) ? 0 : c.len))} y${Math.round(y)}${side(c) ? "-" + Math.round(y + c.len) : ""}`; };
  const floor = (y, x) => C.findIndex((c) => c.on === "floor" && Math.abs(c.y - y) < 5 && (x === undefined || (x > c.x && x < c.x + c.len)));
  const tower = L.hatches.filter((h) => h.foot < L.top - 5);
  const climbs = [{ name: "The tower", goal: floor(L.top), from: [floor(0), ...tower.map((h) => floor(h.foot, h.x))] }, ...L.rooms.map((q, k) => {
    const up = L.hatches.find((h) => h.foot === q.to), down = L.hatches.find((h) => h.foot === q.from);
    return { name: q.pool ? `Table ${k + 1}` : L.stages.find((g) => q.from < g.to).name, goal: floor(q.to, up.x), from: [floor(q.from, down.x)] };
  })];
  for (const { name: what, goal, from } of climbs) {
    const w = C.map(() => 0), next = C.map(() => -1), seen = new Set(), tight = [];
    w[goal] = 1e9;
    for (let more = true, r = 0; more && r < 250; r++) { more = false; C.forEach((c, i) => { for (const [j, k] of go[i]) { const v = Math.min(k, w[j]); if (v > w[i]) { w[i] = v; next[i] = j; more = true; } } }); }
    // the first floor, then each hatch: a tight step early must not hide a tight one later
    for (let i of from) while (i !== goal && i >= 0 && !seen.has(i)) { seen.add(i); const j = next[i]; if (j < 0) { tight.push([0, i, i]); break; } tight.push([go[i].get(j), i, j]); i = j; }
    tight.sort((a, b) => a[0] - b[0]);
    console.log(`${what}, ${flight}: ${tight.length} steps; tightest:`);
    for (const [v, i, j] of tight.filter((t, k) => k < (what === "The tower" ? 3 : 2))) {
      console.log(v < 60 ? "NO " : "   ", Math.round(v), name(C[i]), "→", name(C[j]));
      if (process.argv[4]) console.log("        also", [...go[i]].filter(([q]) => C[q].y > C[i].y - 30).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([q, k]) => name(C[q]) + " " + Math.round(k) + (w[q] < 60 ? "*" : "")).join(" | "));
    }
    if (!tight.length || tight[0][0] < 60) process.exitCode = 1;
  }
}
