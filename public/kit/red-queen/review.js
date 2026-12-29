// The review of a game of Red Queen (Marcos, 24 Dec, of chess.com's Game Review: "I meant to create a similar system
// after red queen matches ... Our ui. Not all the features ... I like the color momentum bar (who has the edge)").
// Red Fish looks once at every position the game passed through. From those looks: who had the edge after each move,
// as a chance of winning; what each move gave away, as the chance lost against the best move there; a mark for it; and
// each player's accuracy. No page here: tall.js draws it, and a test can run it in Node.
import {legal, play, result, kingOf, reach, white, black, sq, VAL} from './tall-rules.js';
import opened from './openings-data.js';

export const MARKS = ['brilliant', 'great', 'book', 'best', 'good', 'inaccuracy', 'mistake', 'miss', 'blunder'];
// the moves the review stops at when it is sent to the next highlight (Marcos, 24 Dec: "next rulebook opening step, next
// great move, brilliant, miss or blunder"), and a mistake, which wears a dot on the curve as they do
export const STOPS = new Set(['brilliant', 'great', 'book', 'mistake', 'miss', 'blunder']);
// its judgement as a chance of winning: the scale its network learnt on (train.cpp: sig(v / 400))
export const chance = cp => 1 / (1 + Math.exp(-Math.max(-4000, Math.min(4000, cp)) / 400));
// what a move may give away, in chance of winning, and still wear each mark; past the last it is a blunder
const CUT = {best: .012, good: .05, inaccuracy: .1, mistake: .2};
// a great move: the only one that held. Every other move there gives away at least this much
const ONLY = .18;
// positions it may look at: for each position of the game, and for each other move when it asks whether one was the only one
const MOST = 40000, MS = 900, ALT = 4000, ALT_MS = 220;
const OVER = 30000;

// the rulebook's lines: each position one of them passes through, and the name the book has for it there. A position only
// one variation reaches wears the variation's name, one that several share the opening's
const BOOK = new Map();
for (const [list, kind] of [[opened.openings, 0], [opened.defenses, 1]]) for (const o of list) for (const v of o.vars) v.line.forEach((x, i) => {
  const key = x.b + (i % 2 ? 'w' : 'b'), was = BOOK.get(key), name = kind ? o.name : v.name;
  if (!was) BOOK.set(key, {of: o.name, name: i ? name : o.name, kind}); else if (was.kind === kind && was.of === o.name && was.name !== name) was.name = o.name;
});
export const inBook = s => BOOK.get(s.b + s.side)?.name ?? null;
// a piece given up: the other side can take what just moved and come out two pawns ahead or more, the taking back counted
function given(b, m, o) {
  const worth = q => VAL[q.toUpperCase()] || 0, mine = worth(o.b[m.to]), took = b.b[m.to] === '.' ? 0 : worth(b.b[m.to]);
  return legal(o).some(x => x.to === m.to && mine - took - (legal(play(o, x)).some(y => y.to === m.to) ? worth(o.b[x.from]) : 0) >= 2);
}
// a move as a chess book prints it
export function note(s, m) {
  const p = s.b[m.from].toUpperCase(), took = s.b[m.to] !== '.', at = sq(m.from), twins = p === 'P' || p === 'K' ? [] : [...s.b].flatMap((q, i) => q === s.b[m.from] && i !== m.from && legal(s, i).some(x => x.to === m.to) ? [sq(i)] : []);
  const tell = twins.length ? twins.every(q => q[0] !== at[0]) ? at[0] : at.slice(1) : '', o = play(s, m), r = result(o), k = kingOf(o.b, o.side), check = k >= 0 && [...o.b].some((q, i) => q !== '.' && (o.side === 'w' ? black(q) : white(q)) && reach(o.b, i, k));
  return (p === 'P' ? took ? at[0] : '' : p + tell) + (took ? 'x' : '') + sq(m.to) + (m.promo ? '=' + m.promo.toUpperCase() : '') + (r?.why === 'mate' ? '#' : check ? '+' : '');
}
// how well a move was played, 0 to 100, from the chance it gave away (the curve Lichess fits to its own accuracy)
const grade = loss => Math.max(0, Math.min(100, 103.1668 * Math.exp(-4.354 * loss) - 3.1669));
const same = (a, m) => !!a && a.from === m.from && a.to === m.to && (a.promo || '') === (m.promo || '').toUpperCase();
const ended = (r, side) => r.draw ? 0 : r.win === side ? OVER : -OVER;

