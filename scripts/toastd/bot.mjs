// A dog that plays TOASTD by itself: the real rules, with saws, coils, turrets and guards moving. From each hatch it
// tries slings (waiting a moment, shooting first when something is in reach) and keeps the ones that get higher without
// being hurt, until it stands at the next hatch. Its aim shakes a little, as a thumb's does.
//   node scripts/toastd/bot.mjs <atlas.json> [arc|dart] [from hatch, 0 is the start] [seed]
import fs from "node:fs";
import { T } from "./climb.mjs";
const atlas = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), flight = process.argv[3] ?? "arc", from = process.argv[4], L = T.buildLevel(atlas);
let seed = +(process.argv[5] ?? 7);
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const DT = 1 / 120, keep = ["t", "dog", "aim", "crates", "mines", "turrets", "bolts", "foes", "bones", "at", "won", "calm", "chains", "doors", "phase", "inside"];
const save = (s) => structuredClone(Object.fromEntries(keep.map((k) => [k, s[k]])));
const load = (s, o) => { Object.assign(s, structuredClone(o)); s.ev = []; s.queued = null; };
const sim = new T.Sim(L);
sim.flight = flight;

// it can count lamps: of a shut door, only the guard whose turn it is
const guards = () => L.doors.flatMap((o, i) => (sim.doors[i].open ? [] : [{ x: T.GUARD(o.order.indexOf(sim.doors[i].next + 1)), y: o.y - 6 }]));

function hatch(i, budget) {
  sim.jump(i - 1); sim.ev = [];
  for (let k = 0; k < 60; k++) sim.step(DT);
  const root = { s: save(sim), y: sim.dog.y, n: 0, hurts: 0, shots: 0, time: 0 }, open = [root], seen = new Map();
  let tries = 0, best = root;
  const base = (o) => o.y - o.n * 26 - o.hurts * 160 - o.time * 6, worth = (o) => base(o) - (o.used ?? 0) * 22;
  while (tries < budget && open.length) {
    open.sort((a, b) => worth(b) - worth(a));
    const o = open[0];
    o.used = (o.used ?? 0) + 1;
    for (let a = 0; a < 12; a++) {
      tries++;
      load(sim, o.s);
      const d = sim.dog, was = d.hearts;
      let time = 0, shots = 0;
      const go = (sec) => { for (let k = 0; k < sec / DT && !d.down; k++) { sim.step(DT); time += DT; } };
      go(rnd() < 0.5 ? 0.12 : rnd() * 1.7);
      // something in reach of the gun, half of the time
      if (rnd() < 0.5) {
        const m = [...L.crates.filter((_, i) => sim.crates[i]), ...L.mines.filter((_, i) => sim.mines[i]), ...L.turrets.filter((_, i) => sim.turrets[i].hp > 0), ...sim.foes.filter((f) => !f.dead), ...guards()].filter((q) => Math.hypot(q.x - d.x, q.y - d.y) < 240);
        if (m.length) { const q = m[Math.floor(rnd() * m.length)], l = Math.hypot(q.x - d.x, q.y + 6 - d.y) || 1; sim.setAim((q.x - d.x) / l, (q.y + 6 - d.y) / l, 60); sim.shoot(); sim.drop(); shots++; go(0.2 + rnd() * 0.4); }
      }
      if (!d.on || d.down) continue;
      // it reads the preview, as a player does: a pull that ends on carpet, not much lower than here
      let an = 0, p = 0;
      for (let k = 0; k < 30; k++) {
        an = rnd() * Math.PI * 2; p = 0.2 + 0.8 * rnd();
        const see = sim.path(Math.cos(an), Math.sin(an), p);
        if (see && see.soft && !see.hurts && see.pts[see.pts.length - 1][1] > d.y - 50 && see.pts.length > 3) break;
      }
      // a thumb is off by a few degrees
      const off = (rnd() - 0.5) * 0.09;
      if (!sim.leave(Math.cos(an), Math.sin(an))) continue;
      sim.setAim(Math.cos(an + off), Math.sin(an + off), 12 + 92 * p); sim.release();
      let k = 0;
      for (; k < 420 && !d.on && !d.down; k++) { sim.step(DT); time += DT; }
      if (d.down || !d.on) continue;
      const n = { s: save(sim), y: d.y, n: o.n + 1, hurts: o.hurts + Math.max(0, was - d.hearts), shots: o.shots + shots, time: o.time + time };
      if (sim.at >= i) return { ok: true, tries, slings: n.n, shots: n.shots, hurts: n.hurts, time: n.time };
      const id = `${d.on}:${Math.round(d.x / 24)}:${Math.round(d.y / 24)}:${sim.crates.filter(Boolean).length}:${sim.foes.filter((f) => f.dead).length}:${sim.phase}:${sim.doors.map((o) => (o.open ? 3 : o.next)).join("")}${d.on === "chain" ? `:${Math.round(sim.t * 4) % 9}` : ""}`, old = seen.get(id);
      if (old && base(old) >= base(n) - 40) continue;
      seen.set(id, n); open.push(n);
      if (n.y > best.y) best = n;
    }
  }
  if (process.env.WHY) console.log(open.sort((a, b) => b.y - a.y).slice(0, 6).map((o) => `y ${Math.round(o.y)} x ${Math.round(o.s.dog.x)} ${o.s.dog.on} used ${o.used ?? 0} hearts ${o.s.dog.hearts} foes ${o.s.foes.map((f) => +!f.dead).join("")} mines ${o.s.mines.map(Number).join("")} crates ${o.s.crates.map(Number).join("")}`).join("\n"));
  return { ok: false, tries, y: Math.round(best.y), next: Math.round(L.hatches[i].y) };
}
// every room begins at a hatch of its own, that nothing climbs to
const todo = from === undefined ? L.hatches.map((_, i) => i).filter((i) => !L.hatches[i].start) : [+from];
for (const i of todo) {
  const r = hatch(i, 9000);
  console.log(flight, `hatch ${i}`, r.ok ? `ok · ${r.slings} slings, ${r.shots} shots, hurt ${r.hurts}, ${r.time.toFixed(1)} s (${r.tries} tries)` : `STUCK at ${r.y} of ${r.next} (${r.tries} tries)`);
}
