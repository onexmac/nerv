// Her stage: the painted sky, the sun, the ground, the wall and the ledge. Shared by the labs and, later, the game.
// The paintings are private and sit beside the page.
import * as THREE from "three";
import { paint, U } from "./paint.js";
import { WALL, LEDGE, TOP } from "./take.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function stage(el) {
  const r = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: "high-performance" }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const sc = new THREE.Scene(), sun = new THREE.DirectionalLight(0xffffff, 3), SUN = V(-5.4, 4.7, 1.15);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -3.6, right: 3.6, top: 3.6, bottom: -3.6, near: .1, far: 20 }); sun.shadow.bias = -.0009; sun.shadow.normalBias = .02; sun.shadow.radius = 3; sc.add(sun, sun.target);
  const c3 = (u, h) => u.value.set(h); U.uShadeC.value.setRGB(.235, .262, .60); c3(U.uSunC, 0xfff1dc); c3(U.uRimC, 0xffe2b8); c3(U.uBounceC, 0xe0b48c); c3(U.uMistC, 0xb9c4ee); c3(U.uMistLowC, 0xd3c9ee); c3(U.uMistSunC, 0xffe9c8);
  // ---- the place
  const tex = new THREE.TextureLoader(), pic = (n, rep) => { const t = tex.load(n); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const far = pic("far.jpg"); far.wrapS = THREE.RepeatWrapping; far.repeat.set(-9, 1); sc.background = new THREE.Color(0x5f9ff2);
  const SKYTURN = window.skyturn ?? -.38, sky = new THREE.Mesh(new THREE.CylinderGeometry(70, 70, 32.5, 96, 1, true), new THREE.MeshBasicMaterial({ map: far, depthWrite: false, side: THREE.BackSide })); sky.material.onBeforeCompile = (s) => { s.uniforms.uTop = { value: sc.background }; s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uTop;").replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uTop, smoothstep(.80, .99, vMapUv.y));"); }; // the painting ends in plain sky
  sky.position.y = 4.7; sky.rotation.y = SKYTURN; sky.renderOrder = -1; sc.add(sky);
  const wallPic = pic("wall.jpg", true), floorPic = pic("floor.jpg", true); let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const tint = (r, g, b) => new THREE.Color().setRGB(r, g, b), stone1 = () => paint({ fade: true, color: tint(.92, .98, 1.12), tri: { map: wallPic, size: 2.9 }, scale: .8, brush: .5, rim: .3, edge: .12 });
  const blocks = [], ray = new THREE.Ray(); // the stones, each able to thin out when it stands between the camera and her
  function stone(x, y, z, w, h, d, turn = 0, chip = .02) { // a block with soft worn edges
    const s = Math.max(6, Math.ceil(7 / Math.max(w, h, d) * 2)), g = new THREE.BoxGeometry(w, h, d, Math.ceil(w * s) + 2, Math.ceil(h * s) + 2, Math.ceil(d * s) + 2), p = g.attributes.position, v = V(), b = Math.min(.05, w * .2, h * .2, d * .2);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const q = V(Math.max(0, Math.abs(v.x) - (w / 2 - b)), Math.max(0, Math.abs(v.y) - (h / 2 - b)), Math.max(0, Math.abs(v.z) - (d / 2 - b))), L = q.length(), m = L > b ? b / L : 1, n = Math.abs(Math.sin(v.x * 9 + v.y * 7) + Math.sin(v.y * 13 - v.z * 5 + 2) + Math.sin(v.x * 21 + v.z * 17)) * chip * .33;
      const e = (a, q) => Math.sign(a) * (Math.abs(a) - q * (1 - m) - (q > 0 ? n : 0)); p.setXYZ(i, e(v.x, q.x), e(v.y, q.y), e(v.z, q.z)); }
    g.computeVertexNormals(); const o = new THREE.Mesh(g, stone1()); o.position.set(x, y, z); o.rotation.y = turn; o.castShadow = o.receiveShadow = true; sc.add(o); blocks.push({ o, box: new THREE.Box3().setFromCenterAndSize(V(), V(w, h, d)), f: 0 }); return o; }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), paint({ color: tint(.80, .93, 1.32), tri: { map: floorPic, size: 3.6 }, scale: .32, brush: .8, rim: 0, edge: .1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; sc.add(ground);
  stone(WALL + .8, 2.3, -.55, 1.6, 4.6, 2.0); // the wall
  for (const [x, w, h = TOP, z = 0] of [[-2.05, 5.4], [-7.05, 4.6], [-11.9, 5.1], [-16.6, 4.3, 1.42, .05]]) stone(x, h / 2, LEDGE - .34 - z, w, h, .68 + z); // the ledge she runs along
  for (const a of [[-7.6, .9, -7, 2.4, 1.8, 1.4, .3], [3.6, .7, -8, 2.2, 1.4, 1.2, -.2], [-3, .5, -10, 3, 1, 1.2, .1], [-14.5, 1.0, -8.2, 2.6, 2.0, 1.5, -.25], [-20.4, 1.7, -3.2, 1.6, 3.4, 1.7, .1]]) stone(...a);
  const rockMat = paint({ color: tint(.86, .84, .86), tri: { map: wallPic, size: 1.3 }, scale: 2, brush: .8, rim: .4, edge: .1 });
  function rock(x, z, w, h, d, turn) { const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, v = V(), k = rnd() * 9; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); let m = 9; for (let j = 0; j < 9; j++) { const a = j * 2.4 + k, y = 1 - (2 * j + 1) / 9, q = Math.sqrt(1 - y * y); m = Math.min(m, (.74 + .2 * Math.abs(Math.sin(j * 7.7 + k))) / Math.max(.05, v.x * q * Math.cos(a) + v.y * y + v.z * q * Math.sin(a))); } v.multiplyScalar(Math.min(1.02, m)); p.setXYZ(i, v.x * w, v.y * h, v.z * d); } g.computeVertexNormals(); const o = new THREE.Mesh(g, rockMat); o.position.set(x, h * .55, z); o.rotation.y = turn; o.castShadow = o.receiveShadow = true; sc.add(o); }
  for (const a of [[1.02, 1.75, .30, .15, .20, .5], [1.42, 1.35, .16, .08, .12, 1.1], [.62, 1.62, .07, .035, .05, .2], [-1.45, .75, .13, .06, .09, .4], [-3.9, -1.35, .26, .13, .19, -.4], [-3.45, -.95, .09, .045, .07, .9], [.35, -2.1, .15, .08, .11, .2], [-.6, -2.0, .06, .03, .05, 1.4], [-1.2, -.6, .05, .025, .04, 2], [-6.4, 1.15, .17, .08, .12, .6], [-8.2, -1.7, .10, .05, .08, 1.2], [-9.6, .9, .07, .035, .05, .3], [-12.4, 1.05, .22, .11, .16, -.3], [-13.1, -1.2, .12, .06, .09, .8], [-13.6, .2, .05, .025, .04, 2]]) rock(...a);
  { const o = new THREE.Mesh(new THREE.BoxGeometry(1, 7.5, 3), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); o.position.set(-5.2, 3.75, 3.95); o.castShadow = true; sc.add(o); } // something off stage throws the foreground into shade
  // stone between a camera and a place thins out; each camera remembers its own (key)
  function thin(cam, eye, A, dt, key = "f") { for (const b of blocks) { const near = b.o.worldToLocal(cam.position.clone()); let hit = b.box.clone().expandByScalar(.12).containsPoint(near);
    for (const [x, y] of [[-.05, .3], [.05, .75], [0, 1.1]]) { const to = b.o.worldToLocal(V(eye.x + Math.cos(A) * x, y, eye.z - Math.sin(A) * x)), L = to.sub(near).length(); ray.origin.copy(near); ray.direction.copy(to).normalize(); const at = ray.intersectBox(b.box, V()); if (at && at.distanceTo(near) < L - .35) hit = true; }
    const f = b[key] ?? 0; b[key] = dt ? f + ((hit ? .9 : 0) - f) * (1 - Math.exp(-dt * 12)) : hit ? .9 : 0; b.o.material.fade.value = b[key] < .01 ? 0 : b[key]; } }
  const light = (eye) => { sun.target.position.set(eye.x, .6, eye.z); sun.position.copy(sun.target.position).add(SUN); sun.target.updateMatrixWorld(); };
  return { r, sc, sun, pic, rnd, thin, light };
}
