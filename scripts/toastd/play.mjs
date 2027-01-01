// A dog that plays one room of TOASTD by itself: the real rules, with everything moving. From where he comes in it slings,
// rolls, draws his sword and shoots, keeps what got him further without a scratch, and goes on from there until he stands in
// the next room. Its aim shakes a little, as a thumb's does. Any of his skills can be taken from it, and any piece from the
// room: that's how lessons.mjs knows what a room really asks for.
import fs from "node:fs";
import path from "node:path";
import * as esbuild from "esbuild";
const ROOT = path.resolve(import.meta.dirname, "../..");
const b = await esbuild.build({ stdin: { contents: 'export * from "./lib/toastd/sim"; export * from "./lib/toastd/level"; export * from "./lib/toastd/sections";', resolveDir: ROOT }, bundle: true, write: false, format: "esm", platform: "node" });
export const T = await import("data:text/javascript;base64," + Buffer.from(b.outputFiles[0].text).toString("base64"));
export const atlasOf = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const DT = 1 / 120;
/** A room for the proofs, with one of everything the tower may not have at the moment: moss under slabs and on walls, boxes, mines. */
export const rig = (atlas) => T.buildLevel(atlas, [{ name: "Rig", world: "O", h: 640, out: [180, 1], needs: [], items: [["grip", "L", 60, 260], ["grip", "R", 60, 260], ["long", 180, 360], ["hang", 180, 330], ["crate", 120, 49], ["crate", 169, 49], ["mine", 250, 150], ["mine", 110, 470]] }]);
/** All that changes in a game: a state is these, copied. */
export const STATE = ["t", "dog", "aim", "scope", "crates", "mines", "turrets", "bolts", "foes", "bones", "at", "won", "calm", "chains", "doors", "phase", "inside", "room", "guns", "cells", "gates", "traps", "deck", "wants", "quiet", "lit", "tides"];
export const save = (s) => structuredClone(Object.fromEntries(STATE.map((k) => [k, s[k]])));
export const load = (s, o) => { Object.assign(s, structuredClone(o)); s.ev = []; s.queued = null; s.nearY = 1e9; };

/** What stands on a piece goes with it. */
const WIDE = { long: 100, mid: 50, small: 33 };
const stands = (it, on) => on?.[0] === "ledge" ? it[0].startsWith("spikes") && it[1] === "up" && it[3] === on[2] && it[2] < 180 === (on[1] === "L") : on && WIDE[on[0]] && ((["toaster", "vac", "cook"].includes(it[0]) && it[3] === on[2] && Math.abs((it[1] + it[2]) / 2 - on[1]) < WIDE[on[0]]) || (["zap", "fire"].includes(it[0]) && it[2] === on[2] && Math.abs(it[1] - on[1]) < WIDE[on[0]]) || (it[0].startsWith("spikes") && it[1] === "up" && it[3] === on[2] && Math.abs(it[2] - on[1]) < WIDE[on[0]]));
/** What he carries as he comes into a room, and where. The next room hangs over it as it is: what stands beside its way in counts. */
const whole = new Map();
export function room(atlas, i, { drop = [], without = new Set(), alone = false } = {}) {
  if (!whole.has(atlas)) whole.set(atlas, T.buildLevel(atlas));
  const q = whole.get(atlas).rooms[i], own = T.SECTIONS[i], next = T.SECTIONS[i + 1], swaps = (it) => !without.has("swap") || it[0] !== "swap";
  const L = T.buildLevel(atlas, [{ ...own, items: own.items.filter((it, k) => swaps(it) && !drop.includes(k) && !drop.some((j) => stands(it, own.items[j]))) }, ...(next && !alone ? [{ ...next, items: next.items.filter(swaps) }] : [])], { x: q.x, gun: q.gun });
  if (without.has("moss")) L.carpets = L.carpets.filter((c) => c.on === "floor");
  if (without.has("chain")) L.chains = [];
  if (without.has("spring")) L.springs = [];
  const sim = new T.Sim(L);
  Object.assign(sim.dog, { gun: q.gun, have: q.gun, shells: T.AMMO[q.gun] });
  return { L, sim };
}

