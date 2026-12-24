// How to Red Queen's Red Chess lessons, checked: node scripts/red-queen/puzzles/duel-lessons-check.mjs
// Each lesson (public/kit/red-queen/duel-lessons.js) is played through its line by Red Chess's own rules (tall-rules.js),
// as tall.js plays it: white's move must be legal and inside its frame's only; black's must be the answer the frame
// gives (duel-lessons answer); frames are passed in turn (a frame asking for a tap is passed by tapping the piece the
// next move starts from), and the line must end the lesson: the last frame's want, or a win for white. A free lesson has
// no line: whatever white plays first, black must do what the frame hunts for, and from there twenty games a first move, of any
// moves at all may never stick or be lost before she is back, and a king walked straight up must get there and win soon after. No piece starts on rank 1, which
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
    // black's turn as the lesson has it, and the frames passed; lost, won (the lesson's end) or going on
    const won = z => result(z)?.win === 'w';
    const step = ({s: z, k}, m) => {
      z = play(z, m); if (won(z)) return {s: z, k, won: true};
      const q = reply(d.frames[k], z); z = q ? play(z, q) : {...z, side: 'w'};
      if (d.frames[k].lost?.when(z)) return {s: z, k, lost: true};
      while (k < d.frames.length - 1 && d.frames[k].want(z, {selected: -1})) k++;
      return {s: z, k};
    };
    // the fewest moves to the end from where a run stands (black answers one way, so white alone is searched)
    const fewest = (g, max) => {let lv = [g]; const seen = new Set(); for (let n = 1; n <= max; n++) {const nx = []; for (const x of lv) for (const m of legal(x.s)) {const y = step(x, m); if (y.won) return n; if (y.lost || seen.has(y.k + y.s.b)) continue; seen.add(y.k + y.s.b); nx.push(y)} lv = nx} return null};
    let firsts = 0, most = 0, lostRuns = 0, wonRuns = 0, checked = 0, far = 0;
    for (const m of legal(s)) {
      firsts++; const g = step({s, k: 0}, m);
      if (g.k !== 1 || !g.s.b.includes('K')) {fail(d, `after ${name([m.from, m.to])} black does not bring the king about`); continue}
      // the king straight up, whatever black does
      let w = g, t = 1; while (w.k === 1 && !w.won && t < 30) {const K = w.s.b.indexOf('K'), up = legal(w.s, K).sort((x, y) => (x.to >> 2) - (y.to >> 2))[0]; if (!up) {fail(d, `the king has no move after ${name([m.from, m.to])}`); break} w = step(w, up); t++}
      if (w.k === 1 && !w.won) fail(d, `the king cannot get up after ${name([m.from, m.to])}`); most = Math.max(most, t);
      if (!w.won) {const n = fewest(w, 3); if (!n) fail(d, `no win in three once crowned, after ${name([m.from, m.to])}: ${w.s.b}`); else far = Math.max(far, n)}
      for (let r = 0; r < 20; r++) {
        let z = g; for (let n = 0; n < 80 && !z.won && !z.lost; n++) {
          const ms = legal(z.s); if (!ms.length) {fail(d, `white is left without a move: ${z.s.b}`); break}
          if (z.k === 1 && !z.s.b.includes('K')) {fail(d, 'the king is gone'); break}
          // a few boards on the way, once she is back: the win is still there
          if (z.k === 2 && r < 4 && n % 9 === 0) {checked++; if (!fewest(z, 3)) fail(d, `no win in three from ${z.s.b}`)}
          z = step(z, ms[Math.floor(Math.random() * ms.length)]); if (z.lost && z.k < 2) fail(d, 'lost before she is back');
        }
        if (z.lost) lostRuns++; if (z.won) wonRuns++;
      }
    }
    if (!bad) console.log(`✓ ${d.key} ${d.name}: free, ${firsts} first moves all bring the king about, crowned in ${most} moves at most going straight up, won in ${far} more at most; ${firsts * 20} runs at random: ${wonRuns} won, ${lostRuns} left her by the king, ${checked} boards on the way still winnable`);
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
