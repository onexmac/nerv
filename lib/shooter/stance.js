// How she stands. Nothing is a recorded clip: every part of her pose is a number on a spring, her feet take real steps, her
// arms and legs are solved to where hands and feet are, and her back stops where the wall is. So a tap can turn her around
// at any moment. Units: her height is 1, the ground is y 0, she faces +z, the wall is behind her at z = -WALL.
import * as THREE from "three";
export const WALL = .35, GROUND = .4977; // the model's feet are at -GROUND
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), rad = Math.PI / 180;
const turn = (p, y = 0, r = 0) => Q().setFromEuler(new THREE.Euler(p * rad, y * rad, r * rad, "YXZ"));
// hips: x y z pitch yaw roll · spine, chest, head: pitch yaw roll · hands: x y z, and where the elbow points · palm: pitch yaw roll
const READY = { hips: [.004, -.020, .012, 5, -12, 0], spine: [3, 4, 0], chest: [2, 6, 0], head: [-3, 14, -2], handR: [-.158, .505, .040], handL: [.160, .515, .078], elbR: [-.75, .1, -.9], elbL: [.8, .1, -.85], palmR: [-14, 8, 0], palmL: [-16, -8, 0] };
export const LEAN = { hips: [.0, -.078, -WALL + .066, -9, 0, 0], spine: [3, 0, 0], chest: [9, 3, 0], head: [18, 28, 3], handR: [-.150, .435, -WALL + .030], handL: [.150, .435, -WALL + .030], elbR: [-1, .1, .35], elbL: [1, .1, .35], palmR: [-24, 8, -20], palmL: [-24, -8, 20] };
const FEET = { ready: { R: [-.082, -.045, -20], L: [.086, .055, 12] }, lean: { R: [-.080, -.125, -14], L: [.088, -.075, 12] } };
const FEEL = { hips: [11.5, .80], spine: [10.5, .62], chest: [9.5, .55], head: [8.5, .62], handR: [12, .72], handL: [11, .72], elbR: [9, 1], elbL: [9, 1], palmR: [11, .7], palmL: [11, .7] };
export class Stance {
  constructor(bones) {
    this.b = {}; this.order = []; const inv = new THREE.Matrix4();
    const root = bones.find((x) => x.name === "hips"); root.parent.updateWorldMatrix(true, true); inv.copy(root.parent.matrixWorld).invert();
    root.traverse((x) => { if (!x.isBone) return; const m = new THREE.Matrix4().multiplyMatrices(inv, x.matrixWorld); m.elements[13] += GROUND; const p = V(), q = Q(), s = V(); m.decompose(p, q, s); const o = { bone: x, p0: p, q0: q, p: p.clone(), d: Q(), up: x.parent.isBone ? x.parent.name : null, m0: m.clone().invert(), m: m.clone() }; this.b[x.name] = o; this.order.push(o); });
    this.back = []; this.palm = { R: [], L: [] }; this.lean = 0; this.v = {}; this.s = {}; this.t = 0; this.hit = 0; this.wait = {};
    for (const k in READY) { this.s[k] = [...READY[k]]; this.v[k] = READY[k].map(() => 0); this.wait[k] = 0; }
    this.feet = {}; for (const f of "RL") { const a = FEET.ready[f]; this.feet[f] = { at: V(a[0], 0, a[1]), yaw: a[2], from: V(), to: V(), y0: 0, y1: 0, t: 1, wait: 0, lift: 0 }; }
  }
  go(lean) {
    if (lean === this.lean) return; this.lean = lean; const F = FEET[lean ? "lean" : "ready"], first = lean ? "R" : "L";
    const delay = lean ? { hips: .02, spine: .05, chest: .07, head: .20, handR: .10, handL: .16, elbR: .1, elbL: .1, palmR: .14, palmL: .20 } : { hips: .07, spine: .0, chest: .03, head: .0, handR: .08, handL: .10, elbR: .1, elbL: .1, palmR: .06, palmL: .08 };
    Object.assign(this.wait, delay); if (!lean) this.v.chest[0] += 46; // she pushes off with her shoulders
    for (const f of "RL") { const o = this.feet[f], a = F[f]; o.from.copy(o.at); o.y0 = o.yaw; o.to.set(a[0], 0, a[1]); o.y1 = a[2]; o.t = 0; o.wait = f === first ? .03 : .23; o.h0 = o.lift; }
  }
  step(dt) {
    this.t += dt; const T = this.lean ? LEAN : READY, br = Math.sin(this.t * 1.9), sw = Math.sin(this.t * .83);
    const add = this.lean ? { chest: [br * .9, 0, 0], head: [-br * .7 + sw, sw * 2.5, 0], hips: [0, br * .0008, 0, 0, 0, 0] } : { hips: [sw * .006, br * .0022, 0, 0, sw * 1.6, sw * .8], chest: [-br * 1.5, -sw * 1.2, 0], head: [br * .8, sw * 2, 0], handR: [0, br * .005, 0], handL: [0, br * .004, 0] };
    for (const k in this.s) { if ((this.wait[k] -= dt) > 0) { this.s[k].forEach((x, i) => { this.v[k][i] *= Math.exp(-dt * 6); this.s[k][i] += this.v[k][i] * dt; }); continue; }
      const [w, z] = FEEL[k], s = this.s[k], v = this.v[k]; for (let i = 0; i < s.length; i++) { const g = T[k][i] + (add[k]?.[i] ?? 0); v[i] += (w * w * (g - s[i]) - 2 * w * z * v[i]) * dt; s[i] += v[i] * dt; } }
    for (const f of "RL") { const o = this.feet[f]; if (o.t < 1) { if ((o.wait -= dt) > 0) { o.lift = (o.h0 ?? 0) * Math.max(0, o.wait / .23); continue; } o.t = Math.min(1, o.t + dt / .30); const e = o.t * o.t * (3 - 2 * o.t); o.at.lerpVectors(o.from, o.to, e); o.yaw = o.y0 + (o.y1 - o.y0) * e; o.lift = Math.max(Math.sin(o.t * Math.PI) * .042, (o.h0 ?? 0) * (1 - o.t)); if (o.t === 1) { o.lift = 0; this.v.hips[1] -= .10; this.step1 = (this.step1 ?? 0) + 1; } } }
    this.solve();
    // the wall: whichever part of her back is deepest stops there, and what is left of her speed goes into the rest of her
    const probe = this.back.map((q) => this.skin(q));
    const deep = Math.min(...probe) + WALL; this.touch = deep < .004;
    if (deep < 0) { this.s.hips[2] -= deep; const vz = this.v.hips[2]; if (vz < 0) { if (vz < -.25) { this.hit = -vz; this.v.head[0] -= vz * -70; this.v.chest[0] += vz * 40; this.v.hips[1] += vz * .12; } this.v.hips[2] = -vz * .12; } this.solve(); }
    let again = false; for (const f of "RL") { const d = Math.min(...this.palm[f].map((q) => this.skin(q))) + WALL; if (d < 0) { this.s["hand" + f][2] -= d; this.v["hand" + f][2] = Math.max(0, this.v["hand" + f][2]); again = true; } } if (again) this.solve();
  }
  // the points of her back that can meet the wall, taken from her own surface: the deepest one in every small square of it
  feel(meshes) {
    const best = new Map(); for (const m of meshes) { const g = m.geometry.attributes, names = m.skeleton.bones.map((x) => x.name);
      for (let i = 0; i < g.position.count; i++) { const x = g.position.getX(i), y = g.position.getY(i) + GROUND, z = g.position.getZ(i); const w = [0, 1, 2, 3].map((k) => [names[g.skinIndex["get" + "XYZW"[k]](i)], g.skinWeight["get" + "XYZW"[k]](i)]).filter((q) => q[1] > .02); const arm = w.map(([n]) => /^(arm|fore|hand)(.)/.exec(n)?.[0]).find(Boolean), side = arm && arm.slice(-1); if (arm ? /^arm/.test(arm) : y < .34 || z > -.01) continue;
        const k = (side ?? "") + m.name.slice(0, 4) + Math.round(x / .035) + "," + Math.round(y / .025) + (side ? "," + Math.round(z / .02) : ""); if (!(best.get(k)?.p.z <= z)) best.set(k, { p: V(x, y, z), w, side }); } }
    const list = [...best.values()].map(({ p, w, side }) => { const sum = w.reduce((a, q) => a + q[1], 0); return [w.map(([n, k]) => ({ o: this.b[n], q: p.clone().applyMatrix4(this.b[n].m0), k: k / sum })), side]; }); this.back = list.filter((q) => !q[1]).map((q) => q[0]); for (const f of "RL") this.palm[f] = list.filter((q) => q[1] === f).map((q) => q[0]);
  }
  skin(q) { let z = 0; for (const { o, q: p, k } of q) { const e = o.m.elements; z += k * (e[2] * p.x + e[6] * p.y + e[10] * p.z + e[14]); } return z; }
  local(n, p) { return p.clone().applyMatrix4(this.b[n].m0).applyMatrix4(this.b[n].m); }  // a place on her at rest, where it is now
  set(n, d) { const o = this.b[n], u = o.up && this.b[o.up]; o.d.copy(d); if (u) o.p.subVectors(o.p0, u.p0).applyQuaternion(u.d).add(u.p); }
  limb(a, b, c, target, pole) { // two bones to a target, bending toward the pole
    const A = this.b[a], B = this.b[b], C = this.b[c], l1 = A.p0.distanceTo(B.p0), l2 = B.p0.distanceTo(C.p0); this.set(a, A.d);
    const to = V().subVectors(target, A.p), L = Math.min(to.length(), (l1 + l2) * .995), dir = to.normalize(), side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
    const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), knee = A.p.clone().addScaledVector(dir, x).addScaledVector(side, h), end = A.p.clone().addScaledVector(dir, L);
    const r1 = V().subVectors(B.p0, A.p0), r2 = V().subVectors(C.p0, B.p0), n0 = this.bend[a], n1 = V().crossVectors(dir, side).normalize();
    const frame = (d, n) => { const y = d.clone().normalize(), z = n.clone().addScaledVector(y, -n.dot(y)).normalize(); return new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z); };
    const get = (d0, d1) => Q().setFromRotationMatrix(frame(d1, n1).multiply(frame(d0, n0).transpose()));
    A.d.copy(get(r1, V().subVectors(knee, A.p))); this.set(b, get(r2, V().subVectors(end, knee))); this.set(c, B.d);
  }
  solve() {
    const s = this.s, H = this.b.hips; this.bend ??= Object.fromEntries([["armR", "foreR", -1], ["armL", "foreL", -1], ["thighR", "shinR", 1], ["thighL", "shinL", 1]].map(([a, b, z]) => [a, V().crossVectors(V().subVectors(this.b[b].p0, this.b[a].p0), V(0, 0, z)).normalize()]));
    H.d.copy(turn(s.hips[3], s.hips[4], s.hips[5])); H.p.set(H.p0.x + s.hips[0], H.p0.y + s.hips[1], H.p0.z + s.hips[2]);
    const sp = H.d.clone().multiply(turn(...s.spine)); this.set("spine", sp); const ch = sp.clone().multiply(turn(...s.chest)); this.set("chest", ch);
    const hd = turn(...s.head); this.set("neck", ch.clone().slerp(hd, .5)); this.set("head", hd);
    for (const f of "RL") { const k = f === "R" ? -1 : 1, o = this.feet[f];
      this.set("shoulder" + f, ch); this.b["arm" + f].d.copy(ch); this.limb("arm" + f, "fore" + f, "hand" + f, V(...s["hand" + f]), V(...s["elb" + f]).normalize());
      this.set("hand" + f, this.b["fore" + f].d.clone().slerp(this.b["fore" + f].d.clone().premultiply(turn(...s["palm" + f])), 1));
      this.b["thigh" + f].d.copy(H.d); const foot = turn(o.lift * 420, o.yaw, 0), an = this.b["foot" + f].p0; const t = V(o.at.x, an.y + o.lift, o.at.z + an.z * .2);
      this.limb("thigh" + f, "shin" + f, "foot" + f, t, V(Math.sin(o.yaw * rad) * .9 + k * .10, 0, 1).normalize()); this.set("foot" + f, foot); }
    const pq = {}; for (const o of this.order) { const wq = o.d.clone().multiply(o.q0), u = o.up; o.wq = wq; if (u) { o.bone.quaternion.copy(this.b[u].wq).invert().multiply(wq); } else { o.bone.quaternion.copy(wq); o.bone.position.copy(o.p); o.bone.position.y -= GROUND; } o.m.compose(o.p, wq, V(1, 1, 1)); }
  }
}
