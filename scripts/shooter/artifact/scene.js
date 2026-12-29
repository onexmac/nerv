// The cover scene in real 3D: her sculpted model, rigged, plays the performance on a stone stage. Drag to look around, tap to
// hold and go on, slide the line to any moment. The model and its paintings are private and sit beside the page.
import * as THREE from "three";
import { U } from "../../../lib/shooter/paint.js";
import { stage } from "../../../lib/shooter/stage.js";
import { load, flesh } from "../../../lib/shooter/her.js";
import { Act, gaps, LEDGE, SLIDE, END } from "../../../lib/shooter/act.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), $ = (i) => document.getElementById(i), el = $("stage"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const { r, sc, pic, rnd, thin, light } = stage(el), cam = new THREE.PerspectiveCamera(30, 1, .1, 200);
// ---- dust: soft puffs that swell, drift and thin out
const DUST = 90, dust = Array.from({ length: DUST }, () => ({ life: 0 })), dg = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)), dA = new THREE.InstancedBufferAttribute(new Float32Array(DUST * 4), 4), dB = new THREE.InstancedBufferAttribute(new Float32Array(DUST), 1); dg.setAttribute("aAt", dA); dg.setAttribute("aA", dB); dg.instanceCount = DUST;
const dm = new THREE.Mesh(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: "attribute vec4 aAt; attribute float aA; varying vec2 q; varying float a; void main(){ q = position.xy * 2.; a = aA; vec4 p = viewMatrix * vec4(aAt.xyz, 1.); p.xy += position.xy * aAt.w; gl_Position = projectionMatrix * p; }", fragmentShader: "varying vec2 q; varying float a; void main(){ float d = length(q); float lit = smoothstep(.9, -.6, q.x * .6 - q.y * .7); gl_FragColor = vec4(mix(vec3(.62,.50,.56), vec3(.96,.76,.55), lit), a * .72 * smoothstep(1., .25, d)); \n#include <colorspace_fragment>\n}" })); dm.frustumCulled = false; dm.renderOrder = 4; sc.add(dm);
let dn = 0; const puff = (p, v, size, life, a = .5) => { Object.assign(dust[dn = (dn + 1) % DUST], { p: p.clone(), v: v.clone(), s: size, life, T: life, a }); };
function stepDust(dt) { dust.forEach((d, i) => { if (d.life > 0) { d.life -= dt; d.p.addScaledVector(d.v, dt); d.v.multiplyScalar(Math.exp(-dt * 3.2)); d.v.y += dt * .10; } const u = d.life > 0 ? 1 - d.life / d.T : 1; dA.setXYZW(i, d.p?.x ?? 0, d.p?.y ?? -9, d.p?.z ?? 0, (d.s ?? 0) * (.35 + 1.1 * Math.sqrt(u))); dB.setX(i, d.life > 0 ? d.a * Math.min(1, u * 9) * (1 - u) ** 1.4 : 0); }); dA.needsUpdate = dB.needsUpdate = true; }
// ---- her
let her = null, clock = 0, last = 0, playing = !calm, stopped = false, shake = 0;
load(sc, pic, (o) => { her = { ...o, act: new Act(o.rig), was: {} }; window.her = her; begin(); document.body.dataset.ready = "1"; }, (u) => $("wait").firstElementChild.style.setProperty("--got", Math.round(u * 100) + "%"));
function sim(dt, quiet) { // one step of everything that has weight
  clock += dt; const { act, mane, was } = her; act.step(dt); sc.updateMatrixWorld(true);
  flesh(her, dt, clock, calm);
  for (const e of act.events.splice(0)) { shake = 1; mane.kick(act.t > 2 ? V(-1.2, 2.2, 1.8) : V(-1.8, 4.6, .6)); if (!quiet) for (let i = 0; i < 9; i++) puff(V(e.p.x + (rnd() - .5) * .5, .25 + rnd() * .9, act.t > 2 ? LEDGE + .06 : e.p.z + (rnd() - .5) * .4), V((rnd() - .5) * .9, .2 + rnd() * .5, .2 + rnd() * .8), .26 + rnd() * .22, .7 + rnd() * .5, .42); }
  for (const f of "RL") { const p = act.want(act.t).foot[f], w = was[f] ??= p.clone(), v = p.clone().sub(w).divideScalar(dt), fast = Math.hypot(v.x, v.z), low = p.y < .03, slide = act.t > SLIDE[0] && act.t < SLIDE[1] + .1;
    if (!quiet) { if (low && was[f + "air"] && fast < 9) for (let i = 0; i < 4; i++) puff(V(p.x, .04, p.z), V((rnd() - .5) * 1.1, .15 + rnd() * .3, (rnd() - .5) * 1.1), .16 + rnd() * .14, .5 + rnd() * .3, .34); if (slide && low && fast > .5) { puff(V(p.x + (rnd() - .5) * .12, .05, p.z + (rnd() - .5) * .12), V(v.x * .22 + (rnd() - .5) * .7, .35 + rnd() * .7, v.z * .22 + rnd() * .6), .15 + rnd() * .22, .55 + rnd() * .5, .44); } } was[f + "air"] = p.y > .05; w.copy(p); }
  stepDust(dt); shake *= Math.exp(-dt * 7); eyeStep(dt); }
