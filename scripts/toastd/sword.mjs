// Proves TOASTD's sword with the game's own physics: his flight is the same with and without it, it cuts what comes near him
// before it can hurt, it only rings on a shut cooker and on a door's guards, and he has it twice a flight, again after a hit.
// On the ground he has it whenever he likes: he hops a little, comes down where he was, and a sling works all the while. From a
// wall or a ceiling too, holding on; never from a chain.
//   node scripts/toastd/sword.mjs <atlas.json>
import { T, atlasOf, rig } from "./play.mjs";
const tower = T.buildLevel(atlasOf(process.argv[2])), RIG = rig(atlasOf(process.argv[2])), DT = 1 / 120;
let L = tower, bad = 0;
const ok = (name, yes, more = "") => { if (!yes) bad++; console.log(yes ? "ok " : "NO ", name, more); };
/** Him in the air at a point, everything awake. */
/** He has come up to there already: the rooms below are behind him, and what waits in them too. */
const there = (s, y) => { s.room = Math.max(0, s.L.rooms.findLastIndex((q) => q.from <= y + 1)); return s; };
const air = (x, y, vx = 0, vy = 0) => { const s = there(new T.Sim(L), y); Object.assign(s.dog, { x, y, vx, vy, on: null, hold: -1, air: 0 }); s.calm = false; return s; };
const run = (s, n) => { const ev = []; for (let i = 0; i < n; i++) { s.step(DT); ev.push(...s.ev); s.ev = []; } return ev; };

// the same sling from the first floor, forty ways, sword or no sword
let far = 0, flown = 0, cuts = 0;
for (let a = 20; a <= 160; a += 7) for (const p of [0.5, 1]) {
  const go = (sword) => { const s = new T.Sim(L), r = (a * Math.PI) / 180, at = []; run(s, 5); s.setAim(Math.cos(r), Math.sin(r), 12 + 92 * p); s.release(); for (let i = 0; i < 90; i++) { if (sword && i === 12) s.slash(); cuts += run(s, 1).filter((e) => e.t === "cut").length; at.push([s.dog.x, s.dog.y]); } return at; };
  const u = go(false), v = go(true); flown++;
  u.forEach((q, i) => { far = Math.max(far, Math.hypot(q[0] - v[i][0], q[1] - v[i][1])); });
}
ok("his flight is the same with it", far === 0, `${flown} slings, ${cuts} cuts, ${far} units apart`);

// straight at each kind of guard, in its place
for (const kind of ["drone", "toaster", "vac", "cook"]) {
  const i = L.foes.findLastIndex((f) => f.kind === kind && f.from === undefined), f = L.foes[i];
  const meet = (sword) => { const s = kind === "drone" ? air(f.x, f.y - 120, 0, 700) : air(f.x, f.y + 140, 0, -420); if (sword) s.slash(); const ev = run(s, 60); return { dead: s.foes[i].dead, hearts: s.dog.hearts, rings: ev.filter((e) => e.t === "clang").length, strikes: ev.filter((e) => e.t === "strike" && !e.dull).length }; };
  const w = meet(true), o = meet(false);
  if (kind === "cook") ok("a shut cooker only rings", !w.dead && w.rings > 0 && !w.strikes, JSON.stringify(w));
  else ok(`${kind}: cut before it touches him`, w.dead && w.hearts === 3 && !o.dead, JSON.stringify({ sword: w, without: o }));
}
// with its spikes out it's open
{ const i = L.foes.findIndex((f) => f.kind === "cook"), f = L.foes[i], s = air(f.x, f.y + 130, 0, -100); Object.assign(s.foes[i], { mood: "go", t: 0 }); s.slash(); run(s, 24); ok("a cooker with its spikes out is cut", s.foes[i].dead); }

