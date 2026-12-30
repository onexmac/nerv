// TOASTD's roll, up and to the side: how high off the floor, never a second leap in the air, once a flight; what a ball goes
// through, and the moment a beam holds him before it burns, in which a slide still counts.
//   node scripts/toastd/roll.mjs <atlas.json>
import { T, atlasOf } from "./play.mjs";
const atlas = atlasOf(process.argv[2]), DT = 1 / 120;
let bad = 0;
const ok = (what, is, more = "") => { if (!is) bad++; console.log(is ? "ok " : "NO ", what, more); };
const make = (items, x = 180, y = 0) => { const s = new T.Sim(T.buildLevel(atlas, [{ name: "Rig", world: "O", h: 900, out: [180, 1], needs: [], items }])); Object.assign(s.dog, { x, y: y + T.R + 0.01, on: "floor" }); for (let k = 0; k < 30; k++) s.step(DT); s.calm = false; s.ev = []; return s; };
const run = (s, n, each) => { const ev = []; let top = -1e9; for (let k = 0; k < n; k++) { each?.(k, s); s.step(DT); ev.push(...s.ev); s.ev = []; top = Math.max(top, s.dog.y); } return { ev, top, has: (t) => ev.filter((e) => e.t === t).length }; };
const leap = (s, a = 90, p = 1) => { const r = (a * Math.PI) / 180; s.setAim(Math.cos(r), Math.sin(r), 12 + 92 * p); s.release(); };

{ const s = make([]), y = s.dog.y; s.roll(0); const r = run(s, 160); ok("off the floor it takes him 150 up, and back on his feet", Math.abs(r.top - y - T.ROLL.up) < 6 && s.dog.on === "floor", Math.round(r.top - y)); }
{ const s = make([]); s.roll(0, 1); run(s, 40); ok("it leans where the slide leaned", s.dog.x > 220 && s.dog.x < 270, Math.round(s.dog.x)); }
{ let most = 0; const s0 = make([]); leap(s0); const plain = run(s0, 100).top; for (let at = 1; at < 100; at += 3) { const s = make([]); leap(s); most = Math.max(most, run(s, 130, (k) => { if (k === at) s.roll(0); }).top); } ok("in the air it takes him that much higher than the flight would have, and no more", most > plain + T.ROLL.again - 8 && most <= plain + T.ROLL.again + 12, `${Math.round(plain)} ${Math.round(most)}`); }
{ const s = make([]); leap(s); run(s, 100); const y = s.dog.y; s.roll(0); const r = run(s, 30); ok("on his way down it lifts him again", r.top > y + 20, Math.round(r.top - y)); }
{ const s = make([]); leap(s); run(s, 20); const a = s.roll(0); run(s, 60); const b = s.roll(0), c = s.roll(1); ok("once a flight", a && !b && !c); }
{ const s = make([]); s.roll(0); run(s, 70); ok("a roll up off the floor was this flight's", !s.roll(1) && !s.roll(0)); }
const beam = [["beam", "h", 126, 34, 326], ["beam", "h", 352, 34, 326]];
{ const s = make(beam.slice(0, 1)); s.roll(0); const r = run(s, 45); ok("up through a beam over his head", r.has("through") === 1 && !r.has("hurt") && s.dog.y > 150); }
{ const s = make(beam.slice(0, 1)); leap(s); const r = run(s, 60); ok("a sling into it burns, once", r.has("caught") === 1 && r.has("hurt") === 1 && r.top < 126, Math.round(r.top)); }
{ const works = []; for (let k = 0; k < 130; k++) { const s = make(beam.slice(1)); leap(s); const r = run(s, 200, (q) => { if (q === k) s.roll(0); }); if (r.has("through") && !r.has("hurt")) works.push(k * DT); } ok("a sling, and a slide any time from a tenth of a second to seven tenths", works[0] <= 0.1 && works.at(-1) >= 0.7 && works.length > (works.at(-1) - works[0]) / DT - 1, `${works[0].toFixed(2)} ${works.at(-1).toFixed(2)}`); }
{ const s = make(beam.slice(1)); leap(s); const r = run(s, 200); ok("the sling by itself doesn't reach it", !r.has("hurt") && !r.has("caught")); }
{ const s = make(beam.slice(1)); leap(s); const r = run(s, 260, (k) => { if (k === 40) s.roll(0); }); ok("through it and down again on the same spot: it's still out", r.has("through") === 1 && !r.has("hurt") && s.dog.on === "floor", r.ev.map((e) => e.t).join(" ")); }
{ const s = make([["beam", "v", 240, 0, 300]], 172); s.roll(1); const r = run(s, 60); ok("along the floor through a standing one", r.has("through") === 1 && !r.has("hurt") && s.dog.x > 260, Math.round(s.dog.x)); }
{ const s = make([["mid", 240, 205]]); s.roll(0); const r = run(s, 200); ok("he takes hold of an edge beside him on the way", r.has("catch") === 1 && s.dog.on === "floor" && s.dog.y > 215); }
process.exitCode = bad ? 1 : 0;
