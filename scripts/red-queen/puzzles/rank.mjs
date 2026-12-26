// Two players rank every puzzle (Marcos, 19 Dec: "have two agents play against new black and gridlocks so we can measure
// how hard gridlocks are to see where they really go in the order"; then "two agents play all puzzles to rank them").
// They play as a person plays the game (game.js): a move, the blocks due at its number, black's answer (black.js, the new
// black); the pawn or red queen lost, or no move left, and the board sets up again. Not the perfect solver: each sees only
// a little way ahead, and the solved game (solve.mjs) is used only to mark their blunders.
//   casual: one move ahead. Likes captures and pawn pushes, takes a win it can see, sometimes misses a threat to the pawn
//     (15%), a hanging piece (50%) or a block about to rise (30%), and picks with noise (Gumbel, seeded). Learns nothing
//     between tries: a new try is a fresh mind. Played by several people (seeds) and averaged.
//   careful: three plies, its move, every black answer (it assumes the worst one), its next move, then a reading of the
//     board (how far the pawn is from the win as hold() reads it, material in points, what black can take next). No table.
//     Learns a little: after a lost try it never repeats the move that threw the win away (the first blunder, as a
//     player replaying the game would find it) and it shies from the positions it passed through, so it tries another way.
// Each tries a puzzle up to --tries times; a try that runs past 2×forced+6 moves is given up and reset (that is how a
// gridlock, which can't be lost, is failed). What each spends is every move of every try until the win.
//   Red Fish is the third player (heads.mjs, 25 Dec), a third of the score: how much thinking it needs to win.
// Score: log2 of the moves spent (both players, the casual people averaged), plus the stars missed and the blunders,
// mapped by least squares onto themes.mjs's difficulty scale D = forced + .4 × narrowness, so a score reads as the D of a
// puzzle that plays that hard. resid = score − D: where play disagrees with the solver's numbers.
// node scripts/red-queen/puzzles/rank.mjs [--levels path/levels.js] [--out dir] [--tries 6] [--people 3] [--only 0-39]
//   [--every k] [--reuse old/rank.json] [--cap 4e5]
// Writes <out>/rank.json and <out>/report.md. --reuse keeps the play of any puzzle whose board, goal and blocks are
// unchanged (a rebuilt levels.js only plays what changed).
// Re-rating fast (Marcos, 20 Dec: "Let's try to design a more efficient (time) way to re-rate"; rerate.mjs drives it):
//   --cache file: the play of every puzzle ever played, under its board, goal and blocks and a hash of everything its play
//     depends on: the rules and black (engine.js, black.js, forced.js), the solved game (solve.mjs, solve-lean.mjs), the
//     players themselves (this file from "the board as a player reads it" to "every puzzle") and their settings. A rules or
//     black change plays everything again, a moved or renamed puzzle nothing. Default: <tmpdir>/red-queen-rank-cache.json.
//     The players' seeds come from the puzzle itself, not its place, so a puzzle plays the same wherever it sits.
//   --part k/N: play only the k-th of N shares of what the cache lacks (heaviest first, dealt to the lightest share),
//     write those rows to --rows file and stop (no score). A later run given --rows a.json,b.json,... adds them to the cache.
//   --plan: print what the cache lacks, heaviest first, and stop. --worker: run under rerate.mjs, playing the puzzles it
//     sends one at a time and sending back each row.
//   The score is the cheap part and global (its scale is fitted on every puzzle), so it is always done whole, on one core.
import {readFileSync, writeFileSync, mkdirSync, existsSync, renameSync} from 'node:fs';
import {resolve as resolvePath} from 'node:path';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {moves, apply, solved, lost, rise, turn, stuck, attacked, hold, whiteSees, isSentry} from '../../../public/kit/red-queen/engine.js';
import {blackAnswers} from '../../../public/kit/red-queen/forced.js';
import {narrowness} from './solve.mjs';
import {solveLean} from './solve-lean.mjs';
import {teach} from '../../../public/kit/red-queen/redfish.js';

const arg = (k, d) => {const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]};
const LEVELS = resolvePath(arg('levels', new URL('../../../public/kit/red-queen/levels.js', import.meta.url).pathname));
const OUT = arg('out', null), TRIES = +arg('tries', 6), PEOPLE = +arg('people', 6), CAREFUL = +arg('careful', 2), CAP = +arg('cap', 4e5), EVERY = +arg('every', 1);
const ONLY = arg('only', null), REUSE = arg('reuse', null), SEED = +arg('seed', 1);
const CACHE = arg('cache', tmpdir() + '/red-queen-rank-cache.json'), PART = arg('part', null), ROWS = arg('rows', null), WORKER = process.argv.includes('--worker');
const {puzzles, chapters = []} = await import(pathToFileURL(LEVELS).href);
// black is Red Fish, as in the game (Marcos, 24 Dec: "Yes reorder"): each puzzle's solved answers, whatever set's file they are in
const FISH = {}; for (let k = 0; k < chapters.length; k++) Object.assign(FISH, (await import(new URL(`../../../public/kit/red-queen/fish/${k}.js`, import.meta.url))).default);

