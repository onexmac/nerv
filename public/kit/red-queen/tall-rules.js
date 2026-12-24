// Tall chess, two players on one phone (Marcos, 19 Dec), the rules as the arena's agents played them
// (scripts: the arena's tall/rules.mjs), with the king rule on.
// The tall tray: 4 files (a-d) by 9 ranks, index 0 = a9 (top left), 35 = d1 (on the ledge). White moves up, black down.
// White P R N B Q, black p r n b q; Q and q are the sides' RED QUEENS (they move as chess queens). No king at the start,
// so no check until a side's last pawn turns king (below).
// - A side that has lost its red queen and all its pawns has lost.
// - A pawn steps one forward into an empty square, two from its home rank (2 for white, 8 for black) through empty
//   squares, and takes one diagonally forward. No en passant.
// - Promotion: a pawn reaching the last rank becomes one of its own pieces that has been eaten (red queen included), the
//   player's choice; with nothing eaten it may not step onto the last rank.
// - The last pawn becomes a king (Marcos, 19 Dec): the moment a side has no red queen and a single pawn, that pawn turns
//   into a king (K/k), which steps one square any way. It is the side's last life, and as in chess it is never taken
//   (Marcos, 21 Dec: "Even on red chess the king is never eaten"): no move may leave its own king attacked, and a king
//   attacked with no move out of it is checkmate, and that side has lost. A king reaching its last rank is
//   crowned there and then, the red queen (Marcos: "King doesn't go to the felt, he promotes on the spot"): with no red
//   queen on the board, she is in its eaten pile.
// - Two against one (Marcos, 19 Dec): when a capture leaves a side with a single piece and the other with two or more,
//   the side with more wins at once, but only with its red queen on the board (Marcos, 19 Dec): without her the game
//   goes on, and the win comes the moment that side crowns one while the other is still down to one. Pawns and kings
//   count. Nothing marks a pawn about to become a king: the surprise is Marcos's.
// - Draws are chess's: the same position with the same side to move three times; fifty moves each (100 plies) without a
//   capture or a pawn move; a side with no legal move and its king not attacked (or no king).
export const W = 4, H = 9;
// what each piece is worth in Red Chess, in pawns (Marcos, 20 Dec: "Pawn 1, bishop 2, knight 3, the others stay as you
// mention"): the bishop drops to 2 (one colour of four files, half its reach of 8×8), the knight keeps 3, the rook 5.
// The red queen is 9 as material but about 11 in a trade, being a life and the key to two against one; a king is the
// side's last life, priceless, and fights like 3. Near two against one the count of pieces outweighs any of this
export const VAL = {P: 1, B: 2, N: 3, R: 5, Q: 9, K: 3}, TRADE = {Q: 11};
export const START = 'rnqb' + 'pppp' + '....'.repeat(5) + 'PPPP' + 'RNQB';
export const sq = i => 'abcd'[i % W] + (H - Math.floor(i / W));
export const white = t => t >= 'A' && t <= 'Z', black = t => t >= 'a' && t <= 'z';
const own = (t, side) => side === 'w' ? white(t) : black(t);
const HORSE = [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], CROSS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export function initial() {return {b: START, side: 'w', eaten: {w: '', b: ''}, ply: 0, quiet: 0, seen: {[START + 'w']: 1}}}
// the king rule, both sides, after a move: the squares that crowned, if any
function crown(b) {
  const at = [];
  for (const side of ['w', 'b']) {
    const Q = side === 'w' ? 'Q' : 'q', P = side === 'w' ? 'P' : 'p', K = side === 'w' ? 'K' : 'k';
    if (b.includes(Q) || b.includes(K)) continue;
    const ps = [...b].map((t, i) => t === P ? i : -1).filter(i => i >= 0);
    if (ps.length === 1) {b = b.slice(0, ps[0]) + K + b.slice(ps[0] + 1); at.push(ps[0])}
  }
  return {b, at};
}
// does the piece on f reach square q (a pawn only diagonally forward), over empty squares?
function hits(b, f, q) {
  const t = b[f], u = t.toUpperCase(), dir = white(t) ? -1 : 1;
  const fx = f % W, fy = (f / W) | 0, dx = q % W - fx, dy = ((q / W) | 0) - fy;
  if (u === 'P') return dy === dir && Math.abs(dx) === 1;
  if (u === 'N') return Math.abs(dx * dy) === 2;
  if (u === 'K') return Math.max(Math.abs(dx), Math.abs(dy)) === 1;
  const line = dx === 0 || dy === 0, diag = Math.abs(dx) === Math.abs(dy);
  if (!(dx || dy) || !(u === 'R' ? line : u === 'B' ? diag : line || diag)) return false;
  const sx = Math.sign(dx), sy = Math.sign(dy);
  for (let k = 1; fx + sx * k !== fx + dx || fy + sy * k !== fy + dy; k++) if (b[(fy + sy * k) * W + fx + sx * k] !== '.') return false;
  return true;
}
// what a side's pieces attack: does any of them reach square q?
export function attacked(b, q, by) {
  for (let f = 0; f < b.length; f++) if (b[f] !== '.' && own(b[f], by) && hits(b, f, q)) return true;
  return false;
}
// one piece's line to square q: the squares it runs through to it, q last, or null if it does not reach it
export function reach(b, f, q) {
  if (b[f] === '.' || !hits(b, f, q)) return null;
  const u = b[f].toUpperCase(); if (u === 'N' || u === 'P' || u === 'K') return [q];
  const fx = f % W, fy = (f / W) | 0, dx = q % W - fx, dy = ((q / W) | 0) - fy, sx = Math.sign(dx), sy = Math.sign(dy);
  return Array.from({length: Math.max(Math.abs(dx), Math.abs(dy))}, (_, k) => (fy + sy * (k + 1)) * W + fx + sx * (k + 1));
}
// the side's king, if it has one, and whether the other side attacks it
export const kingOf = (b, side) => b.indexOf(side === 'w' ? 'K' : 'k');
export function inCheck(b, side) {const k = kingOf(b, side); return k >= 0 && attacked(b, k, side === 'w' ? 'b' : 'w')}
// the board after a move, the last pawns crowned (both sides), with nothing else of the game's bookkeeping
function after(b, m) {
  const a = [...b]; a[m.to] = m.promo || a[m.from]; a[m.from] = '.';
  return crown(a.join('')).b;
}
// the moves a side may make: its pieces' moves, less any that would leave its own king attacked; a king is never taken
export function legal(s, from = -1) {
  return moves(s, from).filter(m => !/[Kk]/.test(s.b[m.to]) && !inCheck(after(s.b, m), s.side));
}
function moves(s, from = -1) {
  const out = [], b = s.b, side = s.side, dir = side === 'w' ? -1 : 1, last = side === 'w' ? 0 : H - 1, home = side === 'w' ? H - 2 : 1;
  const promos = [...new Set(s.eaten[side].replace(/[PpKk]/g, ''))], Q = side === 'w' ? 'Q' : 'q';
  for (let f = 0; f < b.length; f++) {
    if (from >= 0 && f !== from) continue;
    const t = b[f]; if (t === '.' || !own(t, side)) continue; const x = f % W, y = (f / W) | 0, u = t.toUpperCase();
    if (u === 'P') {
      const add = to => {if (((to / W) | 0) === last) {for (const pr of promos) out.push({from: f, to, promo: pr})} else out.push({from: f, to})};
      const y1 = y + dir; if (y1 < 0 || y1 >= H) continue;
      if (b[y1 * W + x] === '.') {add(y1 * W + x); const y2 = y + 2 * dir; if (y === home && b[y2 * W + x] === '.') add(y2 * W + x)}
      for (const dx of [-1, 1]) {const x1 = x + dx; if (x1 < 0 || x1 >= W) continue; const to = y1 * W + x1; if (b[to] !== '.' && !own(b[to], side)) add(to)}
      continue;
    }
    const dirs = u === 'N' ? HORSE : u === 'B' ? DIAG : u === 'R' ? CROSS : [...CROSS, ...DIAG], slide = u !== 'N' && u !== 'K';
    for (const [dx, dy] of dirs) for (let k = 1; k < (slide ? 9 : 2); k++) {
      const x1 = x + dx * k, y1 = y + dy * k; if (x1 < 0 || x1 >= W || y1 < 0 || y1 >= H) break; const to = y1 * W + x1;
      const push = to => out.push(u === 'K' && ((to / W) | 0) === last ? {from: f, to, promo: Q} : {from: f, to});
      if (b[to] === '.') {push(to); continue}
      if (!own(b[to], side)) push(to); break;
    }
  }
  return out;
}
// a move played: the new state, what it took, and the squares where a last pawn was crowned king
export function play(s, m) {
  const b = [...s.b], t = b[m.from], cap = b[m.to], side = s.side, other = side === 'w' ? 'b' : 'w';
  const eaten = {...s.eaten};
  if (cap !== '.') eaten[other] += cap;
  let piece = t;
  if (m.promo) {piece = m.promo; const i = eaten[side].indexOf(m.promo); if (i >= 0) eaten[side] = eaten[side].slice(0, i) + eaten[side].slice(i + 1)}
  b[m.to] = piece; b[m.from] = '.';
  const c = crown(b.join('')), key = c.b + other, seen = {...s.seen, [key]: (s.seen[key] || 0) + 1};
  return {b: c.b, side: other, eaten, ply: s.ply + 1, quiet: cap !== '.' || t.toUpperCase() === 'P' ? 0 : s.quiet + 1, seen, last: m, took: cap === '.' ? '' : cap, kinged: c.at};
}
const alive = (b, side) => side === 'w' ? /[QPK]/.test(b) : /[qpk]/.test(b);
export const count = (b, side) => (b.match(side === 'w' ? /[A-Z]/g : /[a-z]/g) || []).length;
// {win: 'w'|'b', why} or {draw: true, why}, or null while the game is on, for the side to move in s
export function result(s) {
  if (!alive(s.b, 'w')) return {win: 'b', why: 'queen'};
  if (!alive(s.b, 'b')) return {win: 'w', why: 'queen'};
  const cw = count(s.b, 'w'), cb = count(s.b, 'b');
  const qw = s.b.includes('Q'), qb = s.b.includes('q');
  if (cw === 1 && cb >= 2 && qb) return {win: 'b', why: 'two'};
  if (cb === 1 && cw >= 2 && qw) return {win: 'w', why: 'two'};
  // no move: checkmate if its king is attacked (before any count of moves or positions), else a draw
  const none = !legal(s).length;
  if (none && inCheck(s.b, s.side)) return {win: s.side === 'w' ? 'b' : 'w', why: 'mate'};
  if (s.seen[s.b + s.side] >= 3) return {draw: true, why: 'repeat'};
  if (s.quiet >= 100) return {draw: true, why: 'fifty'};
  if (none) return {draw: true, why: 'stale'};
  return null;
}
