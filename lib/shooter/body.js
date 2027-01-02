// The stand-in: one body, not a doll of parts. Its shape is a handful of soft volumes melted into one another and
// skinned over sixteen bones, so a bend is one line from glove to boot. Forward is -z, her right is +x, metres.
import * as THREE from "three";
import { C } from "./palette.js";
import { paint } from "./paint.js";

const v = (x, y, z = 0) => new THREE.Vector3(x, y, z);
export const LEN = { upper: 0.22, fore: 0.21, thigh: 0.318, shin: 0.302 };
const S = 0.165, AX = 0.82, AY = -0.572;
const J = {
  pelvis: v(0, 0.74), spine: v(0, 0.86), chest: v(0, 1.0), head: v(0, 1.21),
  sh: (m) => v(m * S, 1.1), el: (m) => v(m * (S + AX * 0.22), 1.1 + AY * 0.22), wr: (m) => v(m * (S + AX * 0.43), 1.1 + AY * 0.43), hd: (m) => v(m * (S + AX * 0.5), 1.1 + AY * 0.5),
  hip: (m) => v(m * 0.095, 0.7), kn: (m) => v(m * 0.105, 0.382), an: (m) => v(m * 0.11, 0.08),
};
export const BONES = ["pelvis", "spine", "chest", "head", "upperL", "foreL", "handL", "upperR", "foreR", "handR", "thighL", "shinL", "footL", "thighR", "shinR", "footR"];
const ID = Object.fromEntries(BONES.map((b, i) => [b, i]));

function volumes() {
  const p = [];
  const cap = (bone, a, b, ra, rb, c, soft = 0) => p.push({ bone: ID[bone], a, d: b.clone().sub(a), ra, rb, c, soft });
  const ell = (bone, o, r, c, soft = 0) => p.push({ bone: ID[bone], o, r, c, soft });
  ell("pelvis", v(0, 0.735), v(0.155, 0.11, 0.122), C.suit, 0.25);
  cap("spine", v(0, 0.8), v(0, 0.92), 0.112, 0.112, C.suit, 0.2);
  ell("chest", v(0, 1.02), v(0.172, 0.15, 0.132), C.jacket, 0.35);
  cap("chest", v(0, 1.13), v(0, 1.185), 0.09, 0.082, C.jacket, 0.1);
  for (const [s, m] of [["L", -1], ["R", 1]]) {
    ell(`upper${s}`, J.sh(m).add(v(0, 0.004)), v(0.078, 0.074, 0.076), C.trim, 0.1);
    cap(`upper${s}`, J.sh(m), J.el(m), 0.064, 0.071, C.jacket, 0.8);
    cap(`fore${s}`, J.el(m), J.wr(m), 0.072, 0.06, C.jacket, 1);
    cap(`hand${s}`, J.wr(m), J.hd(m), 0.044, 0.05, C.glove);
    cap(`thigh${s}`, J.hip(m), J.kn(m), 0.096, 0.073, C.suit, 0.45);
    cap(`shin${s}`, J.kn(m), J.an(m), 0.07, 0.054, C.boot, 0.12);
    ell(`shin${s}`, J.kn(m).add(v(0, -0.03)), v(0.083, 0.03, 0.083), C.trim, 0.1);
    cap(`foot${s}`, J.an(m).add(v(0, -0.026, 0.045)), J.an(m).add(v(0, -0.034, -0.125)), 0.05, 0.048, C.boot);
  }
  return p;
}
const dist = (q, x, y, z) => {
  if (q.r) {
    const ax = (x - q.o.x) / q.r.x, ay = (y - q.o.y) / q.r.y, az = (z - q.o.z) / q.r.z;
    const k0 = Math.sqrt(ax * ax + ay * ay + az * az), bx = ax / q.r.x, by = ay / q.r.y, bz = az / q.r.z;
    const k1 = Math.sqrt(bx * bx + by * by + bz * bz);
    return k1 < 1e-6 ? -Math.min(q.r.x, q.r.y, q.r.z) : (k0 * (k0 - 1)) / k1;
  }
  const px = x - q.a.x, py = y - q.a.y, pz = z - q.a.z, d = q.d;
  const t = Math.min(1, Math.max(0, (px * d.x + py * d.y + pz * d.z) / (d.x * d.x + d.y * d.y + d.z * d.z)));
  return Math.hypot(px - d.x * t, py - d.y * t, pz - d.z * t) - (q.ra + (q.rb - q.ra) * t);
};
function field(p, x, y, z) {
  let f = 1e9;
  for (const q of p) {
    const d = dist(q, x, y, z), k = 0.032;
    if (d > f + k) continue;
    const h = Math.max(k - Math.abs(f - d), 0) / k;
    f = Math.min(f, d) - h * h * k * 0.25;
  }
  return f;
}

