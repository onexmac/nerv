// How to play's check: node scripts/red-queen/puzzles/lessons-check.mjs
// Every lesson (public/kit/red-queen/lessons.js) is played through its line, and its other runs (also), by the game's
// own rules (engine.js): each move must be legal and inside its frame's only, each scripted black move a move black
// could make (forced.js blackAnswers), each frame must be passed in turn and the line must end on the win, par long.
// Then the whole lesson is walked as a player could (any legal move a frame allows, black still unless scripted): from
// every board reached the win must still be reachable, so no frame can strand anyone (a reset puts the frame back in
// any case).
import {moves, apply, solved, rise, lost, isSentry} from '../../../public/kit/red-queen/engine.js';
import {blackAnswers} from '../../../public/kit/red-queen/forced.js';
import {lessons} from '../../../public/kit/red-queen/lessons.js';

const wall = t => t === '#' || t === '_';
const put = (b, i, t) => b.slice(0, i) + t + b.slice(i + 1);
const sq = i => 'abcd'[i % 4] + (5 - Math.floor(i / 4));
const blacks = b => new Set([...b].map((t, i) => isSentry(t) ? i : -1).filter(i => i >= 0));
const allowed = (f, from, to) => !f.only || f.only.some(([a, c]) => a === from && c === to);
const VAL = {N: 3, B: 3, R: 5, Q: 9, '*': 1, '@': 1};
const haul = (b, p) => {let v = -1; for (const t of b) v += VAL[t] || 0; for (const t of p.start) if (isSentry(t)) v += VAL[t.toUpperCase()]; for (const t of b) if (isSentry(t)) v -= VAL[t.toUpperCase()]; return v};
// a frame's want; a frame asking for a tap is passed by the tap the next move starts with (selected) and a look at
// every black piece
function pass(p, k, b, ctx) {
  while (k < p.frames.length - 1 && p.frames[k].want && p.frames[k].want(b, ctx)) k++;
  return k;
}
// one turn: your move, the blocks due, the frame's scripted answer; then the frames it passes
function turn(p, b, k, n, from, to) {
  const f = p.frames[k];
  let a = apply(b, from, to, p);
  if (solved(a, p)) return {b: a, k: p.frames.length - 1, won: true};
  a = rise(a, p, n + 1).b;
  if (lost(a)) return {b: a, k, lost: true};
  let scripted = null;
  if (f.black) {
    const [bf, bt] = f.black, r = put(put(a, bt, a[bf]), bf, '.');
    scripted = isSentry(a[bf]) && blackAnswers(a, p).includes(r);
    if (scripted) a = r;
  }
  return {b: a, k: pass(p, k, a, {selected: -1, looked: new Set()}), scripted};
}
const whites = b => {const out = []; for (let f = 0; f < b.length; f++) {const t = b[f]; if (t === '.' || wall(t) || isSentry(t)) continue; for (const to of moves(b, p0, f)) out.push([f, to])} return out};
let p0, bad = 0;
// a run played through the frames: legal, inside each frame's only, to the win
function play(p, run) {
  let b = p.start, k = 0, n = 0;
  for (const [from, to] of run) {
    k = pass(p, k, b, {selected: from, looked: blacks(b)});
    if (!moves(b, p, from).includes(to)) return {err: `move ${n + 1} ${sq(from)}-${sq(to)} is not legal`};
    if (!allowed(p.frames[k], from, to)) return {err: `move ${n + 1} ${sq(from)}-${sq(to)} is outside frame ${k + 1}'s only`};
    const r = turn(p, b, k, n, from, to); n++;
    if (r.lost) return {err: `the pawn is lost on move ${n}`};
    if (r.won) return {won: true, n};
    b = r.b; k = r.k;
  }
  return {won: false, n};
}
const fail = (p, m) => {bad++; console.log(`  ✗ ${p.name}: ${m}`)};
for (const [li, p] of lessons.entries()) {
  p0 = p;
  console.log(`Lesson ${String(li + 1).padStart(2, '0')} · ${p.name}  ${p.start.slice(16)}  goal ${sq(p.goal)}`);
  // every only move and scripted move is one the engine allows from where the frame can start; checked on the line,
  // then on each of the lesson's other runs (also: a frame with a choice, as the pawn's one square or two), which must
  // win as well but need not be par long
  let b = p.start, k = 0, n = 0, won = false;
  for (const [ai, alt] of (p.also || []).entries()) {
    const r = play(p, alt);
    if (r.err) fail(p, `run ${ai + 2}: ${r.err}`);
    else if (!r.won) fail(p, `run ${ai + 2} does not win`);
    else if (r.n !== alt.length) fail(p, `run ${ai + 2} goes on after the win`);
    else console.log(`    run ${ai + 2}, ${alt.length} moves ✓`);
  }
  for (const [from, to] of p.line) {
    k = pass(p, k, b, {selected: from, looked: blacks(b)});
    const f = p.frames[k];
    if (!moves(b, p, from).includes(to)) {fail(p, `move ${n + 1} ${sq(from)}-${sq(to)} is not legal`); break}
    if (!allowed(f, from, to)) {fail(p, `move ${n + 1} ${sq(from)}-${sq(to)} is outside frame ${k + 1}'s only`); break}
    for (const [a, c] of f.only || []) if (!moves(b, p, a).includes(c)) fail(p, `frame ${k + 1}: only ${sq(a)}-${sq(c)} is not legal here`);
    const r = turn(p, b, k, n, from, to); n++;
    if (f.black && !r.won) {if (r.scripted) console.log(`    black ${sq(f.black[0])}-${sq(f.black[1])} ✓`); else fail(p, `frame ${k + 1}: black ${sq(f.black[0])}-${sq(f.black[1])} is not a move black has`)}
    if (r.lost) {fail(p, `the pawn is lost on move ${n}`); break}
    b = r.b; k = r.k; won = !!r.won;
    if (won) break;
  }
  if (!won) fail(p, 'the line does not win');
  else if (n !== p.line.length) fail(p, 'the line goes on after the win');
  if (won && k !== p.frames.length - 1) fail(p, 'won before the last frame');
  if (p.par !== p.line.length) fail(p, `par ${p.par}, line ${p.line.length}`);
  if (won && haul(b, p) !== p.worth) fail(p, `worth ${p.worth}, the line ends with ${haul(b, p)}`);
  // every board a player can reach, frames and all: the win stays in reach from each
  const last = Math.max(0, ...(p.rise || []).map(r => r[1]));
  const key = (b, k, n) => b + '|' + k + '|' + Math.min(n, last);
  const seen = new Map(), q = [[p.start, 0, 0]], edges = new Map(), wins = new Set();
  seen.set(key(p.start, 0, 0), q[0]);
  for (let i = 0; i < q.length; i++) {
    const [b, k0, n] = q[i], id = key(b, k0, n), kids = [];
    let any = false;
    for (const [from, to] of whites(b)) {
      const k = pass(p, k0, b, {selected: from, looked: blacks(b)});
      if (!allowed(p.frames[k], from, to)) continue;
      any = true;
      const r = turn(p, b, k, n, from, to);
      if (r.won) {wins.add(id); continue}
      if (r.lost) continue;
      const kk = key(r.b, r.k, n + 1);
      if (!seen.has(kk)) {const node = [r.b, r.k, n + 1]; seen.set(kk, node); q.push(node)}
      kids.push(kk);
    }
    edges.set(id, kids);
    if (!any) fail(p, `stuck at ${b} (frame ${k0 + 1})`);
  }
  // which boards reach a win
  const good = new Set(wins); let grew = true;
  while (grew) {grew = false; for (const [id, kids] of edges) if (!good.has(id) && kids.some(c => good.has(c))) {good.add(id); grew = true}}
  const traps = [...seen.keys()].filter(id => !good.has(id));
  console.log(`    ${seen.size} boards reachable, ${traps.length} with no way to the win`);
  if (traps.length) fail(p, `a player can strand the lesson, e.g. ${traps[0]}`);
}
console.log(bad ? `${bad} problem${bad > 1 ? 's' : ''}` : 'all ten lessons play through');
process.exit(bad ? 1 : 0);
