// Red Queen's music and sounds. The song is a recording; the phone only presses play.
//
// A song belongs to a puzzle, and solving it is how it is played (Marcos, 26 Dec: "split the melody apart and let the player try to play it while he
// solves it"). It is written by hand and recorded (scripts/red-queen/music/score.mjs, press.mjs) as one tune of sixteen bars, sung through by every
// piece's instrument, each on its own; here they all run on one clock and only who is heard changes. The tune never stops, jumps or starts over:
//   - the band waits on a vamp. The first move starts the tune, from its first note, on the next beat.
//   - each move hands it to the piece that moved, on the next of its notes that falls on a beat, a little louder as it comes in. The one that was
//     singing drops to a second under it for a bar, and goes. The same piece moved again is joined by its own second.
//   - black answers with a low line under the tune, and it stays while black threatens the pawn or the red queen.
//   - a block brings drums for a while; a capture, two bars of them. The pawn crowned is a run up and everyone at once, four bars.
//   - a move black answers by taking your last pawn or queen: the song turns as the move lands, and the blow falls on its beat (doom).
//   - in blue: the puzzle gone wrong (track.js), the same tune goes on over darker chords, one singer and a few of the band, until it is put right.
//   - the red square is the tune as a fanfare; a lost puzzle, the tune in the minor, slow, one singer left.
// Never a new melody, nor a cut, for each move: he moves every two seconds or so, a bar, and all that is left is first bars (4.6.8: "Melody seems
// to stumble"). What you touch (wood on felt, a shush, a key) answers at once, from songs/band.mp3. Change the music there, never here.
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
const shelf = new Map(), get = name => fetch(new URL('songs/' + name, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status));   // shelf: the next song's files, still closed
function open(name) {
  const had = shelf.get(name); shelf.delete(name);
  return (had ? had.catch(() => get(name)) : get(name)).then(b => {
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
// a stretch of a recording: a source and a gain, no more. Kept in a list so it can be hushed. A song another way (vary, below) has its buffers marked with
// their pace, r: from and dur are always the seconds you hear
function strike(b, t, from, dur, vol, out, list, tag) {
  const s = ctx.createBufferSource(), g = ctx.createGain(), r = b.r ?? 1; s.buffer = b; g.gain.value = vol; if (r !== 1) s.playbackRate.value = r; s.connect(g).connect(out); s.start(t, Math.max(0, from) * r, dur * r); s.onended = () => {g.disconnect(); const i = list.indexOf(o); if (i >= 0) list.splice(i, 1)};
  const o = {t, s, g, end: t + dur, tag}; list.push(o); log.push([tag, t, vol, dur]); if (log.length > 400) log.splice(0, 200); return o;
}
// what is still to come from a time on is taken back; what sounds then dies away
function hush(list, t, c = .08, only = null, to = Infinity) {for (const o of [...list]) {if (only && o !== only || o.t >= to - .004) continue; if (o.t >= t - .004) {o.s.onended = null; try {o.s.stop()} catch {} o.g.disconnect(); list.splice(list.indexOf(o), 1)} else if (o.end > t) {o.g.gain.setTargetAtTime(0, t, c); try {o.s.stop(t + c * 6)} catch {}}}}
// one of the small sounds, from the tape
const HEARD = {kalimba: [.75, -.3], marimba: [.95, .3], seed: [1, -.45], seed2: [1, -.45], jingle: [1, .4], tak: [1, -.12], ka: [1, -.2]}, loose = [];
function note(t, ins, m, vel) {
  if (!tape) return; const zs = BAND[ins]; let z = zs[0]; for (const q of zs) if (Math.abs(q[0] - m) < Math.abs(z[0] - m)) z = q; t = Math.max(t, ctx.currentTime);
  const o = strike(tape, t, tapeAt + z[1], z[2], vel * (HEARD[ins]?.[0] ?? 1), desk(HEARD[ins]?.[1] ?? 0, fx), loose, ins); if (m) o.s.playbackRate.value = 2 ** ((m - z[0]) / 12);
}

// ---- the song -----------------------------------------------------------------------------------------------------
// Seventy songs (songs/index.js has them set by set, in order): ten to a set for the first five sets, twenty for Grandmaster. A set's puzzles 1 to 9 play
// its first nine; 10 to 18 the same nine another way; 19 the first once more, another way again; 20 the tenth, the set's finale. Grandmaster has one for
// each of its twenty. The other eight sets play one of those six another way, at another hour: WAYS. Home plays the player's set, one song after another;
// How to, the first five of every set (Marcos, 26 Dec: "On main we loop between the 10 songs of the current set for the player. For how to we reuse the
// first 5 songs of each set"; "add variations so it's not as heavy for the rest of the sets").
// Another way weighs nothing, it is the same recording: up, so many semitones higher or lower and that much quicker or slower with it, as a tape would
// (two down is the same town at night); and VARS, how far round the pieces the voices are traded, and which quarter of the
// tune it is taken up from (a duet's voices are never traded, so its three ways are three places to start).
const SETS = []; for (const [k, s] of SONGS.entries()) (SETS.find(q => q.id === s.set) ?? SETS[SETS.push({id: s.set, k: []}) - 1]).k.push(k);
const FIRSTS = SETS.flatMap(s => s.k.slice(0, 5)), VARS = [[0, 0], [1, 2], [0, 1], [1, 0], [2, 2], [0, 1]];
// for each set of the puzzle box: whose songs, how many semitones up, and the first of its VARS
const WAYS = [['kinder', 0, 0], ['school', 0, 0], ['university', 0, 0], ['pairs', 0, 0], ['pressure', 0, 0],
  ['university', -2, 3], ['school', -1, 3], ['pressure', 1, 3], ['pairs', -2, 3], ['grandmaster', 0, 0],   // Intrigue, Crowds, Hunters, Gridlock; Grandmaster
  ['grandmaster', -1, 1], ['grandmaster', 1, 3], ['grandmaster', -2, 2], ['grandmaster', 2, 4]];   // Capablanca, Kasparov, Magnus, Bobby Fischer
const way = set => {const [id, up, v] = WAYS[set % WAYS.length]; return {own: (SETS.find(s => s.id === id) ?? SETS[0]).k, up, v}};
// what game.js asks for: a puzzle from 0, a lesson from 1000, home as -1 less its set
const plan = i => {
  if (i >= 1000) return {k: FIRSTS[(i - 1000) % FIRSTS.length], v: 0, up: 0};
  const {own, up, v} = way(i < 0 ? -1 - i : Math.floor(i / 20)), n = i % 20, end = own.length - 1; if (i < 0) return {k: own[0], v, up};
  return n === 19 ? {k: own[end], v, up} : n >= end * 2 ? {k: own[0], v: v + 2, up} : {k: own[n % end], v: v + (n >= end ? 1 : 0), up};
};
const TIMES = ['e', 'vamp', 'len', 'winLen', 'failLen', 'turn', 'bat', 'sat', 'yat'], each = (o, f) => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, f(x)]));
function vary(S, {v = 0, up = 0} = {}) {
  const O = S.org, r = 2 ** (up / 12), [round, q4] = VARS[v % VARS.length], vs = Object.keys(O.to).filter(k => /^[pnbr]$/.test(k)), n = vs.length, by = O.pair ? 0 : round % n;
  for (const k of TIMES) S[k] = O[k] / r; for (const b of [S.band, S.solo, S.brink]) b.r = r; S.key = O.key + up; S.at = each(O.at, x => x / r); S.to = each(O.to, x => x / r); for (const k of ['ch', 'chV', 'chB']) S[k] = O[k].map(c => c.map(p => ((p + up) % 12 + 12) % 12));
  if (by) vs.forEach((w, i) => {const q = vs[(i + by) % n]; S.to[w] = O.to[q] / r; S.to[w + '2'] = O.to[q + '2'] / r}); S.half = S.len * q4 / 4; S.v = v; S.up = up; return S;
}
let homeSet = 0, homeAt = -1;
const atHome = () => tour && typeof songId === 'number' && songId < 0, homeNext = () => {const l = way(homeSet).own; return l[(homeAt + 1) % l.length]};
let song = null, songId = null, wanted = -1, pending = null, scene = 'home', show = null, tense = false, tour = true;
// what plays: V the vamp, S the tune, W the ending (home plays a song whole), since t0 and until next
let cur = null, bars = 0, lead = '', full = 0, duet = false, epic = false, blue = false, spun = false, last = 0, past = [];
const owed = {low: 0, drums: []}, files = S => [S.f + '.mp3', S.f + '-l.mp3', S.y + '.mp3'], main = [], hits = [], sung = [], on = new Map(), ready = new Map();
// a phone has room for one song at a time beside the board: the one before is let go of first, and the next one's three files are
// opened one after another (it held both at the end of every puzzle, up to 230 MB, and iOS began the page again: 27 Dec, "App restarts suddenly after a
// puzzle is complete"). gone: when the last one has died away
let gone = null;
const letGo = () => {ready.delete(song.k); song = null; past = []; gone = new Promise(ok => setTimeout(ok, 220))};
const fetchSong = k => {
  if (!ready.has(k)) {const S = SONGS[k], p = (async () => {await gone; const o = []; for (const f of files(S)) o.push(await open(f)); return o})().then(([a, l, y]) => {const org = {...S, bat: a.at + .5, sat: l.at + .5, yat: y.at + .5}; return {...org, org, half: 0, k, band: a.b, solo: l.b, brink: y.b}}); p.catch(() => ready.delete(k)); ready.set(k, p)}
  for (const q of ready.keys()) if (q !== k && q !== wanted) ready.delete(q);   // the one asked for, no more: each is 50 to 115 MB open
  return ready.get(k);
};
const want = (k, then, v) => {wanted = k; if (song?.k === k) {pending = null; then?.(vary(song, v)); return} fetchSong(k).then(S => {if (wanted === k) {pending = vary(S, v); S.then = then; pump()}}, () => {})};
export function setSong(i) {
  if (i === songId) return; songId = i; const had = song; tour = i < 0; part(); let {k, ...v} = plan(i);
  if (i < 0) {const s = -1 - i, l = way(s).own; homeAt = s === homeSet ? (homeAt + 1) % l.length : 0; homeSet = s; k = l[homeAt]}   // home: on to the set's next song each time back
  if (song && song.k !== k) letGo();
  want(k, S => {if (S === had && ctx) from(ctx.currentTime + .3)}, v); blue = false;
  const n = plan(i + 1).k; if (i >= 0 && n !== wanted) later(() => {if (songId === i) {const l = files(SONGS[n]); for (const k of shelf.keys()) if (!l.includes(k)) shelf.delete(k); for (const k of l) if (!shelf.has(k)) {const p = get(k); p.catch(() => shelf.delete(k)); shelf.set(k, p)}}});   // the next one is on the phone before it is asked for
}
export const songs = SONGS.map(s => [s.id, s.name, s.set]);   // the bench plays them by name, whole, in their right order
export function listen(id) {songId = 'bench'; tour = true; wake(); want(SONGS.findIndex(s => s.id === id), () => {if (ctx) {if (show) {hush(show.list, ctx.currentTime, .05); show = null} from(ctx.currentTime + .08)}})}
// a song belongs to its puzzle and stops with it (Marcos, 26 Dec: "The songs keep playing into the next puzzle"): it goes at once, the ending too, and
// the next one doesn't wait for it. early: what moved before that one was open
let early = '';
function part() {early = ''; if (!ctx || !song) return; const t = ctx.currentTime + .02; if (show) {hush(show.list, t, .12); show = null} hush(main, t, .12); hush(hits, t, .05); quiet(t); hush(loose, t, .05); cur = null; past = []; owed.low = 0; owed.drums = []}
const beatLen = () => song.beat * song.e, barLen = () => song.m * song.e;
const grid = (t, b) => cur ? cur.t0 + Math.ceil((t - cur.t0) / b - .001) * b : t, beat = t => song ? grid(t, beatLen()) : t, bar = t => song ? grid(t, barLen()) : t;
// the notes of the tune, or of black's line, a voice may come in on: the first of them from t on
const noteOn = (t, l = song.on) => {if (cur.n !== 'S') return beat(t); const x = (t - cur.t0) / song.e - .02, q = l.find(o => o >= x); return q == null ? cur.next : cur.t0 + q * song.e};
const swell = (o, t) => {const g = o.g.gain; g.setTargetAtTime(1.35, t, .02); g.setTargetAtTime(1, t + barLen() * .7, .35)};
// voice v is heard from t on; it has been running all along
function sing(v, t, until = Infinity, loud = false) {
  const t0 = t >= cur.next - .01 && cur.n === 'S' ? cur.next : cur.t0, x = t - t0; let o = on.has(v) && sung.find(q => q.tag === v && q.t <= t + .01 && q.end > t + .5 && !q.off);
  if (!o) {quit(v, t); o = strike(song.solo, t, song.sat + song.to[v] + x, song.len - x + 1.5, 1, bed, sung, v)}
  if (loud) swell(o, t); on.set(v, until);
}
function quit(v, t, c = .045) {
  on.delete(v); for (const o of [...sung]) if (o.tag === v && !o.off) {o.g.gain.cancelScheduledValues(t); if (o.t >= t - .004) hush(sung, o.t, 0, o); else {o.off = true; o.g.gain.setTargetAtTime(0, t, c); try {o.s.stop(t + c * 8)} catch {}}}
}
const quiet = (t, c) => {for (const v of new Set([...on.keys(), ...sung.map(o => o.tag)])) quit(v, t, c)};
// the band: the vamp, the sixteen bars, or the same with everyone, taken up wherever the tune is
const band = (n, t, t0 = t) => strike(song.band, t, song.bat + song.at[n] + t - t0, {V: song.vamp, W: song.winLen}[n] + 1.5 || song.len - (t - t0) + 1.5, n === 'W' ? .8 : 1, bed, main, n);
function from(t) {hush(main, t, .05); hush(hits, t); quiet(t); lead = ''; full = 0; duet = epic = spun = false; past = []; owed.low = 0; owed.drums = []; band('V', t); cur = {n: 'V', t0: t, next: t + song.vamp}; bars = t}
// epic: the last song of a set has everyone from the crowning to the end
const plain = () => blue && !tour ? 'B' : epic ? 'F' : 'S';
function begin(t) {const t0 = t - (tour ? 0 : song.half); hush(main, t, .06); band(plain(), t, t0); cur = {n: 'S', t0, next: t0 + song.len, lap: 0, blue: plain() === 'B'}; bars = t; full = 0; duet = epic = false}
// the tune goes to piece w at t; crown: with its second at once, for the queen. In blue it is alone. A song with a pair (006, the bishop and the queen) has
// the other of the two go on turning round whoever has the tune, from the crowning to the end
function hand(w, t, crown = false) {
  if (crown) duet = true;
  const old = lead, other = duet && !cur.blue && song.pair?.includes(w) ? song.pair.replace(w, '') + '2' : ''; for (const v of [...on.keys()]) if (v !== 'low' && v !== w && v !== w + '2' && v !== other) quit(v, t);
  if (other) {quit(w + '2', t); if (on.has(other)) on.set(other, Infinity); else sing(other, t)} else if (cur.blue && !crown) quit(w + '2', t); else if (crown || old === w) sing(w + '2', t); else if (old) sing(old + '2', t, bar(t + barLen() * 1.02));
  sing(w, t, Infinity, true); lead = w;
}
function everyone(t) {const t0 = t >= cur.next - .01 ? cur.next : cur.t0; for (const o of [...main]) if (o.tag !== 'run up') hush(main, t, .05, o); band('F', t, t0); epic = !!song.epic && !tour; full = epic ? 0 : t + (song.pair ? 2 : 4) * barLen()}
// in blue: whoever has the tune, and nobody under it (the seconds and black's line belong to the other chords)
const alone = t => {for (const v of [...on.keys()]) if (v !== lead) quit(v, t)};
// home and the bench: the song whole, its pieces handing the tune on every four bars, everyone for the last eight, the ending, and round again
function round(now) {
  const k = Math.floor((now + .35 - cur.t0) / (4 * barLen()) + .001); if (cur.n !== 'S' || cur.k === k || k < 0 || k > 3 || song.k !== wanted) return; cur.k = k; const t = Math.max(now + .03, cur.t0 + k * 4 * barLen());
  const w = song.line[(cur.lap * 4 + k) % song.line.length]; hand(w, noteOn(t)); if (cur.lap && k > 1) {everyone(noteOn(t)); full = Infinity}
}
function pump() {
  if (!ctx || ctx.state !== 'running') return; const now = ctx.currentTime;
  if (show && now >= show.end) show = null;
  if (pending && (!show || now >= show.free)) {const t = song ? beat(now + .05) : now + .06, S = pending; pending = null; if (show) {hush(show.list, t, .15); show = null} const e = early; early = ''; song = S; from(t); S.then?.(S); if (e && !tour) say(e, t - .03, e === '@')}
  if (!song || !cur) return;
  if (now > cur.next + .5) return from(now + .06);   // the page was away: on from the top, no catching up
  for (const [v, u] of [...on]) if (u < now + .3) quit(v, u);
  if (full && now > full - .3) {const t = bar(full - .02); full = 0; if (cur.n === 'S' && t < cur.next - .1) {hush(main, t, .06); cur.blue = plain() === 'B'; band(plain(), t, cur.t0); if (cur.blue) alone(t)}}
  if (cur.n === 'S' && !full && !show && cur.blue !== (plain() === 'B') && now > cur.t0 - .1) {const t = bar(now + .05); if (t < cur.next - .5) {cur.blue = !cur.blue; hush(main, t, .09); band(plain(), t, cur.t0); if (cur.blue) alone(t)}}
  if (now > cur.next - .4) {
    const t = cur.next, lap = cur.lap ?? 0;
    if (cur.n === 'S' && !(tour && lap)) {   // round again. Nobody moving, the band has the first four bars to itself
      const rest = !tour && t - last > song.len ? 4 * barLen() : 0, vs = [...on.keys()]; band(plain(), t); cur = {n: 'S', t0: t, next: t + song.len, lap: lap + 1, blue: plain() === 'B'}; full = 0;
      for (const v of vs) if (!sung.some(o => o.tag === v && o.t > t - .02)) {const x = v === 'low' ? 0 : rest; strike(song.solo, t + x, song.sat + song.to[v] + x, song.len - x + 1.5, 1, bed, sung, v)}
    } else if (cur.n === 'S') {quiet(t); hush(main, t, .06); band('W', t); full = 0; cur = {n: 'W', t0: t, next: t + Math.ceil(song.winLen / barLen() + .4) * barLen()}; if (atHome()) fetchSong(homeNext())}   // home: the set's next song is opened while this one ends
    else if (cur.n === 'V' && tour && !show) {begin(t); cur.lap = 0} else {const done = cur.n === 'W'; from(t); if (done && atHome()) {const {own, ...v} = way(homeSet); homeAt = (homeAt + 1) % own.length; want(own[homeAt], null, v)}}
  }
  if (show || !musOn) {if (bars < now) bars = bar(now + .02); return}
  if (tour) {round(now); return}
  // black's line, for as long as it is owed, and the drums, from the next beat and then a bar at a time
  if (cur.n === 'S') {
    if (cur.blue) owed.low = 0; else if ((tense || owed.low) && now >= cur.t0 - .1) {const u = owed.low ? bar(now + owed.low * barLen()) : bar(now + 1.02 * barLen()); owed.low = 0; if (on.has('low')) on.set('low', Math.max(on.get('low'), u)); else sing('low', noteOn(now + .03, song.lows), u)}
    if (owed.drums.length && now >= cur.t0 - .1) {
      if (bars < now) {const t = beat(now + .03), x = (t - cur.t0) % barLen(), i = barLen() - x < .02 ? 0 : x; strike(song.solo, t, song.sat + song.to['D' + owed.drums.shift()] + i, barLen() - i + .5, 1, bed, hits, 'drums'); bars = t + barLen() - i}
      while (owed.drums.length && bars < now + .3) {strike(song.solo, bars, song.sat + song.to['D' + owed.drums.shift()], barLen() + .5, 1, bed, hits, 'drums'); bars += barLen()}
    }
  }
}
const chord = t => {if (!song) return [0, 4, 7]; if (!cur) return song.chV[0]; const l = cur.n === 'S' ? cur.blue ? song.chB : song.ch : song.chV, n = l.length; return l[((Math.floor((t - cur.t0) / barLen() + .02) % n) + n) % n]};
const near = (c, m) => {for (let d = 0; d < 7; d++) for (const x of [m + d, m - d]) if (c.some(p => ((x - p) % 12 + 12) % 12 === 0)) return x; return m};
// a piece moved: the tune is its own now. One this song has no player for borrows another's
function say(c, t, crown = false) {
  if (!musOn || show || tour) return; if (!song || song.k !== wanted) {early = crown ? '@' : c; return} if (!cur) from(t);
  if (c === '@' && spun) {spun = false; return}   // the pawn's own last step: promote has it already
  let w = /[rnb]/i.test(c || '') ? c.toLowerCase() : /k/i.test(c || '') ? 'r' : 'p'; if (!(w in song.to)) w = song.line.find(k => k !== 'p') ?? 'p';
  past.push({n: cur.n, lead}); if (past.length > 200) past.shift(); spun = crown; last = t;
  if (cur.n !== 'S') {const T = beat(t + .03); quiet(T); begin(T); lead = ''; hand(w, T); if (!crown) return}
  if (!crown) return hand(w, noteOn(t + .03));
  // crowned: a run up, two beats of it or what there is room for, into a crash and everyone, as the queen comes out of her spin
  const T = beat(t + .72), S = T - 2 * beatLen(), a = Math.max(S, S + Math.ceil((t + .02 - S) / song.e * 2) * song.e / 2);
  strike(song.band, a, song.bat + song.at.G + a - S, T - a + 2.2, 1, bed, main, 'run up'); everyone(T); hand(w, noteOn(T - .02), true);
}
export function where() {return song && cur && ctx ? {song: song.id, on: cur.n, bar: +((ctx.currentTime - cur.t0) / barLen()).toFixed(2), sings: lead, ...(cur.blue ? {blue: 1} : {})} : null}   // for the move log
export function mood({tense: t = false, queen: q = false} = {}) {tense = !!t && !q}
// the puzzle gone wrong, or put right again (track.js): at the next bar
export function track(bad) {blue = !!bad}
export function table() {}   // who is on the board no longer changes the band
const go = () => sfxOn && wake() && ctx.state !== 'closed' && !!tape, now = () => ctx.currentTime;
const tap = (t, vel, m = 67) => note(t, 'block', m, vel), breath = (t, m, vel) => note(t, 'shush', m, vel);
const drums = l => {if (song && !show && owed.drums.length < l.length) {owed.drums = [...l]; pump()}};

