// Red Queen's music and sounds. The song is a recording; the phone only presses play.
//
// Marcos, 25 Dec: "Why does it brake when you put it in game?", and of a finished song with a key for each piece: "See the
// difference. That's the approach, redo the engine". The engine before this one built every song live out of short bent notes
// and picked what each move sang by rule; it is gone. Now:
//   - a song is written by hand and recorded whole, few playing and then the band up (scripts/red-queen/music/score.mjs,
//     press.mjs). Here it is two files played together, round and round: the band, and the singers over it.
//   - every piece has a short part of its own over each chord, recorded: a move brings it in at the next half bar, it sings it
//     over the band and leaves. The singers rest meanwhile, and only one piece sings at a time, so there is never more than one
//     melody (Marcos, 26 Dec: "Piece melodies cannot linger, they enter, they sing their part and they leave, all instruments within a
//     song have to be able to play together nicely"). Nothing is chosen or made up while you play.
//   - black is not in the band. While it threatens the pawn or the red queen its own low line lies under the song, and the song
//     steps back; the threat gone, it is cozy again.
//   - a capture brings a bar of hand drums; a won puzzle has its song's own ending.
// What you touch (wood on felt, a shush, a key) answers at once, from songs/band.mp3. Change the music there, never here.
import {BAND, CLICK} from './songs/band.js';
import {SONGS} from './songs/index.js';
const P = k => {try {return localStorage.getItem(k) !== 'off'} catch {return true}};
const KS = 'red-queen-sound', KM = 'red-queen-music';
let sfxOn = P(KS), musOn = P(KM);
export const soundOn = () => sfxOn, musicOn = () => musOn;
export function setSound(v) {sfxOn = v; try {localStorage.setItem(KS, v ? 'on' : 'off')} catch {} if (v) wake()}
export function setMusic(v) {musOn = v; try {localStorage.setItem(KM, v ? 'on' : 'off')} catch {} if (wake()) level()}
const LEVEL = {music: .85, fx: .8};
// the music lowered under a game that wants the room for its own sounds (Marcos, 20 Dec): Red Queen's board plays it at 60%
let duckBy = 1;
const level = (t = ctx.currentTime) => mus.gain.setTargetAtTime(musOn ? LEVEL.music * duckBy : 0, t, .15);
export function duck(k = 1) {duckBy = k; if (ctx) level()}

