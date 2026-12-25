// Red Queen's music and sounds (Marcos, 17 Dec: "a beatbox of sort but for classic music, happier like the cubes,
// flute, piano, and the board should sound like they are part of the same song ... The game has to feel like you are
// making a symphony"). Nothing is recorded: every note is made here with Web Audio, as The Cubes' are.
//
// Second pass (Marcos, 17 Dec: "the notes a piece makes has to change a bit the pitch but same instrument in a rhythmic
// way when you move a piece ... then it calms down if the user doesn't move anything, if they keep moving the app tries
// to make the song work with it, swoosh also has to be more melodic ... it has to be adaptive"): the conductor below.
// Third (Marcos, 17 Dec: "after a piece sounds that instrument doesn't [go] down again trying to make a melody? Also each
// puzzle tries to make its own song, slightly different flutes and blips, and pianos"): a move's note carries on down
// the scale on the beat until the next move, and every puzzle has its own song, made from the box's by a seed.
// Fourth (Marcos, 18 Dec: "Slower tempo the songs, too upbeat. And let's redo it with your new learnings, step move should
// be a jingle that can jump into it if player moves fast, know that the melody has to work with black pieces immediate
// reply"): one line of notes that both sides write into, below; the songs an andante.
//
// Fifth (Marcos, 25 Dec: "Some of the tunes when the player moves a pieces break the song, they need to play together.
// Always nice the shire like tunes. Also lets develop at least 10 different success fanfares that may go along with
// certain type of specific songs. Fix the engine and use it to improve this"): a move's line is planned against what the
// song is about to play (the planner), the band rests while a fanfare or a sigh plays (the show), three pastoral tunes
// join the four pieces, and each of the seven has two fanfares of its own. scripts/red-queen/music/judge.mjs counts the
// clashes over every puzzle's song.
//
// One clock for everything. A little allegretto for flute and piano (32 bars, round and round) runs on it; every sound
// the board makes is drawn from the chord of the bar it falls in and lands on the beat, so a game is a line played over
// the piece:
//   pick        a finger on a piece: the move's voice, softly, a step toward its next note
//   woosh       the piece lifted into the hand: three pitched shushes up the chord
//   shhh        while it moves over the board: a shush on each beat, walking the chord, up as it rises up the board
//   badam       set down: the voice's next note, then the line it starts, stepping down the scale until the next move
//   tukutootoo  a piece knocked off the board: four flute notes falling, and its shushes away
//   bilibilibiluu  the pawn spinning into the red queen: the piano running up the chord, a trill, a held top note
//   fanfare     the red square reached: celesta sparkle (Tinkerbell), then one of the song's own two fanfares, home
//   and the keys: each a note or two of the chord, up to open, down to close
// In the box the piano carries the box's tune; in a puzzle the flute carries that puzzle's. Sound (the board and keys)
// and Music (the piece) are two switches, remembered. iOS opens sound only from a touch and follows the silent switch.
const P = k => {try {return localStorage.getItem(k) !== 'off'} catch {return true}};
const KS = 'red-queen-sound', KM = 'red-queen-music';
let sfxOn = P(KS), musOn = P(KM);
export const soundOn = () => sfxOn, musicOn = () => musOn;
export function setSound(v) {sfxOn = v; try {localStorage.setItem(KS, v ? 'on' : 'off')} catch {} if (v) wake()}
export function setMusic(v) {musOn = v; try {localStorage.setItem(KM, v ? 'on' : 'off')} catch {} if (wake()) musBus.gain.setTargetAtTime(musLevel(), ctx.currentTime, .3)}
// the music lowered under a game that wants the room for its own sounds (Marcos, 20 Dec: "Music a bit quieter on red
// chess, the clock louder"): Red Chess plays it at 60%
let duckBy = 1;
const musLevel = () => musOn ? LEVEL.music * duckBy * (show?.on ? .12 : 1) : 0;
export function duck(k = 1) {duckBy = k; if (ctx && musBus) musBus.gain.setTargetAtTime(musLevel(), ctx.currentTime, .4)}
export const bench = () => ({E: +E.toFixed(2), Ev: +Ev.toFixed(2), bpm: Math.round(bpm), song: songId, key: song.key, lh: song.lh, w: voice.w.m + song.key, i: voice.w.i, line: line.length, notes: heard.splice(0), away, tense, queen, chord: ctx ? chordAt(ctx.currentTime) : null, fan: lastFan});   // for the bench

const LEVEL = {music: .30, fx: .85, verb: .22};
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const tones = (c, lo, hi) => {const pcs = c.map(m => ((m % 12) + 12) % 12), r = []; for (let m = lo; m <= hi; m++) if (pcs.includes(m % 12)) r.push(m); return r};
const nearest = (c, m, lo, hi) => {const ts = tones(c, lo, hi); return ts.length ? ts.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a) : m};

