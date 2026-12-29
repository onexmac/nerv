// Her sculpted model, dressed and strung: the skins on her pieces, the glass, the hair's chains, the sleeves' cloth. A lab or
// the game loads her, poses her rig, and calls flesh() so what is loose follows. The model and its skins are private and sit
// beside the page.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { paint } from "./paint.js";
import { soften } from "./soft.js";
import { Mane } from "./mane.js";
import { Rig } from "./rig.js";
import { WALL, LEDGE, TOP } from "./act.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, GLASS = V(0, 1.47, .06), SHELL = V(0, 1.545, -.03);
const glassMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: "varying vec3 n, v; void main(){ vec4 p = modelViewMatrix * vec4(position,1.); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }",
  fragmentShader: "varying vec3 n, v; void main(){ vec3 q = normalize(n); float f = pow(1. - abs(dot(q, normalize(v))), 3.); float s = smoothstep(.02,.0,abs(length(q.xy - vec2(.12,-.02)) - .74) - .035) * smoothstep(-.35,-.55,q.x) * smoothstep(-.35,.0,q.y); float s2 = smoothstep(.1,.07,length((q.xy - vec2(-.5,.52)) * vec2(1.,1.7))); gl_FragColor = vec4(mix(vec3(.80,.89,1.), vec3(1.), s + s2), clamp(f * .60 + .03 + s * .45 + s2 * .6, 0., .85)); \n#include <colorspace_fragment>\n}" });
const LOOK = { head: { edge: .34, brush: .12, rim: .16, scale: 5, dark: 1.4 }, body: { edge: .2, brush: .25, rim: .4, scale: 3, dark: 1.25 }, jacket: { edge: .2, brush: .3, rim: .14, scale: 3, dark: 1.25 }, hair: { edge: .3, brush: .3, rim: .08, scale: 4, dark: 1.3 }, helmet: { edge: .14, brush: .2, rim: .22, scale: 4, shine: .4, dark: 1.2 }, boots: { edge: .16, brush: .3, rim: .08, scale: 4, dark: 1.2 }, belt: { edge: .14, brush: .3, rim: .12, scale: 4, shine: .15 }, pads: { edge: .14, brush: .3, rim: .15, scale: 4, shine: .4 } };
export function load(sc, pic, done, got) { new GLTFLoader().load("her.glb", (o) => {
  const bones = [], parts = {}; o.scene.traverse((x) => { if (x.isBone) bones.push(x); if (x.isMesh) parts[x.name.replace(/_\d+$/, "")] = x; }); sc.add(o.scene); o.scene.updateMatrixWorld(true);
  const maneBones = bones.filter((b) => b.name.startsWith("hair")), headBone = bones.find((b) => b.name === "head"), mane = new Mane(maneBones, headBone), rig = new Rig(bones.filter((b) => !b.name.startsWith("hair")));
  for (const n in parts) { const m = parts[n]; m.frustumCulled = false; if (n === "glass") { const g = new THREE.Mesh(m.geometry, glassMat); m.updateMatrixWorld(true); g.applyMatrix4(m.matrixWorld); sc.add(g); headBone.attach(g); m.removeFromParent(); g.renderOrder = 5; g.frustumCulled = false; continue; } m.castShadow = true; m.receiveShadow = n !== "head"; const map = pic((n === "belt" ? "jacket" : n) + ".jpg"); map.flipY = false; m.material = paint({ map, side: n === "hair" || n === "jacket" ? THREE.DoubleSide : THREE.FrontSide, ...LOOK[n] }); }
  const cloth = []; if (parts.jacket && !location.hash.includes("nocloth")) { const m = parts.jacket, loose = (p) => { const x = Math.abs(p.x), y = p.y, sleeve = sm(.17, .22, x) * (1 - sm(1.13, 1.18, y)) * sm(.93, .97, y); return Math.max(sleeve * .8, .22 * sm(1.0, 1.05, y) * (1 - sm(1.16, 1.22, y)) * (1 - sm(.13, .17, x))); }; let s; s = soften(m, loose, 420, { goal: (i, out) => m.getVertexPosition(s.picks[i], out).applyMatrix4(m.matrixWorld) }); cloth.push(s); }
  done({ rig, mane, parts, cloth, headBone });
}, (e) => e.total && got?.(e.loaded / e.total)); }
// what hangs from her, one step on: her bones are where they should be already
export function flesh({ rig, mane, cloth }, dt, clock, calm, wind = 2.2) {
  const B = (n) => rig.b[n].p, c = rig.b.chest.d, hx = V(.075, 0, 0).applyQuaternion(c), bk = V(0, 0, -.012).applyQuaternion(c), glass = rig.at("head", GLASS), shell = rig.at("head", SHELL);
  const balls = [{ a: glass, b: glass, r: .150, pad: .03 }, { a: shell, b: shell, r: .118, pad: .02 }, { a: B("head"), b: B("neck"), r: .05 }, { a: B("spine").clone().add(hx).add(bk), b: B("neck").clone().add(hx).add(bk).add(V(0, -.09, 0)), r: .085 }, { a: B("spine").clone().sub(hx).add(bk), b: B("neck").clone().sub(hx).add(bk).add(V(0, -.09, 0)), r: .085 }, { a: B("armR"), b: B("armL"), r: .078 }, { a: B("armR"), b: B("foreR"), r: .06 }, { a: B("armL"), b: B("foreL"), r: .06 }];
  const back = V(0, 0, -1).applyQuaternion(c); mane.step(dt, balls, [{ n: back, d: back.dot(B("neck")) - .035 }, { n: V(-1, 0, 0), d: -WALL, z: [-1.55, .4] }, { n: V(0, 0, 1), d: LEDGE, top: TOP }], clock, calm ? 0 : wind); for (const s of cloth) s.step(Math.min(dt, .033), "natural", clock, calm);
}
