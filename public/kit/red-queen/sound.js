// Red Queen's music and sounds. The song is a recording; the phone only presses play.
//
// A song belongs to a puzzle, and solving it is how it is played (Marcos, 26 Dec: "there's usually a set of moves that make the puzzle 3 stars, so we can
// predict which pieces are going to move first and after which. Use that logic to make up the song ... now split the melody apart and let the player
// try to play it while he solves it"). It is written by hand and recorded in scenes (scripts/red-queen/music/score.mjs, press.mjs):
//   - it opens on the band alone, waiting. Each move leads into the next scene at the next bar: the piece's instrument comes in with the notes that lead
//     to it, and the one that was singing lands on the new chord, steps down and is gone. The same piece moved again goes on to another melody.
//   - each piece keeps its own row of scenes. On the puzzle's best line they come in the order the song was written; in any other order "the song gets
//     mixed up, who knows it may even sound better by mistake".
//   - black answers with a low line under whatever is playing, not a dark one, and it stays while black threatens the pawn or the red queen.
//   - a block brings drums for a while; a capture, two bars of them. The pawn crowned is everyone at once. The red square is the song's happy ending.
// What you touch (wood on felt, a shush, a key) answers at once, from songs/band.mp3. Change the music there, never here.
import {BAND, CLICK} from './songs/band.js';
import {SONGS} from './songs/index.js';
const P = k => {try {return localStorage.getItem(k) !== 'off'} catch {return true}};
const KS = 'red-queen-sound', KM = 'red-queen-music';
let sfxOn = P(KS), musOn = P(KM);
export const soundOn = () => sfxOn, musicOn = () => musOn;
export function setSound(v) {sfxOn = v; try {localStorage.setItem(KS, v ? 'on' : 'off')} catch {} if (v) wake()}
export function setMusic(v) {musOn = v; try {localStorage.setItem(KM, v ? 'on' : 'off')} catch {} if (wake()) level()}
const LEVEL = {music: 1.15, fx: .8};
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
let ctx = null, mus = null, bed = null, fx = null, tape = null, tapeAt = 0, asked = null;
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
      mus = ctx.createGain(); mus.gain.value = musOn ? LEVEL.music * duckBy : 0; mus.connect(lim); bed = ctx.createGain(); bed.connect(mus); fx = ctx.createGain(); fx.gain.value = LEVEL.fx; fx.connect(lim);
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
// Four songs so far, for Kinder's 001 to 004 ("let's do 4 this time"). Until the others have theirs they borrow these in turn
const cast = i => i == null || i < 0 ? 0 : (i >= 1000 ? i - 1000 : i) % SONGS.length;
let song = null, songId = null, wanted = -1, pending = null, scene = 'home', show = null, tense = false, tour = true;
// what plays: scene n since t0, its pass, the one before it, and when it is over
let cur = null, bars = 0, cnt = {}, crowned = false, spun = false, past = [];
const owed = {low: 0, drums: []}, PARTS = ['.mp3', '-l.mp3'], main = [], ways = [], low = [], hits = [], ready = new Map();
const fetchSong = k => {
  if (!ready.has(k)) {const S = SONGS[k], p = Promise.all(PARTS.map(f => open(S.id + f))).then(([a, l]) => ({...S, k, band: a.b, bat: a.at + .5, solo: l.b, sat: l.at + .5})); p.catch(() => ready.delete(k)); ready.set(k, p)}
  for (const q of ready.keys()) if (q !== k && q !== wanted) ready.delete(q);   // the one asked for, no more: each is some 60 MB open
  return ready.get(k);
};
const want = (k, then) => {wanted = k; if (song?.k === k) {pending = null; then?.(song); return} fetchSong(k).then(S => {if (wanted === k) {pending = S; S.then = then; pump()}}, () => {})};
export function setSong(i) {
  if (i === songId) return; songId = i; const had = song; tour = i < 0; want(cast(i), S => {if (S === had && !tour) {forget(); if (ctx) enter('I', bar(ctx.currentTime + .05), 0)}});
  const n = cast(i + 1); if (i >= 0 && n !== wanted) later(() => {if (songId === i) for (const f of PARTS) fetch(new URL('songs/' + SONGS[n].id + f, import.meta.url)).then(r => r.arrayBuffer()).catch(() => {})});   // the next one is on the phone before it is asked for
}
export const songs = SONGS.map(s => [s.id, s.name, 'kinder']);   // the bench plays them by name, whole, in their right order
export function listen(id) {songId = 'bench'; tour = true; wake(); want(SONGS.findIndex(s => s.id === id), () => {if (ctx) {if (show) {hush(show.list, ctx.currentTime, .05); show = null} from(ctx.currentTime + .08)}})}
const beatLen = () => song.beat * song.e, barLen = () => song.m * song.e;
const grid = (t, b) => cur ? cur.t0 + Math.ceil((t - cur.t0) / b - .001) * b : t, beat = t => song ? grid(t, beatLen()) : t, bar = t => song ? grid(t, barLen()) : t;
const forget = () => {cnt = {}; crowned = spun = false; past = []; owed.low = 0; owed.drums = []};
// the whole song, for home and the bench: the band, every scene as the puzzle's best line brings it, the ending, and round again
const row = () => ['I', ...song.line.split(' '), 'W'];
// a scene once round. Waiting, the singer rests for half of every other round, and comes back
function lay(n, t, pass) {
  if (n === 'W') return strike(song.band, t, song.bat + song.win, song.winLen + 1.7, .8, bed, main, 'W');
  strike(song.band, t, song.bat + song.at[n], song.len + 1.5, 1, bed, main, n); const h = pass % 2 ? song.len / 2 : 0;
  if (song.by[n]) strike(song.solo, t + h, song.sat + song.at[n] + h, song.len - h + 1.5, 1, bed, main, n + ' ' + song.by[n]);
}
const lasts = n => n === 'W' ? Math.ceil(song.winLen / barLen() + .4) * barLen() : song.len;
// into scene n at bar line t, with so many beats left before it for its way in; whoever sang lands and leaves
function enter(n, t, beats, jump = true) {
  const old = cur && cur.t0 > ctx.currentTime + .01 ? cur.old : cur?.n, who = song.by[n], was = song.by[old];
  if (jump) {hush(main, t - .002, .06); hush(ways, t - beats * beatLen() - .002, .05); const back = l => l.filter(o => o.t >= t - .006).length; owed.low += back(low); hush(low, t - .002, .06); if (back(hits)) owed.drums = [2, 3]; hush(hits, t - .002, .05); bars = Math.min(bars, t)}
  const U = song.up[n] ?? [], k = Math.min(U.length, beats); for (let i = U.length - k; i < U.length; i++) if (U[i] >= 0) strike(song.solo, t - (U.length - i) * beatLen(), song.sat + U[i], beatLen() + .5, 1, bed, ways, 'way in ' + who);
  if (was && who !== was && n !== 'W') strike(song.solo, t, song.sat + song.out[was][song.on[n]], barLen() + .5, 1, bed, ways, 'way out ' + was);
  lay(n, t, 0); cur = {n, t0: t, pass: 0, old, next: t + lasts(n)}; if (!bars || bars > t) bars = t;
}
// a move's scene: from the next beat its way in, from the next bar the scene
function go2(n, t) {const b = beat(t + .03), B = bar(b); enter(n, B, Math.round((B - b) / beatLen()))}
function from(t) {forget(); hush(main, t, .1); hush(ways, t); hush(low, t); hush(hits, t); cur = null; bars = 0; enter('I', t, 0, false)}
function pump() {
  if (!ctx || ctx.state !== 'running') return; const now = ctx.currentTime;
  if (show && now >= show.end) show = null;
  if (pending && (!show || now >= show.free)) {const t = song ? beat(now + .05) : now + .06, S = pending; pending = null; if (show) {hush(show.list, t, .15); show = null} song = S; from(t); S.then?.(S)}
  if (!song || !cur) return;
  if (now > cur.next + .5) return from(now + .06);   // the page was away: on from the top, no catching up
  if (now > cur.next - .4) {
    const R = row(), n = tour && !show ? R[(R.indexOf(cur.n) + 1) % R.length] : cur.n === 'W' ? 'I' : song.then[cur.n] ?? cur.n;
    if (n === cur.n) {cur = {...cur, t0: cur.next, pass: cur.pass + 1, next: cur.next + song.len}; lay(n, cur.t0, cur.pass)} else enter(n, cur.next, 0, false);
  }
  // black's line and the drums, a bar at a time for as long as they are owed
  if (show || !musOn) {if (bars < now) bars = bar(now + .02); return}
  while (bars < now + .3) {
    if (bars >= now - .02) {
      const x = Math.round((bars - cur.t0) / barLen()), g = song.on[x < 0 ? cur.old : cur.n] ?? 'A', i = ((x % 8) + 8) % 8;
      if (tense || owed.low > 0) {strike(song.solo, bars, song.sat + song.low[g][i], barLen() + .5, 1.1, bed, low, 'low'); owed.low = Math.max(0, owed.low - 1)}
      if (owed.drums.length) strike(song.solo, bars, song.sat + song.drums[owed.drums.shift()], barLen() + .5, 1, bed, hits, 'drums');
    }
    bars += barLen();
  }
}
const chord = t => {if (!song || !cur) return [0, 4, 7]; const x = Math.floor((t - cur.t0) / barLen() + .02); return song.ch[song.on[x < 0 ? cur.old : cur.n] ?? 'A'][((x % 8) + 8) % 8]};
const near = (c, m) => {for (let d = 0; d < 7; d++) for (const x of [m + d, m - d]) if (c.some(p => ((x - p) % 12 + 12) % 12 === 0)) return x; return m};
// a piece moved: the next scene of its own row. One this song has no player for borrows another's
function say(c, t) {
  if (!musOn || !song || !cur || show || tour) return; if (c === '@' && spun) {spun = false; return}   // the pawn's own last step: promote has it already
  spun = false; past.push({n: cur.n, cnt: {...cnt}, crowned});
  if (c === '@' && !crowned) {crowned = true; return go2('C', t)}
  let w = c === '@' ? 'q' : /[rnbq]/i.test(c || '') ? c.toLowerCase() : /k/i.test(c || '') ? 'r' : 'p'; if (!song.order[w]) w = ['n', 'b', 'r'].find(k => song.order[k]) ?? 'p';
  const l = song.order[w], i = cnt[w] ?? 0; cnt[w] = i + 1; go2(l[i % l.length], t);
}
export function mood({tense: t = false, queen: q = false} = {}) {tense = !!t && !q}
export function table() {}   // who is on the board no longer changes the band
const go = () => sfxOn && wake() && ctx.state !== 'closed' && !!tape, now = () => ctx.currentTime;
const tap = (t, vel, m = 67) => note(t, 'block', m, vel), breath = (t, m, vel) => note(t, 'shush', m, vel);
const drums = l => {if (song && !show && owed.drums.length < l.length) owed.drums = [...l]};