// ---- the songs -----------------------------------------------------------------------------------------------------
// Written in G; a song is played in its own key, so everything here is moved by song.key when it sounds.
const CH = {G: [43, 47, 50], Em: [40, 43, 47], C: [48, 52, 55], D: [50, 54, 57], Am: [45, 48, 52], D7: [50, 54, 57, 60], Bm: [47, 50, 54]};
// each bar: its chord and the tune, as [midi or 0 for a rest, sixteenths]
const A = [
  ['G', [[74, 4], [71, 2], [74, 2], [79, 4], [78, 2], [76, 2]]],
  ['Em', [[76, 4], [79, 2], [76, 2], [71, 6], [0, 2]]],
  ['C', [[72, 2], [76, 2], [79, 2], [76, 2], [81, 4], [79, 4]]],
  ['D', [[78, 2], [76, 2], [74, 2], [72, 2], [71, 2], [69, 2], [74, 4]]],
  ['G', [[71, 4], [74, 2], [79, 2], [83, 4], [81, 2], [79, 2]]],
  ['C', [[76, 4], [79, 2], [76, 2], [72, 4], [76, 4]]],
  ['Am', [[69, 2], [72, 2], [76, 2], [81, 2], [79, 2], [76, 2], [72, 4]]],
  ['D', [[74, 4], [78, 2], [81, 2], [74, 8]]],
];
const A2 = [...A.slice(0, 6),
  ['D', [[81, 2], [78, 2], [74, 2], [78, 2], [76, 2], [74, 2], [72, 2], [71, 2]]],
  ['G', [[79, 4], [74, 2], [71, 2], [67, 8]]],
];
const B = [
  ['Em', [[79, 8], [78, 4], [76, 4]]],
  ['C', [[76, 8], [74, 4], [72, 4]]],
  ['G', [[74, 4], [71, 4], [67, 4], [71, 4]]],
  ['D', [[69, 8], [66, 4], [69, 4]]],
  ['Em', [[71, 4], [76, 4], [79, 4], [83, 4]]],
  ['Am', [[81, 8], [79, 4], [76, 4]]],
  ['D', [[78, 4], [81, 4], [86, 4], [84, 4]]],
  ['D7', [[83, 2], [81, 2], [79, 2], [78, 2], [76, 2], [74, 2], [72, 2], [69, 2]]],
];
// three more pieces in the same hand, so the puzzles have four times the tunes to draw from (Marcos, 18 Dec: "Let's
// quadruple the pool it can choose from"): a minuet's dotted steps, a gavotte's repeated notes and rests, and a
// barcarolle's long rocking notes. Each, like the first, has its opening (A, ending open on D), its close (A2, home on
// G) and its middle (B, ending on D7).
const M = {
  A: [['G', [[79, 6], [78, 2], [76, 4], [74, 4]]], ['C', [[72, 6], [74, 2], [76, 4], [79, 4]]], ['Am', [[81, 6], [79, 2], [76, 4], [72, 4]]], ['D', [[74, 4], [78, 4], [81, 8]]],
      ['G', [[83, 6], [81, 2], [79, 4], [74, 4]]], ['Em', [[76, 6], [78, 2], [79, 4], [71, 4]]], ['Am', [[72, 4], [76, 4], [74, 4], [72, 4]]], ['D', [[69, 4], [74, 4], [78, 8]]]],
  end: [['D', [[78, 4], [81, 4], [76, 4], [72, 4]]], ['G', [[71, 6], [74, 2], [79, 8]]]],
  B: [['Em', [[71, 2], [74, 2], [76, 2], [79, 2], [78, 2], [76, 2], [74, 2], [71, 2]]], ['Am', [[72, 2], [76, 2], [81, 2], [79, 2], [76, 4], [72, 4]]], ['D', [[74, 2], [78, 2], [81, 2], [78, 2], [74, 8]]], ['G', [[79, 4], [74, 4], [71, 8]]],
      ['C', [[76, 2], [79, 2], [84, 2], [83, 2], [81, 4], [79, 4]]], ['Bm', [[78, 4], [74, 4], [71, 4], [74, 4]]], ['Am', [[72, 4], [76, 4], [81, 4], [79, 4]]], ['D7', [[78, 4], [76, 4], [74, 4], [72, 4]]]],
};
const Gv = {
  A: [['G', [[0, 4], [74, 2], [74, 2], [79, 4], [74, 4]]], ['C', [[76, 2], [76, 2], [79, 4], [72, 4], [76, 4]]], ['G', [[74, 2], [76, 2], [74, 2], [71, 2], [67, 4], [71, 4]]], ['D', [[69, 4], [74, 2], [78, 2], [81, 8]]],
      ['Em', [[79, 2], [79, 2], [83, 4], [79, 4], [76, 4]]], ['Am', [[76, 2], [72, 2], [76, 2], [81, 2], [79, 4], [76, 4]]], ['C', [[72, 4], [79, 4], [76, 4], [74, 4]]], ['D', [[78, 4], [74, 4], [69, 8]]]],
  end: [['D', [[74, 2], [78, 2], [81, 2], [78, 2], [72, 4], [78, 4]]], ['G', [[79, 4], [71, 4], [67, 8]]]],
  B: [['Am', [[81, 4], [0, 2], [81, 2], [84, 4], [81, 4]]], ['Em', [[79, 4], [0, 2], [79, 2], [83, 4], [79, 4]]], ['C', [[76, 2], [79, 2], [84, 4], [83, 2], [81, 2], [79, 4]]], ['G', [[79, 4], [74, 4], [71, 4], [0, 4]]],
      ['Am', [[72, 4], [76, 4], [81, 4], [76, 4]]], ['D', [[78, 2], [81, 2], [78, 2], [74, 2], [78, 8]]], ['Em', [[79, 4], [76, 4], [71, 4], [76, 4]]], ['D7', [[74, 2], [72, 2], [71, 2], [72, 2], [74, 2], [78, 2], [81, 4]]]],
};
const Ba = {
  A: [['G', [[71, 6], [74, 2], [79, 6], [78, 2]]], ['Em', [[76, 6], [71, 2], [79, 8]]], ['C', [[76, 6], [79, 2], [84, 6], [83, 2]]], ['D', [[81, 8], [78, 8]]],
      ['G', [[79, 6], [78, 2], [76, 6], [74, 2]]], ['Bm', [[74, 6], [71, 2], [78, 8]]], ['C', [[76, 6], [72, 2], [79, 6], [76, 2]]], ['D', [[74, 16]]]],
  end: [['Am', [[72, 6], [76, 2], [81, 6], [78, 2]]], ['G', [[79, 16]]]],
  B: [['C', [[84, 6], [83, 2], [81, 6], [79, 2]]], ['G', [[79, 6], [78, 2], [74, 8]]], ['Am', [[76, 6], [79, 2], [81, 6], [76, 2]]], ['Em', [[79, 8], [71, 8]]],
      ['C', [[72, 6], [76, 2], [79, 6], [84, 2]]], ['D', [[81, 6], [78, 2], [74, 8]]], ['Em', [[76, 6], [79, 2], [83, 6], [81, 2]]], ['D7', [[78, 8], [72, 8]]]],
};
// and three from the green country (Marcos, 25 Dec: "Always nice the shire like tunes"): an air for a whistle, a lane
// tune for a fiddle that walks in dotted steps, and a hearth song rocking three, three and two. Our own melodies in that
// manner: they keep mostly to the five notes of the pentatonic, over open chords that come home from C to G as often as
// from D, on a harp.
const Air = {
  A: [['G', [[74, 6], [76, 2], [79, 4], [74, 4]]], ['C', [[76, 6], [74, 2], [72, 8]]], ['G', [[71, 4], [74, 4], [79, 6], [81, 2]]], ['D', [[81, 6], [79, 2], [74, 8]]],
      ['Em', [[83, 6], [81, 2], [79, 4], [76, 4]]], ['C', [[79, 6], [76, 2], [72, 4], [76, 4]]], ['G', [[74, 6], [71, 2], [74, 4], [79, 4]]], ['D', [[78, 4], [76, 4], [74, 8]]]],
  end: [['C', [[76, 4], [79, 2], [81, 2], [84, 4], [79, 4]]], ['G', [[74, 4], [71, 2], [69, 2], [67, 8]]]],
  B: [['C', [[84, 6], [81, 2], [79, 8]]], ['G', [[83, 6], [81, 2], [79, 4], [74, 4]]], ['Am', [[76, 6], [79, 2], [81, 8]]], ['Em', [[79, 4], [76, 4], [71, 8]]],
      ['C', [[72, 4], [76, 4], [79, 4], [84, 4]]], ['G', [[83, 4], [79, 4], [74, 8]]], ['Am', [[76, 4], [81, 4], [79, 2], [76, 2], [72, 4]]], ['D7', [[74, 4], [78, 4], [81, 8]]]],
};
const Lane = {
  A: [['G', [[67, 2], [71, 2], [74, 3], [76, 1], [74, 4], [71, 4]]], ['C', [[72, 2], [76, 2], [79, 3], [81, 1], [79, 4], [76, 4]]], ['G', [[74, 3], [76, 1], [79, 2], [81, 2], [83, 2], [81, 2], [79, 4]]], ['D', [[78, 2], [76, 2], [74, 4], [69, 4], [74, 4]]],
      ['Em', [[76, 3], [79, 1], [76, 2], [74, 2], [71, 4], [76, 4]]], ['C', [[79, 2], [81, 2], [84, 4], [79, 2], [76, 2], [72, 4]]], ['G', [[71, 2], [74, 2], [79, 4], [74, 2], [71, 2], [67, 4]]], ['D', [[69, 2], [74, 2], [78, 4], [74, 8]]]],
  end: [['D', [[81, 2], [79, 2], [78, 2], [76, 2], [74, 4], [69, 4]]], ['G', [[71, 3], [69, 1], [67, 12]]]],
  B: [['Em', [[83, 3], [81, 1], [79, 4], [76, 4], [79, 4]]], ['C', [[84, 3], [81, 1], [79, 4], [76, 8]]], ['G', [[83, 2], [81, 2], [79, 2], [74, 2], [79, 8]]], ['D', [[81, 3], [79, 1], [78, 4], [74, 8]]],
      ['Em', [[71, 2], [74, 2], [76, 2], [79, 2], [83, 4], [79, 4]]], ['Am', [[81, 3], [79, 1], [76, 4], [72, 4], [76, 4]]], ['C', [[79, 4], [76, 2], [79, 2], [84, 4], [79, 4]]], ['D7', [[81, 2], [79, 2], [78, 2], [76, 2], [74, 4], [72, 4]]]],
};
const Hearth = {
  A: [['G', [[79, 3], [74, 3], [76, 2], [74, 8]]], ['Bm', [[78, 3], [74, 3], [71, 2], [74, 8]]], ['C', [[76, 3], [79, 3], [81, 2], [84, 4], [79, 4]]], ['G', [[83, 3], [79, 3], [81, 2], [79, 8]]],
      ['Em', [[79, 3], [76, 3], [74, 2], [71, 8]]], ['C', [[72, 3], [76, 3], [79, 2], [76, 8]]], ['Am', [[81, 3], [79, 3], [76, 2], [72, 4], [76, 4]]], ['D', [[78, 3], [74, 3], [76, 2], [74, 8]]]],
  end: [['C', [[84, 3], [79, 3], [76, 2], [79, 4], [76, 4]]], ['G', [[74, 3], [71, 3], [69, 2], [67, 8]]]],
  B: [['Am', [[76, 3], [81, 3], [84, 2], [81, 8]]], ['G', [[83, 3], [79, 3], [74, 2], [79, 8]]], ['C', [[84, 3], [79, 3], [81, 2], [79, 8]]], ['Bm', [[78, 3], [74, 3], [78, 2], [71, 8]]],
      ['C', [[72, 3], [76, 3], [79, 2], [84, 4], [79, 4]]], ['G', [[83, 3], [79, 3], [81, 2], [74, 8]]], ['Am', [[72, 4], [76, 4], [81, 4], [76, 4]]], ['D7', [[78, 3], [81, 3], [78, 2], [74, 4], [72, 4]]]],
};
// the scale, and a step along it
const GM = [7, 9, 11, 0, 2, 4, 6];
const inKey = (m, key = song.key) => GM.includes((((m - key) % 12) + 12) % 12);
const walk = (m, n, key) => {const d = Math.sign(n); for (let k = 0; k < Math.abs(n);) {m += d; if (inKey(m, key)) k++} return m};
// new sections from the box's: a tune turned over (mirrored, read backwards, moved up the scale) and laid on another
// run of chords, its notes on the beat pulled to the new chord, the others to the scale; all of them end at home
const PROG = {
  P2: ['G', 'C', 'G', 'D', 'Em', 'C', 'D', 'G'],
  P4: ['C', 'D', 'G', 'Em', 'Am', 'D', 'G', 'G'],
  P5: ['G', 'D', 'Em', 'Bm', 'C', 'Am', 'D', 'G'],
};
function vary(src, prog, how) {
  return src.map(([, tune], i) => {
    const c = CH[prog[i]], notes = how === 'retro' ? [...tune].reverse() : tune; let s = 0;
    return [prog[i], notes.map(([m, l]) => {
      if (!m) {s += l; return [0, l]}
      let x = how === 'inv' ? 152 - m : how === 'shift' ? walk(m, 2, 0) : m;
      while (x > 88) x -= 12; while (x < 64) x += 12;
      x = s % 4 === 0 || i === 7 ? nearest(c, x, x - 5, x + 5) : inKey(x, 0) ? x : x + 1; s += l; return [x, l];
    })];
  });
}
// the four pieces, each with its five variations: 28 sections to open and middle a song with, 24 to close one
const BASES = [{A, A2, B}, ...[M, Gv, Ba].map(x => ({A: x.A, A2: [...x.A.slice(0, 6), ...x.end], B: x.B}))].map(({A, A2, B}) => ({
  pool: [A, B, vary(A, PROG.P4, 'inv'), vary(B, PROG.P5, 'shift'), vary(A2, PROG.P2, 'retro'), vary(A, PROG.P5, 'retro'), vary(B, PROG.P2, 'inv')],
  ends: [A2, vary(A, PROG.P4, 'inv'), vary(B, PROG.P5, 'shift'), vary(A2, PROG.P2, 'retro'), vary(A, PROG.P5, 'retro'), vary(B, PROG.P2, 'inv')],
}));
// the green ones aren't turned over or read backwards, which would cost them their manner: their notes are dotted, or a
// long one ends in a little step up the five notes
const FIVE = [7, 9, 11, 2, 4];
const five = (m, n) => {const d = Math.sign(n); for (let k = 0; k < Math.abs(n);) {m += d; if (FIVE.includes(m % 12)) k++} return m};
const dot = src => src.map(([c, tune]) => {let s = 0; const out = []; for (let i = 0; i < tune.length; i++) {const [m, l] = tune[i], q = tune[i + 1];
  if (l === 2 && q?.[1] === 2 && s % 4 === 0) {out.push([m, 3], [q[0], 1]); i++; s += 4} else {out.push([m, l]); s += l}} return [c, out]});
const turn = src => src.map(([c, tune], i) => [c, i === src.length - 1 ? tune : tune.flatMap(([m, l]) => l >= 8 ? [[m, l - 4], [five(m, m < 79 ? 1 : -1), 2], [m, 2]] : [[m, l]])]);
const GREEN = [Air, Lane, Hearth].map(x => ({A: x.A, B: x.B, A2: [...x.A.slice(0, 6), ...x.end]})).map(({A, B, A2}) => ({open: [A, dot(A), turn(A)], mid: [B, dot(B), turn(B)], ends: [A2, dot(A2), turn(A2)]}));
// the instruments' colours, the box's first
const FL0 = {vr: 5.3, vd: .007, o2: .1, br: .5, oct: 0}, PN0 = {br: 1, dec: 1, det: 0}, BL0 = {wave: 'triangle', cut: 9, dec: 1};
const rng = seed => () => {seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296};
const KEYS = [-2, 2, -5, 3, -4, 5, -1, 4, 1];
const songs = new Map();
function makeSong(i) {
  if (songs.has(i)) return songs.get(i);
  let sp;
  if (i < 0) sp = {base: 0, key: 0, bpm0: 84, lh: 'alberti', form: [A, A2, B, A2], fl: FL0, pn: PN0, bl: BL0};
  else if (i % 5 === 0 || i % 5 === 2) {
    // two songs in five are from the green country; the others are the ones their puzzles have always had
    const r = rng(i * 6007 + 29), pick = a => a[r() * a.length | 0], b = (i / 5 | 0) + (i % 5 ? 2 : 0), base = b % 3, g = GREEN[base], x = pick(g.open);
    sp = {
      base: 4 + base, green: true, key: KEYS[(i * 2 + 1) % KEYS.length], bpm0: [76, 84, 80][base] + (r() * 7 | 0), lh: 'harp',
      form: [x, pick(GREEN[r() < .7 ? base : r() * 3 | 0].mid), x, pick(g.ends)],
      fl: {ins: [r() < .8 ? 'whistle' : 'fiddle', r() < .8 ? 'fiddle' : 'whistle', r() < .5 ? 'fiddle' : 'whistle'][base], vr: 4.8 + r() * 1.2, vd: .004 + r() * .004, o2: .06 + r() * .08, br: .35 + r() * .3, oct: 0},
      pn: {br: .55 + r() * .3, dec: 1 + r() * .4, det: 0},
      bl: {wave: 'triangle', cut: 5 + r() * 4, dec: 1.1 + r() * .5},
    };
  } else {
    const r = rng(i * 7919 + 13), pick = a => a[r() * a.length | 0];
    const base = pick(BASES), pool = BASES.flatMap(b => b.pool), x = pick(base.pool); let y = pick(pool); while (y === x) y = pick(pool);
    const ends = base.ends;   // a song opens and closes in one piece, its middle may come from any
    sp = {
      base: BASES.indexOf(base), key: KEYS[i % KEYS.length], bpm0: 74 + (r() * 14 | 0), lh: ['arp', 'waltz', 'alberti', 'chorale'][i % 4],   // each of the left hand's ways, in turn
      form: [x, y, x, pick(ends.filter(e => e !== x))],
      fl: {vr: 4.6 + r() * 1.6, vd: .004 + r() * .008, o2: .04 + r() * .16, br: .3 + r() * .5, oct: r() < .3 ? 12 : 0},
      pn: {br: .6 + r() * .8, dec: .75 + r() * .6, det: r() < .35 ? .002 + r() * .004 : 0},
      bl: {wave: pick(['triangle', 'triangle', 'square', 'sine']), cut: 5 + r() * 8, dec: .7 + r() * .7},
    };
  }
  sp.form = sp.form.flat().map(([c, tune]) => {
    const on = new Map(); let s = 0; for (const [m, l] of tune) {if (m) on.set(s, [m + sp.key, l]); s += l}
    return {c: CH[c].map(m => m + sp.key), on};
  });
  songs.set(i, sp); return sp;
}
let songId = -1, song = makeSong(-1), pending = null;
// a puzzle's song comes in on the next beat, from its first bar
export function setSong(i) {if (i === songId) return; songId = i; if (!ctx) song = makeSong(i); else pending = makeSong(i)}

