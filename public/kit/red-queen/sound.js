// Red Queen's music and sounds. The village plays, the phone only presses play.
//
// Marcos, 25 Dec: "Music engine is heavy in creation, light on implementation (you are throwing everything in the app to
// resolve, that wasn't the idea)". The band is recorded (songs/band.mp3, made by scripts/red-queen/music/instruments.mjs) and
// every note is written beforehand (songs/<id>.js, made by compose.mjs from songs.mjs): here a bar is laid out ahead of time,
// one recorded note for each written one, and nothing is composed or synthesised. Change the music there, never here.
//
// What the band does (Marcos, 25 Dec):
//   - "there's a base tune, moves bring a new tune that plays along with the current one": the tune and one pair of hands
//     start; a move sings a phrase of its own and brings the next player in.
//   - "removing enemy pieces could take away instruments after a tune": each black piece on the board is a player, the
//     same one for its kind all song long. Taken, it plays its farewell and is gone from the band.
//   - "I like blocks as bringers of drums, pieces with no black should be drummy as well": a block bursting up brings the
//     hand drums; with no black piece on the board they are there.
//   - "instruments don't always stay in songs": every player rests a phrase in four, and they leave when you do.
//   - "the event tune has to go with the beat of the song, not arrive in between": a phrase starts on a beat. Always. What
//     you touch (wood on felt, a shush) answers at once, and has no tune.
//   - "Only last puzzle of a set gets a more tense high expectation tune, also slow tho": The Last Gate.
import {BAND, CLICK} from './songs/band.js';
import {SONGS, FANFARES} from './songs/index.js';
const P = k => {try {return localStorage.getItem(k) !== 'off'} catch {return true}};
const KS = 'red-queen-sound', KM = 'red-queen-music';
let sfxOn = P(KS), musOn = P(KM);
export const soundOn = () => sfxOn, musicOn = () => musOn;
export function setSound(v) {sfxOn = v; try {localStorage.setItem(KS, v ? 'on' : 'off')} catch {} if (v) wake()}
export function setMusic(v) {musOn = v; try {localStorage.setItem(KM, v ? 'on' : 'off')} catch {} if (wake()) {level(); if (!v) cut(band, ctx.currentTime)}}
const LEVEL = {music: .62, fx: .8};
// the music lowered under a game that wants the room for its own sounds (Marcos, 20 Dec): Red Queen's board plays it at 60%
let duckBy = 1;
const level = (t = ctx.currentTime) => mus.gain.setTargetAtTime(musOn ? LEVEL.music * duckBy : 0, t, .15);
export function duck(k = 1) {duckBy = k; if (ctx) level()}

// ---- the room and the recorded band -------------------------------------------------------------------------------
let ctx = null, mus = null, fx = null, tape = null, tapeAt = 0, asked = null;
// fetched and opened once the page is up, away from the screen's work; 32 kHz as it was recorded, so it stays small
function load() {
  return asked ??= fetch(new URL('songs/band.mp3', import.meta.url)).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => {
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; let o; try {o = new O(1, 1, 32000)} catch {o = new O(1, 1, 44100)}
    return new Promise((y, n) => {const p = o.decodeAudioData(b, y, n); p?.then?.(y, n)});
  }).then(b => {
    // each phone's decoder adds its own little silence at the front: the click on the tape says where it really starts
    const d = b.getChannelData(0); let i = 0; while (i < b.sampleRate * .3 && Math.abs(d[i]) < .4) i++;
    tapeAt = i / b.sampleRate - CLICK; tape = b;
  }).catch(() => {asked = null});
}
const later = f => window.requestIdleCallback ? requestIdleCallback(f, {timeout: 2500}) : setTimeout(f, 600);
if (window.__rqIn) later(load); else document.addEventListener('rq-reveal', () => later(load), {once: true});
function wake(gesture) {
  if (!sfxOn && !musOn) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC({latencyHint: 'balanced'}); load();
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -7; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .16; lim.connect(ctx.destination);
      mus = ctx.createGain(); mus.gain.value = musOn ? LEVEL.music * duckBy : 0; mus.connect(lim); fx = ctx.createGain(); fx.gain.value = LEVEL.fx; fx.connect(lim);
      setInterval(pump, 120);
    }
    // iOS keeps a context 'suspended' until a gesture, and 'interrupted' after a call or another app's sound: either way
    // it is asked to run again on every touch until it does
    if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume()?.catch?.(() => {});
    // and some iOS versions open the speaker only once a sound starts inside the gesture itself: a silent sample
    if (gesture && ctx.state !== 'running') {const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(0)}
  } catch {return null}
  return ctx;
}
// the first touch anywhere starts the sound, a puzzle's included (Marcos, 19 Dec: "First touch or press and hold from a
// puzzle should start the audio on iOS"). iOS lets audio start only from certain events: a finger lifted, a tap's click, a
// key. Every one of those is listened for, before the page's own handlers can stop it, so whichever comes first starts it.
for (const ev of ['touchstart', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'click', 'keydown']) addEventListener(ev, () => wake(true), {capture: true, passive: true});
document.addEventListener('visibilitychange', () => {if (ctx) document.hidden ? ctx.suspend() : ctx.resume()});