// ---- the show: a puzzle won or lost ------------------------------------------------------------------------------
// The song stops on the beat and its ending plays. done: the song is over, won or lost, and the next move, or a reset, starts it again
function stage(len, free, t = now() + .04, done = false, sad = false) {
  const b = sad ? grid(t, song.e) : beat(t), list = []; if (done) {hush(main, b, sad ? .22 : .05); owed.low = 0; owed.drums = []; past = []} else {from(b + len); hush(main, b, .05, null, b + len)}
  hush(hits, b, .05); quiet(b, sad ? .16 : .045); if (!sad) hush(loose, b, .05); if (done) cur = null; show = {t: b, list, free: b + free, end: b + len}; return b;
}
const over = t => {if (show && t < show.end) {const b = Math.max(t, now() + .03); hush(show.list, b, .1); show = null; from(b)}};   // a move while the band is still taking its bow: on with it
export const fanfares = SONGS.map(s => ({name: 'Ending', of: s.id}));
const win = (till = 0) => {const b = stage(song.winLen + (song.epic ? 3 : 1.4), song.winLen * .75, undefined, true); strike(song.band, b, song.bat + song.at.W, till || song.winLen + (song.epic ? 3.6 : 1.7), 1, musOn ? bed : fx, show.list, 'win'); return b};
export function fanfare(which) {if (!go()) return; if (SONGS[which] && song?.k !== which) {songId = 'bench'; tour = true; part(); return want(which, () => win())} if (song) win()}
// She stands on a guarded red square (Marcos, 25 Dec: "start sort of hint of win fanfare and then black takes and
// wawawauu"): the first beats of the ending she thinks she has. Returns the ms until the beat it breaks off on
export function almost() {if (!go() || !song || !cur) return 0; const d = Math.max(2, Math.round(1.1 / beatLen())) * beatLen(), b = win(d + .1); return (b + d - now()) * 1000}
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
// a lost puzzle (Marcos, 26 Dec: "On game over the song ought to feel sad"; "the change of tune feels abrupt, may be some percussion to start the change
// (since is usually after a black takes)"): on the very take, a hit and drums that slow down as the band dies away under them, and into the tune in the
// minor, slow, one singer left. Then nothing until you try again. kick starts it, with the last pawn or queen taken; resign when nothing was
const lose = t => {const b = stage(song.failLen + 1.4, song.failLen * .6, t, true, true); strike(song.band, b, song.bat + song.at.X, song.failLen + 1.5, 1, musOn ? bed : fx, show.list, 'lost')};
// the turn into it: a move black will answer with the last blow, known as it lands. The band stops, a roll and a climbing bass take over, and the blow falls on
// the beat. Returns the ms until then, 0 when there is no song to turn
export function doom() {
  if (!go() || !musOn || !song || !cur || show || tour || song.k !== wanted) return 0;
  const t = now() + .03, T = beat(t + .95), a = Math.max(t, T - song.turn), list = [];
  hush(main, a, .07); hush(hits, a, .05); quiet(a, .1); owed.low = 0; owed.drums = []; past = []; cur = null; show = {t: T, list, free: T + song.failLen * .6, end: T + song.failLen + 1.4};
  strike(song.brink, a, song.yat + song.turn - (T - a), T - a + .5, 1, bed, list, 'turn'); strike(song.band, T, song.bat + song.at.X, song.failLen + 1.5, 1, bed, list, 'lost');
  return (T - now()) * 1000;
}
export function resign() {if (go() && song && cur && !show) lose()}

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
// set down: wood on felt as it lands, and the tune goes to the piece. piece: the letter of what moved, as the board has it. Black's
// answer is two bars of its low line, and more for as long as it threatens the pawn or the red queen (mood)
export function down(dark = false, delay = 0, piece = '') {
  if (!go()) return; const at = now() + delay; tap(at, .3, dark ? 57 : 64);
  if (!piece || show && at < show.t + 1.5) return;   // a hop of her dance, or the very move that won: the ending plays on (its own landing used to cut it off)
  over(at); if (dark) {if (song && !tour) owed.low = 2} else say(piece, at);
}
// a piece taken: wood on wood as it is struck, and from the next beat two bars of the song's own drums. One of yours taken: only black's line. duel: two
// people at the big board, where every capture is somebody's win
export function kick(delay = 0, piece = '', duel = false, last = false) {
  if (!go()) return; const t = now() + delay; tap(t, .75, 79); breath(t + .08, 82, .22); breath(t + .26, 77, .14);
  if (last && song && cur && !show && !tour) return lose(t); if (duel || !/[RNBQ*@]/.test(piece)) drums([2, 3]);
}
// a block bursting up: the ground shakes at once, and the drums are in for a while, and off with a fill
export function rise() {if (!go()) return; note(now(), 'far', 0, .8); if (song) drums(barLen() < 1.7 ? [0, 1, 2, 1, 0, 1, 2, 3] : [0, 1, 2, 3])}
// the pawn spinning into the red queen: everyone at once, if her move hasn't brought them in already
export function promote() {if (!go()) return; over(now()); say('@', now(), true)}
// a run of plucks up the chord from the beat
function run(ins, start, n, vel) {const b = beat(now() + .02), c = chord(b + .05), s = song ? song.e / 2 : .1; let i = 0; for (let y = near(c, start); i < n && y < 104; y++) if (c.some(p => ((y - p) % 12 + 12) % 12 === 0)) note(b + s * i++, ins, y, vel * (1 - i * .04))}
export function gather() {if (!go()) return; over(now()); if (song && song.k === wanted && !tour && cur?.n !== 'V') from(beat(now() + .05)); run('kalimba', 74, 8, .4)}
export function undo() {if (!go()) return; over(now()); tap(now(), .2, 62); if (song && !cur && !tour && song.k === wanted) return from(now() + .05); const p = past.pop(); if (!p || !song || !cur || tour || cur.n !== 'S') return; if (p.n !== 'S') return from(beat(now() + .05)); const l = past; if (p.lead && p.lead !== lead) hand(p.lead, noteOn(now() + .05)); past = l}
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
export const bench = () => ({song: song?.id, way: song && [song.v, song.up], id: songId, tour, scene: cur?.n, t0: cur?.t0, blue: !!cur?.blue, lead, on: [...on.keys()], full, beat: song ? beatLen() : 0, bar: song ? barLen() : 0, tense, show: !!show, tape: !!tape, now: ctx?.currentTime, bus: mus, fx, src: main.length + sung.length + hits.length, log: log.splice(0)});   // for the tests
