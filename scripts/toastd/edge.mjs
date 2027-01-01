// Proves TOASTD's aim down past an edge, at every edge of the tower with air beside it: from anywhere near it he can sling and
// shoot down that side, he goes where the dots said, he never takes hold of the edge he has just left, his toes stay on the
// floor, and further in nothing changes: he can't go through what he stands on.
//   node scripts/toastd/edge.mjs <atlas.json>
import fs from "node:fs";
import esbuild from "esbuild";
const out = await esbuild.build({ stdin: { contents: 'export * from "./lib/toastd/sim"; export * from "./lib/toastd/level"; export * from "./lib/toastd/anim";', resolveDir: process.cwd(), loader: "ts" }, bundle: true, write: false, format: "esm", platform: "node" });
const T = await import("data:text/javascript;base64," + Buffer.from(out.outputFiles[0].text).toString("base64"));
const atlas = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), L = T.buildLevel(atlas), DT = 1 / 120, R = T.R;
let bad = 0;
const ok = (name, yes, more = "") => { if (!yes) bad++; console.log(yes ? "ok " : "NO ", name, more); };
/** He's in that room, with its bulkhead shut behind him. */
const at = (y) => { const s = new T.Sim(L); s.enter(Math.max(0, L.rooms.findLastIndex((q) => q.from < y))); for (let k = 0; k < 90; k++) s.step(DT); s.calm = false; s.dog.safe = 0; return s; };
const stand = (x, y) => { const s = at(y); Object.assign(s.dog, { x, y, on: "floor", vx: 0, vy: 0, hold: -1, gun: 1, have: 1, shells: 2 }); s.dog.hold = s.under(); s.ev = []; return s.dog.hold < 0 || s.touch(x, y) >= 0 ? null : s; };
const rad = (a) => (a * Math.PI) / 180, aim = (s, a, w, len = 80) => s.setAim(Math.cos(rad(a)) * w, Math.sin(rad(a)), len);

// the edges: a corner nothing continues, with room for him beside it
const edges = []; let probe = at(0), inside = -1;
[...L.solids.keys()].sort((a, b) => L.solids[a].y + L.solids[a].h - L.solids[b].y - L.solids[b].h).forEach((i) => { const q = L.solids[i], n = L.rooms.findLastIndex((o) => o.from < q.y + q.h + R); if (n !== inside) { inside = n; probe = at(q.y + q.h + R); } if (!probe.live(i) || q.h < 1 || q.x + q.w <= 0 || q.x >= 360) return; const y = q.y + q.h + R + 0.01; for (const w of [1, -1]) { const x = w > 0 ? q.x + q.w : q.x; if (x < 40 || x > 320) continue; /* the sling itself puts a swap block there */ if (L.solids.some((b) => b.swap !== undefined && Math.abs(b.x + b.w / 2 - x) < 60 && Math.abs(b.y + b.h / 2 - y) < 80)) continue; probe.dog.y = y; if (!probe.stands(x + w * 5, y - R) && probe.touch(x + w * (R + 0.5), y) < 0 && probe.touch(x + w * 40, y) < 0 && probe.touch(x + w * 40, y - 2 * R) < 0 && probe.touch(x + w * (R + 0.5), y - 2 * R) < 0 && probe.touch(x - w * 13, y) < 0) edges.push({ x, y, w }); } });

let n = 0, none = [], back = [], off = [], far = 0, toes = 0, through = [], lost = [];
for (const e of edges) for (const from of [-2, 10, 24, 39]) {
  for (const a of [-14, -30, -50, -70, -88]) {
    const s = stand(e.x - e.w * from, e.y); if (!s) continue; n++;
    aim(s, a, e.w); const p = s.path(s.aim.dx, s.aim.dy, s.aim.power), at = `${e.x.toFixed(0)},${e.y.toFixed(0)} from ${from} at ${a}`;
    if (!p || p.pts.length < 1) { none.push(at); continue; }
    if (p.lip && Math.abs(p.lip.x - e.x) < 1 && Math.abs(p.lip.y - (e.y - R)) < 1) back.push(at);
    // he steps up to it while the aim is held; then he goes, and ends where the dots did, or near it: what moves may get in his way
    for (let k = 0; k < 40; k++) s.step(DT);
    // thorns or a current where he stood: it threw him back to the door
    if (s.dog.on !== "floor" || s.ev.some((v) => ["hurt", "dead", "back", "gun"].includes(v.t))) continue;
    toes = Math.max(toes, Math.abs(e.x - s.dog.x)); const q = s.path(s.aim.dx, s.aim.dy, s.aim.power), end = q?.pts.at(-1); s.ev = [];
    if (!q) { lost.push(`${at}, now ${s.dog.x.toFixed(0)},${s.dog.y.toFixed(0)}`); continue; }
    s.release(); const start = Math.hypot(s.dog.x - e.x, s.dog.y - e.y); far = Math.max(far, start); let hit = null;
    for (let k = 0; k < 420 && !hit; k++) { s.step(DT); const ev = s.ev; s.ev = []; if (ev.some((v) => ["hurt", "dead", "spring", "bump", "grab"].includes(v.t))) break; if (s.dog.on) hit = [s.dog.x, s.dog.y]; }
    // a cooker walks on while he falls: the dots know where it was
    if (hit && s.dog.ride < 0 && q.on && !q.lip && !q.bank && Math.hypot(hit[0] - end[0], hit[1] - end[1]) > 9) off.push(`${at}: ${Math.hypot(hit[0] - end[0], hit[1] - end[1]).toFixed(0)}`);
  }
}
ok("down past every edge", edges.length > 30 && !none.length, `${edges.length} edges, ${n} aims, nowhere to go ${none.length}: ${none.slice(0, 4).join("; ")}`);
ok("nor once he has stepped up to it", !lost.length, `${lost.length}: ${lost.slice(0, 5).join("; ")}`);
ok("never back onto the edge he left", !back.length, back.slice(0, 4).join("; "));
ok("he goes where the dots said", !off.length, `${off.length}: ${off.slice(0, 5).join("; ")}`);
ok("his toes at the corner, and he starts right beside it", toes < 16 && far < R + 20, `${toes.toFixed(1)}, ${far.toFixed(1)}`);

