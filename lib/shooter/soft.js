// Soft mesh: a few hundred points carry the drawn mesh. Each point is a real mass with its own speed; it is pulled
// toward its place in the piece (hard where it is worn, weak where it hangs loose) and tied to its neighbours, so
// cloth and hair lag, swing past and settle when she turns. The drawn mesh follows its four nearest points on the GPU.
import * as THREE from "three";
export const FEEL = { stiff: [70, .93], natural: [16, .955], loose: [6, .972] };
// goal(i, out): where point i belongs in the world, for a mesh that a skeleton moves; wall: {n, d} it may not cross
export function soften(mesh, loose, count = 420, { goal: place = null, wall = null } = {}) {
  const geo = mesh.geometry, P = geo.attributes.position, n = P.count, pick = [0], far = new Float32Array(n).fill(1e9);
  const at = (i, o) => o.fromBufferAttribute(P, i), a = new THREE.Vector3(), b = new THREE.Vector3();
  while (pick.length < Math.min(count, n)) { // farthest point sampling: even cover
    at(pick[pick.length - 1], a); let best = 0, bd = -1;
    for (let i = 0; i < n; i++) { const d = a.distanceToSquared(at(i, b)); if (d < far[i]) far[i] = d; if (far[i] > bd) { bd = far[i]; best = i; } }
    pick.push(best);
  }
  const N = pick.length, rest = pick.map((i) => new THREE.Vector3().fromBufferAttribute(P, i)), k = rest.map((r) => loose(r));
  const near = (p, m) => { const h = []; for (let j = 0; j < N; j++) { const d = p.distanceToSquared(rest[j]); if (h.length < m || d < h[h.length - 1][0]) { h.push([d, j]); h.sort((x, y) => x[0] - y[0]); if (h.length > m) h.pop(); } } return h; };
  const ties = [], seen = new Set(), hold = new Int16Array(N).fill(-1);
  for (let i = 0; i < N; i++) { let bk = k[i]; for (const [d, j] of near(rest[i], 9)) if (j !== i) {
    const key = i < j ? i * 4096 + j : j * 4096 + i; if (!seen.has(key)) { seen.add(key); ties.push([i, j, Math.sqrt(d)]); }
    if (k[j] < bk) { bk = k[j]; hold[i] = j; } } }
  const id = new Float32Array(n * 4), wt = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const h = near(at(i, a), 4), r = h[3][0] * 1.05 + 1e-9; let s = 0; const w = h.map(([d]) => { const q = (1 - d / r) ** 2 + 1e-4; s += q; return q; });
    for (let e = 0; e < 4; e++) { id[i * 4 + e] = h[e][1]; wt[i * 4 + e] = w[e] / s; } }
  geo.setAttribute("aId", new THREE.BufferAttribute(id, 4)); geo.setAttribute("aWt", new THREE.BufferAttribute(wt, 4));
  const data = new Float32Array(N * 8), tex = new THREE.DataTexture(data, N, 2, THREE.RGBAFormat, THREE.FloatType);
  const u = { uSoft: { value: tex }, uSoftN: { value: N } };
  const head = `uniform sampler2D uSoft; uniform float uSoftN; attribute vec4 aId, aWt; vec3 gD; vec4 gQ;
    void softRead(){ gD = vec3(0.); gQ = vec4(0.); for(int e=0;e<4;e++){ gD += texelFetch(uSoft, ivec2(int(aId[e]),0),0).xyz*aWt[e]; gQ += texelFetch(uSoft, ivec2(int(aId[e]),1),0)*aWt[e]; } gQ = normalize(gQ); }
    vec3 softTurn(vec3 v){ return v + 2.*cross(gQ.xyz, cross(gQ.xyz, v) + gQ.w*v); }\n`;
  const patch = (m, lit) => { const was = m.onBeforeCompile, key = m.customProgramCacheKey?.() ?? ""; m.onBeforeCompile = (s, r) => { was?.call(m, s, r); Object.assign(s.uniforms, u);
      s.vertexShader = head + s.vertexShader.replace("#include <begin_vertex>", `${lit ? "" : "softRead();"}\n#include <begin_vertex>\n transformed += gD;`);
      if (place) { s.vertexShader = s.vertexShader.replace("transformed += gD;", "").replace("#include <skinning_vertex>", "#include <skinning_vertex>\n transformed += gD;"); }
      if (lit) s.vertexShader = s.vertexShader.replace("#include <beginnormal_vertex>", "softRead();\n#include <beginnormal_vertex>\n objectNormal = softTurn(objectNormal);"); };
    m.customProgramCacheKey = () => key + "soft" + lit; };
  patch(mesh.material, true); mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); patch(mesh.customDepthMaterial, false);
  mesh.frustumCulled = false;
  const x = rest.map(() => new THREE.Vector3()), o = rest.map(() => new THREE.Vector3()), goal = rest.map(() => new THREE.Vector3());
  let live = false; const inv = new THREE.Matrix4(), q = new THREE.Quaternion(), d = new THREE.Vector3(), rd = new THREE.Vector3(), cd = new THREE.Vector3(), S = 4;
  return { picks: pick, reset() { live = false; }, lag: () => { let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, x[i].distanceTo(goal[i])); return m; }, step(dt, feel, time, still) {
    mesh.updateWorldMatrix(true, false); const M = mesh.matrixWorld, sc = mesh.getWorldScale(a).x, [K, keep] = FEEL[feel], h = Math.min(dt, .033) / S, damp = keep ** (h * 60 * 1.6);
    const put = (r, i) => (place ? place(i, new THREE.Vector3()) : r.clone().applyMatrix4(M));
    if (!live) { rest.forEach((r, i) => { x[i].copy(put(r, i)); o[i].copy(x[i]); goal[i].copy(x[i]); }); live = true; }
    const from = goal.map((g) => g.clone()), to = rest.map(put);
    const len = place ? ties.map(([i, j]) => to[i].distanceTo(to[j])) : null; // on a body that bends, the length is the pose's
    for (let s = 1; s <= S; s++) {
      for (let i = 0; i < N; i++) { goal[i].lerpVectors(from[i], to[i], s / S); const l = k[i];
        if (l < .02) { o[i].copy(x[i]); x[i].copy(goal[i]); continue; }
        d.subVectors(x[i], o[i]).multiplyScalar(damp); o[i].copy(x[i]); x[i].add(d);
        const gust = still ? 0 : Math.sin(time * 1.7 + goal[i].x * 3 + goal[i].y * 2) * .22 * l; x[i].x += gust * h * h * 6; // the wind
        x[i].lerp(goal[i], 1 - Math.exp(-K * h * h * (1 + 26 * (1 - l) ** 2) * 6)); }
      for (let t = 0; t < 3; t++) for (let e = 0; e < ties.length; e++) { const [i, j, R0] = ties[e], L0 = len ? len[e] / sc : R0; d.subVectors(x[j], x[i]); const L = d.length() || 1e-6, wi = k[i] < .02 ? 0 : 1, wj = k[j] < .02 ? 0 : 1; if (!(wi + wj)) continue;
        d.multiplyScalar((L - L0 * sc) / L / (wi + wj) * .8); if (wi) x[i].add(d); if (wj) x[j].sub(d); }
      if (wall) for (const p of x) { const e = p.dot(wall.n) - wall.d; if (e < 0) p.addScaledVector(wall.n, -e); }
    }
    inv.copy(M).invert();
    const loc = x.map((p) => p.clone().applyMatrix4(inv)), base = place ? goal.map((p) => p.clone().applyMatrix4(inv)) : rest;
    for (let i = 0; i < N; i++) { d.subVectors(loc[i], base[i]); if (place) d.multiplyScalar(Math.min(1, k[i] * 3)); data.set([d.x, d.y, d.z, 0], i * 4);
      const j = hold[i]; if (j < 0) q.identity(); else q.setFromUnitVectors(rd.subVectors(base[i], base[j]).normalize(), cd.subVectors(loc[i], loc[j]).normalize());
      data.set([q.x, q.y, q.z, q.w], (N + i) * 4); }
    tex.needsUpdate = true;
  } };
}
