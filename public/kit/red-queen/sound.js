// Red Queen's music and sounds. The village plays, the phone only presses play.
//
// Marcos, 25 Dec: "Music engine is heavy in creation, light on implementation (you are throwing everything in the app to
// resolve, that wasn't the idea)". The band is recorded (songs/band.mp3, made by scripts/red-queen/music/instruments.mjs) and
// every note is written beforehand (songs/<id>.js, made by compose.mjs from songs.mjs): here a bar is laid out ahead of time,
// one recorded note for each written one, and nothing is composed or synthesised. Change the music there, never here.
//
// What the band does (Marcos, 25 Dec):
//   - "there's a base tune, moves bring a new tune that plays along with the current one", and "the first tune of a move has
//     to be louder": every piece is one player (PIECE), black's or white's. It moves: it sings, in front, with the song
//     stepped back under it, and then stays in the band with a part of its own, above the others for its first bars.
//   - "taking pieces add percussion": hand drums, a shaker, a tambourine, wood; a layer for each. A block bursting up is one
//     too, and a board with no black piece on it starts with one. The last of a kind to leave the board takes its player along.
//   - "Ugh still to many strings it sounds cheap": real instruments, recorded, in one room. The rook's cello, no other string.
//   - "instruments don't always stay in songs": every player rests a phrase in four.
//   - "the event tune has to go with the beat of the song, not arrive in between": a phrase starts on a beat. Always. What
//     you touch (wood on felt, a shush) answers at once, and has no tune.
//   - "Only last puzzle of a set gets a more tense high expectation tune, also slow tho", and "9 per set": eight songs that go round, the ninth for the end.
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
      mus = ctx.createGain(); mus.gain.value = musOn ? LEVEL.music * duckBy : 0; bed = ctx.createGain(); mus.connect(bed).connect(lim); fx = ctx.createGain(); fx.gain.value = LEVEL.fx; fx.connect(lim);
      const hall = ctx.createConvolver(), wet = ctx.createGain(); hall.normalize = false; hall.buffer = room(); wet.gain.value = .13;   // a room, not a forest (Marcos, 25 Dec, on 001)
       bed.connect(hall); fx.connect(hall); hall.connect(wet).connect(lim);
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
const DESK = {piano: [-.1, .95, 33, 92], flute: [.1, .55, 58, 93], recorder: [-.2, .5, 58, 93], ocarina: [0, .5, 58, 93], panpipe: [-.25, .5, 56, 91], oboe: [.25, .42, 57, 90], clarinet: [.2, .6, 49, 89], bassoon: [.15, .55, 34, 74], trumpet: [.15, .36, 54, 88], horn: [.3, .55, 42, 76],
  accordion: [-.3, .34, 54, 88], cello: [.15, .6, 36, 69], box: [.25, .62, 69, 106], celesta: [-.35, .75, 58, 100], bells: [.3, .4, 72, 105], vibes: [-.2, .8, 50, 92], marimba: [.4, .95, 43, 96], kalimba: [-.35, .75, 58, 98]};
