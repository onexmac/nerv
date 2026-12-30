// The way on (Marcos, 30 Dec: "a hole that spin locks itself up, no overflow of the character into a hazard above. Hydrant on top of
// the hole", and "player can get hurt by coming from below"):
//   the port takes him from below, straight or slanting, and as he turns to fall, however fast he goes; it carries him through where nothing
//   can hurt him, sets him down beside the hydrant and is shut behind him; while a cell feeds it, it's a wall; and where he comes
//   down he can stand as long as he likes. And whoever climbs up an edge from below isn't hurt on the way, nor before he can look round.
//   node scripts/toastd/port.mjs <atlas.json>
import { T, atlasOf } from "./play.mjs";
const atlas = atlasOf(process.argv[2]), L = T.buildLevel(atlas), DT = 1 / 120, HARMS = new Set(["hurt", "dead"]);
let bad = 0;
const ok = (what, is, more = "") => { if (!is) bad++; console.log(is ? "ok " : "NO ", what, more); };
const open = (s, i) => { L.gates[i].cells.forEach((c) => { s.cells[c] = 1e9; }); L.gates[i].turrets.forEach((c) => { s.turrets[c].hp = 0; }); if (s.traps[i]) s.traps[i].over = true; };
const into = (i) => { const s = new T.Sim(L); s.enter(i); for (let k = 0; k < 10; k++) s.step(DT); s.ev = []; return s; };

{ let n = 0; const missed = [], wrong = [], hurt = [], jumps = []; let long = 0;
  for (const [i, g] of L.gates.entries()) for (const [ox, oy, vx, vy] of [[0, -40, 0, 500], [0, -40, 0, 990], [-60, -40, 300, 700], [60, -40, -300, 700], [-90, -42, 200, 500], [90, -42, -200, 500], [0, -24, 60, -60], [-84, -26, 120, 40], [84, -26, -120, 40]]) {
    const s = into(i), d = s.dog, foot = g.top - T.PORT.tall; if (g.x + ox < 52 || g.x + ox > 308) continue;
    open(s, i); s.step(DT); s.calm = false; n++;
    Object.assign(d, { x: g.x + ox, y: foot + oy, vx, vy, on: null, hold: -1, air: 0.2, peak: foot + oy });
    const ev = []; let k = 0; for (; k < 60 && d.port < 0 && !d.on; k++) { s.step(DT); ev.push(...s.ev); s.ev = []; }
    if (d.port !== i) { missed.push(`${i}: ${ox},${oy} at ${vx},${vy}`); continue; }
    let was = [d.x, d.y], t = 0; for (; t < 200 && d.port >= 0; t++) { s.step(DT); ev.push(...s.ev); s.ev = []; if (Math.hypot(d.x - was[0], d.y - was[1]) > 14) jumps.push(`${i}: ${Math.round(Math.hypot(d.x - was[0], d.y - was[1]))} at ${(t * DT).toFixed(2)}`); was = [d.x, d.y]; }
    long = Math.max(long, t * DT);
    const last = i === L.rooms.length - 1, q = L.rooms[i + 1];
    if (s.at !== i || !s.gates[i] || d.on !== "floor" || Math.abs(d.y - T.R - g.top) > 1 || (!last && (s.room !== i + 1 || Math.abs(d.x - q.x) > 1))) wrong.push(`${i}: room ${s.room}, ${d.on} ${Math.round(d.x)},${Math.round(d.y - g.top)}`);
    for (let k = 0; k < 90; k++) { s.step(DT); ev.push(...s.ev); s.ev = []; }
    if (ev.some((e) => HARMS.has(e.t))) hurt.push(i); if (!ev.some((e) => e.t === "hatch" && e.i === i)) wrong.push(`${i}: no light`); if (last && !s.won) wrong.push("the last one isn't the end");
  }
  ok("it takes him from below, straight or slanting, and as he turns to fall", !missed.length, `${n} ways in ${missed.join(" · ")}`);
  ok("and he's up there beside a lit hydrant, with it shut behind him", !wrong.length, wrong.slice(0, 4).join(" · ")); ok("in one move, without a jump", !jumps.length, `${long.toFixed(2)} s ${jumps.slice(0, 4).join(" · ")}`); ok("nothing hurts him on the way", !hurt.length, hurt.join(" ")); }

