// The cover scene in real 3D: her sculpted model, rigged, plays the performance on a stone stage. Drag to look around, tap to
// hold and go on, slide the line to any moment. The model and its paintings are private and sit beside the page.
import * as THREE from "three";
import { U } from "../../../lib/shooter/paint.js";
import { stage } from "../../../lib/shooter/stage.js";
import { load, flesh } from "../../../lib/shooter/her.js";
import { LEDGE, END } from "../../../lib/shooter/take.js";
import { spring } from "../../../lib/shooter/springs.js";
import { Jolt } from "../../../lib/shooter/jolt.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), $ = (i) => document.getElementById(i), el = $("stage"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const { r, sc, pic, rnd, thin, light } = stage(el), cam = new THREE.PerspectiveCamera(30, 1, .1, 200);
// ---- dust: soft puffs that swell, drift and thin out
const DUST = 90, dust = Array.from({ length: DUST }, () => ({ life: 0 })), dg = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)), dA = new THREE.InstancedBufferAttribute(new Float32Array(DUST * 4), 4), dB = new THREE.InstancedBufferAttribute(new Float32Array(DUST), 1); dg.setAttribute("aAt", dA); dg.setAttribute("aA", dB); dg.instanceCount = DUST;
const dm = new THREE.Mesh(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: "attribute vec4 aAt; attribute float aA; varying vec2 q; varying float a; void main(){ q = position.xy * 2.; a = aA; vec4 p = viewMatrix * vec4(aAt.xyz, 1.); p.xy += position.xy * aAt.w; p.z += aAt.w * .7; gl_Position = projectionMatrix * p; }", fragmentShader: "varying vec2 q; varying float a; void main(){ float d = length(q); float lit = smoothstep(.9, -.6, q.x * .6 - q.y * .7); gl_FragColor = vec4(mix(vec3(.62,.50,.56), vec3(.96,.76,.55), lit), a * .72 * smoothstep(1., .25, d)); \n#include <colorspace_fragment>\n}" })); dm.frustumCulled = false; dm.renderOrder = 4; sc.add(dm);
let dn = 0; const puff = (p, v, size, life, a = .5) => { Object.assign(dust[dn = (dn + 1) % DUST], { p: p.clone(), v: v.clone(), s: size, life, T: life, a }); };
function stepDust(dt) { dust.forEach((d, i) => { if (d.life > 0) { d.life -= dt; d.p.addScaledVector(d.v, dt); d.v.multiplyScalar(Math.exp(-dt * 3.2)); d.v.y += dt * .10; } const u = d.life > 0 ? 1 - d.life / d.T : 1; dA.setXYZW(i, d.p?.x ?? 0, d.p?.y ?? -9, d.p?.z ?? 0, (d.s ?? 0) * (.35 + 1.1 * Math.sqrt(u))); dB.setX(i, d.life > 0 ? d.a * Math.min(1, u * 9) * (1 - u) ** 1.4 : 0); }); dA.needsUpdate = dB.needsUpdate = true; }
// ---- her
let her = null, clock = 0, last = 0, playing = !calm; const jolt = new Jolt();
load(sc, pic, (o) => { her = { ...o, was: {} }; window.her = her; begin(); document.body.dataset.ready = "1"; }, (u) => $("wait").firstElementChild.style.setProperty("--got", Math.round(u * 100) + "%"));
function sim(dt, quiet) { // one step of everything that has weight
  const { take, mane, was, rig } = her, t0 = take.t; clock += dt; take.seek(t0 + dt); her.wear(take.face); const t = take.t, chest = rig.b.chest.p; sc.updateMatrixWorld(true);
  flesh(her, dt, clock, calm, 2.2 + jolt.gust * 30);
  take.hits.forEach((h, k) => { if (t0 < h && t >= h) { if (!calm) jolt.hit(k ? 1.15 : .9, k ? 1 : -1); mane.kick(k ? V(-1.2, 2.2, 1.8) : V(-1.8, 4.2, .6)); if (!quiet) for (let i = 0; i < 9; i++) puff(V(k ? chest.x + (rnd() - .5) * .6 : .9, chest.y - .55 + rnd() * .8, k ? LEDGE + .06 : chest.z + (rnd() - .5) * .5), V((rnd() - .5) * .9, .2 + rnd() * .5, .2 + rnd() * .8), .26 + rnd() * .22, .7 + rnd() * .5, .42); } });
  const slide = t > 3.84 && t < 4.98, seat = rig.b.hips.p; for (const f of "RL") { const p = take.sole(f), w = was[f] ??= p.clone(), v = p.clone().sub(w).divideScalar(dt), fast = Math.hypot(v.x, v.z), low = p.y < .05;
    if (!quiet) { if (low && was[f + "air"] && fast < 9) for (let i = 0; i < 4; i++) puff(V(p.x, .04, p.z), V((rnd() - .5) * 1.1, .15 + rnd() * .3, (rnd() - .5) * 1.1), .16 + rnd() * .14, .5 + rnd() * .3, .34); if (slide && fast > .5) { const q = rnd() < .5 ? p : seat; puff(V(q.x + (rnd() - .5) * .16, .05, q.z + (rnd() - .5) * .2), V(v.x * .20 + (rnd() - .5) * .7, .35 + rnd() * .7, v.z * .20 + rnd() * .6), .15 + rnd() * .22, .55 + rnd() * .5, .44); } } was[f + "air"] = p.y > .07; w.copy(p); }
  stepDust(dt); jolt.step(dt); eyeStep(dt); }
