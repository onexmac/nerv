// Red Fish's arena, the last of Stockfish's three parts: every version of black plays the whole box against the same white
// players, and only what plays better stays. White is no solver here: "casual" sees its move and black's answer, "careful"
// one move more, both weighing the pieces and how near the pawn is, with a little noise, as people do.
//   node arena.mjs <k/N> <net.js> [games a puzzle]      one line of results, a share of the puzzles
const D = new URL('../../../public/kit/red-queen/', import.meta.url);
const {puzzles} = await import(new URL('levels.js', D)), E = await import(new URL('engine.js', D)), {blackAnswers} = await import(new URL('forced.js', D)), {think} = await import(new URL('black.js', D)), {teach, best} = await import(new URL('redfish.js', D)), {read, answer} = await import(new URL('mind.js', D));
const [k, n] = process.argv[2].split('/').map(Number), N = read((await import(process.argv[3])).default), GAMES = +(process.argv[4] || 2);
const V = {Q: 9, R: 5, B: 3, N: 3, '*': 1, '@': 1, q: 9, r: 5, b: 3, n: 3};
let seed = 1; const U = () => {seed = seed * 1664525 + 1013904223 >>> 0; return seed / 4294967296};
const whites = (b, p) => {const o = []; for (let f = 0; f < 20; f++) {const t = b[f]; if (t === '.' || t === '#' || t === '_' || E.isSentry(t)) continue; for (const to of E.moves(b, p, f)) o.push([f, to])} return o};
const after = (b, m, p, c) => {let a = E.apply(b, ...m, p); if (E.solved(a, p)) return [a, true]; if (p.rise) a = E.rise(a, p, c + 1).b; return [a, false]};
const like = (b, p) => {if (E.lost(b)) return -50; let v = 0, h = 0; for (let i = 0; i < 20; i++) {const t = b[i]; if (V[t]) v += E.isSentry(t) ? -V[t] : V[t]; if (t === '*') h = Math.max(h, (4 - (i >> 2)) * .5); if (t === '@') h = 5} return v + h};
function see(b, p, c, d) {let top = -60; for (const m of whites(b, p)) {const [a, w] = after(b, m, p, c); if (w) return 60; let low = 99; for (const r of E.lost(a) ? [a] : blackAnswers(a, p)) {const v = d > 1 && !E.lost(r) ? see(r, p, c + 1, d - 1) : like(r, p); if (v < low) low = v; if (low <= top) break} if (low === 99) low = -50; if (low > top) top = low} return top}
function pick(b, p, c, d) {let top = -1e9, mv = null; for (const m of whites(b, p)) {const [a, w] = after(b, m, p, c); if (w) return m; let low = 99; for (const r of E.lost(a) ? [a] : blackAnswers(a, p)) {const v = d > 1 && !E.lost(r) ? see(r, p, c + 1, d - 1) : like(r, p); low = Math.min(low, v)} if (low === 99) low = -50; const v = low - .7 * Math.log(-Math.log(U() * .9998 + .0001)); if (v > top) {top = v; mv = m}} return mv}
const blacks = {old: (a, p) => think(a, p).b, learner: (a, p, c) => answer(N, a, p, c, 3)[1], solved: (a, p, c) => best(a, p, c)}, books = {}, res = {};
for (const [i, p] of puzzles.entries()) {
  if (i % n !== k) continue; teach(p, (books[p.chapter] ||= (await import(new URL(`fish/${p.chapter}.js`, D))).default)[p.start]);
  const full = [...p.start].reduce((s, t) => s + (V[t] || 0), 0);
  for (const who of ['casual', 'careful']) for (const [name, f] of Object.entries(blacks)) {const r = res[who + ' ' + name] ||= {games: 0, black: 0, taken: 0, held: 0, points: 0, moves: 0};
    for (let g = 0; g < GAMES; g++) {seed = (i + 1) * 7919 + g * 104729; let b = p.start, c = 0, end = 'held'; for (; c < 40;) {const m = pick(b, p, c, who === 'casual' ? 1 : 2); if (!m) {end = 'taken'; break} const [a, w] = after(b, m, p, c); c++; if (w) {b = a; end = 'white'; break} if (E.lost(a)) {end = 'taken'; break} const nb = blackAnswers(a, p).length ? f(a, p, c) : null; if (!nb) {end = 'held'; break} b = nb; if (E.lost(b)) {end = 'taken'; break}}
      r.games++; if (end !== 'white') {r.black++; r[end]++} else {let s = full; for (const t of b) s += E.isSentry(t) ? V[t] || 0 : -(V[t] || 0); r.points += s; r.moves += c}}}
}
console.log(JSON.stringify(res));