// naive surface nets over the field: one vertex a cell, a quad for every edge that crosses the skin
function skin(p) {
  const h = 0.0155, lo = [-0.68, 0.0, -0.24], n = [88, 84, 30];
  const at = (i, j, k) => i + n[0] * (j + n[1] * k);
  const F = new Float32Array(n[0] * n[1] * n[2]);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) F[at(i, j, k)] = field(p, lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const cell = new Int32Array(F.length).fill(-1), pos = [], idx = [];
  const E = [];
  for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) E.push([a, a | b]);
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    let x = 0, y = 0, z = 0, c = 0;
    for (const [a, b] of E) {
      const fa = F[at(i + (a & 1), j + ((a >> 1) & 1), k + (a >> 2))], fb = F[at(i + (b & 1), j + ((b >> 1) & 1), k + (b >> 2))];
      if (fa < 0 === fb < 0) continue;
      const t = fa / (fa - fb);
      x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
      c++;
    }
    if (!c) continue;
    cell[at(i, j, k)] = pos.length / 3;
    pos.push(lo[0] + (i + x / c) * h, lo[1] + (j + y / c) * h, lo[2] + (k + z / c) * h);
  }
  const quad = (a, b, c, d, flip) => (flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d));
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const s = F[at(i, j, k)] < 0;
    if (s !== F[at(i + 1, j, k)] < 0) quad(cell[at(i, j - 1, k - 1)], cell[at(i, j, k - 1)], cell[at(i, j, k)], cell[at(i, j - 1, k)], !s);
    if (s !== F[at(i, j + 1, k)] < 0) quad(cell[at(i - 1, j, k - 1)], cell[at(i - 1, j, k)], cell[at(i, j, k)], cell[at(i, j, k - 1)], !s);
    if (s !== F[at(i, j, k + 1)] < 0) quad(cell[at(i - 1, j - 1, k)], cell[at(i, j - 1, k)], cell[at(i, j, k)], cell[at(i - 1, j, k)], !s);
  }
  return { pos, idx };
}

export function bodyGeometry() {
  const p = volumes(), { pos, idx } = skin(p), n = pos.length / 3;
  const nor = new Float32Array(n * 3), col = new Float32Array(n * 3), soft = new Float32Array(n), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  const c = new THREE.Color(), e = 0.004;
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    const g = v(field(p, x + e, y, z) - field(p, x - e, y, z), field(p, x, y + e, z) - field(p, x, y - e, z), field(p, x, y, z + e) - field(p, x, y, z - e)).normalize();
    nor.set([g.x, g.y, g.z], i * 3);
    let best = 1e9, top = null;
    const w = new Float32Array(BONES.length).fill(1e9);
    for (const q of p) { const d = dist(q, x, y, z); if (d < best) { best = d; top = q; } w[q.bone] = Math.min(w[q.bone], d); }
    c.set(top.c); col.set([c.r, c.g, c.b], i * 3);
    let s = 0, ss = 0;
    for (const q of p) { const k = Math.exp(-(dist(q, x, y, z) - best) / 0.03); s += k; ss += k * q.soft; }
    soft[i] = ss / s;
    const four = [...w].map((d, b) => [Math.exp(-(d - best) / 0.022), b]).sort((a, b) => b[0] - a[0]).slice(0, 4);
    const sum = four.reduce((a, b) => a + b[0], 0);
    four.forEach(([k, b], j) => { si[i * 4 + j] = b; sw[i * 4 + j] = k / sum; });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setAttribute("aSoft", new THREE.BufferAttribute(soft, 1));
  geo.setAttribute("skinIndex", new THREE.BufferAttribute(si, 4));
  geo.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4));
  geo.setIndex(idx);
  return geo;
}

/* ---------- the rig: a pose (numbers) to sixteen frames, both limbs solved ---------- */
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
function along(out, a, b, back) { // a bone from a to b; `back` is the side its joint does not bend to
  Y.subVectors(a, b).normalize();
  X.crossVectors(Y, back).normalize();
  Z.crossVectors(X, Y);
  return out.makeBasis(X, Y, Z).setPosition(a);
}
const D = new THREE.Vector3(), P = new THREE.Vector3();
function reach(mid, a, t, l1, l2, pole) { // two bones to a target; pulls the target in when it is out of reach
  D.subVectors(t, a);
  let d = D.length();
  const max = (l1 + l2) * 0.995;
  D.divideScalar(d || 1);
  if (d > max) { d = max; t.copy(a).addScaledVector(D, d); }
  d = Math.max(d, 0.09);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  P.copy(pole).addScaledVector(D, -pole.dot(D)).normalize();
  return mid.copy(a).addScaledVector(D, x).addScaledVector(P, h);
}

