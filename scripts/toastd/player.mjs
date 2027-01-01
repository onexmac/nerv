// Somebody plays TOASTD as he does (his own log: 17 visits, 391 slings), room by room: he knows the way up (`route`) but he's got a
// thumb and not a ruler. He pulls all the way three times out of four, aims a few degrees off, comes with his second move when he
// comes with it (a roll 0.32 s after the sling, 0.53 for the slowest tenth; a swing 0.42 to 0.93; his second jump about as long: it's a sling like the first), and goes on from wherever that leaves him. How
// often does he get hurt, how many tries does it take him, and does he get out?
//   node scripts/toastd/player.mjs <atlas.json> [rooms, by commas] [plays]
import os from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { T, atlasOf, save } from "./play.mjs";
import { stage } from "./route.mjs";
const DT = 1 / 120, GUNS = { shotgun: 1, musket: 2, sniper: 3 };
/** A number drawn between the points of a list: [share, value]. */
const drawn = (list, u) => { for (let i = 1; i < list.length; i++) if (u <= list[i][0]) { const [a, x] = list[i - 1], [b, y] = list[i]; return x + ((y - x) * (u - a)) / (b - a); } return list[list.length - 1][1]; };
const LATE = { roll: [[0, 0.18], [0.5, 0.317], [0.75, 0.433], [0.9, 0.531], [1, 0.75]], slash: [[0, 0.25], [0.5, 0.415], [0.75, 0.549], [0.9, 0.932], [1, 1.1]], again: [[0, 0.3], [0.5, 0.55], [0.75, 0.68], [0.9, 0.8], [1, 0.95]] };
const PULL = [[0, 0.45], [0.25, 0.8], [0.5, 0.97], [0.55, 1], [1, 1]], OFF = 3.5, SWORD = T.SECTIONS.findIndex((q) => q.needs.includes("slash"));