// ---- the board as a player reads it ----
const VAL = {Q: 9, R: 5, B: 3, N: 3, '*': 1, '@': 1}, BV = {q: 9, r: 5, b: 3, n: 3};
const wall = t => t === '#' || t === '_';
const whiteMoves = b => {const out = []; for (let f = 0; f < b.length; f++) {const t = b[f]; if (t === '.' || wall(t) || isSentry(t)) continue; for (const to of moves(b, P, f)) out.push([f, to])} return out};
const whitePts = b => {let v = 0; for (const t of b) v += VAL[t] || 0; return v};
const blackPts = b => {let v = 0; for (const t of b) v += BV[t] || 0; return v};
const heroes = b => {const h = []; for (let i = 0; i < b.length; i++) if (b[i] === '*' || b[i] === '@') h.push(i); return h};
let P = null, B0 = 0;   // the puzzle being played, black's points at its start
// your move, then the blocks due at its number: the board black moves on
function after(b, f, t, c) {let a = apply(b, f, t, P); if (solved(a, P)) return a; if (P.rise) a = rise(a, P, c + 1).b; return a}
const WIN = 1e6;
// how good a board (black to move) looks to white. see: what the player notices this turn
function judge(a, w, see = ALL) {
  if (solved(a, P)) return WIN;
  if (lost(a)) return -WIN;
  const hs = heroes(a);
  let s = 0;
  if (see.hero) for (const i of hs) if (attacked(a, P, i)) {if (hs.length === 1) return -WIN / 2; s -= w.mat * 2}
  s -= w.h * Math.min(hold(a, P), 20);
  s += w.mat * (whitePts(a) + B0 - blackPts(a));
  if (see.hang) {let hang = 0; for (let i = 0; i < a.length; i++) {const t = a[i]; if (/[RBNQ]/.test(t) && attacked(a, P, i)) hang = Math.max(hang, VAL[t] * (whiteSees(a, P, i) ? .35 : 1))} s -= w.mat * .9 * hang}
  return s;
}
const ALL = {hero: true, hang: true, rise: true};
// a block due on a square, its move number (the game marks it as it glows)
const dueAt = (sq, c) => (P.rise || []).some(([s, at]) => s === sq && at === c + 1);

// ---- seeded noise ----
function rng(seed) {let a = seed >>> 0; return () => {a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296}}
const gumbel = r => -Math.log(-Math.log(Math.max(1e-12, r())));

// ---- the players ----
const CASUAL_W = {h: 10, mat: 3};
function casual(r) {
  return {
    name: 'casual', reset() {},
    learn() {},   // a fresh mind every try
    choose(b, c, seen) {
      const see = {hero: r() < .85, hang: r() < .5, rise: r() < .7};
      let best = null, bv = -Infinity;
      for (const [f, t] of whiteMoves(b)) {
        let a = apply(b, f, t, P); if (solved(a, P)) return [f, t];   // a win it can see, it takes
        if (P.rise) {const up = rise(a, P, c + 1).b; if (see.rise || !dueAt(t, c)) a = up; else a = up.slice(0, t) + a[t] + up.slice(t + 1)}
        let v = judge(a, CASUAL_W, see);
        if (b[f] === '*') v += 4;                       // pushes feel like progress
        if (BV[b[t]]) v += 2 + BV[b[t]];                // and captures feel good
        v -= 6 * (seen.get(after(b, f, t, c)) || 0);   // it notices going in circles, a bit
        v += 4 * gumbel(r);
        if (v > bv) {bv = v; best = [f, t]}
      }
      return best;
    }
  };
}
const CAREFUL_W = {h: 10, mat: 6};
function careful(r) {
  const taboo = new Set(), stale = new Map();
  let cache = new Map(), nodes = 0;
  const leaf = (a, c) => {const k = a + c; let v = cache.get(k); if (v === undefined) {v = judge(a, CAREFUL_W); cache.set(k, v)} return v};
  // white to move at b (c moves made), d plies of white left; alpha-beta over black's worst answer
  function value(b, c, d, alpha, beta) {
    let best = -WIN * 2;
    for (const [f, t] of whiteMoves(b)) {
      const a = after(b, f, t, c); nodes++;
      let v;
      if (solved(a, P)) v = WIN - c; else if (lost(a)) v = -WIN; else if (d <= 1) v = leaf(a, c + 1);
      else {v = Infinity; for (const rb of blackAnswers(a, P)) {const x = lost(rb) ? -WIN : value(rb, c + 1, d - 1, Math.max(alpha, best), Math.min(beta, v)); if (x < v) v = x; if (v <= Math.max(alpha, best)) break}}
      if (v > best) best = v; if (best >= beta) break;
    }
    return best;
  }
  return {
    name: 'careful',
    reset() {cache = new Map()},
    learn(attempt) {
      if (attempt.firstBlunder) taboo.add(attempt.firstBlunder);
      else if (attempt.lastKey) taboo.add(attempt.lastKey);
      for (const k of attempt.visited) stale.set(k, (stale.get(k) || 0) + 1);
    },
    choose(b, c, seen) {
      if (cache.size > 3e5) cache = new Map();
      const opts = whiteMoves(b); let best = null, bv = -Infinity;
      const free = opts.filter(([f, t]) => !taboo.has(b + c + ':' + f + '-' + t)), list = free.length ? free : opts;
      for (const [f, t] of list) {
        const a = after(b, f, t, c);
        if (solved(a, P)) return [f, t];
        let v;
        if (lost(a)) v = -WIN;
        else {v = Infinity; for (const rb of blackAnswers(a, P)) {const x = lost(rb) ? -WIN : value(rb, c + 1, 1, bv - 1, v); if (x < v) v = x; if (v < bv - 60) break}}
        // going round in circles, or back where a lost try went, costs it
        v -= 12 * (seen.get(a) || 0) + 5 * (stale.get(a) || 0);
        v += 1.5 * gumbel(r);   // a person: near-equal moves go either way
        if (v > bv) {bv = v; best = [f, t]}
      }
      return best;
    }
  };
}