export class Rig {
  constructor() {
    this.m = BONES.map(() => new THREE.Matrix4()); // live frames, in her own space
    this.gun = new THREE.Matrix4();
    this.q = { p: new THREE.Quaternion(), s: new THREE.Quaternion(), c: new THREE.Quaternion(), h: new THREE.Quaternion() };
    this.at = { pelvis: v(0, 0), spine: v(0, 0), chest: v(0, 0), head: v(0, 0) };
    this.e = new THREE.Euler(0, 0, 0, "YXZ");
    this.t = Array.from({ length: 10 }, () => new THREE.Vector3());
  }
  quat(q, yaw, pitch, roll) { return q.setFromEuler(this.e.set(pitch, yaw, roll)); }
  pose(o) {
    const { q, at, m, t } = this, one = new THREE.Vector3(1, 1, 1);
    this.quat(q.p, o.pyaw, o.ppit, o.prol); this.quat(q.c, o.cyaw, o.cpit, o.crol); this.quat(q.h, o.hyaw, o.hpit, o.hrol);
    q.s.slerpQuaternions(q.p, q.c, 0.5);
    at.pelvis.set(o.px, o.py, o.pz);
    at.spine.set(0, 0.12, 0).applyQuaternion(q.p).add(at.pelvis);
    at.chest.set(0, 0.14, 0).applyQuaternion(q.s).add(at.spine);
    at.head.set(0, 0.21, 0).applyQuaternion(q.c).add(at.chest);
    m[0].compose(at.pelvis, q.p, one); m[1].compose(at.spine, q.s, one); m[2].compose(at.chest, q.c, one); m[3].compose(at.head, q.h, one);
    // the gun, then the hands on it
    const gq = this.quat(new THREE.Quaternion(), o.gyaw, o.gpit, o.grol), gp = new THREE.Vector3(o.gx, o.gy, o.gz);
    const hr = t[0].copy(gp), hl = t[1].set(-0.012, 0.012, -0.17).applyQuaternion(gq).add(gp).lerp(t[2].set(o.lx, o.ly, o.lz), 1 - Math.min(1, Math.max(0, o.lh)));
    for (const [i, s, hand] of [[4, -1, hl], [7, 1, hr]]) {
      const sh = t[3].set(s * S, 0.1, 0).applyQuaternion(q.c).add(at.chest);
      const pole = t[4].set(s * 0.75, -0.8, 0.35).applyQuaternion(q.c);
      const mid = reach(t[5], sh, hand, LEN.upper, LEN.fore, pole), back = t[6].copy(pole).negate();
      along(m[i], sh, mid, this.backOf(back, s)); along(m[i + 1], mid, hand, this.backOf(back, s));
      const tip = s > 0 || o.lh > 0.5 ? t[7].set(0, 0.25, -1).applyQuaternion(gq) : t[7].subVectors(hand, mid);
      along(m[i + 2], hand, t[8].copy(hand).add(tip), this.backOf(back, s));
    }
    this.gun.compose(hr, gq, one);
    for (const [i, s, k] of [[10, -1, "l"], [13, 1, "r"]]) {
      const hip = t[3].set(s * 0.095, -0.04, 0).applyQuaternion(q.p).add(at.pelvis), foot = t[0].set(o[`f${k}x`], o[`f${k}y`], o[`f${k}z`]);
      const fq = this.quat(new THREE.Quaternion(), o[`f${k}w`], o[`f${k}p`], 0), fwd = t[4].set(s * 0.12, 0.12, -1).applyQuaternion(this.quat(new THREE.Quaternion(), o[`f${k}w`], 0, 0));
      const mid = reach(t[5], hip, foot, LEN.thigh, LEN.shin, fwd), back = t[6].copy(fwd).negate();
      along(m[i], hip, mid, back); along(m[i + 1], mid, foot, back);
      m[i + 2].compose(foot, fq, one);
    }
  }
  backOf(b, s) { return this._b ? this._b.copy(b) : (this._b = b.clone()); }
}
// the bind frames use the same maths as the pose, so a bone at rest is the bone it was built on
function bind() {
  const m = BONES.map(() => new THREE.Matrix4()), back = v(0, 0, 1);
  m[0].setPosition(J.pelvis); m[1].setPosition(J.spine); m[2].setPosition(J.chest); m[3].setPosition(J.head);
  for (const [i, s] of [[4, -1], [7, 1]]) {
    const b = v(-s * 0.75, 0.8, -0.35);
    along(m[i], J.sh(s), J.el(s), b); along(m[i + 1], J.el(s), J.wr(s), b); along(m[i + 2], J.wr(s), J.hd(s), b);
  }
  for (const [i, s] of [[10, -1], [13, 1]]) { along(m[i], J.hip(s), J.kn(s), back); along(m[i + 1], J.kn(s), J.an(s), back); m[i + 2].setPosition(J.an(s)); }
  return m;
}

