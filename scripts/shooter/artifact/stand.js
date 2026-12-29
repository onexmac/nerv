// The first live scene: she stands ready; a tap puts her back against the wall; a tap brings her back.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { paint, U } from "../../../lib/shooter/paint.js";
import { soften } from "../../../lib/shooter/soft.js";
import { Hair } from "../../../lib/shooter/hair.js";
import { Stance, WALL, GROUND, LEAN } from "../../../lib/shooter/stance.js";
const SKY = .13, S = 1.7, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), el = document.getElementById("stage"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const r = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: "high-performance" }); r.shadowMap.enabled = true;
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, 1, .1, 120), sun = new THREE.DirectionalLight(0xffffff, 3);
sun.position.set(-3.2, 4.4, 4.2); sun.target.position.set(0, .8, -.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -2.1, right: 2.1, top: 2.1, bottom: -2.1, near: .5, far: 14 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .018; sc.add(sun, sun.target);
const c3 = (u, h) => u.value.set(h); c3(U.uShadeC, 0x7f86c6); c3(U.uSunC, 0xfff0d6); c3(U.uRimC, 0xffe0b0); c3(U.uBounceC, 0xa7b2dc); c3(U.uMistC, 0xaebfe0); c3(U.uMistLowC, 0xd9cfd6); c3(U.uMistSunC, 0xffe7bf);
// ---- the place: sand, the wall she uses, a few blocks, and the painted distance
const tex = new THREE.TextureLoader(), far = tex.load("far.jpg"); far.colorSpace = THREE.SRGBColorSpace;
far.wrapS = THREE.MirroredRepeatWrapping; far.repeat.set(-12, 1); sc.background = new THREE.Color(0x86a9e0);
const sky = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 24, 64, 1, true), new THREE.MeshBasicMaterial({ map: far, depthWrite: false, side: THREE.BackSide })); sky.position.y = 9.4; sky.rotation.y = SKY; sky.renderOrder = -1; sc.add(sky);
let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function stone(w, h, d, color, chip = .02) { // a block with soft worn edges
  const g = new THREE.BoxGeometry(w, h, d, Math.ceil(w * 9) + 2, Math.ceil(h * 9) + 2, Math.ceil(d * 9) + 2), p = g.attributes.position, v = V(), b = .035;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const q = V(Math.max(0, Math.abs(v.x) - (w / 2 - b)), Math.max(0, Math.abs(v.y) - (h / 2 - b)), Math.max(0, Math.abs(v.z) - (d / 2 - b))), L = q.length(), m = L > b ? b / L : 1;
    const n = (Math.sin(v.x * 9 + v.y * 7) + Math.sin(v.y * 13 - v.z * 5 + 2) + Math.sin(v.x * 21 + v.z * 17)) * chip * .33 * (L > 0 ? 1 : 0);
    const e = (a, q, m) => Math.sign(a) * (Math.abs(a) - q * (1 - m) - (q > 0 ? Math.abs(n) : 0)); p.setXYZ(i, e(v.x, q.x, m), e(v.y, q.y, m), e(v.z, q.z, m)); }
  g.computeVertexNormals(); const o = new THREE.Mesh(g, paint({ color, scale: .8, brush: 1, rim: .55 })); o.castShadow = o.receiveShadow = true; sc.add(o); return o;
}
const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), paint({ color: 0xdcc29a, scale: .32, brush: 1.1, rim: 0 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; sc.add(ground);
const wz = -WALL * S, face = [[-1.02, .52, 1.5, 1.04, 0xd3b48c], [.24, .52, 1.0, 1.04, 0xcdac85], [-1.25, 1.46, 1.04, .82, 0xd8bb94], [-.06, 1.46, 1.32, .82, 0xd1b189], [-.9, 2.2, 1.5, .62, 0xcfae88], [.18, 2.14, .62, .5, 0xd6b991]];
for (const [x, y, w, h, c] of face) stone(w - .012, h - .012, .62, c).position.set(x + .1, y, wz - .31);
for (const [x, y, z, w, h, d, a] of [[1.75, .2, -2.3, .9, .4, .7, .4], [2.5, .55, -5.2, 1.6, 1.1, 1.2, -.2], [-2.3, .14, .5, .5, .28, .42, .7], [1.05, .07, .35, .2, .14, .17, .3], [1.24, .045, .16, .12, .09, .1, 1], [4.4, 1.2, -9, 2.4, 2.4, 2, .3], [1.3, .9, -8.5, 1.5, 1.8, 1.4, .1]]) { const o = stone(w, h, d, 0xcfae86); o.position.set(x, y - .02, z); o.rotation.y = a; }
// ---- her
const group = new THREE.Group(); group.scale.setScalar(S); group.position.y = GROUND * S; sc.add(group);
const blink = { value: 0 }, skinTex = tex.load("her.jpg"); skinTex.colorSpace = THREE.SRGBColorSpace; skinTex.flipY = false; skinTex.anisotropy = 8;
const mat = paint({ map: skinTex, vertexColors: true, scale: 2.2, brush: .55, rim: .8, side: THREE.DoubleSide, her: blink });
const glassMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide, vertexShader: "varying vec3 n, v, o; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); o = normal; gl_Position = projectionMatrix * p; }",
  fragmentShader: "varying vec3 n, v, o; void main(){ float f = pow(1. - abs(dot(normalize(n), v)), 3.2); vec3 q = normalize(n); float a = q.x * .8 + q.y * .6; float s = smoothstep(.02,.0,abs(length(q.xy - vec2(.12,-.02)) - .74) - .035) * smoothstep(-.35,-.55,q.x) * smoothstep(-.35,.0,q.y); float s2 = smoothstep(.1,.07,length((q.xy - vec2(-.5,.52)) * vec2(1.,1.7))); gl_FragColor = vec4(mix(vec3(.86,.93,1.), vec3(1.), s + s2), clamp(f * .62 + .035 + s * .5 + s2 * .6, 0., .85)); \n#include <colorspace_fragment>\n}" });
