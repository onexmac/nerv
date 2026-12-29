// The performance: she comes in low, whips her back onto the wall, waits, drives off it, drops onto one knee pad, slides, and
// her back takes the ledge. Written as a few places in time for each handle; what is loose about her (chest, head, hands)
// chases those places on springs, so weight arrives late and a hit rings through her. Seconds, metres, degrees.
import * as THREE from "three";
import { Rig, turn } from "./rig.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), rad = Math.PI / 180;
export const WALL = .95, LEDGE = -2.62, TOP = 1.27, HITS = [1.13, 3.86], SLIDE = [3.42, 4.02], END = 7.4;
// a curve through its places that never swings past them
function track(keys) {
  const t = keys.map((k) => k[0]), y = keys.map((k) => k.slice(1)), n = t.length, D = y[0].length, m = y.map((r) => r.map(() => 0));
  for (let d = 0; d < D; d++) { const s = []; for (let i = 0; i < n - 1; i++) s.push((y[i + 1][d] - y[i][d]) / (t[i + 1] - t[i])); for (let i = 1; i < n - 1; i++) if (s[i - 1] * s[i] > 0) { const a = t[i] - t[i - 1], b = t[i + 1] - t[i], w1 = 2 * b + a, w2 = b + 2 * a; m[i][d] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]); } m[0][d] = s[0] ?? 0; }
  return (x) => { if (x <= t[0]) return y[0].map((v, d) => v + (x - t[0]) * m[0][d]); if (x >= t[n - 1]) return y[n - 1]; let i = 0; while (x > t[i + 1]) i++; const h = t[i + 1] - t[i], u = (x - t[i]) / h, u2 = u * u, u3 = u2 * u;
    return y[i].map((a, d) => a * (2 * u3 - 3 * u2 + 1) + m[i][d] * h * (u3 - 2 * u2 + u) + y[i + 1][d] * (3 * u2 - 2 * u3) + m[i + 1][d] * h * (u3 - u2)); };
}
const T = {
  // hips: x y z
  hips: track([[0, 2.55, .66, 1.42], [.18, 1.86, .62, 1.10], [.36, 1.18, .63, .70], [.52, .66, .58, .36], [.68, .40, .505, .16], [.82, .33, .49, .02], [.95, .44, .545, -.08], [1.06, .70, .615, -.16], [1.13, .835, .655, -.20], [1.30, .835, .70, -.22], [1.7, .835, .725, -.22], [2.45, .835, .72, -.22],
    [2.72, .80, .60, -.24], [2.86, .70, .615, -.30], [3.0, .36, .68, -.56], [3.14, -.20, .69, -.98], [3.28, -.82, .655, -1.43], [3.40, -1.33, .50, -1.79], [3.50, -1.70, .365, -2.05], [3.64, -2.10, .338, -2.29], [3.78, -2.36, .330, -2.49], [3.86, -2.46, .355, -2.55], [4.02, -2.55, .345, -2.55], [4.3, -2.57, .33, -2.555], [4.9, -2.57, .33, -2.555], [5.05, -2.57, .315, -2.555], [5.4, -2.58, .455, -2.55], [6.2, -2.58, .46, -2.55], [6.6, -2.57, .335, -2.555]]),
  // hips: pitch yaw roll
  turn: track([[0, 24, -100, 0], [.36, 24, -98, 0], [.52, 18, -94, -4], [.68, 16, -87, -9], [.82, 16, -80, -11], [.95, 8, -70, -8], [1.06, -2, -63, -3], [1.13, -5, -60, 0], [1.35, -1, -58, 2], [2.45, -1, -58, 2], [2.72, 14, -66, 5], [2.86, 26, -98, 4], [3.0, 26, -124, 0], [3.28, 20, -128, 0], [3.40, 4, -122, 3], [3.50, -14, -104, 8], [3.64, -20, -72, 10], [3.78, -13, -42, 6], [3.86, -8, -30, 2], [4.02, -7, -27, 0], [4.4, -6, -28, 0], [5.0, -6, -28, 0], [5.4, -4, -32, -2], [6.2, -4, -32, -2], [6.6, -6, -28, 0]]),
  spine: track([[0, 12, 0, 0], [.52, 14, 0, 0], [.82, 16, 8, -4], [1.06, 6, 4, 0], [1.13, 2, 0, 0], [1.4, 10, 0, 0], [2.45, 10, 0, 0], [2.72, 16, 0, 0], [3.0, 12, 0, 0], [3.28, 12, 0, 0], [3.45, 10, 6, 4], [3.64, 16, 8, 6], [3.80, 2, 2, 0], [3.86, -4, 0, 0], [4.1, 11, 0, 0], [4.4, 11, 0, 0], [5.0, 13, 0, 0], [5.4, 9, -4, 0], [6.2, 9, -4, 0], [6.6, 11, 0, 0]]),
  chest: track([[0, 8, 6, 0], [.18, 8, -8, 0], [.36, 8, 8, 0], [.52, 8, 10, 0], [.82, 10, 14, -4], [1.06, 2, 6, 0], [1.13, 0, 2, 0], [1.4, 9, 4, 0], [2.45, 9, 4, 0], [2.72, 14, -8, 0], [2.88, 10, 12, 0], [3.04, 8, -12, 0], [3.2, 8, 12, 0], [3.34, 6, -6, 0], [3.50, 6, 10, 4], [3.64, 12, 12, 6], [3.80, 0, 4, 0], [3.86, -10, 0, 0], [4.1, 9, 0, 0], [4.4, 10, 0, 0], [5.0, 12, 0, 0], [5.4, 6, -8, 0], [6.2, 6, -8, 0], [6.6, 10, 0, 0]]),
  // her eyes: where her head points in the world
  head: track([[0, 4, -84, 0], [.52, 2, -80, 0], [.68, 6, -70, -6], [.90, 8, -58, -8], [1.06, 0, -62, -2], [1.13, -10, -66, 0], [1.30, 8, -74, 2], [1.6, 4, -84, 3], [1.95, 3, -88, 3], [2.12, 4, -34, 4], [2.42, 4, -30, 4], [2.62, 6, -96, 0], [2.86, 6, -122, 0], [3.28, 6, -124, 0], [3.42, 6, -112, 4], [3.60, 8, -84, 8], [3.78, 6, -56, 4], [3.86, -8, -48, 0], [4.05, 13, -40, 0], [4.4, 5, -34, -2], [4.85, 6, -34, -2], [5.02, 10, -40, -2], [5.4, -8, -44, -8], [5.8, -7, -48, -9], [6.15, -6, -45, -8], [6.5, 4, 6, 5], [7.4, 4, 10, 6]]),
};
// feet: [t, x, y, z, yaw, pitch, knee x y z, arc on the way here]
const foot = {
  R: [[0, 2.62, .16, 1.50, -118, 40, -.8, 0, -.4], [.10, 1.95, 0, 1.02, -118, -12, -.8, 0, -.4, .02], [.15, 1.93, 0, 1.0, -118, 0, -.8, 0, -.4], [.28, 1.93, .02, 1.0, -118, 40, -.8, 0, -.4], [.50, .28, 0, .34, -112, -16, -.8, 0, .1, .16], [.56, .22, 0, .30, -108, 0, -.8, 0, .2], [.80, .19, 0, .28, -84, 0, -.7, 0, .6], [1.05, .19, 0, .28, -58, 0, -.55, 0, .8], [2.64, .19, 0, .28, -56, 0, -.6, 0, .8], [2.74, .19, .02, .28, -70, 30, -.7, 0, .2], [2.92, .06, 0, -.52, -126, -10, -.8, 0, -.5, .13], [2.97, .04, 0, -.54, -128, 0, -.8, 0, -.6], [3.08, .04, .03, -.54, -128, 48, -.8, 0, -.6], [3.30, -1.50, .03, -1.72, -126, -18, -.7, .3, -.4, .20],
    [3.42, -1.95, .0, -1.90, -120, -20, -.6, .5, -.2], [3.52, -2.26, 0, -2.00, -108, -20, -.6, .6, 0], [3.66, -2.60, 0, -2.10, -88, -16, -.6, .6, .3], [3.80, -2.80, 0, -2.10, -66, -8, -.4, .5, .6], [3.92, -2.83, 0, -2.07, -56, 0, -.3, .4, .8], [4.3, -2.83, 0, -2.07, -50, 0, -.3, .3, .9]],
  L: [[0, 1.95, .0, 1.50, -118, 0, -.8, 0, -.4], [.12, 1.95, .02, 1.50, -118, 46, -.8, 0, -.4], [.29, 1.02, 0, .80, -116, -10, -.8, 0, -.2, .16], [.34, 1.0, 0, .78, -114, 0, -.8, 0, -.1], [.56, .98, .01, .76, -110, 44, -.8, 0, .2], [.72, .78, 0, .42, -70, 14, -.5, 0, .7, .07], [.80, .76, 0, .38, -60, 6, -.4, 0, .8], [.92, .74, .01, .34, -46, 20, -.35, 0, .9], [1.08, .665, 0, .14, -30, 0, -.35, 0, .9, .05], [2.70, .665, 0, .14, -34, 0, -.4, 0, .9], [2.88, .66, .02, .13, -60, 48, -.7, 0, .3], [3.08, -.62, 0, -1.18, -128, -10, -.8, 0, -.5, .15], [3.13, -.64, 0, -1.20, -128, 0, -.8, 0, -.6], [3.24, -.64, .03, -1.20, -128, 52, -.8, -.1, -.6],
    [3.42, -1.02, .02, -1.58, -122, 62, -.4, -.9, -.3, .10], [3.52, -1.39, .012, -1.79, -118, 72, -.25, -1, -.15], [3.66, -1.70, .012, -2.08, -108, 74, -.2, -1, -.1], [3.80, -1.88, .012, -2.40, -96, 74, -.2, -1, 0], [3.92, -1.98, .012, -2.48, -92, 74, -.2, -1, .05], [4.3, -2.05, .012, -2.49, -90, 74, -.2, -1, .1]],
};
// hands: [t, space, x y z, elbow x y z, arc]; b = beside her hips, turned with them (x to her left, z ahead); w = a place in the world
const hand = {
  R: [[0, "b", -.20, .20, .34, -1, -.4, -.5], [.18, "b", -.24, .02, -.10, -1, .1, -.6], [.36, "b", -.18, .22, .36, -1, -.4, -.4], [.60, "b", -.36, .16, .34, -1, .1, -.3], [.82, "b", -.46, .18, .24, -.8, .2, -.6], [1.0, "b", -.40, .24, .26, -1, -.1, -.4], [1.16, "b", -.19, .31, .27, -1, -.5, -.1], [1.40, "b", -.06, .34, .215, -1, -.7, .1], [2.45, "b", -.06, .34, .215, -1, -.7, .1], [2.72, "b", -.20, .22, .22, -1, -.2, -.6], [2.88, "b", -.26, .06, -.18, -1, .2, -.5], [3.04, "b", -.14, .28, .34, -1, -.4, -.2], [3.20, "b", -.26, .06, -.16, -1, .2, -.5], [3.36, "b", -.26, .30, .34, -1, 0, -.3], [3.52, "b", -.40, .36, .30, -1, .2, -.4], [3.68, "b", -.46, .42, .14, -.8, .1, -.8], [3.84, "w", -3.00, .62, -2.545, -.6, -.4, .8], [4.3, "w", -3.00, .60, -2.545, -.7, -.5, .8], [5.0, "w", -3.00, .60, -2.545, -.7, -.5, .8], [5.35, "w", -2.98, .74, -2.545, -.8, -.6, .6], [6.3, "w", -2.98, .74, -2.545, -.8, -.6, .6], [6.8, "w", -3.00, .60, -2.545, -.7, -.5, .8]],
  L: [[0, "b", .24, .04, -.12, 1, .1, -.6], [.18, "b", .16, .24, .36, 1, -.4, -.4], [.36, "b", .26, .04, -.14, 1, .2, -.6], [.58, "b", .40, .12, -.18, .8, .3, -.8], [.78, "w", .72, .62, .02, .5, .4, .6], [.98, "w", WALL - .035, .70, .16, .2, .5, .9], [1.20, "w", WALL - .03, .66, .15, .1, .4, 1], [2.55, "w", WALL - .03, .64, .15, .1, .4, 1], [2.80, "w", WALL - .03, .64, .10, .1, .4, 1], [2.94, "b", .20, .20, .20, 1, -.2, -.4], [3.04, "b", .27, .06, -.18, 1, .2, -.5], [3.20, "b", .15, .28, .34, 1, -.4, -.2], [3.36, "b", .30, .10, .02, 1, .2, -.4], [3.50, "b", .46, -.10, -.04, .8, .6, -.4], [3.64, "b", .50, -.26, .02, .7, .7, -.2], [3.80, "b", .44, -.22, .14, .9, .5, 0], [3.95, "b", .30, .02, .34, 1, .1, .1], [4.35, "b", .15, .085, .44, 1, .1, .1], [5.0, "b", .15, .085, .44, 1, .1, .1], [5.35, "b", .15, .02, .43, 1, .1, .1], [6.3, "b", .15, .02, .43, 1, .1, .1], [6.8, "b", .15, .085, .44, 1, .1, .1]],
};
// how closed a hand is: 0 open, 1 a fist
const CURL = { R: track([[0, .85], [.9, .7], [1.1, .15], [1.35, .42], [2.5, .42], [2.8, .85], [3.4, .8], [3.75, .1], [3.9, .04]]), L: track([[0, .85], [.7, .25], [.92, .03], [2.8, .03], [2.96, .85], [3.36, .7], [3.55, .2], [3.9, .3], [4.3, .38]]) };
// how a hand lies when it is on something: [from, to, how]
const press = { R: [[3.80, 9, () => turn(-78, 172, 0)]], L: [[.94, 2.80, () => turn(-70, 88, 0)], [4.15, 9, null]] };
// what of her meets stone first: a bone, a place on it at rest, how thick she is there
const TOUCH = [["head", V(0, 1.545, -.03), .196], ["chest", V(0, 1.18, -.045), .078], ["hips", V(0, .87, -.05), .078]];
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const between = (list, t) => { let i = 0; while (i < list.length - 1 && t > list[i + 1][0]) i++; const a = list[i], b = list[Math.min(i + 1, list.length - 1)]; return [a, b, a === b ? 0 : Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])))]; };
// springs: how fast, and how much of the swing is lost
const FEEL = { spine: [26, .72], chest: [22, .58], head: [17, .60], hand: [27, .80] };
export class Act {
  constructor(rig) { this.rig = rig; this.pose = Rig.blank(); this.t = 0; this.events = []; this.reset(); }
  reset() { this.t = 0; this.live = false; this.s = {}; this.v = {}; this.hitAt = -9; this.hitV = 0; this.breath = 0; }
  want(t) { // the written places at a moment, before any weight
    const p = {}; p.hips = V(...T.hips(t)); p.turn = T.turn(t); p.spine = T.spine(t); p.chest = T.chest(t); p.head = T.head(t); p.foot = {}; p.step = {}; p.knee = {}; p.hand = {}; p.elbow = {};
    const yaw = Q().setFromAxisAngle(V(0, 1, 0), p.turn[1] * rad);
    for (const f of "RL") {
      { const [a, b, u] = between(foot[f], t), e = b[9] ? smooth(0, 1, u) * .55 + u * .45 : u, m = (i) => a[i] + (b[i] - a[i]) * e; p.foot[f] = V(m(1), m(2) + (b[9] ? Math.sin(Math.PI * Math.pow(u, .85)) * b[9] : 0), m(3)); p.step[f] = [m(4), m(5) + (b[9] ? Math.sin(Math.PI * u) * 22 * (1 - u) : 0)]; p.knee[f] = V(m(6), m(7), m(8)).normalize(); }
      { const [a, b, u] = between(hand[f], t), e = smooth(0, 1, u) * .6 + u * .4, w = (k) => { const q = V(k[2], k[3], k[4]); return k[1] === "b" ? q.applyQuaternion(yaw).add(p.hips) : q; }, d = (k) => { const q = V(k[5], k[6], k[7]); return k[1] === "b" ? q.applyQuaternion(yaw) : q; }; p.hand[f] = w(a).lerp(w(b), e); p.elbow[f] = d(a).lerp(d(b), e).normalize(); } }
    return p;
  }
  step(dt) {
    const h = dt / Math.max(1, Math.ceil(dt / .008)); for (let k = Math.round(dt / h); k > 0; k--) this.sub(h); this.place();
  }
  sub(h) {
    const t0 = this.t, t = this.t = Math.min(END, t0 + h), w = this.w = this.want(t); this.breath += h;
    const goal = { spine: w.spine, chest: w.chest, head: w.head, handR: w.hand.R.toArray(), handL: w.hand.L.toArray() };
    if (!this.live) { this.live = true; const n = this.want(t + .01); for (const k in goal) { this.s[k] = [...goal[k]]; this.v[k] = goal[k].map(() => 0); } this.last = w.hips.clone(); }
    const drift = V().subVectors(w.hips, this.last); this.last.copy(w.hips);
    for (const k in goal) { const [f, z] = FEEL[k.slice(0, 4) === "hand" ? "hand" : k], s = this.s[k], v = this.v[k]; if (k.startsWith("hand")) { s[0] += drift.x; s[1] += drift.y; s[2] += drift.z; }
      for (let i = 0; i < 3; i++) { v[i] += (f * f * (goal[k][i] - s[i]) - 2 * f * z * v[i]) * h; s[i] += v[i] * h; } }
    for (const at of HITS) if (t0 < at && t >= at) { const hard = at > 2 ? 1.25 : 1; this.v.head[0] -= 170 * hard; this.v.chest[0] -= 130 * hard; this.v.spine[0] -= 60 * hard; this.v.handR[1] += .5 * hard; this.hitAt = t; this.events.push({ kind: "hit", t, p: w.hips.clone() }); }
  }
  place() {
    const p = this.pose, w = this.w, t = this.t, rest = smooth(1.3, 1.8, t) * (1 - smooth(2.4, 2.7, t)) + smooth(4.3, 5, t), br = Math.sin(this.breath * 2.1) * rest, sw = Math.sin(this.breath * .9) * rest;
    p.hips.copy(w.hips); p.hips.y += br * .0025; p.turn = [...w.turn]; p.spine = [...this.s.spine]; p.chest = [...this.s.chest]; p.chest[0] -= br * 1.6; p.head = [...this.s.head]; p.head[0] += br * .8; p.head[1] += sw * 1.6;
    for (const f of "RL") { p.hand[f].fromArray(this.s["hand" + f]); p.elbow[f].copy(w.elbow[f]); p.foot[f].copy(w.foot[f]); p.step[f] = w.step[f]; p.knee[f].copy(w.knee[f]); p.grip[f] = 0; p.curl[f] = CURL[f](t)[0];
      for (const [a, b, how] of press[f]) { const k = smooth(a - .12, a + .06, t) * (1 - smooth(b, b + .12, t)); if (k > 0 && how) { p.palm[f].copy(how()); p.grip[f] = k; } } }
    this.keep(p); this.rig.solve(p);
    for (let k = 0; k < 4; k++) { let px = 0, pz = 0, head = 0; // stone stops her: she is moved out by as much as she went in
      for (const [b, at, r] of TOUCH) { const q = this.rig.at(b, at); if (q.z > -1.6 && q.z < .3) px = Math.max(px, q.x + r - WALL); if (q.x < .6 && q.y < TOP + .05) pz = Math.max(pz, LEDGE + r - q.z); if (b === "head") head = Math.max(px, pz); }
      const give = Math.min(head * 200, 17 - p.head[0]); if (k < 2 && give > .2) { p.head[0] += give; this.s.head[0] += give; if (this.v.head[0] < 0) this.v.head[0] *= -.25; this.rig.solve(p); continue; } // her head gives first
      if (px < .001 && pz < .001) break; p.hips.x -= px; p.hips.z += pz; this.rig.solve(p); }
  }
  keep(p) { p.hand.L.x = Math.min(p.hand.L.x, WALL - .028); for (const f of "RL") { p.hand[f].y = Math.max(p.hand[f].y, .05); if (p.hips.x < -1) p.hand[f].z = Math.max(p.hand[f].z, LEDGE + .03); } }
}
// how far each part is from the stone it should meet, for checking: [wall, ledge]
export const gaps = (act) => Object.assign({ kneeL: +act.rig.b.shinL.p.y.toFixed(3) }, Object.fromEntries(TOUCH.map(([b, at, r]) => { const q = act.rig.at(b, at); return [b, [+(WALL - q.x - r).toFixed(3), +(q.z - r - LEDGE).toFixed(3)]]; })));