L = RIG;
{ const c = L.crates[0], s = air(c.x, c.y + 90, 0, -500); s.slash(); run(s, 24); ok("a box", !s.crates[0]); }
// from whichever side of a mine is open
{ const at = L.mines.flatMap((m) => [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([x, y]) => [m, x, y])).filter(([m, x, y]) => { const s = air(m.x + x * 120, m.y + y * 120); return s.touch(s.dog.x, s.dog.y) < 0 && s.ray(m.x, m.y, x, y, 120) > 119; });
  const r = at.map(([m, x, y]) => { const s = air(m.x + x * 120, m.y + y * 120, -x * 600, -y * 600); s.dog.dart = 200; s.slash(); const ev = run(s, 36); return { boom: ev.some((e) => e.t === "boom"), hurt: ev.some((e) => e.t === "hurt" && e.by === "mine") }; });
  ok("a mine goes off out of reach", r.length > 0 && r.every((q) => q.boom && !q.hurt), `${r.length} ways in, ${r.filter((q) => q.boom).length} set off, ${r.filter((q) => q.hurt).length} hurt`); }
L = tower;
{ const s = air(180, 200, 0, 300); s.bolts.push({ kind: "plasma", x: 180, y: 330, vx: 0, vy: -200, dead: false }); s.slash(); run(s, 40); ok("a bolt", s.dog.hearts === 3 && !s.bolts.length); }
{ const o = L.doors[0], s = air(180, o.y - 80, 0, 150); s.slash(); const ev = run(s, 48); ok("a door's guards only ring", ev.some((e) => e.t === "strike" && e.dull) && !s.doors[0].hit.some(Boolean) && !s.doors[0].laugh); }

// twice a flight; again after a hit, a cushion or a hold; never on his feet; a sling, a shot or a roll puts it away
const empty = () => air(180, 140, 0, 900);
{ const s = empty(), a = s.slash(), b = s.slash(); run(s, 60); const c = s.slash(); run(s, 60); ok("twice a flight, never one inside the other", a && !b && c && s.dog.sword < 0 && (s.dog.on !== null || !s.slash())); }
{ const c = RIG.crates[0]; L = RIG; const s = air(c.x, c.y + 90, 0, -500); s.slash(); run(s, 60); L = tower; ok("a hit gives it back", s.dog.on !== null || s.slash()); }
{ const s = empty(); s.slash(); run(s, 10); s.setAim(1, 0, 60); ok("a new sling puts it away", s.dog.sword < 0); }
{ const s = empty(); s.slash(); run(s, 10); s.roll(1); ok("so does a roll", s.dog.sword < 0 && s.dog.roll > 0); }
{ const s = empty(); s.slash(); const n = run(s, 60).filter((e) => e.t === "cut").map((e) => e.n).join(""); ok("three cuts", n === "123", n); }

// on the ground
const feet = (x, y) => { const s = new T.Sim(L); run(s, 5); if (x !== undefined) { there(s, y); Object.assign(s.dog, { x, y: y + T.R + 0.01, on: "floor" }); s.dog.hold = s.under(); s.calm = false; } return s; };
{ const s = feet(), y = s.dog.y, a = s.slash(); let top = 0, n = 0, held = true, ev = []; while (s.dog.sword >= 0 || s.dog.lift > 0) { ev.push(...run(s, 1)); n++; top = Math.max(top, s.dog.y - y); held &&= s.dog.on === "floor"; if (n > 200) break; }
  ok("a swing on the ground", a && held && top > 25 && top < 45 && Math.abs(s.dog.y - y) < 0.05 && ev.filter((e) => e.t === "cut").map((e) => e.n).join("") === "123" && ev.filter((e) => e.t === "alight").length === 1 && !ev.some((e) => e.t === "land"), `${top.toFixed(1)} up, ${(n * DT).toFixed(2)} s, back within ${Math.abs(s.dog.y - y).toFixed(3)}`);
  ok("and again at once", s.slash()); }
