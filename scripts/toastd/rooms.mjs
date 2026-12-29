// Plays TOASTD's test rooms. First, what a room is about has to be needed: without the chain, with the doors shut, with
// blocks that never swap, nobody gets out (every angle, five strengths, from everywhere he can hold on; what moves is left
// out). Then the bot plays each one for real, all at once (bot.mjs).
//   node scripts/toastd/rooms.mjs <atlas.json> [arc|dart]
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { T } from "./climb.mjs";
const file = process.argv[2], flight = process.argv[3] ?? "arc", L = T.buildLevel(JSON.parse(fs.readFileSync(file, "utf8"))), rooms = L.rooms.filter((r) => !r.pool);
const name = (r) => L.stages.find((q) => r.from < q.to).name;

/** Does anyone reach the top of this room when that is taken away? */
function without(room, what) {
  const sim = new T.Sim(what === "chain" ? { ...L, chains: [] } : what === "swap" ? { ...L, swaps: [] } : L), d = sim.dog, h = L.hatches.find((q) => q.foot === room.from), seen = new Set();
  sim.flight = flight;
  let edge = [{ x: h.x, y: room.from + T.R + 0.01, on: "floor" }], top = 0;
  while (edge.length) {
    const next = [];
    for (const s of edge) for (let a = 0; a < 360; a += 6) for (const p of [0.4, 0.55, 0.7, 0.85, 1]) {
      Object.assign(d, s, { haul: 0, lip: null });
      const go = sim.leave(Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180));
      if (!go) continue;
      const f = sim.start(go[0], go[1], p);
      for (let k = 0; k < 420; k++) {
        const hit = sim.fly(f, 1 / 120);
        if (sim.still(f.x, f.y)) break;
        if (!hit?.soft) continue;
        const l = hit.lip, n = l ? { x: l.x + l.way * 14, y: l.y + T.R + 0.01, on: "floor" } : { x: f.x, y: f.y, on: hit.on };
        if (n.y < room.from - 20) break;
        top = Math.max(top, n.y - room.from);
        const id = `${n.on}:${Math.round(n.x / 12)}:${Math.round(n.y / 12)}`;
        if (!seen.has(id)) { seen.add(id); if (n.y < room.to) next.push(n); }
        break;
      }
    }
    edge = next;
  }
  return top;
}
let bad = 0;
for (const [short, what, said] of [["The chain", "chain", "without its chains"], ["Door guards", "door", "with its doors shut"], ["Swap blocks", "swap", "with blocks that never swap"]]) {
  const r = rooms.find((q) => name(q) === short), top = Math.round(without(r, what)), out = top > r.to - r.from;
  if (out) bad++;
  console.log(`${short}: ${said} he gets ${top} of ${r.to - r.from} up${out ? ", AND OUT" : ""}`);
}
await Promise.all(rooms.map((r) => new Promise((done) => {
  const i = L.hatches.findIndex((q) => q.foot === r.to), b = spawn(process.execPath, [path.join(import.meta.dirname, "bot.mjs"), file, flight, String(i)]);
  let out = "";
  b.stdout.on("data", (x) => (out += x));
  b.on("close", () => { if (!out.includes("ok")) bad++; console.log(`${name(r)}: ${out.trim().replace(/^.*hatch \d+ /, "")}`); done(); });
})));
process.exitCode = bad ? 1 : 0;