// THE RULES (Marcos, 25 Dec: "Same with the transformation, or piece taken. All part of the same song. Engine first. The
// engine follow the rules and you make the song with it"). Nothing in a game plays by itself: a move, a reply, a piece
// taken, a block, the crowning, a move taken back, each asks the engine for a line, and the engine writes it into the
// song that is playing.
//   1. One clock. A move lands on an eighth; the quickest run is in thirty-seconds of it.
//   2. One harmony. Every note is planned against the chord and the tune that will be sounding when it is heard.
//   3. The tune is in front. Nothing rubs a half step against it, and nothing turns it down.
//   4. One line a side. What happens changes the line that is singing (a take makes it tumble, a crowning makes it run
//      up), and never starts another on top.
//   5. A move brings a player in; the band grows with the game and thins out when it rests.
//   6. A win and a loss stop the band: they are its last bars, in the song's own manner, and the song starts again.
// What each event is, as music, is in SCORE.

// ---- the conductor -------------------------------------------------------------------------------------------------
// Energy: every move lifts it, and it sinks back on its own (a ~6 s fall) toward a floor, the box's lower than a
// puzzle's. The piece is played from it: calm, a held chord and the tune's long notes; awake, the left hand's figure;
// busy, in sixteenths, with a pizzicato answer, a shaker and the celesta doubling the tune. The tempo leans with it,
// a little: an andante, never a gallop.
let E = 0, Ev = 0, bpm = 104, S16 = 60 / bpm / 4, last = 0;
const floor = () => scene === 'play' ? .12 : 0;
const bump = x => {E = Math.min(1, E + x)};
// The lead: the moves are a melody, one line that both sides write into. White's move is a jingle: its note (a step on
// from its last: a rising sequence that falls back, eight moves to a cadence), then a little figure that asks or answers,
// or that sings along with the tune in thirds. Moving again before it ends, the new move jumps into the line on its next
// eighth, from the note it had reached, so fast play is one longer tune and not a pile of starts. Black's immediate reply
// is the answer to it: where black lands, white's figure gives way, black's voice (the same instrument, lower) moves
// against white's last step and comes home on the root, and white rings a chord note over it, so call and reply close as
// one phrase. Left alone a few seconds, a voice goes home and the next move starts a new phrase. The tune goes on in front:
// the lines are written around it (the planner), and each move brings a player into the band (the arrangement).
const CONTOUR = [2, 1, -1, 2, 1, 2, -3, -1];
const voice = {w: {home: 74, lo: 67, hi: 88, m: 74, i: 0, t: -9, hist: []}, b: {home: 55, lo: 48, hi: 64, m: 55, i: 0, t: -9, hist: []}};
const homeAll = () => {for (const v of Object.values(voice)) {v.m = v.home; v.i = 0; v.hist.length = 0} hush()};
let duck0 = 0, duck1 = 0;
// the line: notes waiting for their step, each a pitch or a figure's step to work out when it sounds
const line = [], sung = {w: 74, b: 55, dir: 1};   // sung: the last note each voice had, in the song's key as it sounds
const hush = () => {line.length = 0};
function lay(from, notes, only) {   // only: the voice whose notes it takes the place of; both, when a side moves
  for (let i = line.length - 1; i >= 0; i--) if (line[i].at >= from && (!only || line[i].v === only)) line.splice(i, 1);
  line.push(...notes); line.sort((a, b) => a.at - b.at);
}
const heard = [];
// The planner (Marcos, 25 Dec: "they need to play together"). A line used to be written on its own, by steps of the scale
// from the move's note, a sixteenth off the beat, and only notes on the beat were pulled to the chord: three notes in four
// missed the eighths and nearly half were outside the harmony. Now the score is read ahead: for every note still to come,
// what the song will have sounding under it is known, and the line is the cheapest path through the scale: near the
// shape it was meant to have, in the chord where it is long or on a beat, never a half step from the tune, glad of its
// thirds and sixths, moving by small steps. It is planned again if the mood turns while it is being sung.
//
// where a step of the clock falls in the score: its bar of the song and its place in it, or the show if one is on then
function at0(x) {
  const F = song.form;
  if (show && x >= show.from) {
    const e = show.from + show.len; if (x < e) return {show: x - show.from};
    return {b: F[Math.floor((x - e) / 16) % F.length], s: (x - e) % 16};
  }
  const n = Math.floor((x - bar0) / 16); return {b: F[(((bar + n) % F.length) + F.length) % F.length], s: (((x - bar0) % 16) + 16) % 16};
}
const moodAt = x => scene !== 'play' ? [false, false] : x >= Math.ceil(step / 4) * 4 ? [wantAway, wantTense] : [away, tense];
function chordOf(x) {
  const q = at0(x); if (q.show != null) {let c = show.chords[0][1]; for (const [s, k] of show.chords) if (s <= q.show) c = k; return c}
  return tint(q.b.c, moodAt(x)[1]);
}
// the tune's note that starts on a step, as it will sound: [pitch, sixteenths]
function tuneOn(x) {
  if (!musOn) return null; const q = at0(x), n = q.b?.on.get(q.s); if (!n) return null;
  const [a, t] = moodAt(x); return [dark(wander(n[0], tint(q.b.c, t), q.s, a), t) - (scene === 'home' ? 12 : 0), n[1]];
}
const tonic = () => (song.key + 7 + 120) % 12;
function price(e, m, c, over) {
  const pc = m % 12, inC = c.some(x => (x % 12 + 12) % 12 === pc), s = e.at % 4, d = e.dur ?? 2;
  let p = Math.abs(m - e.goal) * (e.lead ? .5 : .3);
  if (e.root) p += pc === (c[0] % 12 + 12) % 12 ? 0 : 20;
  if (!inC) p += e.end || e.lead ? 12 : (s === 0 ? 5 : s === 2 ? 2.2 : .6) + (d > 2 ? 4 : 0) + (c.some(x => (((pc - x) % 12) + 12) % 12 === 1) ? 1.5 : 0);
  if (song.green && !inC && ![0, 2, 4, 7, 9].includes((pc - tonic() + 12) % 12)) p += 2.5;
  for (const [t, share] of over) {
    const iv = Math.abs(m - t), ic = iv % 12;
    p += share * (ic === 1 || ic === 11 ? 9 : ic === 2 || ic === 10 ? (iv < 14 ? 1.6 : .8) : iv === 0 ? 1 : ic === 3 || ic === 4 || ic === 8 || ic === 9 ? -.9 : 0);
  }
  return p;
}
function plan(who, others) {
  const es = line.filter(n => n.v === who && n.goal != null); if (!es.length) return;
  const v = voice[who], k = song.key; let best = null;
  es.forEach((e, i) => {
    const d = e.dur ?? 2, x = Math.floor(e.at), t = moodAt(x)[1], c = chordOf(x), over = [], row = [], lo = (e.lo ?? v.lo) + k - 2, hi = (e.hi ?? v.hi) + k + 2;
    for (let y = x - 15; y < x + d; y++) {const n = tuneOn(y); if (!n) continue; const a = Math.max(y, x), b = Math.min(y + n[1], x + d); if (b > a) over.push([n[0], y >= x || y + n[1] > x + 1 ? Math.min(1, .5 + (b - a) / d) : .4])}
    for (const o of others) {const a = Math.max(o.at, e.at), b = Math.min(o.at + (o.dur ?? 2), e.at + d); if (b > a && o.m != null) over.push([o.m, .8])}   // the other side's line, already written
    for (let m0 = lo; m0 <= hi; m0++) {
      if (!inKey(m0)) continue; const m = dark(m0, t); let p = price(e, m, c, over), from = null;
      if (best) {let bp = 1e9; for (const q of best) {const j = Math.abs(m - q.m), x = q.p + (j === 0 ? 1.1 : j <= 4 ? 0 : j <= 7 ? .5 : j <= 12 ? 1.6 : 5); if (x < bp) {bp = x; from = q}} p += bp}
      else if (i === 0 && !e.lead) p += Math.abs(m - sung[who]) > 9 ? 1.5 : 0;
      row.push({m, p, from});
    }
    best = row;
  });
  let q = best.reduce((a, b) => b.p < a.p ? b : a);
  for (let i = es.length - 1; i >= 0; i--) {es[i].m = q.m; q = q.from}
}
const replan = () => {plan('w', []); plan('b', line.filter(n => n.v === 'w'))};
// how long a note may ring from a step, in seconds: until the song plays a note a half step from it, then it is damped
function ring(m, x, dur, tune = true) {
  for (let y = x + 1; y < x + dur / S16; y++) {
    const q = tune ? tuneOn(y) : null, rub = o => {const i = Math.abs(m - o) % 12; return i === 1 || i === 11};
    if (chordOf(y).some(rub) || (q && rub(q[0])) || line.some(n => n.m != null && Math.floor(n.at) === y && rub(n.m))) return Math.max(.12, (y - x) * S16 + .02);
  }
  return dur;
}
// where a voice's next note is meant to go, its key taken off
function next(v, t) {
  if (t - v.t > 5) {v.m = v.home; v.i = 0; v.hist.length = 0}
  const k = song.key; let m = walk(v.m + k, CONTOUR[v.i % CONTOUR.length]);
  if (m > v.hi + k) m = walk(m, -5); if (m < v.lo + k) m = walk(m, 5);
  return m - k;
}
// the drag: while a piece is in the hand its shushes walk the chord, up as it rises up the board, on the beat
const drag = {on: false, v: 0, dir: 0, m: 83};

// ---- the room -----------------------------------------------------------------------------------------------------
let ctx = null, out = null, musBus = null, fxBus = null, verb = null, nbuf = null, timer = 0;
let stepT = 0, step = 0, bar = 0, bar0 = 0, scene = 'home', gk = 0;
// the show: a fanfare or a sigh the whole band stops for: {from, len: in steps, chords: [[step, chord]], notes: [[step, play]], home: the step it lands on}
let show = null, lastFan = '';
function wake(gesture) {
  if (!sfxOn && !musOn) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC();
      out = ctx.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 3;
      // a brick wall after the glue, so the final chord never cracks the phone's speaker
      const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12;
      out.connect(lim).connect(ctx.destination);
      // a small hall: a decaying noise as its echo
      verb = ctx.createConvolver(); const len = ctx.sampleRate * 2.2 | 0, ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2)}
      verb.buffer = ir; const vg = ctx.createGain(); vg.gain.value = LEVEL.verb; verb.connect(vg).connect(out);
      musBus = ctx.createGain(); musBus.gain.value = musLevel(); musBus.connect(out); musBus.connect(verb);
      fxBus = ctx.createGain(); fxBus.gain.value = LEVEL.fx; fxBus.connect(out); fxBus.connect(verb);
      stepT = last = ctx.currentTime + .08; step = 0; bpm = song.bpm0; S16 = 60 / bpm / 4;
      timer = setInterval(pump, 25);
    }
    // iOS keeps a context 'suspended' until a gesture, and 'interrupted' after a call or another app's sound: either way
    // it is asked to run again on every touch until it does
    if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume()?.catch?.(() => {});
    // and some iOS versions open the speaker only once a sound starts inside the gesture itself: a silent sample, until
    // the room is running
    if (gesture && ctx.state !== 'running') {const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, ctx.sampleRate); s.connect(ctx.destination); s.start(0)}
  } catch {return null}
  return ctx;
}
// the first touch anywhere starts the sound, a puzzle's included (Marcos, 19 Dec: "First touch or press and hold from a
// puzzle should start the audio on iOS"). iOS lets audio start only from certain events: a finger lifted, a tap's
// click, a key. A finger set down is not one of them, so a touch that becomes a hold or a drag starts it as it ends. Every
// one of those events is listened for, before the page's own handlers can stop it, so whichever comes first starts it.
for (const ev of ['touchstart', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'click', 'keydown']) addEventListener(ev, () => wake(true), {capture: true, passive: true});
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) ctx.suspend(); else {ctx.resume(); if (stepT < ctx.currentTime) {const k = Math.ceil((ctx.currentTime + .05 - stepT) / S16); step += k; stepT += k * S16; last = ctx.currentTime}}
});
const noise = () => {
  if (nbuf) return nbuf;
  nbuf = ctx.createBuffer(1, ctx.sampleRate * 1.5 | 0, ctx.sampleRate); const d = nbuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return nbuf;
};
// the next sixteenth (or eighth, div 2) from now, counted on the clock as it stands: where a sound that lands is put;
// gk is its step, for what follows it on the beat
function grid(div = 1, from = 0) {
  const x = ctx.currentTime + from + .012; let k = Math.ceil((x - stepT) / S16);
  if (!musOn) {gk = step + Math.max(0, k); return x}
  while ((((step + k) % div) + div) % div) k++;
  gk = step + k; return stepT + k * S16;
}
// the chord sounding at a time
const chordAt = t => chordOf(step + Math.floor((t - stepT) / S16 + .01));
// the chord tone nearest a note at a time: what a sound that isn't in the line falls on
const fit = (m, t, lo, hi) => nearest(chordAt(t), m, lo, hi);