function eyeStep(dt) { eye.lerp(her.take.hipsAt(her.take.t + .11), 1 - Math.exp(-dt * 11)); } // the camera leads her a little
const eye = V(.4, .7, .3);
// ---- the camera: a written place that goes with her, and a hand that can turn it
const SHOTS = [[0, 2, 1.02, 5.7, .60, .20, .74, -.34], [.45, 2, 1.04, 5.3, .35, .18, .80, -.22], [.95, 1, 1.05, 5.0, .10, .16, .84, 0], [2.4, 0, 1.0, 4.9, .20, .16, .80, -.05], [2.95, 5, .90, 5.3, .92, .20, .74, .06], [3.5, 14, .74, 5.6, 1, .24, .68, .12], [4.1, 24, .62, 5.3, 1, .24, .52, .14], [4.85, 24, .62, 4.8, 1, .24, .52, .10], [5.3, 14, .76, 4.4, 1, .24, .60, 0], [6.6, 12, .84, 3.9, 1, .24, .60, 0], [END, 8, .88, 3.7, 1, .24, .60, 0]];
let look = 0, lv = 0, tilt = 0, hold = null, moved = false;
function camera(dt) { const t = her.take.t; let i = 0; while (i < SHOTS.length - 2 && t > SHOTS[i + 1][0]) i++; const a = SHOTS[i], b = SHOTS[i + 1], u = smooth(a[0], b[0], t), m = a.map((x, k) => x + (b[k] - x) * u); let [, az, h, D, follow, lift, ly, side] = m;
  const w = el.clientWidth, hh = el.clientHeight, d = Math.min(devicePixelRatio, 2); if (camera.w !== w || camera.h !== hh) { camera.w = w; camera.h = hh; r.setPixelRatio(d); r.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix(); }
  D *= Math.max(1, .54 / cam.aspect); if (!hold) { look += lv * dt; lv *= Math.exp(-dt * 4); } const A = (az * Math.PI) / 180 + look, tx = .40 + (eye.x - .40) * follow + side, tz = -.05 + (eye.z + .05) * follow, ty = ly + tilt * .15, e = Math.min(1.25, Math.max(-.02, (h - ly) / D + tilt + .02));
  cam.position.set(tx + Math.sin(A) * D * Math.cos(e), Math.max(.12, ty + Math.sin(e) * D), tz + Math.cos(A) * D * Math.cos(e)); cam.lookAt(tx, ty, tz); jolt.aim(cam, w, hh); thin(cam, eye, A, dt); light(eye); U.uTime.value = clock; }
