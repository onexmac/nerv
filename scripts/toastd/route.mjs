// The ideal way up, room by room. Each section says it itself (`route`: what he does, and where that leaves him), and the room
// is built round it. This plays it with everything moving, and says how far off each sling may be: how many degrees, with the
// pull anywhere within a band of 15 % of strength or simply all the way (past the end of it is still all of it), from where he really stands or hangs after the sling before. Every stop has
// to forgive EASY degrees. (It used to count degrees times percent from the best spot of a floor, and let a room through where
// a full pull had 4 degrees to hit: three tries, three falls.)
//   node scripts/toastd/route.mjs <atlas.json> [rooms, by commas] [out.json: every path, for the bench's Route]
import fs from "node:fs";
import os from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { T, atlasOf, room, save, load as back } from "./play.mjs";
const GUNS = { shotgun: 1, rifle: 2, sniper: 3 }, DT = 1 / 120, DA = 2, TURN = 360 / DA, FROM = 5, BAND = 3, EASY = 10;
const file = isMainThread ? process.argv[2] : workerData.file, atlas = atlasOf(file);

/** The widest run of angles that works at every strength of some band: how wide, and its middle. */
const widest = (grid) => {
  let best = { deg: 0 };
  for (const [p, n] of [[20, 1], ...Array.from({ length: 21 - BAND - FROM + 1 }, (_, i) => [FROM + i, BAND])]) for (let a = 0, run = 0; a < TURN * 2; a++) {
    let all = true;
    for (let q = p; q < p + n; q++) all &&= grid[q * TURN + (a % TURN)] === 1;
    run = all ? run + 1 : 0;
    if (run * DA > best.deg && run <= TURN) best = { deg: run * DA, a: ((a - (run - 1) / 2) * DA) % 360, p: (p + (n - 1) / 2) / 20, half: ((run - 1) / 2) * DA };
  }
  return best;
};

