// Her hair moves as one mass. A few hidden chains run through it, each point with a length to keep and a shape to go back to,
// and the whole sculpt bends with them as a skin does with bones. It lags, swings past, lies on her back and on the stone, and
// can never come inside the glass, so it is never in her face.
import * as THREE from "three";
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
export class Mane {
  constructor(bones, head) { // bones named hair<chain>_<link>, children of the head
    this.head = head; const by = {}; for (const b of bones) { const m = /^hair(\d+)_(\d+)$/.exec(b.name); if (m) (by[m[1]] ??= [])[+m[2]] = b; }
    const inv = head.matrixWorld.clone().invert(); this.chains = Object.values(by).map((list) => { const rest = list.map((b) => b.getWorldPosition(V()).applyMatrix4(inv)), n = rest.length; rest.push(rest[n - 1].clone().multiplyScalar(2).sub(rest[n - 2]));
      return { list, rest, x: rest.map((p) => p.clone()), o: rest.map((p) => p.clone()), g: rest.map((p) => p.clone()), q0: list.map((b) => b.getWorldQuaternion(Q()).premultiply(head.getWorldQuaternion(Q()).invert())), len: rest.map((p, i) => i ? p.distanceTo(rest[i - 1]) : 0) }; }); this.live = false; }
  kick(v) { for (const c of this.chains) c.o.forEach((o, i) => i && o.addScaledVector(v, -i / c.o.length / 240)); } // a jolt, metres a second at the tips
  // balls: {a, b, r} capsules on her; planes: {n, d}: stay where dot(p, n) > d (below top, between z)
  step(dt, balls, planes, time, wind) {
    const M = this.head.matrixWorld, hq = this.head.getWorldQuaternion(Q()), S = 4, h = Math.min(dt, .034) / S, d = V(), t = V(), a = V(), was = this.was ??= M.clone(), wq = this.wq ??= hq.clone();
    if (!this.live) { was.copy(M); wq.copy(hq); } const p0 = V().setFromMatrixPosition(was), p1 = V().setFromMatrixPosition(M);
    if (!this.live) for (const c of this.chains) c.rest.forEach((r, i) => { c.x[i].copy(r).applyMatrix4(M); c.o[i].copy(c.x[i]); });
    for (let s = 1; s <= S; s++) { const u = s / S, q = wq.clone().slerp(hq, u), at = p0.clone().lerp(p1, u);
      this.chains.forEach((c, k) => { const { x, o, g, rest, len } = c, n = x.length; rest.forEach((r, i) => g[i].copy(r).applyQuaternion(q).add(at));
        for (let i = 1; i < n; i++) { const f = i / (n - 1); d.subVectors(x[i], o[i]).multiplyScalar(Math.exp(-h * 3.1)); o[i].copy(x[i]); const v = d.length() / h, air = Math.min(.3, 3 * v * h * f); x[i].addScaledVector(d, 1 - air); x[i].y += (v * v * f * .55 * (1 + Math.sin(time * 26 - i * 1.5 + k)) - 5.2 * f) * h * h; /* at a run the air holds it out behind her, and it ripples */ const w = Math.sin(time * 1.4 + k * 1.3 + i * .5) + .5 * Math.sin(time * 3.1 + k * 2.1); x[i].x += w * wind * f * h * h; x[i].z += w * wind * .5 * f * h * h; x[i].lerp(g[i], 1 - Math.exp(-h * (30 * (1 - f) ** 2 + 5.5))); }
        x[0].copy(g[0]); o[0].copy(g[0]);
        for (let it = 0; it < 3; it++) for (let i = 1; i < n; i++) { d.subVectors(x[i], x[i - 1]); const L = d.length() || 1e-6; x[i].addScaledVector(d, (len[i] - L) / L);
          for (const b of balls) { const pad = b.pad ?? .035; t.subVectors(b.b, b.a); const e = Math.max(0, Math.min(1, a.subVectors(x[i], b.a).dot(t) / (t.lengthSq() || 1))); a.copy(b.a).addScaledVector(t, e); d.subVectors(x[i], a); const l = d.length(), m = b.r + pad; if (l < m) { x[i].addScaledVector(d, (m - l) / (l || 1e-6)); o[i].lerp(x[i], .35); } }
          for (const p of planes) { const e = x[i].dot(p.n) - p.d - .035; if (e < 0 && (!p.top || x[i].y < p.top) && (!p.z || (x[i].z > p.z[0] && x[i].z < p.z[1]))) { x[i].addScaledVector(p.n, -e); o[i].lerp(x[i], .4); } } } }); }
    was.copy(M); wq.copy(hq); this.live = true; const iv = hq.clone().invert();
    for (const c of this.chains) { let up = hq.clone(); const turned = Q(); c.list.forEach((b, i) => { // each link turned from how it lay to how it lies
        const r = V().subVectors(c.rest[i + 1], c.rest[i]).normalize(), n = V().subVectors(c.x[i + 1], c.x[i]).applyQuaternion(iv).normalize(); turned.setFromUnitVectors(r, n); const w = turned.clone().multiply(c.q0[i]);
        const parent = i ? c.now[i - 1] : Q(); (c.now ??= [])[i] = w.clone(); b.quaternion.copy(parent.clone().invert().multiply(i ? w : hq.clone().multiply(w).premultiply(b.parent.getWorldQuaternion(Q()).invert()))); b.updateMatrixWorld(true); }); }
  }
}
