// eva02, the agents' games (Marcos, 20 Dec: "Can we use Eva02 to see those games once done?"): the games in
// games-data.js replayed on the app's own rules, each as a line the openings viewer steps through as it steps through an
// opening ({san, from, to, b} a move), with its player's reason, who played it and the count of material after it. A move
// that came without a reason gets a short one read off the move itself. The list's rows are made here too; openings.js
// keeps the tray, the bar and the picker.
import {W, H, VAL, initial, legal, play, result} from './tall-rules.js';
import data from './games-data.js';

const sq = (i) => 'abcd'[i % W] + (H - Math.floor(i / W)), ix = (s) => 'abcd'.indexOf(s[0]) + (H - +s[1]) * W;
const NAME = {P: 'pawn', R: 'rook', N: 'knight', B: 'bishop', Q: 'red queen', K: 'king'};
const san = (s, m) => {
  const u = s.b[m.from].toUpperCase(), take = s.b[m.to] !== '.';
  return (u === 'P' ? (take ? sq(m.from)[0] : '') : u) + (take ? 'x' : '') + sq(m.to) + (m.promo && u === 'P' ? '=' + m.promo.toUpperCase() : '');
};
// white's material less black's, in the app's values (a king fights like 3)
const material = (b) => [...b].reduce((n, t) => t === '.' ? n : n + (t < 'a' ? 1 : -1) * VAL[t.toUpperCase()], 0);
// a short, honest reason when a move has none: what it does on the board, nothing more
function derive(s, m, n) {
  const u = s.b[m.from].toUpperCase(), took = s.b[m.to], fwd = s.side === 'w' ? -1 : 1;
  if (m.promo) return u === 'K' ? 'The king reaches the last rank and is crowned the red queen' : `Promotes: the pawn comes back as a ${NAME[m.promo.toUpperCase()]}`;
  if (took !== '.') return `Takes the ${NAME[took.toUpperCase()]}`;
  if (n.kinged.length) return 'The last pawn becomes a king';
  if (u === 'P' || u === 'K') {const r = (m.to / W) | 0; if ((fwd < 0 ? r : H - 1 - r) <= 2 && ((m.to - m.from) / W | 0) * fwd > 0) return 'Pushes for the crown'}
  return `${NAME[u][0].toUpperCase() + NAME[u].slice(1)} to ${sq(m.to)}`;
}
const WHY = {queen: (r) => `${r.win === 'w' ? 'black' : 'white'} has no red queen, pawn or king left`, two: () => 'two against one', repeat: () => 'the same position three times', fifty: () => 'fifty moves without a capture or a pawn move', stale: () => 'no legal move'};
export const games = data.map((g, k) => {
  let s = initial(); const line = [];
  for (const [mv, why] of g.moves) {
    const [, fr, to, pr] = /^([a-d]\d+)([a-d]\d+)(?:=(\w))?$/.exec(mv);
    const m = legal(s).find((x) => x.from === ix(fr) && x.to === ix(to) && (!pr || x.promo?.toUpperCase() === pr));
    if (!m) {console.warn('games: not a legal move', g.id, mv); break}
    const n = play(s, m);
    line.push({san: san(s, m), from: m.from, to: m.to, b: n.b, side: s.side, who: s.side === 'w' ? g.white : g.black, why: why || derive(s, m, n), mat: material(n.b)});
    s = n;
  }
  const r = result(s);
  const score = !r ? '' : r.draw ? '½–½' : r.win === 'w' ? '1–0' : '0–1';
  const verdict = !r ? 'Unfinished' : r.draw ? 'Draw' : r.win === 'w' ? 'White wins' : 'Black wins';
  return {...g, n: k + 1, line, score, verdict, why: r ? WHY[r.why](r) : '', moves: Math.ceil(line.length / 2)};
});

// the material after a move, as the tally's small line says it
export const even = (m) => m === 0 ? 'material even' : `${m > 0 ? 'white' : 'black'} +${Math.abs(m)}`;
// the head over the tray while a game plays: who is playing, and the move's reason; at the start what happened, at the
// end how it ended
export function head(g, ply) {
  const mv = ply ? g.line[ply - 1] : null, last = ply === g.line.length;
  return {
    title: `Game ${g.n}`,
    name: `${g.white} vs ${g.black}`,
    why: !mv ? g.end + '.' : mv.why + (/[.!?]$/.test(mv.why) ? '' : '.'),
    tag: !mv ? `${g.white} white · ${g.black} black · ${g.verdict.toLowerCase()} in ${g.moves} moves`
      : last ? `${g.verdict} ${g.score} · ${g.why}` : `${mv.side === 'w' ? 'white' : 'black'} · ${mv.who}`,
  };
}
// the picker's rows: a game, its players, how it ended
export function rows(el, on, pick) {
  games.forEach((g, k) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.g = g.id; if (k === on) b.className = 'on';
    const l = document.createElement('span'); l.className = 'op-l';
    const n = document.createElement('b'); n.textContent = `Game ${g.n}`;
    const p = document.createElement('em'); p.textContent = `${g.white} vs ${g.black}`;
    l.append(n, p);
    const r = document.createElement('span'); r.className = 'op-r gm-r';
    const sc = document.createElement('b'); sc.textContent = g.score;
    const v = document.createElement('small'); v.textContent = `${g.verdict} · ${g.moves} moves`;
    r.append(sc, v); b.append(l, r);
    b.onclick = () => pick(k);
    el.append(b);
  });
}
