// Red Queen: the pieces laid down (Marcos, 21 Dec: "Is that real physics? He just plucks like a cartoon! Real physics
// will even make him roll a little"; "Careful with the roll, he isn't a cilinder it's a cone, so they roll around the
// bigger circle, also while rolling if it touches another piece it should bounce from it when it touches it (more like a
// tap than a bounce)"). Rigid bodies as a physics engine has them (Newton and Euler, impulses where they touch, Coulomb's
// friction), made for turned pieces: a piece is its outline turned round its height, so where it meets the wood is worked
// out on round rings, not on a polygon's flats (a general engine, cannon-es, was tried first: its pieces landed on a
// facet and stopped dead, and never rolled). Nothing here is scripted: the push of a hand, then gravity, the knock, the
// bounce, the roll round the head, the tap off a piece standing, the friction that stops it.
// Shared by scene3d (bundled) and the tests (scripts/red-queen/puzzles, node).

const NUDGE = 3.5;   // one knocked aside as it lay (push, below) loses its roll this much sooner: a tap moves it a little, never across the board
const NR = 20;   // points round each ring, for what a ring can touch other than the wood under it

// A piece's body from its outline: prof is its reach at each height [[y, r], …] up from its foot (model units), com its
// weight's centre, pts (the knight) the points of a shape that is not turned.
export function body(prof, com, pts) {
  const y0 = prof[0][0], y1 = prof[prof.length - 1][0];
  // the outline a straight edge laid along the piece touches: the hull of its reach
  const hull = [];
  for (const p of prof) {
    if (!(p[1] > 0)) continue;
    while (hull.length >= 2) {const a = hull[hull.length - 2], b = hull[hull.length - 1]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0) hull.pop(); else break}
    hull.push([p[0], p[1]]);
  }
  hull[0][0] = Math.min(hull[0][0], y0);
  // its turning weight: the outline as a stack of discs
  let m = 0, ixx = 0, iyy = 0;
  for (let i = 0; i + 1 < prof.length; i++) {
    const dy = prof[i + 1][0] - prof[i][0], r = (prof[i][1] + prof[i + 1][1]) / 2, y = (prof[i][0] + prof[i + 1][0]) / 2 - com[1], dm = r * r * dy;
    m += dm; iyy += dm * r * r / 2; ixx += dm * (r * r / 4 + y * y);
  }
  ixx /= m; iyy /= m;
  // rings: the hull's corners, and between them every so often, so a piece standing cannot slip between two
  const rings = [], step = (y1 - y0) / 14;
  for (let j = 0; j + 1 < hull.length; j++) {
    const [ya, ra] = hull[j], [yb, rb] = hull[j + 1], n = Math.max(1, Math.ceil((yb - ya) / step));
    for (let k = 0; k < n; k++) {const t = k / n; rings.push([ya + (yb - ya) * t, ra + (rb - ra) * t])}
  }
  rings.push(hull[hull.length - 1]);
  // the knight: round at its foot, its own points above it
  let free = [];
  if (pts) {
    const cut = y0 + (y1 - y0) * .3;
    for (let i = rings.length - 1; i >= 0; i--) if (rings[i][0] > cut && rings[i][0] < y1) rings.splice(i, 1);
    free = pts.filter(p => p[1] > cut);
  }
  const env = y => {   // reach of the hull at a height, for what pokes into it
    if (y < hull[0][0] || y > hull[hull.length - 1][0]) return -1;
    for (let j = 0; j + 1 < hull.length; j++) if (y <= hull[j + 1][0]) {const [ya, ra] = hull[j], [yb, rb] = hull[j + 1]; return yb - ya < 1e-9 ? Math.max(ra, rb) : ra + (rb - ra) * (y - ya) / (yb - ya)}
    return -1;
  };
  return {y0, y1, h: y1 - y0, com, I: [ixx, iyy, ixx], rings, free, env, hull, reach: Math.max(...hull.map(p => Math.hypot(p[1], Math.max(Math.abs(p[0] - com[1]), 0)))) + .02};
}

// ---- small vector and quaternion work, on plain arrays
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]);
export function rot(q, v) {   // q = [x, y, z, w]
  const [x, y, z, w] = q, t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])];
  return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]];
}
const inv = q => [-q[0], -q[1], -q[2], q[3]], dot4 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];

