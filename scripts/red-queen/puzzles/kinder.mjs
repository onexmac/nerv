// Kinder's twenty, in order (Marcos, 22 Dec: "On kinder the firsts puzzles where design before how to red queen. So they
// don't work anymore, don't feel like puzzles." and "Replace. Specially the first one"). Twelve of the old ones could be won
// more than half the time by a player with no plan (push the pawn when it's safe, take what's free). Each new one is
// short, has a single first move that wins (Let him take it has two), and has a natural first move that loses: the push, or a piece left to be
// taken. The other eight stayed. Easiest first by rank.mjs's players, with two of a kind kept apart.
// Writes the chapter into levels.js; run it after assemble.mjs. A board already in levels.js keeps its record, a new
// one is proved and rated here:  node scripts/red-queen/puzzles/kinder.mjs
import {readFileSync, writeFileSync} from 'node:fs';
import {puzzles, chapters} from '../../../public/kit/red-queen/levels.js';
import {solve, record} from './solve.mjs';
// [board, goal, tray, name, Spanish] for the new ones; a start alone for the eight that stayed
const TWENTY = [
  ['...r/.*.B/..../..../..__',17,'01','In the way','En el medio'],
  ['N.b./.R../*.../..../._._',18,'02','Let him take it','Dejalo comer'],
  ['...r/*.../N.../..../..__',17,'01','Shield and step','Escudo y paso'],
  '...R#.N.....r....*__',   // Lurking rook, 007 until 22 Dec
  ['n..r/.*R./#.../..../..__',16,'10','Two bites','Dos bocados'],
  ['..../b*../..R./..../..__',17,'01','Chase it off','Espantalo'],
  'R...........N...*_._',   // Closing time, 008 until 22 Dec; b3 rises the turn after a2 (Marcos, 23 Dec), not on the eighth
  ['...r/.*../..../R.../..__',16,'10','Back her up','Cubrile la espalda'],
  'N..b.......B.....*__',   // Knight's errand, 011 until 22 Dec
  '.....R..#B.......*__',   // Closing time, 013 until 22 Dec; b2 rises first, then c3 (Marcos, 23 Dec)
  'R.#...n.B......#*_._',   // Clear the lane, 014 until 22 Dec
  '..b..R#N........*_._',   // Poisoned rook, 015 until 22 Dec
  '..N#....B.b.....*_._',   // Bishop's diagonal, 016 until 22 Dec
  ['..../*.B./..#./.N.q/._._',18,'02','Hand her a knight','Un caballo para la dama'],
  ['..../...n/*..N/..../..__',16,'10','First things first','Primero lo primero'],
  ['...q/*..N/...B/..../._._',18,'02','The long look','La mirada larga'],
  ['..R./...N/*.../.r../._._',18,'02','Shut the row','Cerrá la fila'],
  ['..#./..n./B*../..../..__',17,'01','Free knight','Caballo regalado'],
  ['...b/..../*r.R/..../..__',17,'01','Nothing is free','Nada es gratis'],
  '.......#....RN...*__',   // First steps, 002 until 22 Dec
];
// it opened the climb as First steps and closes Kinder now, the hardest of the twenty
const LAST = ['.......#....RN...*__', {en: 'Last steps', es: 'Últimos pasos'}];
const ABOUT = {en: 'Short puzzles, one trick each. Look twice before you push.', es: 'Puzzles cortos, un truco cada uno. Mirá dos veces antes de empujar.'};
const recs = TWENTY.map(x => {
  if (!Array.isArray(x)) {const p = puzzles.find(p => p.start === x); if (!p) throw new Error('not in levels.js: ' + x); return x === LAST[0] ? {...p, title: LAST[1]} : p}
  const [b, goal, tray, en, es] = x, start = b.replaceAll('/', ''), was = puzzles.find(p => p.start === start && p.goal === goal); if (was) return was;
  const p = {n: 4, rows: 5, hero: 'P', forward: [0, -1], goal, start}, S = solve(start, p, 1.5e6), r = record(p, S, 3e5);
  if (!r) throw new Error('no forced win: ' + b);
  return {n: 4, rows: 5, hero: 'P', forward: [0, -1], name: en, title: {en, es}, theme: 'kinder', chapter: 0, goal, start, tray, take: r.take, lose: r.lose, worth: r.worth, par: r.par, fewest: r.fewest, forced: r.forced, line: r.line};
});
const file = new URL('../../../public/kit/red-queen/levels.js', import.meta.url); let s = readFileSync(file, 'utf8');
const a = s.indexOf('export const puzzles=[') + 'export const puzzles=['.length, z = s.lastIndexOf('];'), rest = puzzles.filter(p => p.chapter !== 0);
const about = JSON.stringify(chapters[0].about); if (!s.includes(about)) throw new Error('about');
s = s.slice(0, a) + '\n' + [...recs, ...rest].map(p => ' ' + JSON.stringify(p)).join(',\n') + '\n' + s.slice(z);
writeFileSync(file, s.replace(about, () => JSON.stringify(ABOUT)));
console.log(recs.length, 'in Kinder,', rest.length, 'after');
