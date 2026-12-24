// Every puzzle's stored answer checked against black as it plays now, and the stale ones worked out again.
// (22 Dec, Marcos: "Puzzle 4 is broken. Even your quick Eva button can't solve it": 79 of the 280 answers had been worked out
// against an earlier black and no longer won, and with them the par and the material their stars are measured by. The
// puzzles themselves were sound, each a forced win; only what was written down about them was old.)
// Run it after any change to the rules or to black (engine.js, forced.js, black.js):
//   node scripts/red-queen/puzzles/reline.mjs --check             the answers that no longer win; exits 1 if there are any
//   node scripts/red-queen/puzzles/reline.mjs --part k/N <out>    works out the k-th of N shares, to a file
//   node scripts/red-queen/puzzles/reline.mjs --write <out ...>   writes what differs into levels.js
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {puzzles} from '../../../public/kit/red-queen/levels.js';
import {moves, turn, solved} from '../../../public/kit/red-queen/engine.js';
import {material} from '../../../public/kit/red-queen/solve.js';
const V = {Q: 9, R: 5, B: 3, N: 3, '*': 1, '@': 1, q: 9, r: 5, b: 3, n: 3}, sum = (b, re) => [...b].reduce((s, t) => s + (re.test(t) ? V[t] : 0), 0);
// what a win brings home, as game.js haul counts it: yours still standing and black's taken, in points
export const haul = (p, b) => sum(b, /[QRBN*@]/) - 1 + sum(p.start, /[nbrq]/) - sum(b, /[nbrq]/);
export function plays(p, line = p.line) {
  let b = p.start;
  for (const [k, [f, t]] of line.entries()) {if (solved(b, p) || !moves(b, p, f).includes(t)) return null; b = turn(b, f, t, p, k + 1)}
  return solved(b, p) ? b : null;
}
const [mode, ...rest] = process.argv.slice(2);
if (mode === '--check') {
  const bad = puzzles.flatMap((p, i) => plays(p) ? [] : [i + 1]);
  console.log(bad.length ? `${bad.length} of ${puzzles.length} answers no longer win: ${bad.join(' ')}` : `all ${puzzles.length} answers win`); process.exit(bad.length ? 1 : 0);
}
if (mode === '--part') {
  const [k, n] = rest[0].split('/').map(Number), file = rest[1], out = existsSync(file) ? JSON.parse(readFileSync(file)) : {}, t0 = Date.now(), secs = +(process.env.SECS || 60);
  // the broken ones first
  const list = puzzles.map((p, i) => i).filter(i => i % n === k && !(puzzles[i].start in out)).sort((a, b) => !!plays(puzzles[a]) - !!plays(puzzles[b]) || puzzles[a].par - puzzles[b].par);
  for (const i of list) {
    if (Date.now() - t0 > secs * 1000) break; const p = puzzles[i], m = material(p.start, p, +(process.env.CAP || 6e5));
    if (!m) {out[p.start] = {none: true}; continue} const b = plays(p, m.path);
    out[p.start] = b ? {take: m.taken, lose: m.lost, worth: haul(p, b), par: m.moves, line: m.path, full: m.seen < +(process.env.CAP || 6e5)} : {none: true};
    writeFileSync(file, JSON.stringify(out));
  }
  console.log(`${k}/${n}: ${Object.keys(out).length} done, ${puzzles.filter((p, i) => i % n === k && !(p.start in out)).length} left`);
}
if (mode === '--write') {
  const out = Object.assign({}, ...rest.map(f => JSON.parse(readFileSync(f)))), file = new URL('../../../public/kit/red-queen/levels.js', import.meta.url); let s = readFileSync(file, 'utf8'), n = 0;
  for (const p of puzzles) {
    const r = out[p.start]; if (!r || r.none) continue; const ok = plays(p);
    // an answer that still wins stays unless a better one is known: more brought home, or as much in fewer moves
    if (ok && (haul(p, ok) > r.worth || haul(p, ok) === r.worth && p.line.length <= r.par) && p.worth === haul(p, ok) && p.par === p.line.length) continue;
    const was = JSON.stringify(p); if (s.split(was).length !== 2) throw new Error('not found once: ' + p.start);
    const q = {...p}; for (const k of ['take', 'lose', 'worth', 'par', 'line']) q[k] = r[k]; s = s.replace(was, () => JSON.stringify(q)); n++;
  }
  writeFileSync(file, s); console.log(n, 'answers rewritten');
}
