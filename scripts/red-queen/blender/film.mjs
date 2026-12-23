// The loading film's story (Marcos, 23 Dec: "Let's not make it a loop. Let's make a hard puzzle that ends up with the
// checkmate and the pawn > queen hop square"; "It's ok to spoil let's use a hard one"): puzzle 213, The clean mate, from the
// Capablanca set, its stored answer played by the game's own engine, black's replies included. It is played mirrored,
// files a to d turned to d to a, so the queen's last walk runs up the portrait frame. Every fall is the game's own
// physics (fall.mjs): the two pieces taken, the king laid down, and the queen's tap on him.
//   node film.mjs <pieces.json> <film.json>     pieces.json: film-dump.mjs; film.json: what film.py keys, frame by frame
//   SHOW=P or SHOW=Q: the pawn, or the queen, all through the crowning (its frames are rendered twice)
import fs from 'node:fs'; import {fileURLToPath} from 'node:url'; import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), K = path.join(here, '..', '..', '..', 'public', 'kit', 'red-queen');
const E = await import(path.join(K, 'engine.js')), {puzzles} = await import(path.join(K, 'levels.js')), Fall = await import(path.join(here, '..', 'fall.mjs'));
const [,, DUMP, OUT] = process.argv, env = (k, d) => +(process.env[k] ?? d);
const FPS = 24, S = .9, F = 4 * S, D = 5 * S, RAIL = .34, RIM = .13, T = .36, PI = Math.PI;
const at = i => [-F / 2 + (i % 4 + .5) * S, -D / 2 + (Math.floor(i / 4) + .5) * S];   // x along the files, z down toward us
const mir = i => i - i % 4 + 3 - i % 4;

// ---- the pieces as bodies, as scene3d's shapeOf makes them
const dump = JSON.parse(fs.readFileSync(DUMP)), IDX = {Q: 27, N: 19, R: 17, P: 9, b: 5, k: 7};
const shape = Object.fromEntries(Object.entries(IDX).map(([k, i]) => {
  const all = []; let y0 = Infinity, y1 = -Infinity;
  for (const m of dump[i].ms) {const b = Buffer.from(m.pos, 'base64'), v = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), M = m.mat;
    for (let j = 0; j < v.length; j += 3) {const [x, y, z] = [v[j], v[j + 1], v[j + 2]], p = [0, 1, 2].map(r => M[r] * x + M[4 + r] * y + M[8 + r] * z + M[12 + r]); all.push(p); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1])}}
  const h = y1 - y0, NY = 56, NA = 36, bins = new Map(), sl = new Map(), prof = Array.from({length: NY}, (_, i) => [y0 + (i === 0 ? 0 : i === NY - 1 ? h : (i + .5) / NY * h), 0]);
  for (const [x, y, z] of all) {const r = Math.hypot(x, z), key = Math.min(NY - 1, Math.floor((y - y0) / h * NY)) * NA + Math.floor((Math.atan2(z, x) / (2 * PI) + 1) * NA) % NA, b = bins.get(key); if (!b || r > b[3]) bins.set(key, [x, y, z, r])}
  for (const [key, b] of bins) {const yi = Math.floor(key / NA); prof[yi][1] = Math.max(prof[yi][1], b[3]); const e = sl.get(yi) || [0, 0, 0, 0, 0]; e[0] += b[3] ** 2; e[1]++; e[2] += b[1]; e[3] += b[0]; e[4] += b[2]; sl.set(yi, e)}
  let mx = 0, my = 0, mz = 0, ms = 0; for (const e of sl.values()) {const a = e[0] / e[1]; mx += e[3] / e[1] * a; my += e[2] / e[1] * a; mz += e[4] / e[1] * a; ms += a}
  const com = [mx / ms, my / ms, mz / ms], free = k === 'N' ? [...bins.values()].filter((_, i) => i % 3 === 0).map(b => b.slice(0, 3)) : null;
  return [k, {B: Fall.body(prof.filter(q => q[1] > 0), com, free), h}];
}));

// ---- the plies, from the engine
const p = puzzles[212]; let b = p.start; const plies = [];
for (const [f, t] of p.line) {
  const nb = E.apply(b, f, t, p); plies.push({f: mir(f), t: mir(t), k: b[f], take: b[t] !== '.', crown: b[f] === '*' && nb[t] === '@'});
  if (E.solved(nb, p)) {b = nb; plies.at(-1).mate = true; break}
  const r = E.reply(nb, p).b, from = [...nb].findIndex((c, i) => /[a-z]/.test(c) && r[i] === '.'), to = [...r].findIndex((c, i) => c === nb[from] && nb[i] !== c);
  plies.push({f: mir(from), t: mir(to), k: nb[from], take: nb[to] !== '.'}); b = r;
}
const name = i => 'abcd'[i % 4] + (5 - Math.floor(i / 4)); console.log(plies.map(m => m.k + name(m.f) + (m.take ? 'x' : '-') + name(m.t) + (m.crown ? '=Q' : '') + (m.mate ? '#' : '')).join(' '));