export function buildBody() {
  const root = new THREE.Group();
  const bones = BONES.map((n) => { const b = new THREE.Bone(); b.name = n; b.matrixAutoUpdate = false; root.add(b); return b; });
  bind().forEach((m, i) => bones[i].matrix.copy(m));
  root.updateMatrixWorld(true);
  const mesh = new THREE.SkinnedMesh(bodyGeometry(), paint({ vertexColors: true, soft: true, scale: 1.4, rim: 1 }));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  root.add(mesh);
  mesh.bind(new THREE.Skeleton(bones));
  return { root, bones, mesh };
}

const solid = (geo, color, o = {}) => { const m = new THREE.Mesh(geo, paint({ color, scale: 1.4, ...o })); m.castShadow = true; m.receiveShadow = true; return m; };

// hard things keep their size when she squashes: the helmet rides her head, it is never scaled with her
export function buildHelmet() {
  const g = new THREE.Group(), c = v(0, 0.155, 0.012), R = 0.212;
  // the shell, open at the face: a sphere with a window cut from it
  const shell = new THREE.SphereGeometry(R, 48, 32), p = shell.attributes.position, keep = [];
  const open = (i) => { const x = p.getX(i) / R, y = p.getY(i) / R, z = p.getZ(i) / R; return z < -0.18 && y < 0.42 && y > -0.95 && Math.abs(x) < 0.86; };
  const ix = shell.index.array;
  for (let i = 0; i < ix.length; i += 3) if (!(open(ix[i]) && open(ix[i + 1]) && open(ix[i + 2])) && p.getY(ix[i]) / R > -0.72) keep.push(ix[i], ix[i + 1], ix[i + 2]);
  shell.setIndex(keep);
  const s = solid(shell, C.helmet, { side: THREE.DoubleSide }); s.position.copy(c); g.add(s);
  const face = solid(new THREE.SphereGeometry(0.15, 28, 20), C.jacket); face.position.set(0, 0.13, -0.022); face.scale.set(0.98, 1.06, 0.98); g.add(face);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 32, 24), new THREE.MeshBasicMaterial({ color: C.glass, transparent: true, opacity: 0.2, depthWrite: false }));
  glass.position.copy(c); g.add(glass);
  for (const m of [-1, 1]) {
    const ear = solid(new THREE.CylinderGeometry(0.056, 0.066, 0.034, 22), C.trim); ear.rotation.z = Math.PI / 2; ear.position.set(m * (R + 0.004), 0.16, 0.02); g.add(ear);
    const dot = solid(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 16), C.gunDark); dot.rotation.z = Math.PI / 2; dot.position.set(m * (R + 0.012), 0.16, 0.02); g.add(dot);
  }
  const rim = solid(new THREE.TorusGeometry(R * 0.72, 0.022, 10, 40), C.trim); rim.rotation.x = Math.PI / 2; rim.position.set(0, 0.155 - R * 0.7, 0.012); g.add(rim);
  g.matrixAutoUpdate = false;
  return g;
}

export function buildGun() { // a chunky toy blaster; its grip is the origin, its muzzle at -z
  const g = new THREE.Group();
  const box = (w, h, d, x, y, z, c) => { const m = solid(new THREE.BoxGeometry(w, h, d), c); m.position.set(x, y, z); g.add(m); };
  const tube = (a, b, l, y, z, c) => { const m = solid(new THREE.CylinderGeometry(a, b, l, 18), c); m.rotation.x = Math.PI / 2; m.position.set(0, y, z); g.add(m); };
  box(0.034, 0.1, 0.05, 0, -0.02, 0.012, C.gunDark);
  box(0.066, 0.086, 0.25, 0, 0.066, -0.05, C.gun);
  tube(0.036, 0.042, 0.2, 0.07, -0.25, C.gunDark);
  tube(0.052, 0.052, 0.05, 0.07, -0.33, C.gun);
  tube(0.046, 0.046, 0.07, 0.125, -0.05, C.gunDark);
  box(0.05, 0.05, 0.11, 0, 0.05, 0.12, C.gunDark);
  g.matrixAutoUpdate = false;
  return g;
}
export const MUZZLE = v(0, 0.07, -0.37);