function eyeStep(dt) { eye.lerp(her.act.want(Math.min(END, her.act.t + .11)).hips, 1 - Math.exp(-dt * 11)); } // the camera leads her a little
const eye = V(1.2, .7, .3);
// ---- the camera: a written place that goes with her, and a hand that can turn it
const SHOTS = [[0, 4, 1.05, 5.0, .05, .20, .80], [1.2, 2, 1.05, 4.9, .10, .16, .84], [2.5, 0, 1.02, 4.8, .12, .16, .84], [2.95, 9, .98, 4.8, .9, .22, .80], [3.45, 27, .84, 4.4, 1, .24, .66], [4.1, 36, .74, 3.9, 1, .24, .62], [5.3, 38, .84, 3.7, 1, .24, .68], [END, 32, .86, 3.7, 1, .24, .66]];
let look = 0, lv = 0, tilt = 0, hold = null, moved = false;
function camera(dt) { const t = her.act.t; let i = 0; while (i < SHOTS.length - 2 && t > SHOTS[i + 1][0]) i++; const a = SHOTS[i], b = SHOTS[i + 1], u = smooth(a[0], b[0], t), m = a.map((x, k) => x + (b[k] - x) * u); let [, az, h, D, follow, lift, ly] = m;
  const w = el.clientWidth, hh = el.clientHeight, d = Math.min(devicePixelRatio, 2); if (camera.w !== w || camera.h !== hh) { camera.w = w; camera.h = hh; r.setPixelRatio(d); r.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix(); }
  D *= Math.max(1, .54 / cam.aspect); if (!hold) { look += lv * dt; lv *= Math.exp(-dt * 4); } const A = (az * Math.PI) / 180 + look, tx = .40 + (eye.x - .40) * follow, tz = -.05 + (eye.z + .05) * follow, ty = ly + tilt * .15, e = Math.min(1.25, Math.max(-.02, (h - ly) / D + tilt + .02));
  cam.position.set(tx + Math.sin(A) * D * Math.cos(e), Math.max(.12, ty + Math.sin(e) * D), tz + Math.cos(A) * D * Math.cos(e)); const q = shake * .022; cam.lookAt(tx + Math.sin(clock * 71) * q, ty + Math.sin(clock * 83 + 1) * q, tz); thin(cam, eye, A, dt); light(eye); U.uTime.value = clock; }
const line = $("line"), key = $("key");
function begin() { const { act, mane, cloth } = her; act.reset(); mane.live = false; cloth.forEach((c) => c.reset()); her.was = {}; dust.forEach((d) => (d.life = 0)); eye.set(1.2, .7, .3); stopped = false; sim(1 / 120, true); if (calm) seek(1.9); }
function seek(t) { line.value = (t / END) * 1000; const { act, mane, cloth } = her; act.reset(); mane.live = false; cloth.forEach((c) => c.reset()); her.was = {}; eye.set(1.2, .7, .3); stopped = false; const n = Math.max(1, Math.round(t * 60)), from = n - 40; for (let i = 0; i < n; i++) { if (i < from) { act.step(1 / 60); act.events.length = 0; eyeStep(1 / 60); } else { if (i === from) mane.live = false; sim(1 / 60, false); } } }
const over = () => !!her && her.act.t > END - .03, show = () => { key.setAttribute("aria-label", playing ? "Hold" : over() ? "Again" : "Play"); key.dataset.is = playing ? "hold" : over() ? "again" : "play"; };
const toggle = () => { if (!her) return; if (over()) { begin(); playing = true; look = tilt = lv = 0; } else playing = !playing; show(); };
key.addEventListener("click", toggle); line.addEventListener("input", () => { if (!her) return; playing = false; seek((line.value / 1000) * END); show(); });
el.addEventListener("pointerdown", (e) => { hold = { x: e.clientX, y: e.clientY, l: look, t: tilt, far: 0, px: e.clientX, pt: e.timeStamp }; lv = 0; el.setPointerCapture(e.pointerId); });
el.addEventListener("pointermove", (e) => { if (!hold) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; hold.far = Math.max(hold.far, Math.hypot(dx, dy)); if (hold.far > 8) { look = hold.l - dx * .0085; tilt = Math.max(-.2, Math.min(1.1, hold.t + dy * .005)); const q = Math.max(1, e.timeStamp - hold.pt); lv = lv * .5 - ((e.clientX - hold.px) * .0085 / q) * 500; hold.px = e.clientX; hold.pt = e.timeStamp; } });
for (const n of ["pointerup", "pointercancel"]) el.addEventListener(n, () => { moved = !!hold && hold.far > 8; hold = null; });
el.addEventListener("click", () => { if (moved) { moved = false; return; } toggle(); });
let manual = false; window.gaps = () => gaps(her.act); window.film = (t) => { manual = true; playing = false; seek(t); camera(0); r.render(sc, cam); }; window.view = (a, b = 0) => { look = a; tilt = b; camera(0); r.render(sc, cam); }; window.simOnce = () => sim(1 / 60, true); window.stage = { sc, cam, r, U, THREE };
function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (her && !manual && !document.hidden) { if (playing) { sim(dt); if (her.act.t >= END) { her.endAt ??= clock; if (clock - her.endAt > .1) { playing = false; her.endAt = null; show(); } } line.value = (her.act.t / END) * 1000; } camera(dt); r.render(sc, cam); } requestAnimationFrame(loop); } requestAnimationFrame(loop); show();