// ---- the mood -----------------------------------------------------------------------------------------------------
// The tune lives on the pawn's path (Marcos, 18 Dec: "Main tune lives on the pawn path, we should mixed it up when action
// happens on other squares, when a black threatens a square for the pawn or a block is about to burst the tune should
// switch up a little bit into a slightly tense melody (not too much, more like mild suspense)"). The game says where the
// play is (mood): on the pawn's way the song plays as written; with the action elsewhere the tune wanders, a third
// higher over the same chords, its notes on the beat pulled to the chord; with a square of the pawn's way under a black
// piece's eye, or a block cracking to burst, the song turns to its minor (the third and the sixth of the key go down a
// half step, the leading tone stays, so the chords darken and the dominant still pulls home), the tune a little softer
// over a quiet heartbeat in the bass. Mild suspense: the same song, a cloud over it. Each comes in on the next beat.
// Once the pawn is the red queen the song relaxes into its own reprise (Marcos, 18 Dec: "mood should feel calmer, slower
// joyful version of the main puzzle melody after we have a red queen"): the tempo eases down a fifth over a few
// seconds, the clouds go (no wandering, no minor), the left hand keeps its gait but never gets busy, the tune is
// sung longer and the celesta rings its beats an octave up, softly. She has made it; the song knows.
let away = false, tense = false, queen = false, wantAway = false, wantTense = false, wantQueen = false;
export function mood({tense: t = false, away: a = false, queen: q = false} = {}) {
  const was = wantTense + '' + wantAway; wantTense = !!t && !q; wantAway = !!a && !q; wantQueen = !!q;
  if (line.length && was !== wantTense + '' + wantAway) replan();
}
// the key's tonic is G (7) moved by the song's key: B is its third (4 over it) and E its sixth (9)
const tint = (c, dk = tense) => dk ? c.map(m => {const r = (((m - song.key - 7) % 12) + 12) % 12; return r === 4 || r === 9 ? m - 1 : m}) : c;
const dark = (m, dk = tense) => {if (!dk) return m; const r = (((m - song.key - 7) % 12) + 12) % 12; return r === 4 || r === 9 ? m - 1 : m};
const wander = (m, c, s, a = away) => {if (!a) return m; let x = walk(m, 2, song.key); while (x > 88 + song.key) x -= 12; return s % 4 === 0 ? nearest(c, x, x - 5, x + 5) : x};