// ---- the clock: each ply a hop, quicker as the game goes; the crowning, the mate and the walk take their own time
const BEAT = env('BEAT', 12), men = {}, ev = []; let t = env('LEAD', 10);
[...p.start].forEach((c, j) => {const i = mir(j); if (/[*RNkb]/.test(c)) men[c === '*' ? 'P' : c] = {sq: i, moves: []}});
men.Q = {sq: null, moves: []}; const stones = [...p.start].map((c, j) => c === '#' ? mir(j) : -1).filter(i => i >= 0), red = [[-99, men.k.sq]];
const airOf = (k, L) => Math.round((k === 'N' ? 11 : 8.5) + 1.1 * Math.max(0, L - 1)); let crownAt = 0, mateAt = 0;
for (const m of plies) {
  const who = m.k === '*' ? 'P' : m.k === '@' ? 'Q' : m.k, L = Math.hypot(m.t % 4 - m.f % 4, Math.floor(m.t / 4) - Math.floor(m.f / 4)), air = airOf(who, L);
  men[who].moves.push({t0: t, t1: t + air, f: m.f, t: m.t, h: who === 'N' ? .95 : .34 + .12 * L}); m.t1 = t + air;
  if (m.take) ev.push({t: t + air - 2, sq: m.t, by: who, f: m.f, k: Object.keys(men).find(k => k !== who && men[k].sq === m.t && !men[k].gone)});
  if (m.take) men[ev.at(-1).k].gone = ev.at(-1).t;
  men[who].sq = m.t; if (who === 'k') red.push([t + air, m.t]);
  t += Math.max(BEAT, air + 2);
  if (m.crown) {crownAt = m.t1 + 1; men.Q.sq = m.t; t = crownAt + 30}
  if (m.mate) mateAt = m.t1;
}
// the king goes down a breath after the mate; she waits for him, then a hop a square up the diagonal
const downAt = mateAt + 9, g = men.k.sq, walk = [men.Q.sq]; while (walk.at(-1) !== g) {const u = walk.at(-1); walk.push(u + Math.sign(g % 4 - u % 4) + 4 * Math.sign(Math.floor(g / 4) - Math.floor(u / 4)))}
t = downAt + env('WAIT', 25); for (let i = 1; i < walk.length; i++) {men.Q.moves.push({t0: t, t1: t + 9, f: walk[i - 1], t: walk[i], h: .55, lamp: true}); t += 13}
const homeAt = t - 4, danceAt = homeAt + 7, N = danceAt + 34 + env('HOLD', 20);
console.log({crownAt, mateAt, downAt, homeAt, danceAt, N, seconds: N / FPS});

