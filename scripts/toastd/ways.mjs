// Proves TOASTD's four ways of swinging and the twirl of the shotgun, with the game's own physics and drawings: every drawing is
// there, each cut starts on a drawing, all four come up as often and never the same twice in a row, his paws never go into the
// ground or stay over it, and the twirl comes after every shot, only when he has nothing else to do, and gives way at once.
//   node scripts/toastd/ways.mjs <atlas.json>
import fs from "node:fs";
import esbuild from "esbuild";
const out = await esbuild.build({ stdin: { contents: 'export * from "./lib/toastd/sim"; export * from "./lib/toastd/level"; export * from "./lib/toastd/anim";', resolveDir: process.cwd(), loader: "ts" }, bundle: true, write: false, format: "esm", platform: "node" });
const T = await import("data:text/javascript;base64," + Buffer.from(out.outputFiles[0].text).toString("base64"));
const atlas = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), F = atlas.frames, L = T.buildLevel(atlas);
let bad = 0;
const ok = (name, yes, more = "") => { if (!yes) bad++; console.log(yes ? "ok " : "NO ", name, more); };
/** The two of them, a sixtieth of a second at a time, as the game runs them. */
const pair = () => { const s = new T.Sim(L), a = new T.Actor(F), all = new Set(); return { s, a, all, cues: [], go(n = 1, each) { for (let i = 0; i < n; i++) { s.step(1 / 120); s.step(1 / 120); const ev = s.ev; s.ev = []; ev.forEach((e) => a.hear(e, s)); a.step(1 / 60, s); if (a.cue) { this.cues.push(a.cue); a.cue = ""; } const p = a.pose(s); all.add(p.f); each?.(p, ev, i); } return this; } }; };

const names = T.FENCE.flat().map(([f]) => f).concat(T.TWIRL.map(([f]) => f)), gone = [...new Set(names)].filter((f) => !F["d." + f]);
ok("every drawing is there", !gone.length, gone.join(" ") || `${new Set(names).size} of them`);
const late = T.FENCE.map((w) => { let t = 0; const at = w.map(([, d]) => { const v = t; t += d; return v; }); return { t, far: Math.max(...T.SWORD.cuts.map((c) => Math.min(...at.map((v) => Math.abs(v - c))))) }; });
ok("each cut starts on a drawing", late.length === T.STYLES && late.every((q) => q.far < 0.009 && q.t > T.SWORD.end), late.map((q) => `${q.t.toFixed(2)} s`).join(", "));

{ const { s } = pair(), n = [0, 0, 0, 0], seq = []; for (let i = 0; i < 4000; i++) { s.dog.sword = -1; s.dog.lift = s.dog.rise = 0; s.slash(); n[s.dog.style]++; seq.push(s.dog.style); } s.ev = [];
  ok("four ways, as often, never the same twice in a row", n.every((q) => q === 1000) && seq.every((q, i) => !i || q !== seq[i - 1]), n.join(" ")); }

for (let way = 0; way < T.STYLES; way++) {
  const p = pair(); p.go(80); const y = p.s.dog.y - T.R; p.s.deck = [way]; p.s.slash();
  let sunk = 0, over = 0, rest = 0; const where = [];
  p.go(75, (q, ev, i) => { if (!/^d\.(sword|slash|wheel|show|wild)/.test(q.f)) return; const f = F[q.f], foot = p.s.dog.y + q.up - ((f.h - f.ay) / f.s) * q.sy - y; if (foot < sunk) { sunk = foot; where[0] = `${q.f} ${i}`; } if (!p.s.dog.lift && !p.s.dog.rise && ++rest > 14) over = Math.max(over, Math.abs(foot)); });
  ok(`way ${way}: his paws on the ground, never in it`, sunk > -7 && over < 3.5, `${sunk.toFixed(1)} at ${where[0] ?? "-"}, ${over.toFixed(1)} off it at rest`);
}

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