// the score, read a little ahead of the clock; the energy, the tempo, the voice's line and a new song come in here
function pump() {
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime, dt = Math.min(.25, Math.max(0, now - last)); last = now;
  const f = floor(); E = f + (E - f) * Math.exp(-dt / 6); Ev += (E - Ev) * (1 - Math.exp(-dt / .7));
  const want = queen ? song.bpm0 * .8 : song.bpm0 + 8 * Ev; bpm += (want - bpm) * (1 - Math.exp(-dt / 2.5)); S16 = 60 / bpm / 4;
  while (stepT < now + .12) {
    let s = (((step - bar0) % 16) + 16) % 16; const over = show && (step >= show.from + show.len ? show.from + show.len : show.on && pending && step >= show.from + show.home + 4 && s % 4 === 0 ? step : null);
    // the show starts, plays and hands back to the song's first bar; a new song waits for it to land, no longer
    if (show && !show.on && step >= show.from) {show.on = true; hush(); musBus.gain.setTargetAtTime(musLevel(), stepT, .05)}
    if (over != null) {show = null; bar0 = over; bar = 0; musBus.gain.setTargetAtTime(musLevel(), stepT, .05)}
    if (pending && !show && s % 4 === 0) {song = pending; pending = null; bar0 = step; bar = 0; homeAll()}
    else if (!show?.on && step >= bar0 + 16) {const n = Math.floor((step - bar0) / 16); bar0 += 16 * n; bar = (bar + n) % song.form.length}   // more than one after the page was away
    s = (((step - bar0) % 16) + 16) % 16;
    if (s % 4 === 0) {away = scene === 'play' && wantAway; tense = scene === 'play' && wantTense; queen = scene === 'play' && wantQueen}
    if (show?.on) {for (const [x, f] of show.notes) if (Math.floor(x) === step - show.from) f(stepT + (x % 1) * S16)}
    else if (musOn) {play(song.form[bar], s, stepT); if (scene === 'play') parts(chordOf(step), s, stepT)}
    while (line.length && line[0].at < step + 1) {const n = line.shift(); if (n.at >= step) sing(n, s, stepT + (n.at - step) * S16)}
    if (drag.on && sfxOn) shushStep(s, stepT);
    step++; stepT += S16;
  }
}
// The arrangement (Marcos, 25 Dec: "there's a base tune, moves bring a new tune that plays along with the current one, like
// how songs are composed, new instruments add to the music, don't compete with it"). The tune is the song and stays in
// front. Every move brings another player in, up to four, in each song's own order, and they stay while the moves keep
// coming; left alone, they put their instruments down one at a time. second: the tune's second voice, a third to a sixth
// under it, silent while a move's own line sings; pad: one held note of the chord; off: a pluck between the beats; beat: what
// marks the time. lines: who plays the moves' own lines, taking turns by the phrase, never the one that has the tune.
const PLAYERS = [
  {in: [['off', 'pluck'], ['pad', 'horn'], ['second', 'fiddle'], ['beat', 'drum']], lines: ['fiddle', 'harp', 'celesta']},
  {in: [['off', 'celesta'], ['second', 'fiddle'], ['pad', 'horn'], ['beat', 'drum']], lines: ['harp', 'fiddle', 'celesta']},
  {in: [['beat', 'wood'], ['off', 'pluck'], ['second', 'fiddle'], ['pad', 'horn']], lines: ['fiddle', 'harp', 'celesta']},
  {in: [['pad', 'horn'], ['off', 'harp'], ['second', 'fiddle'], ['beat', 'drum']], lines: ['harp', 'fiddle', 'celesta']},
  {in: [['pad', 'horn'], ['second', 'fiddle'], ['off', 'celesta'], ['beat', 'drum']], lines: ['fiddle', 'harp', 'flute']},
  {in: [['beat', 'feet'], ['off', 'pluck'], ['second', 'whistle'], ['pad', 'horn']], lines: ['whistle', 'harp', 'flute']},
  {in: [['pad', 'horn'], ['off', 'harp'], ['second', 'flute'], ['beat', 'drum']], lines: ['harp', 'flute', 'celesta']},
];
let came = 0, cameAt = 0, padM = 60;
const players = () => scene !== 'play' ? 0 : Math.max(0, came - Math.max(0, Math.floor((step - cameAt) / 16) - 2));
const join = () => {came = Math.min(4, players() + 1); cameAt = step};
const band = () => PLAYERS[song.base ?? 0];
const other = who => who !== (song.fl.ins || 'flute') ? who : who === 'flute' ? 'fiddle' : 'flute';
// one note by whoever plays it: the sung ones hold, the plucked ones ring
function by(who, t, m, dur, vel, bus, rung = 9) {
  if (who === 'piano') piano(t, m, vel, Math.min(rung, Math.max(.4, dur * 1.3)), bus); else if (who === 'wood') {clack(t, m, vel * 1.3); pluck(t, m, vel, bus, Math.min(rung, .5))}
  else if (who === 'harp') harp(t, m, vel * 1.15, bus, Math.min(rung, 1.3)); else if (who === 'pluck') pluck(t, m, vel * 1.1, bus, Math.min(rung, .5));
  else if (who === 'celesta') celesta(t, m, vel * .8, Math.min(rung, .9)); else ({fiddle, whistle, horn}[who] ?? flute)(t, m, dur, vel, bus);
}
// the tune's note still sounding at a step, or none
function tuneAt(x) {for (let y = x; y > x - 9; y--) {const n = tuneOn(y); if (n) return y + n[1] > x ? n[0] : null} return null}
const clear = (m, x, d) => {for (let y = x; y < x + d; y++) {const q = tuneAt(y); if (q != null && [1, 11].includes(Math.abs(q - m) % 12)) return false} return true};
function parts(c, s, t) {
  const n = players(), quiet = tense || queen ? .7 : 1, singing = line.some(x => x.v === 'w' && x.at <= step + 2);
  for (const [what, who0] of band().in.slice(0, n)) {
    const who = other(who0);
    if (what === 'pad' && s === 0) {
      const m = tones(c, 53, 67).filter(m => clear(m, step, 8)).sort((a, b) => Math.abs(a - padM) - Math.abs(b - padM))[0]; if (m == null) continue;
      padM = m; by(who, t, m, 15 * S16, .055 * quiet, musBus);
    } else if (what === 'second' && !singing) {
      const q = tuneOn(step); if (!q || q[1] < 2) continue;
      const m = tones(c, q[0] - 10, q[0] - 3).pop(); if (m != null) by(who, t, m, q[1] * S16 * .92, .075 * quiet, musBus, q[1] * S16);
    } else if (what === 'off' && (s === 6 || s === 14 || (n > 3 && s % 8 === 2))) {
      const u = tones(c, 72, 89).filter(m => clear(m, step, 2)); if (u.length) by(who, t, u[(s >> 1) % u.length], S16 * 2, (s % 8 === 6 ? .09 : .06) * quiet, musBus, S16 * 1.9);
    } else if (what === 'beat') {
      const r = tones(c, 36, 48)[0] ?? 43;
      if (who0 === 'drum') {if (s === 0 || s === 6 || s === 8) timpani(t, r, s === 0 ? .1 : s === 8 ? .07 : .04)}
      else {if (who0 === 'feet' && s % 8 === 0) timpani(t, r, .09); if (s % 8 === 4 || s === 14) clack(t, tones(c, 72, 84)[0], s === 14 ? .035 : .06)}
    }
  }
}
function play(b, s, t) {
  const c = tint(b.c), r = c[0] % 12, root = 43 + ((r - 43 % 12 + 12) % 12), lv = .6 + .4 * (queen ? Math.min(Ev, .4) : Ev), busy = Ev > .65 && !queen;   // root G2..F#3
  const lh = tones(c, root, root + 16), L = song.lh;
  // the hands lift as the chord changes, so a string never rings on under the next one
  const lp = (t, m, v, d, bus) => piano(t, m, v, ring(m, step, d * song.pn.dec, false) / song.pn.dec, bus), hp = (t, m, v, bus, d) => harp(t, m, v, bus, ring(m, step, d, false));
  if (s === 0) lp(t, root - 12 < 31 ? root : root - 12, .22 * lv, 1.8, musBus);
  if (Ev < .25) {
    // calm: the chord held, rolled softly on the bar and again at its middle
    if (s === 0 || s === 8) lh.slice(0, 3).forEach((m, i) => lp(t + i * .03, m, (s ? .05 : .07) * lv, 2.4, musBus));
  } else if (L === 'alberti') {
    // root, fifth, third, fifth in eighths; busy, in sixteenths with the off ones lighter
    const fig = [lh[0], lh[2] ?? lh[1], lh[1], lh[2] ?? lh[1]];
    if (s % 2 === 0) lp(t, fig[(s / 2) % 4], (s === 0 ? .14 : .1) * lv, .9, musBus);
    else if (busy) lp(t, fig[((s - 1) / 2 + 1) % 4], .055 * lv, .5, musBus);
  } else if (L === 'waltz') {
    // oom-pah: the bass on one and three, the chord's top answering off the beat
    if (s === 8) lp(t, (lh[2] ?? lh[1]) - 12 >= 31 ? (lh[2] ?? lh[1]) - 12 : lh[2] ?? lh[1], .13 * lv, .9, musBus);
    if (s % 4 === 2 || (busy && s % 4 === 3)) lh.slice(1, 3).forEach(m => lp(t, m + 12, (s % 4 === 2 ? .06 : .035) * lv, .35, musBus));
  } else if (L === 'arp') {
    // the chord broken up and down in eighths, the sixteenths between them when busy
    const up = tones(c, root, root + 26), seq = [0, 1, 2, 3, 4, 3, 2, 1];
    if (s % 2 === 0) lp(t, up[seq[(s / 2) % 8]] ?? up[0], .09 * lv, .7, musBus);
    else if (busy) lp(t, up[seq[((s - 1) / 2) % 8] + 1] ?? up[1], .045 * lv, .4, musBus);
  } else if (L === 'harp') {
    // the green songs' harp: root, fifth, octave, tenth and back down, open and unhurried
    const o = root - 12 < 31 ? root : root - 12, H = [o, o + 7, o + 12, tones(c, o + 14, o + 17)[0] ?? o + 19, o + 19, o + 12, o + 7, o + 12].map(m => nearest(c, m, m - 2, m + 2));
    if (s % 2 === 0) hp(t, H[s / 2], (s % 8 ? .11 : .15) * lv, musBus, 1.1);
    else if (busy && s % 4 === 3) hp(t, H[(s - 1) / 2] + 12, .05 * lv, musBus, .6);
  } else {
    // chorale: the chord on every beat, a passing note between when busy
    if (s % 4 === 0) [...lh, lh[0] + 12].forEach((m, i) => lp(t + i * .012, m + 12, .04 * lv, 1, musBus));
    else if (busy && s % 4 === 2) lp(t, lh[1] + 12, .04 * lv, .4, musBus);
  }
  if (busy) {
    // the pizzicato's answer on two and four, and a shaker on the eighths
    if (s === 4 || s === 12) pluck(t, tones(c, 62, 74)[s === 4 ? 1 : 2] ?? c[0] + 24, .1 * lv, musBus, .3);
    if (s % 2 === 0) hiss(t, 'highpass', 7000, .7, (s % 4 ? .018 : .03) * Ev, .05, musBus);
  }
  // the heartbeat under a tense moment: the root, low and soft, on one and just after it, twice a bar
  if (tense && (s === 0 || s === 3 || s === 8 || s === 11)) timpani(t, root - 12 >= 31 ? root - 12 : root, s % 8 ? .05 : .08);
  // the right hand: the tune, the flute's in a puzzle, the piano's in the box; calm keeps only its long notes and the
  // beats, and it stays in front while a voice speaks
  const n = b.on.get(s);
  if (n) {
    const [m0, l] = n, m = dark(wander(m0, c, s));
    if (Ev < .2 && l < 4 && s % 4) return;
    const vel = .2 * lv * (t > duck0 && t < duck1 ? .9 : 1) * (tense ? .8 : 1);
    if (scene === 'home') piano(t, m - 12, vel, Math.max(.6, l * S16 * 1.6), musBus);
    else ({whistle, fiddle}[song.fl.ins] ?? flute)(t, m + song.fl.oct, l * S16 * (queen ? 1.25 : .96), vel * (song.fl.oct ? .8 : 1) * (queen ? .85 : 1), musBus);
    if (queen ? s % 4 === 0 : Ev > .8 && !tense) celesta(t, m + 12, queen ? .035 : .045, queen ? 1.2 : .6, musBus);
  }
}
// The voice's line, its note first (Marcos, 17 Dec: "the after tune always seems to just go down after a move no melody
// in its downturn, not always straight to down. Jingle more"): a little figure, not a staircase. Each is the shape it is
// meant to have, in scale steps from the move's note, with lengths in sixteenths; the planner above finds the notes. They
// keep to the eighths, a dotted step only on a beat. Moves take turns: the first asks (it ends up, open), the next answers
// (it comes home), and the eighth closes on the root. More often it is a second melody to the tune: its own next notes a
// third under or over them, in its rhythm; or the counter below.
const ASK = [
  [[0, 2], [-1, 2], [0, 2], [2, 2], [4, 4]],               // a step back, then up into the chord
  [[0, 3], [1, 1], [2, 4], [4, 4]],                        // a dotted climb
  [[0, 2], [2, 2], [4, 2], [5, 2], [4, 4]],                // up the chord, a neighbour, back
  [[0, 2], [1, 1], [2, 1], [4, 2], [2, 2], [4, 4]],        // a skip up, and again
];
const ANSWER = [
  [[0, 2], [2, 2], [4, 2], [2, 2], [0, 4]],                // an arch
  [[0, 3], [2, 1], [1, 2], [-1, 2], [0, 4]],               // a dotted turn, then home
  [[0, 2], [4, 2], [2, 2], [1, 2], [0, 4]],                // a leap, then filled back down
  [[0, 2], [-1, 1], [0, 1], [2, 2], [1, 2], [0, 4]],       // a turn, a lift, home
];
const CLOSE = [[[0, 2], [2, 2], [1, 2], [-1, 2], [0, 8]], [[0, 2], [4, 2], [2, 2], [1, 2], [0, 8]], [[0, 2], [1, 2], [-1, 4], [0, 8]]];
let lastFig = '';
// the tune's next notes after a step, as the voice would sing them with it: [step, length, goal]
function along(from, m, n) {
  const got = []; for (let x = from + 1; x < from + 15 && got.length < n; x++) {const q = tuneOn(x); if (q && x > from + 1) got.push([x, Math.min(4, q[1]), q[0]])}
  if (got.length < 3) return null; const up = got[0][2] < m - 1 ? 2 : -2;
  return got.map(([x, l, t]) => [x, l, walk(inKey(t) ? t : t + 1, up)]);
}
// or its opposite, as a second melody is written: where the tune runs the line holds, where the tune holds the line runs
const SHAPES = [[1, 2, 4, 2, 1, 0, 2], [-1, 0, 2, 4, 3, 2, 4], [2, 1, -1, 0, 2, 4, 2], [2, 4, 5, 4, 2, 1, 0]];
function counter(at, m) {
  const got = [], f = SHAPES[Math.random() * SHAPES.length | 0]; let x = at + 2; const put = l => {got.push([x, l, walk(m, f[Math.min(f.length - 1, got.length)])]); x += l};
  if (x % 4) put(2);
  while (x < at + 11) {let n = 0; for (let y = x; y < x + 4; y++) n += !!tuneOn(y); if (n > 1) put(4); else {put(2); put(2)}}
  put(4); return got;
}
function figure(v, cad, at, m) {
  const k = song.key, high = m > v.hi + k - 5, low = m < v.lo + k + 4;   // near its top a voice answers, near its bottom it asks
  const r = Math.random(); if (!cad && lastFig !== 'counter' && r < .5) {lastFig = 'counter'; return {along: true, notes: counter(at, m)}}
  if (!cad && lastFig !== 'along' && r < .8) {const a = along(at, m, 3 + (Ev > .5)); if (a) {lastFig = 'along'; return {along: true, notes: a}}}
  const set = cad ? CLOSE : high ? ANSWER : low ? ASK : v.i % 2 === 0 ? ASK : ANSWER, tag = cad ? 'close' : set === ASK ? 'ask' : 'ans';
  const ok = set.map((f, i) => [f, tag + i]).filter(([f]) => at % 4 === 0 || f[0][1] === 2);
  let j = Math.random() * ok.length | 0; if (ok[j][1] === lastFig) j = (j + 1) % ok.length; lastFig = ok[j][1];
  let f = ok[j][0]; if (Ev < .3 && f.length > 4 && !cad) f = [...f.slice(0, 2), f[f.length - 2], f[f.length - 1]];
  let x = at + f[0][1]; return {notes: f.slice(1).map(([d, l]) => {const r = [x, l, walk(m, d)]; x += l; return r})};
}
function sing(n, s, t) {
  const m = n.m; if (m == null) return;
  if (n.v === 'b') sung.b = m; else if (!n.over) {if (n.lead && !n.soft) join(); sung.dir = Math.sign(m - sung.w) || sung.dir; sung.w = m}
  // the move's note is struck, on the piano and a string; the line after it belongs to the player whose phrase it is, black's
  // to the horn
  const rung = ring(m, step, 2), who = n.who ?? (n.v === 'b' ? 'horn' : other(band().lines[(voice.w.i >> 2) % 3]));
  if (n.lead || n.over) mv(t, m, n.vel, n.v === 'b', n.len ?? .8, rung / song.pn.dec);
  else by(who, t, m, Math.min(rung, (n.dur ?? 2) * S16 * .95), n.vel * .95, fxBus, rung);
  heard.push(m);
  if (n.cad) piano(t, m - 12, n.vel * .6, ring(m, step, 2) / song.pn.dec, fxBus);   // the cadence, with its octave below
  if (n.v !== 'b' && n.bell) celesta(t, m + 12, n.vel * .3, Math.min(.9, rung));
  duck1 = Math.max(duck1, t + 3 * S16);
}
function shushStep(s, t) {
  if (drag.v < .1 || (Ev < .5 && s % 2)) return;
  const c = chordAt(t), k = song.key, d = drag.dir > 0 || (drag.dir === 0 && drag.v > .5) ? 1 : drag.dir < 0 ? -1 : (Math.random() < .5 ? -1 : 1);
  let m = walk(drag.m, d); if (m > 96 + k) m = walk(m, -4); if (m < 76 + k) m = walk(m, 4);
  drag.m = nearest(c, m, 74 + k, 98 + k); shush(t, drag.m, .05 + .12 * drag.v, .12 + .08 * (1 - drag.v));
}