// ---- poses. q = [x, y, z, w]
const qa = (ax, a) => {const l = Math.hypot(...ax) || 1, s = Math.sin(a / 2); return [ax[0] / l * s, ax[1] / l * s, ax[2] / l * s, Math.cos(a / 2)]};
const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const tilt = (dx, dz, a) => qa([dz, 0, -dx], a);   // leaning toward (dx, dz)
const lands = Object.entries(men).flatMap(([k, m]) => m.moves.map(v => ({k, t: v.t1, sq: v.t, d: [at(v.t)[0] - at(v.f)[0], at(v.t)[1] - at(v.f)[1]]})));
const yaws = {N: 0};   // the knight looks where the other king is, and turns a little with each jump, in profile to us
function base(k, f) {
  const m = men[k]; let sq = m.moves[0]?.f ?? m.sq, cur = null; for (const v of m.moves) {if (f >= v.t1) sq = v.t; else if (f >= v.t0) cur = v}
  let [x, z] = at(sq), y = 0, q = [0, 0, 0, 1], sy = 1; const yaw = k === 'N' ? 3.3 + .16 * m.moves.reduce((n, v) => n + Math.max(0, Math.min(1, (f - v.t0) / (v.t1 - v.t0))), 0) : 0;
  if (cur) {
    const s = (f - cur.t0) / (cur.t1 - cur.t0), [ax, az] = at(cur.f), [bx, bz] = at(cur.t); x = ax + (bx - ax) * s; z = az + (bz - az) * s; y = 4 * cur.h * s * (1 - s);
    q = tilt(bx - ax, bz - az, (cur.lamp ? .24 : .17) * Math.sin(2 * PI * s) * (s < .5 ? 1 : .6)); if (cur.lamp) sy = 1 + .10 * Math.sin(PI * Math.min(1, s * 1.15));
  }
  // landed: its own settle, and a shiver in the ones beside it; her lamp's crouch before and after
  for (const l of lands) {const u = (f - l.t) / FPS; if (u < 0 || u > .9 || cur) continue; const e = Math.exp(-u * 7) * Math.sin(u * 2 * PI * 4.2);
    if (l.k === k) q = qm(tilt(...l.d, .055 * e), q);
    else {const [lx, lz] = at(l.sq), dx = x - lx, dz = z - lz, d = Math.hypot(dx, dz); if (d > .1 && d < 1.4) q = qm(tilt(dx, dz, .02 * e), q)}}
  for (const v of m.moves) if (v.lamp) {const a = f - (v.t0 - 4), c = f - v.t1; if (a >= 0 && a < 4) sy *= 1 - .10 * Math.sin(PI / 2 * a / 4); if (c >= 0 && c < 6) sy *= 1 - .10 * Math.exp(-c * .6) * Math.cos(c * 1.1)}
  return {p: [x, y, z], q: qm(q, qa([0, 1, 0], yaw)), s: [1 / Math.sqrt(sy), sy], on: m.gone == null || f < m.gone};
}
const ease = (a, b, x) => {const s = Math.max(0, Math.min(1, (x - a) / (b - a))); return s * s * (3 - 2 * s)};
// the crowning, the game's own (style.css promote): up, faster and faster, tilted like a top, a blur, and out of it the queen
const CR = 31, SWAP = crownAt + 17, SHOWN = process.env.SHOW === 'P' ? 1e6 : process.env.SHOW === 'Q' ? 0 : SWAP;
function crown(k, f, o) {
  const u = (f - crownAt) / CR; if (u < 0 || u > 1) return o; const rise = .42 * ease(0, .2, u) * (1 - ease(.8, 1, u)), spin = 2 * PI * 4 * ease(.08, .92, u), lean = .26 * ease(.16, .4, u) * (1 - ease(.62, .9, u));
  o.p[1] += rise; const wa = spin * .55; o.q = qm(tilt(Math.cos(wa), Math.sin(wa), lean), qa([0, 1, 0], spin));
  // one piece growing into the other: both stand the same height all through the blur, from the pawn's to hers, each frame
  // of it is rendered with the one and with the other (SHOW), and film-grade.py dissolves between the two
  const e = ease(SWAP - 9, SWAP + 9, f), H = shape.P.h + (shape.Q.h - shape.P.h) * e; o.s = k === 'P' ? [1 - .1 * e, H / shape.P.h] : [.8 + .2 * e, H / shape.Q.h]; return o;
}
// the win dance (style.css celebrate): she crouches, hops with a full turn, lands on a squash and wiggles it off
function dance(f, o) {
  const u = (f - danceAt) / 34; if (u < 0 || u > 1) return o; const cr = ease(0, .1, u) * (1 - ease(.1, .2, u)), s = Math.max(0, Math.min(1, (u - .1) / .5)), land = u > .6 ? Math.exp(-(u - .6) * 11) : 0;
  o.p[1] += .62 * 4 * s * (1 - s); const sy = 1 - .11 * cr + .05 * Math.sin(PI * s) - .11 * land * Math.cos((u - .6) * 26); o.s = [1 / Math.sqrt(sy), sy];
  o.q = qm(tilt(1, .3, .10 * Math.sin(PI * s) + (u > .6 ? .12 * Math.exp(-(u - .6) * 7) * Math.sin((u - .6) * 34) : 0)), qa([0, 1, 0], 2 * PI * ease(.1, .6, u))); return o;
}
const poseOf = (k, f) => {let o = base(k, f); if (k === 'P') {o = crown(k, f, o); o.on = f < SWAP} if (k === 'Q') {if (f < men.Q.moves[0].t0) {o.p = [...at(plies.find(m => m.crown).t)]; o.p.splice(1, 0, 0)} o = dance(f, crown(k, f, o)); o.on = f >= SWAP} return o};