// ---- one try, and up to TRIES of them ----
// the solved game marks a blunder: from a won position (a forced win) a move after which black has an answer that saves it
function moveValue(S, b, c, f, t) {
  if (!S || S.overflow) return null;
  const i = S.at(b, c); if (i === undefined || S.dist[i] < 0) return null;
  let a = apply(b, f, t, P); if (solved(a, P)) return {d: S.dist[i], v: 1};
  if (P.rise) a = rise(a, P, c + 1).b; if (lost(a)) return {d: S.dist[i], v: -1};
  let worst = 0;
  for (const rb of blackAnswers(a, P)) {if (lost(rb)) return {d: S.dist[i], v: -1}; const j = S.at(rb, c + 1); if (j === undefined || S.dist[j] < 0) return {d: S.dist[i], v: -1}; worst = Math.max(worst, S.dist[j])}
  return {d: S.dist[i], v: worst + 1};
}
const haul = b => {let v = -1; for (const t of b) if (VAL[t]) v += VAL[t]; return v + B0 - blackPts(b)};
function tryOnce(player, S, limit) {
  let b = P.start, c = 0, blunders = 0, slow = 0, firstBlunder = null, lastKey = null;
  const seen = new Map(), visited = [];   // the boards its moves made (before black answers)
  while (c < limit) {
    const m = player.choose(b, c, seen); if (!m) break;
    const mv = moveValue(S, b, c, m[0], m[1]), key = b + c + ':' + m[0] + '-' + m[1];
    if (mv) {if (mv.v < 0) {blunders++; firstBlunder ??= key} else if (mv.v > mv.d) slow++}
    lastKey = key; const a = after(b, m[0], m[1], c); visited.push(a); seen.set(a, (seen.get(a) || 0) + 1);
    b = turn(b, m[0], m[1], P, ++c);
    if (solved(b, P)) {const could = Math.max(P.worth ?? 0, haul(b)), stars = haul(b) < could ? 1 : c > (P.par ?? P.forced) ? 2 : 3; return {won: true, moves: c, blunders, slow, stars}}
    if (stuck(b, P)) return {won: false, end: lost(b) ? 'taken' : 'stuck', moves: c, blunders, slow, firstBlunder, lastKey, visited};
  }
  return {won: false, end: 'gave up', moves: c, blunders, slow, firstBlunder, lastKey, visited};
}
function play(player, S) {
  const limit = 2 * P.forced + 6, tries = [];
  player.reset();
  for (let k = 0; k < TRIES; k++) {
    const t = tryOnce(player, S, limit); tries.push(t);
    if (t.won) break;
    player.learn(t);
  }
  // what it spent: every move of the winning try, and a failed try at least as long as the puzzle (a pawn lost at move 3
  // still has to be played back to there); a puzzle never won costs two more full tries on top
  const win = tries.find(t => t.won), spent = tries.reduce((s, t) => s + (t.won ? t.moves : Math.max(t.moves, P.forced)), 0);
  return {
    won: !!win, tries: tries.length, spent: win ? spent : spent + 2 * limit, moves: win ? win.moves : null, stars: win ? win.stars : 0,
    blunders: tries.reduce((s, t) => s + t.blunders, 0), slow: tries.reduce((s, t) => s + t.slow, 0), played: tries.reduce((s, t) => s + t.moves, 0),
    ends: tries.filter(t => !t.won).map(t => t.end),
  };
}