// ---- the show: a puzzle won or lost ------------------------------------------------------------------------------
// The song stops on the beat and its ending plays. Won, the band alone comes back after it; lost, the song goes on from where it was
function stage(len, free, won, t = now() + .04) {
  const b = beat(t), list = [], n = won ? 'I' : cur.n === 'W' ? 'I' : cur.n; hush(main, b, .05); hush(ways, b, .05); hush(low, b, .05); hush(hits, b, .05); hush(loose, b, .05); show = {t: b, list, free: b + free, end: b + len, n};
  owed.low = 0; owed.drums = []; bars = b + len; lay(n, b + len, 0); cur = {n, t0: b + len, pass: 0, old: n, next: b + len + song.len}; return b;
}
const over = t => {if (show && t < show.end) {const b = Math.max(t, now() + .03), n = show.n; hush(show.list, b, .1); hush(main, b, .1); show = null; bars = 0; cur = null; enter(n, b, 0, false)}};   // a move while the band is still taking its bow: on with it
export const fanfares = SONGS.map(s => ({name: 'Ending', of: s.id}));
const win = (till = 0) => {const b = stage(song.winLen + 1.4, song.winLen * .75, true); strike(song.band, b, song.bat + song.win, till || song.winLen + 1.7, 1, fx, show.list, 'win'); return b};
export function fanfare(which) {if (!go()) return; if (SONGS[which] && song?.k !== which) {songId = 'bench'; tour = true; return want(which, () => win())} if (song && cur) win()}
// She stands on a guarded red square (Marcos, 25 Dec: "start sort of hint of win fanfare and then black takes and
// wawawauu"): the first beats of the ending she thinks she has. Returns the ms until the beat it breaks off on
export function almost() {if (!go() || !song || !cur) return 0; const n = cur.n, d = Math.max(2, Math.round(1.1 / beatLen())) * beatLen(), b = win(d + .1); show.n = n; return (b + d - now()) * 1000}
// black lands on her, and from the next beat a muted horn: three short steps down and one long one that sags
export function wah(delay = 0) {
  if (!go()) return; const t = now() + delay; tap(t, .8, 79); breath(t + .08, 82, .22); if (!song || !cur) return; if (show) {hush(show.list, t, .05); cur.n = show.n} show = null; const s = .16, b = stage(27 * s, 18 * s, false, t + .1), L = show.list;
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
// no way on: the song's own sigh, two bars, and it goes on from where it was
export function resign() {if (!go() || !song || !cur || show) return; const b = stage(song.failLen, song.failLen * .6, false); strike(song.band, b, song.bat + song.fail, song.failLen + .7, 1, fx, show.list, 'sigh')}

// ---- the hand and the board ---------------------------------------------------------------------------------------
export function setScene(s) {scene = s; if (s === 'home') tense = false}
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
// set down: wood on felt as it lands, and the piece's scene of the song. piece: the letter of what moved, as the board has it. Black's
// answer is two bars of its low line, and more for as long as it threatens the pawn or the red queen (mood)
export function down(dark = false, delay = 0, piece = '') {
  if (!go()) return; const at = now() + delay; tap(at, .3, dark ? 57 : 64); over(at); if (dark) owed.low = 2; else say(piece, at);
}
// a piece taken: wood on wood as it is struck, and from the next bar two bars of the song's own drums. One of yours taken: only black's line. duel: two
// people at the big board, where every capture is somebody's win
export function kick(delay = 0, piece = '', duel = false) {
  if (!go()) return; const t = now() + delay; tap(t, .75, 79); breath(t + .08, 82, .22); breath(t + .26, 77, .14); if (duel || !/[RNBQ*@]/.test(piece)) drums([2, 3]);
}
// a block bursting up: the ground shakes at once, and the drums are in for a while, and off with a fill
export function rise() {if (!go()) return; note(now(), 'far', 0, .8); if (song) drums(barLen() < 1.7 ? [0, 1, 2, 1, 0, 1, 2, 3] : [0, 1, 2, 3])}
// the pawn spinning into the red queen: everyone at once, if her move hasn't brought them in already
export function promote() {if (!go()) return; over(now()); if (song && cur && !crowned && !show && !tour) {past.push({n: cur.n, cnt: {...cnt}, crowned}); crowned = spun = true; go2('C', now())}}
// a run of plucks up the chord from the beat
function run(ins, start, n, vel) {const b = beat(now() + .02), c = chord(b + .05), s = song ? song.e / 2 : .1; let i = 0; for (let y = near(c, start); i < n && y < 104; y++) if (c.some(p => ((y - p) % 12 + 12) % 12 === 0)) note(b + s * i++, ins, y, vel * (1 - i * .04))}
export function gather() {if (!go()) return; over(now()); if (song && cur && !tour) {forget(); if (cur.n !== 'I') enter('I', bar(now() + .05), 0)} run('kalimba', 74, 8, .4)}
export function undo() {if (!go()) return; over(now()); tap(now(), .2, 62); const p = past.pop(); if (p && song && cur) {cnt = p.cnt; crowned = p.crowned; owed.low = 0; if (p.n !== cur.n) enter(p.n, bar(now() + .05), 0)}}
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
export const bench = () => ({song: song?.id, id: songId, tour, scene: cur?.n, t0: cur?.t0, pass: cur?.pass, beat: song ? beatLen() : 0, bar: song ? barLen() : 0, crowned, tense, owed: {low: owed.low, drums: [...owed.drums]}, show: !!show, tape: !!tape, now: ctx?.currentTime, bus: mus, fx, src: main.length + ways.length + low.length + hits.length, log: log.splice(0)});   // for the tests