export function solve(atlas, i, { drop = [], without = [], budget = 3000, seed = 7, trace = false, clean = false, most = {}, on = null } = {}) {
  without = new Set(without);
  // "on" is a game already going: he plays on from where it stands, in the whole tower
  const { L, sim } = on ?? room(atlas, i, { drop, without }), d = sim.dog, out = () => (on ? sim.room > i || sim.at >= i : sim.at >= 0);
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296), pick = (a) => a[Math.floor(rnd() * a.length)];
  if (!on) for (let k = 0; k < 40; k++) sim.step(DT);
  const gunOf = [null, "shotgun", "musket", "sniper"], holds = (k) => k <= d.have && !without.has(gunOf[k]) && (k === d.gun ? d.shells : d.mag[k]) > 0 && left(gunOf[k]), ready = () => [1, 2, 3].filter(holds), shoots = () => ready().length > 0; let left = () => true;
  const root = { s: save(sim), y: d.y, n: 0, hurts: 0, time: 0, gain: 0, from: null, did: "", uses: {} }, open = [root], seen = new Map();
  let tries = 0, best = root;
  const gain = () => sim.cells.filter(Boolean).length * 170 + sim.doors.reduce((n, o) => n + (o.open ? 4 : o.next), 0) * 70 + (sim.guns.includes(false) ? 160 : 0) + sim.crates.filter((c) => !c).length * 30 + sim.foes.filter((f, k) => f.dead && L.foes[k].from === undefined).length * 40 + sim.turrets.filter((q) => q.hp <= 0).length * 120 + sim.traps.reduce((n, q) => n + (q.over ? 500 : 0), 0);
  const base = (o) => o.y + o.gain - o.n * 22 - o.hurts * 160 - o.time * 6, worth = (o) => base(o) - (o.used ?? 0) * 26;
  /** What a blade or a shot could want from here. */
  const things = () => [...L.crates.filter((_, k) => sim.crates[k]), ...L.mines.filter((_, k) => sim.mines[k]), ...L.turrets.filter((_, k) => sim.turrets[k].hp > 0), ...L.cells.filter((_, k) => !sim.cells[k]), ...sim.foes.flatMap((f, k) => (f.dead ? [] : [{ x: f.x, y: sim.middle(k) }]))];
  // it can count lamps: of a shut door, only a guard whose turn it is
  const guards = () => L.doors.flatMap((o, k) => (sim.doors[k].open ? [] : [0, 1, 2].filter((j) => !sim.doors[k].hit[j] && o.order[j] - 1 <= sim.doors[k].next).map((j) => ({ x: T.GUARD(j), y: o.y - 6 }))));
  const near = (q, by) => Math.hypot(q.x - d.x, q.y - d.y) < by;
  const reach = [0, 240, 700, 620];
  const aims = () => [...things(), ...guards()].flatMap((q) => ready().filter((k) => near(q, reach[k])).map((k) => [q, k]));
  /** His second jump: mostly up, where the preview says it's good, or anywhere if nothing is. */
  const again = () => {
    let an = 0, p = 0;
    for (let k = 0; k < 12; k++) { an = Math.PI / 2 + (rnd() - 0.5) * 2.6; p = 0.5 + 0.5 * rnd(); const see = sim.path(Math.cos(an), Math.sin(an), p); if (see && see.soft && !see.hurts) break; }
    an += (rnd() - 0.5) * 0.09; sim.setAim(Math.cos(an), Math.sin(an), 12 + 92 * p); sim.release();
    return d.second ? `again ${Math.round((an * 180) / Math.PI)}/${p.toFixed(2)}` : "";
  };
  const fire = ([q, k]) => { if (k !== d.gun) sim.arm(k); const l = Math.hypot(q.x - d.x, q.y - d.y) || 1; sim.setAim((q.x - d.x) / l, (q.y - d.y) / l, 60); sim.shoot(q.x, q.y); if (sim.scope.on) { sim.look(q.x + (rnd() - 0.5) * 14, q.y + (rnd() - 0.5) * 14); sim.shoot(); } sim.drop(); };
  while (tries < budget && open.length) {
    open.sort((a, b) => worth(b) - worth(a));
    const o = open[0];
    o.used = (o.used ?? 0) + 1;
    for (let a = 0; a < 10; a++) {
      tries++;
      load(sim, o.s);
      Object.assign(sim, { dog: Object.assign(d, sim.dog) });
      const was = d.hearts, did = [], uses = { ...o.uses }, may = (k) => (uses[k] ?? 0) < (most[k] ?? 1e9), spend = (k) => (uses[k] = (uses[k] ?? 0) + 1);
      left = may;
      let time = 0;
      // a leap nobody could make is a hole in the rules
      const step = () => { const y = d.y, x = d.x; sim.step(DT); time += DT; if (Math.hypot(d.x - x, d.y - y) > 40) throw new Error(`room ${i}: from ${x.toFixed(1)},${y.toFixed(1)} to ${d.x.toFixed(1)},${d.y.toFixed(1)} in one step · ${did.join(", ")} · v ${d.vx.toFixed(0)},${d.vy.toFixed(0)}`); };
      const go = (sec) => { for (let k = 0; k < sec / DT && !d.down && !out(); k++) step(); };
      go(rnd() < 0.5 ? 0.1 : rnd() * 1.9);
      if (shoots() && rnd() < 0.6) {
        const m = aims();
        if (m.length) { const q = pick(m); spend(gunOf[q[1]]); fire(q); did.push(gunOf[q[1]]); go(0.15 + rnd() * 0.5); if (rnd() < 0.5) go(T.RELOAD[d.gun]); }
      }
      if (!without.has("slash") && may("slash") && rnd() < 0.5 && things().some((q) => near(q, 76))) { if (sim.slash()) { did.push("slash"); spend("slash"); } go(0.45); }
      const floor = d.on === "floor" && !without.has("roll") && may("roll") && rnd() < 0.3;
      if (floor) {
        // to a side, or up and leaning: then he plays that flight to its end
        const up = rnd() < 0.4, lean = (rnd() - 0.5) * 1.2;
        if (up ? sim.roll(0, lean) : sim.roll(rnd() < 0.5 ? -1 : 1)) { did.push(up ? `roll up ${lean.toFixed(2)}` : "roll"); spend("roll"); }
        if (up) {
          let kicks = holds(1) && !without.has("recoil") && rnd() < 0.5 ? 1 : 0, more = !without.has("second") && may("second") && rnd() < 0.4 ? rnd() * 240 - 60 : null;
          for (let k = 0; k < 300 && !d.on && !d.down && !out(); k++) { step(); if (more !== null && !d.second && !d.on && k > 20 && d.vy < more) { const s = again(); if (s) { did.push(s); spend("second"); } } if (kicks && d.vy < 80 && k > 20) { kicks--; sim.arm(1); const a = -Math.PI / 2 + (rnd() - 0.5) * 0.9; sim.setAim(Math.cos(a), Math.sin(a), 60); sim.shoot(d.x, d.y - 60); sim.drop(); did.push("kick"); spend("shotgun"); spend("recoil"); } }
          for (let k = 0; k < 130 && d.haul > 0 && !out(); k++) step();
        } else go(0.5);
      }
      if (!d.down && !out() && !(floor && (did.some((q) => q.startsWith("roll up")) || rnd() < 0.7)) && !without.has("sling") && may("sling") && d.on) {
        // it reads the preview, as a player does
        let an = 0, p = 0;
        const beams = L.beams.some((b) => b.phase === null), kick = holds(1) && !without.has("recoil") && rnd() < 0.5;
        for (let k = 0; k < 40; k++) {
          an = rnd() * Math.PI * 2; p = 0.2 + 0.8 * rnd();
          if (kick && rnd() < 0.7) { an = Math.PI / 2 + (rnd() - 0.5) * 0.7; p = 0.8 + 0.2 * rnd(); }
          const see = sim.path(Math.cos(an), Math.sin(an), p);
          if (see && (kick || (see.soft && !see.hurts) || (see.bank && !see.hurts) || (beams && see.hurts && rnd() < 0.4)) && see.pts.length > 3) break;
        }
        const off = (rnd() - 0.5) * 0.09;
        if (sim.leave(Math.cos(an), Math.sin(an))) {
          sim.setAim(Math.cos(an + off), Math.sin(an + off), 12 + 92 * p); sim.release();
          spend("sling"); did.push(`sling ${Math.round((an * 180) / Math.PI)}/${p.toFixed(2)}`);
          const cuts = !without.has("slash") && rnd() < 0.75, rolls = !without.has("roll") && rnd() < (L.beams.length ? 0.8 : 0.2), when = rnd() * 0.7, rollsAt = L.beams.length && rnd() < 0.85 ? -1 : rnd() * 0.7;
          let shots = kick ? (without.has("recoil2") ? 1 : 1 + Math.floor(rnd() * 2)) : shoots() && !without.has("recoil") && rnd() < 0.3 ? 1 : 0;
          const push = kick ? rnd() * 160 - 40 : 0, down = -Math.PI / 2 + (rnd() - 0.5) * 0.9;
          let air = 0, banks = 0;
          const more = !without.has("second") && may("second") && rnd() < 0.4 ? rnd() * 420 - 160 : null;
          for (let k = 0; k < 480 && !d.on && !d.down && !out(); k++) {
            if (cuts && may("slash") && d.sword < 0 && things().some((q) => near(q, 62)) && sim.slash()) { did.push("slash"); spend("slash"); }
            if (rolls && may("roll") && !d.rolled && !d.roll) {
              const b = rollsAt < 0 && L.beams.find((b) => { const f = 0.05, x = d.x + d.vx * f, y = d.y + d.vy * f; return b.x === b.tx ? Math.abs(b.x - x) < 24 && y > Math.min(b.y, b.ty) - 24 && y < Math.max(b.y, b.ty) + 24 : Math.abs(b.y - y) < 24 && x > Math.min(b.x, b.tx) - 24 && x < Math.max(b.x, b.tx) + 24; });
              const up = rnd() < (b && b.y === b.ty ? 0.7 : 0.3), lean = (rnd() - 0.5) * 1.2;
              if ((b || (rollsAt >= 0 && air > rollsAt)) && (up ? sim.roll(0, lean) : sim.roll(rnd() < 0.5 ? -1 : 1))) { did.push(up ? "air roll up" : "air roll"); spend("roll"); }
            }
            if (shots && shoots()) {
              if (kick ? d.vy < push : air > when) {
                if (kick) { sim.arm(1); sim.setAim(Math.cos(down), Math.sin(down), 60); sim.shoot(d.x, d.y - 60); sim.drop(); did.push("kick"); spend("shotgun"); spend("recoil"); } else { const m = aims(); if (m.length) { const q = pick(m); spend(gunOf[q[1]]); fire(q); did.push(`air ${gunOf[q[1]]}`); } }
                shots--;
              }
            }
            if (more !== null && !d.second && !d.roll && air > 0.12 && d.vy < more) { const s = again(); if (s) { did.push(s); spend("second"); } }
            step(); air += DT; banks = Math.max(banks, d.banks);
          }
          for (; banks > 0; banks--) spend("spring");
          for (let k = 0; k < 130 && d.haul > 0 && !out(); k++) step();
        }
      }
      if (Object.keys(most).some((k) => (uses[k] ?? 0) > most[k]) || d.down || (!d.on && !out()) || (clean && d.hearts < was)) continue;
      const n = { s: save(sim), y: d.y, n: o.n + 1, hurts: o.hurts + Math.max(0, was - d.hearts), time: o.time + time, gain: gain(), uses, from: o, did: did.join(", ") };
      if (out()) {
        const way = []; for (let q = n; q; q = q.from) way.unshift(q);
        return { ok: true, tries, moves: n.n, hurts: n.hurts, uses, time: n.time, way: trace ? way : way.map((q) => `${q.did} → ${Math.round(q.s.dog.x)},${Math.round(q.y)}`).slice(1) };
      }
      const id = [d.on, Math.round(d.x / 24), Math.round(d.y / 24), sim.crates.map(Number).join(""), Object.keys(most).map((k) => uses[k] ?? 0).join("."), sim.foes.filter((f) => f.dead).length, sim.phase, sim.doors.map((q) => (q.open ? 3 : q.next)).join(""), sim.cells.map((c) => +!!c).join(""), d.have, sim.traps[0]?.on ? Math.round(sim.traps[0].t) : "", d.on === "chain" ? Math.round(sim.t * 4) % 9 : ""].join(":"), old = seen.get(id);
      if (old && base(old) >= base(n) - 40) continue;
      seen.set(id, n); open.push(n);
      if (n.y > best.y) best = n;
    }
  }
  return { ok: false, tries, y: Math.round(best.y), of: L.rooms[0].to, seen: seen.size };
}
/** The whole tower in one go, port to port, with whatever rounds the last room left him; or a stretch of it, from where he comes in. */
export function climb(atlas, say = () => {}, seed = 7, first = 0, last = Infinity) {
  const L = T.buildLevel(atlas), sim = new T.Sim(L), end = Math.min(last, L.rooms.length - 1);
  if (first) sim.enter(first);
  for (let k = 0; k < 40; k++) sim.step(DT);
  let time = 0, moves = 0, hurts = 0;
  for (let i = first; i <= end; i++) {
    let q = { ok: false };
    const from = save(sim);
    for (let k = 0; k < 24 && !q.ok; k++) { load(sim, from); q = solve(atlas, i, { on: { L, sim }, seed: seed + k * 6, budget: k % 4 === 3 ? 9000 : 3000 }); }
    if (!q.ok) return say(`${i} ${L.rooms[i].name}: STUCK at ${q.y}, room is ${sim.room}`), false;
    time += q.time; moves += q.moves; hurts += q.hurts;
    // he goes on until he stands in the next room
    for (let k = 0; k < 600 && !sim.won && (!sim.dog.on || k < 60 || i === L.rooms.length - 1); k++) sim.step(DT);
    if (sim.at !== i || sim.dog.hearts < 1) return say(`${i} ${L.rooms[i].name}: he isn't through`), false;
    say(`${String(i).padStart(2)} ${L.rooms[i].name.padEnd(20)} ${q.moves} moves, hurt ${q.hurts}, now in ${sim.room} on ${sim.dog.on}, hearts ${sim.dog.hearts}, gun ${sim.dog.gun} of ${sim.dog.have}`);
  }
  const there = end < L.rooms.length - 1 ? sim.room === end + 1 : sim.won;
  say(`${there ? (sim.won ? "the top" : `up to ${end}`) : "NO, not there"}: ${moves} moves, hurt ${hurts}, ${Math.round(time)} s of play`);
  return there;
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  // node scripts/toastd/play.mjs <atlas.json> [room] [skills taken away, by commas] [seed] [budget]
  const atlas = atlasOf(process.argv[2]), only = process.argv[3], without = (process.argv[4] ?? "").split(",").filter(Boolean);
  for (let i = 0; i < T.SECTIONS.length; i++) {
    if (only && only !== "all" && +only !== i) continue;
    const t = Date.now(), q = solve(atlas, i, { without, seed: +(process.argv[5] ?? 7), budget: +(process.argv[6] ?? 3000) });
    console.log(String(i).padStart(2), T.SECTIONS[i].name.padEnd(20), q.ok ? `out · ${q.moves} moves, hurt ${q.hurts}, ${q.time.toFixed(1)} s (${q.tries} tries)` : `STUCK at ${q.y} of ${q.of} (${q.tries} tries, ${q.seen} places)`, `${Date.now() - t} ms`, only && only !== "all" ? "\n   " + (q.way ?? []).join("\n   ") : "");
  }
}
