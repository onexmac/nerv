// Red Queen's puzzle checker: the whole game from a start, white to move at every node, black free to answer anything
// (standing still too), with rising blocks counted by move number. It says how many moves white needs against black's
// best defence (forced), or that it can't force the win, and reads the puzzle's metrics off the solved game.
// The same rules as the game (public/kit/red-queen/engine.js, forced.js); forced.js has no blocks, so a puzzle with
// blocks has no black pieces, and the two always agree.
import {moves, apply, solved, rise as riseAt, lost, isSentry, useTable, turn, hold} from '../../../public/kit/red-queen/engine.js';
import {blackAnswers} from '../../../public/kit/red-queen/forced.js';
import {material} from '../../../public/kit/red-queen/solve.js';

const wall = t => t === '#' || t === '_';
export const whiteMoves = (b, p) => {const out = []; for (let f = 0; f < b.length; f++) {const t = b[f]; if (t === '.' || wall(t) || isSentry(t)) continue; for (const to of moves(b, p, f)) out.push([f, to])} return out};

// the solved game: nodes are (board, move number while blocks are still to come); dist is white's moves to the win
export function solve(start, p, MAX = 4e5) {
  const last = Math.max(0, ...(p.rise || []).map(r => r[1]));
  const key = (b, c) => last ? b + '|' + Math.min(c, last) : b;
  const id = new Map([[key(start, 0), 0]]), nodes = [[start, 0]], succ = [];
  for (let k = 0; k < nodes.length; k++) {
    const [b, c] = nodes[k], opts = [];
    if (!lost(b)) for (const [f, to] of whiteMoves(b, p)) {
      let a = apply(b, f, to, p);
      if (solved(a, p)) {opts.push(null); continue}
      if (last) a = riseAt(a, p, c + 1).b;
      if (lost(a)) {opts.push([-1]); continue}
      // a king hunt's black with no move and not mated is stalemated: a draw, so the puzzle is lost
      const ans = blackAnswers(a, p); if (!ans.length) {opts.push([-1]); continue}
      const kids = [];
      for (const r of ans) {
        if (lost(r)) {kids.push(-1); break}
        const kk = key(r, c + 1); let j = id.get(kk);
        if (j === undefined) {if (nodes.length >= MAX) return {overflow: true, N: nodes.length}; j = nodes.length; id.set(kk, j); nodes.push([r, c + 1])}
        kids.push(j);
      }
      opts.push(kids);
    }
    succ.push(opts);
  }
  // retrograde: a white move is settled once every black answer to it is, at one more than the longest of them; a
  // position at its first settled move. Answers settle in order of their count, so the last to settle is the longest.
  const N = nodes.length, dist = new Int32Array(N).fill(-1), left = [], par = [], rev = Array.from({length: N}, () => []);
  let buckets = [[]];
  for (let i = 0; i < N; i++) for (const o of succ[i]) {
    if (o === null) {(buckets[1] ||= []).push(i); continue}
    if (o.includes(-1)) continue;
    const ks = [...new Set(o)], k = left.length; left.push(ks.length); par.push(i);
    for (const j of ks) rev[j].push(k);
  }
  for (let d = 1; d < buckets.length && d <= 80; d++) for (const i of buckets[d] || []) {
    if (dist[i] >= 0) continue; dist[i] = d;
    for (const k of rev[i]) if (--left[k] === 0 && dist[par[k]] < 0) (buckets[d + 1] ||= []).push(par[k]);
  }
  return {N, forced: dist[0] >= 0 ? dist[0] : null, dist, nodes, succ, id, key};
}

// how narrow the way is: down the line of best play (white's first best move, black's longest defence), at each turn
// log2 of all white's moves over the ones that keep the best count. A puzzle with one good move among twenty is harder
// than one where half the moves work.
export function narrowness(S) {
  let i = 0, nar = 0, only = 0, steps = 0;
  while (i >= 0 && S.dist[i] > 0 && steps < 60) {
    const d = S.dist[i], opts = S.succ[i]; let good = 0, pick = null;
    const val = o => o === null ? 1 : o.some(j => j < 0 || S.dist[j] < 0) ? -1 : 1 + Math.max(...o.map(j => S.dist[j]));
    for (const o of opts) if (val(o) === d) {good++; pick ??= o}
    nar += Math.log2(opts.length / Math.max(1, good)); if (good === 1) only++;
    steps++;
    if (pick === null) break;
    let next = -1, worst = -1; for (const j of pick) if (S.dist[j] > worst) {worst = S.dist[j]; next = j}
    i = next;
  }
  return {nar: +nar.toFixed(2), only};
}