// (with nobody else about: what walks or burns there would touch one of the two and not the other)
L = { ...tower, fires: [], zaps: [], beams: [] };
// everywhere he can stand: he comes down where he was, on the same thing, unhurt by his own hop, and never inside anything
{ let n = 0, off = 0, low = 0, own = 0, still = 0; const seen = [];
  L.solids.forEach((q) => { if (q.h < 1) return; for (let x = q.x + 6; x < q.x + q.w - 5; x += 14) { const one = (sword) => { const s = feet(x, q.y + q.h); s.foes.forEach((f) => { f.dead = true; }); if (s.dog.hold < 0 || s.touch(s.dog.x, s.dog.y) >= 0 || s.still(s.dog.x, s.dog.y)) return null; s.calm = true; const y = s.dog.y; if (sword) s.slash(); let up = 0, inside = false; const ev = []; for (let k = 0; k < 60; k++) { ev.push(...run(s, 1)); up = Math.max(up, s.dog.y - y); inside ||= s.dog.on === "floor" && s.touch(s.dog.x, s.dog.y) >= 0; } return { s, y, up, inside, hurt: ev.filter((e) => e.t === "hurt").map((e) => e.by) }; };
    const u = one(false), v = u && one(true); if (!u || !v) continue; n++; if (v.up < 30) low++;
    if (v.hurt.length > u.hurt.length) { own++; seen.push(`${v.hurt[0]} at ${Math.round(x)},${Math.round(q.y + q.h)}`); }
    else if (!v.hurt.length && !u.hurt.length && (v.inside || Math.abs(v.s.dog.y - u.s.dog.y) > 0.5 || v.s.dog.on !== u.s.dog.on)) { off++; seen.push(`off at ${Math.round(x)},${Math.round(q.y + q.h)} ${v.s.dog.on} ${Math.round(v.s.dog.y - u.s.dog.y)}`); } else still++; } });
  ok("wherever he can stand he comes down where he was", !off, `${n} places, ${still} the same, ${low} under something low, ${own} hurt in a hop who wouldn't be: ${seen.slice(0, 12).join("; ")}`); }
L = tower;
{ const s = feet(), go = (n) => { const q = feet(); if (n) { q.slash(); run(q, n); } const y = q.dog.y; q.setAim(0.3, 0.95, 80); q.release(); return { fly: q.dog.on === null, y: Math.abs(q.dog.y - y), lift: q.dog.lift, sword: q.dog.sword, vx: q.dog.vx, vy: q.dog.vy }; }, u = go(0), all = [1, 8, 20, 35, 48].map(go);
  ok("a sling at any moment of it, from where he is", all.every((q) => q.fly && q.y < 1e-9 && !q.lift && q.sword < 0 && q.vx === u.vx && q.vy === u.vy)); void s; }
{ const s = feet(); s.slash(); run(s, 14); const up = s.dog.lift; s.setAim(0, 1, 60); const y = []; for (let i = 0; i < 60; i++) { run(s, 1); y.push(s.dog.y); } ok("aiming puts it away and he comes down, no jump", up > 20 && s.dog.sword < 0 && s.dog.lift === 0 && y.every((v, i) => !i || Math.abs(v - y[i - 1]) < 5), `from ${up.toFixed(0)}`); }
{ const s = feet(); s.roll(1); run(s, 10); const a = s.slash(), out = s.dog.sword; const ev = run(s, 90); ok("a tap in a roll: the sword comes out of the end of it", a && out < 0 && s.dog.roll === 0 && ev.filter((e) => e.t === "slash").length === 1); }
{ const s = empty(); s.roll(-1); run(s, 10); s.slash(); const ev = run(s, 60); ok("in the air too", ev.filter((e) => e.t === "slash" && !e.on).length === 1, ev.map((e) => e.t).join(" ")); }
{ const s = feet(); s.dog.on = "chain"; ok("never on a chain", !s.slash() && s.dog.sword < 0); }
// hanging from a wall or a ceiling: he doesn't move, it's there again at once, and it cuts what flies at him
/** Every place in the tower he can hang from that way, a few along each carpet. */
const holds = (on) => (on === "ceil" ? (L = RIG) : (L = tower)).carpets.filter((c) => c.on === on && c.swap === undefined && (c.crate ?? -1) < 0 && c.len > 40).flatMap((c) => [0.3, 0.5, 0.7].map((k) => {
  const s = there(new T.Sim(L), c.y); Object.assign(s.dog, on === "ceil" ? { x: c.x + c.len * k, y: c.y - T.R - 0.01 } : { x: c.x + (on === "left" ? T.R + 0.01 : -T.R - 0.01), y: c.y + c.len * k }, { on, vx: 0, vy: 0 }); s.dog.hold = s.under(); s.calm = false;
  return s.dog.hold < 0 || s.touch(s.dog.x, s.dog.y) >= 0 ? null : s; })).filter(Boolean);