// ---- the film she was taken from, a small window that grows out of its button and goes back into it
const film = { el: $("shown"), key: $("film"), pic: $("shown").firstElementChild, s: spring(0, 260, .82), on: false };
function showFilm(dt) { const { el: e, s, pic: p } = film, u = s.x; if (s.t !== u || s.v) { for (let i = 0; i < 2; i++) s.step(dt / 2); if (Math.abs(s.t - s.x) < .001 && Math.abs(s.v) < .01) s.set(s.t); const a = film.key.getBoundingClientRect(), w = e.offsetWidth, h = e.offsetHeight, x = s.x, k = .12 + .88 * x; e.style.visibility = x < .02 ? "hidden" : "visible"; e.style.opacity = Math.min(1, x * 2.5); e.style.transform = x === 1 ? "" : `translate(${(1 - x) * (a.x + a.width / 2 - e.offsetLeft - w / 2)}px,${(1 - x) * (a.y + a.height / 2 - e.offsetTop - h / 2)}px) scale(${k})`; }
  if (!film.on && u < .02) return; const F = her.take.film, i = F.at[Math.min(F.at.length - 1, Math.round(her.take.t * her.take.fps))]; if (film.i === i) return; film.i = i; p.style.backgroundImage ||= "url(filmsheet.jpg)"; p.style.backgroundSize = `${F.cols * 100}% ${F.rows * 100}%`; p.style.backgroundPosition = `${(i % F.cols) / (F.cols - 1) * 100}% ${Math.floor(i / F.cols) / (F.rows - 1) * 100}%`; }
const flipFilm = () => { if (!her) return; film.on = !film.on; film.s.t = film.on ? 1 : 0; if (calm) { film.s.x = film.s.t - .0001; } film.key.setAttribute("aria-pressed", film.on); film.key.setAttribute("aria-label", film.on ? "Put the film away" : "Show the film beside her"); film.el.tabIndex = film.on ? 0 : -1; }; film.key.addEventListener("click", flipFilm); film.el.addEventListener("click", flipFilm);
const line = $("line"), key = $("key");
const fresh = (t) => { const { take, mane, cloth } = her; take.t = t; mane.live = false; cloth.forEach((c) => c.reset()); her.was = {}; dust.forEach((d) => (d.life = 0)); eye.copy(take.hipsAt(t)); jolt.still(); };
function begin() { fresh(0); sim(1 / 120, true); if (calm) seek(1.6); }
function seek(t) { line.value = (t / END) * 1000; const n = Math.max(1, Math.min(40, Math.round(t * 60))); fresh(Math.max(0, t - n / 60)); for (let i = 0; i < n; i++) sim(1 / 60, false); }
const over = () => !!her && her.take.t > END - .03, show = () => { key.setAttribute("aria-label", playing ? "Hold" : over() ? "Again" : "Play"); key.dataset.is = playing ? "hold" : over() ? "again" : "play"; };
const toggle = () => { if (!her) return; if (over()) { begin(); playing = true; look = tilt = lv = 0; } else playing = !playing; show(); };
key.addEventListener("click", toggle); line.addEventListener("input", () => { if (!her) return; playing = false; seek((line.value / 1000) * END); show(); });
el.addEventListener("pointerdown", (e) => { hold = { x: e.clientX, y: e.clientY, l: look, t: tilt, far: 0, px: e.clientX, pt: e.timeStamp }; lv = 0; el.setPointerCapture(e.pointerId); });
el.addEventListener("pointermove", (e) => { if (!hold) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; hold.far = Math.max(hold.far, Math.hypot(dx, dy)); if (hold.far > 8) { look = hold.l - dx * .0085; tilt = Math.max(-.2, Math.min(1.1, hold.t + dy * .005)); const q = Math.max(1, e.timeStamp - hold.pt); lv = lv * .5 - ((e.clientX - hold.px) * .0085 / q) * 500; hold.px = e.clientX; hold.pt = e.timeStamp; } });
for (const n of ["pointerup", "pointercancel"]) el.addEventListener(n, () => { moved = !!hold && hold.far > 8; hold = null; });
el.addEventListener("click", () => { if (moved) { moved = false; return; } toggle(); });
let manual = false; window.gaps = () => her.take.gaps(); window.film = (t) => { manual = true; playing = false; seek(t); camera(0); for (let i = 0; i < 40; i++) showFilm(1 / 60); r.render(sc, cam); }; window.view = (a, b = 0) => { look = a; tilt = b; camera(0); r.render(sc, cam); }; window.simOnce = () => sim(1 / 60, true); window.stage = { sc, cam, r, U, THREE, jolt, camera };
function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (her && !manual && !document.hidden) { if (playing) { sim(dt); if (her.take.t >= END) { her.endAt ??= clock; if (clock - her.endAt > .1) { playing = false; her.endAt = null; show(); } } line.value = (her.take.t / END) * 1000; } camera(dt); showFilm(dt); r.render(sc, cam); jolt.finish(r); } requestAnimationFrame(loop); } requestAnimationFrame(loop); show();
