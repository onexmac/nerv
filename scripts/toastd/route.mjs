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
const GUNS = { shotgun: 1, musket: 2, sniper: 3 }, DT = 1 / 120, DA = 2, TURN = 360 / DA, FROM = 5, BAND = 3, EASY = 10;
// A second move in the air is a sling, a finger lifted and put down again, and a slide, a tap or another pull. In his own play (391
// slings) a roll came 0.32 s after the sling, or 0.53 for the slowest tenth, a swing 0.42 or 0.93, a shot 0.99; and in the room he never got out of
// he had less than 0.4 (Marcos: "see how a player plays, it needs time to do the double motions"). So for each kind the last
// moment that still works comes no sooner than LATE, and there are SPAN seconds of them; and a beam on the floor he stands on leaves
// him ROOM to stand clear of it, and STEPS to be off by.
const LATE = { roll: 0.7, slash: 0.6, again: 0.7 }, SPAN = { roll: 0.45, slash: 0.3, again: 0.35 }, ROOM = 45, STEPS = 30;
const file = isMainThread ? process.argv[2] : workerData.file, atlas = isMainThread || workerData.route ? atlasOf(file) : null;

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

/** A room to play in, and what the ideal way up and a player (player.mjs) both do there. */
export function stage(n, atlas) {
  const { L, sim } = room(atlas, n), d = sim.dog, base = L.rooms[0].from, out = () => sim.at >= 0;
  // the dog stays the same object, whatever moment he goes back to
  const load = (_, o) => { back(sim, o); sim.dog = Object.assign(d, sim.dog); };
  sim.under = sim.under.bind(sim);
  const timed = L.foes.length + L.fires.length + L.zaps.length + L.turrets.length + L.chains.length + L.beams.filter((b) => b.phase !== null).length + L.carpets.filter((c) => c.ice).length + +!!L.rooms[0].lava > 0;
  for (let k = 0; k < 40; k++) sim.step(DT);
  sim.calm = false;
  // an ambush: the second time he comes, when he can win
  sim.traps.forEach((q) => { q.times = 1; });
  const reel = [], tick = (note) => { sim.step(DT); if (note) reel.push([d.x, d.y - base]); };
  /** What stands or hangs at the place a step names. */
  const place = (x, y, other = false) => {
    if (y >= T.SECTIONS[n].h) return () => out();
    const c = L.chains.findIndex((q) => Math.abs(q.x - x) < 4 && y < q.y - base && y > q.y - q.len - 60 - base);
    if (c >= 0) return () => d.on === "chain" && d.chain === c;
    const flat = (q) => q.on === "floor" || q.on === "ceil", on = L.carpets.find((q) => flat(q) ? Math.abs(q.y - base - y) < 4 && x > q.x - 4 && x < q.x + q.len + 4 : Math.abs(q.x - x) < 6 && y >= q.y - base - 4 && y <= q.y + q.len - base + 4);
    if (!on) throw new Error(`room ${n}: nothing to stand on at ${x},${y}`);
    // blocks side by side are one floor
    const row = on.swap === undefined ? [] : L.carpets.filter((q) => q.swap !== undefined && q.on === on.on && Math.abs(q.y - on.y) < 1).sort((a, b) => a.x - b.x).reduce((a, q) => (a.length && q.x - a.at(-1).x - a.at(-1).len > 12 ? (x > q.x - 4 ? [q] : a) : [...a, q]), []);
    // the same hold on the other side is as good
    const twin = !other && on.on === "floor" && Math.abs(x - 180) > 40 && L.carpets.some((q) => q.on === "floor" && Math.abs(q.y - on.y) < 1 && Math.abs(q.x + q.len - (360 - on.x)) < 3 && Math.abs(q.len - on.len) < 3) ? place(360 - x, y, true) : () => false;
    return () => twin() || !out() && d.on === on.on && !(d.haul > 0) && (flat(on) ? Math.abs(d.y - (on.on === "ceil" ? -T.R : T.R) - on.y) < 6 && (on.swap === undefined ? d.x > on.x - 8 && d.x < on.x + on.len + 8 : row.some((q) => d.x > q.x - 8 && d.x < q.x + q.len + 8)) : Math.abs(d.x - on.x) < 24 && d.y > on.y - 14 && d.y < on.y + on.len + 14);
  };
  const things = () => [...L.crates.flatMap((q, k) => (sim.crates[k] ? [q] : [])), ...L.cells.flatMap((q, k) => (sim.cells[k] ? [] : [q])), ...sim.foes.flatMap((f, k) => (f.dead ? [] : [{ x: f.x, y: sim.middle(k) }]))];
  const near = (by, ahead = 0) => things().some((q) => Math.hypot(q.x - d.x - d.vx * ahead, q.y - d.y - d.vy * ahead) < by), hurt = () => sim.ev.some((e) => e.t === "hurt" || e.t === "dead");
  const done = () => sim.cells.filter(Boolean).length + sim.doors.reduce((a, o) => a + (o.open ? 4 : o.next), 0) + sim.foes.filter((f) => f.dead).length + sim.turrets.filter((q) => q.hp <= 0).length + sim.crates.filter((c) => !c).length;
  /** One sling, with what he does on the way: whether it got him there, whole. */
  const fly = (an, p, air, there, note, lean = 0, when = null, what = "roll") => {
    // no strength at all: he rolls up off the floor, and `an` is where the slide leans
    if (p === null) { if (!sim.roll(0, Math.cos(an))) return false; }
    else { if (!sim.leave(Math.cos(an), Math.sin(an))) return false; sim.setAim(Math.cos(an), Math.sin(an), 12 + 92 * p); sim.release(); }
    if (d.on) return false;
    const marks = [], had = done(), cuts = air.includes("slash");
    let more = air.includes("again");
    const mark = (w) => { if (note) marks.push([w, Math.round(d.x), Math.round(d.y - base)]); };
    for (let k = 0; k < 600 && !d.on && !d.down && !out(); k++) {
      if (when !== null && what === "roll") { if (k === when) { const b = L.beams.find((b) => b.y !== b.ty && Math.abs(b.x - d.x) < 200); if (sim.roll(b ? Math.sign(d.vx) || 1 : 0, b ? 0 : Math.sin((lean * Math.PI) / 180))) mark("roll"); } }
      else if (air.includes("roll") && !d.rolled && !d.roll) {
        const x = d.x + d.vx * 0.05, y = d.y + d.vy * 0.05;
        const b = L.beams.find((b) => (b.x === b.tx ? Math.abs(b.x - x) < 24 && y > Math.min(b.y, b.ty) - 24 && y < Math.max(b.y, b.ty) + 24 : Math.abs(b.y - y) < 24 && x > Math.min(b.x, b.tx) - 24 && x < Math.max(b.x, b.tx) + 24));
        if (b && (b.y === b.ty ? sim.roll(0, Math.sin((lean * Math.PI) / 180)) : sim.roll(d.vx < 0 ? -1 : 1))) mark("roll");
      }
      if (when !== null && what === "slash" ? k === when && sim.slash() : cuts && d.sword < 0 && near(62, 0.1) && sim.slash()) mark("slash");
      // his second jump, near the top of the first unless it's asked for sooner or later: all the way, `lean` off straight up
      if (more && (when !== null && what === "again" ? k >= when : d.vy < 60) && !(p === null && d.roll)) { const l = (lean * Math.PI) / 180; mark("again"); sim.setAim(Math.sin(l), Math.cos(l), 104); sim.release(); more = false; if (!d.second) return false; }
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
  const ends = new Map(), missed = () => { const k = out() ? "out" : d.down ? "gone" : !d.on ? "still in the air" : `${d.on} ${Math.round(d.x / 30) * 30},${Math.round((d.y - base) / 30) * 30}`; ends.set(k, (ends.get(k) ?? 0) + 1); };
  return { L, sim, d, base, out, load, timed, reel, tick, place, near, hurt, done, fly, fire, ends };
}
export function route(n) {
  const { L, sim, d, base, out, load, timed, reel, tick, place, near, hurt, done, fly, fire, ends } = stage(n, atlas), spec = T.SECTIONS[n].route ?? [];
  const told = () => [...ends].filter(([k]) => !k.startsWith("floor") || !k.endsWith(`,${Math.round((from[0].dog.y - base) / 30) * 30}`)).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, n]) => `${k} ×${n}`).join(", ");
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
      const was = done(); for (let k = 0; k < 400 && !near(80); k++) tick(false); for (let r = 0; r < 4 && near(80); r++) { if (sim.slash()) for (let k = 0; k < 56; k++) tick(false); else tick(false); }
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
      let r = 0; const s0 = save(sim), way = x > d.x ? 1 : -1, bar = L.beams.find((b) => b.x === b.tx && (b.x - d.x) * way > 0 && (x - b.x) * way > 0 && d.y > Math.min(b.y, b.ty) - 9 && d.y < Math.max(b.y, b.ty));
      if (bar) {
        // one roll takes him through it: from how many places
        step.room = Math.round(Math.abs(bar.x - d.x)); let wide = 0, run = 0;
        for (let o = -90; o <= 90; o += 3) { load(sim, s0); d.x += o; d.hold = sim.under(); let good = d.hold >= 0 && (bar.x - d.x) * way > 16 && sim.roll(way); for (let k = 0; good && k < 70; k++) { sim.step(DT); good = !hurt(); } good &&= (d.x - bar.x) * way > 15; run = good ? run + 3 : 0; wide = Math.max(wide, run); }
        step.steps = wide; load(sim, s0);
      }
      for (; r < 6 && Math.abs(d.x - x) > T.ROLL.ground / 2; r++) { if (!sim.roll(x > d.x ? 1 : -1)) break; for (let k = 0; k < 70; k++) tick(true); }
      if (hurt() || Math.abs(d.x - x) > 60 || d.on !== "floor") { step.fail = `rolled to ${Math.round(d.x)},${Math.round(d.y - base)}`; return { n, steps }; }
      Object.assign(step, { rolls: r, at: [Math.round(d.x), Math.round(d.y - base)], pts: reel.filter((_, k) => k % 6 === 0).map((q) => q.map(Math.round)) }); from = [save(sim)]; continue;
    }
    // what he'll need at the other end he has in his paws before he goes
    const need = GUNS[spec[at0 + 1]?.[0]];
    if (need && need !== d.gun && need <= d.have && sim.arm(need)) { for (let k = 0; k < 60; k++) tick(false); from = [save(sim)]; }
    if (words[0] === "up") {
      // off the floor in a ball: how many degrees the slide may lean, from there and from two places beside it
      const there = place(x, y), air = words.slice(1), lean = 0, scan = (s0) => { let best = { deg: 0 }, run = 0; for (let a = 50; a <= 130; a += 2) { load(sim, s0); run = fly((a * Math.PI) / 180, null, air, there, false, lean) ? run + 1 : 0; if (run * 2 > best.deg) best = { deg: run * 2, a: a - run + 1, half: run - 1 }; } return best; };
      const best = scan(from[0]);
      if (!best.deg) { step.fail = `no roll gets him there: ${told()}`; return { n, steps }; }
      const others = from.slice(1).map((s) => scan(s).deg);
      load(sim, from[0]); reel.length = 0; reel.push([d.x, d.y - base]);
      const got = fly((best.a * Math.PI) / 180, null, air, there, true, lean);
      if (!got) { step.fail = "its middle doesn't work"; return { n, steps }; }
      Object.assign(step, { deg: Math.round([best.deg, ...others].sort((a, b) => a - b)[Math.floor(others.length / 2)]), each: [best.deg, ...others], a: best.a, ends: told(), marks: got.marks, pts: reel.filter((_, k) => k % 4 === 0 || k === reel.length - 1).map((q) => q.map(Math.round)), at: [Math.round(d.x), Math.round(d.y - base)] });
      const next = [save(sim)], s0 = from[0];
      if (!out()) for (const o of [-best.half * 0.7, best.half * 0.7]) { load(sim, s0); if (fly(((best.a + o) * Math.PI) / 180, null, air, there, false, lean)) next.push(save(sim)); }
      from = next; load(sim, from[0]); continue;
    }
    // everybody pulls all the way: of the full pulls that go up from here, how many end in something that hurts
    { let n0 = 0, bad = 0; for (let q = 20; q <= 160; q += 4) { load(sim, from[0]); sim.setAim(Math.cos((q * Math.PI) / 180), Math.sin((q * Math.PI) / 180), 104); sim.release(); if (d.on) continue; n0++; for (let k = 0; k < 200 && !d.on && !d.down && !out(); k++) { sim.step(DT); if (hurt()) { bad++; break; } } } step.full = n0 ? Math.round((bad / n0) * 100) : 0; load(sim, from[0]); }
    // a sling: the best moment to go, from where he came to rest, and from two places beside it
    const air = words.slice(1), there = place(x, y), tilt = air.includes("again") ? [0, 20, -20, 40, -40, 60, -60] : air.includes("roll") ? [0, 20, 40].flatMap((l) => (l ? [l, -l] : [0])) : [0], one = (s0, lean) => {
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
    // and when: the first and the last moment for each thing he does on the way, with that pull and with all of it
    for (const w of ["roll", "slash", "again"]) if (air.includes(w)) {
      const kept = save(sim), { a, lean } = best, span = (p) => { let one = null, most = [0, 0]; for (let k = 0; k < 150; k += 3) { load(sim, at); if (fly((a * Math.PI) / 180, p, air, there, false, lean, k, w)) { one ??= k; if (k - one >= most[1] - most[0]) most = [one, k]; } else one = null; } return most.map((k) => +(k * DT).toFixed(2)); };
      const own = span(best.p), full = span(1); (step.when ??= {})[w] = own[1] - own[0] >= full[1] - full[0] ? own : full; load(sim, kept);
    }
    if (air.includes("again")) {
      // and how far off he may pull the second time
      const kept = save(sim), good = (l) => { load(sim, at); return !!fly((best.a * Math.PI) / 180, best.p, air, there, false, l); }; let lo = 0, hi = 0;
      while (lo > -60 && good(best.lean + lo - 5)) lo -= 5; while (hi < 60 && good(best.lean + hi + 5)) hi += 5;
      step.again = hi - lo; load(sim, kept);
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
    const slings = steps.filter((s) => s.how.startsWith("sling") || s.how.startsWith("up")), least = Math.min(...slings.map((s) => Math.min(s.deg ?? 0, (s.again ?? 99) / 2))), hasty = steps.some((s) => Object.entries(s.when ?? {}).some(([w, [a, b]]) => b < LATE[w] || b - a < SPAN[w]) || (s.room && (s.room < ROOM || s.steps < STEPS))), good = out && least >= EASY && !hasty && !steps.some((s) => s.fail);
    if (!good) bad++;
    console.log(good ? "ok " : "NO ", String(n).padStart(2), T.SECTIONS[n].name.padEnd(20), steps.map((s) => `${s.how}${s.y === undefined || s.shots ? "" : " " + s.x + "," + s.y}${s.deg === null || s.deg === undefined ? "" : ` ${s.deg}°`}${s.again === undefined ? "" : ` (then ${s.again}°)`}${s.when ? ` (${Object.entries(s.when).map(([w, q]) => `${w} ${q.join("–")} s`).join(", ")})` : ""}${s.full > 0 ? ` [full pulls hurt ${s.full} %]` : ""}${s.room ? ` (${s.room} off the beam, ${s.steps} to be off by)` : ""}${s.fail ? ` ✗ ${s.fail}` : ""}`).join(" → ") || "no route", out ? "" : "· not out");
    if (process.env.ENDS) for (const s of slings) if ((s.deg ?? 0) < EASY && s.ends) console.log("      ", s.x, s.y, JSON.stringify(s.each), s.a, s.p, "|", s.ends);
  }
  console.log(bad ? `${bad} rooms to rebuild` : `every room has a way up that forgives ${EASY} degrees at every step, and time for every second move`);
  if (process.argv[4]) fs.writeFileSync(process.argv[4], JSON.stringify(all));
  process.exitCode = bad ? 1 : 0;
}
