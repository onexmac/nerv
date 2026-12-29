// No puzzle is another one over again (Marcos, 25 Dec, on the near-twins between Grandmaster and Bobby Fischer: "Dude when
// we do a fix, run it for all the puzzles not just for one. It's usually a logic fix"). Two puzzles are twins when their
// boards, one of them mirrored or not, differ on a square or none, or on up to three and are won by mostly the same moves, or when they
// are siblings (below).
//   node scripts/red-queen/puzzles/twins.mjs   checks every pair in levels.js; exits 1 if there is one
// evolve.mjs with NOVEL=1 keeps only boards that differ from every puzzle on four squares or more. NOVEL=5,9: the same, the
// puzzles so numbered left out, as the ones being replaced
const flip = s => s.match(/.{4}/g).map(r => [...r].reverse().join('')).join(''), over = i => i - i % 4 + 3 - i % 4;
const off = (a, b) => {let k = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) k++; return k};
export const apart = (a, b) => a.start.length !== b.start.length ? 99 : Math.min(off(a.start, b.start), off(a.start, flip(b.start)));
export function alike(a, b) {   // how much of the shorter win is in the other
  const turned = off(a.start, flip(b.start)) < off(a.start, b.start), A = new Set(a.line.map(m => m.slice(0, 2).join())), B = b.line.map(([f, t]) => turned ? over(f) + ',' + over(t) : f + ',' + t);
  return B.filter(m => A.has(m)).length / Math.min(a.line.length, b.line.length);
}
// siblings: the same stones but for two squares, the same men but for one, and 85% of the longer win's moves in the other.
// The men stand a few squares off, but it is one puzzle, started a step later or with two of them swapped
const ground = s => s.replace(/[^#_*]/g, '.').replace(/\*/g, '_'), men = s => [...s].filter(c => /[a-z]/i.test(c));
const odd = (a, b) => {const A = men(a), B = men(b), left = B.slice(); let same = 0; for (const c of A) {const j = left.indexOf(c); if (j >= 0) {left.splice(j, 1); same++}} return Math.max(A.length, B.length) - same};
export const siblings = (a, b) => a.start.length === b.start.length && Math.min(off(ground(a.start), ground(b.start)), off(ground(a.start), ground(flip(b.start)))) <= 2 && odd(a.start, b.start) <= 1
  && alike(a, b) * Math.min(a.line.length, b.line.length) / Math.max(a.line.length, b.line.length) >= .85;
export const twins = (a, b) => {const d = apart(a, b); return d <= 1 || d <= 3 && alike(a, b) >= .66 || siblings(a, b)};
if (process.argv[1]?.endsWith('twins.mjs')) {
  const {puzzles: P} = await import('../../../public/kit/red-queen/levels.js'), out = [];
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (twins(P[i], P[j])) out.push(`${i + 1} and ${j + 1}, ${apart(P[i], P[j])} squares apart, ${Math.round(100 * alike(P[i], P[j]))}% the same moves`);
  console.log(out.length ? out.join('\n') : `no twins among ${P.length}`); process.exit(out.length ? 1 : 0);
}