let mid = 0, her = null, last = 0, clock = 0, shake = 0; const headM = new THREE.Matrix4(), unit = new THREE.Matrix4(), HEAD = V(-.0073, .3863 + GROUND, -.003);
new GLTFLoader().load("her.glb", (o) => {
  const bones = [], meshes = []; o.scene.traverse((x) => { if (x.isBone) bones.push(x); if (x.isSkinnedMesh) meshes.push(x); }); group.add(o.scene); group.updateMatrixWorld(true);
  const st = new Stance(bones); st.feel(meshes.filter((m) => m.name !== "glass")); const hairs = new Hair(paint({ map: skinTex, vertexColors: true, side: THREE.DoubleSide, scale: 3, brush: .6, rim: .5, her: { value: 0 } }), { S }); sc.add(hairs.mesh); let glass, cloth = [];
  for (const m of meshes) { m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
    if (m.name === "glass") { const g = m.geometry.clone(); g.translate(0, GROUND, 0); glass = new THREE.Mesh(g, glassMat); glass.matrixAutoUpdate = false; glass.renderOrder = 5; sc.add(glass); m.visible = false; continue; }
    m.material = m.name === "face" ? paint({ map: skinTex, vertexColors: true, scale: 2.2, brush: .35, rim: .22, side: THREE.DoubleSide, her: blink }) : m.name === "body" ? mat.clone() : mat; if (m.name === "body") { m.material.onBeforeCompile = mat.onBeforeCompile; m.material.customProgramCacheKey = mat.customProgramCacheKey; }
    if (m.name === "face") { const p = m.geometry.attributes.position, n = m.geometry.attributes.normal, a = V(), b = V(); for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(n, i); a.set((a.x + .0073) * 1.0, (a.y - .3463) * .62, a.z + .03).normalize(); if (b.dot(a) > -.2) b.multiplyScalar(.22).addScaledVector(a, .78).normalize(); n.setXYZ(i, b.x, b.y, b.z); } }
    if (m.name === "body") { // sleeves and the loose of the jacket are cloth
      const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
      const loose = (p) => { const x = Math.abs(p.x), y = p.y + GROUND, arm = sm(.075, .10, x) * sm(.575, .605, y) * (1 - sm(.70, .735, y)) * (1 - sm(.165, .185, x)), top = (1 - sm(.07, .09, x)) * sm(.60, .625, y) * (1 - sm(.66, .71, y)); return Math.max(arm * .9, top * .45); };
      const s = soften(m, loose, 460, { goal: (i, out) => m.getVertexPosition(s0.picks[i], out).applyMatrix4(m.matrixWorld), wall: { n: V(0, 0, 1), d: wz + .004 } }), s0 = s; cloth.push(s); } }
  her = { st, hairs, glass, cloth, soft: cloth }; window.her = her; tick(0, true); document.body.dataset.ready = "1";
});
const lead = (x) => V().copy(x).multiplyScalar(S);
function matrices() { const b = her.st.b.head; headM.multiplyMatrices(b.m, b.m0); her.glass.matrix.makeScale(S, S, S).multiply(headM); // her head's place, unscaled in turn, scaled in position
  const p = HEAD.clone().applyMatrix4(headM).multiplyScalar(S); unit.compose(p, b.d, V(1, 1, 1)); }
