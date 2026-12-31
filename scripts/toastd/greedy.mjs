// Somebody who has never seen the room: he only does what looks good. From where he stands he takes the pull that leaves him
// highest, as the aim shows it, a few degrees off and a little late; he shoots what he can see, picks up what lies there, and tries
// a roll or his second jump when a plain sling gets him no further. No route, no plan. If he gets out in a few more slings than the
// ideal way up, the room says by itself what it wants; if he goes round in circles, it doesn't (Marcos, 31 Dec: "counter intuitive").
//   node scripts/toastd/greedy.mjs <atlas.json> [rooms, by commas] [plays]
import os from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { T, atlasOf, save } from "./play.mjs";
import { stage } from "./route.mjs";
const DT = 1 / 120, OFF = 3.5, first = (n) => T.SECTIONS.findIndex((q) => q.needs.includes(n)), SWORD = first("slash"), ROLL = first("roll"), AGAIN = first("second");

function plays(n, count, atlas) {
  const S = stage(n, atlas), { L, sim, d, base, out, load, near, done, fire, timed } = S, start = save(sim), all = []; let seed = 4321 + n * 77;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296), bell = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
  const shut = () => L.cells.some((_, i) => !sim.cells[i]) || L.gates[0].turrets.some((t) => sim.turrets[t].hp > 0) || sim.doors.some((o) => !o.open);
  /** What he can hit from here, with any gun of his: the nearest first. */
  const sees = () => {
    const list = [...L.doors.flatMap((o, i) => (sim.doors[i].open ? [] : [0, 1, 2].filter((j) => !sim.doors[i].hit[j] && o.order[j] - 1 <= sim.doors[i].next).map((j) => ({ x: T.GUARD(j), y: o.y - 6 })))), ...L.cells.flatMap((q, i) => (sim.cells[i] ? [] : [q])), ...L.turrets.flatMap((q, i) => (sim.turrets[i].hp > 0 ? [q] : []))].filter((q) => q.y - base < T.SECTIONS[n].h).sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y));
    const s = save(sim), was = done();
    for (const g of [d.gun, 1, 2, 3].filter((g, i, a) => g && g <= d.have && a.indexOf(g) === i)) for (const q of list) { load(sim, s); if (d.gun !== g) { sim.arm(g); for (let i = 0; i < 60; i++) sim.step(DT); } for (let i = 0; i < 240 && !d.shells; i++) sim.step(DT); fire(g, q); for (let i = 0; i < 24; i++) sim.step(DT); if (done() > was) { load(sim, s); return [g, q]; } }
    load(sim, s); return null;
  };
  const known = new Map();
  /** The pull that looks best: how high it leaves him, with a little room on both sides of it. `been` is where he has had enough of. */
  const look = (been) => {
    const id = timed ? null : [Math.round(d.x / 10), Math.round(d.y / 10), d.on, sim.phase, done(), d.have].join(" ");
    let found = id && known.get(id);
    if (!found) {
      found = []; const s = save(sim), y0 = d.y, had = done(), locked = shut();
      for (const air of [[], ...(n >= SWORD && locked && !d.have ? [["slash"]] : []), ...(n >= AGAIN ? [["again"]] : []), ...(n >= ROLL ? [["roll"]] : [])]) {
        for (const lean of air[0] === "again" ? [0, 30, -30] : [0]) for (const p of [1, 0.75, 0.5]) {
          const row = [];
          // off the floor in a ball, on his own
          if (air[0] === "roll" && p === 0.5 && d.on === "floor" && n > ROLL) { load(sim, s); if (S.fly(Math.PI / 2, null, [], () => !d.down, false)) found.push({ a: 90, p: null, air: [], lean, x: d.x, y: d.y, out: out(), got: done() - had, worth: (out() ? 900 : d.y - y0) + (T.SECTIONS[n].learn === "roll up" ? 60 : -20) }); }
          for (let a = 20; a <= 160; a += 5) { load(sim, s); const ok = S.fly((a * Math.PI) / 180, p, air, () => !d.down, false, lean); row.push(ok ? { a, p, air, lean, x: d.x, y: d.y, out: out(), got: done() - had } : null); }
          row.forEach((q, i) => { if (!q) return; let w = 1; for (const way of [-1, 1]) for (let j = i + way; row[j] && Math.abs(row[j].y - q.y) < 8 && row[j].out === q.out && row[j].got === q.got && Math.abs(j - i) < 3; j += way) w++; found.push({ ...q, worth: (q.out ? 900 : q.y - y0) + q.got * 300 + Math.min(4, w) * 14 - (air.length ? 60 : 0) }); });
        }
        if (found.some((q) => q.out || q.got || q.y - y0 > 90)) break;
      }
      load(sim, s); if (id) known.set(id, found);
    }
    return found.map((q) => ({ ...q, now: q.worth - 130 * (been.get(`${Math.round(q.x / 60)} ${Math.round(q.y / 30)}`) ?? 0) })).sort((a, b) => b.now - a.now)[0];
  };
  const said = [];
  for (let q = 0; q < count; q++) {
    load(sim, start); d.hearts = T.HEARTS; sim.calm = true;
    let slings = 0, hurts = 0, falls = 0, time = 0, seen = 0, idle = 0; const been = new Map(), by = {}, past = new Set();
    const step = () => { sim.step(DT); time += DT; for (const e of sim.ev) { if (e.t === "hurt" || e.t === "dead") { hurts++; by[e.by] = (by[e.by] ?? 0) + 1; } if (e.t === "dead") falls++; } sim.ev = []; };
    const go = (sec) => { for (let t = 0; t < sec && !out(); t += DT) { step(); const at = d.on && d.sword < 0 && !d.down && n >= SWORD && (sim.foes.some((f, i) => !f.dead && Math.hypot(f.x - d.x, sim.middle(i) - d.y) < 80) || L.crates.some((c, i) => sim.crates[i] && Math.hypot(c.x - d.x, c.y - d.y) < 80) || L.cells.some((c, i) => !sim.cells[i] && Math.hypot(c.x - d.x, c.y - d.y) < 62)); seen = at ? seen + DT : 0; if (seen > 0.28) { sim.slash(); seen = 0; } if (d.down) { for (let j = 0; j < 200 && d.down; j++) step(); sim.revive(); sim.calm = true; return; } } };
    while (!out() && slings < 60 && time < 240 && idle < 80) {
      if (!d.on || d.down || d.haul > 0 || d.stun > 0) { go(0.1); idle++; continue; }
      go(0.35 + rnd() * 0.5); idle++; if (!d.on || d.down || out()) continue;
      const here = `${Math.round(d.x / 60)} ${Math.round((d.y) / 30)}`; been.set(here, (been.get(here) ?? 0) + 1);
      // a gun on the floor beside him; and what stands in the way of a beam or a slit he rolls to
      const gun = L.guns.find((g, i) => sim.guns[i] && Math.abs(g.y - 34 - (d.y - T.R)) < 20 && Math.abs(g.x - d.x) > 20);
      if (gun && d.on === "floor") { sim.roll(gun.x > d.x ? 1 : -1); go(0.7); continue; }
      if (sim.traps[0]?.on && !sim.traps[0].over && d.y > sim.L.traps[0].y) { for (let j = 0; j < 240 && !sim.traps[0].over && !d.down; j++) { if (near(66, 0) && d.sword < 0 && rnd() < 0.09) sim.slash(); step(); } if (d.down) go(DT); idle = 0; continue; }
      // a light on his own floor, and only his sword: he goes there. And a beam across his floor with no way over it: he does what the words say
      const lamp = !d.have && L.cells.find((c, i) => !sim.cells[i] && Math.abs(c.y - d.y) < 30), bar = n >= ROLL && d.on === "floor" && L.beams.find((b) => !past.has(b) && b.x === b.tx && b.y < d.y + 20 && b.ty > d.y + 20);
      if (lamp && d.on === "floor") { sim.roll(lamp.x > d.x ? 1 : -1); go(0.7); continue; }
      if (bar) { const s = save(sim), up = look(new Map()); load(sim, s); if (T.SECTIONS[n].learn === "roll" || !up || (!up.out && up.y - d.y < 90)) { const way = Math.sign(bar.x - d.x) || 1; if (Math.abs(bar.x - d.x) < 34) { sim.roll(-way); go(0.7); } else { sim.roll(way); go(0.7); if ((d.x - bar.x) * way > 0) past.add(bar); } continue; } }
      if (shut() && d.have) { const f = sees(); if (f) { if (d.gun !== f[0]) { sim.arm(f[0]); go(0.6); } if (!d.shells) go(1); fire(f[0], f[1], bell() * 2); go(0.3); continue; } }
      const want = look(been);
      if (!want || (want.y - d.y < 20 && !want.out && !want.got && d.on === "floor" && n >= ROLL && rnd() < 0.5)) { if (d.on === "floor") { if (rnd() < 0.3) sim.roll(0, bell() * 0.1); else sim.roll(rnd() < 0.5 ? -1 : 1); } go(0.8); if (!want) continue; continue; }
      if (process.env.LOG) said.push(`${q}: ${Math.round(d.x)},${Math.round(d.y - base)} ${d.on} → ${want.a}°/${want.p} ${want.air} → ${Math.round(want.x)},${Math.round(want.y - base)}${want.out ? " out" : ""}`);
      slings++; idle = 0;
      if (want.p === null) { sim.roll(0, bell() * 0.1); go(1.2); continue; }
      const an = ((want.a + bell() * OFF) * Math.PI) / 180;
      if (!sim.leave(Math.cos(an), Math.sin(an))) continue;
      sim.setAim(Math.cos(an), Math.sin(an), 12 + 92 * Math.min(1, want.p + (want.p < 1 ? bell() * 0.06 : 0))); sim.release();
      let todo = want.air[0]; const late = todo === "roll" ? 0.2 + rnd() * 0.35 : 0.4 + rnd() * 0.4;
      for (let t = 0; t < 5 && !out() && (!d.on || d.haul > 0) && !d.down; t += DT) { step(); if (!d.on && todo && (todo === "slash" ? near(62, 0.1) : t >= late)) { const l = ((want.lean + bell() * 8) * Math.PI) / 180; if (todo === "roll") sim.roll(0, Math.sin(l)); else if (todo === "slash") sim.slash(); else { sim.setAim(Math.sin(l), Math.cos(l), 104); sim.release(); } todo = null; } }
      if (d.down) go(DT);
    }
    all.push({ ok: out(), slings, hurts, falls, time, by });
  }
  const mid = (f) => all.map(f).sort((a, b) => a - b)[Math.floor(all.length / 2)], mean = (f) => all.reduce((a, q) => a + f(q), 0) / all.length, by = {};
  for (const q of all) for (const [k, v] of Object.entries(q.by)) by[k] = (by[k] ?? 0) + v / count;
  return { n, said, ok: mean((q) => +q.ok), slings: mid((q) => q.slings), need: (T.SECTIONS[n].route ?? []).filter(([h]) => /^(sling|up)/.test(h)).length, hurts: mean((q) => q.hurts), falls: mean((q) => q.falls), time: mid((q) => q.time), by };
}
if (!isMainThread) { if (workerData.greedy) { const atlas = atlasOf(workerData.file); parentPort.on("message", (n) => { let r; try { r = plays(n, workerData.count, atlas); } catch (e) { r = { n, fail: String(e.stack ?? e).slice(0, 400) }; } parentPort.postMessage(r); }); } }
else {
  const file = process.argv[2], todo = process.argv[3] && process.argv[3] !== "all" ? process.argv[3].split(",").map(Number) : T.SECTIONS.map((_, i) => i), count = +(process.argv[4] ?? 16), all = [];
  await Promise.all(os.cpus().map(() => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { file, greedy: true, count } }), next = () => { const i = todo.shift(); if (i === undefined) { w.terminate(); ok(); } else w.postMessage(i); }; w.on("message", (r) => { all.push(r); next(); }); w.on("error", no); next(); })));
  let bad = 0;
  for (const r of all.sort((a, b) => a.n - b.n)) {
    if (r.fail) { bad++; console.log("NO ", r.n, r.fail); continue; }
    if (process.env.LOG) console.log(r.said.join("\n"));
    const good = r.ok >= 0.9 && r.slings <= r.need * 3 + 4 && r.falls <= 0.5; if (!good) bad++;
    console.log(good ? "ok " : "NO ", String(r.n).padStart(2), T.SECTIONS[r.n].name.padEnd(20), `out ${Math.round(r.ok * 100)} %`, `${r.slings} slings (${r.need} would do)`, `${Math.round(r.time)} s`, `hurt ×${r.hurts.toFixed(1)}`, `down ×${r.falls.toFixed(2)}`, Object.entries(r.by).map(([k, v]) => `${k} ×${v.toFixed(1)}`).join(", "));
  }
  console.log(bad ? `${bad} rooms don't say what they want` : "whoever does what looks good gets through all of them");
  process.exitCode = bad ? 1 : 0;
}