// ---- the world: the wood as boxes (axis-aligned), the pieces standing as their outlines, the pieces down as bodies
export function world({g, boxes = [], wood = {e: .28, mu: .32, roll: .001}, piece = {e: .45, mu: .14, roll: .001}}) {
  const W = {g, boxes, wood, piece, statics: [], bodies: [], t: 0};
  // a piece standing, solid where it stands: its foot at foot, upright
  // push: a piece that moves among the ones down (the red queen hopping to her square), with the speed it goes at, [x, z]:
  // it knocks one aside, only ever sideways, and wakes one that lay still
  W.stand = (B, foot, push = null) => {
    const pts = [];
    for (const [y, r] of B.rings) for (let k = 0; k < NR; k++) {const a = k / NR * 2 * Math.PI; pts.push([foot[0] + r * Math.cos(a), foot[1] + y, foot[2] + r * Math.sin(a)])}
    const s = {B, foot, pts, push}; W.statics.push(s); return s;
  };
  // a piece going down: its foot at foot, turned by q, then pushed over by a hand toward d (a unit vector on the board)
  W.drop = (B, foot, q, d, twist = 0) => {
    const x = add(foot, rot(q, [B.com[0], B.com[1], B.com[2]]));
    const b = {B, x, q: [...q], v: [0, 0, 0], w: [0, 0, 0], sleep: 0, still: false};
    // pushed over the top as a hand does: turning about the point of its foot furthest toward where it falls, just fast
    // enough to lift its weight over that edge, and a touch more; and no hand pushes square, so a little twist
    const r0 = B.rings[0][1], pv = add(foot, [d[0] * r0, 0, d[2] * r0]), c = sub(x, pv), a = [d[2], 0, -d[0]];
    const al = rot(inv(q), a), Ia = al[0] * al[0] * B.I[0] + al[1] * al[1] * B.I[1] + al[2] * al[2] * B.I[2];
    const cs = dot(c, d), cy = c[1], K = Ia + cs * cs + cy * cy;
    // a fifth more than just over: the twist rubs the foot on the wood as it tips, and at a touch more a short pawn and the
    // knight rocked back up (Marcos, 21 Dec: "the pieces stay there hanging, nothing stops to indicate fails")
    const w = Math.sqrt(2 * g * Math.max(0, Math.hypot(cs, cy) - cy) / K) * 1.2;
    b.w = add(mul(a, w), mul(rot(q, [0, 1, 0]), twist * w)); b.v = cross(b.w, c);
    W.bodies.push(b); return b;
  };
  W.step = dt => step(W, dt);
  return W;
}

// a body's world inverse inertia applied to a vector
function iw(b, v) {const l = rot(inv(b.q), v); return rot(b.q, [l[0] / b.B.I[0], l[1] / b.B.I[1], l[2] / b.B.I[2]])}
function iwInv(b, v) {const l = rot(inv(b.q), v); return rot(b.q, [l[0] * b.B.I[0], l[1] * b.B.I[1], l[2] * b.B.I[2]])}

