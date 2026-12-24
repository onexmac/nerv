// Red Queen's 200 puzzles (Marcos, 18 Dec: "let's make 200 puzzles first sections are kinder. School. University. Then
// each section is by theme. And again it mixed up every 20 puzzles into a similar difficulty of a different variation.
// And then it bumps difficulty and add 4 more variants of similar difficulty"): ten chapters of twenty, each four
// themes of four puzzles and a mix of four, each chapter harder than the last (forced: the moves white needs against
// black's best defence). A theme is a set of pieces and a thing the best line must do.
// Pieces: white R B N Q, black r b n q, '#' stones, and rising blocks (rise: how many; a puzzle with blocks has no black).
import {attackLines, attacked, apply, whiteSees} from '../../../public/kit/red-queen/engine.js';
const P = {n: 4, rows: 5, hero: 'P', forward: [0, -1]};
// The ramp, moved up a step (Marcos, 19 Dec: "The first puzzle is perfect. After that in kinder let's crank up a bit the
// difficulty ... second one adds white pieces and a jumping block, third white pieces and an enemy. Then the real kinder
// puzzles begins (which are school puzzles). University ones are now school ones. University are grand master. And for
// grandmaster let's really crank up the heat"): Kinder opens on three first steps and goes on with what School was,
// School is what University was, University what Grandmaster was, the themed chapters climb from there, and
// Grandmaster is new: crowded boards, black pieces, up to three pawns, and material to keep. After it, a secret
// chapter (Marcos: "after a player unlocks all stars they unlock a secret extra 20 Bobby Fischer set").
// D: the difficulty a chapter aims at (moves forced + .4 × narrowness, + .6 × the material at stake where it counts)
// about: the set's one line on its title page (game.js, titleIn)
export const CHAPTERS = [
  {name: 'Kinder', about: {en: 'Short roads. Clear the way and crown your pawn.', es: 'Caminos cortos. Abrile paso a tu peón y coronalo.'}, es: 'Kínder', F: [5, 7], D: 15},
  {name: 'School', about: {en: 'Longer roads, and the first mazes.', es: 'Caminos más largos y los primeros laberintos.'}, es: 'Escuela', F: [7, 10], D: 19},
  {name: 'University', about: {en: 'Rook endings, two pawns, and a king to mate.', es: 'Finales de torre, dos peones y un rey al que dar mate.'}, es: 'Universidad', F: [9, 12], D: 22},
  {name: 'Pairs', about: {en: 'Rooks, knights and bishops in twos. Make them work together.', es: 'Torres, caballos y alfiles de a dos. Hacelos trabajar juntos.'}, es: 'Parejas', F: [10, 13], D: 24.5},
  {name: 'Intrigue', about: {en: 'Your pieces hang, and a black queen is watching.', es: 'Tus piezas cuelgan y una reina negra vigila.'}, es: 'Intriga', F: [10, 14], D: 25.5},
  {name: 'Pressure', about: {en: 'Watched squares, tight mazes, blocks that rise.', es: 'Casillas vigiladas, laberintos y bloques que suben.'}, es: 'Presión', F: [11, 15], D: 26.5},
  {name: 'Crowds', about: {en: 'Black comes in pairs, and the queen has far to walk.', es: 'Las negras vienen de a dos y la reina tiene largo camino.'}, es: 'Multitudes', F: [11, 16], D: 27.5},
  {name: 'Hunters', about: {en: 'Hunt black’s pieces down, then walk home.', es: 'Cazá las piezas negras y después andá a casa.'}, es: 'Cazadores', F: [12, 17], D: 28.5},
  {name: 'Gridlock', about: {en: 'Packed boards. Make one gap, then another.', es: 'Tableros llenos. Abrí un hueco y después otro.'}, es: 'Embotellamiento', F: [12, 18], D: 29.5},
  {name: 'Grandmaster', about: {en: 'Everything so far, with no room for error.', es: 'Todo lo anterior, sin margen de error.'}, es: 'Gran maestro', F: [14, 20], D: 28.5},
  // the secret sets, one after another, each opening once the one before has every star (Marcos, 20 Dec: "Let's have
  // this secret sets: Capablanca, Kasparov, Magnus, Bobby. In this order, Bobby is last ... Bobby the hardest"): each
  // master's way of playing, in four themes and a mix
  {name: 'Capablanca', about: {en: 'Trade down, keep it simple, win the ending.', es: 'Cambiá piezas, simplificá y ganá el final.'}, es: 'Capablanca', F: [13, 20], D: 29, secret: true},
  {name: 'Kasparov', about: {en: 'Give up a rook to win the attack.', es: 'Entregá una torre para ganar el ataque.'}, es: 'Kasparov', F: [14, 21], D: 30.5, secret: true},
  {name: 'Magnus', about: {en: 'No hurry. Squeeze until black runs out of good moves.', es: 'Sin apuro. Apretá hasta que a las negras no les quede jugada buena.'}, es: 'Magnus', F: [15, 22], D: 31, secret: true},
  {name: 'Bobby Fischer', about: {en: 'The last twenty, and the hardest.', es: 'Los últimos veinte, y los más difíciles.'}, es: 'Bobby Fischer', F: [16, 24], D: 43, secret: true},
];
// the best line's facts (line: [from, to] moves, boards: the board before each move and after the last)
const by = (r, f) => r.line.filter(([a, b], k) => f(r.boards[k][a], r.boards[k][b], a, b, k));
const isB = t => /^[nbrq]$/.test(t);
export const has = {
  pawnTakes: r => by(r, (t, v) => t === '*' && isB(v)).length > 0,
  opens: r => isB(r.boards[0][r.line[0][1]]),   // the first move takes
  dbl: r => by(r, (t, v, a, b) => t === '*' && a - b === 8).length > 0,
  helpers: (r, k = 1) => by(r, t => /[RBNQ]/.test(t)).length >= k,
  takesWith: (r, w) => by(r, (t, v) => t === w && isB(v)).length > 0,
  queenRoad: (r, k) => by(r, t => t === '@').length >= k,
  lostOne: r => r.lose >= 1,
  takeAll: (r, n) => r.take >= n,
  // one of your pieces stands where black can take it from the start, and the win leaves it there or uses it anyway
  // what the careless win (a fastest move every turn) gives away against the best one, in points
  stake: (r, k) => r.stake >= k,
  // the motifs of the Bobby Fischer chapter (Marcos, 19 Dec: "add some where it feels or arranges like chess puzzles ...
  // snippets of grand master games"): each theme carries the idea of the game it is named for
  // the queen given up on the way to the win (Byrne–Fischer, New York 1956: 17...Be6!!, the queen left to be taken)
  queenGiven: r => r.boards[0].includes('Q') && !r.boards.at(-2).includes('Q'),   // gone before the last move: the queen that takes the crimson king turns red, and that is no gift
  // a piece put where black can take it, not a capture (Fischer–Benko, 1963: 19.Rf6!!)
  offer: r => by(r, (t, v, a, b, k) => /[RBNQ]/.test(t) && v === '.' && attacked(apply(r.boards[k], a, b, P), P, b)).length > 0,
  // a pawn given so another crowns (Reykjavík, 1972: the pawns that decided the match)
  pawnGiven: r => {const c = b => [...b].filter(t => t === '*' || t === '@').length; return c(r.boards[0]) - c(r.boards.at(-1)) >= 1},   // two given found none against the new black (20 Dec): one notch down, one
  // squeezed: black can only wait, twice or more, while white closes in (the 1971 Candidates, 6–0 and 6–0)
  squeeze: r => r.line.filter(([a, b], k) => r.boards[k + 1] === apply(r.boards[k], a, b, P)).length >= 2,
  // the masters' sets (20 Dec)
  // Capablanca: trade down into the win (the line takes and gives); every turn one winning move and no other
  simplify: r => r.take >= 1 && r.lose >= 1,
  onlyMove: r => (r.only || 0) >= r.forced * .75,
  // Kasparov: the king driven across the board (Kasparov–Topalov, Wijk aan Zee 1999), the initiative (every move of yours
  // leaves a black piece under fire), a rook given for a lesser piece
  kingRuns: (r, k) => has.kingSteps(r) >= k,
  kingSteps: r => {let n = 0; for (let i = 1; i < r.boards.length; i++) if (r.boards[i].indexOf('k') !== r.boards[i - 1].indexOf('k') && r.boards[i].includes('k')) n++; return n},
  initiative: (r, k = .8) => has.hot(r) >= k,
  // the share of your moves that leave a black piece under fire
  hot: r => r.line.filter(([a, b], k) => {const nb = apply(r.boards[k], a, b, P); return [...nb].some((t, i) => /[nbrqk]/.test(t) && whiteSees(nb, P, i))}).length / r.line.length,
  exchangeSac: r => has.sacHalves(r) === 2,
  // the two halves of it: a rook of yours gone, a knight or bishop of theirs taken
  sacHalves: r => {const c = (b, re) => [...b].filter(t => re.test(t)).length, f = r.boards[0], l = r.boards.at(-1); return (c(f, /R/) > c(l, /R/)) + (c(f, /[nb]/) > c(l, /[nb]/))},
  // Magnus: the king hunt won by a pawn that crowns on the way
  crowned: r => !r.boards[0].includes('@') && r.boards.slice(0, -1).some(b => b.includes('@')),   // before the last move: whoever takes the king turns red too
  hanging: r => attackLines(r.boards[0], P).some(l => /[RBNQ]/.test(r.boards[0][l.squares.at(-1)])),
};
const W = (...a) => a, none = [];
// chapter: where it lives; w/b: pieces (a function may pick); stones [min,max]; rise [min,max]; file: whites put in the
// pawn's file; ok: what the best line must do
export const THEMES = [
  // Kinder: the first puzzle as it was, then a helper with a block that rises, then a helper and an enemy; the row
  // closes on a long way home, and the chapter goes on with what School was
  {id: 'first-steps', name: 'First steps', es: 'Primeros pasos', ch: 0, intro: 0, w: none, b: none, stones: [1, 4], ok: r => r.forced >= 5},
  {id: 'first-block', name: 'First steps', es: 'Primeros pasos', ch: 0, intro: 1, w: () => pick([['N'], ['B'], ['R'], ['N', 'B'], ['R', 'N'], ['R', 'B']]), b: none, stones: [0, 2], rise: [1, 1], needRise: true, F: [6, 9], ok: r => has.helpers(r)},
  {id: 'first-enemy', food: true, bite: true, name: 'First steps', es: 'Primeros pasos', ch: 0, intro: 2, w: () => pick([['N'], ['B'], ['R'], ['N', 'B'], ['R', 'N'], ['R', 'B']]), b: () => [pick(['b', 'r', 'n'])], stones: [0, 2], F: [6, 10], ok: r => has.helpers(r)},
  {id: 'double-step', name: 'Double step', es: 'Doble paso', ch: -1, w: () => pick([[], [], ['R'], ['B'], ['N']]), b: () => [pick(['b', 'r', 'n'])], stones: [0, 2], ok: r => has.dbl(r)},
  {id: 'make-way', name: 'Make way', es: 'Abran paso', ch: -1, w: () => pick([['N'], ['B'], ['R'], ['N', 'B']]), b: none, stones: [0, 3], file: 1, ok: r => has.helpers(r)},
  // the food (Marcos, 19 Dec: "Rethink the food puzzles, just two, one early kinder, a free open capture also at kinder"):
  // a food puzzle has black there to be eaten (solve.mjs isFood: the best line opens by taking it, or a black piece that
  // costs white nothing). Only these two may: First enemy, early, the third puzzle, and First bite, the free open capture,
  // the fifth: an open board and the pawn's first move takes. No other theme is food (checked below), and assembly drops
  // any food puzzle a pool still holds elsewhere (assemble.mjs); the hunts stay, their prey has to fight back.
  {id: 'first-bite', name: 'First bite', es: 'Primer bocado', ch: 0, intro: 4, food: true, bite: true, opens: true, w: none, b: () => [pick(['b', 'r', 'n'])], stones: [0, 2], ok: r => has.opens(r) && has.pawnTakes(r)},
  // what School was, now Kinder's
  {id: 'clear-the-lane', name: 'Clear the lane', es: 'Carril libre', ch: 0, w: () => pick([['N', 'B'], ['R', 'N'], ['B', 'R']]), b: () => [pick(['r', 'b', 'n'])], stones: [1, 3], file: 2, ok: r => has.helpers(r, 2)},
  {id: 'knights-errand', name: "Knight's errand", es: 'El mandado del caballo', ch: 0, w: () => pick([['N'], ['N', 'B']]), b: () => [pick(['b', 'r', 'n'])], stones: [0, 3], ok: r => has.takesWith(r, 'N')},
  // the fourth was a long way home, a knight among stones; now the pawn starts boxed in by its own pieces (Marcos, 19 Dec:
  // "Change puzzle four for one with more white pieces so user know it has to move pieces around to free room for the
  // pawn"): two or three of yours in its file, the square in front of it taken, and three of their moves in the best line
  {id: 'make-room', intro: 3, clever: true, name: 'Make way', es: 'Abran paso', ch: 0, w: () => pick([['R', 'N', 'B'], ['R', 'N'], ['N', 'B'], ['R', 'B'], ['R', 'R', 'N'], ['N', 'N', 'B']]), b: none, stones: [0, 2], file: 2, F: [7, 9],
   ok: r => {const b = r.boards[0], h = b.indexOf('*') - 16; return /[RBNQ]/.test(b[12 + h]) && has.helpers(r, 3)}},
  {id: 'long-way-home', name: 'Long way home', es: 'El camino largo', ch: -1, w: () => pick([[], ['N'], ['B']]), b: none, stones: [3, 6], ok: r => has.queenRoad(r, 2)},
  {id: 'bishops-diagonal', name: "Bishop's diagonal", es: 'La diagonal del alfil', ch: 0, w: () => pick([['B'], ['B', 'N']]), b: () => [pick(['r', 'n', 'b'])], stones: [0, 3], ok: r => has.takesWith(r, 'B')},
  // what University was (with the first hand-made ones), now School
  {id: 'corner-the-knight', name: 'Corner the knight', es: 'Caballo acorralado', ch: 1, w: () => pick([['R'], ['R', 'B']]), b: ['n'], stones: [1, 3], ok: r => r.take >= 1},
  {id: 'poisoned-rook', name: 'Poisoned rook', es: 'Torre envenenada', ch: 1, w: ['R', 'N'], b: () => [pick(['b', 'n'])], stones: [1, 2], hang: 'R', ok: r => r.lose === 0},
  {id: 'lurking-rook', name: 'Lurking rook', es: 'Torre al acecho', ch: 1, w: () => pick([['N', 'R'], ['N', 'B'], ['R', 'B']]), b: ['r'], stones: [1, 2], ok: r => true},
  {id: 'closing-time', name: 'Closing time', es: 'Hora de cierre', ch: 1, w: () => pick([['N', 'R'], ['R', 'B'], ['N', 'B'], ['R']]), b: none, stones: [0, 1], rise: [2, 3], ok: r => true},
  // Pairs
  {id: 'two-rooks', name: 'Two rooks', es: 'Dos torres', ch: 3, w: ['R', 'R'], b: () => pick([['n'], ['b'], ['n', 'b']]), stones: [1, 3], ok: r => has.helpers(r, 2)},
  {id: 'bishop-pair', name: 'Bishop pair', es: 'Pareja de alfiles', ch: 3, w: ['B', 'B'], b: () => pick([['r'], ['n'], ['r', 'n']]), stones: [1, 3], ok: r => has.helpers(r, 2)},
  {id: 'twin-knights', name: 'Twin knights', es: 'Caballos gemelos', ch: 3, w: ['N', 'N'], b: () => pick([['r'], ['b'], ['r', 'b']]), stones: [1, 3], ok: r => has.helpers(r, 2)},
  {id: 'queens-help', name: "The queen's help", es: 'La ayuda de la reina', ch: 3, w: ['Q'], b: () => pick([['r', 'b'], ['n', 'r'], ['b', 'n']]), stones: [1, 3], ok: r => has.takesWith(r, 'Q')},
  // Intrigue
  {id: 'black-queen', name: 'Black queen', es: 'Reina negra', ch: 4, w: () => pick([['R', 'N'], ['B', 'N'], ['R', 'B']]), b: ['q'], stones: [1, 3], ok: r => true},
  {id: 'two-guards', name: 'Two guards', es: 'Dos guardias', ch: 4, w: () => pick([['R', 'N'], ['B', 'N'], ['R', 'B']]), b: () => pick([['r', 'n'], ['b', 'n'], ['r', 'b']]), stones: [1, 2], ok: r => true},
  {id: 'stone-maze', name: 'Stone maze', es: 'Laberinto de piedra', ch: 4, w: () => pick([['N'], ['R'], ['B']]), b: () => [pick(['r', 'n', 'b'])], stones: [4, 6], ok: r => true},
  {id: 'hanging-piece', name: 'Hanging piece', es: 'Pieza colgada', ch: 4, w: () => pick([['R', 'N'], ['B', 'N'], ['R', 'B'], ['N', 'N']]), b: () => pick([['r'], ['b'], ['n'], ['r', 'n']]), stones: [0, 2], ok: r => has.hanging(r)},
  // Pressure
  {id: 'rising-tide', name: 'Rising tide', es: 'Marea alta', ch: 5, w: () => pick([['R', 'N'], ['N', 'B'], ['R', 'B'], ['R', 'N', 'B']]), b: none, stones: [0, 2], rise: [3, 4], late: true, ok: r => true},
  {id: 'knight-maze', name: 'Knight maze', es: 'Laberinto del caballo', ch: 5, w: ['N'], b: () => pick([['r'], ['b'], ['n'], ['r', 'b']]), stones: [3, 5], ok: r => has.helpers(r, 3)},
  {id: 'hunt', name: 'The hunt', es: 'La cacería', ch: 5, w: () => pick([['R'], ['N'], ['B'], ['Q']]), b: () => pick([['r', 'n'], ['b', 'n'], ['r', 'b'], ['n', 'n']]), stones: [2, 4], ok: r => has.takeAll(r, 2)},
  {id: 'shield-wall', name: 'Shield wall', es: 'Muro de escudos', ch: 5, w: () => pick([['N', 'B'], ['N', 'R'], ['R', 'B']]), b: () => pick([['r'], ['b'], ['q']]), stones: [1, 3], ok: r => has.helpers(r, 2)},
  // Crowds
  {id: 'siege', name: 'Siege', es: 'Asedio', ch: 6, w: () => pick([['R', 'N'], ['N', 'B'], ['R', 'B']]), b: () => pick([['r', 'b', 'n'], ['n', 'n', 'b'], ['r', 'n', 'n']]), stones: [3, 5], ok: r => true},
  {id: 'last-train', name: 'Last train', es: 'El último tren', ch: 6, w: () => pick([['R', 'N', 'B'], ['N', 'N', 'R'], ['B', 'R', 'R']]), b: none, stones: [2, 4], rise: [2, 3], late: true, ok: r => true},
  {id: 'queens-road', name: "The queen's road", es: 'El camino de la reina', ch: 6, w: () => pick([['N'], ['R'], ['B'], ['N', 'B']]), b: () => pick([['r', 'b'], ['r', 'n'], ['q']]), stones: [2, 4], ok: r => has.queenRoad(r, 2)},
  {id: 'double-trouble', name: 'Double trouble', es: 'Doble problema', ch: 6, w: () => pick([['R', 'N'], ['B', 'N'], ['R', 'B'], ['R', 'R']]), b: () => pick([['r', 'r'], ['b', 'b'], ['n', 'n']]), stones: [1, 3], ok: r => true},
  // Hunters
  {id: 'knight-hunt', name: 'Knight hunt', es: 'Caza de caballos', ch: 7, w: () => pick([['R', 'B'], ['R', 'R'], ['Q']]), b: ['n', 'n'], stones: [1, 3], ok: r => has.takeAll(r, 2)},
  {id: 'bishop-hunt', name: 'Bishop hunt', es: 'Caza de alfiles', ch: 7, w: () => pick([['R', 'N'], ['N', 'N'], ['Q']]), b: ['b', 'b'], stones: [1, 3], ok: r => has.takeAll(r, 1)},
  {id: 'rook-hunt', name: 'Rook hunt', es: 'Caza de torres', ch: 7, w: () => pick([['N', 'B'], ['B', 'B'], ['N', 'N'], ['N']]), b: () => pick([['r'], ['r', 'r']]), stones: [2, 4], fixed: true, ok: r => has.takeAll(r, 1)},
  {id: 'clean-sweep', name: 'Clean sweep', es: 'Barrida', ch: 7, w: () => pick([['R', 'N'], ['Q'], ['R', 'B'], ['N', 'B']]), b: () => pick([['r', 'b'], ['n', 'b'], ['n', 'r'], ['n', 'n']]), stones: [3, 5], fixed: true, ok: r => has.takeAll(r, 2)},
  // Gridlock (with the hand-made rush hours)
  // a sliding-block puzzle with chess moves, grown for cleverness (Marcos, 19 Dec: "How good/clever can we make gridlock
  // move around puzzles?"): one right order, moves that look wrong, a loop two pieces turn through, and no spare piece
  {id: 'rush-hour', name: 'Rush hour', es: 'Hora pico', ch: 8, clever: true, w: () => Array.from({length: 4 + (Math.random() * 5 | 0)}, () => pick(['R', 'N', 'B', 'R', 'N', 'B'])), b: none, stones: [1, 5], ok: r => true},
  {id: 'cavalry', name: 'Cavalry', es: 'Caballería', ch: 8, w: () => pick([['N', 'N'], ['N', 'N', 'N'], ['N', 'N', 'B']]), b: () => pick([['r'], ['b'], ['r', 'b'], ['b', 'b'], ['r', 'n']]), stones: [2, 4], fixed: true, ok: r => true},
  {id: 'fortress', name: 'Fortress', es: 'Fortaleza', ch: 8, w: () => pick([['R', 'N'], ['B', 'N'], ['R', 'B'], ['N', 'N']]), b: () => pick([['r', 'b'], ['r', 'n'], ['q']]), stones: [4, 6], ok: r => true},
  {id: 'gauntlet', name: 'Gauntlet', es: 'Fuego cruzado', ch: 8, w: () => pick([['R', 'N'], ['R', 'B'], ['N', 'N'], ['N', 'B']]), b: () => pick([['r', 'b'], ['q'], ['r', 'n'], ['b', 'n']]), stones: [3, 5], fixed: true, ok: r => true},
  // what Grandmaster was, now University
  {id: 'black-court', name: 'Black court', es: 'Corte negra', ch: 2, w: () => pick([['R', 'N'], ['R', 'B'], ['N', 'B'], ['R', 'N', 'B'], ['N', 'N', 'B']]), b: () => pick([['q'], ['q'], ['q', 'n']]), stones: [4, 6], fixed: true, ok: r => r.lose > 0 || true},
  {id: 'labyrinth', name: 'Labyrinth', es: 'Laberinto', ch: 2, w: () => pick([['N', 'B'], ['R', 'N'], ['N', 'N']]), b: () => pick([['r', 'b'], ['n', 'b'], ['r', 'n']]), stones: [4, 6], ok: r => true},
  {id: 'endgame', name: 'Endgame', es: 'Final', ch: 2, w: () => pick([['R', 'B'], ['N', 'B'], ['R', 'N'], ['R']]), b: () => pick([['r', 'b'], ['q'], ['r', 'n']]), stones: [3, 5], fixed: true, ok: r => true},
  {id: 'red-queen', name: 'Red queen', es: 'Reina roja', ch: 2, w: () => pick([['R', 'N'], ['N', 'B'], ['Q', 'N'], ['R', 'B']]), b: () => pick([['r', 'b'], ['q', 'n'], ['q', 'b'], ['r', 'n']]), stones: [3, 5], fixed: true, ok: r => true},
  // Grandmaster: crowded boards with black on them, and the pawn is not the only thing to save (Marcos, 19 Dec: "the key
  // on grand master is to ... master material, so you won't be caring only for your pawn, you have to try to protect
  // other pieces not to lose that much material, we could have more than one starting pawn as well on some (never more
  // than three so the red square is always free)"). Every one has material at stake: the fastest win gives away at
  // least a minor piece that the best one keeps. A piece here may be on the board only to be kept.
  // the crimson king (Marcos, 20 Dec: "add on some grandmaster a red crimson dark king and wherever he is the red square
  // is"): the red square goes where black's king goes and any of your pieces that takes him turns red there; your pawn
  // must live. No pockets: the pawns start on the squares, one or two, with whatever pieces the puzzle needs (Marcos: "there
  // could be no queen and just pawns and the other pieces. Whatever the puzzle requires")
  {id: 'royal-hunt', fill: ['clean-mate', 'rook-ending'], king: true, name: 'Royal hunt', es: 'Cacería real', ch: 9, w: () => [...pick([['*'], ['*'], ['*', '*']]), ...pick([['R'], ['N'], ['R', 'N'], ['N', 'B'], ['R', 'B'], ['N', 'N'], ['R', 'R'], ['Q', 'N'], ['R', 'N', 'B']])], b: () => ['k', ...pick([['r'], ['n'], ['b'], ['r', 'n'], ['b', 'n']])], stones: [2, 5], ok: r => r.forced >= 5},
  // (Crowded court, a crowd with material to keep, gave its place to the hunt: none held against the new black)
    {id: 'crowded-court', from: 'royal-guard', name: 'Crowded court', es: 'Corte llena', ch: -1, material: true, w: () => pick([['R', 'N', 'B'], ['R', 'N', 'N'], ['N', 'B', 'B'], ['R', 'R', 'N']]), b: () => pick([['r', 'n'], ['b', 'n'], ['r', 'b'], ['q', 'n'], ['n', 'n']]), stones: [1, 3], ok: r => has.stake(r, 3)},
  {id: 'two-heirs', fill: ['rook-ending', 'only-move'], name: 'Two heirs', es: 'Dos herederos', ch: 9, material: true, ledges: 2, w: () => pick([['R'], ['N'], ['B'], ['R', 'N'], ['N', 'B'], ['R', 'B']]), b: () => pick([['r'], ['n'], ['b'], ['q'], ['r', 'n'], ['b', 'n']]), stones: [1, 3], ok: r => has.stake(r, 3)},
  {id: 'three-heirs', fill: ['rook-ending', 'only-move'], name: 'Three heirs', es: 'Tres herederos', ch: 9, material: true, ledges: 3, w: () => pick([['R'], ['N'], ['B'], ['N', 'B'], ['R', 'N']]), b: () => pick([['r'], ['n'], ['b'], ['n', 'n'], ['r', 'b']]), stones: [1, 3], ok: r => has.stake(r, 3)},
  {id: 'royal-guard', fill: ['only-move', 'rook-ending'], name: 'Royal guard', es: 'Guardia real', ch: 9, material: true, w: () => pick([['Q'], ['Q', 'N'], ['Q', 'R'], ['Q', 'B']]), b: () => pick([['r', 'n'], ['b', 'n'], ['r', 'b'], ['n', 'n']]), stones: [1, 3], ok: r => has.stake(r, 3)},
  // Bobby Fischer: the secret chapter, open once every puzzle before it has three stars. Grandmaster's boards, more of
  // them at stake and fewer ways through; each also draws on the Grandmaster theme it grows from (from), and
  // chooses before Grandmaster does, so the secret twenty are the hardest in the box.
  // Capablanca: clarity
  {id: 'simplify', from: 'two-heirs', material: true, name: 'Simplify', es: 'Simplificar', ch: 10, w: () => pick([['R', 'N'], ['R', 'B'], ['N', 'B'], ['R', 'R'], ['R', 'N', 'B']]), b: () => pick([['r'], ['n'], ['b'], ['r', 'n'], ['b', 'n']]), stones: [2, 5], ok: r => has.simplify(r)},
  {id: 'only-move', from: 'royal-guard', name: 'Only move', es: 'Jugada única', ch: 10, w: () => pick([['R'], ['N'], ['B'], ['R', 'N'], ['N', 'B']]), b: () => pick([['r'], ['n'], ['b']]), stones: [2, 5], ok: r => has.onlyMove(r)},
  {id: 'rook-ending', from: 'two-rooks', name: 'Rook ending', es: 'Final de torres', ch: 10, w: () => pick([['R'], ['R', 'R']]), b: () => ['r'], stones: [2, 5], ok: r => r.forced >= 5},
  {id: 'clean-mate', king: true, name: 'The clean mate', es: 'El mate limpio', ch: 10, w: () => ['*', ...pick([['R'], ['N'], ['B'], ['R', 'N']])], b: () => ['k', ...pick([[], ['n'], ['b']])], stones: [2, 5], ok: r => r.forced >= 5},
  // Kasparov: attack
  // no king hunt, initiative or king walk long enough was found on 20 Dec: their rows fill from the set's other themes
  {id: 'topalov-hunt', fill: ['deep-blue', 'break-the-wall'], king: true, name: "Topalov's hunt", es: 'La cacería de Topalov', ch: 11, w: () => [...pick([['*'], ['*', '*']]), ...pick([['R', 'N'], ['R', 'B'], ['R', 'R'], ['Q', 'R'], ['R', 'N', 'B']])], b: () => ['k', ...pick([['r'], ['n'], ['b'], ['r', 'n']])], stones: [2, 5], ok: r => has.kingRuns(r, 3), near: r => Math.min(1, has.kingSteps(r) / 3)},
  // initiative: .8 found none in two searches against the new black (20 Dec): one notch down, seven moves in ten leave
  // a black piece under fire
  {id: 'initiative', fill: ['exchange-sac', 'deep-blue'], from: 'royal-guard', material: true, name: 'Initiative', es: 'Iniciativa', ch: 11, w: () => pick([['R', 'N'], ['Q', 'N'], ['R', 'B'], ['N', 'B'], ['Q', 'R']]), b: () => pick([['r', 'n'], ['b', 'n'], ['r', 'b'], ['q', 'n']]), stones: [2, 5], ok: r => has.initiative(r, .7), near: r => Math.min(1, has.hot(r) / .7)},
  {id: 'exchange-sac', from: 'poisoned-rook', material: true, name: 'Exchange sacrifice', es: 'Sacrificio de calidad', ch: 11, w: () => pick([['R', 'N'], ['R', 'B'], ['R', 'R', 'N'], ['R', 'N', 'B']]), b: () => pick([['n'], ['b'], ['b', 'n'], ['n', 'n'], ['r', 'n']]), stones: [2, 5], ok: r => has.exchangeSac(r), near: r => has.sacHalves(r) / 2},
  {id: 'deep-blue', fill: ['exchange-sac', 'zugzwang'], from: 'royal-guard', name: 'Deep Blue', es: 'Deep Blue', ch: 11, w: () => pick([['R', 'N'], ['N', 'B'], ['R', 'B'], ['Q', 'N']]), b: () => pick([['r', 'n'], ['b', 'n'], ['q'], ['r', 'b']]), stones: [3, 6], ok: r => r.forced >= 14 && r.only >= r.forced * .6},   // a long line, and most of its moves the only one
  // Magnus: the squeeze
  {id: 'zugzwang', from: 'candidates', name: 'Zugzwang', es: 'Zugzwang', ch: 12, w: () => pick([['R', 'N'], ['N', 'B'], ['R', 'B'], ['N', 'N']]), b: () => pick([['r'], ['n'], ['b'], ['r', 'n'], ['b', 'n']]), stones: [2, 5], ok: r => has.squeeze(r)},
  {id: 'grind', from: 'two-heirs', material: true, name: 'The grind', es: 'La molienda', ch: 12, w: () => pick([['R', 'N'], ['N', 'B'], ['R', 'B'], ['R', 'N', 'B']]), b: () => pick([['r', 'n'], ['b', 'n'], ['r', 'b'], ['n']]), stones: [2, 5], ok: r => r.forced >= 14 && has.stake(r, 1)},   // long: at least Magnus's floor
  {id: 'king-walk', fill: ['grind', 'break-the-wall', 'zugzwang'], king: true, name: 'King walk', es: 'Paseo del rey', ch: 12, w: () => [...pick([['*'], ['*', '*']]), ...pick([['N'], ['B'], ['R'], ['N', 'B']])], b: () => ['k', ...pick([['n'], ['b'], ['r']])], stones: [2, 5], ok: r => has.crowned(r)},
  {id: 'break-the-wall', fill: ['zugzwang', 'grind'], from: 'gauntlet', name: 'Break the wall', es: 'Romper el muro', ch: 12, w: () => pick([['R', 'N'], ['N', 'B'], ['R', 'B'], ['N', 'N'], ['R', 'R']]), b: () => pick([['r', 'n'], ['b', 'n'], ['r', 'b']]), stones: [5, 7], fixed: true, ok: r => r.forced >= 8},
  // Bobby: the hardest. A theme still short of its four after the searches fills them from the nearest one with puzzles
  // to spare (fill; 20 Dec: Capablanca's only-move and simplify have plenty), under that theme's own name
  {id: 'game-of-the-century', fill: ['only-move', 'rook-ending'], king: true, material: true, name: 'Game of the century', es: 'La partida del siglo', ch: 13, w: () => ['*', 'Q', ...pick([['N'], ['B'], ['R'], ['N', 'B'], ['R', 'N']])], b: () => ['k', ...pick([['r'], ['q'], ['r', 'n'], ['q', 'b'], ['r', 'b']])], stones: [2, 5], ok: r => has.queenGiven(r)},   // the king's hunt (20 Dec): the queen given and the crimson king taken, as Byrne–Fischer ended
  {id: 'reykjavik', fill: ['simplify', 'only-move', 'rook-ending'], from: 'three-heirs', name: 'Reykjavík', es: 'Reikiavik', ch: 13, material: true, ledges: 3, w: () => pick([['R', 'N'], ['N', 'B'], ['R', 'B'], ['Q']]), b: () => pick([['r', 'n'], ['q'], ['b', 'n'], ['r', 'b']]), stones: [1, 3], ok: r => has.stake(r, 3) && has.pawnGiven(r)},
  {id: 'brilliancy', fill: ['only-move', 'rook-ending'], from: 'crowded-court', name: 'Brilliancy', es: 'Brillantez', ch: 13, material: true, w: () => pick([['R', 'N', 'B'], ['Q', 'N'], ['R', 'N', 'N'], ['Q', 'R']]), b: () => pick([['q', 'n'], ['q', 'b'], ['r', 'b', 'n'], ['q', 'r']]), stones: [1, 3], ok: r => has.stake(r, 3) && has.offer(r) && r.only >= r.forced * .4},   // .6 found none against the new black (20 Dec): one notch down,
  {id: 'candidates', fill: ['simplify', 'only-move', 'rook-ending'], from: 'two-heirs', name: 'Candidates', es: 'Candidatos', ch: 13, material: true, ledges: 2, w: () => pick([['R', 'N'], ['Q'], ['N', 'B'], ['R', 'B'], ['R', 'N', 'B']]), b: () => pick([['q'], ['r', 'n'], ['b', 'n'], ['q', 'n'], ['r', 'b']]), stones: [1, 3], ok: r => has.stake(r, 3) && has.takeAll(r, [...r.boards[0]].filter(t => /[nbrq]/.test(t)).length)},   // the 1971 Candidates, 6–0 and 6–0: every black piece taken (20 Dec; the squeeze went to Magnus)
];
// the food stays in Kinder: two themes, no more
{const food = THEMES.filter(t => t.food); if (food.length > 2 || food.some(t => t.ch !== 0)) throw new Error('food outside Kinder: ' + food.map(t => t.id))}
export function pick(a) {return a[Math.random() * a.length | 0]}
// From the fourth chapter on, black's games get big fast: every puzzle's whole game is solved on the phone as it opens
// (table-worker.js), so it has to stay small. Stones keep it so, and they make better puzzles than loose pieces do.
for (const t of THEMES) if (t.ch >= 3 && t.ch < 9 && t.b !== none && !t.fixed) t.stones = [Math.min(5, t.stones[0] + 2), Math.min(6, t.stones[1] + 2)];
// Grandmaster's and Fischer's crowds are gridlocks: stones fill what the pieces leave, which keeps black's game small
// enough to solve on the phone (their games may be bigger than the rest: the phone works out the next puzzle's while
// you play this one)
for (const t of THEMES) if (t.ch >= 9 && !t.king && !t.fixed) {t.stones = [3, 6]; t.cap = 3e5}
// the crimson king's hunts too: among two to five stones a random hunt was over in a move or too big to solve; three to
// six give the long ones (20 Dec)
for (const id of ['royal-hunt', 'clean-mate', 'game-of-the-century']) THEMES.find(t => t.id === id).stones = [3, 6];
// what a theme allows, sampled from its picks: the pieces each side may have, how many, and the ones it always has (the
// queen of Royal guard, the two rooks of Two rooks)
export function spec(T) {
  const val = f => typeof f === 'function' ? f() : f, tally = a => a.reduce((m, t) => (m[t] = (m[t] || 0) + 1, m), {});
  const s = {wset: new Set(), bset: new Set(), w: [9, 0], b: [9, 0], must: null};
  // the counts and the swaps are of pieces: a king theme's pawns and its king are always there and never swapped (they
  // counted as pieces once, and every king theme's boards came up short of its count: Topalov's hunt and the game of
  // the century found nothing, 20 Dec)
  for (let k = 0; k < 400; k++) {
    const w0 = val(T.w) || [], b0 = val(T.b) || [], c = tally([...w0, ...b0]), w = w0.filter(t => /[RBNQ]/.test(t)), b = b0.filter(t => /[nbrq]/.test(t));
    w.forEach(t => s.wset.add(t)); b.forEach(t => s.bset.add(t));
    s.w = [Math.min(s.w[0], w.length), Math.max(s.w[1], w.length)]; s.b = [Math.min(s.b[0], b.length), Math.max(s.b[1], b.length)];
    if (!s.must) s.must = c; else for (const t in s.must) s.must[t] = Math.min(s.must[t], c[t] || 0);
  }
  return s;
}
export const fits = (s, start) => {
  const c = {}; for (const t of start.slice(0, 16)) c[t] = (c[t] || 0) + 1;
  const nw = [...start.slice(0, 16)].filter(t => /[RBNQ]/.test(t)).length, nb = [...start.slice(0, 16)].filter(t => /[nbrq]/.test(t)).length;
  return nw >= s.w[0] && nw <= s.w[1] && nb >= s.b[0] && nb <= s.b[1] && Object.entries(s.must).every(([t, n]) => (c[t] || 0) >= n) &&
    [...start.slice(0, 16)].every(t => !/[RBNQ]/.test(t) || s.wset.has(t)) && [...start.slice(0, 16)].every(t => !/[nbrq]/.test(t) || s.bset.has(t));
};