{ const bad = [];
  for (const [i, h] of L.hatches.entries()) {
    const g = L.gates[i];
    // what stands in the room above, but for the walls and the floors
    const boxes = L.solids.filter((q, k) => k > 1 && q.gate === undefined && q.w < 280 && q.y > h.foot - 2 && q.y < h.foot + 400), meets = (x, y, w, up) => boxes.some((q) => q.x < x + w && q.x + q.w > x - w && q.y < y + up && q.y + q.h > y);
    if (meets(h.x, h.foot + 2, 20, 62)) bad.push(`${i + 1}: something over the hydrant`);
    for (let k = 0; k <= 1; k += 0.05) if (meets(g.x + g.side * T.PORT.land * (1 - (1 - k) ** 1.5), g.top + T.PASS.hop * 4 * k * (1 - k) + 1, T.R - 2, 2 * T.R - 2)) { bad.push(`${i + 1}: something in his way down`); break; }
  }
  ok("the hydrant has its place, and so has he coming down", !bad.length, bad.join(" · ")); }

{ const through = [];
  for (const [i, g] of L.gates.entries()) if (g.cells.length + g.turrets.length) { const s = into(i), d = s.dog; Object.assign(d, { x: g.x, y: g.top - T.PORT.tall - 40, vx: 0, vy: 900, on: null, hold: -1 }); for (let k = 0; k < 40; k++) s.step(DT); if (d.port >= 0 || d.y > g.top - T.PORT.tall) through.push(i); }
  ok("while something feeds it, it's a wall", !through.length, through.join(" ")); }

{ const hurt = [];
  for (let i = 0; i < L.rooms.length; i++) { const s = into(i); s.calm = false; for (let k = 0; k < 2400 && !hurt.includes(i); k++) { s.step(DT); if (s.ev.some((e) => HARMS.has(e.t))) hurt.push(i); s.ev = []; } }
  ok("where he comes down he can stand for twenty seconds, with everything awake", !hurt.length, hurt.map((i) => T.SECTIONS[i].name).join(", ")); }

{ // up over every edge of every slab from below, at eight moments of whatever moves there
  let n = 0; const hurt = new Map();
  for (const [i, q] of L.rooms.entries()) for (const c of L.carpets) {
    if (c.on !== "floor" || c.crate >= 0 || c.swap !== undefined || c.y < q.from + 60 || c.y > q.to - 60) continue;
    for (const way of [1, -1]) { const x = way > 0 ? c.x - T.R - 3 : c.x + c.len + T.R + 3; if (x < T.WALL + T.R || x > T.W - T.WALL - T.R) continue;
      for (let w = 0; w < 8; w++) { const s = into(i), d = s.dog; s.calm = false; for (let k = 0; k < w * 67; k++) s.step(DT);
        Object.assign(d, { x, y: c.y - 42, vx: way * 120, vy: 220, on: null, hold: -1, air: 0.3, hearts: 3, safe: 0, down: 0 }); s.ev = [];
        let up = false, late = 0; for (let k = 0; k < 160 && late < 60; k++) { s.step(DT); if (d.haul > 0) up = true; else if (up) late++; if (up && s.ev.some((e) => HARMS.has(e.t))) { hurt.set(i, (hurt.get(i) ?? 0) + 1); break; } s.ev = []; }
        if (up) n++; } } }
  ok("nobody is hurt climbing up an edge, nor in the first half second up there", !hurt.size, `${n} climbs ${[...hurt].map(([i, k]) => `${T.SECTIONS[i].name} ×${k}`).join(", ")}`); }
process.exit(bad ? 1 : 0);