// where each player stands, how loud, and the notes it has: a phrase outside them is moved by octaves
const DESK = {guitar: [-.2, .9, 40, 84], uke: [.2, .8, 55, 90], harp: [.3, .9, 40, 96], pizz: [.35, .9, 46, 88], bass: [0, 1.15, 28, 52], marimba: [.4, .85, 45, 93], kalimba: [-.35, .8, 58, 98], box: [.25, .6, 70, 106], piano: [-.1, 1.05, 33, 90], clarinet: [.2, .6, 50, 84], accordion: [-.3, .5, 50, 84],
  fiddle: [-.25, .5, 55, 88], cello: [.15, .75, 36, 69], strings: [0, .5, 46, 80], horn: [.3, .7, 46, 74], ocarina: [0, .5, 62, 90], flute: [.1, .7, 58, 93],
  panpipe: [-.25, .6, 57, 87], trumpet: [.2, .45, 54, 84], bassoon: [.15, .6, 35, 74], bells: [.3, .5, 72, 105]}, SKINS = ['dum', 'tak', 'ka', 'tom', 'far', 'seed', 'seed2', 'jingle'];
const desks = new Map();
function desk(ins, bus) {
  const k = ins + (bus === mus ? 0 : bus === fx ? 1 : bus.id), had = desks.get(k); if (had) return had;
  const p = DESK[ins]?.[0] ?? (ins.startsWith('seed') ? -.45 : 0), n = p && ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (!n) {desks.set(k, bus); return bus}
  n.pan.value = p; n.connect(bus); desks.set(k, n); return n;
}
// one recorded note: a source and a gain, no more. The struck and plucked ring out, or are damped; the held ones loop
const log = [];
function note(t, ins, m, dur, vel, bus, list) {
  if (!tape || t < ctx.currentTime - .03) return; const zs = BAND[ins]; let z = zs[0]; for (const q of zs) if (Math.abs(q[0] - m) < Math.abs(z[0] - m)) z = q;
  const s = ctx.createBufferSource(), g = ctx.createGain(), rate = 2 ** ((m - z[0]) / 12), held = z.length > 3, len = z[2] / rate, v = vel * (DESK[ins]?.[1] ?? 1); s.buffer = tape; s.playbackRate.value = rate; t = Math.max(t, ctx.currentTime);
  g.gain.setValueAtTime(v, t); s.connect(g).connect(desk(ins, bus));
  if (held) {s.loop = true; s.loopStart = tapeAt + z[3]; s.loopEnd = tapeAt + z[4]; const e = t + Math.max(.12, dur - .05); g.gain.setTargetAtTime(0, e, .07); s.start(t, tapeAt + z[1]); s.stop(e + .5)}
  else if (dur && dur + .1 < len) {g.gain.setTargetAtTime(0, t + dur, .07); s.start(t, tapeAt + z[1], z[2]); s.stop(t + dur + .4)}
  else s.start(t, tapeAt + z[1], z[2]);
  s.onended = () => g.disconnect(); list?.push({t, s, g, m, end: t + (dur || len)}); log.push([ins, m, t, dur, vel, bus]); if (log.length > 400) log.splice(0, 200);
}
// what is still to come from a time on is taken back; what is held then lets go
const band = [], line = {w: [], b: []};
function cut(list, t) {
  for (const n of list) if (n.t >= t - .004) {try {n.s.stop()} catch {}} else if (n.end > t) n.g.gain.setTargetAtTime(0, t, .06);
  list.length = 0;
}

