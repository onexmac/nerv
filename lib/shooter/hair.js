// Hair as film does it: tapered locks grown along guide strands. Each strand is a chain of points with a length it keeps, a
// shape it remembers (straight at the root, a loose wave at the end) and less and less will to hold it toward the tip.
// It hangs, lags, swings past, slides over her neck, back and shoulders, and flattens on the wall. No cloth solver.
import * as THREE from "three";
const V = () => new THREE.Vector3(), rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const N = 13, RINGS = 25, SIDES = 9;
export class Hair {
  // rows of roots round the back of the head, in head space (metres of her: 1 = her height)
  constructor(material, { S = 1, seed = 11 } = {}) {
    const r = rnd(seed); this.S = S; this.locks = [];
    const rows = [[19, 1.62, .074, -.074, .200, .027], [17, 1.42, .062, -.066, .205, .029], [13, 1.10, .046, -.060, .190, .030], [15, 1.66, .076, -.076, .185, .013]];
    rows.forEach(([n, span, rad, y, len, w], row) => { for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) * 2 - 1 : 0, a = t * span + (r() - .5) * .10, side = Math.abs(t);
      const L = len * (1 - .16 * side + (r() - .5) * .14) * S, out = V().set(Math.sin(a), 0, -Math.cos(a));
      const root = V().set(out.x * rad * 1.05, y, out.z * rad).multiplyScalar(S), wave = (.85 + r() * .5) * (r() > .5 ? 1 : .8), ph = r() * .9 - .45 + (t > 0 ? 0 : .2);
      const rest = []; let p = root.clone(), dir = V().set(out.x * .30, -1, out.z * .34).normalize();
      for (let k = 0; k < N; k++) { rest.push(p.clone()); const f = k / (N - 1), bend = Math.sin(f * 6.4 + ph) * 1.05 * wave * f; const d = dir.clone(); d.addScaledVector(out, bend); d.x += Math.sign(t || 1) * .10 * f; d.normalize(); p.addScaledVector(d, L / (N - 1)); }
      this.locks.push({ rest, seg: L / (N - 1), w: w * S * (.86 + r() * .3), out, tone: .86 + r() * .26 + (row === 0 ? .04 : -.10), x: rest.map(V), o: rest.map(V), g: rest.map(V), row });
    } });
    const L = this.locks.length, nv = L * RINGS * SIDES; this.pos = new Float32Array(nv * 3); this.nor = new Float32Array(nv * 3);
    const col = new Float32Array(nv * 4), rp = new Float32Array(nv * 3), ix = [], c0 = new THREE.Color().setRGB(.46, .27, .175), c1 = new THREE.Color().setRGB(.66, .41, .27);
    this.locks.forEach((l, i) => { for (let k = 0; k < RINGS; k++) for (let j = 0; j < SIDES; j++) {
      const v = (i * RINGS + k) * SIDES + j, f = k / (RINGS - 1), c = c0.clone().lerp(c1, f * .8), st = l.tone * (1 + .10 * Math.sin(j * 2.4 + i * 1.7) + .05 * Math.sin(j * 5.1 + f * 3)); col.set([Math.min(1, c.r * st), Math.min(1, c.g * st), Math.min(1, c.b * st), 0], v * 4); rp.set([i * .37 + j * .02, f * .5, j * .05], v * 3);
      if (k < RINGS - 1) { const a = v, b = (i * RINGS + k) * SIDES + (j + 1) % SIDES; ix.push(a, b, a + SIDES, b, b + SIDES, a + SIDES); } } });
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(this.nor, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 4)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(nv * 2), 2)); g.setIndex(ix);
    this.mesh = new THREE.Mesh(g, material); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.live = false;
  }
  // head: its world matrix (rotation and place). balls: [{a, b, r}] capsules in world space. wall: {n, d}: keep dot(p, n) > d
  step(dt, head, balls, wall, time, wind = 1) {
    const sub = 5, h = Math.min(dt, .034) / sub, d = V(), q = V(), t = V(), g = -9.2 * this.S * .55;
    this.hq = new THREE.Quaternion().setFromRotationMatrix(head);
    for (const l of this.locks) { l.rest.forEach((r, i) => { l.g[i].copy(r).applyMatrix4(head); if (!this.live) { l.x[i].copy(l.g[i]); l.o[i].copy(l.g[i]); } }); l.r0 ??= l.g[0].clone(); l.r1 ??= l.g[1].clone(); }
    for (let s = 1; s <= sub; s++) for (const l of this.locks) {
      const { x, o, seg } = l, a = s / sub;
      const root = t.lerpVectors(l.r0, l.g[0], a).clone(), second = t.lerpVectors(l.r1, l.g[1], a).clone();
      for (let i = 2; i < N; i++) { const f = i / (N - 1); d.subVectors(x[i], o[i]).multiplyScalar(Math.exp(-h * (2.3 - f * .7))); o[i].copy(x[i]); x[i].add(d); x[i].y += g * h * h;
        const gust = (Math.sin(time * 1.25 + root.x * 5 + i * .35) + .5 * Math.sin(time * 2.7 + i * .6 + l.w * 90)) * .16 * wind * f * this.S; x[i].x += gust * h * h * 4; x[i].z += gust * h * h * 2; }
      x[0].copy(root); x[1].copy(second); o[0].copy(root); o[1].copy(second);
      for (let it = 0; it < 3; it++) {
        for (let i = 2; i < N; i++) { // the shape it remembers, turned the way its own root part now points
          const f = i / (N - 1); d.subVectors(l.rest[i], l.rest[i - 1]).applyQuaternion(this.hq);
          t.subVectors(x[i - 1], x[i - 2]).normalize(); const R = Hair.Q.setFromUnitVectors(q.subVectors(l.rest[i - 1], l.rest[i - 2]).applyQuaternion(this.hq).normalize(), t);
          q.copy(d).applyQuaternion(R).multiplyScalar(.72).addScaledVector(d, .28).add(x[i - 1]); x[i].lerp(q, (.17 * (1 - f) ** 1.3 + .045)); }
        for (let i = 2; i < N; i++) { d.subVectors(x[i], x[i - 1]); const L = d.length() || 1e-6; d.multiplyScalar((L - seg) / L); x[i].addScaledVector(d, i === 2 ? -1 : -.72); if (i > 2) x[i - 1].addScaledVector(d, .28); }
        for (let i = 2; i < N; i++) { const pad = l.w * .32 * (1 - i / N * .5);
          for (const b of balls) { t.subVectors(b.b, b.a); const k = Math.max(0, Math.min(1, d.subVectors(x[i], b.a).dot(t) / (t.lengthSq() || 1))); d.subVectors(x[i], q.copy(b.a).addScaledVector(t, k)); const L = d.length(), m = b.r + pad; if (L < m) { x[i].addScaledVector(d, (m - L) / (L || 1e-6)); o[i].lerp(x[i], .12); } }
          if (wall) { const e = x[i].dot(wall.n) - wall.d - pad * .5; if (e < 0) { x[i].addScaledVector(wall.n, -e); o[i].lerp(x[i], .3); } } }
      }
    }
    for (const l of this.locks) { l.r0.copy(l.g[0]); l.r1.copy(l.g[1]); }
    this.live = true; this.draw(head);
  }
  draw(head) { // a flat, tapered tube on a smooth curve through each strand; its normals lean on the whole mass so light falls in big shapes
    const c = V().set(0, -.02 * this.S, .03 * this.S).applyMatrix4(head), P = V(), T = V(), X = V(), Y = V(), n = V(), m = V(), a = V(), b = V();
    this.locks.forEach((l, i) => { const x = l.x; X.copy(l.out).applyQuaternion(this.hq);
      for (let k = 0; k < RINGS; k++) { const f = k / (RINGS - 1), s = f * (N - 1), j = Math.min(N - 2, s | 0), u = s - j, p0 = x[Math.max(0, j - 1)], p1 = x[j], p2 = x[j + 1], p3 = x[Math.min(N - 1, j + 2)];
        for (const e of ["x", "y", "z"]) { const A = 2 * p1[e], B = p2[e] - p0[e], C = 2 * p0[e] - 5 * p1[e] + 4 * p2[e] - p3[e], D = -p0[e] + 3 * p1[e] - 3 * p2[e] + p3[e]; P[e] = .5 * (A + B * u + C * u * u + D * u * u * u); T[e] = B + 2 * C * u + 3 * D * u * u; }
        T.normalize(); X.addScaledVector(T, -X.dot(T)).normalize(); Y.crossVectors(T, X);
        const w = l.w * Math.min(1, .55 + f * 2.2) * (f < .55 ? 1 : Math.cos((f - .55) / .45 * Math.PI / 2) ** .85) + 1e-5; m.subVectors(P, c); m.y *= .25; m.normalize();
        for (let q = 0; q < SIDES; q++) { const an = q / SIDES * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an), v = ((i * RINGS + k) * SIDES + q) * 3; a.copy(X).multiplyScalar(ca * w * .34).addScaledVector(Y, sa * w * .62);
          n.copy(X).multiplyScalar(ca).addScaledVector(Y, sa * .55).normalize().multiplyScalar(.55).add(m).normalize(); this.pos[v] = P.x + a.x; this.pos[v + 1] = P.y + a.y; this.pos[v + 2] = P.z + a.z; this.nor[v] = n.x; this.nor[v + 1] = n.y; this.nor[v + 2] = n.z; } } });
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
}
Hair.Q = new THREE.Quaternion();
