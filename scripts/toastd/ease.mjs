// How forgiving is TOASTD's climb? Room by room, from the best spot on each carpet: how much room, in degrees times percent of
// strength, a pull has to reach the next one. The way up is the one whose tightest step is as easy as can be; anything under
// 120 (4 degrees by 30 %) is too much to ask of a thumb. A chain is a place to hold on, at the best moment of its swing, doors
// and bulkheads are open (how is for lessons.mjs), every sling swaps the blocks, and in a room that asks for the shotgun's kick
// a sling may be followed by one, straight up, at its top.
//   node scripts/toastd/ease.mjs <atlas.json>
import os from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { T, atlasOf, room } from "./play.mjs";
const file = isMainThread ? process.argv[2] : workerData.file, atlas = atlasOf(file), main = process.argv[1]?.endsWith("ease.mjs"), DA = 2, DP = 0.05, TIGHT = 120;
const side = (c) => c.on === "left" || c.on === "right";
export function look(n) {
  const { L, sim } = room(atlas, n), d = sim.dog, kicks = T.SECTIONS[n].needs.some((q) => q.startsWith("recoil"));
  sim.crates.fill(false); sim.mines.fill(false); sim.gates.fill(false); sim.cells.fill(Infinity);
  sim.doors.forEach((q) => { q.open = true; });
  const C = [];
  for (const c of L.carpets) if (c.crate < 0 && c.y < L.rooms[0].to + 60) {
    // swap blocks side by side are one floor
    const by = c.swap === undefined ? null : C.find((q) => q.swap === c.swap && q.y === c.y && Math.abs(q.x + q.len - c.x) < 3);
    if (by) by.len = c.x + c.len - by.x; else C.push({ ...c });
  }
  const LINK = C.length;
  L.chains.forEach((c, i) => C.push({ on: "chain", chain: i, x: c.x, y: c.y - c.len, len: 0 }));
  /** Where he can sling from: five places along a carpet; on a chain, five on the way out and the same five on the way back. */
  const starts = (c) => {
    const five = [0, 0.25, 0.5, 0.75, 1], still = { chain: -1, vx: 0, vy: 0 };
    if (c.on === "chain") return five.flatMap((k) => [1, -1].flatMap((way) => {
      const l = L.chains[c.chain].len + T.SWING.paws + T.SWING.body, th = (k * 2 - 1) * T.SWING.wide * 0.85, om = way * Math.sqrt(2 * (T.SWING.g / l) * (Math.cos(th) - Math.cos(T.SWING.wide)));
      return [{ on: c.on, chain: c.chain, th, x: c.x + Math.sin(th) * l, y: L.chains[c.chain].y - Math.cos(th) * l, vx: om * l * Math.cos(th), vy: om * l * Math.sin(th), phase: 0 }];
    }));
    const phases = c.swap !== undefined ? [1 - c.swap] : L.swaps.length ? [0, 1] : [0];
    return five.flatMap((k) => phases.map((phase) => ({ ...still, on: c.on, phase, ...(side(c) ? { x: c.on === "left" ? c.x + 16.01 : c.x - 16.01, y: c.y + 6 + (c.len - 12) * k } : { x: c.x + 12 + (c.len - 24) * k, y: c.on === "floor" ? c.y + 16.01 : c.y - 16.01 }) })));
  };
  const find = (on, x, y) => C.findIndex((c) => c.on === on && on !== "chain" && (!side(c) ? Math.abs(c.y - y) < 18 && x > c.x - 18 && x < c.x + c.len + 18 : Math.abs(c.x - x) < 18 && y > c.y - 12 && y < c.y + c.len + 12));
  const go = C.map((c, i) => {
    const best = new Map();
    for (const { phase, th, ...s } of starts(c)) {
      const got = new Map();
      sim.phase = phase; sim.chains.forEach((q, k) => { q.th = k === c.chain ? th : 0; });
      Object.assign(d, s);
      if (sim.touch(s.x, s.y) >= 0) continue;
      for (let a = 0; a < 360; a += DA) for (let p = DP; p <= 1.001; p += DP) {
        Object.assign(d, s);
        const an = (a / 180) * Math.PI, g = sim.leave(Math.cos(an), Math.sin(an));
        if (!g) continue;
        for (const kick of kicks ? [false, true] : [false]) {
          const f = sim.start(g[0], g[1], p);
          let left = kick ? 2 : 0;
          for (let q = 0; q < 320; q++) {
            if (left && f.vy < 40) { left--; f.vy = Math.max(f.vy, 0) + T.SHOT.kick; f.dart = 0; }
            const h = sim.fly(f, 1 / 120);
            if (sim.still(f.x, f.y)) break;
            if (h && h.soft) { const j = h.on === "chain" ? LINK + h.i : h.lip ? find("floor", h.lip.x + h.lip.way * 14, h.lip.y + 16.01) : find(h.on, f.x, f.y); if (j >= 0 && j !== i) got.set(j, (got.get(j) ?? 0) + DA * DP * 100); break; }
          }
        }
      }
      for (const [j, v] of got) if (v > (best.get(j) ?? 0)) best.set(j, v);
    }
    return best;
  });
  const base = L.rooms[0].from, name = (c) => { const y = c.y - base; return `${c.on}${c.swap === undefined ? "" : " swap" + c.swap} x${Math.round(c.x)}-${Math.round(c.x + (side(c) ? 0 : c.len))} y${Math.round(y)}${side(c) ? "-" + Math.round(y + c.len) : ""}`; };
  const floor = (y) => C.flatMap((c, i) => (c.on === "floor" && Math.abs(c.y - y) < 5 ? [i] : [])), goal = floor(L.rooms[0].to), at = floor(base).sort((a, b) => Math.abs(C[a].x + C[a].len / 2 - L.rooms[0].x) - Math.abs(C[b].x + C[b].len / 2 - L.rooms[0].x))[0];
  const w = C.map(() => 0), next = C.map(() => -1), seen = new Set(), way = [];
  goal.forEach((i) => (w[i] = 1e9));
  for (let more = true, r = 0; more && r < 250; r++) { more = false; C.forEach((c, i) => { for (const [j, k] of go[i]) { const v = Math.min(k, w[j]); if (v > w[i]) { w[i] = v; next[i] = j; more = true; } } }); }
  for (let i = at; !goal.includes(i) && !seen.has(i); ) { seen.add(i); const j = next[i]; if (j < 0) { way.push([0, name(C[i]), "nowhere"]); break; } way.push([go[i].get(j), name(C[i]), name(C[j])]); i = j; }
  return { n, kicks, way };
}
if (!isMainThread && workerData.ease) parentPort.on("message", (n) => parentPort.postMessage(look(n)));
else if (main) {
  const todo = T.SECTIONS.map((_, i) => i), out = [];
  await Promise.all(os.cpus().map(() => new Promise((done, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { file, ease: true } }), next = () => { const i = todo.shift(); if (i === undefined) { w.terminate(); done(); } else w.postMessage(i); }; w.on("message", (r) => { out.push(r); next(); }); w.on("error", no); next(); })));
  for (const { n, kicks, way } of out.sort((a, b) => a.n - b.n)) {
    const [v, from, to] = [...way].sort((a, b) => a[0] - b[0])[0];
    if (v < TIGHT) process.exitCode = 1;
    console.log(v < TIGHT ? "NO " : "ok ", String(n).padStart(2), T.SECTIONS[n].name.padEnd(20), `${way.length} steps${kicks ? " with a kick" : ""}, tightest ${Math.round(v)}: ${from} → ${to}`);
  }
}