// start: the state the game began from; moves: [{m, S}], each move and the state after it.
// ask(state, past, most, ms) answers {from, to, promo, score} for the side to move (fish-worker.js).
// tell({at, of, edge, ply}) after each position: the chance white had there, and the move before it, marked.
// Gives {edge: [N + 1], plies: [N], acc: {w, b}, counts: {w: {mark: n}, b}}
export async function read(start, moves, ask, tell = () => {}) {
  const pos = [start, ...moves.map(x => x.S)], N = moves.length, look = [], W = [], plies = [];
  const turn = s => s.side === 'w' ? 0 : 1;
  // the positions that can still come back: since the last capture or pawn move
  const past = i => {const o = []; for (let j = Math.max(0, i - pos[i].quiet); j < i; j++) o.push([pos[j].b, turn(pos[j])]); return o};
  for (let i = 0; i <= N; i++) {
    const s = pos[i], r = result(s);
    if (r) {look[i] = null; W[i] = ended(r, 'w')}
    else {look[i] = await ask(s, past(i), MOST, MS); W[i] = (s.side === 'w' ? 1 : -1) * look[i].score}
    let ply = null;
    if (i) {
      const k = i - 1, b = pos[k], me = b.side, sg = me === 'w' ? 1 : -1, m = moves[k].m, a = look[k];
      const was = a ? a.score : sg * W[k], now = sg * W[i], isBest = same(a, m);
      const loss = isBest ? 0 : Math.max(0, chance(was) - chance(now));
      let mark = isBest || loss < CUT.best ? 'best' : loss < CUT.good ? 'good' : loss < CUT.inaccuracy ? 'inaccuracy' : loss < CUT.mistake ? 'mistake' : 'blunder';
      // the other side had just slipped and this gave the chance back, the game still on: a miss, not a mistake
      const gift = k && plies[k - 1].loss >= CUT.inaccuracy;
      if (gift && loss >= CUT.inaccuracy && chance(now) >= .4) mark = 'miss';
      const line = loss < CUT.inaccuracy ? inBook(s) : null; if (line) mark = 'book';
      const all = legal(b), better = a && !isBest ? all.find(x => same(a, x)) : null;
      // the only move that held: it was the best, it kept something worth keeping, and it was no plain taking back
      if (mark === 'best' && all.length > 2 && !(b.took && b.last?.to === m.to)) {
        const held = Math.min(chance(was), chance(now)); let only = held > .25;
        for (const x of all) {
          if (!only) break; if (x.from === m.from && x.to === m.to && (x.promo || '') === (m.promo || '')) continue;
          const c = play(b, x), rc = result(c), v = rc ? ended(rc, me) : -(await ask(c, [...past(k), [b.b, turn(b)]], ALT, ALT_MS)).score;
          if (held - chance(v) < ONLY) only = false;
        }
        if (only) mark = 'great';
      }
      // a great move or the best one that gives a piece up, in a game not already won
      if ((mark === 'best' || mark === 'great') && !r && chance(now) >= .5 && chance(was) < .97 && given(b, m, s)) mark = 'brilliant';
      ply = {k, side: me, m, san: note(b, m), mark, loss, line, best: ['inaccuracy', 'mistake', 'miss', 'blunder'].includes(mark) && better ? {m: better, san: note(b, better)} : null};
      plies[k] = ply;
    }
    tell({at: i, of: N, edge: chance(W[i]), ply});
  }
  const acc = {}, counts = {};
  for (const side of ['w', 'b']) {
    const mine = plies.filter(p => p.side === side);
    acc[side] = mine.length ? Math.round(mine.reduce((s, p) => s + grade(p.loss), 0) / mine.length) : null;
    counts[side] = Object.fromEntries(MARKS.map(k => [k, mine.filter(p => p.mark === k).length]));
  }
  return {edge: W.map(chance), plies, acc, counts};
}
