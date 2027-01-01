// Proves TOASTD's four ways of swinging and the twirl of the shotgun, with the game's own physics and drawings: every drawing is
// there, each cut starts on a drawing, all four come up as often and never the same twice in a row, his paws never go into the
// ground or stay over it, and the twirl comes after every shot, only when he has nothing else to do, and gives way at once. And his ways from a wall and a ceiling, where his paw never lets go, and how he treads the air while he aims.
//   node scripts/toastd/ways.mjs <atlas.json>
import fs from "node:fs";
import esbuild from "esbuild";
import { rig } from "./play.mjs";
const out = await esbuild.build({ stdin: { contents: 'export * from "./lib/toastd/sim"; export * from "./lib/toastd/level"; export * from "./lib/toastd/anim";', resolveDir: process.cwd(), loader: "ts" }, bundle: true, write: false, format: "esm", platform: "node" });
const T = await import("data:text/javascript;base64," + Buffer.from(out.outputFiles[0].text).toString("base64"));
const atlas = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), F = atlas.frames, tower = T.buildLevel(atlas);
let L = tower;
let bad = 0;
const ok = (name, yes, more = "") => { if (!yes) bad++; console.log(yes ? "ok " : "NO ", name, more); };
const RIG = rig(atlas);
const armed = (s) => { Object.assign(s.dog, { gun: 1, have: 1, shells: 2 }); return s; };
/** The two of them, a sixtieth of a second at a time, as the game runs them. */
const pair = () => { const s = armed(new T.Sim(L)), a = new T.Actor(F), all = new Set(); return { s, a, all, cues: [], go(n = 1, each) { for (let i = 0; i < n; i++) { s.step(1 / 120); s.step(1 / 120); const ev = s.ev; s.ev = []; ev.forEach((e) => a.hear(e, s)); a.step(1 / 60, s); if (a.cue) { this.cues.push(a.cue); a.cue = ""; } const p = a.pose(s); all.add(p.f); each?.(p, ev, i); } return this; } }; };

const names = T.FENCE.flat().map(([f]) => f).concat(T.TWIRL.map(([f]) => f)), gone = [...new Set(names)].filter((f) => !F["d." + f]);
ok("every drawing is there", !gone.length, gone.join(" ") || `${new Set(names).size} of them`);
const late = T.FENCE.map((w) => { let t = 0; const at = w.map(([, d]) => { const v = t; t += d; return v; }); return { t, far: Math.max(...T.SWORD.cuts.map((c) => Math.min(...at.map((v) => Math.abs(v - c))))) }; });
ok("each cut starts on a drawing", late.length === T.STYLES + 2 && late.every((q) => q.far < 0.009 && q.t > T.SWORD.end), late.map((q) => `${q.t.toFixed(2)} s`).join(", "));

{ const { s } = pair(), n = [0, 0, 0, 0], seq = []; for (let i = 0; i < 4000; i++) { s.dog.sword = -1; s.dog.lift = s.dog.rise = 0; s.slash(); n[s.dog.style]++; seq.push(s.dog.style); } s.ev = [];
  ok("four ways, as often, never the same twice in a row", n.every((q) => q === 1000) && seq.every((q, i) => !i || q !== seq[i - 1]), n.join(" ")); }

for (let way = 0; way < T.STYLES; way++) {
  const p = pair(); p.go(80); const y = p.s.dog.y - T.R; p.s.deck = [way]; p.s.slash();
  let sunk = 0, over = 0, rest = 0; const where = [];
  p.go(75, (q, ev, i) => { if (!/^d\.(sword|slash|wheel|show|wild)/.test(q.f)) return; const f = F[q.f], foot = p.s.dog.y + q.up - ((f.h - f.ay) / f.s) * q.sy - y; if (foot < sunk) { sunk = foot; where[0] = `${q.f} ${i}`; } if (!p.s.dog.lift && !p.s.dog.rise && ++rest > 14) over = Math.max(over, Math.abs(foot)); });
  ok(`way ${way}: his paws on the ground, never in it`, sunk > -7 && over < 3.5, `${sunk.toFixed(1)} at ${where[0] ?? "-"}, ${over.toFixed(1)} off it at rest`);
}

