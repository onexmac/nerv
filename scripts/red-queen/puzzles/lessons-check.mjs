// How to play's check: node scripts/red-queen/puzzles/lessons-check.mjs
// Every lesson (public/kit/red-queen/lessons.js) is played through its line, and its other runs (also), by the game's
// own rules (engine.js): each move must be legal and inside its frame's only, each scripted black move a move black
// could make (forced.js blackAnswers), each frame must be passed in turn and the line must end on the win, par long.
// Then the whole lesson is walked as a player could (any legal move a frame allows, black still unless scripted): from
// every board reached the win must still be reachable, so no frame can strand anyone (a reset puts the frame back in
// any case).
// Both sets (Marcos, 20 Dec: "So it's a how to chess and how to red queen"): How to chess, the red knight's, with the
// white king and castling (engine.js kingMoves, castleWhy), then How to Red Queen. Before the lessons, the king's rules
// are checked on boards of their own, so a change to the engine that breaks castling shows here and not in a lesson.
import {moves, apply, solved, rise, lost, isSentry, castleWhy, reply} from '../../../public/kit/red-queen/engine.js';
import {blackAnswers} from '../../../public/kit/red-queen/forced.js';
import {lessons, sets, refusal, eats} from '../../../public/kit/red-queen/lessons.js';
import * as C from '../../../public/kit/red-queen/chess.js';