// ---- the songs ----------------------------------------------------------------------------------------------------
const KEYS = [0, 2, -2, 3, -3, 1, -1], POOL = SONGS.map(s => s[0]).filter(id => id !== 'gate' && id !== 'box'), books = new Map();
let song = null, songId = null, wanted = null, pending = null;
const unpack = (s, un = 2) => {const out = []; let x = 0; for (let i = 0; i < s.length; i += 3) {x += s.charCodeAt(i) - 35; const l = s.charCodeAt(i + 2) - 35; if (l) out.push([x / un, s.charCodeAt(i + 1) - 11, l / un])} return out};
// a player's part, the bars apart, as it is first needed
const part = (S, k) => S.read[k] ??= (() => {const b = S.chords.map(() => []); for (const n of unpack(S.parts[k])) b[n[0] / S.bar | 0]?.push([n[0] % S.bar, n[1], n[2]]); return b})();
const phrases = (S, k) => S.said[k] ??= S.lines[k].split(' ');
const book = id => books.get(id) ?? books.set(id, import(`./songs/${id}.js`).then(m => ({...m.default, read: {}, said: {}}), () => {books.delete(id); return null})).get(id);
// which of them a puzzle has, in what key, and who plays it: always the same for the same puzzle, never twice running
function cast(i, last) {
  if (i == null || i < 0) return {id: 'box', key: 0, v: 0}; if (last) return {id: 'gate', key: [0, -2, 1, -1][i % 4], v: i / 20 | 0};
  const r = i / POOL.length | 0; return {id: POOL[(i * 4 + r) % POOL.length], key: KEYS[(i * 3 + r) % KEYS.length], v: r};
}
// a puzzle's song comes in on the next beat, from its first bar
export function setSong(i, last = false) {
  if (i === songId) return; songId = i; known = false; const c = cast(i, last), want = wanted = c;
  if (i >= 0) later(() => book(cast(i + 1, (i + 1) % 20 === 19).id)); else later(() => POOL.concat('gate').forEach(book));   // the next one's pages are at hand before it is asked for
  book(c.id).then(S => {if (!S || wanted !== want) return; const s = {...S, ...c, read: S.read, said: S.said, tune: S.lead[c.v % S.lead.length], tune2: S.lead[(c.v + 1) % S.lead.length], hand: S.hands[(c.v >> 1) % S.hands.length]}; if (ctx && song) pending = s; else song = s});
}
export const songs = SONGS;   // the bench plays them by name
export function listen(id) {songId = 'bench'; const c = wanted = {id, key: 0, v: 0}; book(id).then(S => {if (S && wanted === c) {const s = {...S, ...c, tune: S.lead[0], tune2: S.lead[1] ?? S.lead[0], hand: S.hands[0]}; if (ctx) pending = s; else song = s}})}