// ---- every puzzle ----
const kind = p => /[nbrqk]/.test(p.start) ? 'black' : p.rise?.length ? 'blocks' : 'gridlock';
const pkey = p => [p.start, p.goal, JSON.stringify(p.rise || []), p.king ? 'k' : '', p.n, p.rows].join('|');
const SETTINGS = `${TRIES}/${CAREFUL}/${PEOPLE}/${SEED}`;
// what a puzzle's play depends on besides the puzzle (see the head of this file). ROW: bump it when playOne or the row
// it keeps changes (they sit outside the hashed part)
const ROW = 2;
const HASH = (() => {
  const h = createHash('sha256'), here = readFileSync(new URL(import.meta.url), 'utf8');
  for (const f of ['../../../public/kit/red-queen/engine.js', '../../../public/kit/red-queen/black.js', '../../../public/kit/red-queen/forced.js', '../../../public/kit/red-queen/redfish.js', './solve.mjs', './solve-lean.mjs']) h.update(readFileSync(new URL(f, import.meta.url)));
  h.update(here.slice(here.indexOf('// ---- the board as a player reads it ----'), here.indexOf('// ---- every puzzle' + ' ----')));
  for (const k of Object.keys(FISH).sort()) h.update(k + FISH[k]);
  h.update(`${SETTINGS}/${CAP}/${ROW}`);
  return h.digest('hex').slice(0, 16);
})();
const seedOf = key => {let h = 2166136261; for (let k = 0; k < key.length; k++) h = Math.imul(h ^ key.charCodeAt(k), 16777619); return h >>> 0};
const pos = i => puzzles.slice(0, i).filter(q => q.chapter === puzzles[i].chapter).length;
// one puzzle played: what depends only on the puzzle (the row the cache keeps)
function playOne(i) {
  const p = puzzles[i], key = pkey(p), t0 = Date.now(), s = seedOf(key);
  P = p; B0 = blackPts(p.start); if (!FISH[p.start]) throw new Error('no Red Fish answers for ' + p.start); teach(p, FISH[p.start]);
  const S = solveLean(p.start, p, CAP), nar = S.overflow ? null : narrowness(S).nar, forced = S.overflow ? p.forced : S.forced;
  const tSolve = Date.now() - t0;
  const res = {careful: [], casual: []};
  for (let k = 0; k < CAREFUL; k++) res.careful.push(play(careful(rng(SEED * 7919 + s * 17 + k)), S));
  for (let k = 0; k < PEOPLE; k++) res.casual.push(play(casual(rng(SEED * 104729 + s * 31 + k)), S));
  const row = {key, hash: HASH, settings: SETTINGS, kind: kind(p), forced, nar, par: p.par ?? null, N: S.N, overflow: !!S.overflow,
    careful: res.careful, casual: res.casual, ms: Date.now() - t0, msSolve: tSolve};
  const line = g => `${g.filter(x => x.won).length}/${g.length} ${g.map(x => x.spent).join(',')}m b${g.reduce((s, x) => s + x.blunders, 0)}`;
  process.stderr.write(`${String(i + 1).padStart(3)} ${(chapters[p.chapter]?.name || p.chapter).padEnd(12)} ${p.name.padEnd(20)} ${row.kind.padEnd(8)} F${forced} nar ${nar} | careful ${line(res.careful)} | casual ${line(res.casual)} | ${row.ms}ms (solve ${tSolve})\n`);
  return row;
}
// the cache: rows under hash|key, the newest kept when it grows past CACHE_MAX
const CACHE_MAX = 4000;
const readJSON = f => {try {return JSON.parse(readFileSync(f, 'utf8'))} catch {return null}};
const cache = new Map((readJSON(CACHE)?.rows || []).map(r => [r.hash + '|' + r.key, r]));
const cacheSize0 = cache.size;
if (ROWS && !PART) for (const f of ROWS.split(',')) for (const r of readJSON(f)?.rows || []) cache.set(r.hash + '|' + r.key, r);
function saveCache() {
  let rows = [...cache.values()]; if (rows.length > CACHE_MAX) rows = rows.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, CACHE_MAX);
  writeFileSync(CACHE + '.tmp', JSON.stringify({about: 'Red Queen rank.mjs play cache: rows under hash|key', rows})); renameSync(CACHE + '.tmp', CACHE);
}
// how heavy a puzzle is to play, for sharing the work: its last time under any hash, else a guess from its pieces
const lastMs = new Map(); for (const r of cache.values()) lastMs.set(r.key, Math.max(lastMs.get(r.key) || 0, r.ms || 0));
const weight = i => {const p = puzzles[i]; return lastMs.get(pkey(p)) ?? (kind(p) === 'black' ? 300 * 2 ** (p.start.replace(/[.#_]/g, '').length - 4) : 200)};

if (WORKER) {
  process.on('message', m => {if (m.stop) process.exit(0); const row = playOne(m.i); row.at = Date.now(); process.send({i: m.i, row})});
  process.send({ready: true, hash: HASH});
} else {
let pick = puzzles.map((p, i) => i);
if (ONLY) {const [a, z] = ONLY.split('-').map(Number); pick = pick.filter(i => i >= a && i <= (z ?? a))}
pick = pick.filter((i, k) => k % EVERY === 0);
const old = REUSE && existsSync(REUSE) ? new Map(JSON.parse(readFileSync(REUSE, 'utf8')).puzzles.filter(x => x.settings === SETTINGS).map(x => [x.key, x])) : new Map();
const has = i => cache.has(HASH + '|' + pkey(puzzles[i])) || old.has(pkey(puzzles[i]));
// what is missing, heaviest first (one copy of a repeated board)
const seen = new Set(), todo = pick.filter(i => !has(i) && !seen.has(pkey(puzzles[i])) && seen.add(pkey(puzzles[i]))).sort((a, b) => weight(b) - weight(a) || a - b);
if (process.argv.includes('--plan')) {console.log(JSON.stringify({hash: HASH, todo, weights: todo.map(weight)})); process.exit(0)}
if (PART) {
  // the k-th share: each puzzle to the lightest share so far
  const [k, n] = PART.split('/').map(Number), load = new Array(n).fill(0), mine = [];
  for (const i of todo) {let s = 0; for (let j = 1; j < n; j++) if (load[j] < load[s]) s = j; load[s] += weight(i); if (s === k - 1) mine.push(i)}
  const rows = mine.map(i => ({...playOne(i), at: Date.now()}));
  if (!ROWS) throw new Error('--part needs --rows file');
  writeFileSync(ROWS, JSON.stringify({rows})); process.stderr.write(`part ${PART}: ${rows.length} played of ${todo.length} missing, wrote ${ROWS}\n`);
  process.exit(0);
}
var T0 = Date.now(), rows = [], reused = 0, played = 0;
for (const i of pick) {
  const p = puzzles[i], ch = p.chapter, key = pkey(p), place = {i, chapter: ch, pos: pos(i), theme: p.theme, name: p.name, mix: !!p.mix};
  let row = cache.get(HASH + '|' + key);
  if (row) reused++;
  else if (old.has(key)) {reused++; row = old.get(key)}
  else {row = {...playOne(i), at: Date.now()}; cache.set(HASH + '|' + key, row); played++}
  rows.push({...row, ...place, kind: kind(p), par: p.par ?? null});
}
if (played || cache.size !== cacheSize0) saveCache();
}
if (!WORKER && !PART) {
// ---- the score ----
const mean = a => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
const lg = x => Math.log2(Math.max(1, x));
// the third player (Marcos, 24 Dec: "We will need to re-evaluate the moves, difficulty and rating for the puzzles after this"): Red Fish as
// white against the written answers, by how much thinking it needs (heads.mjs keeps it, under the puzzle's key): the least that wins and
// goes on winning with more, and a little on top where even its most thinking takes more moves or points than the best win
const HEADS = JSON.parse(readFileSync(new URL('./heads.json', import.meta.url), 'utf8'));
const headRaw = h => lg(h.need / 250) + (h.par ? 0 : .5);
const playerRaw = x => lg(x.spent) + .15 * (3 - x.stars) + .2 * lg(1 + x.blunders);
const sd = a => {const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2)))};
const half = (g, k) => g.filter((x, j) => j % 2 === k);
const rawOf = (cg, sg) => (mean(cg.map(playerRaw)) + mean(sg.map(playerRaw))) / 2;
for (const r of rows) {
  r.rawCareful = +mean(r.careful.map(playerRaw)).toFixed(3);
  r.rawCasual = +mean(r.casual.map(playerRaw)).toFixed(3);
  r.raw = +((r.rawCareful + r.rawCasual) / 2).toFixed(3);
  r.head = HEADS[r.key] ? headRaw(HEADS[r.key]) : null;   // a board Red Fish has not played as white yet (heads.mjs): filled in below
  // two independent panels (half the runs each), for how far the score can be trusted
  r.rawA = rawOf(half(r.careful, 0), half(r.casual, 0)); r.rawB = rawOf(half(r.careful, 1).length ? half(r.careful, 1) : r.careful, half(r.casual, 1));
  r.D = +(r.forced + .4 * (r.nar ?? 0)).toFixed(2);
  r.effort = {careful: +mean(r.careful.map(x => x.spent / r.forced)).toFixed(2), casual: +mean(r.casual.map(x => x.spent / r.forced)).toFixed(2)};
  // the winning try's length against forced: below 1 where black's slips let a player through faster than forced
  const won = [...r.careful, ...r.casual].filter(x => x.won);
  r.winLen = won.length ? +mean(won.map(x => x.moves / r.forced)).toFixed(2) : null;
}
const fit = (xs, ys) => {const mx = mean(xs), my = mean(ys); let sxy = 0, sxx = 0, syy = 0; for (let k = 0; k < xs.length; k++) {sxy += (xs[k] - mx) * (ys[k] - my); sxx += (xs[k] - mx) ** 2; syy += (ys[k] - my) ** 2} const b = sxy / (sxx || 1); return {a: my - b * mx, b, r: sxy / Math.sqrt((sxx || 1) * (syy || 1))}};
// onto D's scale by mean and spread (not a regression, which would shrink the scores toward the middle by r)
// Red Fish counts as each of the other two does: its spread laid on theirs, a third of the score
// a board with no game of Red Fish's as white takes the mean of the ten boards the two players found nearest to it, and says so
for (const r of rows) if (r.head == null) {const near = rows.filter(x => x.head != null && x !== r && HEADS[x.key]).sort((x, y) => Math.abs(x.raw - r.raw) - Math.abs(y.raw - r.raw)).slice(0, 10); r.head = mean(near.map(x => x.head)); console.error('rank: no game of Red Fish as white for ' + r.name + ' (heads.mjs): rated by the two players, its third taken from its ten nearest')}
{const H = rows.map(r => r.head), R = rows.map(r => r.raw), mh = mean(H), mr = mean(R), k = sd(R) / (sd(H) || 1); for (const r of rows) {const h = mr + (r.head - mh) * k; r.rawHead = +h.toFixed(3); for (const f of ['raw', 'rawA', 'rawB']) r[f] = +((2 * r[f] + h) / 3).toFixed(3)}}
const cal = fit(rows.map(r => r.raw), rows.map(r => r.D));
{const Ds = rows.map(r => r.D), Rs = rows.map(r => r.raw); cal.b = sd(Ds) / (sd(Rs) || 1); cal.a = mean(Ds) - cal.b * mean(Rs)}
for (const r of rows) {r.score = +(cal.a + cal.b * r.raw).toFixed(2); r.resid = +(r.score - r.D).toFixed(2)}
const split = fit(rows.map(r => r.rawA), rows.map(r => r.rawB)).r, reliability = 2 * split / (1 + split);
const corr = {forced: fit(rows.map(r => r.forced), rows.map(r => r.raw)).r, nar: fit(rows.map(r => r.nar ?? 0), rows.map(r => r.raw)).r, D: cal.r,
  careful_casual: fit(rows.map(r => r.rawCareful), rows.map(r => r.rawCasual)).r};

// gridlock and blocks against black, at the same forced length: the black puzzles' score against forced, and how far
// the others sit from that line, in score points and in forced moves of a black puzzle
const noise = sd(rows.map(r => r.score)) * Math.sqrt(Math.max(0, 1 - reliability));   // a score's own wobble, run to run
const blk = rows.filter(r => r.kind === 'black');
const lineOf = key => blk.length > 2 ? fit(blk.map(r => r.forced), blk.map(key)) : {a: mean(blk.map(key)), b: 0, r: 0};
const line = lineOf(r => r.score);
const effC = r => mean(r.careful.map(x => lg(x.spent / r.forced))), effS = r => mean(r.casual.map(x => lg(x.spent / r.forced)));
const lineC = lineOf(effC), lineS = lineOf(effS);
const all = r => [...r.careful, ...r.casual];
const cmp = {};
for (const k of ['gridlock', 'blocks', 'black']) {
  const g = rows.filter(r => r.kind === k); if (!g.length) continue;
  const res = g.map(r => r.score - (line.a + line.b * r.forced)), m = mean(res);
  cmp[k] = {
    n: g.length, forced: +mean(g.map(r => r.forced)).toFixed(1), score: +mean(g.map(r => r.score)).toFixed(2),
    vsBlack: +m.toFixed(2), vsBlackSE: +(sd(res) / Math.sqrt(g.length)).toFixed(2), asMoves: line.b > 0 ? +(m / line.b).toFixed(1) : null,
    effortCareful: +mean(g.map(r => r.effort.careful)).toFixed(2), effortCasual: +mean(g.map(r => r.effort.casual)).toFixed(2),
    // effort against black puzzles of the same forced, as a ratio
    xBlackCareful: +(2 ** mean(g.map(r => effC(r) - (lineC.a + lineC.b * r.forced)))).toFixed(2),
    xBlackCasual: +(2 ** mean(g.map(r => effS(r) - (lineS.a + lineS.b * r.forced)))).toFixed(2),
    solvedCareful: +mean(g.map(r => mean(r.careful.map(x => x.won ? 1 : 0)))).toFixed(2), solvedCasual: +mean(g.map(r => mean(r.casual.map(x => x.won ? 1 : 0)))).toFixed(2),
    firstCareful: +mean(g.map(r => mean(r.careful.map(x => x.won && x.tries === 1 ? 1 : 0)))).toFixed(2),
    firstCasual: +mean(g.map(r => mean(r.casual.map(x => x.won && x.tries === 1 ? 1 : 0)))).toFixed(2),
    winLen: +mean(g.filter(r => r.winLen != null).map(r => r.winLen)).toFixed(2),
    blundersPerMove: +(g.reduce((s, r) => s + all(r).reduce((t, x) => t + x.blunders, 0), 0) / Math.max(1, g.reduce((s, r) => s + all(r).reduce((t, x) => t + x.played, 0), 0))).toFixed(3),
  };
}
// the same, bucketed by forced
const buckets = {};
for (const r of rows) {const f = r.forced <= 7 ? '≤7' : r.forced <= 10 ? '8–10' : r.forced <= 13 ? '11–13' : r.forced <= 16 ? '14–16' : '17+'; ((buckets[f] ||= {})[r.kind] ||= []).push(r)}

// ---- order: within each chapter, by score; out of place where it moves 5 or more, firm where its score stands off the
// chapter's middle by more than twice its own wobble ----
const order = {}, flags = [];
const byCh = new Map(); for (const r of rows) (byCh.get(r.chapter) || byCh.set(r.chapter, []).get(r.chapter)).push(r);
const med = a => {const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2};
const chMed = new Map([...byCh].map(([c, g]) => [c, +med(g.map(r => r.score)).toFixed(2)]));
for (const [c, g] of byCh) {
  const now = [...g].sort((a, b) => a.pos - b.pos), want = [...g].sort((a, b) => a.score - b.score);
  order[c] = want.map(r => r.i + 1);
  want.forEach((r, k) => {r.suggest = k + 1; const shift = now.indexOf(r) - k;
    // which chapter's middle it plays closest to (a secret chapter's puzzles may go anywhere, the box's only among the box's)
    let home = c, gap = Infinity; for (const [cc, m] of chMed) if (!chapters[cc]?.secret || chapters[c]?.secret) {if (Math.abs(m - r.score) < gap) {gap = Math.abs(m - r.score); home = cc}}
    r.playsLike = home;
    if (Math.abs(shift) >= 5) flags.push({i: r.i + 1, chapter: c, pos: now.indexOf(r) + 1, suggest: k + 1, what: shift > 0 ? 'easy one late' : 'spike early', firm: Math.abs(r.score - chMed.get(c)) > 2 * noise, score: r.score, D: r.D, kind: r.kind, name: r.name, playsLike: home});
  });
}
// how well each chapter's present order follows the score (Spearman)
const ranks = v => {const o = []; [...v].map((x, k) => [x, k]).sort((x, y) => x[0] - y[0]).forEach(([, k], j) => o[k] = j); return o};
const spear = g => {const n = g.length; if (n < 3) return null; const ra = ranks([...g].sort((x, y) => x.pos - y.pos).map(r => r.score)); let d = 0; ra.forEach((x, k) => d += (x - k) ** 2); return +(1 - 6 * d / (n * (n * n - 1))).toFixed(2)};

// ---- write ----
const secs = ((Date.now() - T0) / 1000).toFixed(0);
const chName = c => chapters[c]?.name || 'ch' + c;
const r2 = x => +x.toFixed(3);
const out = {
  generated: new Date().toISOString(), levels: LEVELS, settings: {tries: TRIES, careful: CAREFUL, people: PEOPLE, seed: SEED, cap: CAP, every: EVERY, only: ONLY}, seconds: +secs,
  calibration: {a: r2(cal.a), b: r2(cal.b), rD: r2(cal.r), rForced: r2(corr.forced), rNar: r2(corr.nar), rPlayers: r2(corr.careful_casual), splitHalf: r2(split), reliability: r2(reliability), noise: r2(noise)},
  blackLine: {a: r2(line.a), b: r2(line.b), r: r2(line.r)}, compare: cmp, order, flags,
  chapters: Object.fromEntries([...byCh].map(([c, g]) => [chName(c), {n: g.length, median: chMed.get(c), spearman: spear(g)}])),
  puzzles: rows.sort((a, b) => a.i - b.i).map(({rawA, rawB, ...r}) => r),
};
const f1 = x => x == null ? '—' : typeof x === 'number' ? (Number.isInteger(x) ? String(x) : x.toFixed(1)) : String(x);
const sg = x => (x >= 0 ? '+' : '') + x;
const md = [];
md.push(`# Red Queen: two players rank the puzzles`, '',
  `${rows.length} puzzles from \`${LEVELS.split('/').slice(-4).join('/')}\`; ${TRIES} tries a run; careful ×${CAREFUL} runs, casual ×${PEOPLE} people (seed ${SEED}); ${secs} s${reused ? `, ${reused} puzzles reused from an earlier run` : ''}.`, '',
  `Score: the played difficulty laid on D = forced + .4·narrowness by mean and spread. Played vs D r = ${cal.r.toFixed(2)} (forced ${corr.forced.toFixed(2)}, narrowness ${corr.nar.toFixed(2)}); careful vs casual r = ${corr.careful_casual.toFixed(2)}; split-half reliability ${reliability.toFixed(2)}, so a score wobbles ±${noise.toFixed(1)} run to run.`, '',
  `## Gridlock and blocks against black, same forced length`, '',
  `Black puzzles: score ≈ ${line.a.toFixed(1)} + ${line.b.toFixed(2)}·forced (r = ${line.r.toFixed(2)}). vs black: how far a kind sits off that line (± its standard error), and the same in forced moves of a black puzzle. Effort: moves spent until the win ÷ forced (failed tries count at least forced; never won, two more tries on top); ×black: that effort over a black puzzle's of the same forced. Win length: the winning try ÷ forced (below 1: black's slips let the player through faster than forced).`, '',
  `| kind | n | forced | score | vs black (pts) | vs black (moves) | effort careful | ×black | effort casual | ×black | solved careful / casual | 1st try careful / casual | win length | blunders / move |`,
  `|---|---|---|---|---|---|---|---|---|---|---|---|---|---|`);
for (const [k, c] of Object.entries(cmp)) md.push(`| ${k} | ${c.n} | ${c.forced} | ${c.score} | ${sg(c.vsBlack)} ± ${c.vsBlackSE} | ${c.asMoves == null ? '—' : sg(c.asMoves)} | ${c.effortCareful} | ${c.xBlackCareful} | ${c.effortCasual} | ${c.xBlackCasual} | ${c.solvedCareful} / ${c.solvedCasual} | ${c.firstCareful} / ${c.firstCasual} | ${c.winLen} | ${c.blundersPerMove} |`);
md.push('', `By forced length: mean score · effort careful / casual · n`, '', `| forced | black | gridlock | blocks |`, `|---|---|---|---|`);
for (const f of ['≤7', '8–10', '11–13', '14–16', '17+']) {const bk = buckets[f]; if (!bk) continue; const cell = g => g ? `${mean(g.map(r => r.score)).toFixed(1)} · ${mean(g.map(r => r.effort.careful)).toFixed(1)} / ${mean(g.map(r => r.effort.casual)).toFixed(1)} · ${g.length}` : '—'; md.push(`| ${f} | ${cell(bk.black)} | ${cell(bk.gridlock)} | ${cell(bk.blocks)} |`)}
const nonBlack = rows.filter(r => r.kind !== 'black').sort((a, b) => a.i - b.i);
if (nonBlack.length) {
  md.push('', `Each gridlock and block puzzle against black at its forced:`, '', `| # | chapter | pos | kind | name | forced | score | black line | vs black | plays like |`, `|---|---|---|---|---|---|---|---|---|---|`);
  for (const r of nonBlack) {const e = line.a + line.b * r.forced; md.push(`| ${r.i + 1} | ${chName(r.chapter)} | ${r.pos + 1} | ${r.kind} | ${r.name} | ${r.forced} | ${r.score} | ${e.toFixed(1)} | ${sg(+(r.score - e).toFixed(1))} | ${chName(r.playsLike)} |`)}
}
const firm = flags.filter(f => f.firm).sort((a, b) => Math.abs(b.pos - b.suggest) - Math.abs(a.pos - a.suggest));
md.push('', `## Out of order`, '', `${flags.length} puzzles sit 5+ places from where their score puts them in their chapter; ${firm.length} of them firmly (score off the chapter's median by more than twice the wobble). The ${Math.min(25, firm.length)} that move furthest (all in rank.json, flags):`, '',
  `| # | chapter | now | suggest | what | kind | name | score | D | plays like |`, `|---|---|---|---|---|---|---|---|---|---|`);
for (const f of firm.slice(0, 25)) md.push(`| ${f.i} | ${chName(f.chapter)} | ${f.pos} | ${f.suggest} | ${f.what} | ${f.kind} | ${f.name} | ${f.score} | ${f.D} | ${chName(f.playsLike)} |`);
md.push('', `## Chapters`, '', `| chapter | n | median score | order follows score (Spearman) | suggested order (puzzle numbers, easiest first) |`, `|---|---|---|---|---|`);
for (const [c, g] of [...byCh].sort((a, b) => a[0] - b[0])) md.push(`| ${chName(c)} | ${g.length} | ${chMed.get(c)} | ${spear(g) ?? '—'} | ${order[c].join(' ')} |`);
const pl = g => `${g.filter(x => x.won).length}/${g.length} ${f1(mean(g.map(x => x.spent)))} ${f1(mean(g.map(x => x.blunders)))}`;
md.push('', `## Every puzzle, hardest first`, '', `Players: won/runs, mean moves spent, mean blunders.`, '', `| # | chapter | pos | kind | name | forced | nar | D | score | resid | careful | casual |`, `|---|---|---|---|---|---|---|---|---|---|---|---|`);
for (const r of [...rows].sort((a, b) => b.score - a.score)) md.push(`| ${r.i + 1} | ${chName(r.chapter)} | ${r.pos + 1} | ${r.kind} | ${r.name}${r.mix ? ' (mix)' : ''} | ${r.forced} | ${f1(r.nar)} | ${r.D} | ${r.score} | ${sg(r.resid)} | ${pl(r.careful)} | ${pl(r.casual)} |`);
if (OUT) {mkdirSync(OUT, {recursive: true}); writeFileSync(OUT + '/rank.json', JSON.stringify(out, null, 1)); writeFileSync(OUT + '/report.md', md.join('\n') + '\n'); process.stderr.write(`wrote ${OUT}/rank.json, ${OUT}/report.md (${secs} s)\n`)}
else console.log(md.join('\n'));
}