function live(dt, first) { const { st, hairs, cloth } = her; const n = first ? 1 : Math.max(1, Math.ceil(dt / .009)); for (let i = 0; i < n; i++) st.step(dt / n); mid += (st.s.hips[2] * S - mid) * (first ? 1 : Math.min(1, dt * 3)); group.updateMatrixWorld(true); matrices();
  const B = (n) => lead(st.b[n].p), nk = B("neck"), ch = B("chest"), sp = B("spine"), aR = B("armR"), aL = B("armL"), hx = V(.034 * S, 0, 0).applyQuaternion(st.b.chest.d), back = V(0, 0, .006 * S).applyQuaternion(st.b.chest.d);
  const balls = [{ a: B("head"), b: nk, r: .030 * S }, { a: sp.clone().add(hx).add(back), b: nk.clone().add(hx).add(V(0, -.05 * S, 0)).add(back), r: .042 * S }, { a: sp.clone().sub(hx).add(back), b: nk.clone().sub(hx).add(V(0, -.05 * S, 0)).add(back), r: .042 * S }, { a: aR, b: aL, r: .036 * S }, { a: aR, b: B("foreR"), r: .031 * S }, { a: aL, b: B("foreL"), r: .031 * S }];
  hairs.step(dt, unit, balls, { n: V(0, 0, 1), d: wz + .006 }, clock, calm ? 0 : 1); if (!window.nocloth) for (const c of cloth) c.step(Math.min(dt, .033), "natural", clock, calm); }
// ---- touch: a tap is hers; a drag looks around a little and comes back
let look = 0, lv = 0, tilt = 0, hold = null; const base = -.60;
el.addEventListener("pointerdown", (e) => { hold = { x: e.clientX, y: e.clientY, l: look, t: tilt, far: 0 }; el.setPointerCapture(e.pointerId); });
el.addEventListener("pointermove", (e) => { if (!hold) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; hold.far = Math.max(hold.far, Math.hypot(dx, dy)); if (hold.far > 8) { const q = hold.l - dx * .006; look = Math.max(-.85, Math.min(1.05, q)); tilt = Math.max(-.12, Math.min(.35, hold.t + dy * .003)); } });
let moved = false; for (const n of ["pointerup", "pointercancel"]) el.addEventListener(n, () => { moved = !!hold && hold.far > 8; hold = null; });
const tap = () => { if (her) { her.st.go(her.st.lean ? 0 : 1); el.setAttribute("aria-pressed", String(!!her.st.lean)); } };
el.addEventListener("click", () => { if (moved) { moved = false; return; } tap(); }); el.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); tap(); } });
let nextBlink = 1.6, bt = 9;
function tick(dt, first) { clock += dt; if (her) { live(dt || .016, first); if ((nextBlink -= dt) < 0) { nextBlink = 2 + rnd() * 3.4; bt = 0; } bt += dt; blink.value = bt < .07 ? bt / .07 : bt < .10 ? 1 : bt < .21 ? 1 - (bt - .10) / .11 : 0; }
  if (!hold) { look += (0 - look) * Math.min(1, dt * 1.6); tilt += (0 - tilt) * Math.min(1, dt * 1.6); }
  const w = el.clientWidth, h = el.clientHeight, d = Math.min(devicePixelRatio, 2); if (tick.w !== w || tick.h !== h) { tick.w = w; tick.h = h; r.setPixelRatio(d); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  const a = base + look, D = Math.max(4.35, 2.5 / cam.aspect), y = .92 + tilt * 3;
  const px = mid * .14; cam.position.set(px + Math.sin(a) * D, y + .12, mid + Math.cos(a) * D); cam.lookAt(px + .10, .89, mid); if (tick.eye) { const [q, ey, ed, ly] = tick.eye; cam.position.set(Math.sin(q) * ed, ey, mid + Math.cos(q) * ed); cam.lookAt(0, ly, mid); } U.uTime.value = clock; r.render(sc, cam); }
let manual = false; window.film = (t) => { manual = true; const n = Math.round(t * 60); for (let i = 0; i < n; i++) { clock += 1 / 60; live(1 / 60); } tick(0); }; window.tap = tap; window.dbg = { sky, U, LEAN }; window.eye = (a, y, D, ly) => { tick.eye = [a, y, D, ly]; }; window.view = (l, t = 0) => { look = l; tilt = t; hold = { far: 0, l, t, x: 0, y: 0 }; };
function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (!manual && !document.hidden) tick(dt); requestAnimationFrame(loop); } requestAnimationFrame(loop);
