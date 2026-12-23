// How to Red Queen's Red Chess lessons, checked: node scripts/red-queen/puzzles/duel-lessons-check.mjs
// Each lesson (public/kit/red-queen/duel-lessons.js) is played through its line by Red Chess's own rules (tall-rules.js),
// as tall.js plays it: white's move must be legal and inside its frame's only; black's must be the answer the frame
// gives (duel-lessons answer); frames are passed in turn (a frame asking for a tap is passed by tapping the piece the
// next move starts from), and the line must end the lesson: the last frame's want, or a win for white. A free lesson has
// no line: whatever white plays first, black must do what the frame hunts for, and from there twenty games a first move, of any
// moves at all may never stick or be lost, and a king walked straight up must get there. No piece starts on rank 1, which
// the bar covers.
import {initial, legal, play, result, sq} from '../../../public/kit/red-queen/tall-rules.js';
import {duels, refusal, answer, reply} from '../../../public/kit/red-queen/duel-lessons.js';

let bad = 0;
const fail = (d, why) => {bad++; console.log(`✗ ${d.key} ${d.name}: ${why}`)};
const name = m => `${sq(m[0])}-${sq(m[1])}${m[2] ? '=' + m[2] : ''}`;
for (const d of duels) {
  let s = {...initial(), b: d.start, eaten: {...d.eaten}, side: 'w', seen: {}}, k = 0, used = 0, done = false, n = 0;
  const last = () => k === d.frames.length - 1;
  // a frame that wants a piece tapped is passed by tapping it before the move (any white piece may be tapped)
  const tapped = () => [...s.b].some((t, i) => /[A-Z]/.test(t) && d.frames[k].want(s, {selected: i}));
  const pass = ctx => {while (!last() && d.frames[k].want && (d.frames[k].want(s, ctx) || ctx.selected >= 0 && tapped())) {k++; used = 0}};
  if (s.b.length !== 36) {fail(d, 'start is not 36 squares'); continue}
  if (/[^.]/.test(s.b.slice(32))) fail(d, 'a piece starts on rank 1, under the bar');
  if (d.free) {
    const f0 = d.frames[0], f1 = d.frames[1], end = x => f1.want(x) || result(x)?.win === 'w'; let firsts = 0, most = 0;
    for (const m of legal(s)) {
      firsts++; const a = play(s, m), r = reply(f0, a), b = r && play(a, r);
      if (!b || !f0.want(b)) {fail(d, `after ${name([m.from, m.to])} black does not bring the king about (${r && name([r.from, r.to])})`); continue}
      // the king straight up, whatever black does
      let w = b, t = 1; while (!end(w) && t < 30) {
        const K = w.b.indexOf('K'), up = legal(w, K).sort((x, y) => (x.to >> 2) - (y.to >> 2))[0]; if (!up) {fail(d, `the king has no move after ${name([m.from, m.to])}`); break}
        w = play(w, up); t++; if (end(w)) break; const q = reply(f1, w); w = q ? play(w, q) : {...w, side: 'w'};
      }
      if (!end(w)) fail(d, `the king cannot get up after ${name([m.from, m.to])}`); most = Math.max(most, t);
      for (let g = 0; g < 20; g++) {
        let z = b, n = 0; while (!end(z) && n < 80) {
          const ms = legal(z); if (!ms.length) {fail(d, 'white is left without a move'); break}
          if (!z.b.includes('K')) {fail(d, 'the king is gone'); break}
          z = play(z, ms[Math.floor(Math.random() * ms.length)]); n++; if (end(z)) break; const q = reply(f1, z); z = q ? play(z, q) : {...z, side: 'w'};
          if (result(z)?.win === 'b') {fail(d, 'black wins the lesson'); break}
        }
      }
    }
    if (!bad) console.log(`✓ ${d.key} ${d.name}: free, ${firsts} first moves all bring the king about, crowned in ${most} moves at most going straight up`);
    continue;
  }
  const line = [...d.line];
  while (line.length && !done) {
    const m = line.shift();
    pass({selected: m[0]});
    if (refusal(d.frames[k], s, m[0], m[1])) {fail(d, `${name(m)} refused in frame ${k}`); break}
    const lm = legal(s, m[0]).find(x => x.to === m[1] && (x.promo || '') === (m[2] || ''));
    if (!lm) {fail(d, `${name(m)} is not legal`); break}
    s = play(s, lm); n++;
    const r = result(s);
    if (r && r.win === 'w' || last() && d.frames[k].want?.(s, {selected: -1})) {done = true; break}
    if (r) {fail(d, `the game ended after ${name(m)}: ${JSON.stringify(r)}`); break}
    // black's answer, the frame's
    const a = answer(d.frames[k], s, used, legal), b = line.shift();
    if (!a) {fail(d, `black has no answer after ${name(m)}`); break}
    if (!b || b[0] !== a.m.from || b[1] !== a.m.to) {fail(d, `black answers ${name([a.m.from, a.m.to])}, the line says ${b ? name(b) : 'nothing'}`); break}
    used = a.k + 1;
    s = play(s, legal(s, a.m.from).find(x => x.to === a.m.to)); n++;
    if (result(s)) {fail(d, `the game ended after black's ${name(b)}`); break}
    pass({selected: -1});
  }
  if (!done && !bad) fail(d, 'the line does not end the lesson');
  else if (done && line.length) fail(d, `the lesson ends with ${line.length} moves of the line left`);
  for (const w of d.wrong || []) {
    let s2 = {...initial(), b: d.start, eaten: {...d.eaten}, side: 'w', seen: {}}; const [m] = w, f = d.frames[0];
    if (refusal(f, s2, m[0], m[1])) {fail(d, `${name(m)}, a wrong turn, is refused`); continue}
    s2 = play(s2, legal(s2, m[0]).find(x => x.to === m[1] && x.promo === m[2])); const a = answer(f, s2, 0, legal);
    if (!a || a.m.from !== w[1][0] || a.m.to !== w[1][1]) {fail(d, `black doesn't punish ${name(m)}`); continue}
    s2 = play(s2, legal(s2, a.m.from).find(x => x.to === a.m.to));
    if (!f.lost?.when(s2)) fail(d, `${name(m)} doesn't end in its lost`);
  }
  if (done && !line.length) console.log(`✓ ${d.key} ${d.name}: ${n} plies, ${d.frames.length} frames, ends ${result(s) ? JSON.stringify(result(s)) : 'on its want'}`);
}
process.exit(bad ? 1 : 0);