// ---- the band -----------------------------------------------------------------------------------------------------
// The clock is the score's own: laid out half a bar at a time, nearly a second ahead, so a busy screen never makes it
// stumble. runs: what has been laid, to find the beat of any moment.
let runs = [], nextT = 0, half = 0, slow = 1, scene = 'home', show = null;
let tense = false, away = false, queen = false, came = 0, cameBar = 0, drums = false, black = new Set(), gone = new Set(), known = false, roster = [];
const ORDER = ['n', 'b', 'r', 'q', 'k'];
const bars = () => half >> 1, layers = new Map();
// a player's own fader: it steps back while a phrase sings, and is shut when its piece is taken
function fader(k) {let g = layers.get(k); if (!g) {g = ctx.createGain(); g.id = 'L' + k; g.connect(mus); layers.set(k, g)} return g}
const fade = (k, v, t, c = .1) => {const g = layers.get(k); if (g) g.gain.setTargetAtTime(v, t, c)};
// a danger on the board only hushes the tune a little; it is never bent into minor for it (Marcos, 25 Dec, on 005: "sounds
// angry the song, not rpg medieval the shire": it was, in 181 puzzles of 280 from the first move)
export function mood({tense: t = false, away: a = false, queen: q = false} = {}) {tense = !!t && !q; away = !!a && !q; queen = !!q}
// what is on the board: the kinds of black piece still on it, and whether a block has come up
export function table(state, blocks = false) {
  if (!state) {known = false; gone.clear(); drums = false; return}
  const now = new Set(); for (const c of state) if ('rnbqk'.includes(c)) now.add(c);
  if (!known) {roster = ORDER.filter(k => now.has(k)); gone.clear()}
  for (const k of now) {if (!roster.includes(k)) roster.push(k); if (gone.delete(k) && ctx) fade(k, 1, ctx.currentTime)}
  for (const k of black) if (known && !now.has(k) && !gone.has(k)) {gone.add(k); if (ctx) fade(k, 0, beat(ctx.currentTime + .02).t, .05)}
  black = now; known = true; const was = drums; drums = blocks || !now.size; if (drums && !was && ctx && song && tape && !show) bringDrums();
}
// who comes in with the moves, in turn, each song starting from another one
function queue() {
  const all = known ? roster : ORDER.slice(0, 4), r = (song.v + (songId | 0)) % (all.length || 1), on = [...all.slice(r), ...all.slice(0, r)].filter(k => !known || black.has(k));
  return on.length ? ['bass', ...on, 'off'] : ['bass', 'seed', 'off'];
}
const VEL = {tune: .52, a: .36, calm: .2, hands: .2, bass: .34, r: .26, k: .13, b: .24, n: .2, q: .2, off: .13, bells: .16, drum: .34, seed: .1}, WHO = {bass: 'bass', off: 'kalimba', bells: 'box'};   // a song may name its own bass (low)
function lay(k, ins, r, vel, only = 0) {
  const b = part(song, k)[r.bar], oct = k === 'bass' && ins !== 'bass' ? 12 : 0, bus = 'rnbqk'.includes(k) ? fader(k) : mus;
  for (const [s, m, l] of b) {if (s < r.s0 || s >= r.s0 + r.n) continue; const t = r.t + (s - r.s0) * r.s16; if (t < only) continue;
    if (k === 'drum' || k === 'seed') note(t, SKINS[m - 36], BAND[SKINS[m - 36]][0][0], 0, vel * (s % 8 ? .72 : 1), mus, band);
    else note(t, ins, oct ? m + song.key + oct : fold(ins, m + song.key), l * r.s16, vel * (s === 0 ? 1.1 : s % 4 ? .86 : 1), bus, band)}
}
const fold = (ins, m) => {const d = DESK[ins]; while (m > d[3]) m -= 12; while (m < d[2]) m += 12; return m};
function pump() {
  if (!ctx || ctx.state !== 'running' || !song || !tape) return; const now = ctx.currentTime;
  if (show && now >= show.end) show = null;
  if (pending && !(show && now < show.free)) {const t = beat(now + .04).t; cut(band, t); start(pending, t); pending = null}
  if (nextT < now) {nextT = now + .06; runs = []}   // the page was away, or stuck for a second: on from here, no catching up
  while (nextT < now + .95) chunk();
  for (const l of [band, line.w, line.b]) {let i = 0; while (i < l.length && l[i].end < now - .3) i++; if (i > 24 || (i && l !== band)) l.splice(0, i)}
}
function start(s, t) {song = s; half = 0; runs = runs.filter(r => r.t < t); nextT = t; came = 0; cameBar = 0; slow = 1; sung.w = 74; sung.b = 58; for (const g of layers.values()) {g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(1, t, .02)}}
function chunk() {
  const n = song.bar / 2, bar = bars() % song.chords.length, first = !(half & 1); slow += ((queen ? .88 : 1) - slow) * .34;
  const r = {t: nextT, s0: first ? 0 : n, n, s16: 60 / (song.bpm * slow) / 4, bar, tense}; nextT += n * r.s16; runs.push(r); if (runs.length > 8) runs.shift(); half++;
  if (!musOn) return;
  const phrase = (half - 1 >> 1) / 4 | 0, idle = (half >> 1) - cameBar, trial = songId === 'bench', home = scene === 'home' && !trial, play = home ? 0 : trial ? Math.min(6, bars() >> 2) :   // the bench brings them in by itself, one every four bars
    Math.max(0, came - Math.max(0, (idle - 6) >> 1));
  if (first && came > play && !trial) {came = play; cameBar = (half >> 1) - 6}
  const quiet = r.tense ? .86 : 1, middle = bar >> 3 === 2, lead = middle !== away ? song.tune2 : song.tune;   // the middle, or play gone elsewhere, is for the second singer
  lay('tune', lead, r, VEL.tune * quiet * (home ? .85 : 1));
  // a song with an answer is only that and the tune until the first move (Marcos, 25 Dec: "almost everything is around cords")
  const awake = play > 0 && !queen; if (awake || queen || !song.answer) lay(awake ? 'hands' : 'calm', song.hand, r, VEL.hands);
  if (song.answer) lay('a', song.answer, r, VEL.a * quiet * (queen ? .7 : 1));
  if (queen) lay('bells', 'box', r, VEL.bells);
  if (home) {if (phrase % 4 === 2) lay('off', 'kalimba', r, VEL.off); if (phrase % 4 >= 2) lay('bass', song.low ?? 'bass', r, VEL.bass * .7); return}
  queue().slice(0, play).forEach((k, j) => {
    if (j && (phrase + j * 2) % 4 === 3) return;   // its phrase to rest
    if (k === 'seed') lay('seed', '', r, VEL.seed); else if (!gone.has(k)) lay(k, k === 'bass' && song.low || (WHO[k] ?? song.black[k]), r, VEL[k] * (queen ? .75 : 1));
  });
  if (drums) {lay('drum', '', r, VEL.drum * (queen ? .55 : 1)); if (play > 2) lay('seed', '', r, VEL.seed)}
}
// a block's drums come in at once, from the next beat of what is already laid
function bringDrums() {if (!musOn) return; const b = beat(ctx.currentTime + .05); for (const r of runs) if (r.t + r.n * r.s16 > b.t) lay('drum', '', r, VEL.drum, b.t - .01)}
// the next beat from a time: {t, k: its place in the song, s16, tense}
function beat(x) {
  const T = song ? song.chords.length * song.bar : 1, at = (r, s) => ({t: r.t + s * r.s16, k: (r.bar * song.bar + r.s0 + s) % T / 4, s16: r.s16, tense: r.tense}); let r = null;
  // a half bar of three beats starts between two of them: its beats are counted from the bar's own start, never from its
  for (r of runs) for (let s = (4 - r.s0 % 4) % 4; s < r.n; s += 4) if (r.t + s * r.s16 >= x - .001) return at(r, s);
  if (!r) return {t: x, k: 0, s16: song ? 60 / song.bpm / 4 : .19, tense: false};
  let s = r.n + (4 - (r.s0 + r.n) % 4) % 4; while (r.t + s * r.s16 < x - .001) s += 4; return at(r, s);   // past what is laid
}
const chord = x => {const b = beat(x - .3); return song.kinds[song.chords[Math.floor(b.k * 4 / song.bar) % song.chords.length]].map(p => p + song.key)};
const near = (c, m) => {for (let d = 0; d < 7; d++) for (const x of [m + d, m - d]) if (c.some(p => ((x - p) % 12 + 12) % 12 === 0)) return x; return m};