// ---- the instruments ----------------------------------------------------------------------------------------------
// each takes its colour from the song: how bright and long the piano rings and whether it is a touch out (a parlour
// upright), the flute's vibrato, breath and octave, the blip's wave and how fast it closes
function env(g, t, a, peak, dec) {g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + dec)}
function piano(t, m, vel, dur, bus) {
  const pn = song.pn, f = mtof(m), g = ctx.createGain(), lp = ctx.createBiquadFilter(); dur *= pn.dec;
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(12000, f * (6 + vel * 20) * (.7 + .3 * pn.br)), t); lp.frequency.exponentialRampToValueAtTime(Math.max(f * 2, 300), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .004); g.gain.exponentialRampToValueAtTime(vel * .3, t + .3);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  lp.connect(g).connect(bus);
  const parts = [[1, 1], [2, .45 * pn.br], [3, .22 * pn.br], [4, .12 * pn.br], [5, .06 * pn.br]];
  if (pn.det) parts.push([1 + pn.det, .6]);
  parts.forEach(([k, a]) => {
    const o = ctx.createOscillator(), pg = ctx.createGain(); o.frequency.value = f * k * (1 + .0003 * k * k);
    pg.gain.setValueAtTime(a, t); pg.gain.exponentialRampToValueAtTime(.0001, t + dur / Math.pow(Math.max(1, k), .7));
    o.connect(pg).connect(lp); o.start(t); o.stop(t + dur + .05);
  });
}
function flute(t, m, dur, vel, bus) {
  const fl = song.fl, f = mtof(m), g = ctx.createGain(), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = fl.vr; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * fl.vd, t + Math.min(.35, dur));
  lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
  o.type = 'sine'; o.frequency.value = f; o2.type = 'triangle'; o2.frequency.value = f * 2; g2.gain.value = fl.o2;
  const end = t + Math.max(.08, dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .045); g.gain.setTargetAtTime(vel * .82, t + .05, .12);
  g.gain.setValueAtTime(vel * .82, end - .03); g.gain.linearRampToValueAtTime(0, end + .09);
  o.connect(g); o2.connect(g2).connect(g); g.connect(bus);
  // the breath: a little noise tuned to the note, a chiff at the start
  const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain();
  n.buffer = noise(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 6;
  ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(vel * fl.br, t + .02); ng.gain.setTargetAtTime(vel * fl.br * .2, t + .03, .05); ng.gain.linearRampToValueAtTime(0, end + .09);
  n.connect(bp).connect(ng).connect(bus);
  for (const x of [o, o2, lfo]) {x.start(t); x.stop(end + .12)} n.start(t, Math.random()); n.stop(end + .12);
}
// a tin whistle: a purer flute, each note cut in by a quick one from above, as a whistle player's finger does
function whistle(t, m, dur, vel, bus) {
  const f = mtof(m), g = ctx.createGain(), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(), end = t + Math.max(.09, dur);
  const cut = dur > .3 ? mtof(m + 3) : f;
  for (const [x, k] of [[o, 1], [o2, 2]]) {x.frequency.setValueAtTime(cut * k, t); x.frequency.setValueAtTime(f * k, t + .032)}
  o.type = 'sine'; o2.type = 'sine'; g2.gain.value = .22;
  lfo.frequency.value = song.fl.vr; lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + Math.min(.25, dur * .5)); lg.gain.linearRampToValueAtTime(f * .006, t + Math.max(.3, dur * .8)); lfo.connect(lg); lg.connect(o.frequency);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + .02); g.gain.setTargetAtTime(vel * .8, t + .06, .15); g.gain.setValueAtTime(vel * .8, end - .02); g.gain.linearRampToValueAtTime(0, end + .06);
  o.connect(g); o2.connect(g2).connect(g); g.connect(bus);
  const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain(); n.buffer = noise(); bp.type = 'bandpass'; bp.frequency.value = f * 3; bp.Q.value = 4;
  ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(vel * .3, t + .015); ng.gain.setTargetAtTime(vel * .07, t + .03, .05); ng.gain.linearRampToValueAtTime(0, end + .05); n.connect(bp).connect(ng).connect(bus);
  for (const x of [o, o2, lfo]) {x.start(t); x.stop(end + .1)} n.start(t, Math.random() * .4); n.stop(end + .1);
}
// a fiddle: a bowed string (a saw) through the body's two resonances, the bow biting in and the vibrato coming late
function fiddle(t, m, dur, vel, bus) {
  const f = mtof(m), o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), b1 = ctx.createBiquadFilter(), b2 = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(), end = t + Math.max(.1, dur);
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .988, t); o.frequency.linearRampToValueAtTime(f, t + .04);
  lp.type = 'lowpass'; lp.Q.value = .5; lp.frequency.setValueAtTime(f * 2.4, t); lp.frequency.linearRampToValueAtTime(Math.min(5200, f * 4.2), t + .07);
  b1.type = b2.type = 'peaking'; b1.frequency.value = 480; b1.Q.value = 1.2; b1.gain.value = 5; b2.frequency.value = 2700; b2.Q.value = 1.5; b2.gain.value = 4;
  lfo.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + Math.min(.2, dur * .4)); lg.gain.linearRampToValueAtTime(f * .0055, t + Math.max(.28, dur * .7)); lfo.connect(lg).connect(o.frequency);
  const v = vel * .5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .055); g.gain.setTargetAtTime(v * .85, t + .07, .2); g.gain.setValueAtTime(v * .85, end - .03); g.gain.linearRampToValueAtTime(0, end + .08);
  o.connect(lp).connect(b1).connect(b2).connect(g).connect(bus); for (const x of [o, lfo]) {x.start(t); x.stop(end + .12)}
}
// a horn, far off: two soft reeds a hair apart, swelling into the note
function horn(t, m, dur, vel, bus) {
  const f = mtof(m), lp = ctx.createBiquadFilter(), g = ctx.createGain(), end = t + Math.max(.14, dur); lp.type = 'lowpass'; lp.Q.value = .7;
  lp.frequency.setValueAtTime(f * 1.4, t); lp.frequency.linearRampToValueAtTime(f * 3.4, t + .12); lp.frequency.setTargetAtTime(f * 2.2, t + .14, .3);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * .6, t + .06); g.gain.setTargetAtTime(vel * .48, t + .1, .3); g.gain.setValueAtTime(vel * .48, end - .03); g.gain.linearRampToValueAtTime(0, end + .14);
  for (const d of [.9985, 1.0015]) {const o = ctx.createOscillator(), h = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = f * d; h.gain.value = .5; o.connect(h).connect(lp); o.start(t); o.stop(end + .16)}
  lp.connect(g).connect(bus);
}
// a harp's string: round, plucked with the finger's flesh, left to ring
function harp(t, m, vel, bus = fxBus, dec = 1.2) {
  const f = mtof(m), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2; g2.gain.setValueAtTime(.4, t); g2.gain.exponentialRampToValueAtTime(.0001, t + dec * .4);
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 8), t); lp.frequency.exponentialRampToValueAtTime(f * 2, t + .25);
  env(g, t, .004, vel, dec); o.connect(lp); o2.connect(g2).connect(lp); lp.connect(g).connect(bus); for (const x of [o, o2]) {x.start(t); x.stop(t + dec + .05)}
}
function pluck(t, m, vel, bus = fxBus, dec = .35) {
  const bl = song.bl, f = mtof(m), o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); dec *= bl.dec;
  o.type = bl.wave; o.frequency.value = f; lp.type = 'lowpass'; lp.Q.value = 2;
  lp.frequency.setValueAtTime(f * bl.cut, t); lp.frequency.exponentialRampToValueAtTime(f * 1.4, t + .14);
  env(g, t, .003, vel * (bl.wave === 'square' ? .55 : bl.wave === 'sine' ? 1.2 : 1), dec); o.connect(lp).connect(g).connect(bus); o.start(t); o.stop(t + dec + .05);
}
// the move's instrument: a piano note with its octave plucked over it (black's without, and darker)
function mv(t, m, vel, black, len = 1, max = 9) {
  piano(t, m, vel, Math.min(max, (black ? 1.1 : 1.5) * len), fxBus);
  if (!black) pluck(t, m + 12, vel * .45, fxBus, Math.min(max, .5 * len));
}
function celesta(t, m, vel, dec = 1.1, bus = fxBus) {
  const f = mtof(m), g = ctx.createGain(); env(g, t, .002, vel, dec); g.connect(bus);
  for (const [k, a] of [[1, 1], [4, .28], [2.01, .12]]) {
    const o = ctx.createOscillator(), pg = ctx.createGain(); o.frequency.value = f * k; pg.gain.setValueAtTime(a, t);
    if (k > 1) pg.gain.exponentialRampToValueAtTime(.0001, t + dec * .35);
    o.connect(pg).connect(g); o.start(t); o.stop(t + dec + .05);
  }
}
function timpani(t, m, vel) {
  const f = mtof(m), o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(f * 1.18, t); o.frequency.exponentialRampToValueAtTime(f, t + .07);
  env(g, t, .004, vel, 1.3); o.connect(g).connect(fxBus); o.start(t); o.stop(t + 1.4);
  hiss(t, 'lowpass', 380, .8, vel * .7, .16);
}
// wood on wood: a tuned knock that dies at once, an off partial for the block's body and a click of its grain
function clack(t, m, vel) {
  const f = mtof(m), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(f * 1.06, t); o.frequency.exponentialRampToValueAtTime(f, t + .012);
  o2.type = 'sine'; o2.frequency.value = f * 2.76;
  env(g, t, .001, vel, .085); env(g2, t, .001, vel * .45, .03);
  o.connect(g).connect(fxBus); o2.connect(g2).connect(fxBus);
  for (const x of [o, o2]) {x.start(t); x.stop(t + .12)}
  hiss(t, 'bandpass', Math.min(6000, f * 3), 2.5, vel * .7, .02);
}
function hiss(t, kind, f, q, vel, dec, bus = fxBus) {
  const n = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  n.buffer = noise(); fl.type = kind; fl.frequency.value = f; fl.Q.value = q; env(g, t, .002, vel, dec);
  n.connect(fl).connect(g).connect(bus); n.start(t, Math.random()); n.stop(t + dec + .05);
}
// a shush with a note in it: breath through a narrow band at the pitch and its octave, a whistle more than a hiss
function shush(t, m, vel, dec, bus = fxBus) {
  const f = mtof(m), n = ctx.createBufferSource(), b1 = ctx.createBiquadFilter(), b2 = ctx.createBiquadFilter(), g = ctx.createGain(), g2 = ctx.createGain();
  n.buffer = noise(); b1.type = b2.type = 'bandpass'; b1.frequency.value = f; b1.Q.value = 14; b2.frequency.value = f * 2; b2.Q.value = 9; g2.gain.value = .5;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * 5, t + .014); g.gain.exponentialRampToValueAtTime(.0001, t + .014 + dec);
  n.connect(b1).connect(g); n.connect(b2).connect(g2).connect(g); g.connect(bus);
  n.start(t, Math.random()); n.stop(t + dec + .05);
}
// a run of shushes along the chord: up or down, n of them, d apart
function shushRun(t, from, n, dir, d, vel, dec = .14) {
  let m = from; for (let i = 0; i < n; i++) {const c = chordAt(t + i * d); m = i ? nearest(c, walk(m, dir * 2), 60, 104) : m; shush(t + i * d, m, vel * (1 - i * .08), dec)}
  return m;
}