for (const on of ["left", "right", "ceil"]) {
  let n = 0, moved = 0, hurt = 0, again = 0, three = 0, cut = 0; const all = holds(on), way = on === "ceil" ? T.HUNG.ceil : T.HUNG.wall;
  for (const s of all) { const { x, y } = s.dog, a = s.slash(); if (!a || s.dog.style !== way) { moved = 1e9; break; } const ev = run(s, 60); n++; if (ev.some((e) => e.t === "hurt" || e.t === "dead")) { hurt++; continue; } moved = Math.max(moved, Math.hypot(s.dog.x - x, s.dog.y - y)); three += ev.filter((e) => e.t === "cut").length === 3; again += s.slash(); }
  ok(`hanging, ${on}: three cuts, he stays where he is, and again at once`, n > 0 && !moved && three === n - hurt && again === n - hurt, `${n} places, moved ${moved}, hurt ${hurt}`);
  const s = all[0], [mx, my] = s.hub(), out = on === "left" ? [30, 0] : on === "right" ? [-30, 0] : [0, -34];
  s.bolts.push({ kind: "plasma", x: mx + out[0], y: my + out[1], vx: 0, vy: 0, dead: false }); s.slash(); cut = run(s, 60).filter((e) => e.t === "strike").length || +s.bolts.every((b) => b.dead) || +!s.bolts.length;
  ok(`hanging, ${on}: it cuts what flies at him`, cut > 0);
}
{ const s = holds("left")[0]; s.slash(); run(s, 14); s.setAim(1, 0.3, 80); s.release(); ok("and a sling still takes him off it", s.dog.sword < 0 && !s.dog.on && s.dog.vx > 100); }
L = RIG;
// on a box he keeps his box, and cuts the one beside it
{ const r = L.solids.filter((q) => q.crate >= 0).map((q) => { const s = feet(q.x + q.w / 2, q.y + q.h); if (s.dog.hold < 0 || s.touch(s.dog.x, s.dog.y) >= 0) return null; const k = L.solids[s.dog.hold].crate; s.slash(); run(s, 60); return { own: s.crates[k], on: s.dog.on === "floor", others: s.crates.filter((c) => !c).length }; }).filter(Boolean);
  ok("the box he stands on stays, the ones beside it don't", r.length > 0 && r.every((q) => q.own && q.on) && r.some((q) => q.others), `${r.length} boxes`); }
L = tower;
// a guard that comes at him on the same floor
for (const kind of ["vac"]) { const r = L.foes.flatMap((f, i) => (f.kind === kind ? [-1, 1].map((w) => [f, i, w]) : [])).map(([f, i, w]) => { const s = feet(f.x + w * 62, f.y); if (s.dog.hold < 0 || s.touch(s.dog.x, s.dog.y) >= 0) return null; s.slash(); run(s, 48); return s.foes[i].dead && s.dog.hearts === 3; }).filter((q) => q !== null); ok(`${kind} beside him, on the ground`, r.length > 0 && r.every(Boolean), `${r.length} sides`); }
process.exit(bad ? 1 : 0);
