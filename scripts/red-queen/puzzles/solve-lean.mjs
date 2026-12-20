// solve.mjs's solved game, built leaner for the ranking (Marcos, 20 Dec: "Let's try to design a more efficient (time) way
// to re-rate"). The same game node for node: the same nodes in the same order, the same moves and answers, the same
// distances, so a player's blunders and the narrowness read the same (rerate.mjs --check proves it against solve()). What
// changed is only the bookkeeping, where solve() spent most of its time and memory: the moves and answers sit in flat typed
// arrays instead of an array per move, a position with its move number is found in a map per number instead of under a
// joined string, and the backward pass runs on index lists. rank.mjs reads it through at(b, c) and succ[i].
import {apply, solved, rise as riseAt, lost} from '../../../public/kit/red-queen/engine.js';
import {blackAnswers} from '../../../public/kit/red-queen/forced.js';
import {whiteMoves} from './solve.mjs';

const grow = (a, n) => {if (n < a.length) return a; const b = new a.constructor(Math.max(n + 1, a.length * 2)); b.set(a); return b};
const WIN = 1, LOSE = 2;   // a move that wins at once (solve()'s null), one black can answer by taking the last pawn (its -1)

export function solveLean(start, p, MAX = 4e5) {
  const last = Math.max(0, ...(p.rise || []).map(r => r[1]));
  // one map per move number while blocks are still to come (solve() keys them as board|number)
  const maps = Array.from({length: last + 1}, () => new Map()), lvl = c => Math.min(c, last);
  const boards = [start], count = [0]; maps[0].set(start, 0);
  // node i's moves are mv[nodeAt[i]] .. mv[nodeAt[i+1]-1]; move m's answers are kid[moveAt[m]] .. kid[moveAt[m+1]-1]
  let nodeAt = new Int32Array(1 << 16), moveAt = new Int32Array(1 << 18), flag = new Uint8Array(1 << 18), kid = new Int32Array(1 << 20);
  let M = 0, K = 0;
  for (let k = 0; k < boards.length; k++) {
    const b = boards[k], c = count[k];
    nodeAt = grow(nodeAt, k + 1); nodeAt[k] = M;
    if (!lost(b)) for (const [f, to] of whiteMoves(b, p)) {
      moveAt = grow(moveAt, M + 1); flag = grow(flag, M + 1); moveAt[M] = K; flag[M] = 0;
      let a = apply(b, f, to, p);
      if (solved(a, p)) {flag[M++] = WIN; continue}
      if (last) a = riseAt(a, p, c + 1).b;
      if (lost(a)) {kid = grow(kid, K + 1); kid[K++] = -1; flag[M++] = LOSE; continue}
      const map = maps[lvl(c + 1)];
      for (const r of blackAnswers(a, p)) {
        kid = grow(kid, K + 1);
        if (lost(r)) {kid[K++] = -1; flag[M] = LOSE; break}
        let j = map.get(r);
        if (j === undefined) {if (boards.length >= MAX) return {overflow: true, N: boards.length}; j = boards.length; map.set(r, j); boards.push(r); count.push(c + 1)}
        kid[K++] = j;
      }
      M++;
    }
  }
  const N = boards.length;
  nodeAt = grow(nodeAt, N + 1); nodeAt[N] = M; moveAt = grow(moveAt, M + 1); moveAt[M] = K;
  // backward, as solve() does: a move is settled once every answer to it is, a position at its first settled move
  const owner = new Int32Array(M), left = new Int32Array(M), stamp = new Int32Array(N).fill(-1), revN = new Int32Array(N + 1);
  for (let i = 0; i < N; i++) for (let m = nodeAt[i]; m < nodeAt[i + 1]; m++) owner[m] = i;
  const live = m => flag[m] === 0;
  for (let m = 0; m < M; m++) if (live(m)) for (let q = moveAt[m]; q < moveAt[m + 1]; q++) {const j = kid[q]; if (stamp[j] !== m) {stamp[j] = m; left[m]++; revN[j + 1]++}}
  for (let j = 0; j < N; j++) revN[j + 1] += revN[j];
  const rev = new Int32Array(revN[N]), fill = revN.slice(0, N); stamp.fill(-1);
  for (let m = 0; m < M; m++) if (live(m)) for (let q = moveAt[m]; q < moveAt[m + 1]; q++) {const j = kid[q]; if (stamp[j] !== m) {stamp[j] = m; rev[fill[j]++] = m}}
  const dist = new Int32Array(N).fill(-1), buckets = [[], []];
  for (let m = 0; m < M; m++) if (flag[m] === WIN) buckets[1].push(owner[m]);
  for (let d = 1; d < buckets.length && d <= 80; d++) for (const i of buckets[d] || []) {
    if (dist[i] >= 0) continue; dist[i] = d;
    for (let q = revN[i]; q < revN[i + 1]; q++) {const m = rev[q]; if (--left[m] === 0 && dist[owner[m]] < 0) (buckets[d + 1] ||= []).push(owner[m])}
  }
  // solve()'s shapes, on demand: succ[i] is node i's moves (null, or its answers' nodes, -1 where black takes the last pawn)
  const succOf = i => {const o = []; for (let m = nodeAt[i]; m < nodeAt[i + 1]; m++) o.push(flag[m] === WIN ? null : Array.from(kid.subarray(moveAt[m], moveAt[m + 1]))); return o};
  const succ = new Proxy([], {get: (t, k) => typeof k === 'string' && /^\d+$/.test(k) ? succOf(+k) : k === 'length' ? N : t[k]});
  const at = (b, c) => maps[lvl(c)].get(b);
  return {N, forced: dist[0] >= 0 ? dist[0] : null, dist, succ, at, board: i => boards[i], count: i => count[i]};
}
