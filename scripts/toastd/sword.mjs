// Proves TOASTD's sword with the game's own physics: his flight is the same with and without it, it cuts what comes near him
// before it can hurt, it only rings on a shut cooker and on a door's guards, and he has it once a flight, unless it hits.
//   node scripts/toastd/sword.mjs <atlas.json>
import fs from "node:fs";
import { T } from "./climb.mjs";
const L = T.buildLevel(JSON.parse(fs.readFileSync(process.argv[2], "utf8"))), DT = 1 / 120;
let bad = 0;
const ok = (name, yes, more = "") => { if (!yes) bad++; console.log(yes ? "ok " : "NO ", name, more); };
/** Him in the air at a point, everything awake. */
const air = (x, y, vx = 0, vy = 0) => { const s = new T.Sim(L); Object.assign(s.dog, { x, y, vx, vy, on: null, hold: -1, air: 0 }); s.calm = false; return s; };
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
  const i = L.foes.findIndex((f) => f.kind === kind), f = L.foes[i];
  const meet = (sword) => { const s = air(f.x, f.y + (kind === "drone" ? 0 : 20) + 120, 0, -420); if (sword) s.slash(); const ev = run(s, 60); return { dead: s.foes[i].dead, hearts: s.dog.hearts, rings: ev.filter((e) => e.t === "clang").length, strikes: ev.filter((e) => e.t === "strike" && !e.dull).length }; };
  const w = meet(true), o = meet(false);
  if (kind === "cook") ok("a shut cooker only rings", !w.dead && w.rings > 0 && !w.strikes, JSON.stringify(w));
  else ok(`${kind}: cut before it touches him`, w.dead && w.hearts === 3 && !o.dead, JSON.stringify({ sword: w, without: o }));
}
// with its spikes out it's open
{ const i = L.foes.findIndex((f) => f.kind === "cook"), f = L.foes[i], s = air(f.x, f.y + 130, 0, -100); Object.assign(s.foes[i], { mood: "go", t: 0 }); s.slash(); run(s, 24); ok("a cooker with its spikes out is cut", s.foes[i].dead); }

{ const c = L.crates[0], s = air(c.x, c.y - 90, 0, 700); s.slash(); run(s, 24); ok("a box", !s.crates[0]); }
// from whichever side of a mine is open
{ const at = L.mines.flatMap((m) => [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([x, y]) => [m, x, y])).filter(([m, x, y]) => { const s = air(m.x + x * 120, m.y + y * 120); return s.touch(s.dog.x, s.dog.y) < 0 && s.ray(m.x, m.y, x, y, 120) > 119; });
  const r = at.map(([m, x, y]) => { const s = air(m.x + x * 120, m.y + y * 120, -x * 600, -y * 600); s.dog.dart = 200; s.slash(); const ev = run(s, 36); return { boom: ev.some((e) => e.t === "boom"), hurt: ev.some((e) => e.t === "hurt" && e.by === "mine") }; });
  ok("a mine goes off out of reach", r.length > 0 && r.every((q) => q.boom && !q.hurt), `${r.length} ways in, ${r.filter((q) => q.boom).length} set off, ${r.filter((q) => q.hurt).length} hurt`); }
{ const s = air(180, 200, 0, 300); s.bolts.push({ kind: "plasma", x: 180, y: 330, vx: 0, vy: -200, dead: false }); s.slash(); run(s, 40); ok("a bolt", s.dog.hearts === 3 && !s.bolts.length); }
{ const o = L.doors[0], s = air(180, o.y - 80, 0, 150); s.slash(); const ev = run(s, 48); ok("a door's guards only ring", ev.some((e) => e.t === "strike" && e.dull) && !s.doors[0].hit.some(Boolean) && !s.doors[0].laugh); }

// once a flight; again after a hit, a cushion or a hold; never on his feet; a sling, a shot or a roll puts it away
const empty = () => air(180, 140, 0, 900);
{ const s = empty(), a = s.slash(), b = s.slash(); run(s, 60); ok("once a flight", a && !b && s.dog.sword < 0 && !s.slash()); }
{ const c = L.crates[0], s = air(c.x, c.y - 90, 0, 700); s.slash(); run(s, 60); ok("a hit gives it back", s.dog.on !== null || s.slash()); }
{ const s = new T.Sim(L); run(s, 5); ok("not on his feet", !s.slash()); }
{ const s = empty(); s.slash(); run(s, 10); s.setAim(1, 0, 60); ok("a new sling puts it away", s.dog.sword < 0); }
{ const s = empty(); s.slash(); run(s, 10); s.roll(1); ok("so does a roll", s.dog.sword < 0 && s.dog.roll > 0); }
{ const s = empty(); s.slash(); const n = run(s, 60).filter((e) => e.t === "cut").map((e) => e.n).join(""); ok("three cuts", n === "123", n); }
process.exit(bad ? 1 : 0);
