// The C++ full board against the game's own: random games written by "tall check", every list of moves and every ending
// compared with tall-rules.js.   tall check 2000 | node tall-check.mjs
import {createInterface} from 'node:readline';
import {initial, legal, play, result, sq} from '../../../public/kit/red-queen/tall-rules.js';
let s = initial(), n = 0, games = 0, bad = 0; const ends = {}, at = x => (9 - x[1]) * 4 + 'abcd'.indexOf(x[0]);
for await (const l of createInterface({input: process.stdin})) {
  if (l === '-') {s = initial(); games++; continue} const [head, mv] = l.split(' > '), [b, e, ...ms] = head.split(' ');
  const mine = legal(s).map(m => sq(m.from) + sq(m.to) + (m.promo || '').toUpperCase()).sort(), r = result(s), end = !r ? 0 : r.draw ? 3 : r.win === 'w' ? 1 : 2; n++;
  if (r) ends[r.why] = (ends[r.why] || 0) + 1;
  if (b !== s.b || +e !== end || mine.join() !== ms.join()) {if (bad++ < 5) console.log('differs', b, s.b, e, end, r, ms.filter(x => !mine.includes(x)), mine.filter(x => !ms.includes(x)))}
  if (mv) {const promo = mv[4] && (s.side === 'w' ? mv[4] : mv[4].toLowerCase()); s = play(s, {from: at(mv.slice(0, 2)), to: at(mv.slice(2, 4)), ...(promo ? {promo} : {})})}
}
console.log(`${games} games, ${n} positions, ${bad} differ; endings`, JSON.stringify(ends)); process.exit(bad ? 1 : 0);