// material in points, as the game counts it (game.js haul): your pieces standing and the black ones taken, every pawn and
// red queen a point less the one you crown (a puzzle may start with up to three pawns)
const VAL = {P: 1, N: 3, B: 3, R: 5, Q: 9, '*': 1, '@': 1}, isBlack = t => /^[nbrq]$/.test(t);
const haulOf = (p, x) => {let v = -1; for (const t of x) if (VAL[t]) v += VAL[t]; for (const t of p.start) if (isBlack(t)) v += VAL[t.toUpperCase()]; for (const t of x) if (isBlack(t)) v -= VAL[t.toUpperCase()]; return v};
// the careless win: always a fastest move, black answering as the game does (off the table, grabbing what it can where
// that costs it nothing). What it ends with, against the best material win, is what the puzzle has at stake (Marcos,
// 19 Dec: "the key on grand master is to ... master material")
export function quick(p, S) {
  const last = Math.max(0, ...(p.rise || []).map(r => r[1]));
  let b = p.start, c = 0;
  for (let k = 0; k < 80 && !solved(b, p) && !lost(b); k++) {
    let best = null, bv = Infinity;
    for (const [f, to] of whiteMoves(b, p)) {
      let a = apply(b, f, to, p); if (solved(a, p)) {best = [f, to]; bv = 0; break}
      if (last) a = riseAt(a, p, c + 1).b; if (lost(a)) continue;
      const ans = blackAnswers(a, p); if (!ans.length) continue;
      let v = 0; for (const r of ans) {if (lost(r)) {v = Infinity; break} const j = S.id.get(S.key(r, c + 1)); v = Math.max(v, j === undefined || S.dist[j] < 0 ? Infinity : S.dist[j])}
      if (v < bv) {bv = v; best = [f, to]}
    }
    if (!best) break;
    b = turn(b, best[0], best[1], p, ++c);
  }
  return solved(b, p) ? haulOf(p, b) : null;
}
// the puzzle record the game reads: the best material win (take, lose, par, line, worth) with black defending off the table
export function record(p, S, cap) {
  const table = new Map(); S.nodes.forEach(([b, c], i) => {if (!p.rise) table.set(b, S.dist[i])});
  useTable(p.goal, p.rise ? null : table);
  const m = material(p.start, p, cap);
  useTable(-1, null);
  if (!m) return null;
  let b = p.start; useTable(p.goal, p.rise ? null : table);
  const boards = [b]; m.path.forEach(([f, t], k) => {b = turn(b, f, t, p, k + 1); boards.push(b)});
  useTable(-1, null);
  if (!solved(b, p)) return null;
  const worth = haulOf(p, b);
  useTable(p.goal, p.rise ? null : table); const q = quick(p, S); useTable(-1, null);
  return {take: m.taken, lose: m.lost, worth, stake: q == null ? 0 : Math.max(0, worth - q), par: m.moves, fewest: S.forced, forced: S.forced, line: m.path, boards};
}

