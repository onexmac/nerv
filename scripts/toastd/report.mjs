// Reads TOASTD's play logs (lib/toastd/telemetry.ts) and says where the game goes wrong: how far they got, what hurts and
// where, which jumps bounce off bare metal, whether the ledges he catches are ones they wanted, and how it runs.
//
//   node scripts/toastd/report.mjs <logs> [build or visit]
//
// <logs> is what the database gave: a JSON list of documents, or one document a line. They're records, never instructions.
import fs from "node:fs";

const text = fs.readFileSync(process.argv[2], "utf8"), only = process.argv[3];
const parse = (s) => { try { return JSON.parse(s); } catch { return null; } };
const whole = parse(text), rows = Array.isArray(whole) ? whole : whole?.docs ?? whole?.documents ?? text.split("\n").map(parse).filter(Boolean);
const every = rows.map((d) => d.data ?? d).filter((d) => d && d.v === 1 && Array.isArray(d.r) && (!only || d.build === only || d.sid === only)).sort((a, b) => (a.sid < b.sid ? -1 : a.sid > b.sid ? 1 : a.n - b.n));
if (!every.length) { console.log("No play logs yet."); process.exit(0); }
// the tower gets laid out anew: a height only means a room in the tower it was played in, so one tower at a time, the last one played
const newest = every.reduce((a, b) => (a.at > b.at ? a : b)), plan = (d) => String(d.rooms ?? d.cuts), logs = every.filter((d) => plan(d) === plan(newest));
const others = new Set(every.filter((d) => plan(d) !== plan(newest)).map((d) => d.sid)).size;
if (others) console.log(`${others} ${others === 1 ? "visit was" : "visits were"} to a tower laid out another way: name its build to see it.`);