// ---- what the game calls -----------------------------------------------------------------------------------------
const go = () => sfxOn && wake() && ctx.state !== 'closed';
const now = () => ctx.currentTime + .005;
export function setScene(s) {scene = s}
// a finger on a piece: the voice's lead-in, softly, on the next sixteenth; nothing while the line is singing
const soft = (goal, vel, len) => {rest(); grid(); lay(gk, [{at: gk, goal, dur: 1, lead: true, soft: true, vel, v: 'w', len}], 'w'); replan()};
export function pick() {
  if (!go()) return; bump(.04); if (line.length) return;
  const v = voice.w, k = song.key; soft(walk(v.m + k, Math.sign(CONTOUR[v.i % CONTOUR.length]) || 1), .1 + .05 * Ev, .6);
}
// into the hand: three shushes up the chord, a breath of flute on the last, and the drag's stream starts from there
export function hold() {
  if (!go()) return; const t = grid(), c = chordAt(t), k = song.key, a = nearest(c, voice.w.m + k + 2, 72 + k, 90 + k);
  drag.m = shushRun(t, a, 3, 1, S16 / 2, .14); flute(t + S16, safe(gk + 1, drag.m), .16, .05, fxBus);
  drag.on = true; drag.v = 0; drag.dir = 0; bump(.04);
}
export function slide(speed, dir = 0) {   // px per ms of the finger; dir +1 up the board, -1 down
  const v = Math.min(1, speed / 1.4); drag.v += (v - drag.v) * .35; if (dir) drag.dir = dir;
}
export function slideEnd() {drag.on = false; drag.v = 0}
// a piece sliding by itself (a tap move, black's move, a push): two quick shushes down the chord
export function brush(dur = .25) {if (!go()) return; shushRun(now(), nearest(chordAt(now()), drag.m, 76 + song.key, 93 + song.key), dur > .3 ? 3 : 2, -1, Math.min(.09, dur / 3), .1)}
// a move comes in while the band is still in its show (a puzzle tried again at once): the show ends at the next beat
const rest = () => {if (show?.on) {const e = Math.ceil((step - show.from + 1) / 4) * 4; if (e < show.len) {show.len = e; show.notes = show.notes.filter(([x]) => x < step - show.from)}}};
// set down. White: ba-dam, the voice's next note struck on the next eighth ("ba", a quick one from the chord above it, just before
// it if there is time), then its figure; or, with the line still singing, the note jumps into it, no "ba", from where the
// line had got to. Black: its reply lands where black's piece does; white's figure gives way there, black moves against
// white's last step and comes home on the root, and white rings a chord note over it.
// the chord tone nearest a note at a step that doesn't rub against the tune there: what the knocks are tuned to
const safe = (x, m, lo = m - 7, hi = m + 7) => {const ts = tones(chordOf(x), lo, hi), ok = ts.filter(n => clear(n, x, 1)); return (ok.length ? ok : ts).reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a, (ok.length ? ok : ts)[0] ?? m)};
// SCORE: what each event does to the line that is singing: who plays it, how loud, the notes it may use (in the song's key),
// and its shapes, in scale steps from the note the line had reached, with their lengths in sixteenths. A new event is a new
// row here.
const SCORE = {
  // a piece taken (Marcos, 18 Dec: "Defeated piece percussion wood on wood clack and swoosh should also add to the tune"):
  // the line tumbles down the chord on wood, quicker as it falls, and lands
  take: {w: {who: 'wood', vel: .2, lo: 57, hi: 93, from: 5}, b: {who: 'wood', vel: .19, lo: 45, hi: 72, from: 4},
    shapes: [[[0, 2], [-2, 2], [-4, 1], [-5, 1], [-7, 4]], [[0, 3], [-2, 1], [-4, 2], [-7, 4]], [[2, 2], [0, 1], [-2, 1], [-4, 2], [-7, 4]], [[0, 1], [-2, 1], [0, 2], [-4, 2], [-7, 4]]]},
  // a block bursting up: the horn climbs with it
  rise: {w: {who: 'horn', vel: .15, lo: 52, hi: 79, from: -5}, shapes: [[[0, 2], [2, 2], [4, 6]], [[0, 3], [2, 1], [4, 6]]]},
  // a move taken back: up a step and home again
  undo: {w: {who: 'pluck', vel: .2, lo: 60, hi: 88, from: 0}, shapes: [[[1, 2], [0, 4]]]},
};
let last_ = {v: 'w', at: -99}, owed = null, turnOf = {};   // last_: the side that moved last and the step of its note; owed: a take heard before its move
const said = (v, at) => {last_ = {v, at}; if (owed != null && at - owed < 8) {owed = null; change('take', v, at + 2)} owed = null};
function change(kind, v, from) {
  const S = SCORE[kind], R = S[v] ?? S.w, k = song.key, i = turnOf[kind] = ((turnOf[kind] ?? (Math.random() * 9 | 0)) + 1) % S.shapes.length;
  const had = line.filter(n => n.v === v && n.at < from).pop()?.m ?? sung[v], m0 = walk(inKey(had) ? had : had + 1, R.from); let x = from;
  const f = S.shapes[i], notes = f.map(([d, l], j) => {const n = {at: x, goal: walk(m0, d), dur: l, end: j === f.length - 1, vel: R.vel * (.8 + .4 * Ev) * (x % 4 ? .88 : 1), v, who: R.who, lo: R.lo, hi: R.hi}; x += l; return n});
  lay(from, notes, v); replan();
}
// a run in thirty-seconds up the chord, from a step, and the note it lands on
function run(from, n, lo, hi, who, vel, land) {
  const k = song.key, out = []; let q = lo + k - 1;
  for (let i = 0; i < n; i++) {const x = from + i / 2, u = tones(chordOf(Math.floor(x)), q + 1, hi + k), left = n - i; q = u[Math.max(0, Math.min(u.length - 1, Math.round(u.length / left) - 1))] ?? q; out.push({at: x, goal: q, dur: .5, vel: vel * (.7 + .3 * i / n), v: 'w', who, lo, hi})}
  return [...out, ...land(from + n / 2, q)];
}
export function down(black = false, delay = 0) {
  if (!go()) return; rest(); const k = song.key, t0 = grid(2, delay), a = gk, acc = .8 + .4 * Ev;
  if (black) {
    const v = voice.b, m = next(v, t0) + k, dir = -sung.dir || -1;
    lay(a, [
      {at: a, goal: m, dur: 2, lead: true, vel: .3 * acc, v: 'b', len: 1},
      {at: a + 2, goal: walk(m, dir), dur: 2, vel: .16 * acc, v: 'b', len: .8},
      {at: a + 4, goal: m, dur: 4, root: true, end: true, vel: .17 * acc, v: 'b', len: 1.6},
      {at: a + 4, goal: sung.w, dur: 4, end: true, over: true, vel: .11 * acc, bell: true, len: 1.4, v: 'w'},
    ]);
    replan(); v.hist.push(v.m); v.m = line.find(n => n.v === 'b' && n.lead && n.at === a).m - k; v.i++; v.t = t0; hiss(t0, 'bandpass', 900, 1.5, .1, .05); bump(.08); said('b', a);
    return;
  }
  const v = voice.w, jumping = line.some(n => !n.soft);
  if (jumping) {v.m = sung.w - k; v.t = t0}   // carry on from where the line had got to
  const m = next(v, t0) + k, cad = v.i % 8 === 7, f = figure(v, cad, a, m);
  const notes = [{at: a, goal: m, dur: 2, lead: true, vel: .34 * acc, len: 1.2, bell: true, v: 'w'}];   // the move's own note stands out of its line (Marcos, 18 Dec)
  f.notes.forEach(([at, l, goal], i) => {const last = i === f.notes.length - 1;
    notes.push({at, goal, dur: l, root: cad && last, end: last, cad: cad && last, vel: (f.along ? .14 : .16) * acc * (at % 4 === 0 ? 1.1 : 1), len: last ? 1.4 : .8, bell: last, v: 'w'})});
  lay(a, notes); replan(); duck0 = f.along ? duck0 : t0 - S16;
  const lead = notes[0].m;
  if (!jumping && t0 - ctx.currentTime > S16 * .5 + .01) mv(t0 - S16 / 2, tones(chordOf(a - 1), lead + 1, lead + 8).find(m => clear(m, a - 1, 1)) ?? lead, .09 * acc, false, .08);
  hiss(t0, 'bandpass', 900, 1.5, .1, .05);
  v.hist.push(v.m); v.m = lead - k; v.i++; v.t = t0; bump(.14); said('w', a);
}
// a piece let go where it was: no step for the voice, its note again, softly, if the line is quiet
export function back() {if (!go()) return; if (!line.length) soft(voice.w.m + song.key, .1, .5); hiss(ctx.currentTime + .005, 'bandpass', 900, 1.5, .07, .05)}
// knocked off the board: the hit, wood on wood, tuned to the chord, where the piece is struck; and the line of the side that
// took it becomes the tumble (SCORE.take), a breath of air falling with it
export function kick(delay = 0) {
  if (!go()) return; const t = grid(1, delay), hit = gk, v = last_.v, mine = hit - last_.at < 6, k = song.key;
  clack(t, safe(hit, sung.w + 10, 76 + k, 94 + k), .4); bump(.2);
  if (mine) change('take', v, Math.max(last_.at + 2, hit + 1 + (hit + 1) % 2)); else owed = hit;
  for (const at of [4, 8]) shush(t + at * S16, safe(hit + at, 84 + k - at), .09 - at * .005, .18);
}
// a block bursting up: the timpani on the next eighth, with a roll into it if there is time, and the horn's climb
export function rise() {
  if (!go()) return; rest(); const t = grid(2), x = gk, r = tones(chordOf(x), 36, 47)[0], early = t - ctx.currentTime;
  for (let i = 3; i > 0; i--) if (i * .045 < early) timpani(t - i * .045, r, .24 - i * .05);
  timpani(t, r, .6); last_ = {v: 'w', at: x}; change('rise', 'w', x); join(); bump(.12);
}
// the pawn spinning into the red queen (bilibilibiluu): the line runs up the chord with the spin, trills, and lands on the
// beat, the whole band in with it
export function promote(swap = 1) {
  if (!go()) return; rest(); grid(2); const a = gk, n = Math.max(6, Math.round(swap * .7 / S16 * 2)), acc = .8 + .4 * Ev;
  const notes = run(a, n, 60, 91, 'piano', .19 * acc, (x, q) => {
    const end = Math.ceil((x + 1.5) / 4) * 4, out = [];
    for (let i = 0; x + i / 2 < end; i++) out.push({at: x + i / 2, goal: i % 2 ? walk(q, 2) : q, dur: .5, vel: .11 * acc, v: 'w', who: 'piano', lo: 74, hi: 93});
    return [...out, {at: end, goal: 91 + song.key, dur: 8, end: true, root: true, cad: true, bell: true, vel: .24 * acc, v: 'w', who: 'piano', lo: 79, hi: 93}];
  });
  lay(a, notes, 'w'); replan(); came = 4; cameAt = a; bump(.3);
}
// The show: what the whole band stops for. It comes in on the next beat, its chords are its own, and when it is over the
// song starts again from its first bar. A fanfare used to be laid over whatever bar the song was in, home chord against
// any chord: half of them clashed with it, and four sighs in five.
function stage(sp) {hush(); show = {on: false, home: sp.len, ...sp, from: bar0 + Math.ceil((step - bar0 + .4) / 4) * 4}; return show}
// The fanfares (Marcos, 25 Dec: "at least 10 different success fanfares that may go along with certain type of specific
// songs"): two for each of the seven pieces the songs come from, in its manner and its instruments, a puzzle taking them
// in turn. Written in G, in sixteenths from the beat: the chords, and the tune over them (its second voice is the chord
// tone a third or so under it); all of them land home within a couple of seconds, as the red covers the board.
const FANFARES = [
  // the box's allegretto: the first fanfare the game had, and a rondo's run
  {name: 'Ta-ta-ta TAAA', base: 0, band: 'court', ch: [[0, 'D'], [4, 'G']], tune: [[1, 86, .7], [2, 86, .7], [3, 86, .7], [4, 91, 10]]},
  {name: 'Rondo', base: 0, band: 'court', ch: [[0, 'C'], [4, 'G'], [6, 'D'], [8, 'G']], tune: [[0, 84, 1], [1, 83, 1], [2, 84, 1], [3, 86, 1], [4, 86, 2], [6, 90, 1], [7, 86, 1], [8, 91, 9]]},
  // the minuet: dotted, on its toes
  {name: 'Curtsey', base: 1, band: 'salon', ch: [[0, 'Am'], [4, 'D7'], [8, 'G']], tune: [[0, 81, 3], [3, 83, 1], [4, 84, 3], [7, 81, 1], [8, 83, 2], [10, 86, 2], [12, 91, 8]]},
  {name: 'Powdered Wig', base: 1, band: 'salon', ch: [[0, 'G'], [4, 'C'], [8, 'D'], [12, 'G']], tune: [[0, 79, 1], [1, 83, 1], [2, 86, 2], [4, 88, 3], [7, 86, 1], [8, 90, 2], [10, 86, 2], [12, 91, 8]]},
  // the gavotte: short notes and heels on the floor
  {name: 'Two Hops', base: 2, band: 'heels', ch: [[0, 'G'], [4, 'C'], [6, 'D'], [8, 'G']], tune: [[0, 86, 1], [2, 86, 1], [4, 88, 1], [6, 90, 1], [8, 91, 2], [11, 86, 1], [12, 91, 8]]},
  {name: 'Buckle Shoes', base: 2, band: 'heels', ch: [[0, 'Em'], [4, 'C'], [8, 'D'], [12, 'G']], tune: [[0, 83, 1], [1, 88, 1], [2, 83, 1], [3, 88, 1], [4, 84, 1], [5, 88, 1], [6, 91, 2], [8, 90, 1], [9, 88, 1], [10, 86, 1], [11, 90, 1], [12, 91, 8]]},
  // the barcarolle: a horn across the water
  {name: 'Harbour', base: 3, band: 'water', ch: [[0, 'C'], [4, 'D'], [8, 'G']], tune: [[0, 84, 3], [3, 88, 1], [4, 86, 3], [7, 90, 1], [8, 91, 11]]},
  {name: 'Lantern', base: 3, band: 'water', ch: [[0, 'Am'], [4, 'D7'], [8, 'G']], tune: [[0, 81, 3], [3, 84, 1], [4, 90, 3], [7, 86, 1], [8, 83, 2], [10, 86, 2], [12, 91, 8]]},
  // the air: a whistle coming home the green way, C to G
  {name: 'Homeward', base: 4, band: 'air', ch: [[0, 'C'], [8, 'G']], tune: [[0, 79, 1], [1, 81, 1], [2, 84, 2], [4, 88, 3], [7, 86, 1], [8, 83, 2], [10, 86, 2], [12, 91, 8]]},
  {name: 'Green Door', base: 4, band: 'air', ch: [[0, 'G'], [4, 'C'], [8, 'D'], [12, 'G']], tune: [[0, 86, 1.5], [1.5, 83, .5], [2, 86, 2], [4, 88, 3], [7, 91, 1], [8, 90, 2], [10, 93, 2], [12, 91, 8]]},
  // the lane: a fiddle, and feet
  {name: 'Reel', base: 5, band: 'feet', ch: [[0, 'G'], [4, 'C'], [8, 'D'], [12, 'G']], tune: [[0, 79, 1], [1, 83, 1], [2, 86, 1], [3, 83, 1], [4, 84, 1], [5, 88, 1], [6, 91, 1], [7, 88, 1], [8, 90, 1], [9, 86, 1], [10, 90, 1], [11, 93, 1], [12, 91, 8]]},
  {name: 'Elevenses', base: 5, band: 'feet', ch: [[0, 'G'], [4, 'C'], [8, 'G'], [10, 'D'], [12, 'G']], tune: [[0, 86, 3], [3, 88, 1], [4, 91, 1], [5, 88, 1], [6, 84, 2], [8, 86, 1], [9, 83, 1], [10, 90, 1], [11, 93, 1], [12, 91, 8]]},
  // the hearth: three, three and two, a fiddle with the horn under it
  {name: 'Kettle', base: 6, band: 'hearth', ch: [[0, 'C'], [8, 'G']], tune: [[0, 84, 3], [3, 88, 3], [6, 91, 2], [8, 86, 3], [11, 88, 1], [12, 91, 8]]},
  {name: 'Fireside', base: 6, band: 'hearth', ch: [[0, 'Am'], [8, 'D'], [12, 'G']], tune: [[0, 88, 3], [3, 84, 3], [6, 81, 2], [8, 86, 2], [10, 90, 2], [12, 91, 3], [15, 88, 1], [16, 86, 8]]},
];
// who plays: the tune, its second, the chords and what marks the time
const BANDS = {
  court: {lead: flute, two: piano, chord: 'roll', beat: 'drum'}, salon: {lead: flute, two: celesta, chord: 'roll', beat: 'drum'}, heels: {lead: flute, two: pluck, chord: 'roll', beat: 'wood'},
  water: {lead: horn, two: flute, chord: 'harp', beat: 'drum'}, air: {lead: whistle, two: flute, chord: 'harp', beat: ''}, feet: {lead: fiddle, two: whistle, chord: 'harp', beat: 'feet'}, hearth: {lead: fiddle, two: horn, chord: 'harp', beat: ''},
};
const turns = {};
export const fanfares = FANFARES.map(f => ({name: f.name, base: f.base}));
export function fanfare(which) {
  if (!go()) return; const k = song.key, mine = FANFARES.filter(f => f.base === (song.base ?? 0));
  turns[song.base] = (turns[song.base] ?? Math.max(0, songId)) + 1;
  const F = FANFARES[which] ?? mine[turns[song.base] % mine.length], B = BANDS[F.band], home = F.ch[F.ch.length - 1][0], notes = [], put = (x, f) => notes.push([x, f]); lastFan = F.name;
  const chords = F.ch.map(([x, c]) => [x, CH[c].map(m => m + k)]), at = x => chords.filter(c => c[0] <= x).pop()[1];
  // Tinkerbell first, at once, on the chord the song is in, until the beat the band comes in on
  const t = now(), sp = tones(chordAt(t), 79 + k, 103 + k);
  for (let i = 0; i < 12; i++) celesta(t + i * .042 + Math.random() * .012, sp[Math.min(sp.length - 1, (i * .6 + Math.random() * 3) | 0)], .08 + .05 * Math.random(), .6);
  chords.forEach(([x, c], i) => {
    const last = i === chords.length - 1, r = tones(c, 31 + k, 43 + k)[0] ?? c[0], up = tones(c, 48 + k, 72 + k).slice(0, last ? 6 : 4);
    if (B.chord === 'harp') {[r, ...up].forEach((m, j) => put(x + j * (last ? .5 : .33), t => harp(t, m, last ? .17 : .13, fxBus, last ? 2.6 : ring(m, step, 1.2))))}
    else {put(x, t => piano(t, r, last ? .16 : .13, last ? 3 : .9, fxBus)); up.forEach((m, j) => put(x + (last ? j * .07 : 0), t => piano(t, m, last ? .1 : .07, last ? 3 : .7, fxBus)))}   // the last rolled, not struck
    if (B.beat === 'drum' && (last || i === 0)) put(x, t => timpani(t, r + 12, last ? .5 : .2));
    if (B.beat === 'wood') put(x, t => clack(t, tones(c, 72, 84)[0], .3));
    if (B.beat === 'feet') {put(x, t => timpani(t, r, .3)); if (!last) put(x + 2, t => clack(t, tones(c, 74, 86)[0], .22))}
    if (last && B.beat !== 'drum') put(x, t => timpani(t, r + 12, .28));
  });
  F.tune.forEach(([x, m0, l], i) => {
    const m = m0 + k, two = tones(at(x), m - 14, m - 3).pop(), v = i === F.tune.length - 1 ? .27 : .24;
    put(x, t => B.lead(t, m, l * S16 * .92, v, fxBus));
    if (two) put(x, t => B.two === piano ? piano(t, two, .15, Math.max(.4, l * S16), fxBus) : B.two === celesta ? celesta(t, two, .13, .9) : B.two === pluck ? pluck(t, two, .2, fxBus, .4) : B.two(t, two, l * S16 * .92, .13, fxBus));
  });
  // and the bells going up over the last chord
  const last = F.tune[F.tune.length - 1][0], bells = tones(chords[chords.length - 1][1], 86 + k, 104 + k);
  bells.slice(0, 5).forEach((m, i) => put(last + 1 + i, t => celesta(t, m, .13 - i * .012, 1.6)));
  came = 0; stage({notes, chords, home: last, len: last + 12 <= 24 ? 24 : 32}); E = 1; homeAll();   // the piece starts over from its top after it, full
}
// no way on: a sigh, and the piece goes quiet with it, the band resting while it falls (Marcos, 18 Dec: "The losing jingle
// should match the rythm of each puzzle"): it starts on the next beat and walks in the song's tempo, in the gait of its
// left hand: the waltz's long-short-short, the arpeggio's lilt, the Alberti's even eighths, the chorale's quarters, the
// harp's three-three-two, always ending on a long note held over the key's minor chord
const SIGH = {waltz: [4, 2, 2, 12], arp: [3, 3, 2, 8], alberti: [2, 2, 2, 10], chorale: [4, 4, 4, 8], harp: [3, 3, 2, 8]};
const FALL = [[74, 72, 70, 67], [75, 74, 70, 67], [79, 75, 74, 67]];
export function resign() {
  if (!go()) return; const k = song.key, g = SIGH[song.lh] || SIGH.alberti, notes = []; E = Math.min(E, .05); let x = 0;
  const gm = [43, 46, 50].map(m => m + k), say = {whistle, fiddle}[song.fl.ins] ?? flute, f = FALL[Math.max(0, songId) % 3], end = g[0] + g[1] + g[2];
  g.forEach((n, i) => {const last = i === 3, m = f[i] + k, at = x;
    notes.push([at, t => say(t, m, n * S16 * (last ? 1 : .85), last ? .17 : .15, fxBus)]);
    if (last) for (const [q, v] of [[43, .1], [50, .06], [58, .05]]) notes.push([at, t => piano(t, q + k, v, n * S16 * 1.4, fxBus)]);
    x += n});
  came = 0; stage({notes, chords: [[0, gm]], home: end, len: Math.ceil((x + 1) / 4) * 4});
}
// the pieces floating in to set up: a harp up the chord
export function gather() {if (!go()) return; rest(); homeAll(); grid(1); lay(gk, run(gk, 8, 55, 84, 'harp', .2, (x, q) => [{at: x, goal: q + 3, dur: 4, end: true, vel: .2, v: 'w', who: 'harp', lo: 72, hi: 88}])); replan()}
// a move taken back
export function undo() {
  if (!go()) return; rest(); const v = voice.w, k = song.key; grid(2); const a = gk; if (v.hist.length) {v.m = v.hist.pop(); v.i = Math.max(0, v.i - 1)}
  hush(); sung.w = v.m + k; change('undo', 'w', a); hiss(ctx.currentTime + .005, 'bandpass', 900, 1.5, .07, .05);
}
export function eva() {if (!go()) return; rest(); grid(1); lay(gk, run(gk, 6, 72, 93, 'celesta', .14, () => []), 'w'); replan(); bump(.05)}
export function fly() {if (!go()) return; const t = now(), k = song.key; shushRun(t, nearest(chordAt(t), 72 + k, 67 + k, 80 + k), 5, 1, .07, .11, .2); bump(.06)}
// the keys: a note or two of the chord on the next sixteenth, up to open or turn on, down to close or turn off
// lift: scale steps up. A set's fold key lifts its jingle a step for each set above it, so the box climbs as it goes
// down, Grandmaster high (Marcos, 21 Dec: "have it up a tune the lower it gets so the grandmasters sound like going up")
export function key(kind = 'tap', lift = 0) {
  if (!go()) return; const t = grid(), ts = tones(chordAt(t), 72, 88);
  const seq = {open: [0, 1, 2], close: [2, 1, 0], on: [1, 3], off: [3, 1], tap: [1], lang: [0, 2, 4, 3], nope: [1, 0]}[kind] || [1];
  seq.forEach((i, k) => {const m = ts[i] ?? ts[0]; celesta(t + k * S16 / 2, lift ? walk(m, lift) : m, .13, .7)}); bump(.02);
}
// the chess clock's button (Marcos, 20 Dec: "Tapping the timer should have the signature clack of the chess clocks"):
// at once, off the grid, as the hand hits it. The plunger's hard click, the case's hollow knock under it, a low thump of
// the table, and a breath later the other side's button popping up with its own lighter click. About twice as loud as
// the game's other sounds (Marcos, 20 Dec: "the clock louder").
export function clock() {
  if (!go()) return; const t = ctx.currentTime + .002;
  hiss(t, 'highpass', 3200, .7, 1, .012);                 // the plunger: a hard, short click
  hiss(t + .001, 'bandpass', 1350, 3.5, 1.1, .05);       // the case: plastic and wood, hollow
  const o = ctx.createOscillator(), g = ctx.createGain(); // the thump of the clock on the table
  o.type = 'sine'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(70, t + .05);
  env(g, t, .001, .9, .07); o.connect(g).connect(fxBus); o.start(t); o.stop(t + .12);
  hiss(t + .028, 'highpass', 4200, .8, .36, .008);         // the other button pops up
  hiss(t + .029, 'bandpass', 2100, 4, .32, .025);
}
// the reset slider's notches, a step up the chord each, and its slam
export function notch(i) {if (!go()) return; const ts = tones(chordAt(now()), 60, 84); pluck(now(), ts[Math.min(ts.length - 1, i * 2)], .26)}
export function slam() {
  if (!go()) return; const t = grid(), c = chordAt(t); timpani(t, tones(c, 36, 47)[0], .5);
  for (const m of tones(c, 55, 72).slice(0, 4)) piano(t, m, .14, 1.4, fxBus);
  homeAll();
}
