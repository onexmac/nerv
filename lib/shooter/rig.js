// Her skeleton, posed from a handful of handles: where her hips are and how each part of her trunk leans, where her hands
// and feet go. Arms and legs are solved to reach them. Everything is in the world, in metres, y up; at rest she faces +z
// with the ground at 0. Whoever moves her (a performance, the game, a hand on a handle) writes a pose and calls solve.
import * as THREE from "three";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), rad = Math.PI / 180, ONE = V(1, 1, 1);
const E = new THREE.Euler();
// pitch leans forward, yaw turns to her left, roll tips to her right; degrees
export const turn = (p = 0, y = 0, r = 0) => Q().setFromEuler(E.set(p * rad, y * rad, r * rad, "YXZ"));
const SIDES = ["R", "L"], HALF = [["sho", "shoulder", "arm"], ["hip", "hips", "thigh"], ["cap", "thigh", "shin"], ["elb", "arm", "fore"]], FINGERS = ["thumb", "index", "middle", "ring", "pinky"], CURL = [.95, 1.15, .75], THUMB = [.35, .45, .6]; // hidden joints halfway through a bend, so it keeps its thickness
export class Rig {
  constructor(bones) {
    this.b = {}; this.order = [];
    const root = bones.find((x) => x.name === "hips"); this.root = root; root.parent.updateWorldMatrix(true, true);
    this.space = root.parent; const inv = root.parent.matrixWorld.clone().invert();
    root.traverse((x) => { if (!x.isBone) return; const m = inv.clone().multiply(x.matrixWorld), p = V(), q = Q(), s = V(); m.decompose(p, q, s);
      const o = { name: x.name, bone: x, p0: p, q0: q, p: p.clone(), d: Q(), up: x.parent.isBone ? x.parent.name : null, m0: m.clone().invert(), m: m.clone() }; this.b[x.name] = o; this.order.push(o); });
    const P = (n) => this.b[n].p0;
    this.bend = {}; for (const f of SIDES) for (const [a, b, z] of [["arm", "fore", -1], ["thigh", "shin", 1]]) this.bend[a + f] = V().crossVectors(V().subVectors(P(b + f), P(a + f)), V(0, 0, z)).normalize();
    this.fold = {}; for (const f of SIDES) if (this.b["index1" + f]) { const along = V().subVectors(P("middle1" + f), P("hand" + f)).normalize(), across = V().subVectors(P("pinky1" + f), P("index1" + f)).normalize(), palm = V().crossVectors(across, along).normalize().multiplyScalar(f === "L" ? 1 : -1); // each finger folds toward the palm; the thumb goes across it
      for (const n of FINGERS) for (const k of [1, 2, 3]) { const a = P(n + k + f), c = k < 3 ? V().subVectors(P(n + (k + 1) + f), a) : V().subVectors(a, P(n + 2 + f)); this.fold[n + k + f] = c.normalize().cross(n === "thumb" ? palm.clone().multiplyScalar(.35).add(across).normalize() : palm).normalize(); } }
    this.along = {}; for (const f of SIDES) this.along[f] = V().subVectors(P("hand" + f), P("fore" + f)).normalize();
    this.reach = { arm: P("armR").distanceTo(P("foreR")) + P("foreR").distanceTo(P("handR")), leg: P("thighR").distanceTo(P("shinR")) + P("shinR").distanceTo(P("footR")) };
    this.ankle = P("footR").y; this.ball = .0945; this.heel = -.0675;
  }
  // a pose at rest, ready to be changed
  static blank() { return { hips: V(0, .8, 0), turn: [0, 0, 0], spine: [0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0], hand: { R: V(), L: V() }, elbow: { R: V(-1, 0, -.6), L: V(1, 0, -.6) }, palm: { R: Q(), L: Q() }, grip: { R: 0, L: 0 }, wrist: { R: Q(), L: Q() }, curl: { R: .3, L: .3 },
    foot: { R: V(), L: V() }, step: { R: [0, 0], L: [0, 0] }, knee: { R: V(0, 0, 1), L: V(0, 0, 1) }, shoulder: { R: Q(), L: Q() }, toe: { R: 0, L: 0 } }; }
  set(n, d) { const o = this.b[n], u = o.up && this.b[o.up]; o.d.copy(d); if (u) o.p.subVectors(o.p0, u.p0).applyQuaternion(u.d).add(u.p); return o; }
  limb(a, b, c, target, pole) { // two bones to a place, bending toward the pole
    const A = this.set(a, this.b[a].d), B = this.b[b], C = this.b[c], l1 = A.p0.distanceTo(B.p0), l2 = B.p0.distanceTo(C.p0);
    const to = V().subVectors(target, A.p), L = Math.max(Math.abs(l1 - l2) + .03, Math.min(to.length(), (l1 + l2) * .996)), dir = to.normalize(), side = pole.clone().addScaledVector(dir, -pole.dot(dir)); if (side.lengthSq() < 1e-6) side.set(0, 0, 1).addScaledVector(dir, -dir.z); side.normalize();
    const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), knee = A.p.clone().addScaledVector(dir, x).addScaledVector(side, h), end = A.p.clone().addScaledVector(dir, L);
    const n0 = this.bend[a], n1 = V().crossVectors(dir, side).normalize(), frame = (d, n) => { const y = d.clone().normalize(), z = n.clone().addScaledVector(y, -n.dot(y)).normalize(); return new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z); };
    const get = (d0, d1) => Q().setFromRotationMatrix(frame(d1, n1).multiply(frame(d0, n0).transpose()));
    A.d.copy(get(V().subVectors(B.p0, A.p0), V().subVectors(knee, A.p))); this.set(b, get(V().subVectors(C.p0, B.p0), V().subVectors(end, knee))); this.set(c, B.d);
  }
  // where the ankle is when the sole is at p, turned yaw and pitched on its ball (toes down) or its heel (toes up)
  sole(p, yaw, pitch, roll = 0) { const pv = V(0, 0, pitch > 0 ? this.ball : this.heel), a = V(0, this.ankle, 0).sub(pv).applyQuaternion(turn(pitch, 0, roll)).add(pv); return a.applyQuaternion(turn(0, yaw)).add(p); }
  solve(s) {
    const H = this.b.hips, hd = turn(...s.head), sp = turn(...s.turn); H.d.copy(sp); H.p.copy(s.hips);
    const a = sp.clone().multiply(turn(...s.spine)), c = a.clone().multiply(turn(...s.chest)); this.set("belly", sp.clone().slerp(a, .5)); this.set("spine", a); this.set("ribs", a.clone().slerp(c, .5)); this.set("chest", c); this.set("neck", c.clone().slerp(hd, .33)); this.set("nape", c.clone().slerp(hd, .67)); this.set("head", hd);
    for (const f of SIDES) {
      const sh = this.set("shoulder" + f, c), A = this.b["arm" + f], reach = V().subVectors(s.hand[f], V().subVectors(A.p0, sh.p0).applyQuaternion(c).add(sh.p)); // the shoulder goes with a far reach
      const far = Math.max(0, reach.length() / this.reach.arm - .82); if (far > 0) { const from = V(f === "R" ? -1 : 1, 0, 0).applyQuaternion(c), q = Q().setFromUnitVectors(from, reach.normalize()); this.set("shoulder" + f, Q().slerp(q, Math.min(.22, far * .7)).multiply(c)); }
      this.set("shoulder" + f, sh.d.clone().multiply(s.shoulder[f]));
      A.d.copy(c); this.limb("arm" + f, "fore" + f, "hand" + f, s.hand[f], s.elbow[f]); this.set("hand" + f, this.b["fore" + f].d.clone().multiply(s.wrist[f]).slerp(s.palm[f], s.grip[f]));
      this.close(f, s.curl[f]);
      this.b["thigh" + f].d.copy(sp); const [yaw, pitch, roll = 0] = s.step[f]; this.limb("thigh" + f, "shin" + f, "foot" + f, this.sole(s.foot[f], yaw, pitch, roll), s.knee[f]); this.set("foot" + f, turn(pitch, yaw, roll)); this.set("toe" + f, turn((pitch > 0 ? Math.max(0, pitch - 48) : pitch) + s.toe[f], yaw, roll)); }
    this.between(); this.write();
  }
  close(f, c) { // a hand from open (0) to a fist (1): one number, or one for each finger from the thumb
    const h = this.b["hand" + f].d; FINGERS.forEach((n, i) => { const v = (Array.isArray(c) ? c[i] : c * (1 + .1 * (i - 2))) * 1.25; let q = h; for (const k of [1, 2, 3]) { q = q.clone().multiply(Q().setFromAxisAngle(this.fold[n + k + f], v * (n === "thumb" ? THUMB : CURL)[k - 1])); this.set(n + k + f, q); } }); }
  between() { // the hidden joints: halfway through a bend, and a forearm that turns along its length
    for (const f of SIDES) { for (const [n, a, b] of HALF) this.set(n + f, (this.b[a] ?? this.b[a + f]).d.clone().slerp(this.b[b + f].d, n === "cap" ? .7 : .5)); // a kneecap rides the shin more than the thigh
      const a = this.b["fore" + f].d, r = a.clone().invert().multiply(this.b["hand" + f].d), x = this.along[f], w = r.x * x.x + r.y * x.y + r.z * x.z, t = Q().set(x.x * w, x.y * w, x.z * w, r.w); if (t.lengthSq() < 1e-8) t.identity(); t.normalize(); if (t.w < 0) t.set(-t.x, -t.y, -t.z, -t.w); this.set("twi" + f, a.clone().multiply(Q().slerp(t, .5))); } }
  lay(hips) { // every joint already turned: put each one where its parent carries it
    this.b.hips.p.copy(hips); for (const o of this.order) if (o.up && !HALF.some(([n]) => o.name.startsWith(n) && o.name.length === n.length + 1) && !o.name.startsWith("twi")) this.set(o.name, o.d); this.between(); this.write(); }
  write() { for (const o of this.order) { const wq = o.wq = o.d.clone().multiply(o.q0), u = o.up; if (u) o.bone.quaternion.copy(this.b[u].wq).invert().multiply(wq); else { o.bone.quaternion.copy(wq); o.bone.position.copy(o.p); } o.m.compose(o.p, wq, ONE); } }
  rest(n, p) { const o = this.b[n]; return p.clone().applyMatrix4(o.m.clone().invert()).applyMatrix4(o.m0.clone().invert()); } // and back: where a place in the world is on her at rest
  at(n, p, out = V()) { return out.copy(p).applyMatrix4(this.b[n].m0).applyMatrix4(this.b[n].m); } // a place on her at rest, where it is now
}
