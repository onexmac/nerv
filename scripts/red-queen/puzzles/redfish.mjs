// Red Fish, black's engine (Marcos, 23 Dec: "Black should work like a perfect red queen engine. It has to be our stock
// fish ... red fish (that's how we are going to call our red queen engine)"). A puzzle's whole game is solved, every white
// move against every black answer with the jumping blocks in, and black's best answer to each position read off it. What
// best means is what the stars count: white's win brings home the least, in points (its own lost, black's left standing),
// and then takes the most moves; where white can't win any more, it stays that way. Answers that tie on both go to the one
// that is easiest to go wrong against (the fewest white moves keep the win as good), then the one white's quickest win
// takes longest against.
//   node scripts/red-queen/puzzles/redfish.mjs --part k/N <outDir>   solves the k-th of N shares, a file a puzzle
import {readFileSync, writeFileSync, existsSync, mkdirSync} from 'node:fs';
import {apply, solved, rise as riseAt, lost, moves, isSentry} from '../../../public/kit/red-queen/engine.js';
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
  const moveCost = m => {if (win[m]) return win[m]; let w = 0; for (let q = moveAt[m]; q < moveAt[m + 1]; q++) {if (kid[q] < 0) return BIG; w = Math.max(w, cost[kid[q]])} return w >= BIG ? BIG : w + 1};
  const keeps = j => {let n = 0; for (let m = nodeAt[j]; m < nodeAt[j + 1]; m++) if (moveCost(m) <= cost[j]) n++; return n};
  // white's best move there: the cheapest, and how many are as cheap
  const pick = j => {let w = BIG, k = -1, n = 0; for (let m = nodeAt[j]; m < nodeAt[j + 1]; m++) {const v = moveCost(m); if (v < w) {w = v; k = m; n = 1} else if (v === w && w < BIG) n++} return {k: k - nodeAt[j], n}};
  return {N, last, lvl, maps, cost, fast, keeps, pick, find: (b, c) => maps[lvl(c)].get(b)};
}
// answers as good as the best that a strong white goes wrong against (Red Fish's duo found them, duo.cpp's "trick"): these win a tie
const TRICKS = JSON.parse(readFileSync(new URL('./tricks.json', import.meta.url), 'utf8'));
const trick = (p, a, l) => TRICKS[p.start + '|' + p.goal]?.find(t => t[0] === a && t[1] === l)?.[2];
// black's answer to a position, as its place in blackAnswers' own order
export function best(S, p, a, c) {
  const ans = blackAnswers(a, p); if (!ans.length) return -1; if (ans.length === 1) return 0;
  const t = ans.findIndex(lost); if (t >= 0) return t;
  const js = ans.map(r => S.find(r, c)), top = Math.max(...js.map(j => S.cost[j])), tied = ans.map((r, i) => i).filter(i => S.cost[js[i]] === top);
  if (tied.length === 1) return tied[0];
  const own = tied.find(i => ans[i] === trick(p, a, S.lvl(c))); if (own !== undefined) return own;
  if (top >= BIG) {   // white can't win: of the answers that keep it so, the one a chess player likes most
    const sc = new Map(think(a, p).scores); return tied.reduce((x, y) => (sc.get(ans[y]) ?? -BIG) > (sc.get(ans[x]) ?? -BIG) ? y : x);
  }
  const rank = tied.map(i => [S.keeps(js[i]), -S.fast[js[i]], i]).sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2]); return rank[0][2];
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
export function line(S, p) {
  const out = [], as = []; let b = p.start, c = 0;
  for (; c < 60;) {const {k, n} = S.pick(S.find(b, c)); if (k < 0) return null; const [f, to] = whiteMoves(b, p)[k]; out.push([f, to]); as.push(n); let a = apply(b, f, to, p); c++; if (solved(a, p)) {b = a; break}
    if (S.last) a = riseAt(a, p, c).b; b = blackAnswers(a, p)[best(S, p, a, c)]}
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
    const t1 = Date.now(), B = book(S, p), full = pts(p.start, true) - 1 + pts(p.start, false), v = S.cost[0];
    writeFileSync(file, JSON.stringify({i: i + 1, N: S.N, worth: full - Math.floor(v / 1000), par: v % 1000, win: v < BIG, fast: S.fast[0], ms: [t1 - t, Date.now() - t1], ...line(S, p), book: B}));
  }
}