// ---- the phrases --------------------------------------------------------------------------------------------------
// What an event sings is written for every beat of the song: here one of its two or three is chosen, the one that goes on
// from where that side left off and doesn't rub against what the other side is still singing.
const sung = {w: 74, b: 58};
function say(side, kinds, ins, vel, b, {bells = 0} = {}) {
  const them = line[side === 'w' ? 'b' : 'w'], other = them.filter(n => n.end > b.t); let best = null;
  const rubs = n => other.some(o => [1, 11].includes(Math.abs(o.m - n.m) % 12) && o.t < n.t + n.d && o.end > n.t);
  for (const k of kinds) {
    const ns = unpack(phrases(song, k)[b.k] ?? ''); if (!ns.length) continue; let up = 0; const d = DESK[ins], hi = Math.max(...ns.map(n => n[1])) + song.key, lo = Math.min(...ns.map(n => n[1])) + song.key; while (hi + up > d[3]) up -= 12; while (lo + up < d[2] && hi + up + 12 <= d[3]) up += 12;
    const out = ns.map(([s, m, l]) => ({t: b.t + s * b.s16, m: m + song.key + up, d: l * b.s16})).filter((n, i) => !i || !rubs(n));   // its first note is never dropped: it is the one on the beat
    const p = (ns.length - out.length + rubs(out[0])) * 4 + Math.abs(out[0]?.m - sung[side]) * .3 + (Math.random() * 1.5); if (out.length && (!best || p < best.p)) best = {p, out};
  }
  cut(line[side], b.t); if (!best) return; if (rubs(best.out[0])) cut(them, b.t);   // then the other side gives way
  best.out.forEach((n, i) => {note(n.t, ins, n.m, n.d * (i === best.out.length - 1 ? 1.3 : 1.05), vel * (i ? .9 : 1.08), fx, line[side]); if (bells && !i) note(n.t, 'kalimba', fold('kalimba', n.m + 12), 0, vel * bells, fx, line[side])});
  const e = best.out.at(-1); sung[side] = e.m;
  // the players whose tunes would be a crowd under it step back, and return as it ends
  for (const k of ['b', 'q']) if (!gone.has(k)) {fade(k, .25, b.t, .08); fade(k, 1, e.t + e.d, .3)}
}
const go = () => sfxOn && wake() && ctx.state !== 'closed' && !!song && !!tape, now = () => ctx.currentTime;
const tap = (t, vel, m = 67) => note(t, 'block', m, 0, vel, fx), breath = (t, m, vel) => note(t, 'shush', m, 0, vel, fx);
const join = () => {came = Math.min(7, came + 1); cameBar = half >> 1};
const over = t => {if (show && t < show.end) {const b = Math.max(t, show.t); cut(show.list, b); nextT = Math.max(b, now() + .03); runs = []; half = 0; show = null; level(b); chunk()}};   // a move while the band is still taking its bow: on with it
export function setScene(s) {scene = s; if (s === 'home') {came = 0; drums = false; known = false; gone.clear()}}
// the hand on the wood: at once, and never a tune
export function pick() {if (go()) tap(now(), .16, 74)}
export function hold() {if (!go()) return; breath(now(), near(chord(now()), 84), .3); drag.on = true; drag.v = 0; drag.t = 0}
const drag = {on: false, v: 0, t: 0, m: 84};
export function slide(speed, dir = 0) {   // px per ms of the finger; dir +1 up the board, -1 down
  drag.v += (Math.min(1, speed / 1.4) - drag.v) * .35; if (!drag.on || !ctx || drag.v < .12 || !go()) return; const t = now(); if (t < drag.t) return;
  drag.m = Math.max(77, Math.min(94, near(chord(t), drag.m + (dir || 1) * 3))); breath(t, drag.m, .1 + .22 * drag.v); drag.t = t + beat(t).s16 * 2;
}
export function slideEnd() {drag.on = false; drag.v = 0}
export function brush(dur = .25) {if (!go()) return; const c = chord(now()); breath(now(), near(c, 86), .22); if (dur > .3) breath(now() + .1, near(c, 80), .16)}
export function back() {if (go()) tap(now(), .12, 62)}
// set down: wood on felt as it lands, and on the next beat its side's phrase. White's brings the next player in
export function down(dark = false, delay = 0) {
  if (!go()) return; const at = now() + delay; tap(at, .3, dark ? 57 : 64); over(at); const b = beat(at + .01);
  if (dark) say('b', ['b0', 'b1'], song.reply ?? (song.id === 'gate' ? 'horn' : ['clarinet', 'cello', 'piano'][song.v % 3]), .4, b);
  else {join(); say('w', ['w0', 'w1', 'w2'], song.line[(came >> 1) % song.line.length], .56, b, {bells: .3})}
}
// a piece taken: wood on wood as it is struck, and the player it was says goodbye, then leaves the band. One of yours
// taken: a low string says so
export function kick(delay = 0, piece = '') {
  if (!go()) return; const t = now() + delay, b = beat(t + .01); tap(t, .75, 79); breath(t + .08, 82, .22); breath(t + .26, 77, .14);
  const mine = /[RNBQ*@]/.test(piece), k = piece && !mine ? piece : ''; if (mine) {say('b', ['l'], song.reply ?? 'cello', .5, b); return}
  const who = song.black[k || ORDER[(came + songId | 0) % 4]] ?? 'marimba'; say('w', ['t0', 't1'], who === 'bass' ? 'cello' : who, .55, b);
}
// a block bursting up: the ground shakes at once; on the beat the drums are in, and a climb with them
export function rise() {if (!go()) return; note(now(), 'far', BAND.far[0][0], 0, .8, fx); const b = beat(now() + .02); for (const [s, d, v] of [[0, 'tom', .6], [2, 'tak', .3], [3, 'tak', .4]]) note(b.t + s * b.s16, d, BAND[d][0][0], 0, v, fx); say('w', ['r'], 'horn', .4, b); join()}
// the pawn spinning into the red queen: a run up the chord from the beat, and the band under the note it lands on
export function promote() {
  if (!go()) return; over(now()); const b = beat(now() + .02), ns = unpack(phrases(song, 'c')[b.k] ?? ''); cut(line.w, b.t); cut(line.b, b.t);
  for (const [s, m, l] of ns) {const t = b.t + s * b.s16, p = m + song.key; if (s < 4) note(t, song.answer ? 'piano' : 'harp', p, 0, .3 + s * .06, fx, line.w); else {note(t, m > 82 ? 'box' : 'piano', fold(m > 82 ? 'box' : 'piano', p), 0, m > 82 ? .7 : .4, fx, line.w); note(t, song.answer ? 'horn' : 'strings', fold(song.answer ? 'horn' : 'strings', p), l * b.s16, .22, fx, line.w)}}
  note(b.t + 4 * b.s16, 'dum', BAND.dum[0][0], 0, .6, fx); came = Math.max(came, 4); cameBar = half >> 1;
}
// The show: what the band stops for, on the beat; when it is over the song starts again from its first bar
function stage(len, free, from = now() + .05) {
  const b = beat(from); cut(band, b.t); cut(line.w, b.t); cut(line.b, b.t); mus.gain.cancelScheduledValues(now()); runs = runs.filter(r => r.t < b.t); show = {t: b.t, list: [], free: b.t + free * b.s16, end: b.t + len * b.s16}; nextT = show.end; half = 0; came = 0; level(); return b;
}
const CAST = {hometown: ['trumpet', 'flute'], home: ['flute', 'piano'], market: ['accordion', 'marimba'], windmill: ['clarinet', 'accordion'], pier: ['ocarina', 'accordion'], bakery: ['clarinet', 'marimba'], lantern: ['fiddle', 'kalimba'], well: ['harp', 'fiddle'], air: ['fiddle', 'harp'], lane: ['fiddle', 'accordion'], hearth: ['guitar', 'fiddle'], gate: ['fiddle', 'horn'], box: ['guitar', 'box']};
let turn = 0;
export const fanfares = FANFARES.map(f => ({name: f.name, of: f.of}));
const mine = which => {const own = FANFARES.filter(f => f.of === song.id); return FANFARES[which] ?? own[turn % own.length] ?? FANFARES[0]};
// a fanfare from its first beat, whole or only as far as a moment in it
function win(F, b, till = 1e9) {
  const [a, c] = CAST[F.of], L = show.list, k = song.key, at = x => b.t + x * b.s16, sec = l => l * b.s16, up2 = s => unpack(s).filter(n => n[0] < till);
  // each voice moved whole, never note by note, so a climb still climbs on a player whose top it goes past
  const fit = (ins, s) => {const ms = unpack(s).map(n => n[1] + k), hi = Math.max(...ms), lo = Math.min(...ms), [, , a, z] = DESK[ins]; let o = 0; while (hi + o > z) o -= 12; while (lo + o < a && hi + o + 12 <= z) o += 12; return o}, oa = fit(a, F.tune), oc = fit(c, F.two);
  for (const [x, m, l] of up2(F.tune)) {note(at(x), a, fold(a, m + k + oa), sec(l), .72, fx, L); if (a !== 'box') note(at(x), 'kalimba', fold('kalimba', m + k), 0, .2, fx, L)}
  for (const [x, m, l] of up2(F.two)) note(at(x), c, fold(c, m + k + oc), sec(l), .36, fx, L);
  const low = song.low ?? 'bass', up = song.answer ? 'piano' : 'harp';
  for (const [x, m, l] of up2(F.chord)) note(at(x), m < 50 ? low : up, fold(m < 50 ? low : up, m + k), m < 50 ? sec(l) : 0, m < 50 ? .5 : .3, fx, L);
  F.ch.forEach(([x]) => {if (x >= till) return; note(at(x), 'dum', BAND.dum[0][0], 0, x === F.home ? .7 : .4, fx, L); if (x < F.home) note(at(x + 2), 'tak', BAND.tak[0][0], 0, .25, fx, L); else note(at(x), 'jingle', BAND.jingle[0][0], 0, .3, fx, L)});
  if (till < F.home) return; const top = F.ch.at(-1)[1].map(p => p + k), glint = []; for (let m = 79; m < 104 && glint.length < 6; m++) if (top.some(p => ((m - p) % 12 + 12) % 12 === 0)) glint.push(m); glint.forEach((m, i) => note(at(F.home + 2 + i), 'box', fold('box', m), 0, .34 - i * .03, fx, L));
}
export function fanfare(which) {if (!go()) return; const F = mine(which); turn++; win(F, stage(F.len + 4, F.home + 4))}
// She stands on a guarded red square (Marcos, 25 Dec: "start sort of hint of win fanfare and then black takes and
// wawawauu"): the first two beats of the fanfare she thinks she has won. Returns the ms until the beat it breaks off on
export function almost() {if (!go()) return 0; const b = stage(28, 28); win(mine(), b, 8); return (b.t + 8 * b.s16 - now()) * 1000}
// black lands on her, and from the next beat a muted trombone: three short steps down and one long one that sags
export function wah(delay = 0) {
  if (!go()) return; const t = now() + delay; if (show) cut(show.list, t); tap(t, .8, 79); breath(t + .08, 82, .22); const b = stage(26, 18, t + .1), L = show.list;
  [[0, 2, 62], [2, 2, 61], [4, 2, 60], [6, 9, 59]].forEach(([x, l, m]) => plunger(b.t + x * b.s16, m + song.key, l * b.s16 * (l > 2 ? 1 : .86), l > 2, L));
  for (const [x, m] of [[6, 47], [6, 40]]) note(b.t + x * b.s16, 'bass', fold('bass', m + song.key), 0, .4, fx, L); note(b.t + 15 * b.s16, 'dum', BAND.dum[0][0], 0, .5, fx, L);
}
// a horn with a hand over its bell: it opens and closes on each note, wa; the long one wobbles and slides away
function plunger(t, m, dur, long, list) {
  const zs = BAND.horn; let z = zs[0]; for (const q of zs) if (Math.abs(q[0] - m) < Math.abs(z[0] - m)) z = q; if (!tape) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), r = 2 ** ((m - z[0]) / 12), N = 48; s.buffer = tape; s.loop = true; s.loopStart = tapeAt + z[3]; s.loopEnd = tapeAt + z[4];
  s.playbackRate.setValueAtTime(r, t); f.type = 'lowpass'; f.Q.value = 3.2; f.frequency.setValueAtTime(380, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.15, t + .035);
  if (long) {s.playbackRate.setValueCurveAtTime(Float32Array.from({length: N}, (_, i) => {const x = i / (N - 1); return r * 2 ** ((Math.sin(x * dur * 2 * Math.PI * 4.6) * .38 * Math.min(1, x * 3) - 2.2 * Math.max(0, x - .55) ** 1.5 / .3) / 12)}), t, dur);
    f.frequency.setValueCurveAtTime(Float32Array.from({length: N}, (_, i) => {const x = i / (N - 1); return 420 + 1300 * (.5 - .5 * Math.cos(x * dur * 2 * Math.PI * 2.3)) * (1 - x * .7)}), t + .001, dur)}
  else {f.frequency.exponentialRampToValueAtTime(1700, t + dur * .45); f.frequency.exponentialRampToValueAtTime(420, t + dur)}
  g.gain.setTargetAtTime(0, t + dur - .06, long ? .12 : .035); s.connect(f).connect(g).connect(fx); s.start(t, tapeAt + z[1]); s.stop(t + dur + .6); s.onended = () => g.disconnect(); list.push({t, s, g, m, end: t + dur}); log.push(['horn', m, t, dur, 1, fx]);
}
// no way on: a sigh on the beat, in the song's own voice over its minor chord, and the band goes quiet with it
const FALL = [[74, 72, 70, 67], [75, 74, 70, 67], [79, 75, 74, 67]], GAIT = {12: [4, 4, 4, 8], 16: [4, 2, 2, 8]};
export function resign() {
  if (!go()) return; const g = GAIT[song.bar], b = stage(24, 12), k = song.key, L = show.list, f = FALL[(songId | 0) % 3], who = song.tune === 'box' || song.tune === 'marimba' ? song.reply ?? 'cello' : song.tune; let x = 0;
  g.forEach((n, i) => {const last = i === 3; note(b.t + x * b.s16, who, fold(who, f[i] + k), n * b.s16 * (last ? 1.4 : 1), .42, fx, L); if (last) for (const m of [43, 50, 58]) note(b.t + x * b.s16, 'piano', m + k, 0, .24, fx, L); x += n});
  note(b.t, 'far', BAND.far[0][0], 0, .3, fx, L);
}
// a run of plucks up the chord from the beat
function run(ins, from, n, vel) {const b = beat(now() + .02), c = chord(b.t + .05); let m = near(c, from), i = 0; for (let y = m; i < n && y < 104; y++) if (c.some(p => ((y - p) % 12 + 12) % 12 === 0)) {note(b.t + i * b.s16 / 2, ins, fold(ins, y), 0, vel * (1 - i * .04), fx, line.w); i++}}
export function gather() {if (!go()) return; over(now()); sung.w = 74; sung.b = 58; run(song.answer ? 'bells' : 'harp', song.answer ? 74 : 55, 8, .34)}
export function undo() {if (!go()) return; over(now()); tap(now(), .2, 62); cut(line.b, now()); say('w', ['u'], song.line[0], .42, beat(now() + .02))}
export function eva() {if (go()) run('kalimba', 72, 6, .3)}
export function fly() {if (!go()) return; const c = chord(now()); [72, 77, 84].forEach((m, i) => breath(now() + i * .08, near(c, m), .24 - i * .03))}
// the keys: a note or two of the chord as the finger lands, up to open or turn on, down to close or turn off
// lift: scale steps up. A set's fold key lifts its jingle a step for each set above it, so the box climbs as it goes
// down, Grandmaster high (Marcos, 21 Dec: "have it up a tune the lower it gets so the grandmasters sound like going up")
export function key(kind = 'tap', lift = 0) {
  if (!go()) return; const t = now(), c = chord(t), ts = []; for (let m = 72 + lift; m < 100 && ts.length < 5; m++) if (c.some(p => ((m - p) % 12 + 12) % 12 === 0)) ts.push(m);
  ({open: [0, 1, 2], close: [2, 1, 0], on: [1, 3], off: [3, 1], tap: [1], lang: [0, 2, 4, 3], nope: [1, 0]}[kind] ?? [1]).forEach((i, n) => note(t + n * .085, 'kalimba', ts[i] ?? ts[0], 0, .28, fx));
}
export function clock() {if (go()) note(now(), 'clock', 60, 0, 1.5, fx)}   // the chess clock's button: at once, as the hand hits it (Marcos, 20 Dec)
// the moves copied (Marcos, 25 Dec: "Have a cute thtcha sound when the movelist gets copied"): a flick of the shaker, then the
// "tcha", the shaker's long side with a tap on the drum's rim and a sprinkle of bells. No note in it, as with all you touch
export function tcha() {if (!go()) return; const t = now(); for (const [k, at, v] of [['seed2', 0, .65], ['seed', .075, 1.15], ['ka', .075, .2], ['jingle', .08, .2]]) note(t + at, k, BAND[k][0][0], 0, v, fx)}
// the reset slider's notches, a step up the chord each, and its slam
export function notch(i) {if (go()) note(now(), 'pizz', near(chord(now()), 60 + i * 5), 0, .4, fx)}
export function slam() {if (!go()) return; const c = chord(now()); note(now(), 'dum', BAND.dum[0][0], 0, .7, fx); for (const m of [55, 60, 64]) note(now(), 'guitar', near(c, m), 0, .22, fx)}
export const bench = () => ({song: song?.id, id: songId, key: song?.key, lead: song?.tune, hand: song?.hand, came, play: song ? queue().slice(0, came) : [], gone: [...gone], black: [...black], drums, tense, queen, tape: !!tape, bar: bars(), show: !!show, log: log.splice(0), runs, mus, fx, beat: ctx && song ? beat(ctx.currentTime) : null, now: ctx?.currentTime, line: line.w.length + line.b.length, bus: fx});   // for the tests