const SKINS = ['dum', 'tak', 'ka', 'tom', 'far', 'seed', 'seed2', 'jingle', 'tri', 'wood', 'wood2'], SIDE = {seed: -.45, seed2: -.45, jingle: .4, tri: .5, wood: .3, wood2: .3, tak: -.12, ka: -.2};
// Every piece is one player, black's or white's, in every song (Marcos, 25 Dec: "I like that some pieces are some instruments.
// Rook as cello sounds fine by me"). The cello is the only string there is ("Ugh still to many strings it sounds cheap")
const HELD = new Set(['flute', 'recorder', 'ocarina', 'panpipe', 'clarinet', 'oboe', 'bassoon', 'trumpet', 'accordion']), PIECE = {r: 'cello', n: 'marimba', b: 'clarinet', q: 'oboe', k: 'horn', p: 'celesta'}, kind = c => /[rnbqk]/i.test(c || '') ? c.toLowerCase() : 'p';
const desks = new Map();
function desk(ins, bus) {
  const k = ins + (bus === mus ? 0 : bus === fx ? 1 : bus.id), had = desks.get(k); if (had) return had;
  const p = DESK[ins]?.[0] ?? SIDE[ins] ?? 0, n = p && ctx.createStereoPanner ? ctx.createStereoPanner() : null; if (!n) {desks.set(k, bus); return bus}
  n.pan.value = p; n.connect(bus); desks.set(k, n); return n;
}
// one recorded note: a source and a gain, no more. The struck and plucked ring out, or are damped; the held ones loop
const log = [];
function note(t, ins, m, dur, vel, bus, list) {
  if (!tape || t < ctx.currentTime - .03) return; const zs = BAND[ins]; let z = zs[0]; for (const q of zs) if (Math.abs(q[0] - m) < Math.abs(z[0] - m)) z = q;
  const s = ctx.createBufferSource(), g = ctx.createGain(), rate = 2 ** ((m - z[0]) / 12), held = z.length > 3, len = z[2] / rate, v = vel * (DESK[ins]?.[1] ?? 1); s.buffer = tape; s.playbackRate.value = rate; t = Math.max(t, ctx.currentTime);
  g.gain.setValueAtTime(v, t); s.connect(g).connect(desk(ins, bus));
  if (held) {s.loop = true; s.loopStart = tapeAt + z[3]; s.loopEnd = tapeAt + z[4]; const e = t + Math.max(.12, dur - .04); g.gain.setTargetAtTime(0, e, .09); s.start(t, tapeAt + z[1]); s.stop(e + .6)}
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
const KEYS = [0, 2, -2, 3, -3, 1, -1], POOL = SONGS.filter(s => s[2] === 'village' && s[0] !== 'gate' && s[0] !== 'box').map(s => s[0]), books = new Map();
let song = null, songId = null, wanted = null, pending = null;
const unpack = (s, un = 2) => {const out = []; let x = 0; for (let i = 0; i < s.length; i += 3) {x += s.charCodeAt(i) - 35; const l = s.charCodeAt(i + 2) - 35; if (l) out.push([x / un, s.charCodeAt(i + 1) - 11, l / un])} return out};
// a player's part, the bars apart, as it is first needed
const part = (S, k) => S.read[k] ??= (() => {const b = S.chords.map(() => []); for (const n of unpack(S.parts[k])) b[n[0] / S.bar | 0]?.push([n[0] % S.bar, n[1], n[2]]); return b})();
const phrases = (S, k) => S.said[k] ??= S.lines[k].split(' ');
// a set's nine songs are one file, kinder.4 being its fifth; the village's old ones have a file each
const book = id => books.get(id) ?? books.set(id, import(`./songs/${id.split('.')[0]}.js`).then(m => ({...(id.includes('.') ? m.default[+id.split('.')[1]] : m.default), read: {}, said: {}}), () => {books.delete(id); return null})).get(id);
// which of them a puzzle has, in what key, and who plays it: always the same for the same puzzle, never twice running
// Each set has nine songs of its own, eight that go round and one for its last puzzle (Marcos, 25 Dec). Kinder's are the first,
// and the measure for the rest: until they are written, the other sets keep the village's. BASE: Kinder's fifteenth plays the
// set's last song too, so its whole arc is heard in fifteen ("15 will be the end of the set kinda song")
const BASE = 14;
function cast(i, last) {
  if (i >= 1000) return {id: 'kinder.' + (i - 1000) % 8, v: 0};
  if (i >= 0 && i < 20) return last || i === BASE ? {id: 'kinder.8', v: 0} : {id: 'kinder.' + (i > BASE ? i - 1 : i) % 8, v: 0};
  if (i == null || i < 0) return {id: 'box', key: 0, v: 0}; if (last) return {id: 'gate', key: [0, -2, 1, -1][i % 4], v: i / 20 | 0};
  const r = i / POOL.length | 0; return {id: POOL[(i * 4 + r) % POOL.length], key: KEYS[(i * 3 + r) % KEYS.length], v: r};
}
// a puzzle's song comes in on the next beat, from its first bar
export function setSong(i, last = false) {
  if (i === songId) return; songId = i; known = false; const c = cast(i, last), want = wanted = c;
  if (i >= 0) later(() => book(cast(i + 1, (i + 1) % 20 === 19).id)); else later(() => ['kinder.0', ...POOL, 'gate'].forEach(book));   // the next one's pages are at hand before it is asked for
  book(c.id).then(S => {if (!S || wanted !== want) return; const s = {...S, ...c, key: c.key ?? S.key ?? 0, read: S.read, said: S.said, tune: S.lead[c.v % S.lead.length], tune2: S.lead[(c.v + 1) % S.lead.length], hand: S.hands[(c.v >> 1) % S.hands.length]}; if (ctx && song) pending = s; else song = s});
}
export const songs = SONGS;   // the bench plays them by name
export function listen(id) {songId = 'bench'; const c = wanted = {id, v: 0}; book(id).then(S => {if (S && wanted === c) {const s = {...S, ...c, key: S.key ?? 0, tune: S.lead[0], tune2: S.lead[1] ?? S.lead[0], hand: S.hands[0]}; if (ctx) pending = s; else song = s}})}

// ---- the band -----------------------------------------------------------------------------------------------------
// The clock is the score's own: laid out half a bar at a time, nearly a second ahead, so a busy screen never makes it
// stumble. runs: what has been laid, to find the beat of any moment.
let runs = [], nextT = 0, half = 0, slow = 1, scene = 'home', show = null;
// on: who has joined, in the order they moved, and from when. hits: how many layers of percussion there are
let tense = false, away = false, queen = false, came = 0, on = [], hits = 0, hitsFrom = 0, full = 0, there = new Set(), known = false, mover = 'celesta';
const bars = () => half >> 1, layers = new Map();
// a player's own fader: it steps back while a phrase sings, and is shut when its piece is taken
function fader(k) {let g = layers.get(k); if (!g) {g = ctx.createGain(); g.id = 'L' + k; g.connect(mus); layers.set(k, g)} return g}
const fade = (k, v, t, c = .1) => {const g = layers.get(k); if (g) g.gain.setTargetAtTime(v, t, c)};
// a danger to the pawn or the red queen only hushes the tune a little; it is never bent into minor for it (Marcos, 25 Dec, on 005: "sounds
// angry the song, not rpg medieval the shire": it was, in 181 puzzles of 280 from the first move)
export function mood({tense: t = false, away: a = false, queen: q = false} = {}) {tense = !!t && !q; away = !!a && !q; queen = !!q}
// what is on the board: the kinds of piece still on it, how many black ones are gone, and whether a block has come up.
// A capture adds a layer of percussion (Marcos, 25 Dec: "taking pieces add percussion"), and when the last piece of a kind has
// left the board, so does its player
export function table(state, blocks = false) {
  if (!state) {known = false; hits = 0; return}
  const now = new Set(); let n = 0; for (const c of state) {if (/[rnbqk]/i.test(c)) now.add(c.toLowerCase()); if ('rnbqkp'.includes(c)) n++}
  if (!known) full = n; full = Math.max(full, n); const was = hits; hits = Math.min(4, full - n + (blocks || !full ? 1 : 0));
  for (const o of on) if (o.k !== 'p') {const here = now.has(o.k); if (here === o.out) {o.out = !here; if (ctx) fade(o.k, here ? 1 : 0, here ? ctx.currentTime : beat(ctx.currentTime + 1.2).t, .25)}}
  there = now; known = true; if (hits > was && was === 0 && ctx && song && tape && !show) hitsFrom = beat(ctx.currentTime + .05).t;
}
// a piece that has moved is in the band from then on: its tune first, on its own, then its part under the song
function join(k, from) {came++; if (on.some(o => o.k === k)) return; on.push({k, from, bar: half >> 1, out: false}); if (ctx) fade(k, 1, ctx.currentTime, .01)}
const VEL = {tune: .56, a: .26, calm: .25, hands: .27, bass: .3, r: .4, k: .3, b: .36, n: .38, q: .34, p: .3, bells: .2, p1: .5, p2: .22, p3: .26, p4: .26}, PART = {p: 'off'};
// a part is moved to where its player can reach whole, never note by note
const reach = (S, k, ins) => (S.at ??= {})[k + ins] ??= (() => {const ms = unpack(S.parts[k]).map(n => n[1] + S.key), hi = Math.max(...ms), lo = Math.min(...ms), d = DESK[ins]; let o = 0; while (hi + o > d[3]) o -= 12; while (lo + o < d[2] && hi + o + 12 <= d[3]) o += 12; return o})();
function lay(k, ins, r, vel, only = 0, till = 1e9) {
  const skins = k[0] === 'p' && k.length > 1, q = PART[k] ?? k, b = part(song, q)[r.bar], bus = !skins && PIECE[k] ? fader(k) : mus, o = skins ? 0 : reach(song, q, ins);
  for (const [s, m, l] of b) {if (s < r.s0 || s >= r.s0 + r.n) continue; const t = r.t + (s - r.s0) * r.s16; if (t < only || t >= till) continue;
    if (skins) {const h = SKINS[m - 36]; note(t, h, BAND[h][0][0], 0, vel * (s % 8 ? s % 4 ? .6 : .78 : 1), mus, band)}
    // nobody plays like a clock: a hair early or late, a shade softer or louder
    else note(t + (Math.random() - .4) * .012, ins, fold(ins, m + song.key + o), l * r.s16, vel * (s === 0 ? 1.08 : s % 4 ? .84 : .96) * (.93 + Math.random() * .14), bus, band)}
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
function start(s, t) {song = s; half = 0; runs = runs.filter(r => r.t < t); nextT = t; came = 0; on = []; slow = 1; sung.w = 74; sung.b = 58; bed.gain.setTargetAtTime(1, t, .05); for (const g of layers.values()) {g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(1, t, .02)}}
function chunk() {
  const n = song.bar / 2, bar = bars() % song.chords.length, first = !(half & 1); slow += ((queen ? .88 : 1) - slow) * .34;
  const r = {t: nextT, s0: first ? 0 : n, n, s16: 60 / (song.bpm * slow) / 4, bar, tense}; nextT += n * r.s16; runs.push(r); if (runs.length > 8) runs.shift(); half++;
  if (!musOn) return;
  const phrase = (half - 1 >> 1) / 4 | 0, trial = songId === 'bench', home = scene === 'home' && !trial;
  if (trial && first && bars() % 4 === 0) {const n = bars() >> 2; if (n && n < 7) join('nbrqkp'[n - 1], r.t); hits = Math.max(0, Math.min(4, n - 6))}   // the bench brings them in by itself, one every four bars, then the percussion
  const quiet = r.tense ? .88 : 1, middle = bar >> 3 === 2, lead = middle !== away ? song.tune2 : song.tune, awake = on.length > 0 && !queen;   // the middle, or play gone elsewhere, is for the second singer
  lay('tune', lead, r, VEL.tune * quiet * (home ? .85 : 1) * (HELD.has(lead) || home ? 1 : lead === 'box' ? 2 : 1.45));   // what is struck dies away, so it is struck a little harder
  // a wind never stands alone: a soft pluck on each of its notes, and a warm hand under it from the very first bar. Two bare
  // winds in a big hall were a dark forest, not a home (Marcos, 25 Dec: "Cozy, chill, protagonist cozy village, cozy home")
  if (song.id.includes('.') && HELD.has(lead)) lay('tune', 'kalimba', r, VEL.tune * .3 * quiet);
  lay(awake ? 'hands' : 'calm', song.hand, r, VEL.hands * (awake ? 1 : 1.15));
  if (song.answer && (awake || queen || phrase % 2)) lay('a', song.answer, r, VEL.a * quiet * (queen ? .7 : 1));
  if (queen) lay('bells', 'box', r, VEL.bells);
  if (home) {if (phrase % 4 === 2) lay('p', 'celesta', r, VEL.p * .6); if (phrase % 4 >= 2) lay('bass', 'bassoon', r, VEL.bass * .7); return}
  // every move builds it: the low wind and the second voice with the first, and from the sixth a shimmer on top
  if (awake) lay('bass', 'bassoon', r, VEL.bass);
  if (awake && came > 5) lay('bells', 'vibes', r, VEL.bells);
  // whoever has just come in is heard above the others for its first bars, then finds its place; every fourth phrase it rests
  on.forEach((o, j) => {
    const age = (half - 1 >> 1) - o.bar; if (o.out && r.t > beat(ctx.currentTime).t + 2.5 || age > 7 && (phrase + j * 2) % 4 === 3) return;
    lay(o.k, PIECE[o.k], r, VEL[o.k] * (age < 3 ? 1.5 : age < 6 ? 1.2 : 1) * (queen ? .75 : 1) / Math.max(1, (on.length - 2) * .22 + 1), o.from);
  });
  // while the threat stands: a low cello and a far drum on each bar. Gone, so are they
  if (r.tense) {lay('k', 'cello', r, .34); if (first) note(r.t, 'far', BAND.far[0][0], 0, .28, mus, band)}
  if (awake || queen) beatIt(r);
}
const beatIt = r => {for (let i = 1; i <= hits; i++) lay('p' + i, '', r, VEL['p' + i] * (queen ? .55 : 1), i === 1 ? hitsFrom : 0)};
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
function say(side, kinds, ins, vel, b, {bells = 0, under = .5, high = false} = {}) {
  const them = line[side === 'w' ? 'b' : 'w'], other = them.filter(n => n.end > b.t); let best = null;
  const rubs = n => other.some(o => [1, 11].includes(Math.abs(o.m - n.m) % 12) && o.t < n.t + n.d && o.end > n.t);
  for (const k of kinds) {
    const ns = unpack(phrases(song, k)[b.k] ?? ''); if (!ns.length) continue; let up = 0; const d = DESK[ins], hi = Math.max(...ns.map(n => n[1])) + song.key, lo = Math.min(...ns.map(n => n[1])) + song.key; while (hi + up > d[3]) up -= 12; while ((high || lo + up < d[2]) && hi + up + 12 <= d[3]) up += 12;
    const out = ns.map(([s, m, l]) => ({t: b.t + s * b.s16, m: m + song.key + up, d: l * b.s16})).filter((n, i) => !i || !rubs(n));   // its first note is never dropped: it is the one on the beat
    const p = (ns.length - out.length + rubs(out[0])) * 4 + Math.abs(out[0]?.m - sung[side]) * .3 + (Math.random() * 1.5); if (out.length && (!best || p < best.p)) best = {p, out};
  }
  cut(line[side], b.t); if (!best) return b.t; if (rubs(best.out[0])) cut(them, b.t);   // then the other side gives way
  best.out.forEach((n, i) => {note(n.t, ins, n.m, n.d * (i === best.out.length - 1 ? 1.3 : 1.05), vel * (i ? .9 : 1.08), fx, line[side]); if (bells && !i) note(n.t, 'kalimba', fold('kalimba', n.m + 12), 0, vel * bells, fx, line[side])});
  const e = best.out.at(-1); sung[side] = e.m;
  // the song steps back under it and returns as it ends (Marcos, 25 Dec: "the first tune of a move has to be louder")
  bed.gain.cancelScheduledValues(b.t - .02); bed.gain.setTargetAtTime(under, b.t - .02, .06); bed.gain.setTargetAtTime(1, e.t + e.d * .8, .3); return e.t + e.d;
}
const go = () => sfxOn && wake() && ctx.state !== 'closed' && !!song && !!tape, now = () => ctx.currentTime;
const tap = (t, vel, m = 67) => note(t, 'block', m, 0, vel, fx), breath = (t, m, vel) => note(t, 'shush', m, 0, vel, fx);
const over = t => {if (show && t < show.end) {const b = Math.max(t, show.t); cut(show.list, b); nextT = Math.max(b, now() + .03); runs = []; half = 0; show = null; level(b); chunk()}};   // a move while the band is still taking its bow: on with it
export function setScene(s) {scene = s; if (s === 'home') {came = 0; on = []; hits = 0; known = false}}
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
// set down: wood on felt as it lands, and on the next beat the piece's own player sings, alone in front; when it is done it
// stays in the band. piece: the letter of what moved, as the board has it. scare: black now threatens the pawn or the red
// queen, and only then does it sing low and dark (Marcos, 25 Dec: "The scary song sounds when a black one is threatening the
// pawn or queen. Not any piece"); any other move of black's is one small pluck
export function down(dark = false, delay = 0, piece = '', scare = false) {
  if (!go()) return; const at = now() + delay, k = kind(piece); mover = PIECE[k]; tap(at, .3, dark ? 57 : 64); over(at); const b = beat(at + .01);
  // black never joins the band: its piece is heard when it is after the pawn or the queen, and then the song is cozy again
  // (Marcos, 25 Dec: "the piece only makes tense song when it's threatening the pawn, and then it goes back to cozy")
  if (dark && !scare) {note(b.t, 'kalimba', near(chord(b.t + .05), 79), 0, .45, fx, line.b); return}
  if (dark) {say('b', ['b0', 'b1'], mover, .66, b, {under: .65}); return}
  join(k, say('w', ['w0', 'w1', 'w2'], mover, .92, b, {under: .55}));
}
// a piece taken: wood on wood as it is struck; on the beat whoever took it sings the winner's tune over a turn of the hand
// drums, and the drums stay: a layer for every capture (table). One of yours taken: two soft beats, and black's
// own few notes (down); no lament, it isn't the pawn. duel: two people
// at the big board, where every capture is somebody's win
export function kick(delay = 0, piece = '', duel = false) {
  if (!go()) return; const t = now() + delay, b = beat(t + .01); tap(t, .75, 79); breath(t + .08, 82, .22); breath(t + .26, 77, .14);
  const mine = !duel && /[RNBQ*@]/.test(piece); if (!mine) say('w', ['t0', 't1'], mover, 1, b, {under: .45});
  for (const [s, d, v] of mine ? [[0, 'dum', .8], [4, 'dum', .5]] : [[0, 'dum', 1], [2, 'tak', .6], [3, 'ka', .5], [4, 'tom', .8], [6, 'tak', .7], [7, 'ka', .5], [8, 'dum', 1], [8, 'jingle', .5]]) note(b.t + s * b.s16, d, BAND[d][0][0], 0, v, fx);
}
// a block bursting up: the ground shakes at once; on the beat the drums are in, and a climb with them
export function rise() {if (!go()) return; note(now(), 'far', BAND.far[0][0], 0, .8, fx); const b = beat(now() + .02); for (const [s, d, v] of [[0, 'tom', .6], [2, 'tak', .3], [3, 'tak', .4]]) note(b.t + s * b.s16, d, BAND[d][0][0], 0, v, fx); say('w', ['r'], 'horn', .8, b)}
// the pawn spinning into the red queen: a run up the chord from the beat, and the band under the note it lands on
export function promote() {
  if (!go()) return; over(now()); const b = beat(now() + .02), ns = unpack(phrases(song, 'c')[b.k] ?? ''); cut(line.w, b.t); cut(line.b, b.t);
  for (const [s, m, l] of ns) {const t = b.t + s * b.s16, p = m + song.key; if (s < 4) note(t, 'celesta', fold('celesta', p), 0, .5 + s * .08, fx, line.w); else {note(t, m > 82 ? 'box' : 'piano', fold(m > 82 ? 'box' : 'piano', p), 0, m > 82 ? .7 : .4, fx, line.w); note(t, 'horn', fold('horn', p), l * b.s16, .3, fx, line.w)}}
  note(b.t + 4 * b.s16, 'dum', BAND.dum[0][0], 0, .6, fx); came = Math.max(came, 4);
}
// The show: what the band stops for, on the beat; when it is over the song starts again from its first bar
function stage(len, free, from = now() + .05) {
  const b = beat(from); cut(band, b.t); cut(line.w, b.t); cut(line.b, b.t); mus.gain.cancelScheduledValues(now()); runs = runs.filter(r => r.t < b.t); show = {t: b.t, list: [], free: b.t + free * b.s16, end: b.t + len * b.s16}; nextT = show.end; half = 0; came = 0; on = []; level(); bed.gain.cancelScheduledValues(b.t); bed.gain.setTargetAtTime(1, b.t, .05); return b;
}
const CAST = {hometown: ['trumpet', 'flute'], home: ['flute', 'recorder'], market: ['accordion', 'recorder'], windmill: ['recorder', 'accordion'], pier: ['ocarina', 'accordion'], bakery: ['recorder', 'vibes'], lantern: ['flute', 'vibes'], well: ['trumpet', 'recorder'], air: ['flute', 'recorder'], lane: ['recorder', 'accordion'], hearth: ['panpipe', 'recorder'], gate: ['trumpet', 'horn'], box: ['box', 'vibes']};
let turn = 0;
export const fanfares = FANFARES.map(f => ({name: f.name, of: f.of}));
const mine = which => {   // Kinder tries the first four of the sixteen endings to come, in turn; the end of the set has the fourth
  if (FANFARES[which]) return FANFARES[which]; const set = song.id.split('.')[0], own = FANFARES.filter(f => f.of === set), n = song.id.endsWith('.8') ? 3 : songId % 4;
  return own[(song.id.includes('.') ? n | 0 : turn) % own.length] ?? FANFARES[0];
};
// a fanfare from its first beat, whole or only as far as a moment in it
function win(F, b, till = 1e9) {
  const [a, c] = F.by ?? CAST[F.of], L = show.list, k = song.key, at = x => b.t + x * b.s16, sec = l => l * b.s16, up2 = s => unpack(s).filter(n => n[0] < till);
  // each voice moved whole, never note by note, so a climb still climbs on a player whose top it goes past
  const fit = (ins, s) => {const ms = unpack(s).map(n => n[1] + k), hi = Math.max(...ms), lo = Math.min(...ms), [, , a, z] = DESK[ins]; let o = 0; while (hi + o > z) o -= 12; while (lo + o < a && hi + o + 12 <= z) o += 12; return o}, oa = fit(a, F.tune), oc = fit(c, F.two);
  for (const [x, m, l] of up2(F.tune)) {note(at(x), a, fold(a, m + k + oa), sec(l), .72, fx, L); if (a !== 'box') note(at(x), 'kalimba', fold('kalimba', m + k), 0, .2, fx, L)}
  for (const [x, m, l] of up2(F.two)) note(at(x), c, fold(c, m + k + oc), sec(l), .36, fx, L);
  const low = 'bassoon', up = 'piano';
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
  for (const [x, m] of [[6, 47], [6, 40]]) note(b.t + x * b.s16, 'bassoon', fold('bassoon', m + song.key), 5 * b.s16, .5, fx, L); note(b.t + 15 * b.s16, 'dum', BAND.dum[0][0], 0, .5, fx, L);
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
  if (!go()) return; const g = GAIT[song.bar], b = stage(24, 12), k = song.key, L = show.list, f = FALL[(songId | 0) % 3], who = ['box', 'vibes', 'celesta', 'kalimba'].includes(song.tune) ? 'clarinet' : song.tune; let x = 0;
  g.forEach((n, i) => {const last = i === 3; note(b.t + x * b.s16, who, fold(who, f[i] + k), n * b.s16 * (last ? 1.4 : 1), .42, fx, L); if (last) for (const m of [43, 50, 58]) note(b.t + x * b.s16, 'piano', m + k, 0, .24, fx, L); x += n});
  note(b.t, 'far', BAND.far[0][0], 0, .3, fx, L);
}
// a run of plucks up the chord from the beat
function run(ins, from, n, vel) {const b = beat(now() + .02), c = chord(b.t + .05); let m = near(c, from), i = 0; for (let y = m; i < n && y < 104; y++) if (c.some(p => ((y - p) % 12 + 12) % 12 === 0)) {note(b.t + i * b.s16 / 2, ins, fold(ins, y), 0, vel * (1 - i * .04), fx, line.w); i++}}
export function gather() {if (!go()) return; over(now()); on = []; sung.w = 74; sung.b = 58; run('celesta', 74, 8, .5)}
export function undo() {if (!go()) return; over(now()); tap(now(), .2, 62); cut(line.b, now()); say('w', ['u'], mover, .5, beat(now() + .02))}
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
export function notch(i) {if (go()) note(now(), 'marimba', near(chord(now()), 60 + i * 5), 0, .5, fx)}
export function slam() {if (!go()) return; const c = chord(now()); note(now(), 'dum', BAND.dum[0][0], 0, .7, fx); for (const m of [55, 60, 64]) note(now(), 'marimba', near(c, m), 0, .4, fx)}
export const bench = () => ({song: song?.id, id: songId, key: song?.key, lead: song?.tune, hand: song?.hand, came, on: on.map(o => ({...o})), hits, full, tense, queen, tape: !!tape, bar: bars(), show: !!show, log: log.splice(0), runs, mus, fx, beat: ctx && song ? beat(ctx.currentTime) : null, now: ctx?.currentTime, line: line.w.length + line.b.length, bus: fx});   // for the tests