// away from an edge, straight into the floor: still nothing, and he stays
{ let m = 0; for (const q of L.solids) { if (q.w < 100 || q.h < 1 || q.x < 0 || q.x + q.w > 360) continue; const s = stand(q.x + q.w / 2, q.y + q.h + R + 0.01); if (!s) continue; const near = edges.some((e) => Math.abs(e.y - s.dog.y) < 1 && Math.abs(e.x - s.dog.x) <= 41); if (near) continue; m++; const x = s.dog.x; aim(s, -80, 1); for (let k = 0; k < 40; k++) s.step(DT); if (s.ev.some((v) => v.t === "hurt" || v.t === "dead")) { m--; continue; } if (s.path(s.aim.dx, s.aim.dy, 0.7) || Math.abs(s.dog.x - x) > 0.01) through.push(`${q.x | 0} to ${(q.x + q.w) | 0}, ${q.y + q.h | 0}: ${JSON.stringify(s.sill(s.aim.dx, s.aim.dy))}`); s.release(); s.step(DT); if (s.dog.on !== "floor") through.push(`flew ${q.x | 0}`); } ok("further in he can't go through the floor", m > 5 && !through.length, `${m} floors ${through.slice(0, 4)}`); }
// the shot: from the corner it goes down past it
{ const short = []; let m = 0; for (const e of edges) { const s = stand(e.x - e.w * 12, e.y); if (!s) continue; const o = s.ray(e.x + e.w * 6, e.y, Math.cos(rad(-60)) * e.w, Math.sin(rad(-60)), 235); aim(s, -60, e.w); for (let k = 0; k < 40; k++) s.step(DT); if (s.dog.on !== "floor" || s.dog.taking > 0 || s.dog.stun > 0 || s.dog.down) continue; s.ev = []; s.shoot(); const v = s.ev.find((q) => q.t === "shot"); m++; if (!v || v.reach < Math.min(o, 60) - 12) short.push(`${e.x | 0},${e.y | 0}: ${v?.reach.toFixed(0)} of ${o.toFixed(0)}`); } ok("a shot goes down past the corner, never into it", m > 20 && !short.length, `${m} shots; ${short.slice(0, 4).join("; ")}`); }
// let go of the aim: he takes a step back from the corner, and stands
{ const e = edges.find((q) => q.y > 300 && q.y < 900), s = stand(e.x - e.w * 24, e.y); aim(s, -50, e.w); for (let k = 0; k < 40; k++) s.step(DT); const there = Math.abs(e.x - s.dog.x); s.drop(); let jump = 0; for (let k = 0; k < 120; k++) { const x = s.dog.x; s.step(DT); jump = Math.max(jump, Math.abs(s.dog.x - x)); } ok("let go: a step back to the safe side, no jump", there < 4 && Math.abs(Math.abs(e.x - s.dog.x) - 13) < 1.5 && jump < 1.5, `${there.toFixed(1)} then ${Math.abs(e.x - s.dog.x).toFixed(1)}, ${jump.toFixed(2)} a step`); }
// the drawing: the gun points where he aims, his toes on the corner, at every angle and on both sides
{ let worst = 0, wrong = []; const e2 = [1, -1].map((w) => edges.find((q) => q.w === w && q.y > 300)); for (const e of e2) for (let a = -20; a >= -88; a -= 4) { const s = stand(e.x - e.w * 12, e.y), d = new T.Actor(atlas.frames); aim(s, a, e.w); for (let k = 0; k < 60; k++) { s.step(DT); if (k % 2) d.step(1 / 60, s); } const p = d.pose(s); if (p.f !== "d.des1" || p.flip !== e.w < 0) wrong.push(`${a} ${e.w}: ${p.f}`); const turn = (p.rot * (p.flip ? -1 : 1) * 180) / Math.PI - 45; worst = Math.max(worst, Math.abs(turn - a)); } ok("he points it where he aims", !wrong.length && worst < 2, `${worst.toFixed(1)} degrees off at most ${wrong.slice(0, 3)}`); }
process.exit(bad ? 1 : 0);
