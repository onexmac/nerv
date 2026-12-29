// eva01: the board in live 3D (Marcos, 17 Dec: "That's why I wanted a 3d approach"; "it gotta look like I want to lick
// the wood"). The game is untouched: it still lays out, moves and animates its pieces in the page as before, only
// unseen. Every frame this reads where each of them stands (a marker at its foot and one at its crown, so every
// slide, nudge, kick, tip and float the game plays comes through as it is) and stands the real model there, in one
// scene with the tray, lit by a window: shadows fall on the rim, the stones and each other, and the rim hides what
// stands behind it.
//
// The tray itself is the Blender render (Cycles, scanned veneer): no live renderer draws wood that well. The scene
// holds the same tray, unseen, to take the pieces' shadows and to stand in front of what is behind the rim. Two
// canvases, one scene: the one under the page lays every live shadow on the rendered tray, the marks the game draws
// on the squares (targets, dots, names) sit on top of it, as paint on wood; the one over the page draws the pieces
// and stones, hidden where the rim stands in front of them, lit by a panorama of the render's own room.
import * as THREE from 'three';
import * as Fall from './fall.mjs';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js';
import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// ---- loading: every asset is counted, and the loading screen lifts only on a board that is all there (Marcos, 17
// Dec: "Assets must be in place after loading"): the models, every scan of wood, the room, each tray's renders
// each weighed roughly by its size, so the pill fills as the bytes arrive, not the files
const want = new Map(), got = new Map(), pending = [], sum = m => [...m.values()].reduce((a, b) => a + b, 0);
function track(name, p, w = 1) {
  want.set(name, w);
  const done = () => {got.set(name, w); document.dispatchEvent(new CustomEvent('rq-progress', {detail: sum(got) / sum(want)}))};
  p.then(done, done); pending.push(p); return p;
}
const assets = track('models', import('./assets3d.js'), 24);
const bytes = async path => {const b = atob((await assets).files[path]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer};
const E = 52 * Math.PI / 180, sinE = Math.sin(E), cosE = Math.cos(E);
const S = .9, FIELD = 4 * S, DEPTH = 5 * S, FY = .7185;      // FY: where a sprite's foot sits down its frame (sprites.js)
const $ = id => document.getElementById(id);
const board = $('board'), kicks = $('kicks'), shell = board.parentElement;
let under = $('glUnder'), over = $('glOver');   // let: a canvas iOS takes back is replaced (rebuild, at the end)
const dark = matchMedia('(prefers-color-scheme: dark)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
// eva05 (Marcos, 21 Dec: "a render of the board so I can move it around ... pieces on/off"): the board alone, full screen
const STUDIO = !!window.RQ_STUDIO;

// ---- the light: a window on the left, behind; the room fills the rest
// a shadow's edge smooth, not grainy: three softens it with five looks turned at random in each pixel, and at a phone's own
// sharpness that is a stipple down every edge (Marcos, 25 Dec: "game gotta look as sharp. Shadows and reflections"); here
// sixteen looks, the same ones in every pixel
// a light that is out, or a point in its shadow, is not worked out: the won square's panel, the day's sun under the dusk and
// the window's bar behind a piece were each reckoned in full for every point of the wood, to add nothing
{const k = 'lights_fragment_begin'; let n = 0; THREE.ShaderChunk[k] = THREE.ShaderChunk[k]
  .replace(/^([ \t]*)(RE_Direct\( directLight,.*\);)/gm, (_, a, b) => {n++; return `${a}if ( directLight.color.r + directLight.color.g + directLight.color.b > 0. ) { ${b} }`})
  .replace(/^([ \t]*)(RE_Direct_RectArea\( rectAreaLight,.*\);)/gm, (_, a, b) => {n++; return `${a}if ( rectAreaLight.color.r > 0. ) { ${b} }`});
  if (n < 4) console.warn('lights: three changed its chunk')}
{const k = 'shadowmap_pars_fragment', was = THREE.ShaderChunk[k], re = /float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s*shadow = \([\s\S]*?\) \* 0\.2;/;
  if (re.test(was)) THREE.ShaderChunk[k] = was.replace(re, 'shadow = texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 16, .6 ) * radius, shadowCoord.z ) ); for (int i = 12; i < 16; i ++) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 16, .6 ) * radius, shadowCoord.z ) );'
    + ' if (shadow > .001 && shadow < 4.999) {for (int i = 1; i < 12; i ++) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 16, .6 ) * radius, shadowCoord.z ) ); shadow *= .0625;} else shadow *= .2;'   // its middle and its rim first: all in the light or all in the dark, the eleven between them can only agree
    ); else console.warn('shadow edges: three has changed')}
const scene = new THREE.Scene();
const sun = new THREE.DirectionalLight(0xfff1e0, 2.6);
sun.position.set(-6.4, 9, -2.2); sun.castShadow = true;
Object.assign(sun.shadow.camera, {left: -3.6, right: 3.6, top: 3.6, bottom: -3.6, near: 1, far: 20});
sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.blurSamples = 16; sun.shadow.bias = -.0004; sun.shadow.normalBias = .015;
scene.add(sun, sun.target);
// the piece in hand throws its shadow by a lamp that lights nothing, standing where the window is but near: lifted, the
// piece comes closer to it, so its shadow grows, and goes softer and fainter (Marcos, 17 Dec: "when I lift the piece
// its shadow should blur a tiny bit and lose strength"; "lifted is closer to the source so it should be casting a
// bigger shadow and blurrier one"). On the wood, the lamp's shadow is the window's. Layer 1 is the piece in hand; layer
// 31 holds nothing, a shadow switched off.
// its cone wide enough to hold the shadow of a piece held high, thrown well off its square (Marcos, 17 Dec: "the shadow of
// the queen looks cropped here": at .4 the lamp's shadow camera cut it square)
const handSun = new THREE.SpotLight(0xffffff, 0, 0, 1, 0, 0); handSun.castShadow = true;
handSun.shadow.camera.near = .3; handSun.shadow.camera.far = 20;
handSun.shadow.mapSize.set(1024, 1024);   // half the sun's, its blur halved with it: its shadow is soft
  handSun.shadow.blurSamples = 16; handSun.shadow.bias = -.0004; handSun.shadow.normalBias = .015;
handSun.shadow.camera.layers.set(31); scene.add(handSun, handSun.target);
// ---- a shadow map is drawn when what it shows has moved, and only then (Marcos, 24 Dec: "we need to have a big performance
// sweep, app is too slow in main and puzzles. Frame drops"). three draws every light's map again in every picture it makes:
// the window's (2048 a side) and the lamp's, on both canvases, though most frames only a mark's light or the view had
// changed. Here each is asked for by name (cast), ahead of the pictures that use it, so the mirror under the lacquer has
// this frame's shadows and not the last one's, and a change is drawn once, not twice to let the mirror catch up.
// noShadow: a map of one point, clear, for a lamp that is off
const noShadow = new THREE.WebGLRenderTarget(1, 1); noShadow.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
Object.assign(noShadow.depthTexture, {format: THREE.DepthFormat, compareFunction: THREE.LessEqualCompare, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter});
// a light's own map, made here: three gives each a full picture in colour beside its depth, which nothing ever reads (16 MB
// at 2048 a side, on each canvas). One small number a point instead
function mapFor(light) {
  const {x, y} = light.shadow.mapSize, m = new THREE.WebGLRenderTarget(x, y, {format: THREE.RedFormat, generateMipmaps: false}), d = m.depthTexture = new THREE.DepthTexture(x, y, THREE.UnsignedIntType);
  Object.assign(d, {format: THREE.DepthFormat, compareFunction: THREE.LessEqualCompare, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter}); light.shadow.map = m; light.shadow.camera.updateProjectionMatrix();
}
mapFor(sun);
let cleared = new WeakSet();   // the canvases it has been cleared on (tidy starts it over: a context handed back has it empty)
sun.shadow.camera.layers.enable(30); sun.shadow.autoUpdate = handSun.shadow.autoUpdate = false; handSun.shadow.map = noShadow; let handMap = null;
const castCam = new THREE.Camera(), castTo = new THREE.WebGLRenderTarget(1, 1), castSeen = new WeakSet(); castCam.layers.set(29);   // an eye that sees the lights and nothing they light
function cast(r, sc, light) {
  if (!castSeen.has(sc)) {castSeen.add(sc); sc.traverse(o => {if (o.isLight) o.layers.enable(29)})}
  light.shadow.needsUpdate = r.shadowMap.needsUpdate = true;
  r.setRenderTarget(castTo); r.render(sc, castCam); r.setRenderTarget(null);
}
function clearNone(r) {
  if (cleared.has(r)) return; cleared.add(r);
  r.setRenderTarget(noShadow); r.state.buffers.depth.setMask(true); r.clear(true, true, false); r.setRenderTarget(null);
}
let lift = -1, sLift = 0; const handAt = new THREE.Vector3();   // sLift: the lift the hand's shadow shows, eased after it
// (a shadow camera that sees layer 0 alone takes the view's layers instead: layer 30, empty, keeps the window's to its own)   // how high the piece in hand is, 0 on the wood to 1 at full lift; -1 none
const sky = new THREE.HemisphereLight(0xfff4e6, 0x3a2a1c, .05); scene.add(sky);
// the render's two others: a cool fill from the front right, a rim from behind on the right
const fill = new THREE.DirectionalLight(0xe8efff, .45); fill.position.set(2, 4, 9);
const rim = new THREE.DirectionalLight(0xfff4e6, .7); rim.position.set(4, 4.5, -6.5); scene.add(fill, rim);
// the red square turned to light when the puzzle is won (game.js celebrate). Marcos, 17 Dec: "The shining light from the
// square still has a cheap 2d gradient fix ... render that properly in 3d, it's a queen piece and a lighted square".
// The square itself is a panel of light: an area light its own size lying on it, facing up, so the queen standing on
// it and the pieces near it are lit from below as a lamp under them would, evenly, with no hot spot. Its strength is
// the flood layer's --glow. In the scene from the start, off, so lighting it compiles nothing new.
RectAreaLightUniformsLib.init();
const winLamp = new THREE.RectAreaLight(0xff8a64, 0, S * .9, S * .9); scene.add(winLamp);
// where the square's light is, for the shadow catcher: the window's shadow never falls on a light, and fades near it
const glowU = {gc: {value: new THREE.Vector3()}, gg: {value: 0}};
const Q = new URLSearchParams(location.search), q = (k, d) => Q.has(k) ? +Q.get(k) : d;

// ---- the tilt (Marcos, 17 Dec: "I would like the lighting to change based on accelerometer"). Tipping the phone tips
// the board under the room's window: the window's light, the lacquer's glow and every shadow swing with it. The pose
// you hold drifts to level over a few seconds, so only a turn of the hand reads as a tilt. Without a sensor (a
// computer), the pointer leans the light a little instead.
const clamp = v => Math.max(-1, Math.min(1, v));
const tilt = {x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0}; let rest = null, held = 0, sensing = false;
function orient(e) {
  if (e.beta == null || e.gamma == null) return; sensing = true;
  if (window.__rqTiltOff) {tilt.tx = tilt.ty = 0; return}   // the menu's Tilt off: the light rests where it is when still
  const a = screen.orientation?.angle ?? window.orientation ?? 0;
  let g = e.gamma, b = e.beta;
  if (a === 90) [g, b] = [b, -g]; else if (a === -90 || a === 270) [g, b] = [-b, g];
  if (a !== held) {held = a; rest = null}   // the phone turned on its side: how it is held now is level
  if (!rest) rest = [g, b];
  rest[0] += (g - rest[0]) * .004; rest[1] += (b - rest[1]) * .004;
  // the board's right side going down turns the room the other way about it: the window drops toward the left edge
  tilt.tx = clamp(-(g - rest[0]) / 20); tilt.ty = clamp(-(b - rest[1]) / 16);
}
let asked = false;
function ask() {
  if (asked) return; asked = true;
  const D = window.DeviceOrientationEvent;
  if (D?.requestPermission) D.requestPermission().then(r => {if (r === 'granted') addEventListener('deviceorientation', orient)}).catch(() => {});
}
// asked at the page's first touch, whatever it lands on, even the loading screen (index.html: Marcos, 17 Dec: "First
// thing to do when webapp loads is to trigger the accelerometer"); iOS asks only from a touch
if (window.__rqOrient) {asked = true; window.__rqOrient.then(r => {if (r === 'granted') addEventListener('deviceorientation', orient)})}
else if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) addEventListener('deviceorientation', orient);
else for (const t of ['touchend', 'click']) addEventListener(t, ask, {passive: true});
addEventListener('pointermove', e => {
  if (sensing || e.pointerType !== 'mouse') return;
  tilt.tx = clamp((e.clientX / innerWidth - .5) * 1.2); tilt.ty = clamp((e.clientY / innerHeight - .5) * 1.2);
}, {passive: true});
if (Q.has('tilt')) {const [x, y] = Q.get('tilt').split(',').map(Number); tilt.tx = tilt.x = x; tilt.ty = tilt.y = y; sensing = true}
function lean(dt) {   // critically damped: the light follows the hand with weight, and never overshoots
  const k = 45, c = 2 * Math.sqrt(k);
  for (let i = 0; i < 4; i++) {
    const h = dt / 4;
    tilt.vx += (k * (tilt.tx - tilt.x) - c * tilt.vx) * h; tilt.x += tilt.vx * h;
    tilt.vy += (k * (tilt.ty - tilt.y) - c * tilt.vy) * h; tilt.y += tilt.vy * h;
  }
}
// how much of each render of the tray: its window at the middle, left, right, toward you, away
const STATES = {c: [0, 0], l: [0, -24], r: [0, 24], f: [18, 0], b: [-18, 0]};
function weights(x, y) {
  const w = {r: Math.max(x, 0), l: Math.max(-x, 0), f: Math.max(y, 0), b: Math.max(-y, 0)};
  w.c = Math.max(0, 1 - w.r - w.l - w.f - w.b); const sum = w.c + w.r + w.l + w.f + w.b;
  for (const k in w) w[k] /= sum; return w;
}
// the window where the render had it (Blender's axes), turned as the tray was turned for each render, in the scene's
const WIN = new THREE.Vector3(-6.4, 2.2, 9.0), winV = new THREE.Vector3();
const WINS = Object.entries(STATES).map(([k, [rx, ry]]) => [k, WIN.clone().applyEuler(new THREE.Euler(rx * Math.PI / 180, ry * Math.PI / 180, 0))]);
function windowAt(w) {
  winV.set(0, 0, 0); for (const [k, v] of WINS) winV.addScaledVector(v, w[k]);
  return winV.set(winV.x, winV.z, -winV.y);
}
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 60);
// the render's own camera, where the board is played from; `camera` is it, or it turned up toward overhead while the
// board flies between its tile and its place (tip, below)
const playCam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 60);

// drawn at every pixel the screen has. It stopped at two to a point, and a phone has three: each piece's edge was a
// two-pixel picture stretched over three (Marcos, 25 Dec: "the border of this pieces look pixelated here ... game gotta
// look as sharp. Shadows and reflections. Gpu baby"). A screen of one is drawn at two and brought down, smoother edges.
// A phone that can't keep up at that goes back to two, by its own frames (keepUp, below); ?sharp=n holds it at n
let sharp = q('sharp', 0) || Math.max(2, Math.min(devicePixelRatio || 1, 3));
function renderer(canvas) {
  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
  r.setClearColor(0, 0); r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = q('exp', .92);
  // PCF, not VSM: the variance map darkened a strip of the tray's floor by the left wall and laid a fine hatch over
  // the squares where no piece stands, worst on real GPUs (Marcos, 17 Dec, on desktop: "There's a rendering bug").
  // PCF still takes the shadow's radius, so the soft edges and the lifted piece's blur stay as they were.
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;   // cast, above
  r.debug.checkShaderErrors = !!q('glcheck', 0);   // asked for its log, each program stopped the page until it was made (?glcheck=1 to read them)
  r.setPixelRatio(sharp);
  const pm = new THREE.PMREMGenerator(r); r.env = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  return r;
}
// opened by a phone short of memory, as it is when the app comes back and the page has to load again, a canvas may be
// refused for a moment: asked for again, on a clean one, behind the loading screen. It was asked once, and the screen
// stood a whole minute and lifted on no board (Marcos, 25 Dec: "Sometimes the pieces or the board don't load after I
// come back"). Refused for good, the page's own pictures play
let rUnder = null, rOver = null;
for (let n = 0; !rOver;) {
  try {rUnder ??= renderer(under); rOver = renderer(over)} catch (e) {
    console.warn('no canvas', n, e.message);
    if (++n > 10) {document.dispatchEvent(new CustomEvent('rq-ready')); await new Promise(() => {})}
    await new Promise(r => setTimeout(r, 900)); while (document.hidden) await new Promise(r => setTimeout(r, 300));
    const old = rUnder ? over : under, c = old.cloneNode(false); old.replaceWith(c); if (rUnder) over = c; else under = c;
  }
}
// the room the tray was rendered in, seen from just above the squares: the window, the fill and the rim in it, so a
// piece's coat shines where the render's would. The light theme's room is the open sky and the sun (room-sun.hdr);
// the other theme's is fetched only when it is first worn
let rebuilt = false;
const envs = {}, roomOf = () => dark.matches ? 'room' : 'room-sun';
function roomEnv() {
  const k = roomOf();
  if (!envs[k]) {
    const load = bytes(`tex/${k}.hdr`).then(buf => {
      const hl = new HDRLoader(), t = new THREE.DataTexture(); hl._applyTexData(t, hl.parse(buf)); t.needsUpdate = true;
      t.mapping = THREE.EquirectangularReflectionMapping;
      const out = [rUnder, rOver].map(r => {const pm = new THREE.PMREMGenerator(r), e = pm.fromEquirectangular(t).texture; pm.dispose(); return e});
      t.dispose(); return out;
    });
    envs[k] = Object.keys(envs).length || rebuilt ? load : track('room', load, 2);   // the first room counts toward the loading pill
  }
  envs[k].then(([a, b]) => {if (k === roomOf()) {rUnder.env = a; rOver.env = b; dirty = 6}});
}
roomEnv();
scene.environmentRotation.y = q('envRot', 0) * Math.PI / 180; scene.environmentIntensity = q('envI', .45);

// ---- the woods: scans (Poly Haven, CC0) of real veneer, each with its colour, its grain's relief and its sheen
const tl = new THREE.TextureLoader(), maxAniso = rUnder.capabilities.getMaxAnisotropy();
// the board's woods (tex/board-woods.py) are cut from their sheets, not made to tile: past a tile they turn over, as veneer
// is bookmatched
const BOOK = /^(dark_wood|maple_board|sheesham)/;
const texes = {};   // one of each: two woods off one sheet share its relief
const tex = (name, srgb) => {let t = texes[name]; if (t) return t; track(`tex/${name}`, new Promise(ok => {
    // a scan that fails on the way is asked for again, not left out: without it the wood is black
    let n = 0; const again = () => n++ < 4 ? setTimeout(() => tl.load(`tex/${name}.webp?${n}`, r => {t.image = r.image; t.needsUpdate = true; dirty = 6; ok()}, undefined, again), 500 * n) : ok();
    t = tl.load(`tex/${name}.webp`, () => {dirty = 6; ok()}, undefined, again)}));
  t.wrapS = t.wrapT = BOOK.test(name) ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping; t.anisotropy = maxAniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return texes[name] = t};
const scans = {};
// a name ending in :dye is that wood under the night's stain: its grain's light and dark only, the colour the dye's
const scan = n => scans[n] ??= (([w, dye]) => ({map: tex(`${w}${dye ? '-' + dye : ''}-diff`, true), normalMap: tex(`${w}-nor_gl`), roughnessMap: tex(`${w}-rough`)}))(n.split(':'));
// finished wood: a waxed, buffed coat over the grain
function wood(n, tint, o = {}) {
  return new THREE.MeshPhysicalMaterial({...scan(n), color: new THREE.Color(...tint), roughness: o.rough ?? .62,
    normalScale: new THREE.Vector2(o.relief ?? .55, o.relief ?? .55), clearcoat: o.coat ?? .55, clearcoatRoughness: o.coatRough ?? .28,
    sheen: o.sheen ?? .15, sheenRoughness: .6, sheenColor: new THREE.Color(1, .92, .8), envMapIntensity: q('env', 1) * (o.env ?? .32), specularIntensity: o.spec ?? .6});
}
const THEMES = {
  light: {   // the block in the tray's own colour (Marcos, 17 Dec: "the wooden block should match the color of the board")
          red: ['sapele_veneer_02', [.95, .2, .14]], box: ['white_maple_veneer', [1.0, .79, .47]], ebony: ['flamed_black_veneer', [.075, .07, .075]], felt: [.03, .085, .025],
          crimson: [.30, .019, .015], garnet: [.085, .0045, .0065],   // the red pieces' albedo under the dye (dyed)
          sun: 3.4, sky: .45, shade: [.05, .08, .16], shadeA: .32,   // a shadow in the sun is the sky's blue, and light (Marcos, 17 Dec: "Shadows are too strong")
          // in the sun (Marcos, 17 Dec: "It feels too sunset ... I want it to feel for the light version more like in the sun")
          sunC: 0xfffaf2, skyC: 0xcfe0ff, groundC: 0x9a7650},
  // the night earthy, not blue (Marcos, 21 Dec: "a more reddish brown for the dark mode instead of blueish, more earthy so
  // it does better match with the board"): the blocks and Red Chess's tray in the light's woods under a warm dusk
  dark: {
         red: ['sapele_veneer_02', [.85, .2, .16]], box: ['white_maple_veneer', [1.0, .84, .58]], ebony: ['flamed_black_veneer', [.16, .16, .19]], felt: [.04, .1, .035],
         crimson: [.36, .025, .019], garnet: [.11, .006, .008],
         sun: 2.8, sky: .1, shade: [.04, .02, .012], shadeA: .42,
         sunC: 0xfff1e0, skyC: 0xfff4e6, groundC: 0x3a2a1c},
};
let mats = null;
// the board's woods, linear (Marcos, 21 Dec, two photographs of rosewood boards: "I like this colors better"; and "I
// don't like the peachy approach of the photo"): the frame and the dark squares one warm mid-brown rosewood with its dark
// streaks, the light squares pale cream maple with its figure faint. At night the same woods, the room's light lower and
// warmer (the night is lit, not stained)
// Then (Marcos, 21 Dec, two photographs of tournament boards: "Wood grain too strong on the dark wood. Dark wood like this
// ones"): the dark wood a deeper red-brown, its grain there but quiet, long soft streaks, the frame a shade lighter and
// redder than the squares, as a sheesham board's is
// And then (Marcos, 21 Dec, two ebony tournament boards: "The reflection mostly happen in dark as it should be. But yours
// still doesn't match the reference"): the dark squares and the frame ebony, near black, its grain barely there. A coat
// throws back a few in a hundred of the light that reaches it, so the pieces show in it only where the wood under it is
// darker than that: on ebony they are most of what is seen, on maple they are lost, as in the photographs
// Last (Marcos, 21 Dec, a sheesham board: "A tad lighter the dark wood closer to this one but still darker"): a deep
// rosewood between the two, a red-brown well under the sheesham's, still dark enough for the coat to hold the pieces
// eva04's trial (Marcos, 21 Dec: "Can we try on eva04 the frame in light wood"): the frame in maple, a shade deeper than
// the light squares so the field still reads against it (frameL); the lab's page asks for it (RQ_FRAME)
// Then (Marcos, 21 Dec: "Shall we try the dark wood a tad less dark? Less cherry"): a touch lighter, and its red taken
// down toward brown, a walnut-rosewood rather than a cherry
// the board's dark wood: the walnut scan's straight streaks (dark_wood:dye, its grain alone) in the warm red brown of a
// sheesham or rosewood board (Marcos, 22 Dec, with photos of both and of the eva05 render: "go back to this tone but with
// the current wood grain"; the grey ebony it was for a day kept the black pieces from getting lost, the photos' boards do
// it with their lacquer's light). The frame the same wood ("the frame has to match"), the blocks cut from it a shade
// darker ("Block has to match, but be a bit darker")
// the dark wood in its own colours (tex/board-woods.py): the squares dark_wood's (dark_wood:rich), the frame one calm plank
// (sheesham), both graded to the rosewood board Marcos circled (22 Dec: "More like this board"), nothing painted on. Tried
// on eva05 first ("let's keep playing on Eva05 until we get it"), then the game's ("Eva01 this board"); sw grades both, ?sw=0 is the one before
const SW = !!q('sw', 1);
const BOARD = {light: {frame: [.149, .045, .018], frameL: [.70, .52, .30], a: [q('ar', .84), q('ag', .61), q('ab', .355)], b: [.149, .045, .018], block: [.116, .035, .014], red: [.42, .045, .036], sw: [q('swr', 1), q('swg', 1), q('swb', 1)]},   // graded to the circled board's deep red brown (Marcos, 22 Dec: "More like this board")
               dark: {frame: [.13, .041, .02], frameL: [.52, .39, .23], a: [.62, .49, .31], b: [.13, .041, .02], block: [.101, .032, .016], red: [.3, .03, .025], sw: [q('swr', 1) * .86, q('swg', 1) * .86, q('swb', 1) * .86]}};
// the frame, and the ledge that is one with it, a little darker than the dark squares (Marcos, 23 Dec: "darken the board's
// frame a little bit but just a bit so it is more clear what's a step able square and what's the extended frame next to the
// red square"): the same wood and the same fade, less of it. Then a dark wood of its own (Marcos, 25 Dec: "make the frames of
// the boards more dark wood than walnut so it's clear for the user what's not a square"): the plank down to a near black
// brown, its red taken down furthest, and little of the blonde sweep, which kept turning it walnut. Not to black: the
// black pieces stand in front of it
// Then, three hours live, "Frame looks too walnut now, the highlight above is walnutsy but the frame itself it's actually black
// lacquered wood, dark chocolate" (26 Dec): it was still the squares' wood turned down, and its sweep still theirs, so half
// of it went walnut at the angle the game is played at. Now a colour of its own at rest (swf), its grain read as light and
// dark over that, and a sweep of its own up to walnut only where the light lands
// (a third darker again, 26 Dec: "A tad darker the dark wood part (not the walnutsy)": the sweep climbs that much further, so the
// walnut at its top is the one it was)
const CHOC = {light: [q('cr', .0072), q('cg', .0033), q('cb', .0024)], dark: [q('cr', .0072) * .9, q('cg', .0033) * .74, q('cb', .0024) * .8]};
for (const [k, b] of Object.entries(BOARD)) {b.swf = CHOC[k]; b.stain = b.sw.map((v, i) => v * [.44, .4, .39][i] * (k === 'dark' ? .7 : 1))}   // stain: how light the wood under the red marks is taken to be, or they would sink in the dark
const LIGHT_FRAME = typeof window !== 'undefined' && window.RQ_FRAME === 'light';
// the square's light on what stands on it and near it (Marcos, 17 Dec: "it doesn't light properly on the piece"): a light
// lying flat under a piece reaches only what faces down, the collars' undersides, and a lacquered body facing sideways
// stays dark. What the eye takes from a lamp under a piece is the piece glowing up from its foot: each piece's own colour
// takes the square's light by how near the square it stands, how low the point is, and how much it faces down. The
// area light itself stays, for the lacquer's mirror of the square
const glowC = {value: new THREE.Color(1, .55, .36)};
// oiled wood is no one colour: its fibres throw the light back from under the finish, so the same plank goes from ox-blood
// to blonde with the angle (Marcos, 22 Dec: "how it fades depending on the angle"; his board's right rail runs 80 34 38
// to 203 143 114). One sweep over the whole board, never per piece: it knows the eye, the windows and the point, not which
// rail or square it is on, and a block takes it as the square under it does; the light fibres take it first. Three
// windows round the room, near enough that the sweep crosses the board, so one is always in it as the board turns. In the
// game the eye rests at one angle (52 degrees up) and the fade is that angle's from the first frame of the flight, so the
// box's diagram, drawn with it (style.css --fade-*), is the board's own at all times; the hand turns the light instead:
// fadeT is the phone's tilt, the wood leaning with it
// (Marcos, 22 Dec: "Make the shadow tilt also change the blonde reflection"): by the very turn the window takes (STATES,
// 24 and 18 degrees), so the shadows and the blonde swing together. On the tall tray the eye does go round, to the other
// player, and the blonde sweeps the wood with it (fadeV)
// Then measured against his rosewood board (Marcos, 22 Dec, the photo again: "Can we match this one a bit more?"): its
// frame runs from oxblood (77 25 15) to a pinkish tan (191 127 99), never to orange; its squares stay one calm brown
// (132 66 37 to 160 89 65) wherever they lie, so they take under half the sweep (fsq); its maple is a warm cream (244 205 160)
const fadeT = {value: new THREE.Vector2()}, fadeV = {value: new THREE.Vector3(0, sinE, cosE)};
// A turned wood throws its highlight twice as far as it turns, so at the window's full turn the blonde crossed the whole
// board (Marcos, 23 Dec: "Gradient glare highlight on the board shouldn't move that much on accelerometer it becomes too
// distracting"): it goes the same way as the shadows, LEAN of their turn
const LEAN = q('ln', .3);
const leanFade = () => fadeT.value.set(-tilt.x * Math.tan(24 * LEAN * Math.PI / 180), -tilt.y * Math.tan(18 * LEAN * Math.PI / 180));
const FADE = `uniform vec2 fadeT; uniform vec3 fadeV;
  float fadeAt(vec3 p, float g, float amt, float deep) {
    vec3 V = isOrthographic ? fadeV : normalize(cameraPosition - p);
    vec3 R = reflect(-V, normalize(vec3(fadeT.x, 1., fadeT.y))); float t = 0.;
    for (int i = 0; i < 3; i++) {
      float a = ${q('fa', -1.15).toFixed(3)} + float(i) * 2.0944;
      vec3 D = normalize(vec3(cos(a) * ${q('fr', 7).toFixed(2)}, ${q('fh', 5).toFixed(2)}, sin(a) * ${q('fr', 7).toFixed(2)}) - p);
      t += exp(-(1. - dot(R, D)) / ${q('fw', .16).toFixed(3)});
    }
    t = smoothstep(.04, .92, t * (.82 + .18 * clamp(g, 0., 2.)));
    return mix(${q('fm', .56).toFixed(3)}, pow(t, deep), amt);   // amt: how much of the sweep this wood takes; deep: over 1, it stays dark until the light is nearly on it
  }
  vec3 fadeWood(vec3 p, float g, float amt, float deep) {
    return exp(mix(log(vec3(${q('l0', .33).toFixed(3)}, ${q('l1', .215).toFixed(3)}, ${q('l2', .235).toFixed(3)})), log(vec3(${q('h0', 2.7).toFixed(3)}, ${q('h1', 4.4).toFixed(3)}, ${q('h2', 5).toFixed(3)})), fadeAt(p, g, amt, deep)));
  }`;
// a block's sides took the room's warm wall as the frame's did: the same correction (sideK), so a block reads as cut
// from the board
function sidesAsTop(m) {
  const prev = m.onBeforeCompile; m.customProgramCacheKey = () => 'block-sides';
  m.onBeforeCompile = (sh, r) => {prev(sh, r); sh.uniforms.sideK = BU.sideK; sh.uniforms.fadeT = fadeT; sh.uniforms.fadeV = fadeV;
    sh.fragmentShader = sh.fragmentShader.replace('uniform float gg;', 'uniform float gg; uniform vec3 sideK;' + (SW ? '\n' + FADE : ''))
      .replace('#include <map_fragment>', '#include <map_fragment>\n        if (abs(normalize(vUn).y) < .5) diffuseColor.rgb *= sideK;' + (SW ? '\n        diffuseColor.rgb *= fadeWood(vUw, 1., ' + q('fsq', .45).toFixed(3) + ', 1.);' : ''))};
  return m;
}
function underlit(m) {
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, glowU, {glowC});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vUw, vUn;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvUw = (modelMatrix * vec4(transformed, 1.)).xyz; vUn = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vUw, vUn; uniform vec3 gc, glowC; uniform float gg;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float dq = max(abs(vUw.x - gc.x), abs(vUw.z - gc.z)) - .41;
        float ul = gg * (1. - smoothstep(0., .95, dq)) * exp(-max(vUw.y, 0.) / .5) * mix(.5, 1.25, clamp(.5 - .5 * normalize(vUn).y, 0., 1.));
        totalEmissiveRadiance += diffuseColor.rgb * glowC * ul * ${q('under', 1.6).toFixed(3)};`);
  };
  return m;
}
// the red pieces as the red Soviet sets were made (Marcos, 21 Dec: "do the coloring of the pieces, high bar renders all, no
// cheap shortcuts"): pale maple, the board's own scan at its real size, its grain running up the piece as in a turned blank,
// dyed through with an aniline stain under a hard gloss. A dye is a filter the light crosses twice, so the wood keeps its
// own light and dark under it, and it soaks deepest where the wood is open, the grain's dark lines, which come out a deeper
// red than the figure between them. dyeC the stain's colour through one coat, dyeG: the coats on the closest wood, the
// coats more on the most open, the open wood's luminance, and where on the sheet this piece was cut
const MAPLE = [.774, .664, .484];
function dyed(target, o) {
  const m = underlit(wood('maple_board', [1, 1, 1], o)), prev = m.onBeforeCompile;
  const th = .8 + .42 * .44, u = {dyeC: {value: new THREE.Color(...target.map((t, i) => Math.pow(t / MAPLE[i], 1 / th)))}, dyeG: {value: new THREE.Vector4(.8, .42, .72, 0)}};
  m.onBeforeCompile = sh => {
    prev(sh); Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDo, vDn;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvDn = objectNormal; vDo = transformed * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDo, vDn; uniform vec3 dyeC; uniform vec4 dyeG;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        vec2 duv = vec2(vDo.y, vDo.x + dyeG.w) * ${(.055 / S / .5).toFixed(5)} + vec2(.31, .5);
        #define vMapUv duv
        #define vNormalMapUv duv
        #define vRoughnessMapUv duv`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        float dL = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722));
        diffuseColor.rgb *= pow(dyeC, vec3(dyeG.x + dyeG.y * smoothstep(dyeG.z, dyeG.z - .1, dL) + .3 * smoothstep(.6, .95, abs(normalize(vDn).y))));   // end grain, a tread's top, drinks more`);
  };
  m.customProgramCacheKey = () => 'dyed';
  return m;
}
const cloneMat = m => {const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c};
// the pieces under their polish show what stands around them (Marcos, 25 Dec: "How heavy the game will be if we put
// reflections and ray tracing to the pieces?" ... "Let's do the almost and the small"). Each point's ray is followed off its
// own curve: going up it lands on the cubes' room, its window on the side the light comes from; going down, on the board,
// which is flat, so the square it lands on is one division away: its cream or its walnut, the red felt, the dark frame, the
// table past it. Its edges soften with the distance, and a piece's foot, which mostly sees itself, stays dark. All of it in
// the coat's own reflection, so the ebony's hard polish shows it and the boxwood's satin only a breath
// (on eva04 first, to be looked at there; ?mirror=1 turns them on in the game)
const MIRROR = q('mirror', STUDIO ? 1 : 0);
function mirrored(m, key) {
  const prev = m.onBeforeCompile; m.customProgramCacheKey = () => 'mirrored-' + key;
  m.onBeforeCompile = (sh, r) => {prev(sh, r);
    for (const k of ['field', 'mk2', 'roomT', 'roomS', 'roomO', 'roomV', 'feltB', 'mirK', 'mirS', 'mirA', 'mirB', 'mirF', 'mirT']) sh.uniforms[k] = BU[k]; sh.uniforms.fadeV = fadeV;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec4 field, mk2[${MK}], roomV; uniform sampler2D roomT; uniform vec2 roomS, roomO, mirS; uniform vec3 fadeV, feltB, mirA, mirB, mirF, mirT, mirK;
      float mirTri(float x){return 1. - 2. * abs(mod(x + .5, 2.) - 1.);}   // 1 in the middle of an even square, -1 of an odd one, 0 on the line`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #ifdef USE_CLEARCOAT
        if (mirK.x + mirK.y > .002) {
          vec3 mN = inverseTransformDirection(geometryClearcoatNormal, viewMatrix), mV = isOrthographic ? fadeV : normalize(cameraPosition - vUw), mR = reflect(-mV, mN);
          vec3 mF = EnvironmentBRDF(geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness);
          float down = smoothstep(.02, -.1, mR.y);
          if (down > .001) {
            float mt = max(vUw.y, 0.) / max(-mR.y, .06); vec2 mh = vUw.xz + mR.xz * mt, mc = (mh - field.zw) / ${S.toFixed(3)}, me = max(-mc, mc - field.xy);
            float mw = .05 + mt * (.05 + material.clearcoatRoughness * .5), mo = max(me.x, me.y);
            float ch = clamp(mirTri(mc.x) / mw, -1., 1.) * clamp(mirTri(mc.y) / mw, -1., 1.);
            vec3 mb = mix(mirB, mirA, .5 + .5 * ch);
            vec2 ci = floor(mc); if (mo < 0.) {vec2 ce = min(fract(mc), 1. - fract(mc)); mb = mix(mb, feltB * 1.6, mk2[int(ci.y * field.x + ci.x)].z * smoothstep(0., mw, min(ce.x, ce.y) + mw * .3));}
            mb = mix(mb, mirF, smoothstep(-mw, mw, mo)); mb = mix(mb, mirT, smoothstep(.45 - mw, .45 + mw, mo));
            mb *= smoothstep(.0, .55, mt);
            clearcoatSpecularIndirect = clearcoatSpecularIndirect * (1. - down * mirK.z) + mb * mF * (down * mirK.y);
          }
          if (mR.y > -.02 && roomV.z > .002) {
            vec2 mg = vec2(mR.x < 0. ? -1. : 1., mR.z < 0. ? -1. : 1.), ma = (roomV.w - vUw.xz * mg) / max(abs(mR.xz), vec2(1e-4));
            bool mz = ma.y < ma.x; float md = min(ma.x, ma.y); vec2 mf = mz ? vec2(0., mg.y) : vec2(mg.x, 0.), ms = vec2(-mf.y, mf.x);
            vec2 mu = vec2(.5 + dot(vUw.xz + mR.xz * md, ms) / roomS.x + dot(roomO, ms) * .6, (vUw.y + mR.y * md + .3) / ${q('mrh', 6).toFixed(2)} + dot(roomO, mf) * .6);
            vec2 mm = smoothstep(vec2(0.), vec2(.1, .1), mu) * smoothstep(vec2(0.), vec2(.1, .16), 1. - mu);
            vec3 mc2 = texture2D(roomT, clamp(mu, 0., 1.)).rgb; float ml = dot(mc2, vec3(.2126, .7152, .0722)); mc2 = mix(vec3(ml), mc2, .72) * (.12 + 2. * ml);
            clearcoatSpecularIndirect += mc2 * mF * (mirK.x * roomV.z * mm.x * mm.y * mix(.18, 1., clamp(dot(mf, mirS) * 1.3, 0., 1.)));
          }
        }
        #endif`);
  };
  return m;
}
// live shadows only on wood that faces the window: what is turned away from it is already dark in the render, and
// there the soft shadow map draws a false band (Marcos, 17 Dec, the tray's front edge: "What is this weird line here?")
function facing(m) {
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, glowU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFaceN, vWp;')
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvFaceN = normalize(transformedNormal);')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFaceN, vWp; uniform vec3 gc; uniform float gg;')
      .replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );',
        '#if NUM_DIR_LIGHTS > 0\n float face = smoothstep(.02, .2, dot(normalize(vFaceN), directionalLights[0].direction));\n#else\n float face = 1.;\n#endif\n float lamp = gg * (1. - smoothstep(.414, .914, max(abs(vWp.x - gc.x), abs(vWp.z - gc.z))));\n gl_FragColor = vec4(color, opacity * face * (1. - clamp(lamp, 0., 1.)) * (1.0 - getShadowMask()));');
  };
  return m;
}
// ---- eva00: the board itself live (Marcos, 21 Dec: "Live 3d, the game will be 3d at its core ... don't do cheap 2d masks
// on top"; "I think it ought to be a 3d render board, I see you faking it at some places"). The tray is cut here, in the
// scans' woods, under a lacquer (the photograph of a lacquered board, Figma 9:2): a deep, hard coat over a minimal
// tray (Marcos, 21 Dec: "keep it like ours ... minimal design"), the grain real in every part of it, and the pieces
// shown in it below their feet, blurred. Everything the game marks on a square is part of the wood's
// own shader, so it lies on the square, under the coat, tips and leans with the tray and is hidden by what stands in
// front of it: the lit squares, the red ones, the dots and rings, the slots, the flashes, the crowning rail, the won
// tray staining red ring by ring. And each square's name is carved into it before the coat (Marcos: "Board numbers a1,
// a2... all is carved into the 3d board before the lacquer like a real board"): the carving takes the light and the
// dirt, the coat runs flat over it. ?live=0 the rendered tray of before.
const LIVE = q('live', 1) > 0;
// the reflection: 2 a half-size picture of the pieces and its blur, 1 a third-size one (a phone's), 0 none (Marcos, 21 Dec: "Look at
// that blurred reflection, we could have active reflection")
const coarse = matchMedia('(pointer: coarse)').matches;
let REFL = q('refl', 2);   // a phone's at half size too: at a third its edges crawled
const MK = 40, RIM = .13, T = .36, RAIL = .34, CR = .22;
const BU = {
  field: {value: new THREE.Vector4(4, 5, -FIELD / 2, -DEPTH / 2)},   // columns, rows, the field's far left corner
  mk: {value: Array.from({length: MK}, () => new THREE.Vector4())},  // lit, threatened, dot, dot's kind
  mk2: {value: Array.from({length: MK}, () => new THREE.Vector4())}, // blocked, flash, red, slot
  mkOn: {value: 0},   // whether any square is lit: with none the wood skips looking at all twenty for their light
  carve: {value: null}, carveOn: {value: 0}, reflOn: {value: 0}, reflK: {value: q('reflK', 1)},
  // the mirror (reflect below): the two lacquered planes, the squares' and the rim's, each seen from its mirrored eye, side
  // by side in one picture with a gap between; its sharp level, two blurred ones, and the height above the wood blurred
  rmF: {value: new THREE.Matrix4()}, rmR: {value: new THREE.Matrix4()}, rL0: {value: null}, rL1: {value: null}, rL2: {value: null}, rLH: {value: null},
  rHalf: {value: new THREE.Vector2(.5, .5)}, rPx: {value: 1}, rSpread: {value: q('spread', .035)}, rHmax: {value: 3},
  feltA: {value: new THREE.Color()}, feltB: {value: new THREE.Color()}, feltD: {value: new THREE.Color()}, wt: {value: -1}, wo: {value: 1}, goal: {value: new THREE.Vector2()}, edge: {value: new THREE.Vector4()},
  // the room in the lacquer (roomSeen below): its picture, how big it lies on the board, where it has slid to, and roomV:
  // how high a wall goes for each step off it, nothing, how much of it shows, how far the walls stand
  roomT: {value: null}, roomS: {value: new THREE.Vector2(q('rsx', 8), q('rsy', 8))}, roomO: {value: new THREE.Vector2()}, roomV: {value: new THREE.Vector4(0, -1, 0, 0)}, roomK: {value: 1}, roomP: {value: new THREE.Vector2()}, roomE: {value: new THREE.Vector4(0, 1, 0, 0)},
  // the pieces' own reflections (mirrored): how much, where the light comes from, and the colours of what lies under them
  mirK: {value: new THREE.Vector3()}, mirS: {value: new THREE.Vector2(-1, 0)}, mirA: {value: new THREE.Color()}, mirB: {value: new THREE.Color()}, mirF: {value: new THREE.Color()}, mirT: {value: new THREE.Color()},
  rimY: {value: RIM}, stainK: {value: new THREE.Vector3(1, 1, 1)}, sideK: {value: SW ? new THREE.Vector3(q('skr', 1.2), q('skg', 1.3), q('skb', 1.55)) : new THREE.Vector3(q('skr', 1.15), q('skg', 1.5), q('skb', 1.8))}, sideF: {value: new THREE.Vector3(q('sfr', .8), q('sfg', .95), q('sfb', 1.1))}, inlay: {value: 1}, gg: glowU.gg, glowC: {value: new THREE.Color(1, .55, .36)},
};
// the reflection's blur is the wood's (Marcos, 21 Dec: "Mind that the reflexión gets blurred by the texture"): where the
// grain's coat is smooth the pieces show nearly sharp, where it is rough they go soft, and the grain's own relief bends them
// the red square is felt, not wood (Marcos, 22 Dec: "make the red square none wood more like a felp, with the noise
// gradient approach of the app icon"): a piece of red cloth let into the board. Its colour is the icon's radial gradient,
// bright a third of the way down and deep at the corners, and its nap the icon's: fine dark and warm fibres, thin at the
// far edge and thicker toward the near one. No lacquer over it: it is rough, takes no reflection, the pieces' shadows
// fall soft on it, and the wood's edge keeps a thin dark round it. The square's name is pressed into the cloth. One
// surface for both: the pocket's red square (kind 'felt') and the one laid under the crimson king (mk2.z)
const FELT = `
  float fh(vec2 p){vec3 q3 = fract(vec3(p.xyx) * .1031); q3 += dot(q3, q3.yzx + 33.33); return fract((q3.x + q3.y) * q3.z);}
  float fn(vec2 p){vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(fh(i), fh(i + vec2(1., 0.)), f.x), mix(fh(i + vec2(0., 1.)), fh(i + 1.), f.x), f.y);}
  // the nap at a size, gone where a pixel is wider than a fibre so it never sparkles
  float nap(vec2 p, float w){return mix(.5, fn(p), 1. - smoothstep(.6, 1.6, w)) * .6 + mix(.5, fn(p * 2.03 + 17.), 1. - smoothstep(.6, 1.6, w * 2.)) * .4;}
  vec3 feltC(vec2 f, vec2 id, float w, out float h){
    vec2 p = (f + id * 1.37) * vec2(${q('fnx', 128).toFixed(1)}, ${q('fny', 98).toFixed(1)});
    float g = clamp(length(f - vec2(.5, .3)) / .85, 0., 1.);
    // the icon's gradient at under half its strength (Marcos, 22 Dec: "Not too strong the radial, not too noisy")
    vec3 c = mix(feltB, g < .55 ? mix(feltA, feltB, g / .55) : mix(feltB, feltD, (g - .55) / .45), ${q('fgr', .4).toFixed(2)});
    float down = mix(${q('fn0', .35).toFixed(2)}, 1., smoothstep(.1, 1., f.y)) * ${q('fnk', .45).toFixed(2)};
    float d = nap(p, w), l = nap(p + 61.7, w); h = d - l;
    c = mix(c, feltD * .22, clamp((d - .42) * 2.6, 0., 1.) * down);
    c = mix(c, feltA * 1.5 + .03, clamp((l - .46) * 2.6, 0., 1.) * down * .8);
    // down its rolled edge the cloth goes into the dark of the seam
    return c * mix(.3, 1., smoothstep(${q('fe0', -.075).toFixed(3)}, -.004, vLw.y));
  }`;
// a frame's faces, rounded where it turns a corner: an extruded shape is flat face by face, and drawn at every pixel of the
// phone its corners showed the steps. Each vertex takes the mean of the faces beside it along the same band (the wall with
// the wall, each strip of the soft edge with itself), so nothing of the flat top or the wall is bent up or down
function roundTurns(g) {
  const p = g.attributes.position, n = g.attributes.normal, at = new Map(), out = new Float32Array(n.count * 3);
  const key = i => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)},${Math.round(n.getY(i) * 12)}`;
  for (let i = 0; i < n.count; i++) {const k = key(i); (at.get(k) ?? at.set(k, []).get(k)).push(i)}
  for (const l of at.values()) for (const i of l) {
    let x = 0, y = 0, z = 0; const a = [n.getX(i), n.getY(i), n.getZ(i)], seen = [];
    for (const j of l) {const b = [n.getX(j), n.getY(j), n.getZ(j)]; if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < .9 || seen.some(c => Math.abs(c[0] - b[0]) + Math.abs(c[2] - b[2]) < 1e-3)) continue; seen.push(b); x += b[0]; y += b[1]; z += b[2]}
    const d = Math.hypot(x, y, z) || 1; out.set([x / d, y / d, z / d], i * 3);
  }
  n.array.set(out); n.needsUpdate = true;
}
function lacquer(m, kind, calm = 0, fade = false) {
  m.customProgramCacheKey = () => 'lacquer-' + kind + calm + (fade ? '-fade' : '');
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, BU, {fadeT, fadeV});
    // the frame's sides took the warm room in their coat at a glance and read red-brown under the board (Marcos, 22 Dec:
    // "the frame has to match"): their coat throws back less, so the edge is the top's wood
    if (kind === 'frame') sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
      {float lie = smoothstep(${q('gl0', .3).toFixed(2)}, ${q('gl1', .9).toFixed(2)}, abs(vLn.y));   // and as the edge turns down it lets go of the room little by little: seen at a glance, a rim one pixel wide drew a light line round the dark board
      material.clearcoat *= mix(${q('gls', .12).toFixed(2)}, 1., lie); material.specularColor *= mix(.4, 1., lie); material.specularF90 *= mix(${q('gls', .12).toFixed(2)}, 1., lie);
      #ifdef USE_SHEEN
      material.sheenColor *= lie;
      #endif
      }`);
    // the felt takes no coat, so no mirror either; what sheen it has is the red of its own fibres
    else sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
      material.clearcoat *= 1. - felt; material.specularColor *= 1. - .8 * felt; material.specularF90 *= 1. - .8 * felt;
      #ifdef USE_SHEEN
      material.sheenColor = mix(material.sheenColor, feltA * (.5 + ${q('fsh', 2.8).toFixed(2)} * smoothstep(.999, .8, vLn.y)), felt);   // the fibres stand up where the cloth turns over the edge, and catch the light there
      material.sheenRoughness = mix(material.sheenRoughness, .7, felt);
      #endif`);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLw, vLn;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvLw = (modelMatrix * vec4(transformed, 1.)).xyz; vLn = normalize(mat3(modelMatrix) * objectNormal);');
    const SQ = (kind !== 'frame' ? '#define LQ_SQ\n' : '#define LQ_FRAME\n') + (kind === 'felt' ? '#define LQ_FELT\n' : '') + (calm ? `#define LQ_CALM ${calm.toFixed(2)}\n` : '') + (SW ? '#define LQ_SEAM\n' : '') + (fade ? '#define LQ_FADE\n' : '');
    sh.fragmentShader = SQ + sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vLw, vLn; uniform vec4 field, edge; uniform vec4 mk[${MK}], mk2[${MK}]; uniform sampler2D carve;
      uniform float mkOn, carveOn, reflOn, reflK, wt, wo, rimY, inlay, gg, rPx, rSpread, rHmax; uniform vec2 goal, rHalf; uniform vec3 glowC, feltA, feltB, feltD;
      uniform mat4 rmF, rmR; uniform sampler2D rL0, rL1, rL2, rLH, roomT; uniform vec3 sideF, stainK; uniform vec2 roomS, roomO, roomP; uniform vec4 roomV, roomE; uniform float roomK;
      float lq(vec3 c){return dot(c, vec3(.2126, .7152, .0722));}
      float carved(vec2 u){return texture2D(carve, u).r;}
      ${kind !== 'frame' ? FELT : ''}
      ${fade ? FADE : 'uniform vec3 fadeV;'}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        #if defined(LQ_SQ) && !defined(LQ_FELT)
          // where the wrapped square lies there is no wood under it: its rolled edge goes down into the seam
          {vec2 cw = floor((vLw.xz - field.zw) / ${S.toFixed(3)}); if (cw.x >= 0. && cw.y >= 0. && cw.x < field.x && cw.y < field.y && mk2[int(cw.y * field.x + cw.x)].z > .985) discard;}
        #endif
        #ifdef LQ_FRAME
          // the frame's grain laid per point, not per triangle (one triangle of the frame's top can reach from a side rail to
          // the near one, and its grain came out sheared): each rail's streaks along it, the rails meeting on a mitre
          vec2 fuv; {vec3 an = abs(vLn); float dx = abs(vLw.x) + field.z, dz = abs(vLw.z) + field.w; bool side = dx > dz;
            #ifdef LQ_SEAM
            // one plank round the frame (Marcos, 22 Dec: "No clear cut color change between the pieces of the frame, more
            // seamless. Like the reference board"): each rail read along its length and by its distance in from the outer
            // edge, so all four show the same band of the sheet and meet on the mitre in one tone, the grain only turning
            fuv = an.y > .5 ? (side ? vec2(vLw.z, -dx) : vec2(vLw.x, -dz)) : an.x > an.z ? vec2(vLw.z, vLw.y) : vec2(vLw.x, vLw.y);
            fuv.y += ${q('swv', 0).toFixed(3)};   // which band of the sheet the plank is
            #else
            fuv = an.y > .5 ? (side ? vec2(vLw.z, vLw.x) : vLw.xz) : an.x > an.z ? vec2(vLw.z, vLw.y) : vLw.xy;
            #endif
            fuv = fuv * ${KW.toFixed(5)} + .5;}
          #define vMapUv fuv
          #define vNormalMapUv fuv
          #define vRoughnessMapUv fuv
        #endif
        #if defined(LQ_SQ) && defined(LQ_FADE)
          // every dark square its own cut of the sheet, its grain turned a little one way or the other, as a board's are
          // sawn and laid (Marcos, 22 Dec, the rosewood board again: "Can we match this one a bit more?"): they
          // were cut apart already, but every one with its streaks dead straight down the files
          vec2 cutI = floor((vLw.xz - field.zw) / ${S.toFixed(3)}); float cutH = fract(sin(dot(cutI, vec2(12.9898, 78.233))) * 43758.5453), cutH2 = fract(cutH * 57.31), cutH3 = fract(cutH * 91.7);
          float cutA = (cutH2 - .5) * ${q('cta', .5).toFixed(3)}; mat2 cutM = mat2(cos(cutA), -sin(cutA), sin(cutA), cos(cutA)) * ${(KW * q('ctk', 1)).toFixed(5)};
          // and the figure wanders as rosewood's does, never a ruled line
          vec2 cutP = vec2(vLw.z, vLw.x); cutP.y += ${q('ctw', .02).toFixed(3)} * (sin(cutP.x * 3.1 + cutH * 40. + cutP.y * 1.7) + .3 * sin(cutP.x * 7.3 + cutH2 * 40. - cutP.y * 2.9));
          vec2 cutUv = cutM * cutP + vec2(cutH, cutH3) * 2.;
          #define vMapUv cutUv
          #define vNormalMapUv cutUv
          #define vRoughnessMapUv cutUv
        #endif`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        #if defined(LQ_SEAM) && defined(LQ_FRAME)
          // the joint itself: both rails read with their own true gradients (the sampler's jump at the mitre drew a dotted
          // line) and run into each other over a hair's width
          if (abs(vLn.y) > .5) {
            vec3 px = dFdx(vLw), py = dFdy(vLw); vec2 sg = sign(vLw.xz);
            float ex = abs(vLw.x) + field.z, ez = abs(vLw.z) + field.w; const float K = ${KW.toFixed(5)}, V = ${q('swv', 0).toFixed(3)};
            vec3 cs = textureGrad(map, vec2(vLw.z, V - ex) * K + .5, vec2(px.z, -sg.x * px.x) * K, vec2(py.z, -sg.x * py.x) * K).rgb;
            vec3 cf = textureGrad(map, vec2(vLw.x, V - ez) * K + .5, vec2(px.x, -sg.y * px.z) * K, vec2(py.x, -sg.y * py.z) * K).rgb;
            diffuseColor.rgb = diffuse * mix(cf, cs, smoothstep(-.03, .03, ex - ez));
          }
        #endif
        #if defined(LQ_SQ) && defined(LQ_FADE)
          // read with the plank's own gradients: the jump from one cut to the next drew a line along the joint
          {vec3 px = dFdx(vLw), py = dFdy(vLw); sampledDiffuseColor = textureGrad(map, cutUv, cutM * vec2(px.z, px.x), cutM * vec2(py.z, py.x)); diffuseColor.rgb = diffuse * sampledDiffuseColor.rgb;}
        #endif
        #ifdef LQ_FRAME
        float stainL = lq(diffuseColor.rgb);
        #endif
        #ifdef LQ_FADE
          {float g = lq(sampledDiffuseColor.rgb) / max(lq(texture2D(map, vMapUv, 14.).rgb), 1e-3);
           
             #ifdef LQ_SQ
             diffuseColor.rgb *= fadeWood(vLw, g, ${q('fsq', .45).toFixed(3)}, 1.);
             #else
             // the frame's whole sweep, dark wood into walnut where the squares' boards go into blonde: at six tenths of it, darkened,
             // it was one flat brown (Marcos, 25 Dec: "Don't lose the gradient into walnut that used to be into blonde")
             // and the walnut kept to the light itself (26 Dec): dark chocolate until it is nearly on it
             stainL = lq(sampledDiffuseColor.rgb * stainK * fadeWood(vLw, g, 1., 1.9));
             diffuseColor.rgb = diffuse * mix(vec3(1.), sampledDiffuseColor.rgb / max(texture2D(map, vMapUv, 14.).rgb, vec3(1e-3)), ${q('cgr', .85).toFixed(2)})
               * pow(vec3(${q('hr', 14.7).toFixed(2)}, ${q('hg', 11.5).toFixed(2)}, ${q('hb', 7.1).toFixed(2)}), vec3(fadeAt(vLw, g, 1., ${q('cdp', 4.6).toFixed(2)})));
             #endif
           }
        #endif
        #ifdef LQ_CALM
          // the board's wood: its colour the stain's, the scan's grain its light and dark only, quieter by half (as the
          // render calmed it: RS_CALM)
          {vec3 mn = texture2D(map, vMapUv, 14.).rgb; float gr = lq(sampledDiffuseColor.rgb) / max(lq(mn), 1e-3);
           diffuseColor.rgb = diffuse * mix(1., gr, LQ_CALM);}
        #endif
        #ifdef LQ_FRAME
          // its sides face the room's warm wall and the table's bounce: their wood taken toward the top's grey so the edge
          // reads as the same board
          if (abs(vLn.y) < .5) diffuseColor.rgb *= sideF;
        #endif
        vec2 fc0 = (vLw.xz - field.zw) / ${S.toFixed(3)}, ic = floor(fc0), fq = fc0 - ic;
        bool inF = ic.x >= 0. && ic.y >= 0. && ic.x < field.x && ic.y < field.y;
        vec4 m1 = vec4(0.), m2 = vec4(0.);
        float edgeD = min(min(fq.x, 1. - fq.x), min(fq.y, 1. - fq.y));
        #ifdef LQ_SQ
          if (inF) {int ci = int(ic.y * field.x + ic.x); m1 = mk[ci]; m2 = mk2[ci];}
          // no two squares cut alike: each a shade lighter or darker than its neighbour
          diffuseColor.rgb *= .92 + .16 * fract(sin(dot(ic, vec2(12.9898, 78.233))) * 43758.5453);
          // the red square's felt, in its pocket or where the game lays one (the crimson king's, under him)
          // (a pixel's width on the cloth measured here, outside the branch, where a gradient is always defined)
          float feltH = 0., feltW = max(length(dFdx(fc0)), length(dFdy(fc0))) * 128.;
          #ifdef LQ_FELT
            float felt = 1.;
          #else
            float felt = m2.z;
          #endif
          // down a block's side the light goes, the wood with it, not a black line under a thin plate
          if (vLn.y < .5) diffuseColor.rgb *= mix(vec3(.3, .17, .09), vec3(1.), smoothstep(${q('sd1', -.13).toFixed(3)}, 0., vLw.y));
          if (felt > 0.) diffuseColor.rgb = mix(diffuseColor.rgb, feltC(fq, ic, feltW, feltH), felt);
          // lit from under, the wood takes the lamp's amber
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1., .62, .26), m1.x * .75);
          // the name, carved: the cut holds the dark of its depth
          vec2 cu = (vLw.xz - field.zw) / (field.xy * ${S.toFixed(3)});
          float ch = carveOn * carved(cu);
          float lw = smoothstep(.05, .25, lq(diffuseColor.rgb));
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb * 1.9 + .02, diffuseColor.rgb * .3, max(lw, felt)), ch);
          // where a block will rise, the seam it will come out of (Marcos, 23 Dec: "let's have it be a seam which have a shadow
          // in it and glows into white light so it becomes clear what's about to come"): a groove cut round the square just
          // outside the block, dark down in it, the lip away from the window catching it, the wood inside shaded along the
          // cut; on the turn before, white light comes up through it (seamL) and out over the wood on both sides
          vec2 sq2 = abs(fq - .5) - .395; float sl = length(max(sq2, 0.)) + min(max(sq2.x, sq2.y), 0.) - .062;   // 0 along the groove's middle, its corners round
          float seamP = max(length(vec2(dFdx(fc0).x, dFdy(fc0).x)), length(vec2(dFdx(fc0).y, dFdy(fc0).y)));
          float seamC = m2.w > 0. ? smoothstep(.026 + seamP, .026 - seamP, abs(sl)) : 0., seamOn = min(1., m2.w * 2.), seamLit = clamp(m2.w * 2. - 1., 0., 1.);
          vec2 sn = abs(fq.x - .5) > abs(fq.y - .5) ? vec2(sign(fq.x - .5), 0.) : vec2(0., sign(fq.y - .5));
          float far = max(0., dot(sn, normalize(vec2(.8, .45)))) * smoothstep(-.014, .024, sl);
          diffuseColor.rgb *= 1. - seamOn * .42 * smoothstep(-.11, -.015, sl) * step(sl, 0.);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * (.07 + .3 * far), seamC * seamOn);
          // the dots and the rings: inlay of pale holly, or red where the move is answered
          float dd = length(fq - .5);
          float isRisk = m1.w == 2. || m1.w == 4. ? 1. : 0.;
          vec3 inl = mix(vec3(.95, .82, .55), vec3(.78, .17, .08), isRisk);
          float dot1 = m1.w < 2.5 ? smoothstep(.078, .07, dd) : smoothstep(.025, .016, abs(dd - .39));
          diffuseColor.rgb = mix(diffuseColor.rgb, inl, m1.z * dot1);
        #else
          // the crowning rail: the far rail red over the column where the pawn is crowned, from its outside to the square
          float cx = (vLw.x - field.z) / ${S.toFixed(3)} - edge.x;
          float onE = edge.y * step(vLw.z, field.w + .004) * smoothstep(.04, .07, cx) * smoothstep(.96, .93, cx);
          // (as bright as it was on the walnut: the frame gone dark, it was lost in it)
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(stainL) * vec3(${q('er', 9).toFixed(2)}, ${q('eg', .9).toFixed(2)}, ${q('eb', .7).toFixed(2)}), onE * .9);
        #endif
        // the won tray: every wood of it stained red, square by square in rings out from the red square, each flapping
        // down from its far edge on a spring, the frame in squares of the same size as the rings reach it
        if (wt >= 0.) {
          float d = max(abs(ic.x - goal.x), abs(ic.y - goal.y));
          vec2 dv = ic - goal; float sw = fract(atan(dv.y, dv.x) / 6.28318 + 1.);
          float p = clamp((wt - (d < .5 ? .02 : .18 + (d - 1.) * .24 + .16 * sw)) / .55, 0., 1.), qq = p - 1.;
          float e = 1. + 2.70158 * qq * qq * qq + 1.70158 * qq * qq, hw = .5 * mix(.35, 1., e);
          float mm = smoothstep(e + .02, e - .02, fq.y) * smoothstep(hw + .02, hw - .02, abs(fq.x - .5)) * min(1., p * 4.);
          if (p >= 1.) mm = 1.;
          #ifdef LQ_FRAME
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(stainL) * vec3(6., .6, .5), mm * wo);   // the frame's dark wood takes more of it to read red
          #else
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lq(diffuseColor.rgb)) * vec3(1.55, .25, .2), mm * wo);
          #endif
        }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        #ifdef LQ_SQ
        roughnessFactor = mix(roughnessFactor, 1., felt);
        #endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        #ifdef LQ_SQ
        // none of the wood's relief under the cloth, only its own nap
        if (felt > 0.) normal = normalize(mix(normal, nonPerturbedNormal, felt) + (viewMatrix * vec4(feltH, 0., -feltH, 0.)).xyz * felt * ${q('fnb', .12).toFixed(2)});
        if (carveOn > 0. && vLn.y > .9) {
          vec2 px = 1. / vec2(textureSize(carve, 0));
          float hx = carved(cu + vec2(px.x, 0.)) - carved(cu - vec2(px.x, 0.)), hz = carved(cu + vec2(0., px.y)) - carved(cu - vec2(0., px.y));
          normal = normalize(normal + (viewMatrix * vec4(hx * 2.2, 0., hz * 2.2, 0.)).xyz);
        }
        #endif`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float rimL = smoothstep(.13, 0., edgeD);
        #ifdef LQ_SQ
          // a lit square: a lamp under its veneer, the light coming through the wood amber, as light through a leaf of veneer
          // does, brightest at its edges (Marcos, 21 Dec: the lit square "doesn't work": a glow added on pale maple only
          // whitened it, so the light is in its colour too)
          float thru = .55 + .45 * smoothstep(.02, .5, lq(diffuseColor.rgb));
          totalEmissiveRadiance += vec3(1., .5, .16) * m1.x * thru * (.3 + 1.3 * rimL);
          totalEmissiveRadiance += vec3(1., .22, .09) * m1.y * thru * (.6 * rimL + .25);
          totalEmissiveRadiance += vec3(1., .16, .07) * m2.x * .6 * rimL;
          // the red square's beat: the same lamp, red, from its edges, never over its name
          totalEmissiveRadiance += vec3(1., .2, .07) * m2.y * (.12 + .5 * rimL);
          totalEmissiveRadiance += inl * m1.z * dot1 * .18;
          // the light in the seam comes up from its floor: white hot down the middle, dying up the walls, which stay dark at
          // the lips, so it reads as light in a cut, on the maple as on the walnut, and not as a white line; the wood along
          // it takes the light, the maple, pale already, much less of it
          float seamW = exp(-sl * sl / .00011), seamA = exp(-sl * sl / .0003) * seamC;
          totalEmissiveRadiance += seamLit * ((vec3(1., .98, .95) * seamW * 1.5 + vec3(1., .74, .48) * seamA * .22) * seamC + (diffuseColor.rgb + .05) * vec3(1., .95, .86) * mix(2.2, .12, smoothstep(.04, .3, lq(diffuseColor.rgb))) * exp(-max(abs(sl) - .024, 0.) / .05) * (1. - seamC));
          if (inF && abs(ic.x - goal.x) < .5 && abs(ic.y - goal.y) < .5) totalEmissiveRadiance += diffuseColor.rgb * glowC * gg * 2.2;
        #else
          totalEmissiveRadiance += vec3(1., .12, .05) * onE * edge.z * .8;
        #endif
        // what a lit square throws under the coat onto the wood round it, falling off with the distance
        if (mkOn > .5) {vec3 sp = vec3(0.); int nc = int(field.x * field.y);
         for (int i = 0; i < ${MK}; i++) {
           if (i >= nc) break;
           float a = mk[i].x, b = mk[i].y, sm = max(0., mk2[i].w * 2. - 1.); if (a + b + sm < .002) continue;
           vec2 cc = field.zw + (vec2(float(i - (i / int(field.x)) * int(field.x)), float(i / int(field.x))) + .5) * ${S.toFixed(3)};
           vec2 dd2 = max(abs(vLw.xz - cc) - ${(S / 2).toFixed(3)}, 0.); float d = length(dd2);
           #ifdef LQ_SQ
           if (d <= 0.) continue;   // the frame's lip over a ledge square takes its light too
           #endif
           sp += (vec3(1., .66, .3) * a + vec3(1., .22, .09) * b * .7) * exp(-d / .16) + vec3(1., .95, .86) * sm * .7 * exp(-d / .07);
         }
         totalEmissiveRadiance += sp * .32 * (.35 + .65 * smoothstep(.02, .5, lq(diffuseColor.rgb)));}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // the pieces in the coat: the coat is a mirror, so what shows in it is the room and the pieces as seen from the eye
        // turned over under the wood (a camera mirrored in each plane, reflect below), in the coat's own reflection: its
        // Fresnel, the room shut out where a piece stands in it. A glossy coat blurs what is further from it, so each
        // point's blur grows with its height over the wood (Marcos, 21 Dec: "not real 3d on the surface but a cheap mask")
        #ifdef USE_CLEARCOAT
        // the room first (Marcos, 25 Dec: "Dark frame ought to be more reflective, where are the reflections? Also use the
        // reflection room we used for the cubes, only here ought to be blurred a bit, like a chess board reflection"). The
        // board is seen without perspective, so every ray off its flat top goes the same way, and a room far off (the
        // environment map) gives back one point of itself: a sheen, never a picture. The cubes' room is near instead, its
        // window wall on each of the four sides, and each ray is followed to where it lands: near you the top of the
        // window, further off its foot, the desk and the lamp, upside down as in any table top; seen from straight above,
        // the ceiling, which has nothing. Soft, bent a little by the wood's relief, and strongest in the frame's dark wood
        float wallK = 1.;
        if (roomE.w > .5) reflectedLight.indirectDiffuse *= roomE.w - .5;   // eva05's look: the room's light fills the shadows less, its reflection stays (Marcos, 27 Dec: "a bit more strong shadow like the film one")
        #ifdef LQ_FRAME
        // (eva05's lens shows the frame's inner wall side on, which the game's flat eye never does: the squares stand
        // against it and the room does not reach down there, so it takes little of the room's light; the rounded edge
        // above it turns from that to the rail's own top, never a bright line of its own. Marcos, 27 Dec: "There's like a
        // white line in that border", "you still have that white bevel thing")
        if (roomE.w > .5 && vLn.y < .995 && vLw.y > -.02 && abs(vLw.x) < .1 - field.z && abs(vLw.z) < .1 - field.w) {
          wallK = mix(mix(${q('fwall', .06).toFixed(2)}, .4, smoothstep(0., rimY, vLw.y)), 1., smoothstep(.5, .995, vLn.y));
          reflectedLight.indirectSpecular *= wallK; reflectedLight.indirectDiffuse *= wallK; clearcoatSpecularIndirect *= wallK;
        }
        // and through that lens the window lies along a whole rail at some turns of the board, and reads as a pale stripe
        // painted on it: the frame takes a little less of it there
        if (roomE.w > .5) wallK *= ${q('frfr', .85).toFixed(2)};
        #endif
        if (roomV.z > .002 && vLn.y > .5) {
          // (roomE: through a real lens, eva05's, the room is still met along the eye's one line, as the game's flat eye meets
          // it: from a near eye the window stretched over the whole board and no square showed any of it)
          vec3 rv = isOrthographic ? fadeV : roomE.w > .5 ? roomE.xyz : normalize(cameraPosition - vLw), rr = reflect(-rv, vec3(0., 1., 0.));
          vec2 rh = rr.xz, rg0 = vec2(rh.x < 0. ? -1. : 1., rh.y < 0. ? -1. : 1.), rq = vLw.xz - roomP, rt = (roomV.w - rq * rg0) / max(abs(rh), vec2(1e-4));   // the game's eye looks dead along one side: no wall is ever met on the other
          bool rz = rt.y < rt.x; float rd = rz ? rt.y : rt.x;
          vec2 rf = rz ? vec2(0., rg0.y) : vec2(rg0.x, 0.), rs = vec2(-rf.y, rf.x);
          vec2 ru = vec2(${q('rcx', .545).toFixed(3)} + dot(rq + rh * rd, rs) / roomS.x + dot(roomO, rs), ${q('rcy', .47).toFixed(3)} + (rr.y * rd - roomV.w * roomV.x) / (roomS.y * roomV.x) + dot(roomO, rf));
          ru += (normal.xy - nonPerturbedNormal.xy) * ${q('rnb', .05).toFixed(3)};
          vec2 rg = smoothstep(vec2(0.), vec2(.14, .12), ru) * smoothstep(vec2(0.), vec2(.16, .2), 1. - ru);
          vec3 rc = texture2D(roomT, clamp(ru, 0., 1.)).rgb; rc = mix(vec3(lq(rc)), rc, .72); rc *= .12 + ${q('rhi', 2).toFixed(2)} * lq(rc);   // its lights brighter than a picture can hold, its lamp's yellow calmed: on dark wood it read as brass
          vec3 rb = EnvironmentBRDF(geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness);
          #ifdef LQ_FRAME
          // through the wood, never white on it (Marcos, 25 Dec: "Wood cannot have that much white, a little more wood, a
          // bit less reflection. On the dark wood frame I mean"): its light takes the frame's own colour and grain
          rb *= ${q('rfr', .8).toFixed(2)} * mix(vec3(1.), diffuseColor.rgb / max(max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), .02) * (.7 + 6. * lq(diffuseColor.rgb)), ${q('rtint', .6).toFixed(2)});
          #else
          rb *= ${q('rsq', .4).toFixed(2)};   // over the squares only a breath of it: they are what is played on
          #endif
          clearcoatSpecularIndirect += rc * rb * (roomK * roomV.z * rg.x * rg.y * wallK);
        }
        if (reflOn > .5 && vLn.y > .5) {
          bool rimP = vLw.y > rimY * .5;
          vec4 tc = (rimP ? rmR : rmF) * vec4(vLw, 1.);
          vec2 uv = tc.xy / tc.w + (normal.xy - nonPerturbedNormal.xy) * .004;
          // off the mirror's picture there is nothing to show: the reflection fades out at its edge rather than smear it
          // (an edge smeared flickers as the view moves; Marcos, 21 Dec: "there's a flicker on the reflection")
          vec2 eg = min(uv, 1. - uv); float inP = smoothstep(0., .025, min(eg.x, eg.y));
          uv = clamp(uv, vec2(.002), vec2(.998));
          uv = vec2(rimP ? 1. - rHalf.x + uv.x * rHalf.x : uv.x * rHalf.x, uv.y);
          vec4 hh = texture2D(rLH, uv); float h = hh.r / max(hh.g, .25) * rHmax;   // steady where a piece's edge thins out
          // the blur's width on the wood, in the mirror's pixels
          float rp = (h * rSpread + material.clearcoatRoughness * .05) * rPx / max(length(fwidth(vLw)), 1e-5);
          vec4 c0 = texture2D(rL0, uv), c1 = texture2D(rL1, uv), c2 = texture2D(rL2, uv);
          vec4 c = (rp < 3. ? mix(c0, c1, rp / 3.) : mix(c1, c2, clamp((rp - 3.) / 9., 0., 1.))) * inP;
          // the picture is premultiplied (pieces drawn over clear): laid on as it is, never divided by its cover, which
          // at a thin edge is near nothing and sparkles
          if (c.a > .002) {
            vec3 brdf = EnvironmentBRDF(geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness);
            clearcoatSpecularIndirect = clearcoatSpecularIndirect * (1. - clamp(c.a, 0., 1.)) + c.rgb * brdf * reflK;
          }
        }
        #endif`);
  };
  return m;
}
// the window wall in the lacquer: how much of it, how tall it lies; and it
// is big enough that its picture never runs out on the board (Marcos, 26 Dec: "I see no reflection on the lower part of the board, I
// think the room reflection you have it too high", then "make it bigger so it covers more"): the near rail mirrored its last 5%,
// faded out. Now the board, short or tall, lies between a tenth and 85% of its height, the lamp still at
// the far rail and the shelf of books on the right one (rcx). It
// slides under the hand as a reflection does, twice as far as the board turns (Marcos, 25 Dec: "Accelerometer sensitive")
function roomSeen(much, tall, wall = 3.7) {   // wall: how far each stands, just past the tray, so the windows meet at the corners as the eye goes round
  if (!BU.roomT.value) {const t = tex('room-window', true); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; BU.roomT.value = t}
  // how high a wall is lit: as high as the playing eye sees it over the board (sinE / cosE up for each step off)
  BU.roomV.value.set(sinE / cosE, 0, much, wall); BU.roomS.value.y = q('rsy', 8) * tall;
  BU.roomO.value.set(-tilt.x * q('rtx', .32), -tilt.y * q('rty', .3)); BU.roomK.value = q('rk', dark.matches ? 3.6 : 4.2);
  // the same room and the board in the pieces (mirrored): x the room, y the board, z how much of the studio's floor the board takes the place of
  const dk = dark.matches; BU.mirK.value.set(MIRROR * q('mrk', dk ? 2.4 : 4), MIRROR * q('mrb', dk ? 1.2 : 1.5), MIRROR * q('mrz', .7)); {const w = windowAt(weights(tilt.x, tilt.y)), l = Math.hypot(w.x, w.z) || 1; BU.mirS.value.set(w.x / l, w.z / l)}
  for (const [k, a, b] of [['mirA', 0xf4d2a5, 0xd2b48c], ['mirB', 0x7a3a1e, 0x6a2e16], ['mirF', 0x38160c, 0x2a140a], ['mirT', 0xe8dec8, 0x3a2c26]]) BU[k].value.set(dk ? b : a);
}
function dress() {
  const t = THEMES[dark.matches ? 'dark' : 'light'];
  // the pieces' woods as the Soviet set's photograph has them (Marcos, 21 Dec: "Your texture as well is subpar"): ebony
  // jet black under a hard polish that throws the room back in sharp lights, boxwood a pale cream-yellow with its grain
  // barely there under a satin varnish
  const finish = {ebony: {rough: .3, coat: 1, coatRough: .05, relief: .1, env: 1.1}, box: {rough: .42, coat: .55, coatRough: .16, relief: .14, env: .5},
    crimson: {rough: .48, coat: .7, coatRough: .22, relief: .3, env: .4}, garnet: {rough: .48, coat: .7, coatRough: .22, relief: .3, env: .4}};
  // the red ones dyed maple under a hard gloss (dyed above): the coat thick and polished, the wood under it smoothed
  const gloss = {rough: .4, coat: 1, coatRough: .07, relief: .12, sheen: 0, env: .55};
  const m = k => wood(t[k][0], t[k][1], finish[k] || {relief: .3});   // the block's grain quieter (Marcos, 17 Dec: "The veta wood is too visible")
  // the board under a hard lacquer: a thick clear coat polished nearly to a mirror, the grain's relief under it
  // the puzzles' board in the render's own colours (read off it, light and dark), its grain calmed
  const B = BOARD[dark.matches ? 'dark' : 'light']; BU.stainK.value.set(...B.stain);
  // under a lacquer the coat does the shining: the wood beneath is sealed in it, with no sheen of its own to grey the ebony
  const bq = (scan, k, kind, calm, relief = .55) => lacquer(wood(scan, B[k], {relief, coat: 1, coatRough: q('coatR', .06), rough: .55, env: .4, spec: q('bspec', .12)}), kind, q('calm', calm), k.startsWith('sw'));
  BU.inlay.value = dark.matches ? .32 : 1; for (const [k, c] of [['feltA', 0xec5a48], ['feltB', 0xc8301f], ['feltD', 0x8f1710]]) BU[k].value.set(c).multiplyScalar(q('fk', dark.matches ? .55 : .64)), BU[k].value.g *= q('fg', 1.35), BU[k].value.b *= q('fb', 1.45);   // the icon's three reds, their blue given back against the room's warm light
  mats = {felt: underlit(new THREE.MeshPhysicalMaterial({color: new THREE.Color(...t.felt), roughness: 1, sheen: 1, sheenRoughness: .45, sheenColor: new THREE.Color(.3, .55, .25)})),
    // the blocks a clearer, browner walnut than the squares they stand on (Marcos, 22 Dec: "Let's make the block a bit more walnut clear")
    block: sidesAsTop(underlit(wood(SW ? 'dark_wood:rich' : 'dark_wood:dye', SW ? B.sw.map((v, i) => v * q('blk', 1.2) * [1, q('blg', 1.3), q('blb', 1.24)][i]) : B.block.map(v => v / .5), {relief: .3, coat: 1, coatRough: .08, rough: .55, env: .4, spec: .12}))), box: mirrored(underlit(m('box')), 'plain'), ebony: mirrored(underlit(m('ebony')), 'plain'), crimson: mirrored(dyed(t.crimson, gloss), 'dyed'), garnet: mirrored(dyed(t.garnet, gloss), 'dyed'),
    bFrame: LIGHT_FRAME ? bq('maple_board', 'frameL', 'frame', .85) : (SW ? bq('sheesham', 'swf', 'frame', 0, .5) : bq('dark_wood:dye', 'frame', 'frame', 1.5, .7)), bA: bq('maple_board', 'a', 'sq', .85), bB: (SW ? bq('dark_wood:rich', 'sw', 'sq', 0, .5) : bq('dark_wood:dye', 'b', 'sq', 1.5, .7)), red: bq('dark_wood', 'red', 'felt'), base: new THREE.MeshBasicMaterial({color: new THREE.Color(.012, .005, .002)}),   // red: the felt
    floor: new THREE.ShadowMaterial({color: new THREE.Color(...t.shade), opacity: q('shade', t.shadeA) * 1.1}),
    catcher: facing(new THREE.ShadowMaterial({color: new THREE.Color(...t.shade), opacity: q('shade', t.shadeA)})),
    lifted: facing(new THREE.ShadowMaterial({color: new THREE.Color(...t.shade), opacity: q('shade', t.shadeA)}))};
  sun.color.set(t.sunC); sky.color.set(t.skyC); sky.groundColor.set(t.groundC);
  sun.intensity = q('sun', t.sun); sky.intensity = q('sky', t.sky); fill.intensity = q('fill', .45); rim.intensity = q('rim', .7);
}
dress();

// ---- grain: the scans have no UVs to ride on, so each surface takes the wood laid the way a joiner would: boards along
// their length, squares as a parquet, pieces turned with the grain running up them
// the board's woods at their real size (Marcos, 21 Dec: "I think the wood grain is too small"): a square (S) is 5.5 cm and a
// tile of tex/board-woods.py 50 cm, so a unit of the scene is .122 of a tile. The scans' streaks run along u.
const KW = q('kw', .055 / S / .5);
// each square its own part of the sheet, turned or not, as squares are cut from strips
const cut = (r, c) => [((r * 7 + c * 13) % 11) / 11 * .86 + .07, ((r * 5 + c * 3) % 7) / 7 * .86 + .07];
function boxUV(geo, k, scale = [1, 1, 1], along = () => 'x', off = [0, 0]) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * scale[0], y = p.getY(i) * scale[1], z = p.getZ(i) * scale[2], ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v;
    if (ay >= ax && ay >= az) [u, v] = along(x, z) === 'x' ? [x, z] : [z, x];
    else if (ax >= az) [u, v] = [z, y]; else [u, v] = [x, y];
    uv[i * 2] = u * k + off[0]; uv[i * 2 + 1] = v * k + off[1];
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}
// the blocks' eight cuts: u and v on the sheet, the turn (degrees), and the way round each lies (v down from the sheet's top, as the picture shows it)
const CUTS = [[.35, .15, 2, 1, 1], [.2, .555, -4, 1, 1], [.55, .25, 3, -1, 1], [.9, .55, 5, 1, -1], [.3, .735, -3, -1, 1], [.84, .075, -5, 1, 1], [.14, .07, 4, 1, -1], [.33, .925, -2, -1, -1]];
function cutUV(o, [cu, cv, deg, fx, fz]) {
  const geo = o.geometry.clone(), a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  boxUV(geo, KW, [o.scale.x * fx, o.scale.y, o.scale.z * fz]);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, u * c - v * s + cu, u * s + v * c + 1 - cv)}
  return geo;
}
function turnedUV(geo, k = .9) {
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z) / (2 * Math.PI) + .5;
    uv[i * 2] = y * k; uv[i * 2 + 1] = a * 1.4;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

// ---- the tray: its renders, summed by the tilt's weights (light adds up), drawn under everything on the lower canvas
const LAYERS = ['room', ...Object.keys(STATES)];
const trayMat = new THREE.ShaderMaterial({
  uniforms: Object.fromEntries([...LAYERS.flatMap(k => [[k, {value: null}], [k + 'W', {value: null}]]), ['w', {value: new THREE.Vector4()}], ['wc', {value: 1}],
    ['wt', {value: -1}], ['wo', {value: 1}], ['goal', {value: new THREE.Vector2()}]]),
  vertexShader: 'varying vec2 vUv; void main(){vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);}',
  // the won tray (Marcos, 17 Dec: "real light on the square, render it ... it should also include the frame"): its own
  // renders, the whole tray stained red and the red square a lamp, come in square by square in rings out from the red
  // square, each flapping down from its top edge on a spring, the frame in squares of the same size as the rings reach it
  fragmentShader: `uniform sampler2D room, c, l, r, f, b, roomW, cW, lW, rW, fW, bW; uniform vec4 w; uniform float wc, wt, wo; uniform vec2 goal;
    varying vec2 vUv;
    void main(){
      vec4 base = texture2D(room, vUv);
      vec3 lit = base.rgb + wc * texture2D(c, vUv).rgb + w.x * texture2D(l, vUv).rgb + w.y * texture2D(r, vUv).rgb
               + w.z * texture2D(f, vUv).rgb + w.w * texture2D(b, vUv).rgb;
      if (wt >= 0.) {
        // the squares as the renders lay them: the field from (128, 157.42) to (992, 1008.47) of the 1120 × 1290
        // render, cut at (44, 71) to 1032 × 1058; four columns of 216 px, five rows of 170.21
        vec2 cell = vec2((vUv.x * 1032. + 44. - 128.) / 216., ((1. - vUv.y) * 1058. + 71. - 157.42) / 170.21);
        vec2 ic = floor(cell), fc = cell - ic;
        float d = max(abs(ic.x - goal.x), abs(ic.y - goal.y));
        // each ring a quarter second after the last, its squares turning in one after another around it (Marcos, 17 Dec:
        // "make the tiles grow more cascaded so we can notice the red growing"); game.js celebrate keeps the same clock
        vec2 dv = ic - goal; float sw = fract(atan(dv.y, dv.x) / 6.28318 + 1.);
        float p = clamp((wt - (d < .5 ? .02 : .18 + (d - 1.) * .24 + .16 * sw)) / .55, 0., 1.), q = p - 1.;
        float e = 1. + 2.70158 * q * q * q + 1.70158 * q * q;
        float hw = .5 * mix(.35, 1., e);
        float m = smoothstep(e + .02, e - .02, fc.y) * smoothstep(hw + .02, hw - .02, abs(fc.x - .5)) * min(1., p * 4.);
        if (p >= 1.) m = 1.;
        m *= wo;
        vec4 wb = texture2D(roomW, vUv);
        vec3 won = wb.rgb + wc * texture2D(cW, vUv).rgb + w.x * texture2D(lW, vUv).rgb + w.y * texture2D(rW, vUv).rgb
                 + w.z * texture2D(fW, vUv).rgb + w.w * texture2D(bW, vUv).rgb;
        lit = mix(lit, won, m); base.a = mix(base.a, wb.a, m);
      }
      gl_FragColor = vec4(lit, base.a);
      #include <colorspace_fragment>
    }`,
  transparent: true, toneMapped: false, depthTest: false, depthWrite: false,
});
const trayScene = new THREE.Scene(), trayCam = new THREE.OrthographicCamera(0, 1, 0, -1, -1, 1);
const trayQuad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), trayMat); trayScene.add(trayQuad);
// the tray tipped (frameCamera): the same renders and the same won flap-in, read where the render's camera saw each point
const projMat = new THREE.ShaderMaterial({
  uniforms: {...trayMat.uniforms, play: {value: new THREE.Matrix4()}},
  vertexShader: 'uniform mat4 play; varying vec2 vUv; void main(){vec4 w = modelMatrix * vec4(position, 1.); vUv = (play * w).xy; gl_Position = projectionMatrix * viewMatrix * w;}',
  // past the render's edge there is nothing it saw: the felt beyond it stays the page's own
  fragmentShader: trayMat.fragmentShader.replace('void main(){', 'void main(){\n      if (any(lessThan(vUv, vec2(0.))) || any(greaterThan(vUv, vec2(1.)))) discard;'),
  transparent: true, toneMapped: false, depthTest: true, depthWrite: true,
});
const projScene = new THREE.Scene(), projOf = {};
// the felt under the tray, at its foot: the render's shadow of the tray on it comes along
const projFloor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), projMat); projScene.add(projFloor);
function projTray(key, g) {
  const grp = projOf[key] ??= (() => {
    const o = new THREE.Group(); g.updateMatrixWorld(true);
    g.traverse(m => {if (m.isMesh) {const n = new THREE.Mesh(m.geometry, projMat); n.matrixAutoUpdate = false; n.matrix.copy(m.matrixWorld); n.renderOrder = 1; o.add(n)}});
    return o;
  })();
  for (const k in projOf) projScene.remove(projOf[k]); projScene.add(grp);
  const box = new THREE.Box3().setFromObject(g); box.getCenter(pivot); projFloor.position.y = box.min.y - .002;
}
let relitKey = '', relit = false;
// each tray's renders, fetched once and kept: the trays the puzzles use (a pawn's pocket and the red square's)
// Two and three pawns (Grandmaster, Bobby Fischer: Marcos, 19 Dec) have trays of their own: their models come with the
// rest, their renders once the board stands, as they are needed only far into the box
const TRAYS = ['01', '02', '10', '021', '0231'], FIRST = 3, relits = {};
const relitOf = (key, tracked = true) => relits[key] ??= (tracked ? track : (n, p) => p)(`relit/${key}`, Promise.all(LAYERS.map(n => new Promise((ok, no) =>
  tl.load(`relit/${key}-${n}.webp`, t => {t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; rUnder.initTexture(t); ok([n, t])}, undefined, no)))), 5);
// and the won tray's, once it is wanted
const winOf = (key, up = t => rUnder.initTexture(t)) => relits[key + 'w'] ??= Promise.all(LAYERS.map(n => new Promise((ok, no) =>
  tl.load(`relit/${key}w-${n}.webp`, t => {t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; up(t); ok([n, t])}, undefined, no))));
const theme = () => dark.matches ? 'dark' : 'light';
if (!LIVE) for (const k of TRAYS.slice(0, FIRST)) relitOf(`${theme()}-${k}`);
function relight() {
  if (LIVE) return;
  const key = `${theme()}-${trayKey}`;
  if (!trayKey || key === relitKey) return relits[key]; relitKey = key;
  // the won tray's renders follow the tray's own, fetched once it stands; until they are in, the page's flood stands in
  document.documentElement.classList.remove('relit-win');
  return relitOf(key).then(ts => {
    if (key !== relitKey) return;
    for (const [n, t] of ts) trayMat.uniforms[n].value = t;
    if (!relit) {relit = true; document.documentElement.classList.add('relit')}
    dirty = 6;
    return winOf(key).then(ws => {
      if (key !== relitKey) return;
      for (const [n, t] of ws) trayMat.uniforms[n + 'W'].value = t;
      document.documentElement.classList.add('relit-win');
    });
  }).catch(e => console.warn('relit tray', e));
}

// ---- the puzzles' tray, cut from its key (game.js trayKey): the pawns' columns then the red square's, 'k' the crimson
// king's with the ledge closed. The same tray the render had (blender/render-set.py build_board): a thick board, its rim
// standing proud of a well of sixteen squares, below them a ledge of the rim's wood with pockets cut down to the squares
const restPad = (w, d) => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d');
  x.filter = 'blur(9px)'; x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(14, 14, 36, 100);
  const m = new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false});
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); pad.renderOrder = -1; pad.userData.w = 'pad'; return pad;
};
const DEEP = .3;   // the squares' thickness, in a tray .36 deep
function liveTray(key) {
  const g = new THREE.Group(), bv = .035, W = FIELD + 2 * RAIL, D = DEPTH + 2 * RAIL, FH = FIELD;
  const pockets = key === 'k' ? [] : [...key.replace(/x$/, '')].map(Number), goalCol = key === 'k' || /x$/.test(key) ? -1 : pockets.pop();
  const open = new Set([...pockets, ...(goalCol >= 0 ? [goalCol] : [])]);
  // the well and the pockets opening into it, one outline (shape y is the world's -z)
  const zw = -DEPTH / 2 + FH, zb = DEPTH / 2 - .145, pts = [[-FIELD / 2, -DEPTH / 2], [FIELD / 2, -DEPTH / 2], [FIELD / 2, zw]];
  let z = zw;
  for (let c = 3; c >= 0; c--) {
    const x1 = -FIELD / 2 + (c + 1) * S, x0 = x1 - S, want = open.has(c) ? zb : zw;
    if (want !== z) {pts.push([x1, want]); z = want}
    pts.push([x0, want]);
  }
  if (z !== zw) pts.push([-FIELD / 2, zw]);
  const hole = new THREE.Path(); pts.forEach(([x, zz], i) => hole[i ? 'lineTo' : 'moveTo'](x, -zz)); hole.closePath();
  const sh = rrect(W, D, CR); sh.holes.push(hole);
  const fg = new THREE.ExtrudeGeometry(sh, {depth: T + RIM - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelOffset: -bv, bevelSegments: 4, curveSegments: 12});
  fg.rotateX(-Math.PI / 2); fg.translate(0, -T + bv, 0); fg.computeVertexNormals();
  // the streaks along each rail, as a board's frame is cut, at the wood's real size
  boxUV(fg, KW, [1, 1, 1], (x, zz) => Math.abs(x) > FIELD / 2 - .01 && Math.abs(zz) < DEPTH / 2 + .01 ? 'z' : 'x', [.5, .5]);
  roundTurns(fg);
  const frame = new THREE.Mesh(fg, mats.bFrame); frame.receiveShadow = frame.castShadow = true; frame.userData.w = 'bFrame'; g.add(frame);
  // under the squares, the well's floor: what shows between them
  const base = new THREE.Mesh(new THREE.PlaneGeometry(FIELD, DEPTH).rotateX(-Math.PI / 2), mats.base); base.position.y = -DEEP + .01; base.userData.w = 'base'; g.add(base);
  // solid blocks, down to the tray's floor (Marcos, 22 Dec: "The wooden squares around the red felp are thick, they should
  // go all the way down, right now the look like a cardboard thin"): the seam round the wrapped tile shows their sides
  const sq = new RoundedBoxGeometry(S - .004, DEEP, S - .004, 2, .006);
  const cells = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) cells.push([r, c]);
  for (const c of open) cells.push([4, c]);
  // the red square is a tile wrapped in the cloth and pushed in between the wooden ones (Marcos, 22 Dec: "add like a small
  // bevel, make it feel like we wrapped the square in gel and stuck it between the other wooden squares"): its own edges,
  // rolled as cloth goes over a corner, down into a narrow seam
  const wrap = new RoundedBoxGeometry(S - .01, DEEP, S - .01, 8, q('fr', .064)); boxUV(wrap, KW);
  const wrapped = () => {const m = new THREE.Mesh(wrap, mats.red); m.userData.w = 'red'; m.receiveShadow = true; g.add(m); return m};
  // and the ones laid under the crimson king, wherever he is (layWrapped): two, the one going and the one coming
  g.userData.wraps = [wrapped(), wrapped()]; for (const m of g.userData.wraps) m.visible = false;
  for (const [r, c] of cells) {
    if (r === 4 && c === goalCol) {wrapped().position.set(-FIELD / 2 + (c + .5) * S, -DEEP / 2, -DEPTH / 2 + (r + .5) * S); continue}
    const darkSq = (r + c) % 2 === 1, geo = sq.clone();
    boxUV(geo, KW, [(r * 3 + c) % 4 < 2 ? 1 : -1, 1, (r + c * 3) % 3 ? 1 : -1], () => 'z', cut(r, c));   // every square's grain down the files
    const w = darkSq ? 'bB' : 'bA', m = new THREE.Mesh(geo, mats[w]); m.userData.w = w;
    m.position.set(-FIELD / 2 + (c + .5) * S, -DEEP / 2, -DEPTH / 2 + (r + .5) * S); m.receiveShadow = true; g.add(m);
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), mats.floor); floor.position.y = -T - .001; floor.receiveShadow = true; floor.userData.w = 'floor'; g.add(floor);
  const pad = restPad(W * 1.6, D * 1.28); pad.position.y = -T; g.add(pad);
  return g;
}
const liveTrays = {};
// the wrapped square under the crimson king comes up through its place as the mark comes in, and goes down as it goes
function layWrapped() {
  const ws = tray?.userData.wraps; if (!ws) return; let n = 0;
  for (let i = 0; i < 20 && n < ws.length; i++) {
    const z = BU.mk2.value[i].z; if (z < .01) continue;
    const m = ws[n++]; m.visible = true; m.position.set(-FIELD / 2 + (i % 4 + .5) * S, -DEEP / 2 - .05 * (1 - z), -DEPTH / 2 + (Math.floor(i / 4) + .5) * S);
  }
  while (n < ws.length) ws[n++].visible = false;
}
const liveMats = () => [mats.bFrame, mats.bA, mats.bB, mats.red, mats.base, mats.floor];
const dressTray = o => {if (o.isMesh) o.material = LIVE ? mats[o.userData.w] ?? o.material : mats.catcher};

// ---- the marks: read off the page's squares every frame and eased, so each comes and goes on the wood without a jump
const mkNow = Array.from({length: MK}, () => [0, 0, 0, 0, 0, 0, 0, 0]);
const anyLit = () => {BU.mkOn.value = BU.mk.value.some((a, i) => a.x + a.y + Math.max(0, BU.mk2.value[i].w * 2 - 1) >= .002) ? 1 : 0};
const pulse = (t, per, up, hold, down) => {const f = (t % per) / per; return f < up ? f / up : f < hold ? 1 : f < down ? 1 - (f - hold) / (down - hold) : 0};
let edgeA = 0;
// each board its own carving: the puzzles' 4 × 5, Red Chess's 4 × 9
// On the phone the names went missing (Marcos, 22 Dec: "3d board doesn't have chess notation on the puzzles", then a bare
// lesson 20): a board carved once, at the load, stayed bare, and one whose names changed after it (Castling's e to h) had
// them. So the first carving is not trusted: it is cut again twice soon after, again for every puzzle opened, and when the
// fonts arrive. The picture has its full size from the start, as the graphics card gives it its room only once
const carving = rows => {const c = document.createElement('canvas'); c.width = 880; c.height = rows * 220; const t = new THREE.CanvasTexture(c);
  t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return {c, t, sig: '', of: null, n: 0}};
const carveP = carving(5), carveD = carving(9);
const recarve = (...cvs) => {for (const cv of cvs) cv.sig = ''; dirty = Math.max(dirty, 4); dSig = ''};
document.fonts?.addEventListener?.('loadingdone', () => recarve(carveP, carveD));
function carveNames(cells, cv, of = '') {
  if (of !== cv.of) {cv.of = of; cv.sig = ''}
  // each square's name, as the page writes it in its corner, cut into the wood (a ledge square's sits above the lip)
  carveFrom(cells.map(c => c.classList.contains('off') ? '' : (c.querySelector('.coord')?.textContent || '') + (c.classList.contains('ledge') ? '_' : '')), cv);
}
function carveFrom(names, cv) {
  const s = names.join(','); if (s === cv.sig) return; cv.sig = s;
  const P = 220, cols = 4, rows = Math.ceil(names.length / cols);
  if (cv.c.height !== rows * P) {cv.c.height = rows * P; cv.t.dispose()}   // another size needs its room given anew
  if (!cv.n++) for (const ms of [700, 2500]) setTimeout(() => recarve(cv), ms);
  // the names set sharp on a sheet of their own, then blurred once, all together: blurred one by one, each was a blur of the
  // whole sheet, twenty of them on the frame a puzzle opened (thirty-six for Red Chess's)
  const x = cv.c.getContext('2d', {willReadFrequently: true}), sheet = document.createElement('canvas'); sheet.width = cv.c.width; sheet.height = cv.c.height;
  const fam = getComputedStyle(document.documentElement).getPropertyValue('--ui') || 'system-ui', y = sheet.getContext('2d', {willReadFrequently: true});
  y.font = `700 ${Math.round(P * .15)}px ${fam}`; y.textAlign = 'right'; y.textBaseline = 'alphabetic'; y.fillStyle = '#fff';
  names.forEach((n, i) => {if (!n) return; const ledge = n.endsWith('_'); y.fillText(n.replace('_', ''), (i % cols + 1) * P - P * .07, (Math.floor(i / cols) + 1) * P - P * (ledge ? .2 : .07))});
  x.filter = 'none'; x.fillStyle = '#000'; x.fillRect(0, 0, cv.c.width, cv.c.height); x.filter = 'blur(.8px)'; x.drawImage(sheet, 0, 0); x.filter = 'none'; sheet.width = 0;
  cv.t.needsUpdate = true;
}
// the light in a due block's seam comes and goes (Marcos, 23 Dec: "have the light glow On and off, and after 4 seconds it
// speeds up more like a blinking (just two speeds, glow, and blink), not blinking fast"): two slow swells, 2 s each, up
// from the dark and back; from there it blinks, once a second, each time coming on and going off quickly but never in one
// frame. The glow ends dark, where the blink starts, so the change of pace has no jump. Every due block together, counted
// from the turn it came due. With no motion wanted the light stays on
const GLOW = {T: 2, n: 2}, BLINK = {T: 1, on: .5, edge: .13}; let dueT = 0;
function seamLight(now) {
  if (reduce.matches) return 1; dueT ||= now; const s = (now - dueT) / 1000;
  if (s < GLOW.T * GLOW.n) return .5 - .5 * Math.cos(s / GLOW.T * 2 * Math.PI);
  const u = ((s - GLOW.T * GLOW.n) % BLINK.T) / BLINK.T, st = x => {x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x)};
  return st(u / BLINK.edge) * (1 - st((u - BLINK.on) / BLINK.edge));
}
let easing = false;   // marks on their way to where they will stay, with none beating: they are drawn every frame, a beat 30 times a second
function readMarks(now, dt, read = true) {
  const cells = [...board.children].filter(c => !c.classList.contains('laid')), shell2 = board.parentElement, k = 1 - Math.exp(-dt / .09);
  if (read) carveNames(cells, carveP, board.dataset.p);
  const toGoal = shell2.classList.contains('to-goal'), flash = pulse(now / 1000, 1.8, .14, .3, .72);
  let moving = false, s = '';
  const due = cells.some(c => c.classList.contains('due')) && !shell2.closest('.flying'), seam = due ? seamLight(now) : (dueT = 0);   // the count starts once the board is in its place
  for (let i = 0; i < MK; i++) {
    const c = cells[i], v = mkNow[i], cl = c?.classList;
    const has = n => !!cl?.contains(n);
    const lit = has('selected') || has('hint-from') ? 1 : has('drop-target') ? 1.2 : has('crew') ? .6 : has('hint-to') ? pulse(now / 1000, 1.1, .5, .5, 1) : 0;
    const thr = has('threatened') ? 1 : has('watcher') ? .8 : 0;
    const legal = has('legal'), kind = legal ? (has('take') ? 3 : 1) + (has('risk') ? 1 : 0) : v[3];
    const want = [lit, thr, legal ? 1 : 0, kind, has('drop-blocked') ? 1 : 0, toGoal && has('goal') ? flash : 0, has('kgoal') ? 1 : 0, has('due') ? .5 + .5 * seam : has('riser') ? .5 : 0];
    for (let j = 0; j < 8; j++) {
      if (j === 3) {v[3] = kind; continue}
      const d = want[j] - v[j]; if (Math.abs(d) > .004) {v[j] += j === 5 ? d : d * k; moving = true} else v[j] = want[j];
    }
    BU.mk.value[i].set(v[0], v[1], v[2], v[3]); BU.mk2.value[i].set(v[4], v[5], v[6], v[7]);
    if (v.some((a, j) => j !== 3 && a)) s += `${i}:${v.map(a => a.toFixed(2)).join(',')};`;
  }
  // the crowning rail (game.js crown-hint, to-crown): red over its column, beating while the pawn has it to reach
  const on = shell2.classList.contains('crown-hint') && !shell2.classList.contains('flooded') ? 1 : 0;
  edgeA += (on - edgeA) * (1 - Math.exp(-dt / .25)); if (Math.abs(on - edgeA) > .004) moving = true; else edgeA = on;
  const ef = shell2.classList.contains('to-crown') ? pulse(now / 1000, 1.8, .16, .16, .6) : 0;
  BU.edge.value.set(+getComputedStyle(shell2).getPropertyValue('--cc') || 0, edgeA, ef, 0);
  easing = moving && !toGoal && !ef && !due && !cells.some(c => c.classList.contains('hint-to'));
  layWrapped(); return s + `e${edgeA.toFixed(2)},${ef.toFixed(2)};`;
}

// ---- the reflection: a real mirror (Marcos, 21 Dec: "Reflections are bad, not real 3d on the surface but a cheap mask so
// perspective is off"). The lacquer is two planes, the squares' top (y 0) and the rim's (RIM higher), and each is a
// mirror: the scene is drawn again from the eye turned over under that plane (its near plane cut obliquely at the plane, so
// nothing below the wood shows), into one picture, the squares' plane on the left and the rim's on the right with a clear
// gap between. What stands on the wood (the pieces, and for the squares the frame's inner walls) is drawn; the plane's own
// wood is not. The picture is kept sharp and blurred twice, and the height of each point over its plane is drawn too, so
// the coat blurs what is further from it as a glossy coat does. Half-float throughout: the room's light in it is real.
// REFL 2: at half the canvas's size; 1 (phones): a third; 0: none.
const GAP = 24;
// the mirror's sharp picture antialiased (4 samples): drawn small, a piece's thin edges and its highlights would crawl as
// the view moves (Marcos, 21 Dec: "there's a flicker on the reflection"); half-float where the GPU can draw into it
const RT_T = rUnder.extensions.has('EXT_color_buffer_float') || rUnder.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
const mkRT = (depth, samples = 0) => new THREE.WebGLRenderTarget(1, 1, {type: RT_T, depthBuffer: depth, samples, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter});
// the heights are a blur's weight, only ever read blurred wide: neither smoothed first nor in half floats (58 MB on a phone)
const rC0 = mkRT(true, 4), rH0 = new THREE.WebGLRenderTarget(1, 1, {depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter}), rC1 = mkRT(false), rC2 = mkRT(false), rH2 = mkRT(false), rT1 = mkRT(false), rT2 = mkRT(false);
const rBlur = new THREE.ShaderMaterial({uniforms: {src: {value: null}, dir: {value: new THREE.Vector2()}}, depthTest: false, depthWrite: false,
  vertexShader: 'varying vec2 vUv; void main(){vUv = uv; gl_Position = vec4(position.xy, 0., 1.);}',
  fragmentShader: `uniform sampler2D src; uniform vec2 dir; varying vec2 vUv;
    void main(){vec4 c = texture2D(src, vUv) * .227;
      c += (texture2D(src, vUv + dir * 1.385) + texture2D(src, vUv - dir * 1.385)) * .316;
      c += (texture2D(src, vUv + dir * 3.231) + texture2D(src, vUv - dir * 3.231)) * .070;
      gl_FragColor = c;}`});
const rQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), rBlur); rQuad.frustumCulled = false;
const rScene = new THREE.Scene(); rScene.add(rQuad); const rCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
// the height pass: each point's height over the plane being mirrored, and a 1 where something is (to weigh the blur by)
const heightMat = new THREE.ShaderMaterial({uniforms: {py: {value: 0}, hmax: {value: 3}}, side: THREE.DoubleSide,
  vertexShader: 'varying float wy; void main(){vec4 w = modelMatrix * vec4(position, 1.); wy = w.y; gl_Position = projectionMatrix * viewMatrix * w;}',
  fragmentShader: 'uniform float py, hmax; varying float wy; void main(){gl_FragColor = vec4(clamp((wy - py) / hmax, 0., 1.), 1., 0., 1.);}'});
const rSize = new THREE.Vector2();
// the eye turned over under a plane, as three's Reflector does it (its oblique near plane included)
const vP = new THREE.PerspectiveCamera(), vO = new THREE.OrthographicCamera();
const _n = new THREE.Vector3(0, 1, 0), _p = new THREE.Vector3(), _c = new THREE.Vector3(), _v = new THREE.Vector3(), _t = new THREE.Vector3(),
  _l = new THREE.Vector3(), _rm = new THREE.Matrix4(), _pl = new THREE.Plane(), _cp = new THREE.Vector4(), _q = new THREE.Vector4();
function mirrorOf(cam, y, texM) {
  const v = cam.isOrthographicCamera ? vO : vP;
  _p.set(0, y, 0); _c.setFromMatrixPosition(cam.matrixWorld);
  _v.subVectors(_p, _c).reflect(_n).negate().add(_p);
  _rm.extractRotation(cam.matrixWorld);
  _l.set(0, 0, -1).applyMatrix4(_rm).add(_c);
  _t.subVectors(_p, _l).reflect(_n).negate().add(_p);
  v.position.copy(_v); v.up.set(0, 1, 0).applyMatrix4(_rm).reflect(_n); v.lookAt(_t);
  v.layers.mask = cam.layers.mask; v.updateMatrixWorld();
  v.projectionMatrix.copy(cam.projectionMatrix); v.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
  texM.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
  // the near plane laid on the mirror's plane: what lies under the wood is cut away, and what lies on it, the felt under
  // each piece (its underside facing the mirrored eye would cover the piece's reflection with a black disc)
  _pl.setFromNormalAndCoplanarPoint(_n, _t.set(0, y + .015, 0)).applyMatrix4(v.matrixWorldInverse);
  _cp.set(_pl.normal.x, _pl.normal.y, _pl.normal.z, _pl.constant);
  const e = v.projectionMatrix.elements;
  if (cam.isOrthographicCamera) {
    // Lengyel's oblique near plane for a parallel projection (its fourth row 0 0 0 1)
    _q.set((Math.sign(_cp.x) - e[12]) / e[0], (Math.sign(_cp.y) - e[13]) / e[5], (1 - e[14]) / e[10], 1);
    _cp.multiplyScalar(2 / _cp.dot(_q));
    e[2] = _cp.x; e[6] = _cp.y; e[10] = _cp.z; e[14] = _cp.w - 1 - .002;
  } else {
    _q.set((Math.sign(_cp.x) + e[8]) / e[0], (Math.sign(_cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    _cp.multiplyScalar(2 / _cp.dot(_q));
    e[2] = _cp.x; e[6] = _cp.y; e[10] = _cp.z + 1 - .003; e[14] = _cp.w;
  }
  v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
  return v;
}
const blurInto = (r, from, to, k) => {
  rBlur.uniforms.src.value = from.texture; rBlur.uniforms.dir.value.set(k / to.width, 0); r.setRenderTarget(rT2.width === to.width ? rT2 : rT1); r.render(rScene, rCam);
  rBlur.uniforms.src.value = (rT2.width === to.width ? rT2 : rT1).texture; rBlur.uniforms.dir.value.set(0, k / to.height); r.setRenderTarget(to); r.render(rScene, rCam);
};
// r the renderer, sc the scene, cam the eye; tray: the board's group (its squares are the lower mirror's own wood, its
// frame stands over that mirror); hide: what never shows in the coat (the pieces' contact shadows); show: the pieces'
// materials, written while the mirror is drawn
// what of a frame is drawn again: the shadows under the page and over it, the mirror's colours and heights, the pieces' canvas
const ALL = {sunU: true, sunO: true, color: true, height: true, over: true};
let mirror = true;   // off once it has failed for good: the board without its reflections, never no board
// again: which of it to draw again, the colours and the heights apart (the light moving changes no height)
const rClear = new THREE.Color();
function reflect(r, sc, cam, tray, hide, show, again = ALL) {
  if (REFL && mirror && tray && BU.reflOn.value && !again.color && !again.height) return;
  BU.reflOn.value = 0; BU.rL0.value = BU.rL1.value = BU.rL2.value = BU.rLH.value = null;   // never sampled while drawn into
  if (!REFL || !mirror || !tray) return;
  r.getDrawingBufferSize(rSize);
  const dv = REFL >= 2 ? 2 : 3, w = Math.max(1, Math.round(rSize.x / dv)), h = Math.max(1, Math.round(rSize.y / dv)), W = 2 * w + GAP;
  let {color, height} = again;
  if (rC0.width !== W || rC0.height !== h) {
    color = height = true; rC0.setSize(W, h); rH0.setSize(W, h);
    const w1 = Math.max(1, W >> 1), h1 = Math.max(1, h >> 1), w2 = Math.max(1, W >> 2), h2 = Math.max(1, h >> 2);
    rC1.setSize(w1, h1); rT1.setSize(w1, h1); rC2.setSize(w2, h2); rH2.setSize(w2, h2); rT2.setSize(w2, h2);
  }
  BU.rHalf.value.set(w / W, 1); BU.rPx.value = 1 / dv;
  const was = hide.map(o => o.visible); hide.forEach(o => o.visible = false);
  const wood = []; tray.traverse(o => {if (o.isMesh) wood.push([o, o.visible])});
  for (const m of show) {m.colorWrite = true; m.depthWrite = true}
  const clear = r.getClearColor(rClear), ca = r.getClearAlpha(), ov = sc.overrideMaterial;
  // the wood is hidden for the pass and must come back whatever happens in it: one frame cut short here left it hidden for
  // good, and the pieces stood on bare paper (Marcos, 23 Dec: "sometimes the boards don't load up and we end up seeing
  // just the pieces")
  let whole = false;
  try {
  r.setClearColor(0, 0);
  for (const rt of [color && rC0, height && rH0]) if (rt) {r.setRenderTarget(rt); r.clear()}
  // the squares' plane (left), then the rim's (right)
  [[0, BU.rmF.value, 0], [RIM, BU.rmR.value, w + GAP]].forEach(([py, texM, x0]) => {
    // standing over the squares: the frame's inner walls; over the rim: nothing of the tray
    for (const [o] of wood) o.visible = py === 0 && o.userData.w === 'bFrame';
    const v = mirrorOf(cam, py, texM);
    for (const rt of [rC0, rH0]) {rt.viewport.set(x0, 0, w, h); rt.scissor.set(x0, 0, w, h); rt.scissorTest = true}
    if (color) {sc.overrideMaterial = null; r.setRenderTarget(rC0); r.render(sc, v)}
    if (height) {heightMat.uniforms.py.value = py; sc.overrideMaterial = heightMat; r.setRenderTarget(rH0); r.render(sc, v)}
  });
  sc.overrideMaterial = ov;
  for (const rt of [rC0, rH0]) {rt.viewport.set(0, 0, W, h); rt.scissor.set(0, 0, W, h); rt.scissorTest = false}
  // blurred: a half-size level, a quarter-size one blurred twice; the height only wide
  if (color) {blurInto(r, rC0, rC1, 1.2); blurInto(r, rC1, rC2, 1.4); blurInto(r, rC2, rC2, 2.2)}
  if (height) {blurInto(r, rH0, rH2, 1.6); blurInto(r, rH2, rH2, 2.2)}
  whole = true;
  } finally {
    sc.overrideMaterial = ov;
    for (const rt of [rC0, rH0]) {rt.viewport.set(0, 0, W, h); rt.scissor.set(0, 0, W, h); rt.scissorTest = false}
    for (const [o, vis] of wood) o.visible = vis;
    hide.forEach((o, i) => o.visible = was[i]);
    r.setRenderTarget(null); r.setClearColor(clear, ca);
  }
  if (!whole) return;
  BU.rL0.value = rC0.texture; BU.rL1.value = rC1.texture; BU.rL2.value = rC2.texture; BU.rLH.value = rH2.texture; BU.reflOn.value = 1;
}

// ---- models
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const load = path => bytes(path).then(buf => new Promise((ok, no) => loader.parse(buf, '', g => ok(g.scene), no)));
const trays = {}; let tray = null, trayKey = '';
async function setTray(key) {
  if (!key || key === trayKey) return; trayKey = key;
  if (LIVE) {
    const g = liveTrays[key] ??= liveTray(key);
    if (tray) scene.remove(tray); tray = g; scene.add(tray); paint(); dirty = 6;
    if (!relit) {relit = true; document.documentElement.classList.add('relit', 'relit-win', 'live')}
    return;
  }
  // the crimson king's tray (k) is 01's with the ledge closed (blender/tray-k.py): 01's model takes his shadows
  const g = trays[key] ??= await load(`models/tray-${key === 'k' ? '01' : key}.glb`).then(s => {
    s.traverse(o => {
      if (!o.isMesh) return;
      // the render already shades the tray by itself; here it only takes the shadows of what stands on it
      o.castShadow = false; o.receiveShadow = true;
    });
    return s;
  });
  if (trayKey !== key) return;
  if (tray) scene.remove(tray); tray = g; scene.add(tray); projTray(key, g); paint(); dirty = 6; await relight();
}
function paint() {
  tray?.traverse(dressTray);
  for (const p of live.values()) p.obj.traverse(o => {if (o.isMesh) o.material = wear(o, p.body, p.accent)});
}
const kinds = {}; let blockModel = null; const cuts = [];   // cuts: the block's parts, each in its eight grains (beside the model: a clone copies userData as text)
// what each part of a piece wears: its body's wood, the other wood for the flame or the ball, the baize under the foot
const wear = (o, body, accent) => o.userData.felt ? mats.felt : o.userData.body ? mats[body] : mats[accent];
const ready = Promise.all([...'prbnqk'].map(k => load(`models/piece-${k}.glb`).then(s => {
  s.traverse(o => {if (o.isMesh) {turnedUV(o.geometry); o.userData.body = o.material.name === 'Body'; o.userData.felt = o.material.name === 'Felt'}}); kinds[k] = s;
})).concat(load('models/block.glb').then(s => {s.traverse(o => {if (o.isMesh) {o.userData.body = true; cuts.push(CUTS.map(c => cutUV(o, c)))}}); blockModel = s})));

// eight blocks cut from eight places of the walnut (Marcos, 22 Dec: "Make it have a different wood grain per block. Have
// like 8 different ones and put them randomly"): where on the sheet, how far off square to the grain, and which way round.
// All one wood across the board, so they differ as neighbours from one plank do. No puzzle has more than 7 blocks, so a
// shuffled deck of 8 never shows the same one twice. A block keeps its cut by its square while its puzzle is up (a move, a
// step back, a retry); another puzzle deals again
const deck = window.__rqDeck = {puzzle: null, left: [], at: new Map()};   // (on window for the tests)
function grainOf(fig) {
  const i = fig.closest('.cell')?.dataset.i, puzzle = board.dataset.p;
  if (deck.puzzle !== puzzle) {deck.puzzle = puzzle; deck.left = []; deck.at.clear()}
  if (!deck.at.has(i)) {
    if (!deck.left.length) {deck.left = CUTS.map((_, n) => n); for (let n = deck.left.length - 1; n > 0; n--) {const m = Math.floor(Math.random() * (n + 1)); [deck.left[n], deck.left[m]] = [deck.left[m], deck.left[n]]}}
    deck.at.set(i, deck.left.pop());
  }
  return deck.at.get(i);
}

// a soft dark where a piece meets the wood, under its live shadow
const blob = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.4)'); g.addColorStop(.45, 'rgba(0,0,0,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, toneMapped: false});
})();
const blobGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

// ---- the pieces, one model for each element the game draws
const live = new Map();   // element -> {obj, shadow, key, body, accent, h}
function make(key, grain = 0) {
  const black = key.startsWith('black-'), red = key.startsWith('red-'), k = key === 'block' ? 'block' : key.slice(-1);
  const obj = (k === 'block' ? blockModel : kinds[k]).clone(true);
  const body = key === 'block' ? 'block' : black ? 'ebony' : red ? 'crimson' : 'box', accent = body === 'box' ? 'ebony' : 'box';   // the king's flame and the queen's ball in the other wood, as on the set
  obj.traverse(o => {if (o.isMesh) {o.castShadow = o.receiveShadow = true; o.material = wear(o, body, accent)}});
  const shadow = new THREE.Mesh(blobGeo, blob); shadow.renderOrder = 1; shadow.position.y = .003;
  if (k === 'block') {let n = 0; obj.traverse(o => {if (o.isMesh) o.geometry = cuts[n++][grain]})}
  const s = k === 'block' ? 1.05 : {p: .62, r: .7, b: .68, n: .7, q: .74}[k]; shadow.scale.set(s, 1, s);
  scene.add(obj, shadow); obj.userData.key = key;
  return {obj, shadow, key, body, accent, h: 0, k};
}
// a piece knocked off the board fades out as it tumbles (Marcos, 17 Dec: "it fades as well as roll, you disappear it in
// a snap"): it takes its own copy of its woods, see-through, and its shadow thins out with it
const fades = new Set();
function fade(p, op) {
  if (op >= .999 && !p.faded) return;
  // back to whole: its own woods again, solid, casting (Marcos, 17 Dec: "There's a flicker before the red queen
  // transformation happens ... Also when she is placed": a piece hidden under the one landing on it kept see-through
  // copies of its woods once it showed again, drawn in the see-through pass)
  if (op >= .999) {
    p.obj.traverse(o => {if (o.isMesh) {o.material = wear(o, p.body, p.accent); o.castShadow = true}});
    for (const m of p.faded) {fades.delete(m); m.dispose()} p.faded = null; return;
  }
  // hidden outright (under a piece landing on its square): nothing to fade, it is simply not drawn
  if (op <= .02 && !p.faded) return;
  if (!p.faded) {p.faded = []; p.obj.traverse(o => {if (o.isMesh) {const m = cloneMat(o.material); m.transparent = true; fades.add(m); p.faded.push(m); o.material = m}})}
  for (const m of p.faded) m.opacity = op;
  p.obj.traverse(o => {if (o.isMesh) o.castShadow = op > .45});
}
const drop = p => {trail(p, 0); scene.remove(p.obj, p.shadow); for (const m of p.faded || []) {fades.delete(m); m.dispose()}};
// a spin blur: copies of the piece trailing its turn, each fainter, see-through, casting nothing (Marcos, 17 Dec: "spin
// blur into a red queen")
function trail(p, blur, op = 1, into = scene) {
  const n = 6;
  if (blur < .02) {
    if (p.trail) {for (const t of p.trail) {t.o.removeFromParent(); for (const m of t.m) {fades.delete(m); m.dispose()}} p.trail = null}
    return;
  }
  p.trail ??= Array.from({length: n}, () => {
    const o = p.obj.clone(true), m = [];
    o.traverse(x => {if (x.isMesh) {x.material = cloneMat(x.material); x.material.transparent = true; x.castShadow = false; x.renderOrder = 1; fades.add(x.material); m.push(x.material)}});   // after the piece itself: drawn first, a copy as good as in its place left holes in it
    into.add(o); return {o, m};
  });
  p.trail.forEach((t, i) => {
    const k = (i + 1) / n;
    t.o.position.copy(p.obj.position); t.o.scale.copy(p.obj.scale); t.o.rotation.set(0, p.obj.rotation.y - k * blur * 2.4, p.obj.rotation.z);
    if (into !== scene) t.o.quaternion.setFromAxisAngle(UPV, -k * blur * 2.4).multiply(p.obj.quaternion);   // Red Queen's: some stand up as they turn
    for (const m of t.m) m.opacity = op * blur * .6 * (1 - k * .75);
  });
}
const keyOf = fig => fig.classList.contains('block') ? 'block' : (fig.querySelector('img')?.getAttribute('src') || '').match(/pieces\/(.+)-(front|left|right)\.webp/)?.[1];

// ---- the camera: the render's own (52° up, straight down the board, no perspective), laid so the squares fall exactly
// on the page's squares
let scale = 1, origin = [0, 0];
let tip = 0, seenAt = ''; const pivot = new THREE.Vector3(), turn = new THREE.Quaternion(), AX = new THREE.Vector3(1, 0, 0);
function frameCamera(now) {
  const b = board.getBoundingClientRect(), c = under.getBoundingClientRect();
  if (!b.width || !c.width) {boardUp = false; return false}
  if (!boardUp) {boardUp = true; dirty = Math.max(dirty, 4); lookSoon(300)}
  scale = b.width / FIELD; origin = [b.left + b.width / 2, b.top + b.height / 2];
  const cx = c.left + c.width / 2, cy = c.top + c.height / 2, tx = (cx - origin[0]) / scale, tz = (cy - origin[1]) / (scale * sinE);
  Object.assign(playCam, {left: -c.width / 2 / scale, right: c.width / 2 / scale, top: c.height / 2 / scale, bottom: -c.height / 2 / scale});
  if (DUSK) {const t = getComputedStyle(under).transform, l = board.offsetWidth / FIELD; if (t === 'none') stay.set(0, 0); else {const m = new DOMMatrixReadOnly(t); stay.set(m.m41 / l, m.m42 / (l * sinE))}}
  seenAt = `${(c.width / scale).toFixed(3)},${(c.height / scale).toFixed(3)},${tx.toFixed(3)},${tz.toFixed(3)}`;   // in squares, not in pixels: carried across the page whole, the board is the same picture
  playCam.position.set(tx, 20 * sinE, tz + 20 * cosE); playCam.lookAt(tx, 0, tz); playCam.updateProjectionMatrix(); playCam.updateMatrixWorld();
  // the board tipping (Marcos, 17 Dec: "make the 3d board come from a top view and into the angle it's going to be
  // played, so it matches the preview when tapped"): game.js flies the board between its tile and its place and says
  // how far it is tipped, 0 as played to 1 straight down, the same clock as its flight (window.__rqTip). The camera
  // swings up over the tray about the tray's own middle, so the tray stays where the flight puts it; the pieces and
  // their shadows are drawn through it as always
  tip = relit && window.__rqTip ? window.__rqTip(now) : 0;
  camera.copy(playCam);
  if (Math.abs(tip) > 1e-4) {
    turn.setFromAxisAngle(AX, -tip * (Math.PI / 2 - E));
    camera.position.sub(pivot).applyQuaternion(turn).add(pivot); camera.quaternion.premultiply(turn);
  } else tip = 0;
  camera.updateMatrixWorld();
  // the buffer at the canvas's own size, not its drawn one: a board flying to its tile is scaled, never reallocated
  for (const r of [rUnder, rOver]) {const w = under.offsetWidth, h = under.offsetHeight; if (r.domElement.width !== Math.round(w * r.getPixelRatio())) {r.setSize(w, h, false); dirty = Math.max(dirty, 2)}}   // a new buffer is an empty one
  const sh = shell.getBoundingClientRect();
  Object.assign(trayCam, {left: 0, right: c.width, top: 0, bottom: -c.height}); trayCam.updateProjectionMatrix();
  trayQuad.position.set(sh.left - c.left + sh.width / 2, -(sh.top - c.top + sh.height / 2), 0); trayQuad.scale.set(sh.width, sh.height, 1);
  // tipped, the tray is its 3D model with the renders laid back on it from the render's own camera: a point of the
  // tray takes the colour the render gave it, so at the angle it is played it is the render, pixel for pixel, and on
  // the way up the same wood, lit the same, turns with the model
  const ox = sh.left - c.left, oy = sh.top - c.top;
  projMat.uniforms.play.value.set(c.width / (2 * sh.width), 0, 0, (c.width / 2 - ox) / sh.width, 0, c.height / (2 * sh.height), 0, 1 - (c.height / 2 - oy) / sh.height, 0, 0, 1, 0, 0, 0, 0, 1)
    .multiply(playCam.projectionMatrix).multiply(playCam.matrixWorldInverse);
  return true;
}
// a point on the page, and how high above the wood it stands, to the place on the board beneath it
const ground = (x, y, h) => [(x - origin[0]) / scale, (y + h * cosE * scale - origin[1]) / (scale * sinE)];

// where the finger is: a piece in hand hovers over it
let finger = null;
addEventListener('pointermove', e => {finger = [e.clientX, e.clientY]}, {passive: true});
addEventListener('pointerdown', e => {finger = [e.clientX, e.clientY]}, {passive: true});

let dirty = 6, last = performance.now(), sig = '';
// the knight is set down by hand, never square to the board (Marcos, 17 Dec: "some sort of natural grab for the horse, so
// when we grab him he never lands straight, always at a random angle"): each square holding a knight keeps its turn
// (yawAt, by square, since the board's figures are rebuilt every move); in the hand he turns, eased, from the turn he had
// toward a new one, so he comes down already turned and keeps it; a knight that shows up anywhere else gets one of its own
const yawAt = new Map(), knights = new Set(), isKnight = k => k === 'n', carry = new Map();
const askew = () => (Math.random() < .5 ? -1 : 1) * (12 + Math.random() * 23) * Math.PI / 180;
// where each knight looks, by piece: every set-down turns him that same subtle amount from where he was, not from square,
// and a knight first seen looks left or right, a coin each (Marcos, 19 Dec: "not the amount, subtle I like it, but the
// direction, I never get to see him looking in other direction than to the right mostly")
const head = new Map(), lookOut = () => (Math.random() < .5 ? 0 : Math.PI) + askew();
const turnOn = key => {const was = head.get(key); return was == null ? lookOut() : was + askew()};
// the throw of a piece knocked off (place): .7 s in the air, as game.js's kick fades it, up at 5 a second under a
// gravity of 12.5, so its middle tops out a square up at .4 s, high enough that turned over its head clears the pieces
// it passes, and it is still coming down, all but gone, as it fades
const KICK = {T: .7, up: 5, g: 12.5};
// the pieces going to take this frame (place), and each kind's reach round its axis and its height, from its body
const turnBy = (d, a) => [d[0] * Math.cos(a) - d[1] * Math.sin(a), d[0] * Math.sin(a) + d[1] * Math.cos(a)];
const goers = [], standers = []; let goersWere = [], frameDt = 1 / 60;
// a brushed piece's rock: its tilt (radians) from a graze to a full knock, how fast it dies away, how often it rocks
// gravity in board units (a piece about 7 cm tall stands about 1 unit), and the share of the most its foot can take
// back that a graze and a full knock tip it to
const WOB = {g: 120, min: .06, k: .3};
const reachOf = k => {const sh = shapeOf(k); return sh.B ? Math.max(...sh.B.rings.map(r => r[1])) * .92 : .4};
const heightOf = k => shapeOf(k).h || 1;
const KV = {c: new THREE.Vector3(), m: new THREE.Vector3(), f: new THREE.Vector3(), ax: new THREE.Vector3(), y: new THREE.Vector3(0, 1, 0), qy: new THREE.Quaternion(), qt: new THREE.Quaternion()};
// a piece brushed rocks on the rim of its foot (place, duelTick): the piece tilted, and by how much this frame
function rocked(p, sc, dt) {
  const w = p.wob; if (!w) return 0;
  // never the same (Marcos, 21 Dec: "Physics wobble never the same"): it is a body rocking on the rim of its foot,
  // its weight's centre at its own height and the rim at its own reach, so a tall narrow piece rocks slower and a
  // squat one quicker; it lands back on its foot losing a part of its swing that differs each time, and the side
  // it rocks to drifts round the rim a little, as a piece settling does
  const rim = reachOf(p.k) * sc, L = Math.hypot(rim, w.c), al = Math.atan2(rim, w.c);
  for (let n = Math.max(1, Math.ceil(dt / .004)), h2 = dt / n; n--;) {
    w.om += -WOB.g * (rim * Math.cos(w.th) - w.c * Math.sin(w.th)) / (1.33 * L * L) * h2; w.th += w.om * h2;
    if (w.th <= 0 && w.om < 0) {w.th = 0; w.om = -w.om * w.e; w.e = Math.max(.15, w.e - .05); if (w.om < .25) {w.om = 0; w.rest = true}}
    if (w.th > al * .7) {w.th = al * .7; w.om = Math.min(0, w.om)}
    const turn = w.spin * h2; w.d = [w.d[0] * Math.cos(turn) - w.d[1] * Math.sin(turn), w.d[0] * Math.sin(turn) + w.d[1] * Math.cos(turn)];
  }
  if (w.rest) p.wob = null;
  const wob = w.th;
  KV.qt.setFromAxisAngle(KV.ax.set(w.d[1], 0, -w.d[0]), wob); p.obj.quaternion.premultiply(KV.qt);
  // the turn is about the rim on the far side, so the foot lifts off the wood on the near side and the rim stays put
  const pv = KV.m.set(w.d[0] * rim, 0, w.d[1] * rim), q = KV.f.copy(pv).negate().applyQuaternion(KV.qt).add(pv);
  p.obj.position.add(q);
  if (window.__rqTrace) (window.__rqWob ??= []).push([p.key, +(wob * 180 / Math.PI).toFixed(1)]);
  return wob;
}
// a piece knocked off, this frame of its flight, on the puzzles' board or Red Queen's (duelTick): how long since it was touched
function thrown(p, yaw) {
  // two pieces never pass into each other (Marcos, 21 Dec: "When one piece takes the other this one cannot overlay the
  // 3d boundary, both pieces have volume and surface"), and nothing snaps (Marcos, 21 Dec: "The snap is in the
  // attacking and defending pieces"): the taken piece stands until the taker's body touches its own, and from that
  // touch it is pushed, carried ahead of the taker at the taker's own speed, never struck off faster nor shoved aside.
  // As the taker eases to its stop the taken piece keeps the speed it was carried at and goes on alone. It goes out the way the taker came, a little to one side or the other
  // each time (Marcos, 21 Dec: "oppose from the direction of the upcoming piece"). A taker sliding in (game.js eat) is
  // placed this frame before it; one coming down from the hand (commit), last frame
  const k = p.kick, now2 = performance.now() / 1000;
  // up off the wood it keeps the speed it was carried at, as anything in the air does: never slowed, never sped up
  // on the same clock as its arc, so a slow frame never leaves the two apart
  const kdt = Math.max(0, now2 - (k.last ?? now2)); k.last = now2;
  if (k.t0 != null) k.s += k.u * Math.max(0, Math.min(kdt, KICK.T - (now2 - kdt - k.t0)));
  for (const g of [...goers, ...goersWere.filter(g => g.p.hand)]) {
    if (g.h > heightOf(p.k) * .92) continue;
    const touch = reachOf(p.k) + reachOf(g.p.k) * g.p.obj.scale.x, along = (g.x - k.x0) * k.d[0] + (g.z - k.z0) * k.d[1];
    const side = Math.abs((g.x - k.x0) * k.d[1] - (g.z - k.z0) * k.d[0]);
    if (side > touch || along + touch <= k.s) continue;
    k.s = along + touch; k.u = Math.max(k.u, Math.min(k.V * 3, g.v[0] * k.d[0] + g.v[1] * k.d[1]));   // the length of the tall board in one slide would throw it out of sight
    if (k.t0 == null) k.t0 = now2;
  }
  const t = k.t0 == null ? 0 : Math.max(0, Math.min(KICK.T, now2 - k.t0)), go = k.s;
  k.off ??= [0, 0]; k.lv ??= [0, 0]; k.hit ??= new Set();
  // a brush sends it off to the side on a velocity of its own, given once and dying away, never a shove in a frame
  k.off[0] += k.lv[0] * kdt; k.off[1] += k.lv[1] * kdt; const fadeLv = Math.exp(-kdt / .25); k.lv[0] *= fadeLv; k.lv[1] *= fadeLv;
  let hh = KICK.up * t - KICK.g / 2 * t * t; for (const [at, v] of k.hops || []) hh += v * (t - at);   // and what it was given by a piece it hopped over
  hh = Math.max(0, hh); const c = KV.c.fromArray(shapeOf(p.k).com || [0, shapeOf(p.k).h / 2, 0]);
  KV.qy.setFromAxisAngle(KV.y, yaw); KV.qt.setFromAxisAngle(KV.ax.set(k.d[1], 0, -k.d[0]), k.spin * t / KICK.T).multiply(KV.qy);
  // turned about its middle, not its foot: the foot goes where the middle's arc puts it
  const m = KV.m.copy(c).applyQuaternion(KV.qy), f = KV.f.copy(c).applyQuaternion(KV.qt);
  // a piece standing in its way is brushed, never gone through: the thrown one slides off it, and it rocks (above)
  // by how deep the brush was; a thrown piece already up over its head flies on over it
  if (k.t0 != null) for (const st of standers) {
    if (Math.min(hh, k.hwas ?? 0) > heightOf(st.p.k) * st.p.obj.scale.x * .55 || k.hit.has(st.p)) continue;
    const touch = reachOf(p.k) * 1.05 + reachOf(st.p.k) * st.p.obj.scale.x, bx = k.x0 + k.d[0] * go + k.off[0], bz = k.z0 + k.d[1] * go + k.off[1];
    // swept, not sampled: the nearest the thrown piece came to it since the last frame, so a long frame (a phone
    // stalling, a slow GPU) never carries it through a piece it should have brushed
    const [px0, pz0] = k.was || [k.x0, k.z0], sx = bx - px0, sz = bz - pz0, sl = sx * sx + sz * sz;
    const u = sl > 1e-9 ? Math.max(0, Math.min(1, ((st.x - px0) * sx + (st.z - pz0) * sz) / sl)) : 1;
    const rx = px0 + sx * u - st.x, rz = pz0 + sz * u - st.z, dd = Math.hypot(rx, rz);
    if (dd >= touch || dd < 1e-4) continue;
    // how hard: how deep the brush and how fast the thrown piece goes, to a tilt it would reach, a little more or less
    // each time, and never past the most its foot can take back; from it, the swing it is given, by its own weight
    const was = st.p.wob;
    if (!was || was.th < .01 && was.om <= 0) {
      const sc2 = st.p.obj.scale.x, sh = shapeOf(st.p.k), c = ((sh.com ? sh.com[1] : sh.h / 2) - (sh.y0 || 0)) * sc2;
      const rim = reachOf(st.p.k) * sc2, L = Math.hypot(rim, c), al = Math.atan2(rim, c);
      const deep = (touch - dd) / touch, fast = Math.min(1.4, Math.max(.6, k.u / k.V * .8));
      const thm = Math.min(al * .4, al * (WOB.min + WOB.k * deep) * fast * (.75 + Math.random() * .5));
      const om = Math.sqrt(2 * WOB.g * L * (Math.cos(al - thm) - Math.cos(al)) / (1.33 * L * L)), j = (Math.random() * 2 - 1) * .2;
      const dx0 = -rx / dd, dz0 = -rz / dd;
      st.p.wob = {th: 0, om, c, e: .35 + Math.random() * .25, spin: (Math.random() * 2 - 1) * 1.2,
        d: [dx0 * Math.cos(j) - dz0 * Math.sin(j), dx0 * Math.sin(j) + dz0 * Math.cos(j)]};
    }
    // a glancing blow: it is turned off along the line from the standing piece's middle, by how deep and how fast
    // to the side, across its way, and a little slower for what it gave the other: never back, never stopped dead. Only
    // as far aside as the blow was: one it meets head on it hops over and keeps its way. The side was always taken whole
    // before, so on the small boards, where the next piece stands right behind, a taken one veered off sideways
    if (window.__rqTrace) window.__rqWobN = (window.__rqWobN || 0) + 1;
    k.hit.add(st.p); const kick2 = k.u * (.3 + .4 * (touch - dd) / touch), ex = rx / dd, ez = rz / dd, dot = ex * k.d[0] + ez * k.d[1];
    k.lv[0] += (ex - dot * k.d[0]) * kick2; k.lv[1] += (ez - dot * k.d[1]) * kick2; const most = k.u * .4, lv = Math.hypot(...k.lv); if (lv > most) {k.lv[0] *= most / lv; k.lv[1] *= most / lv}
    (k.hops ??= []).push([t, Math.min(2.2, Math.max(0, -dot) * kick2 * .8)]); k.u *= .85;
  }
  if (k.t0 != null) {k.was = [k.x0 + k.d[0] * go + k.off[0], k.z0 + k.d[1] * go + k.off[1]]; k.hwas = hh}
  p.obj.position.set(k.x0 + k.d[0] * go + k.off[0] + m.x - f.x, hh + m.y - f.y, k.z0 + k.d[1] * go + k.off[1] + m.z - f.z);
  p.obj.quaternion.copy(KV.qt); p.obj.scale.setScalar(1);
  return t;
}
function place(fig, p, dt, mode) {
  const ft = fig.querySelector('.ft')?.getBoundingClientRect(), tp = fig.querySelector('.tp')?.getBoundingClientRect();
  if (!ft || !tp) return;
  const fx = ft.left, fy = ft.top, vx = tp.left - fx, vy = tp.top - fy, rest = (fig.offsetHeight || 1) * FY;
  let sc = Math.hypot(vx, vy) / rest, roll = Math.atan2(vx, -vy), h = 0, yaw = 0, blur = 0, sq = 1, lean = 0, way = null;
  const cell = fig.parentElement;
  if (mode === 'hand') {
    const lifted = fig.closest('.lifted'), down = lifted.classList.contains('settle') || lifted.classList.contains('sliding');
    const want = window.__rqH ?? (down || !finger ? 0 : Math.max(0, (finger[1] - fy) / (scale * cosE)));   // __rqH: a test's height
    // it rises to the finger over a few frames, not in one (Marcos, 17 Dec: "Grabbing a piece the shadow snaps at once into
    // grabbed mode, it flickers")
    p.h += (want - p.h) * (down ? 1 - Math.exp(-dt / .07) : 1 - Math.exp(-dt / .09)); h = p.h;
    // the sway follows the finger eased, and lets go of it the same way, so a piece let go of mid-swing comes down without
    // a snap
    const sw = -(parseFloat(lifted.style.getPropertyValue('--sway')) || 0) * Math.PI / 180 * 2.2;
    p.sw = (p.sw ?? 0) + (sw - (p.sw ?? 0)) * (1 - Math.exp(-dt / (down ? .04 : .08)));
    yaw = p.sw; roll = 0; sc = 1;
    if (isKnight(p.k)) {
      if (p.land == null) {const from = board.querySelector('.cell.selected'); p.turn = yawAt.get(+from?.dataset.i)?.yaw ?? head.get(p.key) ?? lookOut(); head.set(p.key, p.turn); p.land = turnOn(p.key)}
      p.turn += (p.land - p.turn) * (1 - Math.exp(-dt / (down ? .05 : .22))); yaw += p.turn;
      // where he is coming down (back home too) takes the turn he lands with
      const at = board.querySelector('.cell.landing-piece'); if (at) {yawAt.set(+at.dataset.i, {k: p.key, yaw: p.land}); head.set(p.key, p.land)}
    }
  } else if (cell?.classList.contains('promoting') || cell?.classList.contains('celebrate')) {
    const r = cell.getBoundingClientRect(); h = Math.max(0, (r.top + r.height / 2 - fy)) / (scale * cosE);
    // the crowning spin and the winner's hop turn her about her own axis (--spin, in turns); fast, she leaves a trail
    const cs = getComputedStyle(fig); yaw = (parseFloat(cs.getPropertyValue('--spin')) || 0) * 2 * Math.PI; blur = parseFloat(cs.getPropertyValue('--blur')) || 0;
  } else if (cell?.classList.contains('hop')) {
    // on her way to the red square (game.js crownWin): how high, off her own curve, the rest of what the page moved her is way
    // (squash and lean are the piece's own here, in the board's space: --hopsq, --lean, toward where she is going)
    const cs = getComputedStyle(fig), num = n => parseFloat(cs.getPropertyValue(n)) || 0, st = n => parseFloat(cell.style.getPropertyValue(n)) || 0;
    h = Math.max(0, num('--hop')) * st('--hh') / (scale * cosE); sc = 1; roll = 0; sq = num('--hopsq') || 1; lean = num('--lean') * Math.PI / 180;
    const dx = st('--mx'), dz = st('--my') / sinE, D = Math.hypot(dx, dz) || 1; way = [dx / D, dz / D];
  } else if (mode === 'flying' && cell?.classList.contains('kicked')) {
    // a piece knocked off is thrown in the board's own space, not read back off the page (Marcos, 21 Dec: "This hit still
    // is a two jerked motion"; the page's arc braked at its middle keyframe and its height was capped, so it stopped and
    // went again): struck, it leaves at once on a steady arc under gravity, tumbling head first about the line it was
    // hit along at an even rate, and fades out on the way down (game.js kick: --kx/--ky, --kr, --kd)
    if (!p.kick) {
      const kx = parseFloat(cell.style.getPropertyValue('--kx')) || 0, ky = parseFloat(cell.style.getPropertyValue('--ky')) || 0;
      const dx = kx / scale, dz = ky / (scale * sinE), D = Math.hypot(dx, dz) || 1, [x0, z0] = ground(fx, fy, 0);
      const now = performance.now() / 1000, kd = parseFloat(cell.style.getPropertyValue('--kd')) || 0;
      const jit = (Math.random() * 2 - 1) * .15;
      p.kick = {t0: null, at: now + kd, wait: now + kd + .25, x0, z0, jit, d: turnBy([dx / D, dz / D], jit), V: D / KICK.T, s: 0, u: 0,
        spin: Math.abs(parseFloat(cell.style.getPropertyValue('--kr')) || 240) * Math.PI / 180};
    }
    // with no taker coming (a block tossing pieces off), it goes when game.js says
    const k = p.kick, now = performance.now() / 1000;
    if (k.t0 == null && (now >= k.wait || !goers.length && !goersWere.length && now >= k.at)) {k.t0 = now; k.u = k.V * 1.3}
  } else if (mode === 'flying' || cell?.classList.contains('arrive')) {
    const r = cell.getBoundingClientRect(), d = Math.hypot(fx - (r.left + r.width / 2), fy - (r.top + r.height / 2));
    h = Math.min(1.1, d / scale * .55);
  }
  if (!(mode === 'flying' && cell?.classList.contains('kicked'))) p.kick = null;
  // a knight knocked off his square keeps the turn he stood with as he flies (Marcos, 21 Dec: "Knight takes animation
  // jerks"): the ghost's cell is not a square, so it is read once from the square he was taken on
  if (mode !== 'hand' && isKnight(p.k) && cell?.dataset.i == null && cell?.dataset.from != null) {
    if (p.turn == null) {const y = yawAt.get(+cell.dataset.from); p.turn = y && y.k === p.key ? y.yaw : head.get(p.key) ?? 0}
    yaw += p.turn;
  }
  if (mode !== 'hand' && isKnight(p.k) && cell?.dataset.i != null) {
    const i = +cell.dataset.i; let y = yawAt.get(i); if (!y || y.k !== p.key) {yawAt.set(i, y = {k: p.key, yaw: carry.get(i)?.k === p.key ? carry.get(i).to : turnOn(p.key)}); head.set(p.key, y.yaw)}
    knights.add(i);
    // a knight black moves is set down turned too, but the turn is taken on the way, over the slide, never snapped on
    // landing (Marcos, 21 Dec: "there was a small rotation jerk that happen when it lands on taken"): the square he is
    // going to gets his new turn as he sets off, and the figure drawn there next picks up where the slide left him
    let goal = y.yaw;
    if (fig.classList.contains('going')) {
      const mx = parseFloat(fig.style.getPropertyValue('--mx')) || 0, my = parseFloat(fig.style.getPropertyValue('--my')) || 0;
      const to = [...board.children].find(c => c.dataset.i != null && Math.abs(c.offsetLeft - cell.offsetLeft - mx) < 2 && Math.abs(c.offsetTop - cell.offsetTop - my) < 2);
      if (to && to !== cell) {
        const j = +to.dataset.i; let c = carry.get(j); if (!c || c.k !== p.key) carry.set(j, c = {k: p.key, to: turnOn(p.key), at: y.yaw});
        goal = c.to; knights.add(j);
      }
    }
    const c = carry.get(i);
    if (p.turn == null) p.turn = c && c.k === p.key && !fig.classList.contains('going') ? c.at : y.yaw;
    p.turn += (goal - p.turn) * (1 - Math.exp(-dt / .08)); yaw += p.turn;
    if (window.__rqTrace) (window.__rqKy ??= []).push([performance.now() | 0, i, +p.turn.toFixed(3), fig.classList.contains('going') ? 1 : 0]);
    if (fig.classList.contains('going')) {for (const [j, cc] of carry) if (cc.k === p.key && j !== i) cc.at = p.turn}
    else if (c && c.k === p.key && Math.abs(goal - p.turn) < .002) carry.delete(i);
  }
  const [x, z] = ground(fx, fy, h); let op = +getComputedStyle(fig).opacity * (mode === 'flying' ? +getComputedStyle(fig.parentElement).opacity : 1);
  const down = mode === 'board' && (cell?.classList.contains('resign') || cell?.classList.contains('fallen'));
  if (!down) p.fall = null;
  if (!down || !p.fall) {p.obj.position.set(x, h, z); p.obj.rotation.set(0, yaw, -roll); p.obj.scale.setScalar(sc)}
  if (way) {p.obj.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); p.obj.quaternion.premultiply(KV.qt.setFromAxisAngle(KV.ax.set(way[1], 0, -way[0]), lean))}
  // walking to the red square, or dancing on it, she knocks the king laid down out of her way (physRun)
  p.royal = !!cell?.classList.contains('royal');
  // a piece standing on its square that a thrown one brushed rocks on the rim of its foot, away from the brush, and
  // settles back, a little or more by how hard it was brushed, never over (Marcos, 21 Dec: "if a taken piece brushes
  // another one this one wobbles a little (depending on how big the brush, but always wobble never to fall)")
  let wob = 0;
  // only a piece that shows: a taken piece's own square keeps it, hidden, while its copy flies off (game.js lift), and
  // the copy brushing its hidden self is what snapped it aside (Marcos, 21 Dec: "There's like a weird snap when a piece takes")
  if (mode === 'board' && !down && !fig.classList.contains('going') && h < .01 && op > .5) {
    standers.push({p, x, z});
    wob = rocked(p, sc, dt);
  } else p.wob = null;
  // a piece on its way to take (sliding, or in the hand): where it is and how fast it goes, for the one it takes (above)
  if (fig.classList.contains('going') || mode === 'hand') {
    const o = p.obj.position, gt = performance.now() / 1000, gd = p.goAt ? gt - p.goAt[2] : 0, v = gd > 0 ? [(o.x - p.goAt[0]) / gd, (o.z - p.goAt[1]) / gd] : [0, 0];
    p.goAt = [o.x, o.z, gt]; goers.push({p, x: o.x, z: o.z, h: o.y, v, t: performance.now() / 1000}); frameDt = dt || frameDt;
  } else p.goAt = null;
  let kt = -1;
  if (p.kick) kt = thrown(p, yaw);
  if (down && !p.fall) {
    // where it goes down (game.js fallDir), and, drawn again lying there, where it came to rest
    const i = +cell.dataset.i, was = restAt.get(i);
    p.fall = fallFrom(cell, i);
    if (cell.classList.contains('fallen')) {if (was && was.key === p.key) {p.obj.position.copy(was.pos); p.obj.quaternion.copy(was.quat); p.fall.rest = true} else p.fall.now = true}
  }
  // a rising block grows up out of its slot (game.js raise): its height follows the square's --up, past full and back
  const up = cell?.classList.contains('rising') ? parseFloat(cell.style.getPropertyValue('--up')) : NaN;
  if (up >= 0) p.obj.scale.y = sc * Math.max(.001, up);
  if (p.kick && window.__rqTrace) {const k = p.kick, go = k.s, o = {x: k.x0 + k.d[0] * go + (k.off?.[0] || 0), z: k.z0 + k.d[1] * go + (k.off?.[1] || 0)}; (window.__rqHit ??= []).push([+(performance.now()).toFixed(0), p.kick.t0 == null ? 0 : +kt.toFixed(3), +p.kick.u.toFixed(2), +p.kick.s.toFixed(3), (p.kick.d || []).map(v => +v.toFixed(2)), (p.kick.off || []).map(v => +v.toFixed(2)), (p.kick.lv || []).map(v => +v.toFixed(2)), +p.obj.position.x.toFixed(3), +p.obj.position.z.toFixed(3), ...[...goers, ...goersWere.filter(g => g.p.hand)].map(g => +(Math.hypot(o.x - g.x, o.z - g.z) / (reachOf(p.k) * p.obj.scale.x + reachOf(g.p.k) * g.p.obj.scale.x)).toFixed(2))])}
  // a thrown piece fades by its own throw, which starts when it is touched, not by the page's clock
  if (p.kick) op = kt < KICK.T * .3 ? 1 : Math.max(0, 1 - (kt - KICK.T * .3) / (KICK.T * .7));
  fade(p, op * (1 - .4 * blur)); trail(p, blur, op);   // in the blur the piece itself thins, its trail carrying the rest
  p.hand = mode === 'hand'; if (p.hand && op > .02 && h / .9 > lift) {lift = Math.min(1, h / .9); handAt.set(x, 0, z)}
  p.obj.visible = op > .02; p.shadow.visible = op > .02 && h < 1.5 && p.k !== 'block';
  if (!down) {p.shadow.position.set(x, .003, z); p.shadow.rotation.y = 0; p.shadow.scale.setScalar(Math.max(0, 1 - h / .3) * (p.k === 'block' ? 1.05 : .7))}
  if (p.kick) {const o = p.obj.position; p.shadow.position.set(o.x, .003, o.z); p.shadow.scale.setScalar(Math.max(0, 1 - Math.max(0, o.y) / .3) * .7)}   // the dark of a foot on wood: gone once it leaves it
  p.shadow.material = blob;
  if (kt >= 0) sig += `K${kt.toFixed(3)};`;
  sig += `${p.key}${wob.toFixed(4)}${x.toFixed(3)},${h.toFixed(3)},${z.toFixed(3)},${roll.toFixed(3)},${yaw.toFixed(3)},${sc.toFixed(3)},${p.obj.scale.y.toFixed(3)},${op.toFixed(2)},${blur.toFixed(2)};`;
}

// ---- a piece laid down (game.js topple; Marcos, 21 Dec: "King is not falling as it should be, put it with physics the
// bottom part should make the angle different when it lays flat"; "Is that real physics? He just plucks like a cartoon!
// Real physics will even make him roll a little"; "Careful with the roll, he isn't a cilinder it's a cone, so they roll
// around the bigger circle, also while rolling if it touches another piece it should bounce from it when it touches it
// (more like a tap than a bounce)"). A rigid body (fall.mjs): pushed over the edge of its foot as a hand does, and from
// there nothing is scripted. Gravity, the knock, the bounce, the roll round its head, the tap off a piece standing and
// the friction that stops it are the solver's. Its body is the model's outline turned round its height, so it lies on
// its foot's rim and its head, its head lower than its foot, and rolls round its head as a cone does. The tray is solid
// where it is wood (the well, the rails, the ledge, the blocks), and so is every piece standing.
const shapes = {};
function shapeOf(k) {
  if (shapes[k]) return shapes[k];
  const src = k === 'block' ? blockModel : kinds[k]; src.updateMatrixWorld(true);
  const inv = src.matrixWorld.clone().invert(), m = new THREE.Matrix4(), v = new THREE.Vector3(), all = [];
  const lo = new THREE.Vector3(Infinity, Infinity, Infinity), hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
  src.traverse(o => {if (!o.isMesh) return; m.multiplyMatrices(inv, o.matrixWorld); const a = o.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) {v.fromBufferAttribute(a, i).applyMatrix4(m); all.push(v.x, v.y, v.z); lo.min(v); hi.max(v)}});
  const y0 = lo.y, y1 = hi.y, h = y1 - y0;
  if (k === 'block') return shapes[k] = {lo, hi, h, y0};
  // its reach at each height, the outermost point round at each height and angle, and its weight's centre from them
  const NY = 56, NA = 36, bins = new Map();
  for (let i = 0; i < all.length; i += 3) {
    const x = all[i], y = all[i + 1], z = all[i + 2], r = Math.hypot(x, z);
    const key = Math.min(NY - 1, Math.floor((y - y0) / (h || 1) * NY)) * NA + (Math.floor((Math.atan2(z, x) / (2 * Math.PI) + 1) * NA) % NA);
    const b = bins.get(key); if (!b || r > b[3]) bins.set(key, [x, y, z, r]);
  }
  const prof = Array.from({length: NY}, (_, i) => [y0 + (i === 0 ? 0 : i === NY - 1 ? h : (i + .5) / NY * h), 0]);
  const sl = new Map();
  for (const [key, b] of bins) {
    const yi = Math.floor(key / NA); prof[yi][1] = Math.max(prof[yi][1], b[3]);
    const e = sl.get(yi) || [0, 0, 0, 0, 0]; e[0] += b[3] * b[3]; e[1]++; e[2] += b[1]; e[3] += b[0]; e[4] += b[2]; sl.set(yi, e);
  }
  let mx = 0, my = 0, mz = 0, ms = 0;
  for (const e of sl.values()) {const a = e[0] / e[1]; mx += e[3] / e[1] * a; my += e[2] / e[1] * a; mz += e[4] / e[1] * a; ms += a}
  const com = [mx / ms, my / ms, mz / ms];
  // the knight is not turned: its own points above its foot
  const free = k === 'n' ? [...bins.values()].filter((b, i) => i % 3 === 0).map(b => [b[0], b[1], b[2]]) : null;
  return shapes[k] = {B: Fall.body(prof.filter(q => q[1] > 0), com, free), com, h, y0};
}
// the scale the pieces are made at: the king about 9.5 cm tall, as the set's; gravity, at that size
const gravity = () => 9.81 * (shapeOf('k').h / .095);
const UPV = new THREE.Vector3(0, 1, 0), fw = new THREE.Vector3();
// a world while anything is down (one for the puzzles' tray, one for Red Chess's), gone once all stand again
const restAt = new Map();   // where a piece came to rest, by square, for the board drawn again with it lying there
const box = (lo, hi) => ({lo, hi});
// a tray as the solver has it: the table, the well under the squares, the rails standing on the table to the rim
function trayBoxes(F, D, rail, rim, t) {
  const bs = [box([-60, -t - 2, -60], [60, -t, 60]), box([-F / 2, -t, -D / 2], [F / 2, 0, D / 2])];
  for (const sx of [-1, 1]) bs.push(box([sx > 0 ? F / 2 : -F / 2 - rail, -t, -D / 2 - rail], [sx > 0 ? F / 2 + rail : -F / 2, rim, D / 2 + rail]));
  for (const sz of [-1, 1]) bs.push(box([-F / 2, -t, sz > 0 ? D / 2 : -D / 2 - rail], [F / 2, rim, sz > 0 ? D / 2 + rail : -D / 2]));
  return bs;
}
function puzzleBoxes() {
  const bs = trayBoxes(FIELD, DEPTH, RAIL, RIM, T);
  // the ledge's wood, where it is not a pocket
  [...board.children].forEach((c, i) => {if (c.classList.contains('off')) {const x = -FIELD / 2 + (i % 4) * S, z = -DEPTH / 2 + Math.floor(i / 4) * S; bs.push(box([x, 0, z], [x + S, RIM, z + S]))}});
  return bs;
}
// a body's place to its piece: the body turns about its weight's centre, the piece about its foot
function fromBody(p, b) {
  const c = Fall.rot(b.q, b.B.com);
  p.obj.quaternion.set(b.q[0], b.q[1], b.q[2], b.q[3]); p.obj.position.set(b.x[0] - c[0], b.x[1] - c[1], b.x[2] - c[2]); p.obj.scale.setScalar(1);
}
const quatOf = p => [p.obj.quaternion.x, p.obj.quaternion.y, p.obj.quaternion.z, p.obj.quaternion.w];
// each frame while anything is down: the pieces standing are solid where they stand, the ones down move. H holds the
// world ({P}), all is every piece on the tray, boxes its wood; it gives back the pieces down
function physRun(H, all, boxes, dt) {
  const falling = all.filter(p => p.fall && p.obj.visible && p.k !== 'block');
  if (!falling.length) {H.P = null; return falling}
  if (!H.P) {const bs = boxes(); H.P = {W: Fall.world({g: gravity(), boxes: bs, wood: {e: .28, mu: .32, roll: .0006, damp: 3.2}, piece: {e: .35, mu: .14, roll: .0006, damp: 3.2}}), fixed: bs.length, bodies: new Map(), t: 0}}
  const P = H.P, W = P.W;
  // what stands, this frame: the blocks as boxes, the pieces as their outlines
  W.boxes.length = P.fixed; W.statics.length = 0;
  for (const p of all) {
    if (!p.obj.visible || p.hand || p.fall || p.kick) continue;
    const at = p.obj.position;
    if (p.k === 'block') {const sh = shapeOf('block'), sc = p.obj.scale; W.boxes.push(box([at.x + sh.lo.x * sc.x, at.y + sh.lo.y * sc.y, at.z + sh.lo.z * sc.z], [at.x + sh.hi.x * sc.x, at.y + sh.hi.y * sc.y, at.z + sh.hi.z * sc.z]))}
    else if (p.royal) {
      // he leaves ahead of her at her own speed, so she never stands in him, and the wood stops him a little further on:
      // a tap (Marcos, 23 Dec: "the red queen just taps it away a little on touch")
      const w = p.was || at, v = dt > 0 ? [(at.x - w.x) / dt, (at.z - w.z) / dt] : [0, 0], sp = Math.hypot(...v), c = Math.min(1, TAP / (sp || 1));
      p.was = {x: at.x, z: at.z}; W.stand(shapeOf(p.k).B, [at.x, at.y, at.z], [v[0] * c, v[1] * c]);
    } else W.stand(shapeOf(p.k).B, [at.x, at.y, at.z]);
  }
  // the ones down: a new one goes over now; one already lying when first seen (the board drawn again) lies where it lay,
  // and one down with no motion wanted falls to rest at once, out of sight
  for (const p of falling) {
    if (P.bodies.has(p)) continue;
    // the board drawn again while a piece is still going down (a card, a lesson's step): the piece drawn anew on that
    // square takes over the fall under way, never starts it again nor lands it at once (Marcos, 21 Dec: "After the first
    // fail the king plops in one frame")
    const on = [...P.bodies].find(([o, b]) => o !== p && !falling.includes(o) && o.k === p.k && o.key === p.key && o.fall?.i === p.fall.i);
    if (on) {P.bodies.delete(on[0]); P.bodies.set(p, on[1]); p.fall.now = false; continue}
    const sh = shapeOf(p.k), at = p.obj.position, q = quatOf(p);
    if (p.fall.rest) {const c = Fall.rot(q, sh.com), b = {B: sh.B, x: [at.x + c[0], at.y + c[1], at.z + c[2]], q, v: [0, 0, 0], w: [0, 0, 0], sleep: 0, still: true}; W.bodies.push(b); P.bodies.set(p, b); continue}
    // no hand pushes square: a twist about its own height, more or less and either way, so it lands and rolls on round
    // its head; and no turned piece is weighted dead on its axis (the lead in its foot sits a hair off), so lying it has
    // a heavy side, rolls back toward it and sways, some falls more than others (Marcos, 21 Dec: "Usually when a real
    // player makes his king fall it rolls a little, sometimes it sways in its roll")
    // most falls a short roll, some a longer one, now and then a long one (Marcos, 21 Dec: "Sometimes when it rolls the
    // king could roll a bit more it always is too little, it's ok, but not always"): six in ten twist .35 to .8, three
    // in ten .8 to 1.2, one in ten 1.2 to 1.5 (the king, in fall.mjs: about 110°, 140° and 290° round at the middle,
    // the longest some 390°, still inside 4 s and within about three squares)
    const tr = Math.random(), tb = tr < .6 ? [.35, .45] : tr < .9 ? [.8, .4] : [1.2, .3];
    const tw = (Math.random() < .5 ? -1 : 1) * (tb[0] + Math.random() * tb[1]), oa = Math.random() * 2 * Math.PI, off = .027 * sh.B.rings[0][1];
    const B = {...sh.B, com: [sh.B.com[0] + off * Math.cos(oa), sh.B.com[1], sh.B.com[2] + off * Math.sin(oa)]};
    const b = W.drop(B, [at.x, at.y, at.z], q, [p.fall.d.x, 0, p.fall.d.z], tw); P.bodies.set(p, b);
    if (p.fall.now) for (let t = 0; t < 4 && !b.still; t += 1 / 240) W.step(1 / 240);
  }
  for (const [p, b] of P.bodies) if (!falling.includes(p)) {W.bodies.splice(W.bodies.indexOf(b), 1); P.bodies.delete(p)}
  const t0 = performance.now();
  // the test's clock (window.__rqPhysT, seconds) steps exactly; the page's, as the frames come
  const n = window.__rqPhysT != null ? Math.round(Math.max(0, window.__rqPhysT - P.t) * 240) : Math.min(12, Math.round((P.acc = (P.acc || 0) + dt) * 240));
  W.tapped = null; for (let k = 0; k < n; k++) W.step(1 / 240);
  // the knock is heard and felt (game.js), once a touch
  if (W.tapped) {
    if (performance.now() - (P.tapAt || -1e9) > 260) dispatchEvent(new CustomEvent('rq-tap'));
    P.tapAt = performance.now();
  }
  P.t += n / 240; if (P.acc != null) P.acc -= n / 240;
  if (window.__rqTrace) (window.__rqPhysMs ||= []).push(performance.now() - t0);
  for (const p of falling) fromBody(p, P.bodies.get(p));
  return falling;
}
const PZ = {P: null}, DU = {P: null};
const TAP = q('tap', 4);
// where the king lies, foot and head, in squares from the board's corner (game.js crownWin finds her a way round him)
window.__rqLain = () => {const p = [...live.values()].find(p => p.fall && p.k === 'k'); if (!p) return null;
  const o = p.obj.position, c = v => (v + FIELD / 2) / S, r = v => (v + DEPTH / 2) / S; fw.copy(UPV).applyQuaternion(p.obj.quaternion).multiplyScalar(shapeOf('k').h);
  return [c(o.x), r(o.z), c(o.x + fw.x), r(o.z + fw.z)]};
function physTick(dt) {
  const down = physRun(PZ, [...live.values()], puzzleBoxes, dt);
  if (!down.length) {restAt.clear(); return}
  for (const p of down) {const b = PZ.P.bodies.get(p); if (b.still && p.fall.i != null) restAt.set(p.fall.i, {key: p.key, pos: p.obj.position.clone(), quat: p.obj.quaternion.clone()})}
}
// a piece's fall as the page asks it: where it goes down (--fall, degrees on the board: 0 along the files to the right,
// 90 down the ranks toward white), and whether it should already be lying there
function fallFrom(el, i) {
  const deg = parseFloat(el.style.getPropertyValue('--fall')), ang = (Number.isFinite(deg) ? deg : 0) * Math.PI / 180;
  return {i, d: new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang))};
}
// the dark where it meets the wood, stretched along it as it lies
function fallShadow(p) {
  const sh = shapeOf(p.k); fw.copy(UPV).applyQuaternion(p.obj.quaternion).multiplyScalar(sh.h);
  const len = Math.hypot(fw.x, fw.z), k = Math.min(1, len / sh.h);
  p.shadow.position.set(p.obj.position.x + fw.x / 2 * k, .003, p.obj.position.z + fw.z / 2 * k); p.shadow.rotation.y = Math.atan2(-fw.z, fw.x);
  p.shadow.scale.set(.7 + len * .85, 1, .7 * (1 - .3 * k)); p.shadow.visible = p.obj.visible && p.obj.position.y < .6;
}

// ---- the wood, looked at (Marcos, 23 Dec: "sometimes the boards don't load up and we end up seeing just the pieces"). The
// wood and the pieces are two canvases, so one can fail alone, and a phone does not always say so. Shortly after a board
// comes up, when the app comes back from behind another, and every few seconds, three points on the squares are read off
// the wood's canvas in the frame that drew it. Empty: first everything is put back in its place and drawn again, then
// without the reflections, then on a new canvas (rebuild), and if even that shows nothing the page's own flat board takes
// over. A canvas lost without a word is caught here too
// And the pieces' canvas the same way, at the pieces' own middles (Marcos, 23 Dec: "Same issue on magi0s but on
// multiplayer": the wood and its shadows there, no pieces, and none mirrored in the lacquer either: their canvas failed
// on every frame, after the wood was drawn, and only the wood was ever looked at)
let rebuilding = null, boardUp = false, lookAt = 0, lostAt = 0, checked = 0;
let drawing = 'under';   // the canvas being drawn, so a frame that fails says which one
const blind = {under: 0, over: 0};
const lookSoon = (ms = 300) => {const t = performance.now() + ms; if (!lookAt || t < lookAt) lookAt = t};
function watch(now) {
  if (!booted || rebuilding) return;
  if (lookAt && performance.now() >= lookAt) peek = true;   // the two pictures alone, as they are
  readLook();
  if (now - checked < 700) return; checked = now;
  if (!isLost(rUnder) && !isLost(rOver)) lostAt = 0; else if (!lostAt) lostAt = now; else if (now - lostAt > 1200) {lostAt = 0; rebuild()}
}
const LOOK = q('look', 4000);   // ms from one look to the next
const lp = new THREE.Vector3(), bx3 = new THREE.Box3();
// the points are asked for in the frame that drew them and read some frames later, when the graphics card has them: read
// at once, each look stopped the page until every frame waiting there was drawn, a hitch every four seconds
let peek = false, asked3 = null;
const pbo = new WeakMap();
function painted(r, cam, pts) {   // of the points on screen, how many have something drawn on them
  const gl = r.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, at = [];
  for (const p of pts) {lp.copy(p).project(cam); if (Math.abs(lp.x) <= .98 && Math.abs(lp.y) <= .98) at.push([(lp.x + 1) / 2 * w | 0, (lp.y + 1) / 2 * h | 0])}
  if (!at.length) return {n: 0, on: 0};
  let buf = pbo.get(gl); if (!buf || !gl.isBuffer(buf)) pbo.set(gl, buf = gl.createBuffer());
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf); gl.bufferData(gl.PIXEL_PACK_BUFFER, at.length * 4, gl.STREAM_READ);
  at.forEach(([x, y], i) => gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, i * 4));
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
  return {gl, buf, sync, n: at.length, on: null};
}
function answered(a) {   // true once it has its answer; an ask that failed (a canvas lost meanwhile) says so
  if (a.on != null) return true; const {gl} = a, st = a.sync ? gl.clientWaitSync(a.sync, 0, 0) : gl.WAIT_FAILED;
  if (st === gl.TIMEOUT_EXPIRED) return false; if (a.sync) gl.deleteSync(a.sync);
  if (st === gl.WAIT_FAILED) {a.on = -1; return true}
  const px = new Uint8Array(a.n * 4); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, a.buf); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  a.on = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 60) a.on++; return true;
}
function lookOver(cam, wood, ps) {   // wood: points on the squares; ps: the pieces, those fading or on their way out aside
  if (!lookAt || asked3 || stay.x || stay.y || performance.now() < lookAt || !LIVE || rebuilding || isLost(rUnder) || isLost(rOver) || rsEl?.classList.contains('flying') || duelEl?.classList.contains('flying')) return;   // never while a board flies in or out
  lookAt = 0;
  const men = []; for (const p of ps) {if (men.length >= 12) break; if (!p.obj.visible) continue; bx3.setFromObject(p.obj); const m = bx3.getCenter(new THREE.Vector3()); men.push(m, m.clone().setY(bx3.min.y + (bx3.max.y - bx3.min.y) * .75))}
  const ws = wood.map(([x, z]) => new THREE.Vector3(x * S, 0, z * S));
  if (film.k > 0) {asked3 = {u: painted(rUnder, cam, [...ws, ...men]), o: {n: 0, on: 0}, men: 0, t: performance.now()}; return}   // the look is one picture, on one canvas
  asked3 = {u: painted(rUnder, cam, ws), o: painted(rOver, cam, men), men: men.length, t: performance.now()};
}
function readLook() {
  if (!asked3) return; const {u, o, men, t} = asked3, all = [u, o].map(answered).every(Boolean);
  if (!all) {if (performance.now() - t > 3000) {asked3 = null; lookSoon(1000)} return}
  asked3 = null; if (u.on < 0 || o.on < 0 || rebuilding) {lookSoon(400); return}
  if (window.__rqTrace) (window.__rqSeen ??= []).push(`${u.n}/${u.on} ${o.n}/${o.on}`);
  const bad = u.n && !u.on ? 'under' : o.n && !o.on ? 'over' : null;
  if (!bad) {blind.under = blind.over = 0; if (u.on && (o.on || !men)) broken = 0; lookSoon(LOOK); return}
  const n = ++blind[bad]; console.warn(bad === 'under' ? 'no wood' : 'no pieces', n);
  if (n <= 2) {if (n === 2 && bad === 'under') mirror = false; tidy(); lookSoon(200)} else mend(bad);
}
// a canvas that shows nothing, or fails frame after frame, is replaced; twice without a good look in between and the
// page's own pictures take over
let broken = 0;
function mend(k) {if (rebuilding) return; blind.under = blind.over = 0; if (++broken > 2) flat(); else rebuild(k)}
for (const [t, on] of [[document, 'visibilitychange'], [window, 'pageshow']]) t.addEventListener(on, () => {if (!document.hidden && (booted || flatWas)) cameBack()});
// back from behind another app (Marcos, 25 Dec: "Sometimes the pieces or the board don't load after I come back"): the phone
// may have thrown away what the canvases showed, or not be ready to show the first frames drawn on them. Both are made new
// at the size they have and drawn whole, now and a few times over the next seconds; a look asked for before is forgotten;
// and a board that had given up on its canvases tries again
let fresh = false;
function cameBack() {
  asked3 = null; blind.under = blind.over = 0; broken = 0;
  if (flatWas) {document.documentElement.classList.add(...flatWas); flatWas = null; booted = true; refusedAt = 0; rebuild('both'); return}
  fresh = true; dirty = Math.max(dirty, 8); lookSoon(400);
  for (const ms of [300, 900, 2000]) setTimeout(() => {dirty = Math.max(dirty, 2)}, ms);
}
const fv = new THREE.Vector2();
const renew = () => {fresh = false; for (const r of [rUnder, rOver]) if (!isLost(r)) {r.getSize(fv); r.setSize(fv.x, fv.y, false)} dirty = Math.max(dirty, 8)};
// the last resort: the page's own pictures of the board and the pieces, as before the 3D board stood
const DRESS = ['three', 'relit', 'relit-win', 'live']; let flatWas = null;   // what the page wore before, for when it comes back
function flat() {
  flatWas = DRESS.filter(c => document.documentElement.classList.contains(c)); booted = false; refusedAt = 0; if (lent) duelOff(); window.__rqLoad?.done?.();
  document.documentElement.classList.remove('three', 'relit', 'relit-win', 'live', 'duel3d');
}
let booted = false, drawn = false, dDrawn = false;   // drawn: each board has been drawn for real (ahead, below)
function tick(now) {
  requestAnimationFrame(tick);
  try {step(now)} catch (e) {stumble(e)}
  keepUp(now);
}
// of the last forty frames drawn one after another, more than half took over 1/40 s: the sharpness comes down to two for
// good (this visit), and from two on a screen of one, to one. Only frames in a run count: a still board draws none
let kept = [], keptAt = 0, keptDraws = 0;
function keepUp(now) {
  const n = rOver.info.render.frame + rUnder.info.render.frame, gap = now - keptAt, ran = n !== keptDraws; keptAt = now; keptDraws = n;
  if (!booted || q('sharp', 0) || !ran || gap > 250 || document.hidden) return;
  kept.push(gap > 25); if (kept.length < 40) return;
  const slow = kept.filter(Boolean).length; kept = []; const least = Math.min(devicePixelRatio || 1, 2);
  if (slow <= 20 || sharp <= least) return;
  sharp = sharp > 2 ? 2 : least; for (const r of [rUnder, rOver]) r.setPixelRatio(sharp); dirty = Math.max(dirty, 8); lastSig = ''; dSig = '';
}
// a frame cut short: whatever it had put aside is put back and it is drawn again; failing three times running, the
// reflections go, and the board stays
// (failing on for more than half a second, the canvas it fails on is replaced: without that the wood stood there alone,
// its pieces never drawn again)
let stumbles = 0, stumbledAt = 0;
function stumble(e) {
  if (!stumbles) stumbledAt = performance.now();
  if (stumbles++ < 3) console.warn('frame', drawing, e); if (stumbles === 3 && drawing === 'under') mirror = false;
  tidy();
  if (stumbles > 5 && performance.now() - stumbledAt > 600) {stumbles = 0; mend(drawing)}
}
function tidy() {
  for (const g of [tray, dTray]) g?.traverse(o => {if (!o.isMesh) return; o.renderOrder = o.userData.ro ?? o.renderOrder; dressTray(o)});
  for (const m of [...liveMats(), ...Object.values(mats)]) for (const x of [].concat(m)) if (x?.isMaterial) x.colorWrite = true;
  for (const m of [mats.box, mats.ebony, mats.crimson, mats.garnet, mats.block, mats.felt]) if (m) m.depthWrite = true;
  for (const r of [rUnder, rOver]) try {r.setRenderTarget(null); r.autoClear = true} catch {}
  scene.overrideMaterial = dScene.overrideMaterial = null; dirty = 6; lastSig = ''; dSig = ''; cleared = new WeakSet();
}
function step(now) {
  watch(now); if (booted && (isLost(rUnder) || isLost(rOver))) return;   // nothing to draw on until it is replaced: each frame failed on it counted toward giving up
  if (fresh && booted && !rebuilding) renew();
  const dt = Math.max(0, Math.min(.05, (now - last) / 1000)), gone = Math.min(.25, Math.max(0, (now - last) / 1000)); last = now;
  if (STUDIO) {if (booted && tray) studioTick(now, dt); return}
  if (booted && duelOn()) {if (film.k > 0) duskOff(); lean(dt); duelTick(now, dt); return}
  if (!booted || !tray) return;
  if (DUSK) duskGo(gone);   // ahead of the board's own reading, which stops when it is off the page: home, it is day again
  // the page is read every frame while anything on the board moves or has just been touched; once it has stood still a
  // while, eight times a second (every piece's place and look, asked of the page sixty times a second, was most of what a
  // board at rest cost). Whatever the game does to the board or its pieces wakes it on the same frame (stir)
  const read = !(LIVE && stillFor > 40 && dirty <= 0 && now - stirred > 700 && now - readAt < 120 && !window.__rqTip && !window.__rqTrace);
  if (read) {if (!frameCamera(now)) return; readAt = now; now9.view = `${seenAt},${tip.toFixed(4)}`}
  lean(dt); now9.tilt = leant();
  const w = weights(tilt.x, tilt.y); leanFade(); fadeV.value.set(0, sinE, cosE);
  trayMat.uniforms.w.value.set(w.l, w.r, w.f, w.b); trayMat.uniforms.wc.value = w.c;
  sun.position.copy(windowAt(w));
  const rx = 18 * (w.f - w.b) * Math.PI / 180, ry = 24 * (w.r - w.l) * Math.PI / 180;
  roomSeen(Math.max(0, 1 - tip * 1.6), 1);
  scene.environmentRotation.set(rx, q('envRot', 0) * Math.PI / 180, -ry);
  if (read) {
    const fl = document.getElementById('flood'), fcs = fl?.classList.contains('on') ? getComputedStyle(fl) : null;
    const won = fcs ? parseFloat(fcs.getPropertyValue('--won')) : 1, gl = fcs ? (parseFloat(fcs.getPropertyValue('--glow')) || 0) * (Number.isFinite(won) ? won : 1) : 0;
    winLamp.intensity = gl * q('lampA', 14); glowU.gg.value = gl;
    if (gl > 0) {
      const c = board.querySelector('.cell.goal')?.getBoundingClientRect();
      if (c) {const [x, z] = ground(c.left + c.width / 2, c.top + c.height / 2, 0); winLamp.position.set(x, .012, z); winLamp.lookAt(x, 1, z); glowU.gc.value.set(x, 0, z)}
    }
    now9.glow = `${gl.toFixed(2)};`;
    // the won tray coming in: drawn every frame while its squares flap in, then held
    const t0 = fl?.classList.contains('on') && document.documentElement.classList.contains('relit-win') ? +fl.dataset.t0 : NaN;
    const wt = Number.isFinite(t0) ? window.__rqWt ?? Math.min(2.6, (now - t0) / 1000) : -1;   // __rqWt: a test's clock
    trayMat.uniforms.wt.value = wt;
    trayMat.uniforms.wo.value = wt >= 0 && Number.isFinite(won) ? won : 1;
    if (wt >= 0) trayMat.uniforms.goal.value.set(+fl.dataset.gc, +fl.dataset.gr);
    now9.glow += `${wt.toFixed(3)},${trayMat.uniforms.wo.value.toFixed(3)};`;
    if (LIVE) {
      BU.wt.value = wt; BU.wo.value = trayMat.uniforms.wo.value;
      if (wt >= 0) BU.goal.value.set(+fl.dataset.gc, +fl.dataset.gr);
      else {const gi = +board.querySelector('.cell.goal')?.dataset.i; if (gi >= 0) BU.goal.value.set(gi % 4, Math.floor(gi / 4))}
    }
    sig = '';
    const seen = new Set(); lift = -1; knights.clear(); goersWere = goers.splice(0); standers.length = 0;
    const take = (fig, mode) => {
      const key = keyOf(fig); if (!key) return;
      let p = live.get(fig); if (p && p.key !== key) {drop(p); p = null}
      if (!p) {p = make(key, key === 'block' ? grainOf(fig) : 0); live.set(fig, p)}
      seen.add(fig); place(fig, p, dt, mode);
    };
    for (const fig of board.querySelectorAll('.figure')) take(fig, 'board');
    for (const fig of kicks.querySelectorAll('.figure')) take(fig, 'flying');
    now9.men = sig; sig = '';
    for (const fig of document.querySelectorAll('.lifted .model')) take(fig, 'hand');
    now9.hand = sig; sig = '';
    for (const [el, p] of live) if (!seen.has(el)) {drop(p); live.delete(el)}
    // the pieces down, moved by the world, and their dark on the wood
    physTick(dt);   // __rqPhysT: a test's clock, the world's time
    if (window.__rqTrace) window.__rqUp = [...live.values()].filter(p => p.fall).map(p => {fw.set(0, 1, 0).applyQuaternion(p.obj.quaternion); return `${p.key} ${p.obj.position.x.toFixed(2)},${p.obj.position.y.toFixed(2)},${p.obj.position.z.toFixed(2)} up ${fw.x.toFixed(2)},${fw.y.toFixed(2)},${fw.z.toFixed(2)}`}).join(' | ');
    for (const p of live.values()) if (p.fall) {fallShadow(p); sig += `F${p.obj.position.x.toFixed(4)},${p.obj.position.y.toFixed(4)},${p.obj.position.z.toFixed(4)},${p.obj.quaternion.x.toFixed(4)},${p.obj.quaternion.y.toFixed(4)},${p.obj.quaternion.z.toFixed(4)};`}
    for (const i of yawAt.keys()) if (!knights.has(i) && !board.children[i]?.classList.contains('landing-piece')) yawAt.delete(i);
    for (const i of carry.keys()) if (!knights.has(i)) carry.delete(i);
    // the hand's shadow eases into its lifted look, and back out quicker, so it is home by the time the piece is down
    sLift = lift < 0 ? 0 : sLift + (lift - sLift) * (1 - Math.exp(-dt / (lift > sLift ? .14 : .06)));
    now9.men += sig; now9.hand += `${sLift.toFixed(3)};`;
  }
  if (LIVE) now9.marks = readMarks(now, dt, read);
  // a test's trace of every piece, every frame (window.__rqTrace = [] to start it)
  if (window.__rqTrace) window.__rqTrace.push({t: now, hand: lift, ps: [...live.values()].map(p => `${p.key}${p.hand ? '*' : ''}:${p.obj.visible ? 1 : 0}:${p.faded ? p.faded[0]?.opacity.toFixed(2) : 's'}:${p.obj.position.x.toFixed(2)},${p.obj.position.y.toFixed(2)},${p.obj.position.z.toFixed(2)}:${p.obj.scale.x.toFixed(2)}:${p.obj.rotation.y.toFixed(2)}`)});
  // what moved since the last picture, and so what of it is drawn again (draw): a mark's light changes the wood alone,
  // the view the pictures but no shadow, the window's lean the shadows and the light but no height in the mirror
  const all = dirty > 0 || !lastSig, d = {}; let some = all;
  for (const k in now9) if (all || now9[k] !== was9[k]) d[k] = some = true;
  if (d.view || d.glow || d.men || d.hand) stillFor = 0; else if (read) stillFor++;
  // (the look at whether the canvas still shows what is drawn on it, every four seconds, takes the finished picture as it is:
  // it had the whole of it gathered again each time)
  const points = [[-.5, -.5], [.5, .5], [-1.5, .5]], standing = () => [...live.values()].filter(p => !p.faded);
  if (!some && film.k > 0) {if (peek && film.k >= 1 && film.n >= film.N && film.r >= PATCH) {peek = false; filmOut(true); lookOver(sCam, points, standing())} else duskRest(now); return}
  if (!some && !peek) return;
  // a phone is never still: the light following the hand, or a mark beating, with nothing else moving, redraws at most 30
  // times a second, so the hand's tremor never keeps the whole scene drawing every frame (Marcos, 17 Dec: "Some animations
  // are stuttering")
  const light = !d.view && !d.glow && !d.men && !d.hand;
  if (light && !all && !peek && !(easing && !d.tilt) && now - lastDraw < 30) return;
  Object.assign(was9, now9); lastSig = 'drawn'; lastDraw = now; dirty = Math.max(0, dirty - 1);
  const pic = d.view || d.tilt || d.glow || d.men || d.hand, looking = peek; peek = false;
  film.why = all ? `all ${dirty}` : Object.keys(d).join() || 'look';
  drawn = true; if (film.k > 0) duskDraw(light && !all, some, d); else draw(all ? ALL : {sunU: d.tilt || d.men, sunO: d.tilt || d.men || d.hand, color: pic || d.marks, height: d.view || d.men || d.hand, over: pic || looking}); stumbles = 0;
  if (all || looking) lookOver(film.k > 0 ? sCam : camera, points, standing());
}
// each part of a frame, written out as it stands; was9: as it was last drawn
const now9 = {view: '', tilt: '', glow: '', marks: '', men: '', hand: ''}, was9 = {...now9};
let stillFor = 0, stirred = 0, readAt = 0;
const stir = () => {stirred = performance.now()};
{const mo = new MutationObserver(stir), what = {attributes: true, childList: true, subtree: true};
  mo.observe(board.parentElement, what); if (!board.parentElement.contains(kicks)) mo.observe(kicks, what);
  const fl = document.getElementById('flood'); if (fl && !board.parentElement.contains(fl)) mo.observe(fl, what);
  mo.observe(document.body, {childList: true}); mo.observe(document.documentElement, {attributes: true, attributeFilter: ['class']});
  for (const t of ['pointerdown', 'pointerup', 'keydown', 'resize', 'animationstart', 'transitionrun']) addEventListener(t, stir, {passive: true, capture: true})}
// the light's lean, in steps: a sensor's tremor inside a step redraws nothing, nor does one that crosses back and forth
// over the line between two
const leans = [0, 0];
function leant() {
  [tilt.x, tilt.y].forEach((v, i) => {if (Math.abs(v * 160 - leans[i]) > .75) leans[i] = Math.round(v * 160)});
  return `${leans[0]},${leans[1]}`;
}
let lastSig = '', lastDraw = 0;
// ---- the glare (Marcos, 17 Dec: "Still the glowing square doesn't feel like light"): a light reads as light by what it
// does to the eye: it spills past its own edges, over what stands in front of it. The square is drawn alone, bright, in
// the scene's own depth, with every piece and the rim black in front of it, so what hides it hides its source; that is
// blurred out at three widths and laid over the board and the pieces as light, on the canvas above the page
const glare = (() => {
  const mk = depth => new THREE.WebGLRenderTarget(1, 1, {type: THREE.HalfFloatType, depthBuffer: depth});
  const src = mk(true), lv = [0, 1, 2].map(() => [mk(false), mk(false)]);
  const black = new THREE.MeshBasicMaterial({color: 0});
  const emit = new THREE.Mesh(new THREE.PlaneGeometry(S * .9, S * .9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({color: 0xffffff, toneMapped: false}));
  const eScene = new THREE.Scene(); eScene.add(emit);
  const vs = 'varying vec2 vUv; void main(){vUv = uv; gl_Position = vec4(position.xy, 0., 1.);}';
  const blur = new THREE.ShaderMaterial({uniforms: {src: {value: null}, dir: {value: new THREE.Vector2()}}, vertexShader: vs, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D src; uniform vec2 dir; varying vec2 vUv;
      void main(){vec3 c = texture2D(src, vUv).rgb * .227;
        c += (texture2D(src, vUv + dir * 1.385).rgb + texture2D(src, vUv - dir * 1.385).rgb) * .316;
        c += (texture2D(src, vUv + dir * 3.231).rgb + texture2D(src, vUv - dir * 3.231).rgb) * .070;
        gl_FragColor = vec4(c, 1.);}`});
  const comp = new THREE.ShaderMaterial({uniforms: {a: {value: null}, b: {value: null}, c: {value: null}}, vertexShader: vs,
    transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
    // the light added, rolled off so it never clips hard, and laid on as premultiplied colour: it lightens what is under it
    fragmentShader: `uniform sampler2D a, b, c; varying vec2 vUv;
      void main(){vec3 l = texture2D(a, vUv).rgb * .25 + texture2D(b, vUv).rgb * .6 + texture2D(c, vUv).rgb * 1.;
        vec3 g = pow(1. - exp(-l), vec3(1. / 2.2));
        gl_FragColor = vec4(g, max(g.r, max(g.g, g.b)));}`});
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blur); quad.frustumCulled = false;
  const qScene = new THREE.Scene(), qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); qScene.add(quad);
  const size = new THREE.Vector2(), clear = new THREE.Color();
  return (r, cam = camera) => {
    r.getSize(size).multiplyScalar(sharp); const w = Math.max(1, size.x >> 1), h = Math.max(1, size.y >> 1);   // by the board's sharpness: its canvas may be a coarse one (duskOver)
    if (src.width !== w || src.height !== h) {src.setSize(w, h); lv.forEach((p, i) => p.forEach(t => t.setSize(Math.max(1, w >> i), Math.max(1, h >> i))))}
    emit.position.copy(glowU.gc.value).setY(.013);
    emit.material.color.copy(glowC.value).lerp(new THREE.Color(1, .8, .62), .2).multiplyScalar(q('glare', .8) * glowU.gg.value);
    const mask = cam.layers.mask; cam.layers.enableAll();
    r.getClearColor(clear); const ca = r.getClearAlpha();
    r.setRenderTarget(src); r.setClearColor(0, 1); r.clear();
    scene.overrideMaterial = black; r.render(scene, cam); scene.overrideMaterial = null;
    r.autoClear = false; r.render(eScene, cam); r.autoClear = true;
    let from = src;
    for (const [hp, vp] of lv) {
      quad.material = blur;
      blur.uniforms.src.value = from.texture; blur.uniforms.dir.value.set(1.6 / hp.width, 0); r.setRenderTarget(hp); r.render(qScene, qCam);
      blur.uniforms.src.value = hp.texture; blur.uniforms.dir.value.set(0, 1.6 / vp.height); r.setRenderTarget(vp); r.render(qScene, qCam);
      from = vp;
    }
    r.setRenderTarget(null); r.setClearColor(clear, ca);
    quad.material = comp; comp.uniforms.a.value = lv[0][1].texture; comp.uniforms.b.value = lv[1][1].texture; comp.uniforms.c.value = lv[2][1].texture;
    r.autoClear = false; r.render(qScene, qCam); r.autoClear = true;
    cam.layers.mask = mask;
  };
})();
// the tray and its squares under the page's marks, the pieces over them
const rimDepth = new THREE.MeshBasicMaterial({colorWrite: false});
// and drawn before every piece: three.js sorts what is solid by its material's age first, so the pieces, in older ones,
// went down before the rail and nothing hid them (Marcos, 22 Dec: "Queen is on top of the board frame. It shouldn't")
const rimFirst = (g, keep = () => false) => g?.traverse(o => {if (!o.isMesh) return; o.userData.ro ??= o.renderOrder; if (!keep(o)) {o.material = rimDepth; o.renderOrder = -2}});
const rimDone = g => g?.traverse(o => {if (o.isMesh) o.renderOrder = o.userData.ro ?? o.renderOrder});
function draw(again = ALL) {
  const tw = LIVE ? liveMats() : [mats.catcher], pw = [mats.box, mats.ebony, mats.crimson, mats.block, mats.felt, ...fades];
  const men = [...live.values()], hands = men.filter(p => p.hand), up = hands.length && lift >= 0;
  const layer = m => {for (const p of hands) p.obj.traverse(o => o.layers.mask = m)};
  drawing = 'under'; scene.environment = rUnder.env; camera.layers.enable(1); clearNone(rUnder); anyLit();
  // the shadows, ahead of everything that shows them. In hand (layer 1): off the window's own shadow, onto its twin's
  layer(2); if (carveP.sig) rUnder.initTexture(carveP.t);   // the names, if they were cut again, before anything is queued
  if (again.sunU) cast(rUnder, scene, sun);
  if (up) {
    // the piece in hand's shadow alone, drawn over: a touch softer and fainter the higher it goes
    // as it rises the lamp comes in and climbs toward overhead: the shadow grows a little and stays near where it
    // stood, not thrown far off (Marcos: "a tad smaller and closer to the original shadow, not that far apart");
    // at rest the lamp is far and on the window's line, the window's own shadow
    const sd = sun.position.clone().normalize(), k = 1 - .5 * sLift, u = new THREE.Vector3(sd.x * k, sd.y, sd.z * k).normalize();
    handSun.target.position.copy(handAt); handSun.position.copy(handAt).addScaledVector(u, (q('lamp', 4.2) + 16 * (1 - sLift) ** 2) / u.y);
    handSun.target.updateMatrixWorld(); handSun.updateMatrixWorld(); handSun.shadow.radius = 1.5 + 2.5 * sLift;
    handSun.shadow.camera.layers.set(1); handSun.shadow.map = handMap; cast(rUnder, scene, handSun); handMap = handSun.shadow.map; handSun.shadow.map = noShadow;
  }
  layer(3);
  if (LIVE) {
    BU.field.value.set(4, 5, -FIELD / 2, -DEPTH / 2); BU.carve.value = carveP.t; BU.carveOn.value = carveP.sig ? 1 : 0;
    reflect(rUnder, scene, camera, tray, men.map(p => p.shadow).filter(Boolean), pw, again);
  }
  // the wood and what falls on it: the pieces are not in this picture, only their shadows and their mirror (they were
  // drawn in it unseen, every pixel of them lit and thrown away)
  for (const m of tw) {m.colorWrite = true; m.depthWrite = true}
  const shown = men.map(p => [p.obj.visible, p.shadow.visible]);
  for (const p of men) {p.obj.visible = false; for (const t of p.trail || []) t.o.visible = false}
  rUnder.autoClear = true; if (relit && !LIVE) {if (tip) {rUnder.render(projScene, camera); rUnder.clearDepth()} else rUnder.render(trayScene, trayCam); rUnder.autoClear = false}
  rUnder.render(scene, camera); rUnder.autoClear = true;
  for (const p of men) p.shadow.visible = false;
  if (up) {
    mats.lifted.opacity = mats.catcher.opacity * (1 - .28 * sLift); mats.lifted.colorWrite = true;
    const sunMap = sun.shadow.map; sun.shadow.map = noShadow; handSun.shadow.map = handMap;
    tray?.traverse(o => {if (o.isMesh) o.material = mats.lifted});
    rUnder.autoClear = false; rUnder.render(scene, camera); rUnder.autoClear = true;
    tray?.traverse(dressTray); sun.shadow.map = sunMap; handSun.shadow.map = noShadow;
  }
  men.forEach((p, i) => {p.obj.visible = shown[i][0]; for (const t of p.trail || []) t.o.visible = true});
  if (again.over) {
    // over the page, the piece in hand (layer 3) shades what stands below it as any other
    drawing = 'over'; scene.environment = rOver.env; clearNone(rOver);
    // the rim stands in front of what is behind it (Marcos, 17 Dec: "Block looks off here with the wooden frame": a stone on
    // the square behind the ledge showed its foot over the ledge's wood): over the page the tray is drawn into depth alone,
    // solid, so it goes down before the pieces; as the see-through shadow catcher it went down after them and hid nothing
    rimFirst(tray); if (again.sunO) cast(rOver, scene, sun);   // cast with the tray in its plain dress: in its woods, they would go up to this canvas too
    rOver.render(scene, camera);
    rimDone(tray); tray?.traverse(dressTray);
    if (glowU.gg.value > .002) glare(rOver);
  }
  men.forEach((p, i) => p.shadow.visible = shown[i][1]);
}

dark.addEventListener('change', () => {dress(); roomEnv(); paint(); relight(); duelPaint(); dirty = 6});
document.addEventListener('tray', e => setTray(e.detail));
track('fonts', document.fonts?.ready ?? Promise.resolve());
if (!LIVE) for (const k of TRAYS) track(`tray-${k}`, load(`models/tray-${k}.glb`).then(s => (s.traverse(o => {if (o.isMesh) {o.castShadow = false; o.receiveShadow = true}}), trays[k] = s)));
const frame = () => new Promise(r => requestAnimationFrame(() => r()));
// every shader the game will need, compiled now, behind the loading screen, not on the frame that first needs it (Marcos,
// 17 Dec: "There's a tiny flicker between pawn and queen"; "Some animations are stuttering"): each piece in each wood,
// see-through (a fade, a spin's trail), the shadow of a piece in hand, the tray tipped, the red square's glare. The
// see-through copies are kept, never disposed, so their programs stay for the next piece that fades.
const warmKeep = [];
function warm() {
  const ps = ['p', 'r', 'b', 'n', 'q', 'black-p', 'black-r', 'black-b', 'black-n', 'black-q', 'red-q', 'block'].map(k => make(k));
  for (const p of [ps[0], ps[5], ps[10], ps[11]]) fade(p, .5);
  trail(ps[0], .5); trail(ps[10], .5);
  try {
    scene.environment = rUnder.env; rUnder.compile(scene, camera);
    // and as the mirror under the lacquer draws them, programs of their own: the see-through ones were made on the frames of
    // the crowning's spin
    if (LIVE && REFL) {rUnder.setRenderTarget(rC0); rUnder.compile(scene, camera); rUnder.setRenderTarget(null)}
    rUnder.compile(projScene, camera); rUnder.compile(trayScene, trayCam);
    tray?.traverse(o => {if (o.isMesh) o.material = mats.lifted}); rUnder.compile(scene, camera); tray?.traverse(dressTray);
    scene.environment = rOver.env; tray?.traverse(o => {if (o.isMesh) o.material = rimDepth}); rOver.compile(scene, camera); tray?.traverse(dressTray);
    glowU.gg.value = .01; glare(rOver); glowU.gg.value = 0; rOver.clear();
    if (DUSK) duskWarm();
  } catch (e) {console.warn('warm', e); rUnder.setRenderTarget(null)}
  for (const p of ps) {
    scene.remove(p.obj, p.shadow);
    for (const t of p.trail || []) {scene.remove(t.o); for (const m of t.m) {fades.delete(m); warmKeep.push(m)}}
    for (const m of p.faded || []) {fades.delete(m); warmKeep.push(m)}
  }
}

// ---- Red Chess in 3D (tall.js; Marcos, 20 Dec: "the flip has to be in 3d, the board will be 3d at all times, so we can
// do the real 3d flip, no size change"). The tall tray is made here, in the scene's own woods, not a render, so it can be
// seen from anywhere: a frame round thirty-six squares, in the puzzles' board's woods, lying on the felt and throwing
// its shadow on it. The game lays its pieces out unseen in the page (tall.js), as the puzzles do; each frame they are
// read and stood on the wood. The hand-off is the camera going over the top: up from white's side to straight above
// the tray and down the far side to black's, the room and its window staying where they are, so the light on the
// pieces turns as the view does. Nothing is scaled: the tray is as long as it is all the way round, only seen from
// higher. Going to and from its tile in the box the camera tips the same way, from overhead down to the play angle.
// The puzzles' two canvases are lent to it while it is up: the tray drawn under the page's marks, the pieces over them.
const DW = 4, DH = 9, DF = DW * S, DD = DH * S, DRAIL = .34, DRIM = .13, DT = .36, DCR = .22;
const duelEl = $('duel'), dShell = $('dShell'), dBoard = $('dBoard'), dMen = $('dMen');
const duelOn = () => !!duelEl && !duelEl.hidden && !!dShell;
const dScene = new THREE.Scene(), dCam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 80);
dCam.up.set(0, 0, -1);   // the tray's far end, black's, is always up the screen: the view turns over it, never round it
const dSun = new THREE.DirectionalLight(0xfff1e0, 2.6); dSun.castShadow = true; dSun.shadow.autoUpdate = false; dSun.shadow.camera.layers.enable(30);
Object.assign(dSun.shadow.camera, {left: -6.2, right: 6.2, top: 6.2, bottom: -6.2, near: 1, far: 40});
dSun.shadow.mapSize.set(2048, 2048); dSun.shadow.radius = 4; dSun.shadow.blurSamples = 16; dSun.shadow.bias = -.0004; dSun.shadow.normalBias = .015; mapFor(dSun);
const dSky = new THREE.HemisphereLight(0xfff4e6, 0x3a2a1c, .05), dFill = new THREE.DirectionalLight(0xe8efff, .45), dRim = new THREE.DirectionalLight(0xfff4e6, .7);
dFill.position.copy(fill.position); dRim.position.copy(rim.position);
dScene.add(dSun, dSun.target, dSky, dFill, dRim);
const rrect = (w, d, r, path = new THREE.Shape()) => {
  const x = w / 2, y = d / 2; path.moveTo(-x + r, -y); path.lineTo(x - r, -y); path.quadraticCurveTo(x, -y, x, -y + r); path.lineTo(x, y - r);
  path.quadraticCurveTo(x, y, x - r, y); path.lineTo(-x + r, y); path.quadraticCurveTo(-x, y, -x, y - r); path.lineTo(-x, -y + r); path.quadraticCurveTo(-x, -y, -x + r, -y); return path;
};
let dTray = null; const dSquares = [];
function tallTray() {
  const g = new THREE.Group(), bv = .035, W = DF + 2 * DRAIL, D = DD + 2 * DRAIL;
  // the frame: its outline and the well cut through it, the edges softened all round
  const sh = rrect(W - 2 * bv, D - 2 * bv, DCR - bv); sh.holes.push(rrect(DF + 2 * bv, DD + 2 * bv, .02 + bv, new THREE.Path()));
  const fg = new THREE.ExtrudeGeometry(sh, {depth: DT + DRIM - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 4, curveSegments: 12});
  fg.rotateX(-Math.PI / 2); fg.translate(0, -DT + bv, 0); fg.computeVertexNormals();
  // the grain along each rail: the long ones down the tray, the short ones across it
  boxUV(fg, KW, [1, 1, 1], (x, z) => Math.abs(x) > DF / 2 - .01 && Math.abs(z) < DD / 2 + .01 ? 'z' : 'x', [.5, .5]);
  roundTurns(fg);
  const frame = new THREE.Mesh(fg, mats.bFrame); frame.receiveShadow = true; frame.castShadow = true; frame.userData.w = 'bFrame'; g.add(frame);
  // the squares, each cut from its own part of the sheet; the dark ones' figure runs the other way
  const sq = new RoundedBoxGeometry(S - .008, .14, S - .008, 2, .012);
  for (let r = 0; r < DH; r++) for (let c = 0; c < DW; c++) {
    const dark = (r + c) % 2 === 1, geo = sq.clone();
    boxUV(geo, KW, [(r * 3 + c) % 4 < 2 ? 1 : -1, 1, (r + c * 3) % 3 ? 1 : -1], () => 'z', cut(r, c));
    const m = new THREE.Mesh(geo, dark ? mats.bB : mats.bA); m.userData.w = dark ? 'bB' : 'bA';
    m.position.set(-DF / 2 + (c + .5) * S, -.07, -DD / 2 + (r + .5) * S); m.receiveShadow = true; g.add(m); dSquares.push(m);
  }
  // the felt it lies on takes its shadow, and a soft dark where it rests
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), mats.floor); floor.position.y = -DT - .001; floor.receiveShadow = true; floor.userData.w = 'floor'; g.add(floor);
  const rest = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d');
    x.filter = 'blur(9px)'; x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(14, 14, 36, 100);
    // out to nothing before the sheet's own edge, which showed as a line across the table once the board went down
    x.filter = 'none'; x.globalCompositeOperation = 'destination-in';
    for (const [x1, y1] of [[64, 0], [0, 128]]) {const f = x.createLinearGradient(0, 0, x1, y1), e = x1 ? .14 : .08; f.addColorStop(0, '#0000'); f.addColorStop(e, '#000'); f.addColorStop(1 - e, '#000'); f.addColorStop(1, '#0000'); x.fillStyle = f; x.fillRect(0, 0, 64, 128)}
    const t = new THREE.CanvasTexture(c); return new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, toneMapped: false});
  })();
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.6, D * 1.28).rotateX(-Math.PI / 2), rest); pad.position.y = -DT; pad.renderOrder = -1; pad.userData.w = 'pad'; g.add(pad);
  return g;
}
function duelPaint() {
  if (!dTray) return;
  dTray.traverse(o => {if (o.isMesh && mats[o.userData.w]) o.material = mats[o.userData.w]});
  for (const p of dLive.values()) p.obj.traverse(o => {if (o.isMesh) o.material = wear(o, p.body, p.accent)});
}
// a piece of Red Chess by its letter: white's in maple, black's in ebony, the red queens scarlet and garnet
const dLive = new Map();
const dLook = p => ({k: p.toLowerCase(), body: p === 'Q' ? 'crimson' : p === 'q' ? 'garnet' : p === p.toUpperCase() ? 'box' : 'ebony', accent: p === 'q' || (p !== 'Q' && p === p.toUpperCase()) ? 'ebony' : 'box'});
function dMake(letter) {
  const {k, body, accent} = dLook(letter), obj = kinds[k].clone(true);
  obj.traverse(o => {if (o.isMesh) {o.castShadow = o.receiveShadow = true; o.material = wear(o, body, accent)}});
  const shadow = new THREE.Mesh(blobGeo, blob); shadow.renderOrder = 1; shadow.position.y = .003;
  dScene.add(obj, shadow);
  // a knight looks across the board, toward the other side, never square to it
  const yaw = k === 'n' ? (letter === 'N' ? 0 : Math.PI) + (Math.random() < .5 ? -1 : 1) * (Math.PI / 2 - (12 + Math.random() * 20) * Math.PI / 180) : 0;
  return {obj, shadow, letter, k, body, accent, yaw, h: 0, mats: null};
}
function dFade(p, op) {
  if (op >= .999) {if (p.mats) {p.obj.traverse(o => {if (o.isMesh) {o.material = wear(o, p.body, p.accent); o.castShadow = true}}); for (const m of p.mats) m.dispose(); p.mats = null} return}
  if (!p.mats) {p.mats = []; p.obj.traverse(o => {if (o.isMesh) {const m = cloneMat(o.material); m.transparent = true; p.mats.push(m); o.material = m}})}
  for (const m of p.mats) m.opacity = op;
  p.obj.traverse(o => {if (o.isMesh) o.castShadow = op > .45});
}
const dDrop = p => {trail(p, 0); dScene.remove(p.obj, p.shadow); for (const m of p.mats || []) m.dispose()};
// how a lost piece lies on the table (tall.js layLost): toppled the way it is told (deg, as --fall) by the solver, on a
// floor of its own, once; its place is taken from the middle of what it covers. A knight goes down on its flank
const lies = {};
function lieOf(k, deg) {
  const key = k + deg; if (lies[key]) return lies[key];
  const sh = shapeOf(k), a = deg * Math.PI / 180, yaw = k === 'n' ? Math.PI - a : 0;
  const W = Fall.world({g: gravity(), boxes: [box([-60, -2, -60], [60, 0, 60])], wood: {e: .1, mu: .5, roll: .002, damp: 3.2}, piece: {e: .1, mu: .3, roll: .002, damp: 3.2}});
  const b = W.drop(sh.B, [0, 0, 0], [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)], [Math.cos(a), 0, Math.sin(a)], 0);
  for (let t = 0; t < 5 && !b.still; t += 1 / 240) W.step(1 / 240);
  const c = Fall.rot(b.q, b.B.com), quat = new THREE.Quaternion(...b.q), at = new THREE.Vector3(b.x[0] - c[0], b.x[1] - c[1], b.x[2] - c[2]);
  const mid = new THREE.Vector3(0, sh.h / 2, 0).applyQuaternion(quat); at.x = -mid.x; at.z = -mid.z;
  return lies[key] = {quat, at, yaw};
}
const FWD = new THREE.Vector3(0, 0, 1), lq = new THREE.Quaternion(), lup = new THREE.Quaternion(), PICK_HOP = q('pickHop', 1.05);
// the canvases, lent while the game is up
const home = {};
function lend(on) {
  for (const c of [under, over]) {
    if (on) {home[c.id] ??= [c.parentElement, c.nextSibling]; c.classList.add('d-gl')} else c.classList.remove('d-gl');
  }
  if (on) {dShell.insertBefore(under, dBoard); dShell.append(over)}
  else for (const c of [under, over]) {const [par, next] = home[c.id]; par.insertBefore(c, next && next.parentElement === par ? next : null)}
  dirty = 8;
}
let lent = false, dSig = '';
const sv = new THREE.Vector3(), at0 = k => performance.now() / 1000 >= k.wait;   // its taker never came (a pawn already on the square, picking what it becomes): it goes on its own
function duelTick(now, dt) {
  if (!dTray) {dTray = tallTray(); dScene.add(dTray)}
  if (!lent) {lookSoon(300); lent = true; dDrawn = true; lend(true); document.documentElement.classList.add('duel3d')}
  // the camera: the board's middle on the page's, its squares on the page's squares, seen from as high as the game says
  const sw = dShell.offsetWidth, shh = dShell.offsetHeight, cw = under.offsetWidth, ch = under.offsetHeight;
  if (!sw || !cw) return;
  const bx = dBoard.offsetLeft + dBoard.offsetWidth / 2 - under.offsetLeft, by = dBoard.offsetTop + dBoard.offsetHeight / 2 - under.offsetTop;
  const sc = dBoard.offsetWidth / DF, R = window.__rqDuel || {};
  // view: 0 white's side, 1 black's (tall.js turns it on a spring); tip: 1 straight down, as the tile in the box shows it
  const v = window.__rqV ?? R.view ?? 0, tp = R.tip ?? 0, a = E + v * (Math.PI - 2 * E), el = a + tp * (Math.PI / 2 - a);
  dCam.left = -bx / sc; dCam.right = (cw - bx) / sc; dCam.top = by / sc; dCam.bottom = -(ch - by) / sc;
  dCam.position.set(0, 30 * Math.sin(el), 30 * Math.cos(el)); dCam.lookAt(0, 0, 0); dCam.updateProjectionMatrix(); dCam.updateMatrixWorld();
  for (const r of [rUnder, rOver]) if (r.domElement.width !== Math.round(cw * r.getPixelRatio()) || r.domElement.height !== Math.round(ch * r.getPixelRatio())) {r.setSize(cw, ch, false); dirty = 4}
  // the room's light, leaning with the hand as on the puzzles
  const w = weights(tilt.x, tilt.y); leanFade(); fadeV.value.set(0, Math.sin(a), Math.cos(a)); dSun.position.copy(windowAt(w)); dSun.target.position.set(0, 0, 0);
  {const up = Math.abs(Math.cos(el)) / Math.cos(E); roomSeen(Math.max(0, Math.min(1, 1.6 * up - .6)), q('rtall', 1.45), 5.2)}   // gone straight over the top, where it turns to the other player's side
  for (const [a2, b2] of [[dSun, sun], [dSky, sky], [dFill, fill], [dRim, rim]]) {a2.color.copy(b2.color); a2.intensity = b2.intensity; if (b2.groundColor) a2.groundColor.copy(b2.groundColor)}
  dScene.environmentRotation.set(18 * (w.f - w.b) * Math.PI / 180, q('envRot', 0) * Math.PI / 180, -24 * (w.r - w.l) * Math.PI / 180);
  dScene.environmentIntensity = scene.environmentIntensity;
  let sig = ''; const view = `${el.toFixed(4)},${cw},${ch},${(bx / sc).toFixed(3)},${(by / sc).toFixed(3)},${sc.toFixed(2)}`, lean9 = leant();
  // the pieces, from where the game has laid them: each one's box in the page, its middle the middle of its square
  const seen = new Set(), sinE2 = sc * sinE, ox = dMen.offsetLeft, oy = dMen.offsetTop, taken = []; goersWere = goers.splice(0); standers.length = 0;
  for (const el2 of dMen.children) {
    const letter = el2.dataset.p; if (!letter) continue;
    let p = dLive.get(el2); const was = p; if (p && p.letter !== letter) {dDrop(p); p = null}
    if (!p) {p = dMake(letter); if (was) p.h = was.h; dLive.set(el2, p)}   // crowned in the air, it stays there
    seen.add(el2);
    const cs = getComputedStyle(el2), tr = (cs.translate || '0px 0px').split(' ').map(parseFloat);
    const px = ox + el2.offsetLeft + el2.offsetWidth / 2 + (tr[0] || 0), py = oy + el2.offsetTop + el2.offsetHeight / 2 + (tr[1] || 0);
    const x = (px - (dBoard.offsetLeft + dBoard.offsetWidth / 2)) / sc, z = (py - (dBoard.offsetTop + dBoard.offsetHeight / 2)) / sinE2;
    const held = el2.classList.contains('held'), fig = el2.firstElementChild?.nextElementSibling;
    const fcs = fig ? getComputedStyle(fig) : null, spin = fcs ? parseFloat(fcs.getPropertyValue('--spin')) || 0 : 0, blur = fcs ? parseFloat(fcs.getPropertyValue('--blur')) || 0 : 0;
    // spinning, it leans like a top, so the turn shows, as the puzzles' pawn does
    const lean2 = fcs && (el2.classList.contains('promoting') || el2.classList.contains('chosen')) ? (parseFloat(fcs.rotate) || 0) * Math.PI / 180 : 0;
    // a lost piece on offer: lying on the table past the edge, where its box on the page looks to be; picked, it stands
    // up as it hops (--go, --hop) and spins off into its blur
    p.lost = el2.dataset.lie != null;
    // taken, it is knocked off as on the puzzles' board (thrown), the way its taker came (tall.js knock: --kx, --kz, in
    // squares): below, once every other piece has its place this frame (Marcos, 23 Dec: "after promotion the queen
    // doesn't kick properly the promoted piece")
    if (el2.classList.contains('kicked')) {
      if (!p.kick) {
        const kx = parseFloat(el2.style.getPropertyValue('--kx')) || 0, kz = parseFloat(el2.style.getPropertyValue('--kz')) || 0, D = Math.hypot(kx, kz) || 1;
        const at = performance.now() / 1000, jit = (Math.random() * 2 - 1) * .15;
        p.kick = {t0: null, at, wait: at + .5, x0: x, z0: z, jit, d: turnBy([kx / D, kz / D], jit), V: DF * .9 / KICK.T, s: 0, u: 0, spin: (200 + Math.random() * 80) * Math.PI / 180};
        p.wob = null; p.obj.scale.setScalar(1);
      }
      const k = p.kick; if (k.t0 == null && at0(k)) {k.t0 = performance.now() / 1000; k.u = k.V * 1.3}
      taken.push(p); continue;
    }
    if (p.lost) {
      const op = +cs.opacity, L = lieOf(p.k, +el2.dataset.lie), go = parseFloat(fcs.getPropertyValue('--go')) || 0, up = parseFloat(fcs.getPropertyValue('--hop')) || 0;
      const gz = (z * sinE - DT * Math.cos(el)) / Math.sin(el), drop = 0;   // it has been lying there all along: it only comes into view
      lup.setFromAxisAngle(FWD, lean2); lq.setFromAxisAngle(UPV, L.yaw); lup.multiply(lq); lq.copy(L.quat).slerp(lup, go);
      p.obj.quaternion.setFromAxisAngle(UPV, spin * 2 * Math.PI).multiply(lq); p.obj.scale.setScalar(1);
      p.obj.position.set(x + L.at.x * (1 - go), -DT + L.at.y * (1 - go) + drop + up * PICK_HOP, gz + L.at.z * (1 - go));
      dFade(p, op * (1 - .4 * blur)); trail(p, blur, op, dScene); p.obj.visible = op > .02;
      fallShadow(p); p.shadow.position.y = -DT + .003; p.shadow.visible = op > .02; p.shadow.scale.multiplyScalar(Math.max(0, 1 - up * 1.6) * op);
      sig += `L${letter}${x.toFixed(3)},${gz.toFixed(3)},${go.toFixed(3)},${up.toFixed(3)},${spin.toFixed(2)},${op.toFixed(2)};`;
      continue;
    }
    // carried, it rises off the wood; crowning, it rises and spins as the puzzles' pawn does
    const want = held ? .32 : el2.classList.contains('promoting') ? .45 * Math.min(1, spin / .4, (4 - spin) / .6 + .0) : 0;
    p.h += (want - p.h) * (1 - Math.exp(-dt / .07));
    // a shake: tall.js sets a start and a strength; the piece rocks on its foot, a few quick turns dying away
    let rock = 0, jig = 0; const sh0 = +el2.dataset.shake || 0;
    // (Marcos, 20 Dec: "The shake is not rippling? Or is happening too fast so it doesn't look like a wave"): slower
    // rocks that last long enough to overlap the next ring's, and a small hop as the wave reaches each piece, so the eye
    // follows it across the board
    let hop = 0;
    if (sh0) {const t2 = (now - sh0) / 1000; if (t2 > 0 && t2 < .8) {const a2 = +el2.dataset.amp || 1, e2 = Math.exp(-t2 / .2) * a2; rock = Math.sin(t2 * 2 * Math.PI * 5.5) * .2 * e2; jig = Math.sin(t2 * 2 * Math.PI * 5.5 + 1.2) * .04 * e2; if (t2 < .22) hop = Math.sin(t2 / .22 * Math.PI) * .09 * a2}}
    const op = +cs.opacity, scl = parseFloat(cs.scale) || 1;
    // a king checkmated goes down as the puzzles' pieces do (tall.js mateShow): from where he stands, then the solver's
    const down = el2.classList.contains('resign') || el2.classList.contains('fallen');
    if (!down) p.fall = null;
    if (!p.fall) {p.obj.position.set(x + jig, p.h + hop, z); p.obj.rotation.set(0, p.yaw + spin * 2 * Math.PI, rock + lean2); p.obj.scale.setScalar(scl)}
    if (down && !p.fall) {p.fall = fallFrom(el2, +el2.dataset.i); p.fall.now = el2.classList.contains('fallen')}
    // moving, it may be the taker, and how fast it goes is what the one it takes is carried at; standing, it rocks if the
    // one thrown brushes it
    // (its speed on the clock its slide runs on, never the frame's clamped one: a stutter would launch what it takes)
    const gt = performance.now() / 1000, gd = p.goAt ? gt - p.goAt[2] : 0, v = gd > 0 ? [(x - p.goAt[0]) / gd, (z - p.goAt[1]) / gd] : [0, 0]; p.goAt = [x, z, gt]; p.hand = held; let wob = 0;
    if (!down && op > .5) {
      if (held || Math.hypot(v[0], v[1]) > .02) {goers.push({p, x, z, h: p.h, v, t: now / 1000}); p.wob = null}
      else if (p.h < .01 && spin === 0) {standers.push({p, x, z}); wob = rocked(p, scl, dt)}
    }
    dFade(p, op * (1 - .4 * blur)); trail(p, blur, op, dScene); p.obj.visible = op > .02;   // in the blur it thins, its trail carrying the rest
    p.shadow.visible = op > .02;
    if (!p.fall) {
      p.shadow.position.set(x + jig, .003, z); p.shadow.rotation.y = 0;
      const bs = {p: .62, r: .7, b: .68, n: .7, q: .74, k: .74}[letter.toLowerCase()] || .7; p.shadow.scale.setScalar(bs * scl * Math.max(0, 1 - p.h / .3));
    }
    sig += `${letter}${x.toFixed(3)},${z.toFixed(3)},${p.h.toFixed(3)},${spin.toFixed(2)},${rock.toFixed(3)},${op.toFixed(2)},${scl.toFixed(2)},${wob.toFixed(4)};`;
  }
  for (const p of taken) {
    const kt = thrown(p, p.yaw), op = kt < KICK.T * .3 ? 1 : Math.max(0, 1 - (kt - KICK.T * .3) / (KICK.T * .7)), o = p.obj.position;
    if (window.__rqTrace) (window.__rqHit ??= []).push({t: now, kt, s: p.kick.s, u: p.kick.u, at: [o.x, o.y, o.z], op, near: Math.min(9, ...goers.map(g => Math.hypot(p.kick.x0 + p.kick.d[0] * p.kick.s - g.x, p.kick.z0 + p.kick.d[1] * p.kick.s - g.z) - reachOf(p.k) - reachOf(g.p.k)))});
    dFade(p, op); p.obj.visible = op > .02; p.shadow.visible = op > .02; p.shadow.position.set(o.x, .003, o.z); p.shadow.rotation.y = 0;
    p.shadow.scale.setScalar(Math.max(0, 1 - Math.max(0, o.y) / .3) * .7); sig += `K${kt.toFixed(3)},${p.kick.s.toFixed(3)};`;
  }
  for (const [e2, p] of dLive) if (!seen.has(e2)) {dDrop(p); dLive.delete(e2)}
  for (const p of physRun(DU, [...dLive.values()], () => trayBoxes(DF, DD, DRAIL, DRIM, DT), dt)) {
    fallShadow(p); const o = p.obj;
    sig += `F${o.position.x.toFixed(4)},${o.position.y.toFixed(4)},${o.position.z.toFixed(4)},${o.quaternion.x.toFixed(4)},${o.quaternion.y.toFixed(4)},${o.quaternion.z.toFixed(4)};`;
  }
  // drawn again as the puzzles' board is: only what moved, the light alone at most 30 times a second
  const marks = duelMarks(dt), all = dirty > 0 || !dSig, d = {view: all || view !== dWas.view, tilt: all || lean9 !== dWas.tilt, men: all || sig !== dWas.men, marks: all || marks !== dWas.marks};
  if (!d.view && !d.tilt && !d.men && !d.marks && !peek) return;
  if (!d.view && !d.men && !d.marks && !peek && now - lastDraw < 30) return;
  Object.assign(dWas, {view, tilt: lean9, men: sig, marks}); dSig = 'drawn'; lastDraw = now; dirty = Math.max(0, dirty - 1);
  const pic = d.view || d.tilt || d.men, looking = peek; peek = false;
  duelDraw(all ? ALL : {sunU: d.tilt || d.men, sunO: d.tilt || d.men, color: pic || d.marks, height: d.view || d.men, over: pic || looking}); stumbles = 0;
  if (all || looking) lookOver(dCam, [[-.5, 0], [.5, -2], [-.5, 2]], [...dLive.values()].filter(p => !p.mats && !p.kick && !p.lost));
}
const dWas = {};
// Red Chess's marks, in the wood as the puzzles' are (Marcos: "check that the lighting of squares, the red marks, that
// everything works in 3D, don't do cheap 2d masks on top"): the square picked up lit, its moves' dots and rings, and the
// squares a mate covers turning red, each eased in and out. Read off the page's squares; a square's place in the wood is
// its place on the page, as the pieces' are, whichever side the board is seen from
const dMk = Array.from({length: MK}, () => [0, 0, 0, 0]);
function duelMarks(dt) {
  const k = 1 - Math.exp(-dt / .09); let s = '';
  for (const c of dBoard.children) {
    const i = +c.dataset.i; if (!(i >= 0 && i < MK)) continue;
    const cl = c.classList, v = dMk[i], legal = cl.contains('legal');
    const want = [cl.contains('selected') ? 1 : 0, cl.contains('threatened') ? 1 : cl.contains('watcher') ? .8 : 0, legal ? 1 : 0];
    if (legal) v[3] = cl.contains('take') ? 3 : 1;
    for (let j = 0; j < 3; j++) {const d = want[j] - v[j]; v[j] = Math.abs(d) > .004 ? v[j] + d * k : want[j]}
    if (v[0] || v[1] || v[2]) s += `${i}:${v[0].toFixed(2)},${v[1].toFixed(2)},${v[2].toFixed(2)},${v[3]};`;
  }
  return s;
}
function duelDraw(again = ALL) {
  const men = [...dLive.values()], pw = [mats.box, mats.ebony, mats.crimson, mats.garnet, mats.felt, ...men.flatMap(p => [...(p.mats || []), ...(p.trail || []).flatMap(t => t.m)])];
  // under the page: the tray, the felt's shadows and the pieces' shadows on the wood; the pieces themselves not drawn
  // the same lacquer as the puzzles' tray, the pieces mirrored in it, and its own marks in the wood (duelMarks)
  carveNames([...dBoard.children], carveD); BU.field.value.set(DW, DH, -DF / 2, -DD / 2); BU.carve.value = carveD.t; BU.carveOn.value = LIVE ? 1 : 0; BU.wt.value = -1; BU.edge.value.set(0, 0, 0, 0);
  for (let i = 0; i < MK; i++) {const v = dMk[i] || [0, 0, 0, 0]; BU.mk.value[i].set(v[0], v[1], v[2], v[3]); BU.mk2.value[i].set(0, 0, 0, 0)}
  drawing = 'under'; dScene.environment = rUnder.env; anyLit();
  if (LIVE) rUnder.initTexture(carveD.t);
  if (again.sunU) cast(rUnder, dScene, dSun);
  if (LIVE) reflect(rUnder, dScene, dCam, dTray, men.flatMap(p => p.lost ? [p.shadow, p.obj, ...(p.trail || []).map(t => t.o)] : [p.shadow]).filter(Boolean), pw, again);
  const shown = men.map(p => p.obj.visible);
  for (const p of men) {p.obj.visible = false; for (const t of p.trail || []) t.o.visible = false}
  rUnder.autoClear = true; rUnder.render(dScene, dCam);
  men.forEach((p, i) => {p.obj.visible = shown[i]; for (const t of p.trail || []) t.o.visible = true});
  if (!again.over) return;
  // over it: the tray in depth only, so the rail hides what stands behind it, then the pieces
  drawing = 'over'; dScene.environment = rOver.env;
  rimFirst(dTray, o => o.userData.w === 'floor' || o.userData.w === 'pad');
  if (again.sunO) cast(rOver, dScene, dSun);
  for (const p of men) p.shadow.visible = false;
  rOver.render(dScene, dCam);
  for (const p of men) p.shadow.visible = p.obj.visible;
  rimDone(dTray); dTray.traverse(o => {if (o.isMesh && mats[o.userData.w]) o.material = mats[o.userData.w]});
}
// back in the box: the canvases home, the puzzles' board drawn again
function duelOff() {
  if (!lent) return; lent = false; lend(false); document.documentElement.classList.remove('duel3d');
  for (const p of dLive.values()) dDrop(p); dLive.clear(); dSig = '';
}
if (duelEl) new MutationObserver(() => {if (duelEl.hidden) duelOff()}).observe(duelEl, {attributes: true, attributeFilter: ['hidden']});

// ---- ahead of the taps (Marcos, 20 Dec: "Remember loading should preload expected taps, rulebook, red chess, next
// puzzle"). The game opens on the box, so neither board has been drawn when the first tap comes: every scan of wood went
// up to the GPU on the tap's first frame, the puzzle's board made four programs there and Red Chess twenty (its room has
// its own lights, so each wood is a program of its own there). Once the box stands, in the moments nothing moves, the
// woods go up one at a time, the puzzles' board is drawn once, unseen, into the canvases it is drawn in, then Red
// Chess's tray is cut and drawn the same way: the tap only lays out what is already there. The renders of the trays the
// likeliest puzzles stand on, the won ones too, come down the same way, sent up only while nothing moves (game.js says
// which: rq-likely). window.__rqAhead: a test's sign that all of it is done.
const idle = f => window.requestIdleCallback ? requestIdleCallback(f, {timeout: 1200}) : setTimeout(f, 60);
const rsEl = document.getElementById('rs');
const calm = () => !duelOn() && !rsEl?.classList.contains('flying') && !rsEl?.classList.contains('book-on');
const still = () => calm() && !board.getBoundingClientRect().width;   // and the puzzles' board not up: its canvases are free
// a piece of the work in an idle moment with room for it, when nothing moves (and `need`, when it asks more)
// and never under a hand: iOS has no idle callback, so there each piece ran on its timer, in the middle of a scroll, and one
// asked for with a timeout runs on it whatever is happening (the box froze for seconds, scrolled just after the load)
let touched = 0; for (const t of ['scroll', 'touchstart', 'touchmove', 'pointerdown', 'wheel']) addEventListener(t, () => {touched = performance.now()}, {passive: true, capture: true});
const when = (f, need = calm) => new Promise(r => {
  const go = () => idle(d => {if (!need() || performance.now() - touched < 600 || d && !d.didTimeout && d.timeRemaining() < 8) return setTimeout(go, 120); try {f()} catch (e) {console.warn('ahead', e)} r()});
  go();
});
// a scan sent up to the graphics card. Handed over as the page's picture it is unpacked there and then, on the page's own
// thread (most of the freeze after the load); unpacked first off the thread, sending it is a copy. The page's picture goes
// back in its place after, small in memory and there for a canvas that has to be made again
const flips = (async () => {   // whether this browser turns a picture over as it unpacks it, as the scans are laid
  try {
    const c = document.createElement('canvas'); c.width = 1; c.height = 2; const x = c.getContext('2d'); x.fillStyle = '#f00'; x.fillRect(0, 0, 1, 1); x.fillStyle = '#00f'; x.fillRect(0, 1, 1, 1);
    const bm = await createImageBitmap(await new Promise(r => c.toBlob(r)), {imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none'});
    x.clearRect(0, 0, 1, 2); x.drawImage(bm, 0, 0); bm.close(); return x.getImageData(0, 0, 1, 1).data[2] > 200;
  } catch {return false}
})();
const sent = new WeakMap();
const unpack = async t => {
  if (!(t.image instanceof HTMLImageElement && t.flipY && await flips)) return null;
  try {return await createImageBitmap(await (await fetch(t.image.src)).blob(), {imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none'})} catch {return null}
};
async function send(t, rs) {
  const has = sent.get(t) || new Set(), left = rs.filter(r => !has.has(r)); if (!left.length) return; sent.set(t, has);
  const bm = await unpack(t), img = t.image;
  if (bm) {t.image = bm; t.flipY = false}
  for (const r of left) {await when(() => {r.initTexture(t); has.add(r)}); await caught(r)}
  if (bm) {if (t.image === bm) {t.image = img; t.flipY = true} bm.close()}
}
// what was asked of the graphics card done, before it is asked for more: work queued behind it held up the page's own
// pictures, and the next upload stood waiting for it to finish
async function caught(r) {
  const gl = r.getContext(), sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (!sync) return; gl.flush();
  for (let n = 0; n < 300 && gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED; n++) await new Promise(ok => setTimeout(ok, 30));
  gl.deleteSync(sync);
}
// the programs waited for, off the thread where the browser makes them so, then each opened on a moment of its own: the
// first draw with all of them at once stopped the page until the last was made
async function opened(r) {
  for (let n = 0; n < 200 && r.info.programs.some(p => !p.isReady()); n++) await new Promise(ok => setTimeout(ok, 50));
  for (const p of [...r.info.programs]) await when(() => {if (r.info.programs.includes(p)) p.getUniforms()});
  await caught(r);
}
const lazy = t => {when(() => {rUnder.initTexture(t); dirty = Math.max(dirty, 1)})};
async function ahead() {
  // the puzzles' woods first (the next puzzle is the likeliest tap), each up to both canvases on its own moment
  const up = async ms => {const ts = new Set(); for (const m of ms) for (const k of ['map', 'normalMap', 'roughnessMap']) if (m?.[k]) ts.add(m[k]);
    for (const t of ts) await send(t, [rUnder, rOver])};
  await up([mats.block, mats.box, mats.ebony, mats.crimson, blob]);
  for (const r of [rUnder, rOver]) await opened(r);
  await when(() => {
    if (drawn) return;
    const ps = ['p', 'r', 'b', 'n', 'q', 'black-p', 'black-r', 'black-b', 'black-n', 'black-q', 'red-q', 'block'].map(k => make(k));
    ps.forEach((p, i) => {p.obj.position.set(-1.6 + (i % 4) * 1.05, 0, -2 + (i >> 2) * 1.3); p.shadow.position.set(p.obj.position.x, .003, p.obj.position.z)});
    Object.assign(camera, {left: -FIELD, right: FIELD, top: DEPTH, bottom: -DEPTH}); camera.position.set(0, 20 * sinE, 20 * cosE); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    try {draw()} finally {for (const p of ps) drop(p); lastSig = ''; dirty = 6}
  }, () => calm() && (drawn || still()));
  // Red Chess: its own woods, its tray cut, its room's programs made off the page's thread where the browser can, then
  // drawn once, a piece of each colour standing and one fading as a taken piece does (its see-through copies kept)
  for (const r of [rUnder, rOver]) await caught(r);
  await up([mats.garnet]);
  if (!dTray) await when(() => {dTray ??= tallTray(); if (!dTray.parent) dScene.add(dTray)});
  if (dDrawn) {window.__rqAhead = true; return}
  // the pieces stand in a scene of their own while their programs are made for Red Chess's (its lights), and go on its
  // tray only for the one unseen draw: a game opened meanwhile never shows them
  const dps = ['P', 'p', 'Q', 'q'].map(dMake), held = new THREE.Scene(), sc = 12;
  for (const p of dps) held.add(p.obj, p.shadow);
  dps.forEach((p, i) => p.obj.position.set(-1.5 + i, 0, i === 1 ? 1 : 0)); dFade(dps[1], .5); dFade(dps[3], .5);
  Object.assign(dCam, {left: -sc / 2, right: sc / 2, top: sc, bottom: -sc}); dCam.position.set(0, 30 * sinE, 30 * cosE); dCam.lookAt(0, 0, 0); dCam.updateProjectionMatrix(); dCam.updateMatrixWorld();
  // (off the thread only where the browser has it: elsewhere three says so in a warning, which a lab shows on screen,
  // so there each canvas's are made on an idle moment of their own)
  for (const r of [rUnder, rOver]) {
    if (r.extensions.has('KHR_parallel_shader_compile')) {dScene.environment = r.env; await r.compileAsync(held, dCam, dScene).catch(() => {})}
    else await when(() => {dScene.environment = r.env; r.compile(held, dCam, dScene)});
  }
  for (const r of [rUnder, rOver]) await opened(r);
  await when(() => {
    if (dDrawn) return;
    for (const p of dps) {dScene.add(p.obj, p.shadow); dLive.set(p, p)}
    try {duelDraw()} finally {for (const p of dps) {dScene.remove(p.obj, p.shadow); dLive.delete(p)} dSig = ''; lastSig = ''; dirty = 6}
  }, () => dDrawn || still());
  for (const p of dps) warmKeep.push(...(p.mats || []));
  window.__rqAhead = true;
}
// the trays the likeliest puzzles stand on: their renders and their won renders, fetched now and sent up to the GPU
// only while nothing moves (fetched on the tap they cost the flight its frames, and the won ones came a second later,
// in the middle of play)
document.addEventListener('rq-likely', e => {
  for (const k of e.detail?.trays || []) {
    const key = `${theme()}-${k}`;
    if (!LIVE) idle(() => relitOf(key, false).then(() => idle(() => winOf(key, lazy).catch(() => {}))).catch(() => {}));
  }
});

// the whole board behind the loading screen (Marcos, 21 Dec: "the board has to preload in the loading screen so it never
// fails to load"): every puzzle's tray cut and Red Chess's, and every scan of the puzzles' woods sent up to the canvas the
// tray is drawn on, so a tap never waits on the wood, nor finds it missing (Red Chess's woods go up after, in ahead())
function preload(keys) {
  for (const k of keys) liveTrays[k] ??= liveTray(k);
  try {dTray ??= tallTray(); if (!dTray.parent) dScene.add(dTray)} catch (e) {console.warn('preload tall', e)}
  const ts = new Set();
  for (const m of liveMats()) for (const k of ['map', 'normalMap', 'roughnessMap', 'bumpMap', 'clearcoatNormalMap']) if (m?.[k]) ts.add(m[k]);
  for (const t of ts) try {rUnder.initTexture(t); sent.set(t, new Set([rUnder]))} catch (e) {console.warn('preload', e)}   // straight from the page's pictures: quicker in all, and nothing is under a hand yet
}
const settled = async () => {let n; do {n = pending.length; await Promise.allSettled(pending)} while (n !== pending.length)};
track('pieces', ready).then(async () => {
  await settled();
  const keys = (document.documentElement.dataset.trays || '').split(' ').filter(Boolean);
  await setTray(STUDIO ? 'k' : document.documentElement.dataset.tray || keys[0]);
  if (LIVE && !STUDIO) preload(keys);
  warm(); booted = true; dirty = 8;
  if (STUDIO) {studioBoot(); return}
  {const go = () => setTimeout(() => ahead().catch(e => console.warn('ahead', e)), 900); if (window.__rqIn) go(); else document.addEventListener('rq-reveal', go, {once: true})}
  if (!LIVE) setTimeout(() => {for (const k of TRAYS.slice(FIRST)) relitOf(`${theme()}-${k}`, false)}, 4000);
  // the page's own pictures step aside once the board stands in 3D, drawn once already
  await frame(); await frame(); document.documentElement.classList.add('three'); await frame();
}).catch(e => {console.error('3D board did not load', e); flat()})
  .finally(() => document.dispatchEvent(new CustomEvent('rq-ready')));
requestAnimationFrame(tick);

// ---- a canvas taken back (Marcos, 20 Dec, on the phone: Red Chess's tray gone, its pieces standing on bare paper). iOS
// reclaims a WebGL context under memory pressure and may never hand it back: three rebuilds itself on a restore, but a
// context that stays lost leaves its canvas blank for good. A canvas still lost a moment later is replaced by a fresh
// one and the board is built again on it behind the loading screen, its bar filling as the room, the woods and the
// programs go up (Marcos: "Remember to take advantage of the loading screen loading bar for this things")
const isLost = r => {try {return r.getContext().isContextLost()} catch {return true}};
function watchLoss(c) {
  c.addEventListener('webglcontextlost', () => setTimeout(() => {if (isLost(rUnder) || isLost(rOver)) rebuild()}, 1200));
  // handed back, it is empty: the programs and the woods go up again by themselves, but not the room's light, which was
  // made on the canvas itself (the wood came back darker)
  c.addEventListener('webglcontextrestored', () => {if (rebuilding) return; for (const k of Object.keys(envs)) delete envs[k]; rebuilt = true; roomEnv(); tidy(); dirty = 8; lookSoon(500)});
}
watchLoss(under); watchLoss(over);
// one try at a time: the lost canvas's own event, the watch and the retry each asked for one, and between them used up
// every try in a few seconds
let retry = 0, refusedAt = 0;
function rebuild(which) {   // which: that canvas replaced though it says it is well (mend)
  if (retry) return retry.p;
  return rebuilding ??= (async () => {
    const bar = window.__rqLoad; bar?.show(); bar?.progress(.04); await frame();
    for (const k of ['under', 'over']) {
      const r = k === 'under' ? rUnder : rOver; if (!isLost(r) && which !== k && which !== 'both') continue;
      // the canvas on the page, not the renderer's: a phone that refuses the new one has left the last try's there, and the
      // next was put in the place of one already gone, so it was never on the page
      const old = k === 'under' ? under : over, c = old.cloneNode(false); old.replaceWith(c); if (k === 'under') under = c; else over = c;
      for (const v of Object.values(home)) if (v[1] === old) v[1] = c;   // or, home again, the wood would go in after the pieces, over them
      try {if (!isLost(r)) r.forceContextLoss(); r.dispose()} catch {}
      const nr = renderer(c); watchLoss(c); if (c.offsetWidth) nr.setSize(c.offsetWidth, c.offsetHeight, false);
      if (k === 'under') rUnder = nr; else rOver = nr;
    }
    // the room's light is each canvas's own: made again for the new ones
    rebuilt = true; for (const k of Object.keys(envs)) delete envs[k]; roomEnv();
    await envs[roomOf()].catch(() => {}); bar?.progress(.3);
    // every wood and render, up to both canvases a few at a time, the bar moving with them
    const ts = new Set(), keys = ['map', 'normalMap', 'roughnessMap', 'alphaMap', 'emissiveMap'];
    const take = m => {for (const x of [].concat(m || [])) for (const k of keys) if (x?.[k]?.isTexture) ts.add(x[k])};
    for (const m of Object.values(mats)) take(m);
    for (const sc of [scene, trayScene, projScene, dScene]) sc.traverse(o => take(o.material));
    let i = 0;
    for (const t of ts) {for (const r of [rUnder, rOver]) try {r.initTexture(t)} catch {} if (++i % 3 === 0) {bar?.progress(.3 + .45 * i / ts.size); await frame()}}
    // the programs, the puzzles' and Red Chess's, made now and not on the first frame that needs them
    warm(); bar?.progress(.85); await frame();
    try {for (const r of [rUnder, rOver]) {dScene.environment = r.env; r.compile(dScene, dCam)}} catch (e) {console.warn('rebuild', e)}
    mirror = true; stumbles = 0; tidy(); dirty = 8; sig = ''; await frame(); await frame(); bar?.done(); rebuilding = null; refusedAt = 0; lookSoon(600);
  })().catch(e => {
    // a phone short of memory may refuse the new canvas too: again every moment for twenty-five seconds, as it does just
    // after coming back, and only then the flat board
    console.warn('rebuild', e); rebuilding = null; const t = performance.now(); refusedAt ||= t; if (t - refusedAt > 25000) {refusedAt = 0; flat(); return}
    retry = {}; retry.p = new Promise(r => setTimeout(() => {retry = 0; r(rebuild(which))}, 1200));
  });
}
window.__rqRebuild = rebuild; window.__rqBU = BU;   // for the bench

// ---- eva05, the board on its own (Marcos, 21 Dec: "Eva05 a render of the board so I can move it around have it so I can
// snap pieces or remove them"; "On one tap ... it's more like a pieces on/off"; "put a red square with a king option on
// eva05 and a light up square and a queen on other button"). The same tray, woods, lacquer, reflections, marks and pieces
// as the game, in one canvas, seen through a camera that orbits it: a drag turns it, a pinch or the wheel comes nearer,
// both eased, and the camera never goes under the table. Three keys (window.__rqStudio): every piece on or off at once,
// each snapping onto its square on a spring with a small settle or lifting away; the red square with the crimson king
// on it, beating as in the game; a lit square with the red queen on it.
const sCam = new THREE.PerspectiveCamera(30, 1, .1, 600);
const orb = {az: 0, el: E, d: 0, taz: 0, tel: E, td: 0, lens: .75};
// it opens as the puzzle shows the board (Marcos, 22 Dec: "Place it ok Eva05 on start with the same angle when it's in
// the puzzle"): the same 52 degrees and the puzzle's flat view, a lens so long nothing narrows with distance, so the wood
// takes the light as it does there too; and as wide on the screen. orb.d is the distance at a 30 degree lens (lens: half
// the angle, in degrees); a longer lens stands further back for the same framing. The knights' tab keeps the near lens
const FLAT = .75, NEAR = 15, tanD = d => Math.tan(d * Math.PI / 180);
const fitD = a => Math.max(10, q('fit5', 2.29) / (tanD(NEAR) * Math.min(a, 1.2)));
const sq = (c, r) => [-FIELD / 2 + (c + .5) * S, -DEPTH / 2 + (r + .5) * S];
// the set as it starts: black on the far two rows, white on the near one, the row between free for the two showpieces
const SET = [['black-r', 0, 0], ['black-n', 1, 0], ['black-b', 2, 0], ['black-k', 3, 0], ['black-p', 0, 1], ['black-p', 1, 1], ['black-p', 2, 1], ['black-p', 3, 1],
  ['r', 0, 3], ['n', 1, 3], ['q', 2, 3], ['k', 3, 3]];
const RED = [1, 2], LIT = [2, 2];
const sP = [];
const studio = {pieces: true, red: false, lit: false, knight: false, film: q('film', 0) > 0, look: q('look', 1) > 0};   // it opens on the look, Film off (?film=1: on the film; ?look=0: on the game's day, for the bench)
// the knight's own tab (Marcos, 22 Dec: "Keep a tab in there with the finished knight felp and all"): the set lifts away,
// the carved knight in boxwood and in ebony comes down on the middle row, on its felt, and the eye comes close to turn
// round it
const KN = [[1, 2, 'n'], [2, 2, 'black-n']], look = {x: 0, y: -.1, z: .2};
let redA = 0, litA = 0, litOn = 0, litGl = 0, sDirty = 4;
function studioPiece(key, c, r, i, show) {
  const p = make(key), [x, z] = sq(c, r);
  return {p, x, z, i, show, y: show() ? 0 : 2.2, v: 0, t0: 0, c, r, c0: c, r0: r, cx: x, cz: z, h: 0};
}
// a tap on the board (Marcos, 27 Dec: "On tap the board should move the pieces with our animations and take each other,
// tap again and they come back"): a short skirmish, legal move by legal move, each on the game's own motions: a move is
// the game's slide (game.js eat: .3 s on its curve), white's carried a little off the wood as a hand carries it, a
// knight's a hop over what stands in its way; a piece
// taken is thrown as the game throws it (thrown), pushed off by its taker, and one it brushes rocks on its foot
// (rocked). Tapped again, what moved or was taken lifts away and the set comes down where it started.
//   Rxa4 Rxa4, Nxa4 Na3, Nxc5 Kxc5: from and to, as column and row
const SHOW = [[0, 3, 0, 1], [0, 0, 0, 1], [1, 3, 0, 1], [1, 0, 0, 2], [0, 1, 2, 0], [3, 0, 2, 0]];
const show = {on: false, i: 0, at: 0};
const slideK = u => {   // cubic-bezier(.4, 0, .2, 1), the slide's own curve
  let t = u; for (let n = 0; n < 6; n++) {const x = 3 * (1 - t) * (1 - t) * t * .4 + 3 * (1 - t) * t * t * .2 + t * t * t, d = 3 * (1 - t) * (1 - t) * .4 + 6 * (1 - t) * t * (.2 - .4) + 3 * t * t * (1 - .2); t -= (x - u) / Math.max(1e-4, d)}
  t = Math.max(0, Math.min(1, t)); return 3 * (1 - t) * t * t + t * t * t;
};
function showTap() {
  if (!studio.pieces || studio.knight) return;
  show.on = !show.on; show.i = 0; show.at = 0; sDirty = 4;
  if (show.on) return;
  for (const e of sP) if (e.set) {   // back: whatever is not standing on its own square goes up and away, and comes down on it
    if (e.p.kick) {e.p.kick = null; e.y = 2.2; e.v = 0}
    if (e.out || e.mv || e.c !== e.c0 || e.r !== e.r0) e.back = true; e.mv = null;
  }
}
// ---- eva05's Film look (Marcos, 26 Dec: "puzzle has to run on full 3d ... Let's try to rebuild (with not that much glare)
// the intro video level of quality but for our board"; 27 Dec: "start what you call film in main of eva05 in puzzle
// position. Go a bit away from film, closer with in game (but don't go all the way). Do it with all the tools we have").
// The board where a puzzle shows it, through a real lens, in a room at dusk: half the loading film's set (blender/film.py),
// half the game's day. One picture, board, pieces and table drawn together in light's own numbers, then:
//   the window's light, the day's own and a touch warmer, as a bar across the squares, with the board's real shadows;
//   the film's orange lamp at the near right; the day's room still in the gloss; a dark table, where the game has its page;
//   the air: the bar seen in it, cut by the pieces' shadows, and a little of the room's haze (marched through the beam's
//   own shadow map); shade where things meet, read from the picture's depth, where the game paints a smudge;
//   the lens: what is off the plane of focus goes soft, by its depth; a turn of the board smears by how far each point
//   moved since the last frame; then the film's shoulder, a third of its bloom, none of its stars, and grain.
// A board at rest goes on being drawn, each frame a part of a pixel off, the frames averaged, then stands still: nothing
// moves on a still board, grain included (Marcos, 27 Dec: "There's a flicker").
const film = {o: 0, k: 0, d: 0, n: 0, N: q('fN', 32), rig: null, seed: .37, vp: new THREE.Matrix4(), pvp: new THREE.Matrix4(), inv: new THREE.Matrix4(), turned: false};
const hal = (i, b) => {let f = 1, r = 0; while (i > 0) {f /= b; r += f * (i % b); i = Math.floor(i / b)} return r};
const FLENS = q('flens', 9);   // half the lens's angle: between the game's flat eye and the film's 22.5
// the Film key (Marcos, 27 Dec: "Use this as the default, and film off, when film is on, go all the way into what the
// intro look like"; "Try to hit the shadows, the lights, the rim light"): from the look to the loading film's own night
// (blender/film.py and film-grade.py), d of the way, seen from where the board stands ("on film keep the same position
// we have in default"). Its cold bar from lower behind on the left, so the shadows run long; its lamp and moon; its night
// in the gloss, the men's with the tall cold window that rims them; its print: shoulder, lifted blacks, the cold-to-orange
// gradient laid as light, its whole bloom. None of its stars ("Remove the lens flare"). Film off brings a board that was
// turned back to the puzzle's view ("turning off film brings it back to puzzle view")
const FCAM = new THREE.Vector3(4.3, 4.05, 7.6), FLOOK = new THREE.Vector3(.72, .38, .35), ease = t => t * t * (3 - 2 * t);   // where the film's camera stood: its bar lies between the two edges it saw
function filmNight() {const R = film.rig; if (R && !R.envT) {R.envT = R.night(false); R.envM = R.night(true)}}
const dayBase = () => ({sun: sun.intensity, sunC: sun.color.clone(), sky: sky.intensity, fill: fill.intensity, rim: rim.intensity, envI: scene.environmentIntensity, blob: blob.opacity, floor: mats.floor.opacity, hand: handSun.visible});
// felt (Marcos, 27 Dec: "Background on puzzles ought to be more felp"): short wool fibres lying every way, pressed flat, a few
// loose ones catching the light, over the cloud of thicker and thinner wool. One small sheet that tiles, drawn once behind
// the loading screen: the table under the board wears it in the light, and the page past the picture wears it too
const WOOL = q('wsz', 2.1);   // how many squares a sheet covers
let woolC = null;
function wool() {
  if (woolC) return woolC;
  const N = 512, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = N; let sd = 7;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, wrap = (x, y, m, go) => {for (const a of x < m ? [0, N] : x > N - m ? [0, -N] : [0]) for (const b of y < m ? [0, N] : y > N - m ? [0, -N] : [0]) {g.save(); g.translate(a, b); go(); g.restore()}};
  g.fillStyle = '#808080'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 90; i++) {const x = rnd() * N, y = rnd() * N, R = 24 + rnd() * 50, v = rnd() < .5 ? 0 : 255; wrap(x, y, R, () => {const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${v},${v},${v},.05)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R)})}
  g.lineCap = 'round';
  const hair = (n, len, w, al) => {for (let i = 0; i < n; i++) {const x = rnd() * N, y = rnd() * N, a = rnd() * 6.2832, l = len * (.5 + rnd()), b = (rnd() - .5) * 1.4, v = rnd() < .52 ? 0 : 255;
    g.strokeStyle = `rgba(${v},${v},${v},${(al * (.4 + rnd() * .6)).toFixed(3)})`; g.lineWidth = w * (.7 + rnd() * .6);
    wrap(x, y, l + 4, () => {g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .5, x + Math.cos(a + b) * l, y + Math.sin(a + b) * l); g.stroke()})}};
  hair(22000, 7, 1, .26); hair(9000, 14, .8, .28); hair(700, 30, .7, .5);   // fine and close: fewer and thicker, it was cork
  return woolC = c;
}
function filmRig() {
  if (film.rig) return film.rig;
  const lin = (r, g, b, e = 1) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace).multiplyScalar(e);
  // the window: a lamp far off behind on the left, as the film's, raised a little toward the game's sun so shadows fall shorter;
  // the slit in front of it as its picture: where each ray lands on the board says how much of it passes. The bar runs
  // the way the light does, full over the sixteen squares, fading over the frame's far corner and the king's ledge
  const beam = new THREE.SpotLight(new THREE.Color(0xfff1e0).multiply(lin(1, q('fwg', .95), q('fwb', .9))), 0, 0, q('fba', 7.5) * Math.PI / 180, .5, 0);
  beam.position.set(-44, q('fby', 30), -20); beam.target.position.set(0, 0, 0);
  beam.shadow.mapSize.set(2048, 2048); Object.assign(beam.shadow.camera, {near: 40, far: 90}); beam.shadow.bias = -.0002; beam.shadow.normalBias = .012; beam.shadow.radius = 2.2; beam.shadow.autoUpdate = false; mapFor(beam);
  const ss = (a, b, x) => {const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u)};
  const CN = 256, cookOf = (at, to, half, pass) => {   // what of the lamp passes, by where each of its rays lands on the board's ground
    const eye = new THREE.PerspectiveCamera(2 * half, 1, 1, 100), v = new THREE.Vector3(), o = new Uint8Array(CN * CN);
    eye.position.copy(at); eye.lookAt(to); eye.updateMatrixWorld(); eye.updateProjectionMatrix();
    for (let j = 0; j < CN; j++) for (let i = 0; i < CN; i++) {
      v.set((i + .5) / CN * 2 - 1, (j + .5) / CN * 2 - 1, .5).unproject(eye).sub(eye.position); const t = -eye.position.y / v.y;
      o[j * CN + i] = Math.round(255 * pass(eye.position.x + v.x * t, eye.position.z + v.z * t));
    }
    return o;
  };
  // through the window's shades (Marcos, 27 Dec: "a bit of shades ray lines coming to the board"): the bar in shafts,
  // each a slat's width, running the way the light does, so a piece's shadow lies along them and the air shows them
  const cookA = (() => {const g = new THREE.Vector2(-beam.position.x, -beam.position.z).normalize(), dim = q('fbd', .07);
    return cookOf(beam.position, beam.target.position, q('fba', 7.5), (x, z) => {const across = -g.y * x + g.x * z;
      const tri = Math.abs(((across / q('fray', 1.1) + .3) % 1 + 1) % 1 - .5) * 2, slat = 1 - q('frayd', .35) * ss(.5, .82, tri);
      return dim + (1 - dim) * ss(q('fb0', -4.4), q('fb1', -2.2), across) * (1 - ss(q('fb2', 1.3), q('fb3', 3.3), across)) * slat})})();
  // the film's own slit: one bar between its two edges as its camera saw them, wide and soft on the far side, closer on
  // the near one, from a lamp lower down
  const beamN = new THREE.Vector3(-44, 27, -20), aimN = new THREE.Vector3(.4, 0, .3);
  const cookB = (() => {
    const fwd = FLOOK.clone().sub(FCAM).normalize(), rgt = fwd.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), upw = rgt.clone().cross(fwd), t = Math.tan(Math.PI / 8), dim = .035;
    const ground = (x, y) => {const d = fwd.clone().addScaledVector(rgt, (2 * x - 1) * t * .5).addScaledVector(upw, (1 - 2 * y) * t); d.y = Math.min(d.y, -.012); return FCAM.clone().addScaledVector(d, -FCAM.y / d.y)};
    const edge = (a, b, inside) => {const n = new THREE.Vector2(-(b.z - a.z), b.x - a.x).normalize(); if (n.dot(new THREE.Vector2(inside.x - a.x, inside.z - a.z)) < 0) n.negate(); return (x, z) => n.x * (x - a.x) + n.y * (z - a.z)};
    const mid = ground(.5, .5), far = edge(ground(0, .345), ground(1, .50), mid), near = edge(ground(0, .57), ground(1, .61), mid);
    return cookOf(beamN, aimN, 7, (x, z) => dim + (1 - dim) * ss(-2.2, .5, far(x, z)) * ss(-.9, .25, near(x, z)))})();
  const cpx = new Uint8Array(CN * CN * 4).fill(255), ctx = new THREE.DataTexture(cpx, CN, CN); ctx.magFilter = ctx.minFilter = THREE.LinearFilter; beam.map = ctx;
  let cookE = -1; const cook = e => {if (e === cookE) return; cookE = e; for (let i = 0; i < CN * CN; i++) cpx[i * 4] = cpx[i * 4 + 1] = cpx[i * 4 + 2] = cookA[i] + (cookB[i] - cookA[i]) * e; ctx.needsUpdate = true}; cook(0);
  // the lamp. It casts no shadow of its own: a phone's shader may read sixteen pictures, the day's reads fifteen, and the
  // beam's shadow and its slit take the two the day's sun and hand give up
  const lamp = new THREE.SpotLight(lin(1, .33, .11), 0, 0, 1.0, 1, 2);
  lamp.position.set(7.5, q('fly', 3.2), 5.2); lamp.target.position.set(1.2, -.2, 2.6);
  scene.add(beam, beam.target, lamp, lamp.target); for (const l of [beam, lamp]) l.layers.enable(29); beam.shadow.camera.layers.enable(30);
  beam.visible = lamp.visible = false;
  const table = new THREE.Mesh(new THREE.PlaneGeometry(110, 110).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({color: lin(q('ftr', .05), q('ftg', .029), q('ftb', .017)), roughness: .6, metalness: 0, transparent: true}));
  {const N = 128, px = new Uint8Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {const d = Math.hypot(i - N / 2 + .5, j - N / 2 + .5) / (N / 2), v = Math.round(255 * Math.max(0, 1 - d * d) ** 2); px.set([v, v, v, 255], (j * N + i) * 4)}
    const tx = new THREE.DataTexture(px, N, N); tx.magFilter = tx.minFilter = THREE.LinearFilter; tx.colorSpace = THREE.LinearSRGBColorSpace; tx.needsUpdate = true; table.material.alphaMap = tx}   // it runs out into the dark long before its edge
  if (DUSK) {   // the lab keeps its bare dark table; the game's is felt
    const t = new THREE.CanvasTexture(wool()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.repeat.setScalar(110 / (WOOL * S)); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    const m = table.material; m.map = t; m.bumpMap = t; m.bumpScale = q('wbu', 2.2); m.roughness = 1; m.color.copy(lin(q('wr', .115), q('wg', .05), q('wb', .029)));
    m.onBeforeCompile = sh => {sh.uniforms.pic = {value: feltPic}; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 pic;')
      // the light dies away down the cloth before the picture ends: with the board gone by, its foot was a straight line across the page
      .replace('#include <opaque_fragment>', `outgoingLight *= mix(${q('wft', .2).toFixed(3)}, 1., smoothstep(${q('wf0', .05).toFixed(3)}, ${q('wf1', .42).toFixed(3)}, gl_FragCoord.y / pic.y));\n#include <opaque_fragment>`)
      .replace('#include <map_fragment>', `float wo = texture2D(map, vMapUv).r; diffuseColor.rgb *= mix(1., .12 + wo * wo * 3.5, ${q('wk', 1).toFixed(2)});`).replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += diffuseColor.rgb * ${q('wem', .11).toFixed(3)};`)};   // a breath of light of its own, so the cloth is still cloth where the window doesn't reach
  }
  table.position.y = -T - .004; table.receiveShadow = true; table.visible = false; scene.add(table);
  // dust in the window's light (Marcos, 27 Dec: "have specks of dust glinting as they come in"): motes adrift down the
  // light's own way, seen only where the light is (in a shaft, out of a piece's shadow, in front of what stands behind
  // them), each turning as it drifts and glinting as it faces the eye. Drawn over the finished picture, so the board
  // under them is drawn once and stands still; with Reduce Motion they hang where they are
  const DN = q('fdn', 160), dg = new THREE.BufferGeometry(), seeds = new Float32Array(DN * 4); for (let i = 0; i < DN * 4; i++) seeds[i] = Math.random();
  dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DN * 3), 3)); dg.setAttribute('seed', new THREE.BufferAttribute(seeds, 4));
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,   // light alone: laid on as cover too, a mote was a black speck where the picture is see-through
    uniforms: {t: {value: 0}, at: {value: new THREE.Vector2()}, mS: {value: new THREE.Matrix4()}, tS: {value: null}, tK: {value: null}, tD: {value: null}, size: {value: new THREE.Vector2()}, pr: {value: 1},
      way: {value: beam.target.position.clone().sub(beam.position).normalize().multiplyScalar(q('fdv', .16))}, col: {value: new THREE.Color()}, k: {value: 1}},
    vertexShader: `attribute vec4 seed; uniform float t, pr; uniform mat4 mS; uniform vec3 way; uniform vec2 at; uniform sampler2D tK; uniform highp sampler2DShadow tS; varying float vL;
      void main(){
        vec3 bs = vec3(9., 4.4, 8.), p = vec3(-5.5, .2, -4.5) + mod(seed.xyz * bs + way * t * (.5 + seed.w), bs);
        p += .09 * vec3(sin(t * .6 + seed.x * 31.), sin(t * .45 + seed.y * 37.), cos(t * .7 + seed.z * 29.)); p.xz += at;
        vec4 s = mS * vec4(p, 1.); s.xyz /= s.w; float lit = 0.;
        if (s.x > 0. && s.x < 1. && s.y > 0. && s.y < 1. && s.z > 0. && s.z < 1.) lit = texture(tS, vec3(s.xy, s.z - .0006)) * smoothstep(.3, .9, texture2D(tK, s.xy).r);
        float tw = pow(.5 + .5 * sin(t * (.7 + seed.w * 2.) + seed.x * 53.), 14.);
        vL = lit * (.22 + 1.5 * tw) * (.5 + seed.y);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); gl_PointSize = pr * (1.1 + 1.6 * seed.z) * (1. + .7 * tw);}`,
    fragmentShader: `uniform sampler2D tD; uniform vec2 size; uniform vec3 col; uniform float k; varying float vL;
      void main(){
        if (vL < .004 || texture2D(tD, gl_FragCoord.xy / size).x < gl_FragCoord.z) discard;
        gl_FragColor = vec4(col * vL * k, smoothstep(.5, .12, length(gl_PointCoord - .5)));}`}));
  dust.frustumCulled = false; const dustS = new THREE.Scene(); dustS.add(dust);
  // the film's night as the gloss sees it: each light a card of its own size and colour in the dark, the men's with the
  // tall cold window that only they take, which rims them (film.py: "a tall cold window close by on the left")
  const night = men => {
    const sc = new THREE.Scene(); sc.background = lin(.35, .5, .42, q('fnsky', .03));
    const card = (at, w, h, c, e) => {const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: lin(...c, e), side: THREE.DoubleSide})); m.position.set(...at); m.lookAt(0, .3, 0); sc.add(m)};
    card([7.5, 1.5, 5.2], 2.6, 2.6, [1, .33, .11], q('feo', 2)); card([-3.5, 5, -8], 5, 5, [.55, .78, 1], q('fem2', .35));
    if (men) card([-4.6, 3, -4.2], .7, 4, [.70, .87, 1], q('fer', 22));
    const pm = new THREE.PMREMGenerator(rUnder), t = pm.fromScene(sc, 0, .1, 100).texture; pm.dispose(); return t;
  };
  const mk = o => new THREE.WebGLRenderTarget(1, 1, {type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o});
  // smooth edges while it moves where the screen is coarse; a phone's three pixels to a point are smooth enough, and its
  // memory is short. The depth is read back for the lens and the air
  const smooth = sharp >= 3 ? 0 : 4, rt = mk({depthBuffer: true, samples: smooth}); rt.depthTexture = new THREE.DepthTexture(1, 1);
  // the day's picture is wanted only on the way in and out, and the whole one only once the board stands: in the game they share a room
  const day = DUSK ? rt : mk({depthBuffer: true, samples: smooth}), acc = mk(), blur = mk(), air = mk(), lens = mk({generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter});
  // the game's own economies (Marcos, 27 Dec: "Look how to optimize performance"). While the board or a piece is moving it is
  // drawn at two points to the phone's three, its edges smoothed as it is drawn, and stretched over; the moment it is still it
  // is drawn whole again, and sharpens. The bloom reads a picture a quarter the size, and the finished picture is kept for
  // the dust to drift over
  const glow = DUSK ? mk({generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter}) : lens, done = DUSK ? mk({type: THREE.UnsignedByteType}) : null;
  const whole = {rt, acc, air, z: 1}; let quick = null;
  if (DUSK) {const rt2 = mk({depthBuffer: true, samples: 4}); rt2.depthTexture = new THREE.DepthTexture(1, 1); quick = {rt: rt2, acc: mk(), air: mk(), z: sharp >= 3 ? 2 / 3 : .75}}
  const vs = 'varying vec2 vUv; void main(){vUv = uv; gl_Position = vec4(position.xy, 0., 1.);}', P = {depthTest: false, depthWrite: false, vertexShader: vs};
  // the air and the shade, at half the picture's size
  const airM = new THREE.ShaderMaterial({...P, uniforms: {tD: {value: null}, tS: {value: null}, tK: {value: null}, invP: {value: new THREE.Matrix4()}, camW: {value: new THREE.Matrix4()}, mS: {value: new THREE.Matrix4()},
    camPos: {value: new THREE.Vector3()}, beamC: {value: new THREE.Color()}, hazeC: {value: lin(.6, .5, .4, q('fhz', 0))}, px: {value: new THREE.Vector2()}, ps: {value: new THREE.Vector2()}, seed: {value: 0},
    sig: {value: q('ffog', .0004)}, ext: {value: q('fext', .006)}, top: {value: q('ftop', 5)}, aoR: {value: q('faor', .42)}, aoK: {value: q('fao', 1.1)}},
    fragmentShader: `uniform sampler2D tD, tK; uniform sampler2DShadow tS; uniform mat4 invP, camW, mS; uniform vec3 camPos, beamC, hazeC; uniform vec2 px, ps; uniform float seed, sig, ext, top, aoR, aoK; varying vec2 vUv;
      vec3 at(vec2 uv){vec4 p = invP * vec4(uv * 2. - 1., texture2D(tD, uv).x * 2. - 1., 1.); return p.xyz / p.w;}
      float ign(vec2 p){return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715))));}
      void main(){
        float dz = texture2D(tD, vUv).x; vec3 Pv = at(vUv); float r0 = ign(gl_FragCoord.xy + seed * 113.), r1 = ign(gl_FragCoord.yx + seed * 71. + 19.);
        // shade where things meet: how much of what stands round a point stands over it
        float ao = 1.;
        if (dz < 1.) {
          vec3 dx = at(vUv + vec2(px.x * 2., 0.)) - Pv, dxb = Pv - at(vUv - vec2(px.x * 2., 0.)); if (abs(dxb.z) < abs(dx.z)) dx = dxb;
          vec3 dy = at(vUv + vec2(0., px.y * 2.)) - Pv, dyb = Pv - at(vUv - vec2(0., px.y * 2.)); if (abs(dyb.z) < abs(dy.z)) dy = dyb;
          vec3 N = normalize(cross(dx, dy)); vec2 R = aoR * ps / -Pv.z; float occ = 0.;
          for (int i = 0; i < 10; i++) {
            float a = (float(i) + r0) * 2.39996323, rr = sqrt((float(i) + .5) / 10.); vec3 S = at(vUv + vec2(cos(a), sin(a)) * rr * R) - Pv;
            float vv = dot(S, S); occ += max(dot(S, N) - .015, 0.) / (vv + .004) * aoR * max(0., 1. - vv / (aoR * aoR * 2.25));
          }
          ao = clamp(1. - aoK * occ / 10., 0., 1.);
        }
        // the air: the eye's ray through the bar, each step lit if the window sees it
        vec3 Pw = (camW * vec4(Pv, 1.)).xyz, rd = Pw - camPos; float len = min(length(rd), 80.); rd = normalize(rd);
        float t0 = rd.y < -1e-4 ? clamp((top - camPos.y) / rd.y, 0., len) : (camPos.y < top ? 0. : len), seg = len - t0, L = 0.;
        for (int i = 0; i < 12; i++) {
          vec4 s = mS * vec4(camPos + rd * (t0 + seg * (float(i) + r1) / 12.), 1.); s.xyz /= s.w;
          if (s.x > 0. && s.x < 1. && s.y > 0. && s.y < 1. && s.z > 0. && s.z < 1.) {vec2 c = s.xy - .5; L += texture(tS, vec3(s.xy, s.z - .0006)) * texture2D(tK, s.xy).r * (1. - smoothstep(.19, .25, dot(c, c)));}
        }
        float Tr = exp(-ext * seg);
        gl_FragColor = vec4(beamC * sig * L * seg / 12. + hazeC * (1. - Tr), ao * Tr);}`});
  // one frame into the average, with its air: all of it the first time, a share of it after
  const mix = new THREE.ShaderMaterial({...P, uniforms: {src: {value: null}, air: {value: null}, apx: {value: new THREE.Vector2()}}, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.ConstantAlphaFactor, blendDst: THREE.OneMinusConstantAlphaFactor, blendSrcAlpha: THREE.ConstantAlphaFactor, blendDstAlpha: THREE.OneMinusConstantAlphaFactor,
    fragmentShader: `uniform sampler2D src, air; uniform vec2 apx; varying vec2 vUv; void main(){
      vec4 a = (texture2D(air, vUv + apx * .5) + texture2D(air, vUv - apx * .5) + texture2D(air, vUv + apx * vec2(.5, -.5)) + texture2D(air, vUv + apx * vec2(-.5, .5))) * .25;
      gl_FragColor = vec4(texture2D(src, vUv).rgb * a.a + a.rgb, 1.);}`});
  // a turn of the board: each point smeared from where it was a frame ago to where it is, half a frame's worth
  const smear = new THREE.ShaderMaterial({...P, uniforms: {tC: {value: null}, tD: {value: null}, inv: {value: new THREE.Matrix4()}, prev: {value: new THREE.Matrix4()}, shut: {value: q('fshut', .5)}},
    fragmentShader: `uniform sampler2D tC, tD; uniform mat4 inv, prev; uniform float shut; varying vec2 vUv;
      float ign(vec2 p){return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715))));}
      void main(){
        vec4 w = inv * vec4(vUv * 2. - 1., texture2D(tD, vUv).x * 2. - 1., 1.); vec4 p = prev * vec4(w.xyz / w.w, 1.);
        vec2 v = (p.xy / p.w * .5 + .5 - vUv) * shut; float l = length(v); if (l > .04) v *= .04 / l;
        float r = ign(gl_FragCoord.xy); vec4 c = vec4(0.); for (int i = 0; i < 8; i++) c += texture2D(tC, vUv + v * ((float(i) + r) / 8. - .5));
        gl_FragColor = c / 8.;}`});
  // the lens: each point of the picture as wide a disc as it is far off the plane of focus; what is behind never spreads
  // over what is sharp in front of it. The whole set is in focus, squares to crowns (keep: the board's depth from the
  // eye, and its tallest piece): only the table goes soft (Marcos, 27 Dec: "There's a blur on the white king and queen":
  // their heads, the nearest things to the eye, stood off the plane)
  const dof = new THREE.ShaderMaterial({...P, uniforms: {tC: {value: null}, tD: {value: null}, px: {value: new THREE.Vector2()}, nf: {value: new THREE.Vector2()}, focus: {value: 8}, ap: {value: 0}, maxR: {value: 8}, taps: {value: 40}, keep: {value: q('ffr', 2.8)}},
    fragmentShader: `uniform sampler2D tC, tD; uniform vec2 px, nf; uniform float focus, ap, maxR, taps, keep; varying vec2 vUv;
      float lin(float d){float z = d * 2. - 1.; return 2. * nf.x * nf.y / (nf.y + nf.x - z * (nf.y - nf.x));}
      float coc(float z){return min(max(0., abs(z - focus) - keep) / z * ap, maxR);}
      void main(){
        float zc = lin(texture2D(tD, vUv).x), cc = coc(zc); vec4 c = texture2D(tC, vUv); float tot = 1.;
        for (int i = 0; i < 40; i++) {
          if (float(i) >= taps) break;
          float r = maxR * sqrt((float(i) + .5) / taps), a = float(i) * 2.39996323; vec2 uv = vUv + vec2(cos(a), sin(a)) * r * px;
          float zs = lin(texture2D(tD, uv).x), cs = coc(zs); if (zs > zc) cs = min(cs, cc * 2.);
          c += mix(c / tot, texture2D(tC, uv), smoothstep(r - .5, r + .5, cs)); tot += 1.;
        }
        gl_FragColor = c / tot;}`});
  const shrink = new THREE.ShaderMaterial({...P, uniforms: {tC: {value: null}, px: {value: new THREE.Vector2()}}, fragmentShader: `uniform sampler2D tC; uniform vec2 px; varying vec2 vUv; void main(){
    gl_FragColor = vec4((texture2D(tC, vUv + px).rgb + texture2D(tC, vUv - px).rgb + texture2D(tC, vUv + px * vec2(1., -1.)).rgb + texture2D(tC, vUv + px * vec2(-1., 1.)).rgb) * .25, 1.);}`});
  const lay = new THREE.ShaderMaterial({...P, uniforms: {tC: {value: null}}, fragmentShader: 'uniform sampler2D tC; varying vec2 vUv; void main(){gl_FragColor = texture2D(tC, vUv);}'});
  // the print: the game's own tone and exposure, so the board's woods read as the game's (Marcos, 27 Dec: "Why does it
  // look washed?", "Don't change the wood we have for the board, only the rendering approach": the film's shoulder and
  // lifted blacks, made for a dark frame, faded a lit one), a third of the film's bloom, none of its stars, and grain.
  // On the way in and out the day's own picture dissolves with it
  // The Film key takes it from there to the film's own print, e of the way
  const out = new THREE.ShaderMaterial({...P, uniforms: {tC: {value: null}, tG: {value: null}, gs: {value: 0}, tDay: {value: null}, px: {value: new THREE.Vector2()}, k: {value: 1}, e: {value: 0}, mask: {value: new THREE.Vector4()}, day: {value: 1}, ex: {value: 1}, exN: {value: 1.35}, lod: {value: new THREE.Vector2(3, 5)}, seed: {value: 0}, shine: {value: q('fshine', .8)}, deep: {value: q('fdeep', .48)},
    bloom: {value: .06}, grain: {value: .024}, cold: {value: q('fcold', .055)}, warm: {value: q('fwarm', .11)}},
    fragmentShader: `uniform sampler2D tC, tG, tDay; uniform float gs; uniform vec4 mask; uniform vec2 px, lod; uniform float k, e, day, ex, exN, seed, bloom, grain, cold, warm, shine, deep; varying vec2 vUv;
      vec3 neutral(vec3 c){float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c;
        float n = 1. - .0576 / (p + .24 - .76); c *= n / p; return mix(c, vec3(n), 1. - 1. / (.15 * (p - n) + 1.));}
      vec3 srgb(vec3 c){return mix(c * 12.92, 1.055 * pow(max(c, 1e-6), vec3(1. / 2.4)) - .055, step(.0031308, c));}
      vec3 soft(float l){float s = exp2(l); vec2 d = px * s * .75; return (textureLod(tG, vUv + d, l - gs).rgb + textureLod(tG, vUv - d, l - gs).rgb + textureLod(tG, vUv + vec2(d.x, -d.y), l - gs).rgb + textureLod(tG, vUv + vec2(-d.x, d.y), l - gs).rgb) * .25;}
      vec3 print(vec3 n){float g = dot(n, vec3(.2126, .7152, .0722)); n = g + (n - g) * 1.12; n = pow(max(n, 0.), vec3(1.2)) * 1.14; n = 1. - exp(-n * 1.15); n = srgb(n);
        n = .035 * vec3(1., 1.15, .95) + n * vec3(.965, .955, .95); return n + .1 * (n - .5) * (1. - abs(2. * n - 1.));}
      float hash(vec2 p){p = fract(p * vec2(.1031, .1030) + seed); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x);}
      void main(){
        vec3 c = texture2D(tC, vUv).rgb, n = c + (min(soft(lod.x), 3.) + min(soft(lod.y), 3.)) * bloom;
        // the film's gradient, as light in the air: cold from the upper left down to the bar, orange from the lower right;
        // the look takes a share of it (Marcos, 27 Dec: "a gradient color shine into it like the og video")
        vec2 at = vec2(vUv.x, 1. - vUv.y), ga = (at - vec2(-.15, .40)) / vec2(.75, .20), gb = (at - vec2(1.12, .86)) / vec2(.62, .30);
        vec3 air = exp(-dot(ga, ga)) * cold * vec3(.50, .68, .86) + exp(-dot(gb, gb)) * warm * vec3(1., .27, .07);
        float g = dot(c, vec3(.2126, .7152, .0722)) * ex; // the look takes the gradient as light on things, never as a veil over them: it tints what is there and leaves
        // black black, and the print deepens the darks and keeps each wood its colour (Marcos, 27 Dec: "I want the high
        // contrast of film, but without the washed colors, wood be wood")
        vec3 tint = mix(vec3(1.), vec3(.86, .97, 1.14), exp(-dot(ga, ga)) * shine) * (1. + exp(-dot(gb, gb)) * shine * vec3(1.5, .45, .05));
        vec3 p = srgb(neutral(n * ex * tint)); float pl = max(dot(p, vec3(.2126, .7152, .0722)), 1e-3); p = mix(p, mix(p * pl * (3. - 2. * pl), p * p * (3. - 2. * p), .25), deep);   // by its light more than by channel, or the wood goes redder than it is
        if (e > 0.) p = mix(p, print(n * exN + air), e);
        p += (hash(gl_FragCoord.xy) - .5) * grain * (1.2 - .7 * min(g, 1.));
        // in the game the picture runs out into the page's own dusk before its edges (left and right, top, bottom)
        vec4 o = vec4(p, 1.); if (mask.w > 0.) o *= smoothstep(0., mask.x, min(vUv.x, 1. - vUv.x)) * smoothstep(0., mask.y, 1. - vUv.y) * smoothstep(0., mask.z, vUv.y);
        if (k < 1.) {vec4 d = texture2D(tDay, vUv); float a = clamp(d.a, 0., 1.); o = mix(vec4(srgb(neutral(d.rgb / max(d.a, 1e-4) * day)) * a, a), o, k);}
        gl_FragColor = o + vec4(vec3(hash(gl_FragCoord.yx + 7.) - .5) / 255. * o.a, 0.);}`});
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mix); quad.frustumCulled = false;
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); qs.add(quad);
  const pass = (m, to, clear = true) => {quad.material = m; rUnder.setRenderTarget(to); rUnder.autoClear = clear; rUnder.render(qs, qc); rUnder.autoClear = true};
  const base = dayBase();
  return film.rig = {dust, dustS, beam, lamp, table, rt, day, acc, blur, air, lens, glow, done, whole, quick, shrink, lay, airM, mix, smear, dof, out, pass, base, size: new THREE.Vector2(), cook, night, envT: null, envM: null, 
    beamC: beam.color.clone(), beamN: lin(.68, .85, 1), beamAt: beamN, aimN, moon: new THREE.Vector3(-3.5, 5, -8), moonC: lin(.55, .78, 1), tableC: table.material.color.clone(), tableN: lin(.032, .036, .037)};
}
// the lights as the dusk has them, or as the day does; with the Film key, e of the way on to the film's night
function filmSet(on) {
  const R = film.rig, b = R.base, e = on ? ease(film.d) : 0, L = (a, z) => a + (z - a) * e;
  sun.position.copy(windowAt(weights(tilt.x, tilt.y))); leanFade(); roomSeen(1, 1); sun.position.lerp(R.moon, e); sun.color.copy(b.sunC).lerp(R.moonC, e);   // the window gone, the film's moon comes
  sun.intensity = on ? L(b.sun * q('fsun', 0), q('fmi', .012)) : b.sun; sun.castShadow = !on;
  fill.intensity = b.fill * (on ? q('ffill', .05) * (1 - e) : 1); rim.intensity = b.rim * (on ? q('frim', .22) * (1 - e) : 1); sky.intensity = b.sky * (on ? q('fsky', .12) * (1 - e) : 1);
  R.beam.visible = R.lamp.visible = R.beam.castShadow = R.table.visible = on; R.beam.intensity = on ? L(b.sun * q('fbi', 2.1), q('fbi2', 10.4)) : 0; R.lamp.intensity = on ? L(q('fli', 14), q('fli2', 13)) : 0;
  // the film's bar: cold, from lower down (its shadows run long and keener), through its one slit
  R.beam.color.copy(R.beamC).lerp(R.beamN, e); R.beam.position.set(-44, L(q('fby', 30), R.beamAt.y), -20);
  if (!STUDIO) {const [x, y] = film.lean || [tilt.x, tilt.y]; R.beam.position.x += x * q('ftx', 9); R.beam.position.z += y * q('fty', 9)}   // in the game the light follows the hand, as the day's does
  R.beam.target.position.set(L(0, R.aimN.x), 0, L(0, R.aimN.z));
  if (on && (STUDIO ? film.n : film.bj)) {const j = film.bj || film.n; R.beam.target.position.x += (hal(j, 2) - .5) * q('fsj', .02); R.beam.target.position.z += (hal(j, 3) - .5) * q('fsj', .02)}   // at rest the shadow's own grid is moved a hair each frame, so its edge averages smooth instead of stepping
  R.beam.angle = L(q('fba', 7.5), 7) * Math.PI / 180; R.beam.shadow.radius = L(q('fsr', 1.6), 1.4); R.cook(e);
  if (!STUDIO) {for (const o of [R.beam.position, R.beam.target.position]) {o.x += stay.x; o.z += stay.y}
    R.lamp.position.x = 7.5 + stay.x; R.lamp.position.z = 5.2 + stay.y; R.lamp.target.position.x = 1.2 + stay.x; R.lamp.target.position.z = 2.6 + stay.y;
    R.table.position.x = stay.x; R.table.position.z = stay.y; R.dust.material.uniforms.at.value.copy(stay)}
  BU.roomP.value.copy(stay);
  R.lamp.position.y = L(q('fly', 3.2), 1.5); R.table.material.color.copy(R.tableC).lerp(R.tableN, e);
  handSun.visible = on ? false : b.hand;   // nothing is held here, and its shadow's picture is one the beam needs
  // the page's own shadows of the board go with the day, planes and all: they and the pad under the board are the page's, drawn
  // where the game has no ground, and left in they hid the table behind them (a black band round the board)
  if (R.shadesOf !== tray) {for (const [o, was] of R.shades || []) o.visible = was; R.shadesOf = tray; R.shades = []; tray.traverse(o => {if (o.material?.isShadowMaterial || o.userData.w === 'pad') R.shades.push([o, o.visible])})}
  for (const [o, was] of R.shades) o.visible = on ? false : was; blob.opacity = on ? 0 : b.blob;
  // the room in the lacquer at six tenths of the game's strength, a sheen that greyed the dark wood, its window a third stronger (Marcos: "a bit more reflection"; Marcos, 27 Dec: "Why the inside wood has no reflection now?": at
  // four tenths the squares, which take only a breath of it, showed none), and met as the game's eye meets it. On the way
  // to the film the room goes out of the gloss and the film's night comes into it: one hands over to the other in the
  // dark between them, so nothing changes hands in sight
  const dark = on && e >= .5 && !!R.envT;
  scene.environment = dark ? R.envT : rUnder.env; scene.environmentIntensity = !on ? b.envI : dark ? q('fei', 1) * (2 * e - 1) : b.envI * q('fenv', .58) * Math.max(0, 1 - 2 * e);
  for (const m of [mats.box, mats.ebony, mats.crimson, mats.block, mats.felt, ...fades]) if (m?.isMeshStandardMaterial) {m.userData.envI ??= m.envMapIntensity; m.envMap = dark ? R.envM : null; m.envMapIntensity = dark ? q('fem', 1) * (2 * e - 1) : m.userData.envI}
  if (on) BU.roomK.value *= q('froom', 1.3) * (1 - e);
  BU.roomE.value.set(sCam.position.x - look.x, sCam.position.y - look.y, sCam.position.z - look.z, 0); BU.roomE.value.multiplyScalar(1 / (Math.hypot(BU.roomE.value.x, BU.roomE.value.y, BU.roomE.value.z) || 1)); BU.roomE.value.w = on ? .5 + L(q('fdif', .3), 1) : 0;
  for (const l of [sun, R.beam, R.lamp]) {l.updateMatrixWorld(); l.target.updateMatrixWorld()}
}
// the picture, from the frame in light's numbers to the screen
function filmPrint(turning, patch = null) {
  const R = film.rig, W = R.size.x, H = R.size.y, n = film.n, e = ease(film.d), L = (a, z) => a + (z - a) * e;
  const hw = Math.max(1, W >> 1), hh = Math.max(1, H >> 1); if (R.air.width !== hw || R.air.height !== hh) R.air.setSize(hw, hh);
  const a = R.airM.uniforms; a.tD.value = R.rt.depthTexture; a.tS.value = R.beam.shadow.map.depthTexture; a.tK.value = R.beam.map; a.invP.value.copy(sCam.projectionMatrixInverse); a.camW.value.copy(sCam.matrixWorld);
  a.mS.value.copy(R.beam.shadow.matrix); a.camPos.value.copy(sCam.position); a.beamC.value.copy(R.beam.color).multiplyScalar(R.beam.intensity); a.px.value.set(1 / W, 1 / H); a.ps.value.set(.5 * sCam.projectionMatrix.elements[0], .5 * sCam.projectionMatrix.elements[5]); a.seed.value = n ? hal(film.j || n, 5) : film.seed; a.sig.value = L(q('ffog', .0004), q('ffog2', .0003));
  if (patch) within(R.air, patch, .02);
  R.pass(R.airM, R.air);
  R.mix.uniforms.src.value = R.rt.texture; R.mix.uniforms.air.value = R.air.texture; R.mix.uniforms.apx.value.set(1 / hw, 1 / hh); R.mix.blendAlpha = 1 / (n + 1); if (!patch) R.pass(R.mix, R.acc, !n);
  if (DUSK && n && film.area && film.r < PATCH) {within(R.acc, film.area); R.mix.blendAlpha = film.r < 0 ? .2 : 1 / (film.r + 1); R.pass(R.mix, R.acc, false); within(R.acc, null)}
    // the average is kept, never wiped, while it grows
  if (!patch) film.kept = false; let from = R.acc;
  if (DUSK) {   // no lens blur: all but the cloth at the far edge, where the picture has faded out, stands in its focus
    const gw = Math.max(1, rUnder.domElement.width >> 2), gh = Math.max(1, rUnder.domElement.height >> 2); if (R.glow.width !== gw || R.glow.height !== gh) R.glow.setSize(gw, gh);
    R.shrink.uniforms.tC.value = R.acc.texture; R.shrink.uniforms.px.value.set(.25 / gw, .25 / gh); R.pass(R.shrink, R.glow);
    R.out.uniforms.gs.value = Math.log2(W / gw); from = R.glow;
  } else {
  if (turning && !n) {const s = R.smear.uniforms; s.tC.value = R.acc.texture; s.tD.value = R.rt.depthTexture; s.inv.value.copy(film.inv); s.prev.value.copy(film.pvp); R.pass(R.smear, R.blur); from = R.blur}
  const u = R.dof.uniforms; u.tC.value = from.texture; u.tD.value = R.rt.depthTexture; u.px.value.set(1 / W, 1 / H); u.nf.value.set(sCam.near, sCam.far);
  u.focus.value = sCam.position.distanceTo(look); u.ap.value = q('fap', .03) * H; u.maxR.value = Math.max(1, q('fmr', .004) * H); u.taps.value = n ? 40 : 14;   // a moving picture hides the coarser lens
  R.pass(R.dof, R.lens); from = R.lens}
  const o = R.out.uniforms, k = film.k; o.tC.value = DUSK ? R.acc.texture : R.lens.texture; o.tG.value = from.texture; o.e.value = e; o.exN.value = q('fex2', 1.35); o.bloom.value = L(q('fbl', .06), q('fbl2', .105)); o.grain.value = L(q('fgr', .024), q('fgr2', .028)); o.tDay.value = R.day.texture; o.px.value.set(1 / W, 1 / H); o.k.value = k * k * (3 - 2 * k); o.day.value = rUnder.toneMappingExposure; o.ex.value = rUnder.toneMappingExposure * q('fex', .94);
  o.lod.value.set(Math.log2(Math.max(1, 7 * H / 1280)) + .5, Math.log2(Math.max(1, 38 * H / 1280)) + .5); o.seed.value = film.seed;
  if (patch && film.kept) {within(R.done, patch, .05); R.pass(R.out, R.done); within(R.done, null)}
  filmOut(!!patch);
}
// the finished picture to the screen, and the dust over it: all that is drawn again while the board stands still
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, DUST = q('fdust', 1) > 0;
function filmOut(still = false) {   // still: the picture is finished, and kept: only the dust over it changes
  const R = film.rig; rUnder.setClearColor(0, 0);
  if (still && !film.kept) {const {width: w, height: h} = rUnder.domElement; if (R.done.width !== w || R.done.height !== h) R.done.setSize(w, h); R.pass(R.out, R.done); film.kept = true}
  if (still) {R.lay.uniforms.tC.value = R.done.texture; R.pass(R.lay, null)} else R.pass(R.out, null);
  if (!DUST) return;
  const u = R.dust.material.uniforms; u.t.value = CALM || q('fdt', -1) >= 0 ? Math.max(0, q('fdt', -1)) : performance.now() / 1000 % 3600; u.mS.value.copy(R.beam.shadow.matrix);
  u.tS.value = R.beam.shadow.map.depthTexture; u.tK.value = R.beam.map; u.tD.value = R.rt.depthTexture; u.size.value.copy(R.size); u.pr.value = rUnder.getPixelRatio();
  u.col.value.copy(R.beam.color).multiplyScalar(q('fdb', .55)); u.k.value = film.k * film.k * (1 - ease(film.d));   // the film's air is clean
  rUnder.setRenderTarget(null); rUnder.autoClear = false; rUnder.render(R.dustS, sCam); rUnder.autoClear = true;
}
function studioBoot() {
  sP.push(...SET.map(([k, c, r], i) => Object.assign(studioPiece(k, c, r, i, () => studio.pieces && !studio.knight), {set: true})));
  sP.push(studioPiece('red-k', ...RED, 0, () => studio.red && !studio.knight), studioPiece('red-q', ...LIT, 0, () => studio.lit && !studio.knight));
  sP.push(...KN.map(([c, r, k], i) => studioPiece(k, c, r, i, () => studio.knight)));
  const names = []; for (let i = 0; i < 20; i++) names.push(i < 16 ? 'abcd'[i % 4] + (5 - Math.floor(i / 4)) : '');
  carveFrom(names, carveP);
  for (const m of Object.values(mats)) if (m?.isMaterial) {m.colorWrite = true; m.depthWrite = m !== blob}
  window.__rqStudio = {
    get: () => ({...studio}), film: () => {const gl = rUnder.getContext(); let most = 0;   // the most pictures any one shader reads: a phone allows sixteen
      for (const p of rUnder.info.programs || []) {let n = 0; for (let i = 0, c = gl.getProgramParameter(p.program, gl.ACTIVE_UNIFORMS); i < c; i++) {const u = gl.getActiveUniform(p.program, i); if (u && u.type >= 0x8B5E && u.type !== 0x8B5F || u && u.type === 0x8B5E) n += u.size} most = Math.max(most, n)}
      return {k: film.k, d: film.d, n: film.n, N: film.N, cam: sCam.position.toArray().map(v => +v.toFixed(2)), samplers: most}},
    tap: showTap, show: () => ({on: show.on, i: show.i, at: sP.filter(e => e.set).map(e => e.out ? '-' : 'abcd'[e.c] + (5 - e.r)).join(' ')}),
    view(az, el, d) {orb.az = orb.taz = az; orb.el = orb.tel = el; orb.d = orb.td = d; sDirty = 4},   // for the bench
    set(k, on) {studio[k] = on ?? !studio[k]; const t = performance.now();
      if (k === 'knight') {const w = under.offsetWidth || 1, h = under.offsetHeight || 1; orb.td = studio.knight ? 6.5 : fitD(w / h); orb.tel = studio.knight ? .32 : E} if (k === 'lit' && studio.lit) litOn = t;
      // the Film key: the board stays where it stands; on the way out one that was turned goes back to the puzzle's view
      if (k === 'film') {if (!studio.look || !film.rig) studio.film = false; else if (studio.film) filmNight(); else if (!studio.knight) {orb.taz = Math.round(orb.az / (2 * Math.PI)) * 2 * Math.PI; orb.tel = E; orb.td = fitD((under.offsetWidth || 1) / (under.offsetHeight || 1))}}
      for (const e of sP) e.t0 = t + (k === 'pieces' ? e.i * 28 : 0); sDirty = 4; return studio[k]},
  };
  const c = under; c.style.touchAction = 'none'; c.style.pointerEvents = 'auto';
  const ps = new Map(); let pinch = 0, tap = null;   // a touch that turned the board is no tap
  c.addEventListener('pointerdown', e => {c.setPointerCapture(e.pointerId); tap = ps.size ? null : {x: e.clientX, y: e.clientY, far: 0}; ps.set(e.pointerId, [e.clientX, e.clientY])});
  c.addEventListener('pointermove', e => {
    const was = ps.get(e.pointerId); if (!was) return;
    const now2 = [e.clientX, e.clientY]; if (tap) tap.far = Math.max(tap.far, Math.hypot(now2[0] - tap.x, now2[1] - tap.y));
    if (ps.size === 1) {orb.taz -= (now2[0] - was[0]) * .007; orb.tel = Math.max(.2, Math.min(1.45, orb.tel + (now2[1] - was[1]) * .005))}
    ps.set(e.pointerId, now2);
    if (ps.size === 2) {const [a, b] = [...ps.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) orb.td = Math.max(5, Math.min(40, orb.td * pinch / d)); pinch = d}
  });
  const up = e => {ps.delete(e.pointerId); if (ps.size < 2) pinch = 0};
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', e => {tap = null; up(e)});
  c.addEventListener('click', () => {if (tap && tap.far < 8) showTap(); tap = null});
  c.addEventListener('wheel', e => {e.preventDefault(); orb.td = Math.max(5, Math.min(40, orb.td * Math.exp(e.deltaY * .0012)))}, {passive: false});
  sensing = true;   // the pointer turns the board here, not the light
  document.dispatchEvent(new CustomEvent('rq-studio'));
}
function studioTick(now, dt) {
  const w = under.offsetWidth, h = under.offsetHeight; if (!w || !h) return;
  if (rUnder.domElement.width !== Math.round(w * rUnder.getPixelRatio()) || rUnder.domElement.height !== Math.round(h * rUnder.getPixelRatio())) {rUnder.setSize(w, h, false); sDirty = 4}
  if (studio.look) tilt.tx = tilt.ty = 0;   // the dusk's lights stand still: a hand's tremor would start the picture over
  if (studio.look && !film.rig) {filmRig(); if (!studioTick.x) {film.k = 1; orb.lens = FLENS}}   // open on it, no way in to show
  lean(dt); if (Math.abs(tilt.x - (studioTick.x ?? 9)) + Math.abs(tilt.y - (studioTick.y ?? 9)) > .003) {studioTick.x = tilt.x; studioTick.y = tilt.y; sDirty = Math.max(sDirty, 2)}   // the phone's lean alone redraws a board at rest
  if (!orb.d) orb.d = orb.td = fitD(w / h);
  if (!film.opened) {film.opened = true; if (studio.film && film.rig) {filmNight(); film.d = 1} else studio.film = false}
  const k = 1 - Math.exp(-dt / (film.d > 0 && film.d < 1 ? .3 : .11));   // back to the puzzle's view as slowly as the light changes
  orb.az += (orb.taz - orb.az) * k; orb.el += (orb.tel - orb.el) * k; orb.d += (orb.td - orb.d) * k;
  const lensT = studio.knight ? NEAR : studio.look ? FLENS : FLAT; orb.lens += (lensT - orb.lens) * k;
  let moving = Math.abs(orb.taz - orb.az) + Math.abs(orb.tel - orb.el) + Math.abs(orb.td - orb.d) + Math.abs(lensT - orb.lens) > 1e-4;
  // turned to a corner the board is wider: the eye steps back just as much, so it never runs off the screen
  const wide = studio.knight ? 1 : Math.abs(Math.cos(orb.az)) + Math.abs(Math.sin(orb.az));
  const D = orb.d * wide * tanD(NEAR) / tanD(orb.lens); sCam.fov = orb.lens * 2; sCam.near = Math.max(.1, D - 20); sCam.far = D + 60;
  sCam.aspect = w / h; sCam.position.set(D * Math.cos(orb.el) * Math.sin(orb.az), D * Math.sin(orb.el), D * Math.cos(orb.el) * Math.cos(orb.az) + .2);
  // the eye turns round the knights in their tab, round the board otherwise
  {const [, kz] = sq(1, 2), to = studio.knight ? {x: 0, y: .5, z: kz} : {x: 0, y: -.1, z: .2};
   for (const a of ['x', 'y', 'z']) {look[a] += (to[a] - look[a]) * k; if (Math.abs(to[a] - look[a]) > 1e-4) moving = true}}
  sCam.position.x += look.x; sCam.position.z += look.z - .2;
  sCam.lookAt(look.x, look.y, look.z); sCam.updateProjectionMatrix(); sCam.updateMatrixWorld();
  const wt2 = weights(tilt.x, tilt.y); sun.position.copy(windowAt(wt2)); leanFade(); roomSeen(1, 1);
  // the show's next move, once the set stands: the one on the square goes, the one where it lands is thrown
  const tS = performance.now() / 1000, flying = []; goersWere = goers.splice(0); standers.length = 0;
  if (show.on && (!studio.pieces || studio.knight)) showTap();
  if (show.on && show.i < SHOW.length && now >= show.at && !sP.some(e => e.set && !e.out && (e.back || e.y > .01 || now < e.t0))) {
    const [c0, r0, c1, r1] = SHOW[show.i++], on = (c, r) => sP.find(e => e.set && !e.out && e.c === c && e.r === r), m = on(c0, r0), v = on(c1, r1), [x1, z1] = sq(c1, r1);
    if (v) {
      const dx = x1 - m.cx, dz = z1 - m.cz, D = Math.hypot(dx, dz) || 1, jit = (Math.random() * 2 - 1) * .15; v.out = true; v.p.wob = null;
      v.p.kick = {t0: null, at: tS, wait: tS + .5, x0: v.cx, z0: v.cz, jit, d: turnBy([dx / D, dz / D], jit), V: FIELD * .9 / KICK.T, s: 0, u: 0, spin: (200 + Math.random() * 80) * Math.PI / 180};
    }
    m.mv = {x0: m.cx, z0: m.cz, x1, z1, t0: now, lift: !m.p.key.startsWith('black')}; m.c = c1; m.r = r1; show.at = now + q('showgap', 640);
  }
  if (show.on && show.i < SHOW.length) moving = true;
  // each piece on a spring: down onto its square with a small settle, or up and away, fading
  for (const e of sP) {
    if (now < e.t0) {moving = true; continue}
    if (e.p.kick) {flying.push(e); moving = true; continue}
    const yaw = e.p.k === 'n' ? (e.x < 0 ? -.5 : .5) + (e.p.key.startsWith('black') ? Math.PI : 0) : 0;
    const to = e.show() && !e.out && !e.back ? 0 : 2.2, kk = 220, c2 = 2 * Math.sqrt(kk) * .62;
    for (let n = 0; n < 4; n++) {const hh = dt / 4; e.v += (kk * (to - e.y) - c2 * e.v) * hh; e.y += e.v * hh}
    if (to === 0 && e.y < 0) {e.y = 0; e.v = -e.v * .25}   // it lands on the wood, never through it
    if (Math.abs(e.y - to) > 1e-3 || Math.abs(e.v) > 1e-3) moving = true; else {e.y = to; e.v = 0}
    // gone up after the show, it is back over its own square, and comes down in its turn
    if (e.back && e.y > 2.1) {e.back = e.out = false; e.c = e.c0; e.r = e.r0; e.cx = e.x; e.cz = e.z; e.h = 0; e.p.goAt = e.p.wob = null; e.t0 = now + e.i * 28; moving = true}
    if (e.mv) {
      // a knight goes over what stands between, never through it: a hop, up and down on the way, a little longer
      const hop = e.p.k === 'n', u = Math.min(1, (now - e.mv.t0) / (hop ? 400 : 300)), k = hop ? u * u * (3 - 2 * u) : slideK(u);
      e.cx = e.mv.x0 + (e.mv.x1 - e.mv.x0) * k; e.cz = e.mv.z0 + (e.mv.z1 - e.mv.z0) * k; moving = true;
      if (hop) e.h = 1.05 * 4 * u * (1 - u); else e.h += ((e.mv.lift && u < .8 ? .32 : 0) - e.h) * (1 - Math.exp(-dt / .07));
      if (u >= 1) e.mv = null;
    } else if (e.h) {e.h += (0 - e.h) * (1 - Math.exp(-dt / .07)); if (e.h < .002) e.h = 0; moving = true}
    const op = Math.max(0, Math.min(1, 1 - e.y / 1.6));
    e.p.obj.position.set(e.cx, e.y + e.h, e.cz); e.p.obj.rotation.set(0, yaw, 0); e.p.obj.scale.setScalar(1);
    if (e.set) {
      // moving, it may be the taker, and how fast it goes is what the one it takes is carried at; standing, it rocks
      // if the one thrown brushes it
      const g = e.p.goAt, gd = g ? tS - g[2] : 0, vv = gd > 0 ? [(e.cx - g[0]) / gd, (e.cz - g[1]) / gd] : [0, 0]; e.p.goAt = [e.cx, e.cz, tS]; e.p.hand = !!e.mv?.lift;
      if (to === 0 && e.y < .01) {
        if (e.mv || Math.hypot(vv[0], vv[1]) > .02) {goers.push({p: e.p, x: e.cx, z: e.cz, h: e.h, v: vv, t: tS}); e.p.wob = null}
        else if (!e.h) {standers.push({p: e.p, x: e.cx, z: e.cz}); if (e.p.wob) {rocked(e.p, 1, dt); moving = true}}
      }
    }
    fade(e.p, op); e.p.obj.visible = op > .02;
    e.p.shadow.visible = op > .02; e.p.shadow.position.set(e.cx, .003, e.cz); e.p.shadow.scale.setScalar(Math.max(0, 1 - (e.y + e.h) / .3) * .7);
  }
  // the taken, once every other piece has its place this frame
  for (const e of flying) {
    const p = e.p, k = p.kick; if (k.t0 == null && at0(k)) {k.t0 = tS; k.u = k.V * 1.3}
    const kt = thrown(p, p.k === 'n' ? (e.x < 0 ? -.5 : .5) + (p.key.startsWith('black') ? Math.PI : 0) : 0), op = kt < KICK.T * .3 ? 1 : Math.max(0, 1 - (kt - KICK.T * .3) / (KICK.T * .7));
    fade(p, op); p.obj.visible = p.shadow.visible = op > .02; const o = p.obj.position; p.shadow.position.set(o.x, .003, o.z); p.shadow.scale.setScalar(Math.max(0, 1 - Math.max(0, o.y) / .3) * .7);
    if (kt >= KICK.T) {p.kick = null; e.y = 2.2; e.v = 0; p.obj.visible = p.shadow.visible = false}
  }
  // the marks, from the same shader as the game's: the red square under the king, beating; the lit square under the queen
  redA += ((studio.red ? 1 : 0) - redA) * (1 - Math.exp(-dt / .12)); if (Math.abs(redA - (studio.red ? 1 : 0)) < .004) redA = studio.red ? 1 : 0; litA += ((studio.lit ? 1 : 0) - litA) * (1 - Math.exp(-dt / .12));
  for (let i = 0; i < MK; i++) {BU.mk.value[i].set(0, 0, 0, 0); BU.mk2.value[i].set(0, 0, 0, 0)}
  const beat = studio.red ? pulse(now / 1000, 1.8, .14, .3, .72) : 0;
  BU.mk2.value[RED[1] * 4 + RED[0]].set(0, beat * redA, redA, 0); layWrapped();
  BU.mk.value[LIT[1] * 4 + LIT[0]].set(litA, 0, 0, 0);
  // and the lit square is the won puzzle's (Marcos, 21 Dec: "Lit square is missing the flair of the original finished
  // puzzle effect"): the game's own light, as celebrate lights it (style.css, @keyframes glow): its strength rising to
  // 1.5 and settling at 1 over 1.8 s; a panel of light on the square lighting the queen from below, every piece near it
  // glowing up from its foot, and the glare spilling past the square's edges over what stands in front of it
  const lt = (now - litOn) / 1800, eo = x => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
  const glT = studio.lit ? (lt < .3 ? 1.5 * eo(lt / .3) : 1.5 - .5 * eo((lt - .3) / .7)) : 0;
  litGl = studio.lit ? glT : litGl * Math.exp(-dt / .12); if (litGl < .002) litGl = 0;
  {const [x, z] = sq(...LIT); glowU.gg.value = litGl; glowU.gc.value.set(x, 0, z); winLamp.intensity = litGl * q('lampA', 14);
   winLamp.position.set(x, .012, z); winLamp.lookAt(x, 1, z); BU.goal.value.set(LIT[0], LIT[1])}
  if (Math.abs(redA - (studio.red ? 1 : 0)) > .003 || Math.abs(litA - (studio.lit ? 1 : 0)) > .003 || studio.red || (studio.lit && lt < 1.05) || (!studio.lit && litGl > 0)) moving = true;
  // the frame after the last move is drawn too: a piece that has just gone leaves no shadow or reflection behind
  if (film.rig) {const to = studio.look ? 1 : 0; if (film.k !== to) {film.k = Math.max(0, Math.min(1, film.k + Math.sign(to - film.k) * dt / 1.1)); moving = true; if (!film.k) filmSet(false)}
    const td = studio.film ? 1 : 0; if (film.d !== td) {film.d = Math.max(0, Math.min(1, film.d + Math.sign(td - film.d) * dt / 1.4)); moving = true}}
  if (moving) sDirty = 2;
  if (sDirty > 0) {sDirty--; film.n = 0; film.seed = (film.seed + .618) % 1; studioDraw(); return}
  // at rest the picture goes on being drawn, frame over frame, and then stands still, grain and all
  if (film.k >= 1 && film.n < film.N) {film.n++; studioDraw()}
  // then only the dust goes on drifting, over the picture as it stands, thirty times a second
  else if (film.k >= 1 && DUST && !CALM && q('fdt', -1) < 0 && now - (film.dustAt || 0) > 32) {film.dustAt = now; filmOut()}
}
// ---- the look in the game (Marcos, 27 Dec: "Let's take it to eva01"; in the app from 5.3.0; window.RQ_LOOK = 0 turns it off). The board
// flies out of its tile as it always has, by the day, seen by the flat eye, so it is its diagram to the last line; once
// it stands, dusk falls: the page goes dark, the light through the shades comes on and the eye's lens opens, film.k of
// the way, the day's picture dissolving into the look's. Going home it is day again before the board has left its place.
// From there on it is one picture on the lower canvas, wood, pieces and air, and the upper one holds the won square's
// glare alone. The page's squares stay where they are: through this lens the board is out of the flat eye's place by a
// few pixels at its far corners, and a tap lands on the square it is seen on.
// Between two puzzles the cloth, its light and the eye stay where they are and the board alone goes by (Marcos, 27 Dec:
// "Between puzzles the felp bg stays what changes is the puzzle"): the page slides the board and holds the canvases still
// (game.js, glide), and since the board is always the middle of this world, it is the eye, the lights, the felt, the dust
// and the room in the lacquer that are set off from it by as much (stay, in squares)
const stay = new THREE.Vector2(), feltPic = new THREE.Vector2(1, 1);   // feltPic: the picture's own size in points
const DUSK = !STUDIO && window.RQ_LOOK !== 0 && LIVE && q('dusk', 1) > 0;
const DUSKR = q('dkr', 4.935), dkV = new THREE.Vector3(), dkB = new THREE.Vector3();   // half the height the lab's eye saw at the board
function duskAim(jx = 0, jy = 0) {   // the game's eye, tip and all, with a lens: the same picture at the board's middle, the axis through it, a hair further off so its near corners keep clear of the screen's edge
  const lens = Math.max(.2, FLENS * film.o), D = DUSKR / tanD(lens);
  look.x = stay.x; look.z = .2 + stay.y;
  dkB.set(0, 0, 1).applyQuaternion(camera.quaternion); sCam.quaternion.copy(camera.quaternion); sCam.position.set(look.x, look.y, look.z).addScaledVector(dkB, D);
  sCam.near = Math.max(.1, D - 20); sCam.far = D + 60; sCam.updateMatrixWorld();
  dkV.set(look.x, look.y, look.z).applyMatrix4(camera.matrixWorldInverse);
  const s = sCam.near / D * (1 + q('dkw', .016) * film.o), w = camera.right - camera.left, h = camera.top - camera.bottom, x = -dkV.x + jx * w, y = -dkV.y + jy * h;
  sCam.projectionMatrix.makePerspective((camera.left + x) * s, (camera.right + x) * s, (camera.top + y) * s, (camera.bottom + y) * s, sCam.near, sCam.far);
  sCam.projectionMatrixInverse.copy(sCam.projectionMatrix).invert();
}
// the page's ground and its words, from the day's paper to the dusk
const DKINK = {'--ink': '#efe6de', '--on-panel': '#efe6de', '--mute': '#a59286', '--line': '#4a3a31', '--gold': '#e2b04a', '--key': '#45352c', '--panel': '#362922', '--bg': '#120a06'};
let dkEl = null, dkWas = null, dkP = 0;   // dkP: how far the dusk has fallen, page and board
function duskPage(k) {
  if (!dkEl) {dkEl = document.createElement('div'); dkEl.id = 'dusk'; dkEl.setAttribute('aria-hidden', 'true'); rsEl.prepend(dkEl); dkEl.style.setProperty('--wool', `url(${wool().toDataURL('image/webp', .8)})`)}
  dkEl.style.opacity = k; const on = k > 0; if (on && scale) dkEl.style.setProperty('--wool-w', `${Math.round(scale * WOOL * S)}px`);
  if (on && !dkWas) {const c = getComputedStyle(document.documentElement); dkWas = {}; for (const n in DKINK) dkWas[n] = new THREE.Color(c.getPropertyValue(n).trim())}
  const c = new THREE.Color();
  for (const el of rsEl.querySelectorAll(':scope>.top,#setTitle,#play>.label,#play>.moves,#play>.say')) for (const n in DKINK) if (on) el.style.setProperty(n, `#${c.copy(dkWas[n]).lerp(new THREE.Color(DKINK[n]), k).getHexString()}`); else el.style.removeProperty(n);
  rsEl.querySelector(':scope>.top').style.color = on ? 'var(--ink)' : '';   // its name takes the page's ink as it was
  if (!on) dkWas = null;
}
// it falls from the tap on (Marcos, 27 Dec: "sooner the transition from main"): the page goes dark as the box leaves it, the
// light comes on over the board while it is in the air, under the drawing it flies out of, and the lens alone, which would
// bend its outline off the drawing's, waits until the drawing is gone. Home all three go back together, over before the
// drawing is back. dkG: how far each is, page, light and lens; each goes on from where it is, whichever way it turns
const dkG = {p: 0, k: 0, o: 0}, dkS = x => x * x * (3 - 2 * x);
function dkRun(dt, to) {
  const go = (n, s) => {dkG[n] = Math.max(0, Math.min(1, dkG[n] + (to ? 1 : -1) * dt / s))};
  if (!to) {go('p', .3); go('k', .3); go('o', .24)} else {const {p, k} = dkG; go('p', .22); if (p > .3) go('k', .4); if (k > .75) go('o', .74)}
  dkP = (dkG.p + dkG.k + dkG.o) / 3; if (dkP > .9999) dkP = 1;
}
function duskGo(dt) {
  const c = rsEl.classList, out = c.contains('to-play'), to = boardUp && tray && !document.hidden && (out || !c.contains('at-home') && !c.contains('flying')) && !(c.contains('swap') && !c.contains('flying')) && !c.contains('duel-on') ? 1 : 0;   // a set's title page stands on the felt too; swap: from it back to the box
  const T = c.contains('flying') ? window.__rqFlyT : null;   // a test's clock (game.js, fly)
  if (dkP === to && T == null) return;
  if (dkP === 0) {film.rig.base = dayBase(); film.n = 0}
  if (reduce.matches) dkRun(9, to), dkRun(9, to), dkRun(9, to);
  else if (T == null) dkRun(dt, to); else {dkG.p = dkG.k = dkG.o = to ? 0 : 1; for (let t = 0; t < T; t += .01) dkRun(.01, to); if (T === 0) dkRun(0, to)}
  if (dkP === 0) {duskOff(); return}
  film.k = Math.max(1e-3, dkG.k); film.o = dkS(dkG.o);
  duskPage(dkS(dkG.p)); dirty = Math.max(dirty, 1);
}
function duskOff() {duskOver(false); film.over = true; film.k = film.o = dkP = dkG.p = dkG.k = dkG.o = 0; filmSet(false); duskPage(0); dirty = Math.max(dirty, 2); lastSig = ''}
// the canvas over the page shows nothing in the dusk but the won square's glare, all blur: it is kept at one point to a
// point meanwhile, a ninth of the memory it takes at the phone's own (App restarts suddenly after a puzzle is complete,
// 27 Dec: with the look, the board and two songs open, the phone ran out and began the page again)
function duskOver(low) {const to = low ? 1 : sharp; if (rOver.getPixelRatio() !== to) {rOver.setPixelRatio(to); film.over = true}}
// which pictures are drawn into, and their size: the quick ones in motion, the whole ones at rest
function duskSet(quick) {
  const F = film.rig, was = film.quick; film.quick = quick; Object.assign(F, quick ? F.quick : F.whole);
  rUnder.getDrawingBufferSize(F.size); F.size.multiplyScalar(F.z).round(); feltPic.copy(F.size);
  for (const t of [F.rt, F.acc]) if (t.width !== F.size.x || t.height !== F.size.y) t.setSize(F.size.x, F.size.y);
  return !!was !== quick;
}
// a phone that can't draw a moving piece whole at its own pace draws it quick from then on. It is timed by the frames
// themselves: a second of movement at under fifty of them
const pace = {slow: q('slow', 0) > 0, n: 0, t: 0, last: 0};
function paced(now) {
  const gap = now - pace.last; pace.last = now; if (pace.slow || gap > 200) return;
  pace.n++; pace.t += gap; if (pace.t > 1000) {pace.slow = pace.n < 50; pace.n = pace.t = 0}
}
// what beats while a player thinks (the crowning rail, a coming block's seam, the red square) changes one patch of the picture,
// and the whole room was drawn again for it thirty times a second for as long as he thought. Once the picture is finished
// only that patch is drawn, over it; when the beat stops the patch gathers its own frames, as the picture did.
// film.area: the patch, in shares of the picture; film.r: how far it has gathered, -1 while it beats, PATCH done
const PATCH = 16, mkShown = mkNow.map(v => v.slice()), edShown = [0, 0, 0], pv = new THREE.Vector3(), ALLOF = [0, 0, 1, 1];
film.r = PATCH;
function marked() {   // the patch the marks have changed since the last picture; other than a beat, the whole of it
  let a = null, whole = false; const add = (x0, x1, z0, z1, y0, y1) => {a ??= [1, 1, 0, 0]; for (const x of [x0, x1]) for (const z of [z0, z1]) for (const y of [y0, y1]) {pv.set(x, y, z).project(sCam); const u = pv.x * .5 + .5, v = pv.y * .5 + .5; a[0] = Math.min(a[0], u); a[1] = Math.min(a[1], v); a[2] = Math.max(a[2], u); a[3] = Math.max(a[3], v)}};
  mkNow.forEach((v, i) => {const w = mkShown[i]; let on = false; for (let j = 0; j < 8; j++) if (Math.abs(v[j] - w[j]) > 1e-4) {on = true; if (j !== 5 && j !== 7) whole = true; w[j] = v[j]}
    if (on) {const x = (i % 4 - 1.5) * S, z = (Math.floor(i / 4) - 2) * S, m = .7 * S; add(x - m, x + m, z - m, z + m, -.1, .4)}});
  const e = BU.edge.value; if (Math.abs(e.x - edShown[0]) + Math.abs(e.y - edShown[1]) + Math.abs(e.z - edShown[2]) > 1e-4) {[edShown[0], edShown[1], edShown[2]] = [e.x, e.y, e.z]; const x = (e.x - 1.5) * S; add(x - .75 * S, x + .75 * S, -DEPTH / 2 - .9, -DEPTH / 2 + .4, -.1, RIM + .15)}
  return whole ? ALLOF : a && a.map((v, i) => Math.max(0, Math.min(1, v)));
}
const joined = (a, b) => a && b ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : a || b;
function within(t, a, grow = 0) {   // a target drawn in one patch alone, a little over its edge; null, all of it again
  t.scissorTest = !!a; if (!a) {t.scissor.set(0, 0, t.width, t.height); return}
  const x0 = Math.floor(Math.max(0, a[0] - grow) * t.width), y0 = Math.floor(Math.max(0, a[1] - grow) * t.height); t.scissor.set(x0, y0, Math.ceil(Math.min(1, a[2] + grow) * t.width) - x0, Math.ceil(Math.min(1, a[3] + grow) * t.height) - y0);
}
function duskShot(to, men, first, marks, shade = true) {
  const F = film.rig, pw = [mats.box, mats.ebony, mats.crimson, mats.garnet, mats.block, mats.felt, ...fades].filter(Boolean);
  if (sun.castShadow) cast(rUnder, scene, sun); if (F.beam.castShadow && shade) castLit(scene, F.beam);
  if (first || marks) {const tv = F.table.visible; F.table.visible = false; reflect(rUnder, scene, sCam, tray, men.map(p => p.shadow), pw, first ? ALL : {color: true, height: false}); F.table.visible = tv}
  for (const m of pw) {m.colorWrite = true; m.depthWrite = true}
  rUnder.setRenderTarget(to); rUnder.setClearColor(0, 0); rUnder.autoClear = true; rUnder.render(scene, sCam);
}
// soft: nothing but a light has changed (a mark beating, the hand's lean): the picture is not started over but runs on
// into the new one over a few frames, so its grain and its shadows' edges stay as still as they were
function duskDraw(soft, fresh = true, d = {}) {
  const F = film.rig, men = [...live.values()]; drawing = 'under';
  // quick: in the air, sliding by, the lens still opening, or a piece moving where the phone can't keep up
  const busy = !soft && !!(d.view || d.men || d.hand || d.glow), now = performance.now(); if (busy) paced(now);
  const other = duskSet(film.k < 1 || !soft && (!!window.__rqTip || film.o < 1 || stay.x !== 0 || stay.y !== 0 || busy && pace.slow));
  const beat = soft && fresh && !d.tilt && film.n > 0 && !other;   // marks alone, over a picture under way
  let part = !!d.part;
  if (!soft) {film.n = 0; film.seed = (film.seed + .618) % 1}
  else if (beat) {if (film.soft) film.n = 1; part = film.n >= film.N; film.n = Math.min(film.n + 1, film.N)}
  else if (fresh) film.n = Math.min(film.n + 1, 5);
  if (other) film.n = 0;
  // for a hand's tremor the mirror follows eight times a second, and for a beat neither it nor a shadow is drawn again
  const mirrored = soft && fresh && !!d.tilt && now - (film.mirrorAt || 0) > 120, shade = !(beat && part); if (!film.n || mirrored) film.mirrorAt = now;
  film.soft = soft && fresh && !beat; film.j = (film.j || 0) % 512 + 1; if (shade) {film.bj = film.n ? film.j : 0; film.lean = [tilt.x, tilt.y]}
  scene.environment = rUnder.env; clearNone(rUnder); anyLit(); if (carveP.sig) rUnder.initTexture(carveP.t);
  for (const p of men) if (p.hand) p.obj.traverse(o => o.layers.mask = 1);
  BU.field.value.set(4, 5, -FIELD / 2, -DEPTH / 2); BU.carve.value = carveP.t; BU.carveOn.value = carveP.sig ? 1 : 0;
  const fly = !!window.__rqTip, up = fly ? Math.min(1, Math.max(0, tip)) : 0;
  if (film.k < 1) {const z = fly ? .5 : 1, w = Math.ceil(rUnder.domElement.width * z), h = Math.ceil(rUnder.domElement.height * z); if (F.day.width !== w || F.day.height !== h) F.day.setSize(w, h)}   // in the air it is small on the screen and gone in a moment: half its size does
  if (film.n) duskAim((hal(film.j, 11) - .5) / F.size.x, (hal(film.j, 13) - .5) / F.size.y); else duskAim();
  sCam.updateMatrixWorld();
  if (fresh) {const a = marked(); if (!beat) {film.area = null; film.r = PATCH} else if (a) {film.area = joined(film.r < PATCH ? film.area : null, a); film.r = -1}}
  if (part && !film.area) part = false;
  const patch = part ? film.area : null; within(F.rt, patch, .02); within(F.air, patch, .02);
  filmSet(true); duskShot(F.rt, men, !film.n, mirrored, shade);
  if (film.k < 1) {filmSet(false); duskShot(F.day, men, !fly); filmSet(true)}   // in the air both share the mirror's picture
  F.out.uniforms.mask.value.set(under.offsetWidth > shell.offsetWidth * 1.6 ? .24 : .06 + .05 * up, q('dkt', .16) + .14 * up, q('dkb', .07) + .13 * up, 1);   // side to side it runs off a phone; on a wide page it fades out well before its edges
  filmPrint(false, patch); within(F.rt, null); within(F.air, null);
  // the upper canvas holds the won square's glare alone: empty already, it is let be
  if (film.k === 1) duskOver(true); const lit = glowU.gg.value > .002; if (lit || film.over !== false) {rOver.setRenderTarget(null); rOver.autoClear = true; rOver.clear()} film.over = lit; if (lit) {drawing = 'over'; glare(rOver, sCam)}
}
// a board at rest: the picture goes on averaging, then stands, and only the dust drifts over it
function duskRest(now) {
  if (film.k < 1) return;
  if (film.soft) {film.soft = false; film.n = Math.min(film.n, 1)}
  if (film.n < film.N) {film.n = film.quick ? 0 : film.n + 1; if (film.r < PATCH) film.r++; const n = film.n; duskDraw(true, false); film.n = n}
  else if (film.r < PATCH) {film.r++; duskDraw(true, false, {part: true})}
  else if (DUST && !CALM && q('fdt', -1) < 0 && now - (film.dustAt || 0) > 32) {film.dustAt = now; filmOut(true)}
}
// its programs, made with the others behind the loading screen: every wood in the look's light, whole and see-through, and the passes
function duskWarm() {
  if (dkP > 0) duskOff();   // a canvas made again while the dusk stood: the day's own lights are read first, or the window comes back dark
  duskPage(0); filmRig(); film.rig.base = dayBase(); const k = film.k, sz = film.rig.size; film.k = film.o = .5;
  try {
    rUnder.setRenderTarget(null); duskAim(); const F = film.rig; duskSet(true); duskSet(false); F.day.setSize(sz.x, sz.y);
    filmSet(false); rUnder.setRenderTarget(F.day); rUnder.compile(scene, sCam); filmSet(true); rUnder.setRenderTarget(F.rt); rUnder.compile(scene, sCam);
    duskShot(F.rt, [], true); filmPrint(false); filmOut(true);
    duskSet(true); duskShot(F.rt, [], false); filmPrint(false); duskSet(false);   // the quick pictures made here too, not on the first tap
  } finally {film.k = k; film.o = k; rUnder.setRenderTarget(null); if (!k) filmSet(false); film.rig.day.setSize(1, 1)}
}
window.__rqLook = () => DUSK ? {p: +dkP.toFixed(2), N: film.N, k: +film.k.toFixed(2), n: film.n, soft: !!film.soft, sharp, quick: !!film.quick, slow: pace.slow, why: film.why, r: film.r, area: film.area?.map(v => +v.toFixed(2)).join()} : null;   // for the bench
// the window's bar casts from the faces it lands on. By the renderer's habit a shadow is cast from the faces turned away,
// and where the frame's wall stands on the squares, or a base on its square, that face is no deeper than the wood under
// it: the shadow began a hair away and the wood kept a lit sliver along the wall (Marcos, 27 Dec: "We still have that
// weird light border at the edge of the inside board")
function castLit(sc, light) {
  const was = new Map(); if (q('fcs', 1)) sc.traverse(o => {if (o.isMesh && o.castShadow) for (const m of [].concat(o.material)) if (m && !was.has(m)) {was.set(m, m.shadowSide); m.shadowSide = THREE.FrontSide}});
  cast(rUnder, sc, light); for (const [m, v] of was) m.shadowSide = v;
}
function studioDraw() {
  BU.field.value.set(4, 5, -FIELD / 2, -DEPTH / 2); BU.carve.value = carveP.t; BU.carveOn.value = 1; BU.wt.value = -1; BU.edge.value.set(0, 0, 0, 0);
  const F = film.k > 0 ? film.rig : null, n = film.n;
  scene.environment = rUnder.env;
  const pw = [mats.box, mats.ebony, mats.crimson, mats.block, mats.felt, ...fades];
  const shot = to => {   // one whole picture of the board, as its lights stand
    for (const e of sP) e.p.obj.traverse(o => {if (o.isMesh) o.layers.mask = 1});
    anyLit(); if (sun.castShadow) cast(rUnder, scene, sun); if (F?.beam.castShadow) castLit(scene, F.beam);
    if (!n) {const tv = F?.table.visible; if (tv) F.table.visible = false; reflect(rUnder, scene, sCam, tray, sP.map(e => e.p.shadow).filter(Boolean), pw); if (tv) F.table.visible = true}
    for (const m of pw) {m.colorWrite = true; m.depthWrite = true}
    rUnder.setRenderTarget(to); rUnder.setClearColor(0, 0); rUnder.autoClear = true; rUnder.render(scene, sCam);
  };
  clearNone(rUnder);
  if (F) {
    rUnder.getDrawingBufferSize(F.size);
    for (const t of [F.rt, F.acc, F.blur, F.lens, ...(film.k < 1 ? [F.day] : [])]) if (t.width !== F.size.x || t.height !== F.size.y) t.setSize(F.size.x, F.size.y);
    if (n) sCam.setViewOffset(F.size.x, F.size.y, hal(n, 11) - .5, hal(n, 13) - .5, F.size.x, F.size.y); else sCam.clearViewOffset();
    sCam.updateProjectionMatrix();
    // on the way in and out, the day's own picture too: the two dissolve, and nothing blinks or changes hands in between
    if (film.k < 1) {filmSet(false); shot(F.day)}
    filmSet(true); shot(F.rt);
    let turning = false;
    if (!n) {film.vp.multiplyMatrices(sCam.projectionMatrix, sCam.matrixWorldInverse); film.inv.copy(film.vp).invert(); const a = film.vp.elements, b = film.pvp.elements; let d = 0; for (let i = 0; i < 16; i++) d += Math.abs(a[i] - b[i]); turning = film.turned && film.k >= 1 && d > 1e-5}
    filmPrint(turning); if (!n) {film.pvp.copy(film.vp); film.turned = true}
    return;
  }
  shot(null);
  if (glowU.gg.value > .002) glare(rUnder, sCam);
  // ?mdbg=1 the mirror's picture itself, 2 its height (for the bench)
  if (q('mdbg', 0)) {rBlur.uniforms.src.value = (q('mdbg', 0) > 1 ? rH0 : rC0).texture; rBlur.uniforms.dir.value.set(0, 0); rUnder.setRenderTarget(null); rUnder.render(rScene, rCam)}
}