export function route(n) {
  const { L, sim } = room(atlas, n), d = sim.dog, spec = T.SECTIONS[n].route ?? [], base = L.rooms[0].from, out = () => sim.room > 0 || sim.won;
  // the dog stays the same object, whatever moment he goes back to
  const load = (_, o) => { back(sim, o); sim.dog = Object.assign(d, sim.dog); };
  const timed = L.foes.length + L.fires.length + L.zaps.length + L.turrets.length + L.chains.length + L.beams.filter((b) => b.phase !== null).length > 0;
  for (let k = 0; k < 40; k++) sim.step(DT);
  sim.calm = false;
  // an ambush: the second time he comes, when he can win
  sim.traps.forEach((q) => { q.times = 1; });
  const reel = [], tick = (note) => { sim.step(DT); if (note) reel.push([d.x, d.y - base]); };
  /** What stands or hangs at the place a step names. */
  const place = (x, y) => {
    if (y >= T.SECTIONS[n].h) return () => out();
    const c = L.chains.findIndex((q) => Math.abs(q.x - x) < 4 && y < q.y - base && y > q.y - q.len - 60 - base);
    if (c >= 0) return () => d.on === "chain" && d.chain === c;
    const on = L.carpets.find((q) => q.on === "floor" ? Math.abs(q.y - base - y) < 4 && x > q.x - 4 && x < q.x + q.len + 4 : q.on !== "ceil" && Math.abs(q.x - x) < 6 && y >= q.y - base - 4 && y <= q.y + q.len - base + 4);
    if (!on) throw new Error(`room ${n}: nothing to stand on at ${x},${y}`);
    return () => !out() && d.on === on.on && !(d.haul > 0) && (on.on === "floor" ? Math.abs(d.y - T.R - on.y) < 6 && d.x > on.x - 8 - (on.swap === undefined ? 0 : 44) && d.x < on.x + on.len + 8 + (on.swap === undefined ? 0 : 44) : Math.abs(d.x - on.x) < 24 && d.y > on.y - 14 && d.y < on.y + on.len + 14);
  };
  const things = () => [...L.crates.flatMap((q, k) => (sim.crates[k] ? [q] : [])), ...L.cells.flatMap((q, k) => (sim.cells[k] ? [] : [q])), ...sim.foes.flatMap((f, k) => (f.dead ? [] : [{ x: f.x, y: sim.middle(k) }]))];
  const near = (by, ahead = 0) => things().some((q) => Math.hypot(q.x - d.x - d.vx * ahead, q.y - d.y - d.vy * ahead) < by), hurt = () => sim.ev.some((e) => e.t === "hurt" || e.t === "dead");
  const done = () => sim.cells.filter(Boolean).length + sim.doors.reduce((a, o) => a + (o.open ? 4 : o.next), 0) + sim.foes.filter((f) => f.dead).length + sim.turrets.filter((q) => q.hp <= 0).length + sim.crates.filter((c) => !c).length;
  /** One sling, with what he does on the way: whether it got him there, whole. */
  const fly = (an, p, air, there, note, lean = 0) => {
    if (!sim.leave(Math.cos(an), Math.sin(an))) return false;
    sim.setAim(Math.cos(an), Math.sin(an), 12 + 92 * p); sim.release();
    if (d.on) return false;
    const marks = [], had = done(), cuts = air.includes("slash");
    let kicks = air.filter((w) => w === "kick").length;
    const mark = (w) => { if (note) marks.push([w, Math.round(d.x), Math.round(d.y - base)]); };
    for (let k = 0; k < 600 && !d.on && !d.down && !out(); k++) {
      if (air.includes("roll") && !d.rolled && !d.roll) {
        const x = d.x + d.vx * 0.05, y = d.y + d.vy * 0.05;
        const b = L.beams.find((b) => (b.x === b.tx ? Math.abs(b.x - x) < 24 && y > Math.min(b.y, b.ty) - 24 && y < Math.max(b.y, b.ty) + 24 : Math.abs(b.y - y) < 24 && x > Math.min(b.x, b.tx) - 24 && x < Math.max(b.x, b.tx) + 24));
        if (b && sim.roll(d.vx < 0 ? -1 : 1)) mark("roll");
      }
      if (cuts && d.sword < 0 && near(62, 0.1) && sim.slash()) mark("slash");
      if (kicks && d.vy < 60 && d.shells > 0 && d.gun === 1) { const l = (lean * Math.PI) / 180; sim.setAim(-Math.sin(l), -Math.cos(l), 60); sim.shoot(d.x - Math.sin(l) * 60, d.y - Math.cos(l) * 60); sim.drop(); kicks--; mark("kick"); }
      tick(note);
    }
    for (let k = 0; k < 160 && d.on && d.haul > 0 && !out(); k++) tick(note);
    for (let k = 0; k < 8 && !out(); k++) tick(false);
    if (!d.down && !hurt() && there() && (!cuts || done() > had)) return { marks };
    if (hurt()) ends.set("hurt", (ends.get("hurt") ?? 0) + 1); else missed();
    return false;
  };
  const fire = (kind, q, off = 0) => { const a = Math.atan2(q.y - d.y, q.x - d.x) + (off * Math.PI) / 180, l = Math.hypot(q.x - d.x, q.y - d.y); sim.setAim(Math.cos(a), Math.sin(a), 60); sim.shoot(q.x, q.y); if (sim.scope.on) { sim.look(q.x + off * 2, q.y); sim.shoot(); } sim.drop(); return l; };
  /** Where the slings that miss leave him, for whoever is building the room. */
  const ends = new Map(), missed = () => { const k = out() ? "out" : d.down ? "gone" : !d.on ? "still in the air" : `${d.on} ${Math.round(d.x / 30) * 30},${Math.round((d.y - base) / 30) * 30}`; ends.set(k, (ends.get(k) ?? 0) + 1); }, told = () => [...ends].filter(([k]) => !k.startsWith("floor") || !k.endsWith(`,${Math.round((from[0].dog.y - base) / 30) * 30}`)).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, n]) => `${k} ×${n}`).join(", ");
  const steps = [];
  let from = [save(sim)];
  for (const [at0, [how, x, y]] of spec.entries()) {
    const words = how.split(" "), step = { how, x, y, deg: null, start: [Math.round(d.x), Math.round(d.y - base)] };
    steps.push(step); load(sim, from[0]); reel.length = 0;
    const gun = GUNS[words[0]];
    if (gun) {
      // from where he is, all it can hit, in the order that counts
      const shots = []; let free = 99;
      for (let k = 0; k < 300 && sim.dog.stun > 0; k++) tick(false);
      if (d.have < gun) { step.fail = "he hasn't got one yet"; return { n, steps }; }
      if (d.gun !== gun) { sim.arm(gun); for (let k = 0; k < 40; k++) tick(false); }
      for (let r = 0; r < 12; r++) {
        for (let k = 0; k < 240 && !d.shells; k++) tick(false);
        const s = save(sim), was = done(), hits = [];
        const list = [...L.doors.flatMap((o, k) => (sim.doors[k].open ? [] : [0, 1, 2].filter((j) => !sim.doors[k].hit[j] && o.order[j] - 1 <= sim.doors[k].next).map((j) => ({ x: T.GUARD(j), y: o.y - 6 })))), ...L.cells.flatMap((q, k) => (sim.cells[k] ? [] : [q])), ...L.turrets.flatMap((q, k) => (sim.turrets[k].hp > 0 ? [q] : [])), ...sim.foes.flatMap((f, k) => (f.dead ? [] : [{ x: f.x, y: sim.middle(k) }]))].filter((q) => q.y - base < T.SECTIONS[n].h).sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y));
        for (const q of list) { load(sim, s); fire(gun, q); for (let k = 0; k < 24; k++) tick(false); if (done() > was) { hits.push(q); break; } }
        if (!hits.length) { load(sim, s); break; }
        // how far off this one could have been
        const kept = save(sim), q = hits[0]; let wide = 1;
        for (const way of [-1, 1]) for (let o = 1; o <= 15; o++) { load(sim, s); fire(gun, q, o * way); for (let k = 0; k < 24; k++) tick(false); if (done() > was) wide++; else break; }
        load(sim, kept); if (kept.dog.hearts < s.dog.hearts) { step.fail = "hurt while he shot"; return { n, steps }; } free = Math.min(free, wide); shots.push([Math.round(q.x), Math.round(q.y - base)]);
      }
      if (!shots.length || hurt()) { step.fail = shots.length ? "hurt while he shot" : "nothing to hit from there"; return { n, steps }; }
      Object.assign(step, { deg: free, shots, at: [Math.round(d.x), Math.round(d.y - base)] }); from = [save(sim)]; continue;
    }
    if (words[0] === "slash") {
      const was = done(); for (let r = 0; r < 4 && near(80); r++) { if (sim.slash()) for (let k = 0; k < 56; k++) tick(false); else tick(false); }
      if (done() === was) { step.fail = "nothing to cut from there"; return { n, steps }; }
      step.at = [Math.round(d.x), Math.round(d.y - base)]; from = [save(sim)]; continue;
    }
    if (words[0] === "fight") {
      // he stands his ground, and cuts what comes near
      for (let k = 0; k < 2400 && !(sim.traps[0]?.over) && !d.down; k++) { if (near(66, 0) && d.sword < 0) sim.slash(); tick(false); }
      if (!sim.traps[0]?.over) { step.fail = "they got him"; return { n, steps }; }
      step.hearts = d.hearts; step.at = [Math.round(d.x), Math.round(d.y - base)]; from = [save(sim)]; continue;
    }
    if (words[0] === "roll") {
      // along the floor, a roll at a time; it waits for nothing that a ball can go through
      let r = 0;
      for (; r < 6 && Math.abs(d.x - x) > 24; r++) { if (!sim.roll(x > d.x ? 1 : -1)) break; for (let k = 0; k < 70; k++) tick(true); }
      if (hurt() || Math.abs(d.x - x) > 60 || d.on !== "floor") { step.fail = `rolled to ${Math.round(d.x)},${Math.round(d.y - base)}`; return { n, steps }; }
      Object.assign(step, { rolls: r, at: [Math.round(d.x), Math.round(d.y - base)], pts: reel.filter((_, k) => k % 6 === 0).map((q) => q.map(Math.round)) }); from = [save(sim)]; continue;
    }
    // what he'll need at the other end he has in his paws before he goes; and the kick is the shotgun's
    const need = words.includes("kick") ? 1 : GUNS[spec[at0 + 1]?.[0]];
    if (need && need !== d.gun && need <= d.have && sim.arm(need)) { for (let k = 0; k < 60; k++) tick(false); from = [save(sim)]; }
    // a sling: the best moment to go, from where he came to rest, and from two places beside it
    const air = words.slice(1), there = place(x, y), tilt = air.includes("kick") ? [0, 20, 40].flatMap((l) => (l ? [l, -l] : [0])) : [0], one = (s0, lean) => {
      const grid = new Uint8Array(21 * TURN);
      for (let a = 0; a < TURN; a++) { const an = (a * DA * Math.PI) / 180; if (y >= d.y - base + 40 && Math.sin(an) < -0.2) continue; for (let q = FROM; q <= 20; q++) { load(sim, s0); if (fly(an, q / 20, air, there, false, lean)) grid[q * TURN + a] = 1; } }
      return { ...widest(grid), lean };
    }, scan = (s0, by = tilt) => by.map((l) => one(s0, l)).sort((a, b) => b.deg - a.deg)[0];
    let best = { deg: 0 }, at = null; ends.clear();
    for (const wait of timed ? [0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7] : [0]) {
      load(sim, from[0]);
      for (let k = 0; k < wait / DT; k++) sim.step(DT);
      if (d.down || hurt() || !d.on) break;
      const s = save(sim), b = scan(s);
      if (b.deg > best.deg) { best = { ...b, wait }; at = s; }
      if (best.deg >= 24) break;
    }
    if (!at) { step.fail = `no sling gets him there: ${told()}`; return { n, steps }; }
    const others = from.slice(1).map((s) => { load(sim, s); for (let k = 0; k < best.wait / DT; k++) sim.step(DT); return d.on ? scan(save(sim), [best.lean]).deg : 0; });
    load(sim, at); reel.length = 0; reel.push([d.x, d.y - base]);
    let got = null;
    for (const o of [0, 1, -1, 2, -2]) { load(sim, at); reel.length = 0; reel.push([d.x, d.y - base]); if ((got = fly(((best.a + o) * Math.PI) / 180, best.p, air, there, true, best.lean))) { best.a += o; break; } }
    if (!got) { step.fail = "its middle doesn't work"; step.deg = best.deg; return { n, steps }; }
    Object.assign(step, { deg: Math.round([best.deg, ...others].sort((a, b) => a - b)[Math.floor(others.length / 2)]), each: [best.deg, ...others], a: Math.round(best.a), p: +best.p.toFixed(2), wait: best.wait, ...(best.lean ? { lean: best.lean } : {}), ends: told(), marks: got.marks, pts: reel.filter((_, k) => k % 4 === 0 || k === reel.length - 1).map((q) => q.map(Math.round)), at: [Math.round(d.x), Math.round(d.y - base)] });
    if (air.includes("kick")) {
      // and how far off he may point the gun
      const kept = save(sim), good = (l) => { load(sim, at); return !!fly((best.a * Math.PI) / 180, best.p, air, there, false, l); }; let lo = 0, hi = 0;
      while (lo > -60 && good(best.lean + lo - 5)) lo -= 5; while (hi < 60 && good(best.lean + hi + 5)) hi += 5;
      step.kick = hi - lo; load(sim, kept);
    }
    const next = [save(sim)];
    if (!out()) for (const o of [-best.half * 0.7, best.half * 0.7]) { load(sim, at); if (fly(((best.a + o) * Math.PI) / 180, best.p, air, there, false, best.lean)) next.push(save(sim)); }
    from = next; load(sim, from[0]);
  }
  return { n, steps, out: out() };
}
if (!isMainThread && workerData.route) parentPort.on("message", (n) => { let r; try { r = route(n); } catch (e) { r = { n, steps: [{ how: "?", fail: String(e.message ?? e) }] }; } parentPort.postMessage(r); });
else if (isMainThread && process.argv[1]?.endsWith("route.mjs")) {
  const todo = process.argv[3] && process.argv[3] !== "all" ? process.argv[3].split(",").map(Number) : T.SECTIONS.map((_, i) => i), all = [];
  await Promise.all(os.cpus().map(() => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { file, route: true } }), next = () => { const i = todo.shift(); if (i === undefined) { w.terminate(); ok(); } else w.postMessage(i); }; w.on("message", (r) => { all.push(r); next(); }); w.on("error", no); next(); })));
  let bad = 0;
  for (const { n, steps, out } of all.sort((a, b) => a.n - b.n)) {
    const slings = steps.filter((s) => s.how.startsWith("sling")), least = Math.min(...slings.map((s) => s.deg ?? 0)), good = out && least >= EASY && !steps.some((s) => s.fail);
    if (!good) bad++;
    console.log(good ? "ok " : "NO ", String(n).padStart(2), T.SECTIONS[n].name.padEnd(20), steps.map((s) => `${s.how}${s.y === undefined || s.shots ? "" : " " + s.x + "," + s.y}${s.deg === null || s.deg === undefined ? "" : ` ${s.deg}°`}${s.kick === undefined ? "" : ` (the gun ${s.kick}°)`}${s.fail ? ` ✗ ${s.fail}` : ""}`).join(" → ") || "no route", out ? "" : "· not out");
    if (process.env.ENDS) for (const s of slings) if ((s.deg ?? 0) < EASY && s.ends) console.log("      ", s.x, s.y, JSON.stringify(s.each), s.a, s.p, "|", s.ends);
  }
  console.log(bad ? `${bad} rooms to rebuild` : `every room has a way up that forgives ${EASY} degrees at every step`);
  if (process.argv[4]) fs.writeFileSync(process.argv[4], JSON.stringify(all));
  process.exitCode = bad ? 1 : 0;
}