// ---- 19 Dec: every puzzle rated against black as it plays (black.js), and three checks that come with it ----
const PTS = {Q: 9, R: 5, B: 3, N: 3, '*': 1, '@': 1};
const whitePts = b => {let v = 0; for (const t of b.slice(0, 16)) v += PTS[t] || 0; return v};
// the best material win against black as it plays: its moves and the white points it gives up
export function rate(p, cap = 4e5) {
  const m = material(p.start, p, cap); if (!m) return null;
  let b = p.start; m.path.forEach(([f, t], k) => {b = turn(b, f, t, p, k + 1)});
  return solved(b, p) ? {par: m.moves, gave: whitePts(p.start) - whitePts(b), path: m.path} : null;
}
// the best line opens by taking a black piece (Marcos, 19 Dec: "eat the black piece on first move, let's remove those")
export const opensOnCapture = r => !!r.line[0] && /[nbrq]/.test(r.boards[0][r.line[0][1]]);
// the fewest moves to the win against black as it plays, material aside
export function fastest(p, cap = +(process.env.FCAP || 3e5)) {   // FCAP: its cap for the searches (each step is black thinking)
  const last = Math.max(0, ...(p.rise || []).map(r => r[1])), K = (b, c) => last ? b + '|' + Math.min(c, last) : b;
  let front = [p.start]; const seen = new Set([K(p.start, 0)]);
  for (let d = 1; d <= 40 && front.length && seen.size < cap; d++) {
    const next = [];
    for (const b of front) for (const [f, t] of whiteMoves(b, p)) {
      const nb = turn(b, f, t, p, d); if (solved(nb, p)) return d; if (lost(nb)) continue;
      const k = K(nb, d); if (!seen.has(k)) {seen.add(k); next.push(nb)}
    }
    front = next;
  }
  return null;
}
// every black piece matters (Marcos, 19 Dec: "Remove the trapped pieces ones"): take it off and, against black as it
// plays, white wins faster or gives up less. One that changes neither is food or boxed in. (Its own capture doesn't
// count: the material line spends moves eating it, so the fastest win is what it is measured on.)
// (BMCAP, and FCAP for fastest: smaller caps for the searches; at the full ones one look at a rich board held a walk for
// a quarter of an hour, 20 Dec)
export function blackMatters(p, r, cap = +(process.env.BMCAP || 4e5)) {
  const base = rate(p, cap), quick = fastest(p); if (!base || quick == null) return false;
  for (let i = 0; i < 16; i++) if (/[nbrq]/.test(p.start[i])) {
    const q = {...p, start: p.start.slice(0, i) + '.' + p.start.slice(i + 1)}, s = rate(q, cap), f = fastest(q);
    if (s && f != null && f >= quick && s.gave >= base.gave) return false;
  }
  return true;
}
// How clever a move-around puzzle is (Marcos, 19 Dec: "How good/clever can we make gridlock move around puzzles?"), read
// off the solved game (no black: every node has one child per move). The first measure added the moves forced to its
// signs, so the longest shuffles won it (Rush hour's best were 30 to 36 moves of bishops sliding in a corridor, the first
// move the only one there was). Cleverness is what a person feels, and a straight march has none of it however long it
// is (20 Dec). Along the shortest line, with the pawn's way home as the eye reads it (engine.js hold: its steps, one
// more for each of your pieces in the way):
//   looks wrong: a move of the line makes the pawn's way longer (a piece steps into the lane, the red queen backs off);
//   lures: the move that looks best (the one that shortens the way most) is not the one that wins: it costs moves, or the
//     puzzle (a pawn pushed too soon can't come back);
//   shuffle: the pieces take turns, a piece goes, others go, it comes back to finish (a march moves one piece, then the
//     next, each once);
//   out and back: a piece leaves a square and later returns to it, a retreat that makes room;
//   the loop (Rush hour 161, the bishops turning through a2, b3, a4, b1): squares two different pieces pass through;
//   one right order: of the turns with a choice, the share with a single winning move;
//   corridor: turns with one legal move, no choice at all, count against it;
//   length within the chapter's band (band, its forced range) adds a little, past it takes away;
//   no spare pieces: a white piece that never moves is a stone (a trapped piece, below), and the board is off.
export function clever(S, p, band = [10, 18]) {
  const dist = S.dist;
  const ways = new Float64Array(S.N);
  const order = [...Array(S.N).keys()].filter(i => dist[i] > 0).sort((a, b) => dist[a] - dist[b]);
  for (const i of order) {let w = 0; for (const o of S.succ[i]) {if (o === null) {if (dist[i] === 1) w += 1; continue} const j = o[0]; if (j >= 0 && dist[j] === dist[i] - 1) w += ways[j]} ways[i] = w}
  const sols = ways[0];
  let i = 0, b = S.nodes[0][0], wrong = 0, lure = 0, back = 0, corridor = 0, choice = 0, unique = 0, away = 0;
  const at = new Map(), hist = new Map(), visits = new Map(), runs = [];
  for (let k = 0; k < b.length; k++) if (/[RBNQ*@]/.test(b[k])) {at.set(k, k); hist.set(k, [k])}
  const g = p.goal, n = p.n, cd = (a, c) => Math.max(Math.abs(a % n - c % n), Math.abs((a / n | 0) - (c / n | 0)));
  for (let step = 0; step < 80 && dist[i] > 0; step++) {
    const moves = whiteMoves(b, p), opts = S.succ[i], d = dist[i], h0 = hold(b, p);
    const val = o => o === null ? 0 : o[0] >= 0 && dist[o[0]] >= 0 ? dist[o[0]] : -1;   // moves left after it, -1 lost
    let pick = -1, good = 0, hmin = Infinity; const hs = [];
    // of the winning moves, the one that looks most natural (a wrong-looking move counts only when no other wins)
    for (let m = 0; m < opts.length; m++) {
      const v = val(opts[m]), ok = opts[m] === null ? d === 1 : v === d - 1;
      const h = opts[m] === null ? 0 : hold(apply(b, moves[m][0], moves[m][1], p), p); hs.push(h); if (h < hmin) hmin = h;
      if (ok) {good++; if (pick < 0 || h < hs[pick]) pick = m}
    }
    if (opts.length === 1) corridor++; else {choice++; if (good === 1) unique++}
    // the lure: some move looks like progress, and none of the moves that look best wins in time
    if (hmin < h0 && hs[pick] > hmin) {
      let cost = 0;
      for (let m = 0; m < opts.length; m++) if (hs[m] === hmin) {const v = val(opts[m]); cost = Math.max(cost, v < 0 ? 4 : Math.min(4, v + 1 - d))}
      lure += cost >= 4 ? 2 : cost >= 2 ? 1 : 0;
    }
    if (hs[pick] > h0) wrong++;
    const [f, t] = moves[pick], id = at.get(f);
    if (b[f] === '@' && cd(t, g) > cd(f, g)) away++;
    if (b[f] !== '*' && hist.get(id).includes(t)) back++;
    hist.get(id).push(t); at.delete(f); at.set(t, id);
    (visits.get(t) || visits.set(t, new Set()).get(t)).add(id);
    if (!runs.length || runs.at(-1) !== id) runs.push(id);
    if (opts[pick] === null) break;
    i = opts[pick][0]; b = S.nodes[i][0];
  }
  const moved = new Set(runs), spare = [...hist.keys()].filter(id => !moved.has(id)).length;
  const shuffle = runs.length - moved.size;   // a piece taking up its moves again after others moved
  const shared = [...visits.values()].filter(s => s.size >= 2).length;
  const F = S.forced, oneWay = unique / Math.max(1, choice);
  const length = .5 * Math.min(F, band[1]) - Math.max(0, F - band[1] - 4);
  const score = 4 * Math.min(wrong + away, 6) + 2.5 * Math.min(lure, 8) + 2 * Math.min(shuffle, 8) + 2 * Math.min(back, 4) +
    1.5 * Math.min(shared, 6) + 10 * oneWay - 1.5 * corridor + length - 30 * spare;
  return {v: 2, sols, F, wrong, away, lure, shuffle, back, shared, choice, unique, corridor, spare, score: +score.toFixed(1)};
}
// Trapped pieces (Marcos, 19 Dec: "Remove the trapped pieces ones"). A piece, yours or black's (the pawns, the red queen
// and the crimson king aside), is trapped when it stands on its square through the whole best line (the best material
// win against black as it plays: it never moves and nothing takes it) and a stone in its place changes nothing: the
// puzzle is still a forced win in as many moves against any black, and the best material win takes as much, loses as
// much and is as long. It is a stone dressed as a piece: boxed in, or standing where it neither helps nor hurts. A piece
// that guards a square, blocks a line black could use, or has to be kept from black is not: a stone does none of that,
// and the numbers move. Returns the squares of the trapped pieces (none: a clean board).
export function trapped(p, r, S, cap = 4e5) {
  const still = i => r.boards.every(b => b[i] === r.boards[0][i]) && r.line.every(([f, t]) => f !== i && t !== i);
  const out = [];
  for (let i = 0; i < 16; i++) {
    if (!/[RBNQnbrq]/.test(p.start[i]) || !still(i)) continue;
    const q = {...p, start: p.start.slice(0, i) + '#' + p.start.slice(i + 1)};
    if (q.rise) q.rise = q.rise.filter(([s]) => s !== i);
    const S2 = solve(q.start, q, cap);
    if (S2.overflow || S2.forced !== S.forced) continue;
    const r2 = record(q, S2, cap);
    if (r2 && r2.take === r.take && r2.lose === r.lose && r2.par === r.par) out.push(i);
  }
  return out;
}
// Food (Marcos, 19 Dec: "Rethink the food puzzles, just two, one early kinder, a free open capture also at kinder"): a
// puzzle where black is there to be eaten. Its best line opens by taking a black piece, or a black piece is only food
// (blackMatters: taken off, white's win is no faster and gives up no less). Only Kinder's two food themes may have one.
export const isFood = (p, r) => /[nbrq]/.test(p.start.slice(0, 16)) && (opensOnCapture(r) || !blackMatters(p, r));
