// Plays TOASTD's pool rooms with the game's own physics: from everywhere he can hold on in a table, every angle and
// strength. Each table has to be out of reach with bare walls, and within it with the bands on; then, how much room for
// error the best way through leaves a thumb, shot by shot.
//   node scripts/toastd/pool.mjs <atlas.json> [arc|dart]
import fs from "node:fs";
import { T } from "./climb.mjs";
const atlas = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), flight = process.argv[3] ?? "arc", L = T.buildLevel(atlas), POWERS = [0.4, 0.55, 0.7, 0.85, 1];

function play(room, bands) {
  const level = { ...L, springs: L.springs.filter(bands) }, sim = new T.Sim(level), d = sim.dog, h = L.hatches.find((q) => Math.abs(q.foot - room.from) < 2);
  sim.flight = flight;
  const at = (s) => Object.assign(d, { x: s.x, y: s.y, on: s.on, haul: 0, lip: null });
  const shot = (s, deg, p) => {
    at(s);
    const an = (deg * Math.PI) / 180, go = sim.leave(Math.cos(an), Math.sin(an));
    if (!go) return null;
    const f = sim.start(go[0], go[1], p);
    for (let k = 0; k < 420; k++) {
      const hit = sim.fly(f, 1 / 120);
      if (sim.still(f.x, f.y)) return null;
      if (!hit?.soft) continue;
      const l = hit.lip;
      return l ? { x: l.x + l.way * 14, y: l.y + T.R + 0.01, on: "floor", banks: f.banks, lip: true } : { x: f.x, y: f.y, on: hit.on, banks: f.banks };
    }
    return null;
  };
  const key = (s) => `${s.on}:${Math.round(s.x / 12)}:${Math.round(s.y / 12)}`, won = (s) => s.on === "floor" && s.y > room.to;
  const first = { x: h.x, y: room.from + T.R + 0.01, on: "floor", n: 0, banks: 0 }, seen = new Map([[key(first), first]]);
  let edge = [first], goal = null, top = first.y;
  while (edge.length) {
    const next = [];
    for (const s of edge) for (let a = 0; a < 360; a += 5) for (const p of POWERS) {
      const n = shot(s, a, p);
      if (!n || n.y < room.from - 20) continue;
      top = Math.max(top, n.y);
      Object.assign(n, { from: s, a, p, n: s.n + 1 });
      if (won(n)) { if (!goal) goal = n; continue; }
      if (!seen.has(key(n))) { seen.set(key(n), n); next.push(n); }
    }
    edge = next;
  }
  return { goal, seen, shot, won, top: top - room.from };
}

let bad = 0;
L.rooms.filter((room) => room.pool).forEach((room, i) => {
  const bare = play(room, () => false), r = play(room, () => true);
  if (bare.goal || !r.goal) bad++;
  // a band nobody needs is one to take away
  const idle = L.springs.filter((q) => q.y > room.from && q.y < room.to && play(room, (o) => o !== q).goal).map((q) => `${q.on} ${q.y - room.from}`);
  console.log(`table ${i + 1}: ${r.goal ? "clears" : "CAN'T BE CLEARED"} with the bands, ${bare.goal ? "ALSO WITHOUT THEM" : `without them he gets ${Math.round(bare.top)} of ${room.to - room.from} up`}`);
  if (idle.length) console.log(`   it clears without this band too: ${idle.join(', ')}`);
  if (!r.goal) { console.log(`   gets ${Math.round(r.top)} up; holds: ${[...r.seen.values()].map((s) => `${s.on} ${Math.round(s.x)},${Math.round(s.y - room.from)}`).slice(0, 14).join(" · ")}`); return; }
  // the kindest way through, from carpet to carpet: each shot judged by the widest run of angles that makes it, from
  // the best spot to stand on, at one strength
  const carpet = (q) => r.won(q) ? "out" : L.carpets.findIndex((c) => c.on === q.on && (q.on === "floor" || q.on === "ceil" ? q.x > c.x - 17 && q.x < c.x + c.len + 17 && Math.abs(q.y - (c.y + (q.on === "floor" ? T.R : -T.R))) < 3 : q.y > c.y - 10 && q.y < c.y + c.len + 10 && Math.abs(q.x - (c.x + (q.on === "left" ? T.R : -T.R))) < 3));
  const links = new Map();
  for (const q of r.seen.values()) for (const p of POWERS) {
    const from = carpet(q);
    let to = null, run = 0, banks = 0;
    for (let a = 0; a <= 540; a++) {
      const n = r.shot(q, a, p), c = n ? carpet(n) : null, same = c !== null && c === to && n.banks === banks;
      run = same ? run + 1 : c !== null && c !== from ? 1 : 0;
      to = c === from ? null : c; banks = n?.banks ?? 0;
      const k = `${from}>${to}`;
      if (run && run > (links.get(k)?.w ?? 0)) links.set(k, { from, to, w: run, a: a - run / 2, p, banks, q });
    }
  }
  const start = carpet([...r.seen.values()][0]), best = new Map([[start, { w: 999, way: [] }]]);
  for (let pass = 0; pass < 8; pass++) for (const l of links.values()) { const b = best.get(l.from); if (!b) continue; const w = Math.min(b.w, l.w); if (w > (best.get(l.to)?.w ?? 0)) best.set(l.to, { w, way: [...b.way, l] }); }
  for (const l of best.get("out").way) console.log(`   from ${l.q.on} ${Math.round(l.q.x)},${Math.round(l.q.y - room.from)}: ${l.banks} ${l.banks === 1 ? "cushion" : "cushions"}, ${l.w}° of room around ${Math.round(l.a % 360)}°, pull ${l.p}`);
});
process.exitCode = bad ? 1 : 0;