const wall = t => t === '#' || t === '_';
const put = (b, i, t) => b.slice(0, i) + t + b.slice(i + 1);
let files = 'abcd';
const sq = i => files[i % 4] + (5 - Math.floor(i / 4));
const blacks = b => new Set([...b].map((t, i) => isSentry(t) ? i : -1).filter(i => i >= 0));
// a move the frame lets you play: in its only, and, in a safe frame, not your hero onto a watched square
const allowed = (f, from, to, b = cur) => !refusal(f, b, p0, from, to);
let cur = '';
const VAL = {P: 1, N: 3, B: 3, R: 5, Q: 9, '*': 1, '@': 1};
const haul = (b, p) => {let v = -1; for (const t of b) v += VAL[t] || 0; for (const t of p.start) if (isSentry(t)) v += VAL[t.toUpperCase()] || 0; for (const t of b) if (isSentry(t)) v -= VAL[t.toUpperCase()] || 0; return v};
// a frame's want; a frame asking for a tap is passed by the tap the next move starts with (selected) and a look at
// every black piece; a frame that wants one piece tapped (the king, say, before the bishop moves) is passed by a tap on
// it before the move, so any of your pieces counts as tapped there
function pass(p, k, b, ctx) {
  const tapped = c => [...b].some((t, i) => t !== '.' && !wall(t) && !isSentry(t) && p.frames[k].want(b, {...c, selected: i}));
  while (k < p.frames.length - 1 && p.frames[k].want && (p.frames[k].want(b, ctx) || ctx.selected >= 0 && tapped(ctx))) k++;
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
  // a reacting lesson: black answers every move as the engine plays it; a hero it takes ends the run
  if (p.react) {const r = reply(a, p); if (r && !r.none) {if (r.hero) return {b: r.b, k, lost: true}; a = r.b}}
  else if (f.black) {
    const [bf, bt] = f.black, r = put(put(a, bt, a[bf]), bf, '.');
    scripted = isSentry(a[bf]) && blackAnswers(a, p).includes(r);
    if (scripted) a = r;
  }
  // a board where black stands still takes what you leave it (lessons.js eats), and the board goes back one move
  // (game.js): a run never goes on from there
  if (!p.react && !scripted) {const e = eats(a, p); if (e) return {b: e.b, k, lost: true, ate: e}}
  return {b: a, k: pass(p, k, a, {selected: -1, looked: new Set()}), scripted};
}
const whites = b => {cur = b; const out = []; for (let f = 0; f < b.length; f++) {const t = b[f]; if (t === '.' || wall(t) || isSentry(t)) continue; for (const to of moves(b, p0, f)) out.push([f, to])} return out};
let p0, bad = 0;
// a run played through the frames: legal, inside each frame's only, to the win
function play(p, run) {
  let b = p.start, k = 0, n = 0;
  for (const [from, to] of run) {
    k = pass(p, k, b, {selected: from, looked: blacks(b)});
    if (!moves(b, p, from).includes(to)) return {err: `move ${n + 1} ${sq(from)}-${sq(to)} is not legal`};
    if (!allowed(p.frames[k], from, to, b)) return {err: `move ${n + 1} ${sq(from)}-${sq(to)} is outside frame ${k + 1}'s only`};
    const r = turn(p, b, k, n, from, to); n++;
    if (r.lost) return {err: r.ate ? `move ${n} leaves a piece black takes (${sq(r.ate.from)}x${sq(r.ate.to)})` : `the pawn is lost on move ${n}`};
    if (r.won) return {won: true, n};
    b = r.b; k = r.k;
  }
  return {won: false, n};
}
const fail = (p, m) => {bad++; console.log(`  ✗ ${p.name}: ${m}`)};
// the king and castling, on boards of their own (files e to h, the king on e1, the rook on h1, castling to g1)
{
  const p = {n: 4, rows: 5, hero: 'N', forward: [0, -1], castle: [[16, 18, 19, 17]]};
  files = 'efgh';
  const kingCase = (name, b, from, want, why) => {
    const m = moves(b, p, from).sort((a, c) => a - c), ok = JSON.stringify(m) === JSON.stringify([...want].sort((a, c) => a - c));
    const w = castleWhy(b, p, from, 18);
    if (!ok) {bad++; console.log(`  ✗ king, ${name}: moves ${m.map(sq)}, wanted ${want.map(sq)}`)}
    else if (w !== why) {bad++; console.log(`  ✗ king, ${name}: castling refused as ${w}, wanted ${why}`)}
    else console.log(`    king, ${name} ✓`);
  };
  console.log('The king');
  kingCase('castles', '................K..R', 16, [12, 13, 17, 18], null);
  kingCase('not past a piece', '................K.BR', 16, [12, 13, 17], 'between');
  kingCase('not across a watched square', '.r..............K..R', 16, [12], 'through');
  kingCase('not onto one', '..r.............K..R', 16, [12, 13, 17], 'onto');
  kingCase('not in check', 'r...............K..R', 16, [13, 17], 'check');
  kingCase('not without his rook', '................K...', 16, [12, 13, 17], 'moved');
  kingCase('one square, never onto a watched one', '.......r.K..........', 9, [8, 10, 12, 13, 14], null);
  kingCase('takes what nothing guards', '.....r...K..........', 9, [5, 8, 10, 12, 14], null);
  const after = apply('................K..R', 16, 18, p);
  if (after !== '.................RK.') {bad++; console.log(`  ✗ king, castling leaves ${after.slice(16)}`)} else console.log('    king, castling moves the rook over him ✓');
  // and a puzzle (no castle, no king) is as it was: the knight and the rook move as before
  const q = {n: 4, rows: 5, hero: 'P', forward: [0, -1]};
  if (apply('................*..R', 19, 18, q) !== '................*.R.') {bad++; console.log('  ✗ a rook\'s move changed')}
}
// How to chess (chess-lessons.js), by chess's own rules (chess.js): black not in check as it starts, the lesson not won
// before a move, its win forced in par moves against black as the lesson has it and not in fewer, and each frame's
// say in both languages
function chessLesson(p) {
  const n = p.ranks, name = i => (p.files || 'abcd')[i % 4] + (n - Math.floor(i / 4));
  if (C.inCheck(p.start, p, 'b')) return fail(p, 'black starts in check');
  if (C.status(p.start, p, 'w')) return fail(p, `white starts in ${C.status(p.start, p, 'w')}`);
  if (C.won(p.start, p)) return fail(p, 'won before a move');
  if (!C.forcible(p.start, p, p.par)) return fail(p, `no forced win in ${p.par}`);
  if (p.par > 1 && C.forcible(p.start, p, p.par - 1)) return fail(p, `a forced win in ${p.par - 1}, par says ${p.par}`);
  for (const f of p.frames) if (!f.say?.en || !f.say?.es) return fail(p, 'a frame without its words');
  // the first moves that keep the win, for the record
  const firsts = C.legal(p.start, p, 'w').filter(([f, t]) => {const nb = C.play(p.start, p, f, t); if (C.mated(nb, p)) return true; if (C.status(nb, p, 'b')) return false;
    const rs = (p.black || 'eat') === 'eat' ? [C.answer(nb, p)?.b || nb] : C.legal(nb, p, 'b').map(([a, c]) => C.play(nb, p, a, c));
    return rs.every(r => !C.kingLost(r, p) && (C.won(r, p) || p.par > 1 && C.forcible(r, p, p.par - 1)))}).map(([f, t]) => name(f) + '-' + name(t));
  console.log(`    ${p.black}, ${p.mate ? 'mate' : 'win'} in ${p.par} ✓  (${firsts.join(', ')})`);
}
for (const [li, p] of lessons.entries()) {
  p0 = p; files = p.files || 'abcd';
  if (!li || lessons[li - 1].set !== p.set) console.log(`\n${sets[p.set].name}`);
  if (p.chess) {console.log(`Lesson ${String(li + 1).padStart(2, '0')} · ${p.name} (${p.key})`); if (lessons.some((q, k) => k !== li && q.key === p.key)) fail(p, `its key ${p.key} is another lesson's`); chessLesson(p); continue}
  console.log(`Lesson ${String(li + 1).padStart(2, '0')} · ${p.name} (${p.key})  ${p.start.slice(16)}  goal ${sq(p.goal)}`);
  if (lessons.some((q, k) => k !== li && q.key === p.key)) fail(p, `its key ${p.key} is another lesson's`);
  if (p.hero === 'N' && p.crown) fail(p, 'a knight is never crowned');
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
    if (!allowed(f, from, to, b)) {fail(p, `move ${n + 1} ${sq(from)}-${sq(to)} is outside frame ${k + 1}'s only`); break}
    for (const [a, c] of Array.isArray(f.only) ? f.only : []) if (!moves(b, p, a).includes(c)) fail(p, `frame ${k + 1}: only ${sq(a)}-${sq(c)} is not legal here`);
    const r = turn(p, b, k, n, from, to); n++;
    if (f.black && !r.won) {if (r.scripted) console.log(`    black ${sq(f.black[0])}-${sq(f.black[1])} ✓`); else fail(p, `frame ${k + 1}: black ${sq(f.black[0])}-${sq(f.black[1])} is not a move black has`)}
    if (r.lost) {fail(p, r.ate ? `move ${n} leaves a piece black takes (${sq(r.ate.from)}x${sq(r.ate.to)})` : `the pawn is lost on move ${n}`); break}
    b = r.b; k = r.k; won = !!r.won;
    if (won) break;
  }
  if (!won) fail(p, 'the line does not win');
  else if (n !== p.line.length) fail(p, 'the line goes on after the win');
  if (won && k !== p.frames.length - 1) fail(p, 'won before the last frame');
  if (p.par !== p.line.length) fail(p, `par ${p.par}, line ${p.line.length}`);
  if (won && haul(b, p) !== p.worth) fail(p, `worth ${p.worth}, the line ends with ${haul(b, p)}`);
  // every board a player can reach, frames and all: the win stays in reach from each. Not on a board where black answers
  // every move (react): there the line is what is proven, and a lost board goes back one move in the game (game.js dead)
  if (p.react) continue;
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
      if (!allowed(p.frames[k], from, to, b)) continue;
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
console.log(bad ? `${bad} problem${bad > 1 ? 's' : ''}` : `the king checks out, and all ${lessons.length} lessons play through (${sets.map(s => lessons.filter(q => sets[q.set] === s).length + ' ' + s.name).join(', ')})`);
process.exit(bad ? 1 : 0);