/** What hangs him where: the first good carpet of that kind. */
const hung = (on) => { L = on === "ceil" ? RIG : tower; const p = pair(), c = L.carpets.find((q) => q.on === on && q.len > 60 && q.swap === undefined && (q.crate ?? -1) < 0), d = p.s.dog; Object.assign(d, on === "ceil" ? { x: c.x + c.len / 2, y: c.y - T.R - 0.01 } : { x: c.x + (on === "left" ? T.R + 0.01 : -T.R - 0.01), y: c.y + c.len / 2 }, { on, vx: 0, vy: 0 }); d.hold = p.s.under(); return p.go(40); };
for (const on of ["left", "right", "ceil"]) {
  const p = hung(on), seen = []; let off = 0, held = true; p.s.slash();
  p.go(50, (q) => { if (!/^d\.(cling|fan)/.test(q.f)) return; if (seen.at(-1) !== q.f) seen.push(q.f); held &&= q.on === on && !q.up; off = Math.max(off, on === "ceil" ? 0 : Math.abs(q.rot)); });
  const after = p.a.pose(p.s).f;
  ok(`hanging, ${on}: his own way, his paw never leaves it, and back to rest`, held && !off && seen.length >= 7 && /^d\.(wall|hang)/.test(p.go(20).a.pose(p.s).f), `${seen.join(" ")} then ${after}`);
  const q = hung(on); q.s.slash(); q.go(8); q.s.setAim(on === "right" ? -0.9 : 0.9, -0.3, 80); q.go(1); ok(`hanging, ${on}: a sling puts it away at once`, /^d\.(wall|ceil)/.test(q.a.pose(q.s).f), q.a.pose(q.s).f);
}
L = tower;
// aiming in the middle of a jump: he treads the air, at every angle, always one of the drawings made for it, never a jump of more than a drawing's reach
{ const bad = [], n = new Set();
  for (let deg = -88; deg <= 88; deg += 11) { const p = pair(); Object.assign(p.s.dog, { x: 180, y: 1200, on: null, hold: -1, vx: 0, vy: 100, air: 0.2 }); p.s.touch = () => -1; let legs = new Set(), last = "";
    for (let i = 0; i < 110; i++) { p.s.dog.y = 1200; p.s.dog.on = null; p.s.setAim(Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180), 80); p.a.hung = i / 60; p.a.step(1 / 120, p.s); const q = p.a.pose(p.s), f = q.f.slice(2); n.add(f); if (!F[q.f]) bad.push(f); if (!/^(lev|asc|des)\d$|^(oh|gulp)$/.test(f)) bad.push(`${deg}: ${f}`); if (i < 55) legs.add(f); last = f; }
    if (legs.size < 3) bad.push(`${deg}: ${[...legs]}`); if (deg > 16 && last !== "gulp") bad.push(`${deg} ends on ${last}`); if (deg < -22 && !last.startsWith("des")) bad.push(`${deg} ends on ${last}`); }
  ok("aiming in the air: he treads it at every angle, and sees there's no floor", !bad.length && n.size === 14, `${n.size} drawings ${bad.slice(0, 5).join("; ")}`); }

const fired = (n = 80) => { const p = pair(); p.go(n); p.s.setAim(0.95, 0.3, 80); p.go(6); p.s.shoot(); p.go(2); p.s.aim.on = false; return p; };
const isTwirl = (f) => T.TWIRL.some(([q]) => "d." + q === f);
{ const p = fired(), seq = []; p.go(160, (q) => { if (seq.at(-1) !== q.f.slice(2)) seq.push(q.f.slice(2)); });
  const w = T.TWIRL.map(([f]) => f), i = seq.indexOf(w[0]);
  ok("after a shot: the shells, the twirl, home", seq[i - 1] === "reload" && w.every((f, k) => seq[i + k] === f) && seq[i + w.length].startsWith("slung") && !seq.some((f) => f.startsWith("idle")), seq.join(" "));
  ok("with its sounds", p.cues.join(" ") === "spin spin spin spin toss caught home", p.cues.join(" ")); }
{ let n = 0, wrong = [], again = 0;
  for (const [name, act, done] of [["aim", (s) => s.setAim(0.2, 0.9, 70), (s) => { s.aim.on = false; }], ["sling", (s) => { s.setAim(0.02, 0.9, 40); s.release(); }], ["roll", (s) => s.roll(1)], ["sword", (s) => s.slash()]]) for (let at = 30; at < 130; at += 3) {
    const p = fired(); p.go(at); const was = p.a.pose(p.s).f; act(p.s); let first = ""; p.go(1, (q) => { first = q.f; }); n++;
    if (isTwirl(first) && name !== "sword") wrong.push(`${name} at ${at}: ${first}`);
    if (name === "sword" && !/^d\.(sword|slash|wheel|show|wild)/.test(first)) wrong.push(`${name} at ${at}: ${first}`);
    done?.(p.s);
    // cut short before the gun was home, he does it when he has the time; after it, or once the sword was out, he doesn't
    if (name === "roll" && isTwirl(was)) { const home = ["d.home", "d.dust"].includes(was); let saw = false; p.go(200, (q) => { saw ||= q.f === "d.toss"; }); if (saw === home) wrong.push(`${name} at ${at} from ${was}: ${saw ? "again" : "never"}`); else again++; }
    p.go(120, (q) => { if (!F[q.f]) wrong.push(`no ${q.f}`); });
  }
  ok("anything he's asked for comes first", !wrong.length, `${n} times, ${again} after a roll; ${wrong.slice(0, 6).join("; ")}`); }
{ const p = pair(); p.go(80); let saw = false; p.go(600, (q) => { saw ||= isTwirl(q.f); }); ok("no shot, no twirl", !saw); }
{ const p = pair(); p.go(80); p.s.setAim(0.02, 0.95, 90); p.s.release(); p.go(16); p.s.setAim(1, 0, 60); p.s.shoot(); p.s.aim.on = false; let saw = 0, up = false; p.go(420, (q) => { if (isTwirl(q.f)) { saw++; up ||= p.s.dog.on !== "floor"; } }); ok("fired in the air: once he's down on his feet", saw > 40 && !up, `${saw} frames`); }
process.exit(bad ? 1 : 0);
