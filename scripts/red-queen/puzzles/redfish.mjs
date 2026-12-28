// Red Fish, black's engine (Marcos, 23 Dec: "Black should work like a perfect red queen engine. It has to be our stock
// fish ... red fish (that's how we are going to call our red queen engine)"). A puzzle's whole game is solved, every white
// move against every black answer with the jumping blocks in, and black's best answer to each position read off it. It
// defends as a grandmaster does (Marcos, 25 Dec: "How a grandmaster would play?", then "Review all the puzzles under this
// new rule"; until then it counted its pieces first, and in 021 stood still with the bishop while you walked home):
//   1. where white can't force the win, it keeps it so
//   2. lost, it holds out the longest, which mostly means guarding the red square
//   2b. but it never lets a piece go for nothing where it could take one instead, even if standing still held longer
//      (Marcos, 26 Dec, 022: "It gains material, is the sensible move"; its bishop stood on a5 to be taken, blocking the pawn)
//   3. of the answers that hold as long, one that guards the red square (Marcos, 25 Dec: "He ought to try to win, and taking
//      care of the red square is the best tactic it has"; 029 had her leave it to stand next to his queen and be taken)
//   4. then the one that ends with the least material lost
//   5. then the one that leaves white the fewest moves that still win, so a sacrifice is fine when it earns that ("the
//      sacrifice is ok if it makes sense for black"); with that even too, the one that leaves the least to be taken on the spot
// The stars are counted against that defence, and white's best is a chess player's: the most material, then the fewest moves
// (Marcos, 27 Dec, 025: "you are favoring moves over material. I rather and any chess player have more material than moves";
// from 3.0 to 3.2 it was the fastest win first, and 124 puzzles left points on the board). white.mjs works out only this part.
//   node scripts/red-queen/puzzles/redfish.mjs --part k/N <outDir>   solves the k-th of N shares, a file a puzzle
import {readFileSync, writeFileSync, existsSync, mkdirSync} from 'node:fs';
import {apply, solved, rise as riseAt, lost, moves, isSentry, attacked} from '../../../public/kit/red-queen/engine.js';
import {think} from '../../../public/kit/red-queen/black.js';
import {blackAnswers} from '../../../public/kit/red-queen/forced.js';

const V = {Q: 9, R: 5, B: 3, N: 3, '*': 1, '@': 1, q: 9, r: 5, b: 3, n: 3}, BIG = 1e9;
const grow = (a, n) => {if (n < a.length) return a; const b = new a.constructor(Math.max(n + 1, Math.ceil(a.length * 1.7))); b.set(a); return b};
const pts = (b, own) => {let s = 0; for (const t of b) if (V[t] && isSentry(t) !== own) s += V[t]; return s};
export function whiteMoves(b, p) {const out = []; for (let f = 0; f < b.length; f++) {const t = b[f]; if (t === '.' || t === '#' || t === '_' || isSentry(t)) continue; for (const to of moves(b, p, f)) out.push([f, to])} return out}
const LOSE = -2, NONE = -1;   // black takes the last pawn; black has no move and no mate (a draw)

