// A posture that can be edited by hand: eleven nodes on her, each one moved or turned, and the rest of her follows as a body
// would. Trunk parts are kept as turns in the world; hands and feet as places, which stay put while pinned.
import * as THREE from "three";
import { Rig, turn } from "./rig.js";
import { Act } from "./act.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), E = new THREE.Euler(), deg = 180 / Math.PI, S = ["R", "L"], one = Q(), r3 = (x) => +x.toFixed(4);
const angles = (q) => { E.setFromQuaternion(q, "YXZ"); return [E.x * deg, E.y * deg, E.z * deg]; };
const limit = (q, ref, max) => { const a = q.angleTo(ref) * deg; return a > max ? ref.clone().slerp(q, max / a) : q; }; // no further than max from ref
export const NODES = { head: { name: "Head", turns: true }, chest: { name: "Chest", turns: true }, hips: { name: "Hips", turns: true }, ...Object.fromEntries(S.flatMap((f) => { const s = f === "R" ? "Right" : "Left"; return [["hand" + f, { name: s + " hand", turns: true, pin: true, curl: true }], ["elbow" + f, { name: s + " elbow" }], ["foot" + f, { name: s + " foot", turns: true, pin: true }], ["knee" + f, { name: s + " knee" }]]; })) };
const copy = (s) => ({ hips: s.hips.clone(), q: Object.fromEntries(Object.entries(s.q).map(([k, q]) => [k, q.clone()])), ...Object.fromEntries(["hand", "elbow", "foot", "knee", "wrist"].map((k) => [k, { R: s[k].R.clone(), L: s[k].L.clone() }])), step: { R: [...s.step.R], L: [...s.step.L] }, curl: { ...s.curl }, pin: { ...s.pin } });
const footQ = ([yaw, pitch, roll = 0]) => turn(pitch, yaw, roll);
export class Pose {
  constructor(rig) { this.rig = rig; this.act = new Act(rig); this.s = this.stand(); this.put(this.s); }
  // ---- places to start from
  stand(at = V(-.55, 0, -.5), yaw = -24) { // on both feet, weight low, ready
    const q = turn(0, yaw), w = (x, y, z) => V(x, y, z).applyQuaternion(q).add(at), d = (x, y, z) => V(x, y, z).normalize().applyQuaternion(q), t = (p, y = 0, r = 0) => q.clone().multiply(turn(p, y, r));
    return { hips: w(0, .815, 0), q: { hips: t(8), spine: t(10), chest: t(8), head: t(3, 6) }, hand: { R: w(-.31, .93, .20), L: w(.31, .93, .20) }, elbow: { R: d(-1, -.2, -.7), L: d(1, -.2, -.7) }, wrist: { R: Q(), L: Q() }, curl: { R: .45, L: .45 }, foot: { R: w(-.19, 0, -.10), L: w(.19, 0, .12) }, step: { R: [yaw - 22, 0, 0], L: [yaw + 12, 0, 0] }, knee: { R: d(-.35, 0, 1), L: d(.25, 0, 1) }, pin: { handR: false, handL: false, footR: true, footL: true } }; }
  from(t) { // a moment of the performance
    if (t == null) return this.stand(); const a = this.act; a.reset(); for (let k = Math.max(1, Math.round(t * 60)); k > 0; k--) a.step(1 / 60); const p = a.pose, b = this.rig.b, s = this.stand();
    s.hips = b.hips.p.clone(); for (const k in s.q) s.q[k] = b[k].d.clone(); for (const f of S) { s.hand[f] = b["hand" + f].p.clone(); s.elbow[f] = p.elbow[f].clone(); s.wrist[f] = b["fore" + f].d.clone().invert().multiply(b["hand" + f].d); s.curl[f] = p.curl[f]; s.foot[f] = p.foot[f].clone(); s.step[f] = [p.step[f][0], p.step[f][1], 0]; s.knee[f] = p.knee[f].clone(); s.pin["hand" + f] = p.grip[f] > .5; }
    return s; }
  // ---- onto the rig
  put(s = this.s) { const p = (this.p ??= Rig.blank()), q = s.q, rel = (a, b) => angles(a.clone().invert().multiply(b)); p.hips.copy(s.hips); p.turn = angles(q.hips); p.spine = rel(q.hips, q.spine); p.chest = rel(q.spine, q.chest); p.head = angles(q.head);
    for (const f of S) { p.hand[f].copy(s.hand[f]); p.elbow[f].copy(s.elbow[f]); p.wrist[f].copy(s.wrist[f]); p.curl[f] = s.curl[f]; p.foot[f].copy(s.foot[f]); p.step[f] = s.step[f]; p.knee[f].copy(s.knee[f]); } this.rig.solve(p); }
  at(n) { const b = this.rig.b, f = n.at(-1); if (n === "head") return this.rig.at("head", V(0, 1.5, 0)); if (n === "chest") return this.rig.at("chest", V(0, 1.17, .02)); if (n === "hips") return b.hips.p.clone(); return (n.startsWith("hand") ? b["hand" + f] : n.startsWith("elbow") ? b["fore" + f] : n.startsWith("knee") ? b["shin" + f] : b["foot" + f]).p.clone(); }
  axes(n) { const b = this.rig.b, f = n.at(-1); return (n in b ? b[n] : n.startsWith("hand") ? b["hand" + f] : b["foot" + f]).d.clone(); }
  // ---- by hand. Every change starts from how she was when the finger came down, so nothing adds up
  grab(n) { this.put(); this.n = n; this.from0 = copy(this.s); this.p0 = this.at(n); const b = this.rig.b, f = n.at(-1); this.b0 = { chest: { p: b.chest.p.clone(), d: b.chest.d.clone() }, hand: b["hand" + f]?.d.clone(), fore: b["fore" + f]?.d.clone() }; }
  trunk(s, dh, move = V()) { // her hips were turned by dh and moved: what is not pinned goes along
    const o = this.from0; for (const f of S) if (!s.pin["foot" + f]) { s.foot[f].sub(o.hips).applyQuaternion(dh).add(o.hips).add(move); s.foot[f].y = Math.max(0, s.foot[f].y); const [p, y, r] = angles(dh.clone().multiply(footQ(o.step[f]))); s.step[f] = [y, p, r]; s.knee[f].applyQuaternion(dh); }
    this.plant(s); this.put(s); const c = this.rig.b.chest, d = c.d.clone().multiply(this.b0.chest.d.clone().invert()); for (const f of S) { if (s.pin["hand" + f]) continue; s.hand[f].sub(this.b0.chest.p).applyQuaternion(d).add(c.p); s.elbow[f].applyQuaternion(d); } }
  plant(s) { // her hips can go no further than her pinned feet let them
    const R = this.rig, max = R.reach.leg * .994, off = Object.fromEntries(S.map((f) => [f, V().subVectors(R.b["thigh" + f].p0, R.b.hips.p0).applyQuaternion(s.q.hips)])); s.hips.y = Math.max(.13, s.hips.y);
    for (let k = 0; k < 8; k++) for (const f of S) { if (!s.pin["foot" + f]) continue; const [y, p, r] = s.step[f], a = R.sole(s.foot[f], y, p, r), v = V().addVectors(s.hips, off[f]).sub(a), L = v.length(); if (L > max) s.hips.addScaledVector(v, (max - L) / L); } }
  move(to) { // the held node to a place
    const n = this.n, f = n.at(-1), o = this.from0, s = (this.s = copy(o)), b = this.rig.b, d = V().subVectors(to, this.p0);
    if (n === "hips") { s.hips.add(d); this.trunk(s, one, d); }
    else if (n === "chest") { const at = b.spine.p0.clone().sub(b.hips.p0).applyQuaternion(o.q.hips).add(o.hips), q = Q().setFromUnitVectors(V().subVectors(this.p0, at).normalize(), V().subVectors(to, at).normalize()); this.lean(s, q); }
    else if (n === "head") { const at = V().copy(this.p0).sub(V(0, 1.5, 0).sub(b.head.p0).applyQuaternion(o.q.head)); s.q.head = limit(Q().setFromUnitVectors(V().subVectors(this.p0, at).normalize(), V().subVectors(to, at).normalize()).multiply(o.q.head), o.q.chest, 70); }
    else if (n.startsWith("hand")) { s.hand[f].copy(to); s.hand[f].y = Math.max(.04, s.hand[f].y); this.put(s); s.hand[f].copy(b["hand" + f].p); }
    else if (n.startsWith("elbow")) s.elbow[f].subVectors(to, b["arm" + f].p).normalize();
    else if (n.startsWith("knee")) s.knee[f].subVectors(to, b["thigh" + f].p).normalize();
    else { const p = s.foot[f].add(d); if (p.y < .025) p.y = 0; this.put(s); const [y, k, r] = s.step[f], miss = b["foot" + f].p.clone().sub(this.rig.sole(p, y, k, r)); if (miss.length() > .003) p.add(miss); p.y = Math.max(0, p.y); }
    this.put(); }
  lean(s, q) { const o = this.from0; s.q.chest = limit(q.clone().multiply(o.q.chest), o.q.hips, 75); const d = s.q.chest.clone().multiply(o.q.chest.clone().invert()); s.q.spine = Q().slerp(d, .5).multiply(o.q.spine); s.q.head = d.clone().multiply(o.q.head); this.trunk(s, one); }
  turn(q) { // the held node turned by q, in the world
    const n = this.n, f = n.at(-1), o = this.from0, s = (this.s = copy(o));
    if (n === "hips") { for (const k in s.q) s.q[k].premultiply(q); this.trunk(s, q); }
    else if (n === "chest") this.lean(s, q);
    else if (n === "head") s.q.head = limit(q.clone().multiply(o.q.head), o.q.chest, 80);
    else if (n.startsWith("hand")) { s.wrist[f] = limit(this.b0.fore.clone().invert().multiply(q).multiply(this.b0.hand), one, 100); }
    else { const [p, y, r] = angles(q.clone().multiply(footQ(o.step[f]))); s.step[f] = [y, Math.max(-60, Math.min(85, p)), r]; }
    this.put(); }
  mirror() { // left for right, about the upright plane she faces along
    const o = copy(this.s), s = (this.s = copy(o)), e = angles(o.q.hips)[1] / deg, n = V(Math.cos(e), 0, -Math.sin(e)), p = (v, w = V()) => v.clone().sub(w).addScaledVector(n, -2 * v.clone().sub(w).dot(n)).add(w);
    const flip = (q, m = n) => { const x = V(1, 0, 0).applyQuaternion(q), y = V(0, 1, 0).applyQuaternion(q), z = V(0, 0, 1).applyQuaternion(q), a = (v) => v.addScaledVector(m, -2 * v.dot(m)); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(a(x).negate(), a(y), a(z))); };
    for (const k in s.q) s.q[k] = flip(o.q[k]); for (const [f, g] of [["R", "L"], ["L", "R"]]) { s.hand[f] = p(o.hand[g], o.hips); s.foot[f] = p(o.foot[g], o.hips); s.elbow[f] = p(o.elbow[g]); s.knee[f] = p(o.knee[g]); s.curl[f] = o.curl[g]; s.wrist[f] = flip(o.wrist[g], V(1, 0, 0)); const [a, b, c] = angles(flip(footQ(o.step[g]))); s.step[f] = [b, a, c]; s.pin["hand" + f] = o.pin["hand" + g]; s.pin["foot" + f] = o.pin["foot" + g]; }
    return this.s; }
  // ---- between two postures, and to and from words
  static mix(a, b, u) { const s = copy(b), v = (x, y) => x.clone().lerp(y, u), n = (x, y) => { const r = v(x, y); return r.lengthSq() < 1e-4 ? y.clone() : r.normalize(); }, q = (x, y) => x.clone().slerp(y, u), l = (x, y) => x + (y - x) * u; s.hips = v(a.hips, b.hips); for (const k in s.q) s.q[k] = q(a.q[k], b.q[k]);
    for (const f of S) { s.hand[f] = v(a.hand[f], b.hand[f]); s.foot[f] = v(a.foot[f], b.foot[f]); s.elbow[f] = n(a.elbow[f], b.elbow[f]); s.knee[f] = n(a.knee[f], b.knee[f]); s.wrist[f] = q(a.wrist[f], b.wrist[f]); s.curl[f] = l(a.curl[f], b.curl[f]); const [p, y, r] = angles(q(footQ(a.step[f]), footQ(b.step[f]))); s.step[f] = u >= 1 ? [...b.step[f]] : [y, p, r]; } return s; }
  static write(s) { const a = (x) => x.toArray().map(r3), two = (k, g = a) => ({ R: g(s[k].R), L: g(s[k].L) }); return { hips: a(s.hips), q: Object.fromEntries(Object.entries(s.q).map(([k, q]) => [k, a(q)])), hand: two("hand"), elbow: two("elbow"), wrist: two("wrist"), curl: two("curl", r3), foot: two("foot"), step: two("step", (x) => x.map(r3)), knee: two("knee"), pin: { ...s.pin } }; }
  static read(o) { const v = (x) => V(...x), q = (x) => Q().fromArray(x).normalize(), two = (k, g) => ({ R: g(o[k].R), L: g(o[k].L) }); return { hips: v(o.hips), q: Object.fromEntries(Object.entries(o.q).map(([k, x]) => [k, q(x)])), hand: two("hand", v), elbow: two("elbow", v), wrist: two("wrist", q), curl: two("curl", Number), foot: two("foot", v), step: two("step", (x) => [...x]), knee: two("knee", v), pin: { ...o.pin } }; }
  static copy(s) { return copy(s); }
}
