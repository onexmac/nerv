// The hit, as an anime draws it (measured off Marcos's reference): the whole picture is thrown one way, then the other, smeared
// along the throw and blown out with light, and is dead still five drawings later. What is loose on her goes on flapping.
import * as THREE from "three";
const BEAT = [[.010, .026, 1, .62], [.017, -.032, .8, .40], [-.007, -.015, .3, .14], [.006, -.014, .12, .04], [.001, -.003, 0, 0]], HOLD = .04; // across, down (shares of the height), smear, light; each held 40 ms
const mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, f: { value: 0 } }, vertexShader: "varying vec2 u; void main(){ u = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }",
  fragmentShader: "varying vec2 u; uniform sampler2D t; uniform vec2 d; uniform float f; void main(){ vec3 c = vec3(0.); float s = 0.; for (int i = -6; i <= 6; i++) { float k = float(i) / 6., w = 1. - .6 * k * k; c += texture2D(t, clamp(u + d * k, .001, .999)).rgb * w; s += w; } c /= s; float l = dot(c, vec3(.3, .5, .2)); c = mix(c, vec3(1., .985, .94), clamp(f * (.35 + 1.1 * l), 0., 1.)); gl_FragColor = vec4(c, 1.); }" });
export class Jolt {
  constructor() { this.t = 9; this.k = 0; this.gust = 0; this.sc = new THREE.Scene(); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; this.sc.add(m); this.cam = new THREE.Camera(); }
  hit(k = 1, side = 1) { this.t = 0; this.k = k; this.side = side; this.gust = k; }
  still() { this.t = 9; this.gust = 0; }
  step(dt) { this.t += dt; this.gust *= Math.exp(-dt * 1.5); if (this.gust < .01) this.gust = 0; }
  get now() { return this.k && BEAT[Math.floor(this.t / HOLD)]; }
  aim(cam, w, h) { const b = this.now; if (b) cam.setViewOffset(w, h, -b[0] * this.side * this.k * h, -b[1] * this.k * h, w, h); else if (cam.view?.enabled) cam.clearViewOffset(); } // the throw is of the picture, not of the camera, so nothing in it turns
  finish(r) { const b = this.now; if (!b || !(b[2] || b[3])) return; const s = r.getDrawingBufferSize(new THREE.Vector2()); if (!this.tex || this.tex.image.width !== s.x || this.tex.image.height !== s.y) { this.tex?.dispose(); this.tex = new THREE.FramebufferTexture(s.x, s.y); this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter; }
    r.copyFramebufferToTexture(new THREE.Vector2(), this.tex); mat.uniforms.t.value = this.tex; mat.uniforms.d.value.set(b[0] * this.side * .5, -b[1]).multiplyScalar(b[2] * this.k * .8); mat.uniforms.f.value = b[3] * this.k; const a = r.autoClear; r.autoClear = false; r.render(this.sc, this.cam); r.autoClear = a; }
}