// where a body's rings and points are this step: each ring's centre and axis, and its sample points
function pose(b) {
  const B = b.B, u = rot(b.q, [0, 1, 0]), rings = [];
  for (const [y, r] of B.rings) rings.push({c: add(b.x, rot(b.q, [-B.com[0], y - B.com[1], -B.com[2]])), r});
  const pts = [];
  for (const R of rings) {
    // a ring's own points round, and the point of it furthest down and out each way: those are where it meets wood
    const e1 = Math.abs(u[1]) < .9 ? cross(u, [0, 1, 0]) : cross(u, [1, 0, 0]), n1 = mul(e1, 1 / len(e1)), n2 = cross(u, n1);
    for (let k = 0; k < NR; k++) {const a = k / NR * 2 * Math.PI; pts.push(add(R.c, add(mul(n1, R.r * Math.cos(a)), mul(n2, R.r * Math.sin(a)))))}
    for (const s of [[0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]) {
      const p = sub(s, mul(u, dot(s, u))), l = len(p); if (l > 1e-6) pts.push(add(R.c, mul(p, R.r / l)));
    }
  }
  for (const p of B.free) pts.push(add(b.x, rot(b.q, sub(p, B.com))));
  return {u, rings, pts};
}

// is a point inside a piece's outline (its foot at f, its height along u)? how deep, and which way out
function inside(B, f, u, p) {
  const d = sub(p, f), y = dot(d, u), rv = sub(d, mul(u, y)), rho = len(rv), r = B.env(y);
  if (r < 0 || rho >= r) return null;
  const side = r - rho, top = B.y1 - y, bot = y - B.y0;
  if (top < side) return {pen: top, n: u};
  if (bot < side) return {pen: bot, n: mul(u, -1)};
  return {pen: side, n: rho > 1e-9 ? mul(rv, 1 / rho) : [1, 0, 0]};
}

// the same, out to the side only
function aside(B, f, p) {
  const y = p[1] - f[1], x = p[0] - f[0], z = p[2] - f[2], rho = Math.hypot(x, z), r = B.env(y);
  return r < 0 || rho >= r ? null : {pen: r - rho, n: rho > 1e-9 ? [x / rho, 0, z / rho] : [1, 0, 0]};
}

function step(W, dt) {
  for (const s of W.statics) if (s.push) for (const b of W.bodies) {
    if (!b.still || Math.hypot(s.foot[0] - b.x[0], s.foot[2] - b.x[2]) > b.B.reach + s.B.reach) continue;
    if (pose(b).pts.some(p => (aside(s.B, s.foot, p)?.pen || 0) > .006)) {b.still = false; b.sleep = 0}
  }
  const live = W.bodies.filter(b => !b.still);
  if (!live.length) return false;
  W.t += dt;
  for (const b of live) b.v[1] -= W.g * dt;
  // the contacts, each with the way that pushes the body out (from what it touches toward it): its points against the
  // wood and the pieces standing, the pieces' points against it, and the
  // bodies against each other
  const cs = [];
  for (const b of W.bodies) b.P = pose(b);
  for (const b of live) {
    const P = b.P;
    for (const bx of W.boxes) {
      if (b.x[0] + b.B.reach < bx.lo[0] || b.x[0] - b.B.reach > bx.hi[0] || b.x[1] + b.B.reach < bx.lo[1] || b.x[1] - b.B.reach > bx.hi[1] || b.x[2] + b.B.reach < bx.lo[2] || b.x[2] - b.B.reach > bx.hi[2]) continue;
      for (const p of P.pts) {
        if (p[0] < bx.lo[0] || p[0] > bx.hi[0] || p[1] < bx.lo[1] - .002 || p[1] > bx.hi[1] || p[2] < bx.lo[2] || p[2] > bx.hi[2]) continue;
        let pen = Infinity, n = null;
        const f = [[bx.hi[1] - p[1], [0, 1, 0]], [p[1] - bx.lo[1], [0, -1, 0]], [bx.hi[0] - p[0], [1, 0, 0]], [p[0] - bx.lo[0], [-1, 0, 0]], [bx.hi[2] - p[2], [0, 0, 1]], [p[2] - bx.lo[2], [0, 0, -1]]];
        for (const [d, nn] of f) if (d < pen && !(bx.open && nn[1] < 0)) {pen = d; n = nn}
        cs.push({a: b, p, n, pen, m: W.wood});
      }
    }
    for (const s of W.statics) {
      if (Math.hypot(s.foot[0] - b.x[0], s.foot[2] - b.x[2]) > b.B.reach + s.B.reach + .05) continue;
      if (s.push) {
        let best = null; for (const p of P.pts) {const h = aside(s.B, s.foot, p); if (h && (!best || h.pen > best.pen)) best = {...h, p}}
        if (best) {cs.push({a: b, p: best.p, n: best.n, pen: best.pen, m: W.piece, sv: [s.push[0], 0, s.push[1]], soft: .12}); W.tapped = b; b.nudged = true}
        continue;
      }
      for (const p of P.pts) {const h = inside(s.B, s.foot, [0, 1, 0], p); if (h) cs.push({a: b, p, n: h.n, pen: h.pen, m: W.piece})}
      const f = sub(b.x, rot(b.q, b.B.com));
      for (const p of s.pts) {const h = inside(b.B, f, P.u, p); if (h) cs.push({a: b, p, n: mul(h.n, -1), pen: h.pen, m: W.piece})}
    }
    for (const o of W.bodies) {
      if (o === b || (o.still === false && W.bodies.indexOf(o) < W.bodies.indexOf(b))) continue;
      if (len(sub(o.x, b.x)) > b.B.reach + o.B.reach) continue;
      const fo = sub(o.x, rot(o.q, o.B.com));
      for (const p of P.pts) {const h = inside(o.B, fo, o.P.u, p); if (h) cs.push({a: b, b: o.still ? null : o, p, n: h.n, pen: h.pen, m: W.piece, wake: o})}
    }
  }
  for (const c of cs) {
    if (c.wake && c.wake.still && c.pen > .004) {c.wake.still = false; c.wake.sleep = 0; c.b = c.wake}
    c.ra = sub(c.p, c.a.x); c.rb = c.b ? sub(c.p, c.b.x) : null;
    const kn = (b, r, n) => b ? 1 + dot(cross(iw(b, cross(r, n)), r), n) : 0;
    c.kn = kn(c.a, c.ra, c.n) + (c.b ? kn(c.b, c.rb, c.n) : 0);
    const vn = dot(rel(c), c.n);
    c.bias = vn < -.05 * Math.sqrt(W.g) ? -c.m.e * vn : 0;   // a bounce, unless it only settles
    c.jn = 0; c.jt = [0, 0, 0];
  }
  // the impulses, worked over until they agree
  for (let it = 0; it < 14; it++) for (const c of cs) {
    let vr = rel(c), vn = dot(vr, c.n);
    let j = (c.bias - vn) / c.kn, nj = Math.max(0, c.jn + j); j = nj - c.jn; c.jn = nj;
    if (j) apply(c, mul(c.n, j));
    vr = rel(c); vn = dot(vr, c.n);
    const vt = sub(vr, mul(c.n, vn)), l = len(vt);
    if (l < 1e-9) continue;
    const t = mul(vt, 1 / l), kt = (c.a ? 1 + dot(cross(iw(c.a, cross(c.ra, t)), c.ra), t) : 0) + (c.b ? 1 + dot(cross(iw(c.b, cross(c.rb, t)), c.rb), t) : 0);
    let pt = sub(c.jt, mul(t, l / kt)); const pl = len(pt), cap = c.m.mu * c.jn;
    if (pl > cap) pt = mul(pt, cap / pl);
    apply(c, sub(pt, c.jt)); c.jt = pt;
  }
  // what a roll loses where it presses on the wood: its turning held back by its own weight on a small lever (the wood
  // giving a little under it), not by the knock of landing, which is over too soon to take any
  for (const b of live) {
    const c = cs.find(c => c.a === b || c.b === b); if (!c) continue;
    const l = len(b.w); if (l < 1e-9) continue;
    const dw = iw(b, mul(b.w, -c.m.roll * W.g * dt / l)), dl = len(dw);
    b.w = dl >= l ? [0, 0, 0] : add(b.w, dw);
    // and the give of the lacquer and the felt, more the faster it rolls: what calms a piece rocking on its side
    // (the turn and the travel together: rolling, one is the other, and friction would hand back what one alone lost)
    // only once it lies: going over on its foot it falls free
    if (c.m.damp && Math.abs(b.P.u[1]) < .6) {const k = Math.exp(-c.m.damp * (b.nudged ? NUDGE : 1) * dt); b.w = mul(b.w, k); b.v = [b.v[0] * k, b.v[1], b.v[2] * k]}
  }
  // on: the bodies move, turn (with what a spinning body does by itself), and are put back out of what they sank into
  for (const b of live) {
    // the gyroscopic turn does no work: stepped forward it would feed a piece rocking on its side a little each step until
    // it rocked for ever, so the turning energy it had is kept
    const L = iwInv(b, b.w), gy = iw(b, cross(b.w, L)), e0 = dot(b.w, L);
    b.w = sub(b.w, mul(gy, dt));
    const e1 = dot(b.w, iwInv(b, b.w)); if (e1 > 1e-12) b.w = mul(b.w, Math.sqrt(e0 / e1));
    b.x = add(b.x, mul(b.v, dt));
    const [wx, wy, wz] = b.w, [x, y, z, w] = b.q, h = dt / 2;
    b.q = [x + h * (wx * w + wy * z - wz * y), y + h * (wy * w + wz * x - wx * z), z + h * (wz * w + wx * y - wy * x), w + h * (-wx * x - wy * y - wz * z)];
    const ql = Math.hypot(...b.q); b.q = b.q.map(v => v / ql);
    // the little that wood and air take: a body touching the wood loses its roll slowly
    b.v = mul(b.v, 1 - .02 * dt); b.w = mul(b.w, 1 - .05 * dt);
  }
  for (const b of live) {
    // the deepest each way it sank, taken back by half
    let push = [0, 0, 0];
    for (const c of cs) if ((c.a === b || c.b === b) && c.pen > .001) {const n = c.a === b ? c.n : mul(c.n, -1), d = (c.pen - .001) * (c.soft || .5) * (c.b ? .5 : 1), cur = dot(push, n); if (d > cur) push = add(push, mul(n, d - cur))}
    b.x = add(b.x, push);
    // at rest once it has barely moved for a while
    // (by where it is, not how fast: a piece lying along a line of wood trembles on it a hair each step and goes nowhere)
    const moved = !b.at || len(sub(b.x, b.at.x)) > .004 || Math.abs(dot4(b.q, b.at.q)) < .99998;
    if (moved) {b.at = {x: [...b.x], q: [...b.q]}; b.sleep = 0} else b.sleep += dt;
    if (b.sleep > .3) {b.still = true; b.v = [0, 0, 0]; b.w = [0, 0, 0]}
  }
  return true;
}
function rel(c) {
  const va = add(c.a.v, cross(c.a.w, c.ra));
  return c.b ? sub(va, add(c.b.v, cross(c.b.w, c.rb))) : c.sv ? sub(va, c.sv) : va;
}
function apply(c, J) {
  c.a.v = add(c.a.v, J); c.a.w = add(c.a.w, iw(c.a, cross(c.ra, J)));
  if (c.b) {c.b.v = sub(c.b.v, J); c.b.w = sub(c.b.w, iw(c.b, cross(c.rb, J)))}
}