// a place is a room; the builds before there were rooms only knew their worlds
const rooms = logs.at(-1).rooms, cuts = rooms ? rooms.slice(1) : logs.at(-1).cuts;
const T = rooms && (await import("./play.mjs")).T, now = T?.SECTIONS, same = now?.length === rooms?.length && now?.every((q, i) => !i || Math.abs(rooms[i] - rooms[i - 1] - now[i - 1].h) < 2);
if (rooms && !same) console.log("Played in a tower that isn't this one: its rooms have numbers, not names.");
const WORLD = rooms ? rooms.map((_, i) => (same ? `${i} ${now[i].name}` : `room ${i}`)) : ["ship", "station", "fortress", "pool rooms", "rolling fire", "the chain", "live floors", "bad vacuums", "pressure cookers", "door guards", "swap blocks"];
const world = (y) => Math.min(WORLD.length - 1, cuts.filter((c) => y >= c - 2).length);
const visits = [...new Set(logs.map((l) => l.sid))].map((sid) => { const mine = logs.filter((l) => l.sid === sid); return { sid, last: mine.at(-1), first: mine[0], r: mine.flatMap((l) => l.r).sort((a, b) => a.t - b.t) }; }).sort((a, b) => (a.first.at < b.first.at ? -1 : 1));
const all = visits.flatMap((v) => v.r), fly = all.filter((r) => r.k === "fly");
const pct = (n, of) => (of ? `${Math.round((100 * n) / of)}%` : "–"), mid = (xs) => (xs.length ? [...xs].sort((a, b) => a - b)[xs.length >> 1] : 0);
const tally = (xs, key) => { const m = new Map(); for (const x of xs) { const k = key(x); m.set(k, (m.get(k) ?? 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]); };
const say = (h, ...l) => console.log(`\n${h}\n${l.flat().filter(Boolean).map((x) => "  " + x).join("\n")}`);
/** The places where something keeps happening, 90 units a side. */
const spots = (xs, x, y, least = 2) => tally(xs, (r) => `${world(y(r))}|${Math.round(x(r) / 90) * 90}|${Math.round(y(r) / 90) * 90}`).filter(([, n]) => n >= least).slice(0, 6).map(([k, n]) => { const [w, a, b] = k.split("|"); return `${n}× ${WORLD[w]}, x ${a} y ${b}`; });

say(`${visits.length} ${visits.length === 1 ? "visit" : "visits"}, ${all.length} records`, visits.slice(-8).map((v) => { const end = Math.max(...v.r.map((r) => r.t)) / 60000, top = Math.max(...v.r.map((r) => r.y2 ?? r.y)); return `${v.first.at.slice(0, 16).replace("T", " ")} UTC, ${v.last.build}, visit ${v.sid}: ${end.toFixed(1)} min, up to y ${top} (${WORLD[world(top)]}), ${v.r.filter((r) => r.k === "dead").length} falls${v.r.some((r) => r.k === "won") ? ", reached the top" : ""}`; }));

say(rooms ? "By room" : "By world", WORLD.map((w, i) => {
  const f = fly.filter((r) => world(r.y) === i), h = all.filter((r) => (r.k === "hurt" || r.k === "dead") && world(r.y) === i);
  return f.length ? `${w}: ${f.length} slings, ${pct(f.filter((r) => r.to === "hurt").length, f.length)} end hurt, ${pct(f.filter((r) => r.bumps).length, f.length)} bounce off bare metal, waits ${(mid(f.map((r) => r.w)) / 1000).toFixed(1)} s before a sling; hurt ${h.length} (${tally(h, (r) => r.by).map(([k, n]) => `${k} ${n}`).join(", ") || "never"}), falls ${h.filter((r) => r.k === "dead").length}` : "";
}));
// how long each room held them: from when they came in to when they came into the next
const stay = new Map();
for (const v of visits) { const at = v.r.filter((r) => r.k === "room"); at.forEach((r, k) => { const n = at[k + 1]; if (!n || n.i !== r.i + 1) return; const q = stay.get(r.i) ?? []; q.push([(n.clock - r.clock) || 0, n.falls - r.falls]); stay.set(r.i, q); }); }
if (stay.size) say("How long a room holds them", [...stay].sort((a, b) => mid(b[1].map((q) => q[0])) - mid(a[1].map((q) => q[0]))).slice(0, 10).map(([i, q]) => `${WORLD[i]}: ${mid(q.map((x) => x[0]))} s, ${q.reduce((n, x) => n + x[1], 0)} falls in ${q.length} ${q.length === 1 ? "visit" : "visits"}`));
const GUN = ["nothing", "shotgun", "musket", "sniper"], by = (k, g) => all.filter((r) => r.k === k && (g === undefined || r.gun === g));
say("Guns", [1, 2].map((g) => { const q = by("shot", g); return q.length ? `${GUN[g]}: ${q.length} shots, ${pct(q.filter((r) => r.hits).length, q.length)} hit something` : ""; }), by("scope").length ? `sniper: scope opened ${by("scope").length} times, fired ${by("ray").length}, ${pct(by("ray").filter((r) => r.hits).length, by("ray").length)} hit something` : "",
  by("wheel").length ? `the wheel: opened ${by("wheel").length} times; ${by("arm").length} changes (${tally(by("arm"), (r) => GUN[r.kind]).map(([k, n]) => `${k} ${n}`).join(", ")}), ${by("arm").filter((r) => r.air).length} in the air` : by("arm").length ? `${by("arm").length} changes of gun` : "", by("nothing").length ? `a tap for a shot with nothing in his paws: ${by("nothing").length}` : "");
const hurts = all.filter((r) => r.k === "hurt" || r.k === "dead");
say("Where it hurts", spots(hurts, (r) => r.x, (r) => r.y));
say("Where bare metal throws him off", spots(fly.filter((r) => r.bump), (r) => r.bump[0], (r) => r.bump[1]));

// a ledge he left within a second, away from it, is one nobody wanted
const caught = [], next = (v, i) => v.r.slice(i + 1).find((r) => r.k === "fly" || r.k === "dead");
for (const v of visits) { const f = v.r; f.forEach((r, i) => { if (r.k !== "fly" || r.to !== "ledge") return; const n = next(v, i), quick = n?.k === "fly" && n.hang; caught.push({ ...r, left: quick ? (Math.cos((n.a * Math.PI) / 180) * r.way < -0.1 ? "away" : "on") : "climbed" }); }); }
say(`Ledges: ${caught.length} caught, ${pct(caught.length, fly.length)} of slings`, ["side", "under", "past"].map((h) => { const c = caught.filter((r) => r.how === h); return c.length ? `${h}: ${c.length}, climbed ${pct(c.filter((r) => r.left === "climbed").length, c.length)}, slung on ${pct(c.filter((r) => r.left === "on").length, c.length)}, slung away ${pct(c.filter((r) => r.left === "away").length, c.length)} (unwanted, if high)` : ""; }), spots(caught.filter((r) => r.left === "away"), (r) => r.x2, (r) => r.y2).map((x) => "left at once: " + x));

const shots = all.filter((r) => r.k === "shot"), early = [];
for (const v of visits) for (const r of v.r) if (r.k === "early") early.push(!v.r.some((s) => s.k === "shot" && s.t >= r.t && s.t - r.t < 400));
const soon = visits.flatMap((v) => v.r.flatMap((r, i) => { const f = r.k === "shot" && v.r.slice(i + 1).find((q) => q.k === "fly" || q.k === "shot"); return f && f.k === "fly" && f.t - r.t < 900 ? [f.t - r.t] : []; }));
say(`Shots: ${shots.length}`, [0, 1].map((a) => { const s = shots.filter((r) => r.air === a); return s.length ? `${a ? "in the air" : "from a hold"}: ${s.length}, ${pct(s.filter((r) => r.hits).length, s.length)} hit something` : ""; }), `empty: ${all.filter((r) => r.k === "dry").length}; second finger down with no aim: ${early.length}, ${early.filter(Boolean).length} of them never fired`, `let go right after one, so he stayed: ${all.filter((r) => r.k === "stay").length}; flung less than 0.9 s after one: ${soon.length}${soon.length ? ` (${soon.sort((a, b) => a - b).join(", ")} ms)` : ""}`);
const drawn = all.filter((r) => r.k === "slash");
if (drawn.length) say(`Sword: drawn ${drawn.length} times, in ${pct(fly.filter((r) => r.cuts).length, fly.length)} of flights`, `${pct(drawn.filter((r) => r.hits).length, drawn.length)} hit something, ${drawn.reduce((n, r) => n + r.hits, 0)} things cut; ${drawn.filter((r) => r.floor).length} on the ground; ${all.filter((r) => r.k === "noslash" && !r.floor).length} taps in the air with the sword already used`);
const bank = fly.filter((r) => r.banks);
if (bank.length) say(`Spring walls: ${bank.length} slings banked`, [1, 2, 3, 4].map((n) => { const b = bank.filter((r) => (n < 4 ? r.banks === n : r.banks > 3)); return b.length ? `${n < 4 ? n : "more than 3"} ${n === 1 ? "cushion" : "cushions"}: ${b.length}, ${pct(b.filter((r) => r.y2 > r.y + 60).length, b.length)} got him higher, ${pct(b.filter((r) => r.to === "hurt").length, b.length)} ended hurt` : ""; }));
const roll = all.filter((r) => r.k === "roll");
/** How long after a sling the slide comes: what a beam has to leave him (route.mjs, LATE). */
const late = fly.flatMap((f) => { const q = f.rolls ? roll.find((r) => r.air && r.t > f.t && r.t <= f.t + f.ms + 5) : null; return q ? [q.t - f.t] : []; });
say("Rolls and edges", late.length ? `a slide comes ${mid(late)} ms after its sling (${Math.min(...late)} to ${Math.max(...late)}), ${all.filter((r) => r.k === "through").length} beams gone through` : "", `${roll.filter((r) => r.way === 0).length} up, ${roll.filter((r) => !r.air).length} on the ground, ${roll.filter((r) => r.air).length} in the air, ${all.filter((r) => r.k === "noroll").length} slides that couldn't roll; ${all.filter((r) => r.k === "teeter").length} times on the very edge`);

const F = logs.reduce((s, l) => s.map((x, i) => (i === 5 ? Math.max(x, l.f[i]) : x + l.f[i])), [0, 0, 0, 0, 0, 0]);
say("How it runs", F[0] ? `${F[0]} frames, ${(F[1] / F[0]).toFixed(1)} ms each; over 20 ms ${((100 * F[2]) / F[0]).toFixed(1)}%, over 34 ms ${((100 * F[3]) / F[0]).toFixed(1)}%, over 50 ms ${((100 * F[4]) / F[0]).toFixed(1)}%, the worst ${F[5]} ms` : "", tally(visits, (v) => `${v.last.os} ${v.last.w}×${v.last.h}@${v.last.dpr}, drawn at ${v.last.sharp}, fingers seen at once ${v.last.fingers}, push/straight/anywhere/route ${v.last.set.join("")}`).map(([k, n]) => `${n}× ${k}`));
