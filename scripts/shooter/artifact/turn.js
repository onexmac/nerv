import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { paint, U } from "../../../lib/shooter/paint.js";
import { soften } from "../../../lib/shooter/soft.js";
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let feel = "natural", last = 0, base = 0.35;
const el = document.getElementById("turn");
const r = new THREE.WebGLRenderer({ canvas: el, antialias: true });
r.shadowMap.enabled = true;
const s = new THREE.Scene(); s.background = new THREE.Color(0x9fb4cf);
const cam = new THREE.PerspectiveCamera(26, 1, .1, 50);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.position.set(-3, 3.4, 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: .5, far: 12 }); sun.shadow.bias = -.002; sun.shadow.normalBias = .05;
s.add(sun);
U.uShadeC.value.set(0x7d86c8); U.uSunC.value.set(0xfff0d2); U.uRimC.value.set(0xffd9a0); U.uBounceC.value.set(0x9fb4e0);
U.uMistC.value.set(0x9fb4cf); U.uMistLowC.value.set(0x9fb4cf); U.uMistSunC.value.set(0xf6dfb8);
const floor = new THREE.Mesh(new THREE.CircleGeometry(3, 64), paint({ color: 0xe2cda6, scale: .5, rim: 0 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1; floor.receiveShadow = true; s.add(floor);
const g = new THREE.Group(); s.add(g);
let twist = 0, idle = 0, fixed = false; const soft = {};
let a = base, v = 0, held = false, x0 = 0;
el.addEventListener("pointerdown", (e) => { held = true; x0 = e.clientX; el.setPointerCapture(e.pointerId); });
el.addEventListener("pointermove", (e) => { if (held) { v = (e.clientX - x0) * .01; a += v; x0 = e.clientX; } });
for (const n of ["pointerup", "pointercancel"]) el.addEventListener(n, () => (held = false));
window.turnTo = (q) => { a = q; v = 0; fixed = true; };
function draw() {
  const w = el.clientWidth, h = el.clientHeight, d = Math.min(devicePixelRatio, 2);
  if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) { r.setPixelRatio(d); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  const now = performance.now() / 1000, dt = last ? now - last : .016; last = now;
  if (!held) { v *= .94; a += v; if (Math.abs(v) < .002 && !still && !fixed) { twist += dt * Math.min(1, idle += dt); } else idle = 0; }
  g.rotation.y = a + (fixed ? 0 : Math.sin(twist * 3.4) * .38); // about 22 degrees each way
  for (const k in soft) if (parts[k]?.visible) { let left = Math.min(dt, .1); do { soft[k].step(Math.min(left, .033), feel, now, still); left -= .033; } while (left > .001); } else soft[k].reset();
  const dist = Math.max(4.3, 4.1 / cam.aspect);
  cam.position.set(0, .35, dist); cam.lookAt(0, -.34, 0);
  r.render(s, cam); requestAnimationFrame(draw);
}
const parts = {}, want = { now: "jacket" }, btn = [...document.querySelectorAll("#pieces button")], feels = [...document.querySelectorAll("#feel button")];
function show(n) {
  want.now = n; if (n === "hair") a = 2.3; else a = base; v = 0; twist = 0;
  for (const b of btn) b.setAttribute("aria-pressed", String(b.id === n));
  for (const k in parts) if (parts[k]) parts[k].visible = k === n;
  document.getElementById("feel").style.visibility = n === "boots" ? "hidden" : "visible";
  if (n in parts) return;
  parts[n] = null;
  new GLTFLoader().load(n + ".glb", (o) => {
    const geo = o.scene.getObjectByProperty("isMesh", true).geometry;
    geo.computeVertexNormals(); geo.computeBoundingBox();
    // the model stores screen colours: back to light. Then its noisy normals are averaged so the shadow edge is one clean shape
    const cs = geo.attributes.color, f = new Float32Array(cs.count * 3);
    for (let i = 0; i < cs.count; i++) for (let k = 0; k < 3; k++) f[i * 3 + k] = Math.pow(cs.getComponent(i, k), 2.2);
    geo.setAttribute("color", new THREE.BufferAttribute(f, 3));
    const ix = geo.index.array, nn = geo.attributes.normal;
    for (let t = 0; t < 4; t++) {
      const src = nn.array, sum = new Float32Array(src);
      for (let i = 0; i < ix.length; i += 3) for (let e = 0; e < 3; e++) { const p = ix[i + e] * 3, q = ix[i + (e + 1) % 3] * 3; for (let k = 0; k < 3; k++) { sum[p + k] += src[q + k]; sum[q + k] += src[p + k]; } }
      src.set(sum); geo.normalizeNormals();
    }
    const c = geo.boundingBox.getCenter(new THREE.Vector3()), z = geo.boundingBox.getSize(new THREE.Vector3()), k = 1.5 / Math.max(z.x, z.y, z.z);
    const mesh = new THREE.Mesh(geo, paint({ vertexColors: true, scale: 1.4, brush: .8, side: THREE.DoubleSide }));
    mesh.scale.setScalar(k); mesh.position.set(-c.x * k, -geo.boundingBox.min.y * k - 1 + (n === "boots" ? 0 : .22), -c.z * k);
    mesh.castShadow = mesh.receiveShadow = true; mesh.visible = want.now === n; g.add(mesh); parts[n] = mesh;
    const bb = geo.boundingBox, H = bb.max.y - bb.min.y;
    if (n === "jacket") soft[n] = soften(mesh, (p) => ss(.30, .85, (bb.max.y - p.y) / H));
    if (n === "hair") soft[n] = soften(mesh, (p) => ss(.28, .95, (bb.max.y - p.y) / H));
     window.done = n;
  }, undefined, (e) => { console.warn("piece", String(e)); delete parts[n]; });
}
for (const b of btn) b.addEventListener("click", () => show(b.id));
for (const b of feels) b.addEventListener("click", () => { feel = b.id; for (const o of feels) o.setAttribute("aria-pressed", String(o === b)); });
window.flick = (q) => { v = q; idle = 0; };
window.free = () => { fixed = false; };
window.show = show;
show("jacket");
draw();