export function solve(p, MAX = 5e6) {
  const last = Math.max(0, ...(p.rise || []).map(r => r[1])), W0 = pts(p.start, true), lvl = c => Math.min(c, last);
  const maps = Array.from({length: last + 1}, () => new Map()), boards = [p.start], count = [0]; maps[0].set(p.start, 0);
  let nodeAt = new Int32Array(1 << 16), moveAt = new Int32Array(1 << 18), win = new Int32Array(1 << 18), kid = new Int32Array(1 << 20), M = 0, K = 0;
  for (let k = 0; k < boards.length; k++) {
    const b = boards[k], c = count[k]; nodeAt = grow(nodeAt, k + 1); nodeAt[k] = M;
    for (const [f, to] of whiteMoves(b, p)) {
      moveAt = grow(moveAt, M + 1); win = grow(win, M + 1); moveAt[M] = K; win[M] = 0; kid = grow(kid, K + 1);
      let a = apply(b, f, to, p);
      if (solved(a, p)) {win[M++] = (W0 - pts(a, true) + pts(a, false)) * 1000 + 1; continue}
      if (last) a = riseAt(a, p, c + 1).b;
      if (lost(a)) {kid[K++] = LOSE; M++; continue}
      const map = maps[lvl(c + 1)], ans = blackAnswers(a, p); if (!ans.length) kid[K++] = NONE;
      const take = ans.find(lost); if (take) {kid[K++] = LOSE; M++; continue}
      for (const r of ans) {kid = grow(kid, K + 1); let j = map.get(r); if (j === undefined) {if (boards.length >= MAX) return null; j = boards.length; map.set(r, j); boards.push(r); count.push(c + 1)} kid[K++] = j}
      M++;
    }
  }
  const N = boards.length; nodeAt = grow(nodeAt, N + 1); nodeAt[N] = M; moveAt = grow(moveAt, M + 1); moveAt[M] = K;
  const owner = new Int32Array(M), need = new Int32Array(M), revN = new Int32Array(N + 1);
  for (let i = 0; i < N; i++) for (let m = nodeAt[i]; m < nodeAt[i + 1]; m++) owner[m] = i;
  for (let m = 0; m < M; m++) if (!win[m]) for (let q = moveAt[m]; q < moveAt[m + 1]; q++) {need[m]++; if (kid[q] >= 0) revN[kid[q] + 1]++}   // a loss or a draw is never settled
  for (let j = 0; j < N; j++) revN[j + 1] += revN[j];
  const rev = new Int32Array(revN[N]), at = revN.slice(0, N);
  for (let m = 0; m < M; m++) if (!win[m]) for (let q = moveAt[m]; q < moveAt[m + 1]; q++) if (kid[q] >= 0) rev[at[kid[q]]++] = m;
  // backwards, cheapest first: a move costs what black's worst answer to it does and one more, a position its cheapest move
  const back = first => {
    const val = new Int32Array(N).fill(BIG), left = need.slice(), q = []; const put = (v, i) => (q[v] ||= []).push(i);
    for (let m = 0; m < M; m++) if (win[m]) put(first(win[m]), owner[m]);
    for (let v = 0; v < q.length; v++) {if (!q[v]) continue; for (const i of q[v]) {if (val[i] < BIG) continue; val[i] = v; for (let r = revN[i]; r < revN[i + 1]; r++) {const m = rev[r]; if (--left[m] === 0 && val[owner[m]] === BIG) put(v + 1, owner[m])}} q[v] = null}
    return val;
  };
  const cost = back(x => x), fast = back(() => 1);
  // what white ends the fastest win with, black holding out the longest: the points it lost and the ones black keeps, white
  // after the least of them and black after the most. Worked out from the shortest wins up, each on the ones before it
  const keep = new Int32Array(N).fill(-1), byFast = []; for (let j = 0; j < N; j++) if (fast[j] < BIG) (byFast[fast[j]] ||= []).push(j);
  for (const js of byFast) if (js) for (const j of js) {let v = BIG;
    for (let m = nodeAt[j]; m < nodeAt[j + 1]; m++) {if (win[m]) {if (fast[j] === 1) v = Math.min(v, Math.floor(win[m] / 1000)); continue}
      let top = 0, held = -1, ok = moveAt[m] < moveAt[m + 1]; for (let q = moveAt[m]; q < moveAt[m + 1] && ok; q++) {const k = kid[q]; if (k < 0 || fast[k] >= BIG) {ok = false; break} if (fast[k] > top) {top = fast[k]; held = keep[k]} else if (fast[k] === top) held = Math.max(held, keep[k])}
      if (ok && top + 1 === fast[j]) v = Math.min(v, held)}
    keep[j] = v}
  // how many of white's moves there still force the win
  const kept = new Int16Array(N).fill(-1);
  const keeps = j => {if (kept[j] >= 0) return kept[j]; let n = 0; for (let m = nodeAt[j]; m < nodeAt[j + 1]; m++) {let ok = true; if (!win[m]) for (let q = moveAt[m]; q < moveAt[m + 1] && ok; q++) ok = kid[q] >= 0 && fast[kid[q]] < BIG; if (ok) n++} return kept[j] = n};
  // the most black loses at once there: its dearest piece one of white's winning moves takes
  const hung = new Int16Array(N).fill(-1);
  const hangs = j => {if (hung[j] >= 0) return hung[j]; const b = boards[j]; let v = 0, m = nodeAt[j]; for (const [, to] of whiteMoves(b, p)) {const u = b[to], k = m++; if (!isSentry(u) || !V[u] || V[u] <= v) continue; let ok = true; if (!win[k]) for (let q = moveAt[k]; q < moveAt[k + 1] && ok; q++) ok = kid[q] >= 0 && fast[kid[q]] < BIG; if (ok) v = V[u]} return hung[j] = v};
  return {N, last, lvl, maps, cost, fast, keep, keeps, hangs, find: (b, c) => maps[lvl(c)].get(b)};
}
// black's answer to a position, as its place in blackAnswers' own order
export function best(S, p, a, c) {const m = (S.memo ??= new Map()), k = a + S.lvl(c), h = m.get(k); if (h !== undefined) return h; const i = choose(S, p, a, c); m.set(k, i); return i}
function choose(S, p, a, c) {
  const ans = blackAnswers(a, p); if (!ans.length) return -1; if (ans.length === 1) return 0;
  const t = ans.findIndex(lost); if (t >= 0) return t;
  const js = ans.map(r => S.find(r, c)), top = Math.max(...js.map(j => S.fast[j])), tied = ans.map((r, i) => i).filter(i => S.fast[js[i]] === top);
  if (top >= BIG) {   // white can't force it: of the answers that keep it so, the one a chess player likes most
    const sc = new Map(think(a, p).scores); return tied.reduce((x, y) => (sc.get(ans[y]) ?? -BIG) > (sc.get(ans[x]) ?? -BIG) ? y : x);
  }
  const guard = i => !p.king && (attacked(ans[i], p, p.goal) || isSentry(ans[i][p.goal])) ? 0 : 1;
  const rank = tied.length === 1 ? [[0, 0, 0, 0, tied[0]]] : tied.map(i => [guard(i), -S.keep[js[i]], S.keeps(js[i]), S.hangs(js[i]), i]).sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2] || x[3] - y[3] || x[4] - y[4]); const L = rank[0][4];
  // it never lets a piece go for nothing where it could take one instead (Marcos, 26 Dec, 022: "Black bishop should've take
  // here. It gains material, is the sensible move"): what an answer takes, less the dearest piece white can take straight back
  const W = pts(a, true), net = i => W - pts(ans[i], true) - S.hangs(js[i]), n0 = net(L); if (n0 >= 0) return L;
  const takes = ans.map((r, i) => i).filter(i => pts(ans[i], true) < W && net(i) > n0); if (!takes.length) return L;
  return takes.sort((x, y) => net(y) - net(x) || S.fast[js[y]] - S.fast[js[x]] || guard(x) - guard(y) || x - y)[0];
}
// white's best against that answer to everything: what each position it can lead to costs (points lost or left, then moves)
export function plan(S, p) {
  const W0 = pts(p.start, true), at = Array.from({length: S.last + 1}, () => new Map()), nodes = [[p.start, 0]], ways = [], from = [], said = at.map(() => new Map()); at[0].set(p.start, 0);
  for (let k = 0; k < nodes.length; k++) {const [b, c] = nodes[k], l = S.lvl(c + 1), w = []; ways.push(w); from[k] ??= [];
    for (const [f, to] of whiteMoves(b, p)) {let a = apply(b, f, to, p); if (solved(a, p)) {w.push([f, to, -1, (W0 - pts(a, true) + pts(a, false)) * 1000 + 1]); continue}
      if (S.last) a = riseAt(a, p, c + 1).b; if (lost(a)) continue; let nb = said[l].get(a); if (nb === undefined) {const i = best(S, p, a, l); nb = i < 0 ? null : blackAnswers(a, p)[i]; said[l].set(a, nb)} if (nb == null || lost(nb)) continue;
      let j = at[l].get(nb); if (j === undefined) {j = nodes.length; at[l].set(nb, j); nodes.push([nb, l])} w.push([f, to, j, 0]); (from[j] ??= []).push(k)}}
  const v = new Array(nodes.length).fill(BIG), q = []; ways.forEach((w, k) => w.forEach(x => {if (x[2] < 0) (q[x[3]] ||= []).push(k)}));
  for (let d = 0; d < q.length; d++) if (q[d]) for (const k of q[d]) {if (v[k] < BIG) continue; v[k] = d; for (const u of from[k] || []) if (v[u] === BIG) (q[d + 1] ||= []).push(u)}
  return {v, ways, nodes};
}
// every position you can reach with black answering its best, in the order the game walks them (redfish.js), and that answer
export function book(S, p) {
  const seen = Array.from({length: S.last + 1}, () => new Set()), nodes = [[p.start, 0]], had = seen.map(() => new Set()), out = []; had[0].add(p.start);
  for (let k = 0; k < nodes.length; k++) {const [b, c] = nodes[k];
    for (const [f, to] of whiteMoves(b, p)) {let a = apply(b, f, to, p); if (solved(a, p)) continue; if (S.last) a = riseAt(a, p, c + 1).b; if (lost(a)) continue;
      const l = S.lvl(c + 1); if (seen[l].has(a)) continue; seen[l].add(a); const ans = blackAnswers(a, p); if (ans.length < 2 && !ans.length) continue; const i = best(S, p, a, l); out.push(i);
      const nb = ans[i]; if (lost(nb) || had[l].has(nb)) continue; had[l].add(nb); nodes.push([nb, l])}}
  return out;
}
// the best win against it, move by move, with how many moves were as good at each step
export function line(S, p, W = plan(S, p)) {
  const out = [], as = []; let k = 0, b = p.start; if (W.v[0] >= BIG) return null;
  for (;;) {const price = x => x[2] < 0 ? x[3] : W.v[x[2]] + 1, w = W.ways[k].filter(x => price(x) === W.v[k]), [f, to, j] = w[0]; out.push([f, to]); as.push(w.length); if (j < 0) {b = apply(W.nodes[k][0], f, to, p); break} k = j}
  const own = b => [...b].filter(t => V[t] && !isSentry(t)).length, his = b => [...b].filter(t => V[t] && isSentry(t)).length;
  return {line: out, as, take: his(p.start) - his(b), lose: own(p.start) - own(b), end: b};
}
const [mode, part, dir] = process.argv.slice(2);
if (mode === '--part') {
  const {puzzles} = await import('../../../public/kit/red-queen/levels.js'), [k, n] = part.split('/').map(Number), t0 = Date.now(), secs = +(process.env.SECS || 60); mkdirSync(dir, {recursive: true});
  const only = process.env.ONLY?.split(',').map(Number);
  for (const [i, p] of puzzles.entries()) {
    if (only ? !only.includes(i + 1) : i % n !== k) continue; const file = `${dir}/${i + 1}.json`; if (existsSync(file) && !process.env.AGAIN) continue; if (Date.now() - t0 > secs * 1000) break;
    const t = Date.now(), S = solve(p, +(process.env.MAX || 4e5)); if (!S) {console.log(i + 1, 'too big'); continue}
    const t1 = Date.now(), B = book(S, p), W = plan(S, p), full = pts(p.start, true) - 1 + pts(p.start, false), v = W.v[0];
    writeFileSync(file, JSON.stringify({i: i + 1, N: S.N, worth: full - Math.floor(v / 1000), par: v % 1000, win: S.fast[0] < BIG, fast: S.fast[0], open: S.keeps(0), ms: [t1 - t, Date.now() - t1], ...line(S, p, W), book: B}));
  }
}