// ---- the speaker --------------------------------------------------------------------------------------------------
// one room for everyone, made once: a wooden hall a second long, its sound darker as it dies
function room() {
  const R = ctx.sampleRate, n = R * 1.25 | 0, b = ctx.createBuffer(2, n, R);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c); let y = 0, e = 0, s = 77 + c * 1313; const rnd = () => (s = s * 16807 % 2147483647) / 1073741823.5 - 1;
    for (const [t, g] of [[.011, .5], [.019, .4], [.027, .34], [.038, .26], [.053, .2]]) d[(t * (c ? 1.13 : 1)) * R | 0] = g * (c ? -1 : 1);
    for (let i = .012 * R | 0; i < n; i++) {const t = i / R; y += (rnd() - y) * (.12 + .5 * Math.exp(-t * 5)); d[i] += y * Math.exp(-t * 5.2) * Math.min(1, (t - .012) / .03) * .11; e += d[i] * d[i]}
    e = Math.sqrt(e); for (let i = 0; i < n; i++) d[i] *= .62 / e;
  }
  return b;
}
let ctx = null, mus = null, bed = null, solo = null, fx = null, tape = null, tapeAt = 0, asked = null;
// a file opened away from the screen's work, at 32 kHz so it stays small. Each phone's decoder adds its own little silence at the
// front: the click on every one of them says where it really starts
function open(name) {
  return fetch(new URL('songs/' + name, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => {
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; let o; try {o = new O(1, 1, 32000)} catch {o = new O(1, 1, 44100)}
    return new Promise((y, n) => {const p = o.decodeAudioData(b, y, n); p?.then?.(y, n)});
  }).then(b => {const d = b.getChannelData(0); let i = 0; while (i < b.sampleRate * .3 && Math.abs(d[i]) < .35) i++; return {b, at: i / b.sampleRate - CLICK}});
}
const load = () => asked ??= open('band.mp3').then(o => {tape = o.b; tapeAt = o.at}).catch(() => {asked = null});
const later = f => window.requestIdleCallback ? requestIdleCallback(f, {timeout: 2500}) : setTimeout(f, 600);
if (window.__rqIn) later(load); else document.addEventListener('rq-reveal', () => later(load), {once: true});
function wake(gesture) {
  if (!sfxOn && !musOn) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC({latencyHint: 'balanced'}); load();
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .16; lim.connect(ctx.destination);
      mus = ctx.createGain(); mus.gain.value = musOn ? LEVEL.music * duckBy : 0; mus.connect(lim); bed = ctx.createGain(); bed.connect(mus); solo = ctx.createGain(); solo.connect(bed); fx = ctx.createGain(); fx.gain.value = LEVEL.fx; fx.connect(lim);
      const hall = ctx.createConvolver(), wet = ctx.createGain(); hall.normalize = false; hall.buffer = room(); wet.gain.value = .13; fx.connect(hall); hall.connect(wet).connect(lim);   // the songs bring their own room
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

const log = [], pans = new Map();
const desk = (p, bus) => {const k = p + (bus === fx ? 'f' : 'm'); if (!p || !ctx.createStereoPanner) return bus; let n = pans.get(k); if (!n) {n = ctx.createStereoPanner(); n.pan.value = p; n.connect(bus); pans.set(k, n)} return n};
// a stretch of a recording: a source and a gain, no more. Kept in a list so it can be hushed
function strike(b, t, from, dur, vol, out, list, tag) {
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(out); s.start(t, Math.max(0, from), dur); s.onended = () => {g.disconnect(); const i = list.indexOf(o); if (i >= 0) list.splice(i, 1)};
  const o = {t, s, g, end: t + dur, tag}; list.push(o); log.push([tag, t, vol, dur]); if (log.length > 400) log.splice(0, 200); return o;
}
// what is still to come from a time on is taken back; what sounds then dies away
function hush(list, t, c = .08) {for (const o of [...list]) {if (o.t >= t - .004) {o.s.onended = null; try {o.s.stop()} catch {} o.g.disconnect(); list.splice(list.indexOf(o), 1)} else if (o.end > t) {o.g.gain.setTargetAtTime(0, t, c); try {o.s.stop(t + c * 6)} catch {}}}}
// one of the small sounds, from the tape
const HEARD = {kalimba: [.75, -.3], marimba: [.95, .3], seed: [1, -.45], seed2: [1, -.45], jingle: [1, .4], tak: [1, -.12], ka: [1, -.2]}, loose = [];
function note(t, ins, m, vel) {
  if (!tape) return; const zs = BAND[ins]; let z = zs[0]; for (const q of zs) if (Math.abs(q[0] - m) < Math.abs(z[0] - m)) z = q; t = Math.max(t, ctx.currentTime);
  const o = strike(tape, t, tapeAt + z[1], z[2], vel * (HEARD[ins]?.[0] ?? 1), desk(HEARD[ins]?.[1] ?? 0, fx), loose, ins); if (m) o.s.playbackRate.value = 2 ** ((m - z[0]) / 12);
}

// ---- the song -----------------------------------------------------------------------------------------------------
// Kinder has eight, seven that go round and one for the end ("Let's do just 8"). Until the other sets have theirs they borrow them, each
// starting from another
const FINAL = SONGS.findIndex(s => s.last), DAY = SONGS.length - 1;
function cast(i, last) {
  if (i == null || i < 0) return 0; if (i >= 1000) return (i - 1000) % DAY; const set = i / 20 | 0, n = i % 20;
  if (last || n === 19 || (!set && n === 14)) return FINAL;   // "15 will be the end of the set kinda song": Kinder's fifteenth has it too, while we try them
  return ((!set && n > 14 ? n - 1 : n) + set * 4) % DAY;
}
// song: what plays, with its two recordings open. zero: the moment its first bar began. next: when it comes round
let song = null, songId = null, wanted = -1, pending = null, zero = 0, next = 0, scene = 'home', show = null, tense = false, scareTo = 0, dark = null, darkTo = 0;
const PARTS = ['.mp3', '-l.mp3', '-p.mp3'], main = [], said = [], low = [], ready = new Map();
const fetchSong = k => {   // open two at the most: this one and the next asked for
  if (!ready.has(k)) {const S = SONGS[k], p = Promise.all(PARTS.map(f => open(S.id + f))).then(([a, l, b]) => ({...S, k, whole: a.b, at: a.at, sung: l.b, sat: l.at, tunes: b.b, tat: b.at})); p.catch(() => ready.delete(k)); ready.set(k, p)}
  for (const q of ready.keys()) if (ready.size > 2 && q !== k && q !== wanted) ready.delete(q);
  return ready.get(k);
};
const want = (k, then) => {wanted = k; if (song?.k === k) {pending = null; then?.(); return} fetchSong(k).then(S => {if (wanted === k) {pending = S; S.then = then; pump()}}, () => {})};
export function setSong(i, last = false) {
  if (i === songId) return; songId = i; want(cast(i, last));
  const n = cast(i + 1); if (i >= 0 && n !== wanted) later(() => {if (songId === i) for (const f of PARTS) fetch(new URL('songs/' + SONGS[n].id + f, import.meta.url)).then(r => r.arrayBuffer()).catch(() => {})});   // the next one is on the phone before it is asked for
}
export const songs = SONGS.map(s => [s.id, s.name, 'kinder']);   // the bench plays them by name
export function listen(id) {songId = 'bench'; wake(); want(SONGS.findIndex(s => s.id === id))}
const unit = () => song.unit * song.e, beatLen = () => song.beat * song.e;
// once round, from its first bar: the band and the singers, to the sample together
function round(t) {strike(song.whole, t, song.at + song.from[0], song.len + 2.3, 1, bed, main, song.id); strike(song.sung, t, song.sat + .5, song.len + 2.3, 1, solo, main, 'singers')}
// who has the tune: from a to b a piece, and then the singers again
let part = null;
function yields(a, b) {solo.gain.cancelScheduledValues(a - .01); solo.gain.setTargetAtTime(0, a - .01, .045); solo.gain.setTargetAtTime(1, b, .09)}
function clear(t) {hush(said, t, .06); part = null; solo.gain.cancelScheduledValues(t); solo.gain.setTargetAtTime(1, t, .09)}
function from(t) {   // the song from its first bar
  hush(main, t, .1); clear(t); hush(low, t); zero = t; next = t + song.len; dark = null;
  round(t); bed.gain.cancelScheduledValues(t); bed.gain.setTargetAtTime(tense ? .55 : 1, t, .03);
}
function pump() {
  if (!ctx || ctx.state !== 'running') return; const now = ctx.currentTime;
  if (show && now >= show.end) show = null;
  if (pending && (!show || now >= show.free)) {const t = song ? beat(now + .05) : now + .06, S = pending; pending = null; if (show) {hush(show.list, t, .15); show = null} song = S; from(t); S.then?.()}
  if (!song) return;
  if (now > next + .5) return from(now + .06);   // the page was away: on from the first bar, no catching up
  if (now > next - 1.2) {round(next); zero = next; next += song.len}   // round again, the last ring still in the air
  threat(now);
}
const beat = t => {if (!song) return t; const b = beatLen(); return zero + Math.ceil((t - zero) / b - .001) * b};
// where a moment is in the song, in units (the half bars a tune can come in on), counted on through its rounds
const turn = n => {const N = song.chords.length; return ((n % N) + N) % N};
const CH = {C: [0, 4, 7], F: [5, 9, 0], G: [7, 11, 2], Am: [9, 0, 4], Dm: [2, 5, 9], Em: [4, 7, 11]};
const chord = t => {if (!song) return [0, 4, 7]; return CH[song.names[song.chords[turn(Math.floor((t - zero) / unit() + .02))]]].map(p => p + song.key)};
const near = (c, m) => {for (let d = 0; d < 7; d++) for (const x of [m + d, m - d]) if (c.some(p => ((x - p) % 12 + 12) % 12 === 0)) return x; return m};
// one step of a part (0 in, last out) at a place in the song, over the chord it has there
const cell = (who, n, step, vol, list, bus) => strike(song.tunes, zero + n * unit(), song.tat + .5 + song.where[who][song.chords[turn(n)]][step] * song.step, song.step - .02, vol, bus, list, who);
// A piece comes in at the next half bar (the next bar in a waltz), sings its part and leaves. Another one moved takes over from it there; the same one
// moved again starts its part again. The singers come back at the bar after it
const WHO = {r: 'rook', n: 'knight', b: 'bishop', q: 'queen', k: 'rook', p: 'pawn'}, SIDE = {pawn: .35, knight: .3, bishop: -.35, rook: -.2, queen: .15}, kind = c => /[rnbqk]/i.test(c || '') ? c.toLowerCase() : c === '@' ? 'q' : 'p';
function say(who, t) {
  if (!musOn || !song || show) return; const n = Math.ceil((t + .03 - zero) / unit() - .001), a = zero + n * unit(), per = song.m / song.unit, end = n + song.steps;
  hush(said, a, .05); for (let i = 0; i < song.steps; i++) cell(who, n + i, i, Math.min(1.5, Math.max(.85, song.loud[turn(n + i)])) * (i ? 1 : 1.15), said, desk(SIDE[who], mus));   // it comes in a little louder
  const b = zero + Math.ceil(end / per) * per * unit(); yields(a, b); part = {who, a, b: zero + end * unit()};
}
// black after the pawn or the red queen: its own low line for as long as it stands, and the song a step back
function threat(now) {
  const on = (tense || now < scareTo) && !show && musOn; if (!on) {if (dark != null) {const t = beat(now + .02); hush(low, t, .12); bed.gain.setTargetAtTime(1, t, .3); dark = null} return}
  if (dark == null) {dark = Math.ceil((now + .03 - zero) / unit() - .001); bed.gain.setTargetAtTime(.55, zero + dark * unit(), .12)}
  while (zero + dark * unit() < now + .5) {cell('threat', dark, 0, 1.25, low, mus); dark++}
}
export function mood({tense: t = false, queen: q = false} = {}) {tense = !!t && !q}
export function table() {}   // who is on the board no longer changes the band
const go = () => sfxOn && wake() && ctx.state !== 'closed' && !!tape, now = () => ctx.currentTime;
const tap = (t, vel, m = 67) => note(t, 'block', m, vel), breath = (t, m, vel) => note(t, 'shush', m, vel);
// hand drums from the next beat to the end of the bar after it: [eighth in the bar, drum, how hard]
const DRUMS = {8: [[0, 'dum', .9], [2, 'tak', .5], [3, 'ka', .3], [4, 'tom', .6], [5, 'seed', .3], [6, 'tak', .5], [7, 'ka', .35]], 3: [[0, 'dum', .9], [2, 'ka', .35], [3, 'tak', .55], [5, 'ka', .35]], 2: [[0, 'dum', .8], [2, 'tak', .45], [4, 'tak', .4], [5, 'ka', .25]]};
function drums(t, bars = 1, k = 1) {
  if (!song || show) return t; const b = beat(t), e = song.e, x0 = Math.round((b - zero) / e), stop = (Math.floor(x0 / song.m) + bars) * song.m, P = DRUMS[song.m === 8 ? 8 : song.beat];
  for (let x = x0; x < stop; x++) for (const [at, d, v] of P) if (((x % song.m) + song.m) % song.m === at) note(b + (x - x0) * e, d, 0, v * k); note(b, 'jingle', 0, .4 * k); return b;
}

// ---- the show: a puzzle won or lost ------------------------------------------------------------------------------
// The song stops on the beat, its own ending plays, and then it starts again from its first bar
function stage(len, free, t = now() + .04) {
  const b = beat(t), list = []; hush(main, b, .05); clear(b); hush(low, b, .05); hush(loose, b, .05); dark = null; show = {t: b, list, free: b + free, end: b + len};
  zero = b + len; next = zero + song.len; round(zero); bed.gain.cancelScheduledValues(b); bed.gain.setTargetAtTime(1, b + .3, .05); return b;
}
const over = t => {if (show && t < show.end) {const b = Math.max(t, now() + .03); hush(show.list, b, .1); show = null; from(b)}};   // a move while the band is still taking its bow: on with it
export const fanfares = SONGS.map(s => ({name: 'Ending', of: s.id}));
const win = (till = 0) => {const b = stage(song.win + 1.6, song.win * .75); strike(song.whole, b, song.at + song.from[1], till || song.win + 2, 1.15, fx, show.list, 'win'); return b};
export function fanfare(which) {if (!go()) return; if (SONGS[which] && song?.k !== which) {songId = 'bench'; return want(which, () => win())} if (song) win()}
// She stands on a guarded red square (Marcos, 25 Dec: "start sort of hint of win fanfare and then black takes and
// wawawauu"): the first beats of the ending she thinks she has. Returns the ms until the beat it breaks off on
export function almost() {if (!go() || !song) return 0; const d = Math.max(2, Math.round(1.1 / beatLen())) * beatLen(), b = win(d + .1); return (b + d - now()) * 1000}
// black lands on her, and from the next beat a muted horn: three short steps down and one long one that sags
export function wah(delay = 0) {
  if (!go()) return; const t = now() + delay; tap(t, .8, 79); breath(t + .08, 82, .22); if (!song) return; if (show) hush(show.list, t, .05); show = null; const s = .16, b = stage(27 * s, 18 * s, t + .1), L = show.list;
  [[0, 2, 62], [2, 2, 61], [4, 2, 60], [6, 9, 59]].forEach(([x, l, m]) => plunger(b + x * s, m + song.key % 6, l * s * (l > 2 ? 1 : .86), l > 2, L)); note(b + 15 * s, 'dum', 0, .5);
}
// a horn with a hand over its bell: it opens and closes on each note, wa; the long one wobbles and slides away
function plunger(t, m, dur, long, list) {
  const zs = BAND.horn; let z = zs[0]; for (const q of zs) if (Math.abs(q[0] - m) < Math.abs(z[0] - m)) z = q; if (!tape) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), r = 2 ** ((m - z[0]) / 12), N = 48; s.buffer = tape; s.loop = true; s.loopStart = tapeAt + z[3]; s.loopEnd = tapeAt + z[4];
  s.playbackRate.setValueAtTime(r, t); f.type = 'lowpass'; f.Q.value = 3.2; f.frequency.setValueAtTime(380, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.15, t + .035);
  if (long) {s.playbackRate.setValueCurveAtTime(Float32Array.from({length: N}, (_, i) => {const x = i / (N - 1); return r * 2 ** ((Math.sin(x * dur * 2 * Math.PI * 4.6) * .38 * Math.min(1, x * 3) - 2.2 * Math.max(0, x - .55) ** 1.5 / .3) / 12)}), t, dur);
    f.frequency.setValueCurveAtTime(Float32Array.from({length: N}, (_, i) => {const x = i / (N - 1); return 420 + 1300 * (.5 - .5 * Math.cos(x * dur * 2 * Math.PI * 2.3)) * (1 - x * .7)}), t + .001, dur)}
  else {f.frequency.exponentialRampToValueAtTime(1700, t + dur * .45); f.frequency.exponentialRampToValueAtTime(420, t + dur)}
  g.gain.setTargetAtTime(0, t + dur - .06, long ? .12 : .035); s.connect(f).connect(g).connect(fx); s.start(t, tapeAt + z[1]); s.stop(t + dur + .6); s.onended = () => g.disconnect(); list.push({t, s, g, m, end: t + dur}); log.push(['horn', t]);
}
// no way on: the song's own sigh, two bars, and it starts again
export function resign() {if (!go() || !song || show) return; const len = song.fail, b = stage(len, len * .6); strike(song.whole, b, song.at + song.from[2], len, 1, fx, show.list, 'sigh')}

// ---- the hand and the board ---------------------------------------------------------------------------------------
export function setScene(s) {scene = s; if (s === 'home') {tense = false; scareTo = 0}}
// the hand on the wood: at once, and never a tune
export function pick() {if (go()) tap(now(), .16, 74)}
export function hold() {if (!go()) return; breath(now(), near(chord(now()), 84), .3); drag.on = true; drag.v = 0; drag.t = 0}
const drag = {on: false, v: 0, t: 0, m: 84};
export function slide(speed, dir = 0) {   // px per ms of the finger; dir +1 up the board, -1 down
  drag.v += (Math.min(1, speed / 1.4) - drag.v) * .35; if (!drag.on || !ctx || drag.v < .12 || !go()) return; const t = now(); if (t < drag.t) return;
  drag.m = Math.max(77, Math.min(94, near(chord(t), drag.m + (dir || 1) * 3))); breath(t, drag.m, .1 + .22 * drag.v); drag.t = t + (song ? song.e : .19);
}
export function slideEnd() {drag.on = false; drag.v = 0}
export function brush(dur = .25) {if (!go()) return; const c = chord(now()); breath(now(), near(c, 86), .22); if (dur > .3) breath(now() + .1, near(c, 80), .16)}
export function back() {if (go()) tap(now(), .12, 62)}
// set down: wood on felt as it lands, and at the next half bar the piece's own tune comes into the song. piece: the letter of
// what moved, as the board has it. scare: black now threatens the pawn or the red queen, and only then is it heard, low (Marcos,
// 25 Dec: "The scary song sounds when a black one is threatening the pawn or queen. Not any piece"); any other move of black's is one small pluck
export function down(dark = false, delay = 0, piece = '', scare = false) {
  if (!go()) return; const at = now() + delay; tap(at, .3, dark ? 57 : 64); over(at); if (!song) return;
  if (dark && scare) {scareTo = at + 2 * unit(); return threat(now())}
  if (dark) {const b = beat(at + .01); return note(b, 'kalimba', near(chord(b + .05), 79), .4)}
  say(WHO[kind(piece)], at);
}
// a piece taken: wood on wood as it is struck, and on the beat a bar of hand drums. One of yours taken: two soft beats, no
// lament, it isn't the pawn. duel: two people at the big board, where every capture is somebody's win
export function kick(delay = 0, piece = '', duel = false) {
  if (!go()) return; const t = now() + delay; tap(t, .75, 79); breath(t + .08, 82, .22); breath(t + .26, 77, .14); if (!song || show) return;
  if (!duel && /[RNBQ*@]/.test(piece)) {const b = beat(t + .01); note(b, 'dum', 0, .7); note(b + beatLen(), 'dum', 0, .45)} else drums(t + .01);
}
// a block bursting up: the ground shakes at once, and the drums are in on the beat
export function rise() {if (!go()) return; note(now(), 'far', 0, .8); drums(now() + .02, 1, .9)}
// the pawn spinning into the red queen: a run up the chord from the beat, and then her own tune
export function promote() {if (!go()) return; over(now()); run('kalimba', 74, 8, .5); if (song) {note(beat(now() + .02) + beatLen(), 'dum', 0, .6); say('queen', now() + .02)}}
// a run of plucks up the chord from the beat
function run(ins, start, n, vel) {const b = beat(now() + .02), c = chord(b + .05), s = song ? song.e / 2 : .1; let i = 0; for (let y = near(c, start); i < n && y < 104; y++) if (c.some(p => ((y - p) % 12 + 12) % 12 === 0)) note(b + s * i++, ins, y, vel * (1 - i * .04))}
export function gather() {if (!go()) return; over(now()); if (song) clear(beat(now() + .02)); run('kalimba', 74, 8, .4)}
export function undo() {if (!go()) return; over(now()); tap(now(), .2, 62); if (song) clear(beat(now() + .02))}
export function eva() {if (go()) run('kalimba', 72, 6, .3)}
export function fly() {if (!go()) return; const c = chord(now()); [72, 77, 84].forEach((m, i) => breath(now() + i * .08, near(c, m), .24 - i * .03))}
// the keys: a note or two of the chord as the finger lands, up to open or turn on, down to close or turn off
// lift: scale steps up. A set's fold key lifts its jingle a step for each set above it, so the box climbs as it goes
// down, Grandmaster high (Marcos, 21 Dec: "have it up a tune the lower it gets so the grandmasters sound like going up")
export function key(kind = 'tap', lift = 0) {
  if (!go()) return; const t = now(), c = chord(t), ts = []; for (let m = 72 + lift; m < 100 && ts.length < 5; m++) if (c.some(p => ((m - p) % 12 + 12) % 12 === 0)) ts.push(m);
  ({open: [0, 1, 2], close: [2, 1, 0], on: [1, 3], off: [3, 1], tap: [1], lang: [0, 2, 4, 3], nope: [1, 0]}[kind] ?? [1]).forEach((i, n) => note(t + n * .085, 'kalimba', ts[i] ?? ts[0], .28));
}
export function clock() {if (go()) note(now(), 'clock', 0, 1.5)}   // the chess clock's button: at once, as the hand hits it (Marcos, 20 Dec)
// the moves copied (Marcos, 25 Dec: "Have a cute thtcha sound when the movelist gets copied"): a flick of the shaker, then the
// "tcha", the shaker's long side with a tap on the drum's rim and a sprinkle of bells. No note in it, as with all you touch
export function tcha() {if (!go()) return; const t = now(); for (const [k, at, v] of [['seed2', 0, .65], ['seed', .075, 1.15], ['ka', .075, .2], ['jingle', .08, .2]]) note(t + at, k, 0, v)}
// the reset slider's notches, a step up the chord each, and its slam
export function notch(i) {if (go()) note(now(), 'marimba', near(chord(now()), 60 + i * 5), .5)}
export function slam() {if (!go()) return; const c = chord(now()); note(now(), 'dum', 0, .7); for (const m of [55, 60, 64]) note(now(), 'marimba', near(c, m), .4)}
export const bench = () => ({song: song?.id, id: songId, zero, unit: song ? unit() : 0, beat: song ? beatLen() : 0, len: song?.len, pos: song && ctx ? ctx.currentTime - zero : 0, tense, part: part && part.b > ctx.currentTime ? part.who : null, singers: solo?.gain.value, src: main.length + said.length + low.length, show: !!show, tape: !!tape, now: ctx?.currentTime, bus: mus, fx, log: log.splice(0)});   // for the tests