// ---- the falls, stepped at 240 a second against the board, the stones and whoever stands
const box = (lo, hi) => ({lo, hi}), wood = [box([-60, -T - 2, -60], [60, -T, 60]), box([-F / 2, -T, -D / 2], [F / 2, 0, D / 2])];
for (const s of [-1, 1]) {wood.push(box([s > 0 ? F / 2 : -F / 2 - RAIL, -T, -D / 2 - RAIL], [s > 0 ? F / 2 + RAIL : -F / 2, RIM, D / 2 + RAIL])); wood.push(box([-F / 2, -T, s > 0 ? D / 2 - S : -D / 2 - RAIL], [F / 2, RIM, s > 0 ? D / 2 + RAIL : -D / 2]))}
for (const i of stones) {const [x, z] = at(i); wood.push(box([x - .415, 0, z - .415], [x + .415, .22, z + .415]))}
const film = {fps: FPS, N, stones, red, homeAt, swap: SWAP, mateAt, men: Object.fromEntries(Object.keys(men).map(k => [k, []]))};
const bodies = {}, G = 9.81 * shape.k.h / .095;
const worlds = {}; const mk = g => Fall.world({g, boxes: wood, wood: {e: .28, mu: .32, roll: .0006, damp: 3.2}, piece: {e: .35, mu: .14, roll: .0006, damp: 3.2}});
const upright = f => Object.keys(men).filter(k => !bodies[k] || f < bodies[k].from).map(k => [k, poseOf(k, f)]).filter(([, o]) => o.on !== false);
const FA = env('FALL', 45) * PI / 180, TW = env('TWIST', -1.1), TAP = 4;
for (let f = -1; f <= N; f++) {
  for (const e of ev) if (e.t === f) {   // taken: thrown on the way the taker came, up and end over end
    const o = poseOf(e.k, f), [ax, az] = at(e.f), [bx, bz] = at(e.sq), a = Math.atan2(bz - az, bx - ax) + (e.k === 'b' ? env('ANGB', .2) : env('ANGN', -.35)), d = [Math.cos(a), Math.sin(a)], W = mk(env('GT', 34));
    const y = W.drop(shape[e.k].B, o.p, o.q, [d[0], 0, d[1]], 0), V = e.k === 'b' ? env('VB', 3.8) : env('VN', 5.4); y.v = [d[0] * V, (e.k === 'b' ? env('UPB', 6.5) : env('UPN', 8.2)), d[1] * V]; const w = e.k === 'b' ? env('SPB', 4) : env('SPN', 6); y.w = [d[1] * w, 2, -d[0] * w]; bodies[e.k] = {W, y, from: f, by: e.by};
  }
  if (f === downAt) {const o = poseOf('k', f), W = mk(G), off = .027 * shape.k.B.rings[0][1], B = {...shape.k.B, com: [shape.k.B.com[0] + off, shape.k.B.com[1], shape.k.B.com[2]]}; bodies.k = {W, y: W.drop(B, o.p, o.q, [Math.cos(FA), 0, Math.sin(FA)], TW), from: f}}
  for (const k in bodies) {const {W, y, from, by} = bodies[k]; if (f <= from) continue;
    for (let n = 0; n < 10; n++) {W.statics.length = 0; const a = f - 1 + (n + 1) / 10;
      for (const [j, o] of upright(a)) {if (j === k || j === by && f < from + 12 || k !== 'k' && y.x[1] > 1.3) continue;
        if (k === 'k' && j === 'Q') {const o0 = poseOf('Q', a - .1), v = [(o.p[0] - o0.p[0]) * 240, (o.p[2] - o0.p[2]) * 240], c = Math.min(1, TAP / (Math.hypot(...v) || 1)); if (o.p[1] < 1.2) W.stand(shape.Q.B, o.p, [v[0] * c, v[1] * c])} else W.stand(shape[j].B, o.p)}
      W.step(1 / 240)}}
  // SHOW only in what is drawn: what falls still meets the men who stand there
  for (const k in men) {const o = poseOf(k, f), bd = bodies[k]; if (k === 'P') o.on = f < SHOWN; if (k === 'Q') o.on = f >= SHOWN; let r = [...o.p, ...o.q, ...o.s, o.on ? 1 : 0];
    if (bd && f >= bd.from) {const c = Fall.rot(bd.y.q, bd.y.B.com); r = [bd.y.x[0] - c[0], bd.y.x[1] - c[1], bd.y.x[2] - c[2], ...bd.y.q, 1, 1, 1]}
    film.men[k].push(r.map(v => +v.toFixed(5)))}
}
for (const k in bodies) {const e = film.men[k].at(-1), u = Fall.rot(e.slice(3, 7), [0, 1, 0]); console.log(k, 'from', bodies[k].from, 'ends foot', e.slice(0, 3).map(v => +v.toFixed(2)), 'points', u.map(v => +v.toFixed(2)), 'still', bodies[k].y.still)}
fs.writeFileSync(OUT, JSON.stringify(film));