function plays(n, count, atlas) {
  const spec = T.SECTIONS[n].route, S = stage(n, atlas), { L, sim, d, base, out, load, timed, place, near, done, fire, tick } = S, start = save(sim), said = [], all = [], where = new Map(); let seed = 1234 + n * 77;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296), bell = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
  /** What the picture shows him: the middle of the widest run of angles that gets him there with a good long pull. */
  const known = new Map();
  const aim = (k, words, x, y) => {
    const id = timed ? null : `${k} ${Math.round(d.x / 8)} ${Math.round(d.y / 8)} ${d.on} ${sim.crates.map(Number).join("")}`;
    if (id && known.has(id)) return known.get(id);
    const s = save(sim), there = place(x, y), air = words.slice(1); let best = null;
    for (const lean of air.includes("again") || air.includes("roll") ? [0, 20, -20, 40, -40] : [0]) for (const p of [1, 0.85, 0.7]) {
      let run = 0;
      for (let a = 24; a <= 156; a += 4) { load(sim, s); run = S.fly((a * Math.PI) / 180, p, air, there, false, lean) ? run + 1 : 0; if (run && (!best || run > best.run + (p < best.p ? 1 : 0))) best = { run, a: a - (run - 1) * 2, p, lean }; }
    }
    load(sim, s); if (id) known.set(id, best);
    return best;
  };
  for (let q = 0; q < count; q++) {
    load(sim, start); d.hearts = T.HEARTS; sim.calm = true;
    let slings = 0, hurts = 0, falls = 0, time = 0, k = 0, stuck = 0, cuts = 0, high = -1;
    const by = [], step = () => { sim.step(DT); time += DT; for (const e of sim.ev) { if (e.t === "hurt" || e.t === "dead") { hurts++; by.push(e.by); if (process.env.LOG) said.push(["hurt", e.by, Math.round(d.x), Math.round(d.y - base)].join(" ")); where.set(`${k}:${e.by}`, (where.get(`${k}:${e.by}`) ?? 0) + 1); } if (e.t === "dead") falls++; } sim.ev = []; };
    // what comes at him on his feet he cuts down, once he has seen it
    let seen = 0;
    const go = (sec) => { for (let t = 0; t < sec && !out(); t += DT) { step(); const by = d.on && d.sword < 0 && !d.down && n >= SWORD && sim.foes.some((f, i) => !f.dead && Math.hypot(f.x - d.x, sim.middle(i) - d.y) < 80); seen = by ? seen + DT : 0; if (seen > 0.28) { sim.slash(); seen = 0; } if (d.down) { for (let j = 0; j < 200 && d.down; j++) step(); sim.revive(); sim.calm = true; return; } } };
    while (!out() && slings < 60 && time < 240) {
      if (!d.on || d.down || d.haul > 0 || d.stun > 0) { go(0.1); continue; }
      go(0.35 + rnd() * 0.5); if (!d.on || d.down || out()) continue;
      // where in his plan is he? The furthest place of it he's at, and what there was to do there if it isn't done
      let at = -1; spec.forEach(([how, x, y], i) => { if (y !== undefined && y < T.SECTIONS[n].h && /^(sling|up)/.test(how)) { try { if (place(x, y)()) at = i; } catch { /* not there now */ } } });
      // on top of something that belongs to no step: he's past every place below him
      if (at < 0 && d.on === "floor") spec.forEach(([how, , y], i) => { if (y !== undefined && y < T.SECTIONS[n].h && /^(sling|up)/.test(how) && y < d.y - base - T.R) at = i; });
      if (at > high) high = at;
      k = at + 1;
      for (; k < spec.length; k++) {
        const [how, x] = spec[k];
        if (GUNS[how]) { if (L.cells.some((_, c) => !sim.cells[c]) || sim.doors.some((o) => !o.open) || sim.turrets.some((o) => o.hp > 0)) { const f = target(how); if (f) break; } }
        else if (how === "slash") { if (near(80) && cuts < 4) break; }
        else if (how === "roll") { if (d.on === "floor" && Math.abs(d.x - x) > 55 && !(d.have > 0 && GUNS[spec[k + 1]?.[0]] <= d.have)) break; }
        else if (how === "fight") { if (!sim.traps[0]?.over) break; }
        else break;
      }
      if (k >= spec.length) k = spec.length - 1;
      // the way out is still shut and he can see why from here: that first
      if (d.have && L.gates[0].cells.some((c) => !sim.cells[c])) { const g = spec.findIndex(([how], i) => i < k && GUNS[how] && target(how)); if (g >= 0) k = g; }
      const [how, x, y] = spec[k], words = how.split(" ");
      if (process.env.LOG) said.push([Math.round(d.x), Math.round(d.y - base), d.on, "gun", d.gun, "→", how, x, y].join(" "));
      if (GUNS[how]) { const f = target(how); if (!f) { stuck++; if (stuck > 12) break; go(0.4); continue; } if (d.gun !== GUNS[how]) { sim.arm(GUNS[how]); go(0.6); } if (!d.shells) go(1); fire(GUNS[how], f, bell() * 2); go(0.3); if (++stuck > 60) break; continue; }
      if (how === "slash") { cuts++; sim.slash(); go(0.5); if (++stuck > 60) break; continue; }
      if (how === "fight") { for (let j = 0; j < 1500 && !sim.traps[0]?.over && !d.down; j++) { if (near(66, 0) && d.sword < 0 && rnd() < 0.09) sim.slash(); step(); } go(0.2); if (++stuck > 60) break; continue; }
      if (how === "roll") { sim.roll(x > d.x ? 1 : -1); go(0.7); if (++stuck > 60) break; continue; }
      if (words[0] === "up") { slings++; sim.roll(0, bell() * 0.12); go(1.3); continue; }
      const next = GUNS[spec[k + 1]?.[0]]; if (next && next !== d.gun && next <= d.have) { sim.arm(next); go(0.6); }
      // he waits for his moment if something moves, and reads it a little wrong
      let want = null;
      for (let w = 0; w < (timed ? 8 : 1) && !want; w++) { if (w) go(0.3); if (!d.on || d.down) break; want = aim(k, words, x, y); }
      if (!d.on || d.down || out()) continue;
      if (timed) go(rnd() * 0.12);
      if (!d.on || d.down) continue;
      slings++;
      const u = rnd(), an = (((want?.a ?? 60 + rnd() * 60) + bell() * OFF) * Math.PI) / 180, p = want && want.p < 1 ? want.p + bell() * 0.06 : drawn(PULL, u);
      if (!sim.leave(Math.cos(an), Math.sin(an))) { if (++stuck > 60) break; continue; }
      sim.setAim(Math.cos(an), Math.sin(an), 12 + 92 * Math.min(1, Math.max(0.2, p))); sim.release();
      const todo = words.slice(1).map((w) => [w, drawn(LATE[w], rnd())]).sort((a, b) => a[1] - b[1]), had = done();
      for (let t = 0; t < 5 && !out() && (!d.on || d.haul > 0) && !d.down; t += DT) {
        step();
        if (!d.on && todo.length && t >= todo[0][1]) { const [w] = todo.shift(), l = (((want?.lean ?? 0) + bell() * 8) * Math.PI) / 180; if (w === "roll") sim.roll(0, Math.sin(l)); else if (w === "slash") sim.slash(); else { sim.setAim(Math.sin(l), Math.cos(l), 104); sim.release(); } }
      }
      void had; if (d.down) go(DT);
    }
    all.push({ ok: out(), slings, hurts, falls, time });
  }
  /** The nearest thing that gun has to hit from here, if it can. */
  function target(how) {
    const g = GUNS[how], list = [...L.doors.flatMap((o, i) => (sim.doors[i].open ? [] : [0, 1, 2].filter((j) => !sim.doors[i].hit[j] && o.order[j] - 1 <= sim.doors[i].next).map((j) => ({ x: T.GUARD(j), y: o.y - 6 })))), ...L.cells.flatMap((q, i) => (sim.cells[i] ? [] : [q])), ...L.turrets.flatMap((q, i) => (sim.turrets[i].hp > 0 ? [q] : []))].filter((q) => q.y - base < T.SECTIONS[n].h).sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y));
    if (d.have < g) return null;
    const s = save(sim), was = done();
    for (const q of list) { load(sim, s); if (d.gun !== g) { sim.arm(g); for (let i = 0; i < 40; i++) sim.step(DT); } for (let i = 0; i < 240 && !d.shells; i++) sim.step(DT); fire(g, q); for (let i = 0; i < 24; i++) sim.step(DT); if (done() > was) { load(sim, s); return q; } }
    load(sim, s); return null;
  }
  void tick;
  const mid = (f) => all.map(f).sort((a, b) => a - b)[Math.floor(all.length / 2)], mean = (f) => all.reduce((a, q) => a + f(q), 0) / all.length;
  return { n, said, ok: mean((q) => +q.ok), slings: mid((q) => q.slings), need: spec.filter(([h]) => /^(sling|up)/.test(h)).length, hurts: mean((q) => q.hurts), falls: mean((q) => q.falls), time: mid((q) => q.time), where: [...where].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([w, c]) => `${w.split(":")[1]} at step ${+w.split(":")[0] + 1} ×${(c / count).toFixed(2)}`) };
}
if (!isMainThread) { if (workerData.player) { const atlas = atlasOf(workerData.file); parentPort.on("message", (n) => { let r; try { r = plays(n, workerData.count, atlas); } catch (e) { r = { n, fail: String(e.stack ?? e).slice(0, 400) }; } parentPort.postMessage(r); }); } }
else if (process.argv[1]?.endsWith("player.mjs")) {
  const file = process.argv[2], todo = process.argv[3] && process.argv[3] !== "all" ? process.argv[3].split(",").map(Number) : T.SECTIONS.map((_, i) => i), count = +(process.argv[4] ?? 30), all = [];
  await Promise.all(os.cpus().map(() => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { file, player: true, count } }), next = () => { const i = todo.shift(); if (i === undefined) { w.terminate(); ok(); } else w.postMessage(i); }; w.on("message", (r) => { all.push(r); next(); }); w.on("error", no); next(); })));
  let bad = 0;
  for (const r of all.sort((a, b) => a.n - b.n)) {
    if (r.fail) { bad++; console.log("NO ", r.n, r.fail); continue; }
    if (process.env.LOG) console.log(r.said.join("\n"));
    const good = r.ok >= 0.95 && r.falls <= 0.5; if (!good) bad++;
    console.log(good ? "ok " : "NO ", String(r.n).padStart(2), T.SECTIONS[r.n].name.padEnd(20), `out ${Math.round(r.ok * 100)} %`, `${r.slings} slings (${r.need} would do)`, `${Math.round(r.time)} s`, `hurt ×${r.hurts.toFixed(1)}`, `down ×${r.falls.toFixed(2)}`, r.where.join(", "));
  }
  console.log(bad ? `${bad} rooms are too hard for him` : "he gets through all of them");
  process.exitCode = bad ? 1 : 0;
}
