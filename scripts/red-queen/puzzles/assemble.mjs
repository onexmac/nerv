// Lay the 200 out (themes.mjs has the plan): for each chapter, each of its four themes gives four puzzles inside the
// chapter's forced range, easiest first, spread across it; then the mix, one more from each theme near the top of the
// range. The hand-made puzzles keep their place in their themes. Writes public/kit/red-queen/levels.js.
// node assemble.mjs <pool.json ...>
import {readFileSync, writeFileSync} from 'node:fs';
import {THEMES, CHAPTERS, spec, fits} from './themes.mjs';
// the nine puzzles made by hand before the 200 (17 Dec), kept as they were
const hand = JSON.parse(readFileSync(new URL('./hand.json', import.meta.url), 'utf8'));
import {solve, narrowness, record, trapped, isFood, clever} from './solve.mjs';
import {existsSync} from 'node:fs';
// no trapped pieces and no food outside Kinder's two (Marcos, 19 Dec: "Remove the trapped pieces ones", "Rethink the food
// puzzles, just two"; solve.mjs trapped and isFood): a puzzle is checked when it is about to be picked, and one that fails
// gives its place to the next. CHECKS=<file.json> keeps the answers between runs.
const CHECKS = process.env.CHECKS, checked = CHECKS && existsSync(CHECKS) ? JSON.parse(readFileSync(CHECKS, 'utf8')) : {};
const failed = [];
function clean(x) {
  const T = THEMES.find(t => t.id === x.theme), k = x.start + JSON.stringify(x.rise || '') + (T?.food ? 'f' : '');
  if (!(k in checked)) {
    const p = {n: 4, rows: 5, hero: 'P', forward: [0, -1], goal: x.goal, start: x.start, ...(x.king ? {king: true} : {}), ...(x.rise ? {rise: x.rise} : {})};
    const S = solve(p.start, p, 2e6), r = !S.overflow && S.forced != null && record(p, S, 2e6);
    const why = !r ? 'unsolved' : trapped(p, r, S, 2e6).length ? 'trapped' : !T?.food && isFood(p, r) ? 'food' : T?.opens && !/[nbrq]/.test(x.start[x.line[0][1]]) ? 'no opening bite' : '';
    checked[k] = why; if (CHECKS) writeFileSync(CHECKS, JSON.stringify(checked));
  }
  if (checked[k]) failed.push(`${x.theme} ${x.start} ${checked[k]}`);
  return !checked[k];
}
// the first of a list, in order, that passes; the first forty only (an old pool can hold hundreds of food boards, and a
// theme with none clean among its nearest is short and takes its fallbacks, as a thin theme does)
const firstClean = list => list.slice(0, 40).find(x => clean(x)) || null;
const pool = {};
for (const f of process.argv.slice(2)) for (const [k, v] of Object.entries(JSON.parse(readFileSync(f, 'utf8')))) (pool[k] ||= []).push(...v);
// a puzzle stays in its theme only with the theme's pieces (a pool may hold boards from before a theme's rules changed)
for (const T of THEMES) if (pool[T.id]) {const s = spec(T), seen = new Set(); pool[T.id] = pool[T.id].filter(x => fits(s, x.start) && !seen.has(x.start + JSON.stringify(x.rise || '')) && seen.add(x.start + JSON.stringify(x.rise || '')))}
// a move-around theme keeps its cleverest sixteen for its four and the mix
// (the measure was rebuilt on 20 Dec, solve.mjs clever: a board from an older pool is measured again, and one with a
// piece that never moves is off)
for (const T of THEMES) if (T.clever && pool[T.id]) {
  const F = T.F || CHAPTERS[Math.max(0, T.ch)].F;
  for (const x of pool[T.id]) if (x.cl?.v !== 2) {const p = {n: 4, rows: 5, hero: 'P', forward: [0, -1], goal: x.goal, start: x.start}, S = solve(p.start, p, 3e5); x.cl = S.forced == null ? {spare: 1} : clever(S, p, F); x.clever = x.cl.score}
  // sixteen that differ: a grown pool holds many boards a square or two apart, and the box takes one of each
  const top = [], close = (a, b) => {let d = 0; for (let i = 0; i < 20; i++) if (a[i] !== b[i]) d++; return d <= 3};
  for (const x of pool[T.id].filter(x => x.clever != null && !x.cl?.spare).sort((a, b) => b.clever - a.clever)) if (top.length < 16 && !top.some(y => close(y.start, x.start))) top.push(x);
  pool[T.id] = top;
}
// no puzzle opens on a capture and every black piece matters (Marcos, 19 Dec): the pools grown since (evolve.mjs) only
// keep puzzles that pass both, against black as it plays (black.js), save Kinder's two first bites
// difficulty: the moves forced and how narrow the way is, and in a material theme what the careless win gives away
const isMat = x => THEMES.find(t => t.id === x.theme)?.material;
const D0 = x => x.forced + .4 * x.nar + (isMat(x) ? .6 * Math.min(x.stake || 0, 9) : 0);
// RANKS=<file.json>: how a board plays, where rerate.mjs has played it ({start + rise: score}), in place of the guess
// above (20 Dec: by the guess Bobby's set came out easier than Magnus's once the players had played them)
const RK = process.env.RANKS ? JSON.parse(readFileSync(process.env.RANKS, 'utf8')) : {};
const D = x => RK[x.start + (x.rise?.length ? JSON.stringify(x.rise) : '')] ?? D0(x);
// Kinder is written over by kinder.mjs since 22 Dec (Marcos: "Replace. Specially the first one"): run it after this one,
// then reline.mjs --check. Until then the first puzzle stayed as it was (19 Dec: "The first puzzle is perfect")
const FIRST = {n: 4, rows: 5, hero: 'P', forward: [0, -1], goal: 17, start: '...#.##......#..*.__'};
// black defends from the whole game's table, built on the phone as the puzzle opens: a puzzle with black keeps that
// game small enough to build in a couple of seconds where the theme has enough of them
// (black once defended off the whole game's table, built on the phone, which kept these games small; it plays on its own
// reading now, black.js, and any size will do)
const light = x => true;
const handBy = {}, used = new Set();
// a hand-made puzzle names its theme (theme, or the theme's name); a snippet of a master's game carries its title and
// where it comes from (Marcos, 19 Dec: "snippets of grand master games in Bobby"), and the door to the secret sets is
// marked last (puzzle 200)
let lastHand = null;
for (const p of hand) {
  const T = THEMES.find(t => t.id === p.theme) || THEMES.find(t => t.name === p.name); if (!T) continue;
  const S = solve(p.start, p, 2e6), {nar, only} = narrowness(S);
  if (S.forced !== p.forced) console.warn(`hand puzzle ${p.title || p.start}: solved in ${S.forced}, stored ${p.forced}`);
  const x = {theme: T.id, goal: p.goal, ...(p.king ? {king: true} : {}), start: p.start, rise: p.rise, forced: p.forced, nar, only, take: p.take, lose: p.lose, worth: p.worth, stake: p.stake, par: p.par, fewest: p.fewest, line: p.line, hand: true, ...(p.title ? {title: p.title, about: p.about} : {})};
  if (p.last) lastHand = {x, T}; else (handBy[T.id] ||= []).push(x);
}
// a hand-made board is taken before any theme chooses: a sibling theme's pool may hold the same board (the pawn roller is
// also a Three heirs board)
for (const p of hand) used.add(p.start);
const out = [], report = [];
let prev = 0; // the last chapter's median D: a chapter's picks stay near or above it, so every chapter is harder than the one before
const ledge = x => x.start.slice(16);
// a chapter takes the harder part of each theme's pool, more so the later it is (Marcos, 18 Dec: "it bumps difficulty"):
// difficulty is the moves forced and how narrow the way is (D), and the picks spread over that part, easiest first
// a grown puzzle has siblings a square or two apart (evolve.mjs): the box takes one of them
const picked = [], near = (a, b) => {let d = 0; for (let i = 0; i < 20; i++) if (a[i] !== b[i]) d++; return d <= 3};
// (a secret set may hold a board a few squares off one in another chapter, never in its own: 20 Dec, the four masters'
// sets came to only about 65 puzzles that differ from everything else)
const twin = (x, ci = -1) => picked.some(([s, c]) => near(s, x.start) && (c === ci || !CHAPTERS[ci]?.secret));
// each chapter aims at a difficulty (themes.mjs, D), a step above the one before: a theme's four spread over the
// chapter's band easiest first, the mix near its top. Grown pools reach far past some chapters' aims (University's took
// the old Grandmaster themes to 40), and the aim keeps the box climbing rather than taking each pool's hardest.
function choose(list, n, ci, top = false) {
  const t = CHAPTERS[ci].D, got = [];
  const wants = top ? Array(n).fill(t + 3) : Array.from({length: n}, (_, k) => t - 3 + 6 * (n === 1 ? .5 : k / (n - 1)));
  for (const want of wants) {
    const near = [];
    for (const x of list) {
      if (used.has(x.start) || twin(x, ci)) continue;
      near.push([Math.abs(D(x) - want) + (got.length && ledge(x) === ledge(got.at(-1)) ? .8 : 0), x]);
    }
    const c = firstClean(near.sort((a, b) => a[0] - b[0]).map(e => e[1]));
    if (!c) break; got.push(c); used.add(c.start); picked.push([c.start, ci]);
  }
  return got;
}
// a Fischer theme's pool takes in its Grandmaster sibling's, as its own
for (const T of THEMES) if (T.from) pool[T.id] = [...(pool[T.id] || []), ...(pool[T.from] || []).map(x => ({...x, theme: T.id}))];
// Kinder opens on its row of first steps: the first puzzle, a helper and a block that rises, a helper and an enemy, and
// a long way home; then what School was
const intro = THEMES.filter(t => t.intro != null).sort((a, b) => a.intro - b.intro), introRow = [];
{
  const S = solve(FIRST.start, FIRST, 2e6), {nar, only} = narrowness(S), r = record(FIRST, S);
  introRow.push({theme: 'first-steps', goal: FIRST.goal, start: FIRST.start, forced: S.forced, nar, only, take: r.take, lose: r.lose, worth: r.worth, par: r.par, fewest: r.fewest, line: r.line});
  for (const T of intro.slice(1)) {
    // a step up each (Marcos: "crank up a bit"): the block puzzle about 7 moves with one block, the enemy about 8
    const want = {1: 7, 2: 8, 3: 8, 4: 7}[T.intro];
    const s = (pool[T.id] || []).filter(x => !used.has(x.start) && (!T.rise || (x.rise || []).length <= T.rise[1]) && (!want || x.forced === want)).sort((a, b) => D(a) - D(b));
    // the fourth, Make way: the pawn most boxed in, its whole file yours, then the narrowest way out
    const inFile = x => {const h = x.start.indexOf('*') - 16; return [12, 8, 4, 0].filter(r => /[RBNQ]/.test(x.start[r + h])).length};
    // and the cleverest of those (solve.mjs clever: one right order, moves that look wrong, no spare piece)
    if (T.intro === 3) s.sort((a, b) => Math.min(inFile(b), 2) - Math.min(inFile(a), 2) || (b.clever ?? 0) - (a.clever ?? 0) || b.nar - a.nar);
    const at = Math.round((T.intro === 3 ? 0 : .3) * (s.length - 1)), x = firstClean(s.map((x, k) => [Math.abs(k - at), k, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(e => e[2]));
    if (x) {introRow.push(x); used.add(x.start)}
  }
}
// the box lists the chapters in order all the same
const order = CHAPTERS.map((_, i) => i), sc = order.findIndex(i => CHAPTERS[i].secret);
// (Grandmaster first, its fills being the secret sets' themes; then Capablanca, the easiest, on the easy end of the
// themes it shares, then the others in order; a set still short tops up after, the hardest first)
const SECRET = ['Bobby Fischer', 'Capablanca', 'Kasparov', 'Magnus'].map(n => CHAPTERS.findIndex(c => c.name === n));
if (sc > 0) order.splice(sc, order.length, ...SECRET);
const short = [], topUp = (mix, need, ci, C, floor, kin) => {
  for (const c of kin) for (const T of THEMES.filter(t => t.ch === c && t.intro == null)) for (let k = 0; k < 4 && mix.length < need; k++) {
    const [m] = choose((pool[T.id] || []).filter(x => x.forced >= floor && x.forced <= C.F[1] + 2 && light(x)), 1, ci, true); if (!m) break; mix.push({x: m, T});
  }
};
for (const ci of order) {const C = CHAPTERS[ci];
  const ts = THEMES.filter(t => t.ch === ci && (t.intro == null || t.intro === 3)), floor = C.F[0] - (ci >= 3 ? 3 : 0), rows = [];
  if (ci === 0) rows.push({T: intro[0], row: introRow});
  for (const T of ts.filter(t => t.intro == null)) {
    let all = (pool[T.id] || []).filter(x => x.forced >= floor && (ci < 1 || x.nar >= 4) && light(x));
    // a move-around theme takes its cleverest dozen, then spreads them over the chapter's band as any theme does
    if (T.clever) all = all.filter(x => x.clever != null).sort((a, b) => b.clever - a.clever).slice(0, 12);
    // the hand-made ones too: Rush hour's three by hand each had pieces that never move (20 Dec); and no twin of a hand-made one beside it
    const hands = (handBy[T.id] || []).filter(clean); for (const h of hands) {used.add(h.start); picked.push([h.start, ci])}
    const picks = choose(all, 4 - hands.length, ci);
    // a thin theme loosens its bar before it comes up short: first the narrowness, then two moves off the floor
    if (picks.length + hands.length < 4) picks.push(...choose((pool[T.id] || []).filter(x => x.forced >= floor && light(x)), 4 - hands.length - picks.length, ci));
    if (picks.length + hands.length < 4) picks.push(...choose((pool[T.id] || []).filter(x => x.forced >= floor - 2 && light(x)), 4 - hands.length - picks.length, ci));
    // and a material theme last takes its near misses: less at stake than it asks, but some
    if (picks.length + hands.length < 4) picks.push(...choose(pool[T.id + '~'] || [], 4 - hands.length - picks.length, ci));
    // still short, a theme fills its row from the nearest theme with puzzles to spare (themes.mjs fill); those keep their
    // own theme's name
    for (const f of T.fill || []) if (picks.length + hands.length < 4) {const F = THEMES.find(t => t.id === f); picks.push(...choose((pool[f] || []).filter(x => x.forced >= floor), 4 - hands.length - picks.length, ci).map(x => ({...x, as: F})))}
    const row = [...picks, ...hands].sort((a, b) => D(a) - D(b));
    rows.push({T, row}); report.push(`${C.name.padEnd(12)} ${T.id.padEnd(18)} pool ${String(all.length).padStart(5)}  forced ${row.map(x => x.forced + (x.hand ? '*' : '')).join(' ')}  D ${row.map(x => D(x).toFixed(1)).join(' ')}`);
  }
  for (const {T, row} of rows) for (const x of row) out.push({x, T: x.as || T, ci, mix: false});
  const mix = [], need = 20 - rows.reduce((n, r) => n + r.row.length, 0);
  const mixFrom = ci === 0 ? [...rows.slice(1), {T: intro[3]}] : rows;
  // (only as many as the chapter has room for: Kinder's row of first steps is five since First bite came in, 20 Dec)
  for (const {T} of mixFrom) if (mix.length < need) {const [m] = choose((pool[T.id] || []).filter(x => x.forced >= floor && light(x)), 1, ci, true) ; if (m) mix.push({x: m, T})}
  // a theme with nothing left for the mix, or one short of its four, hands its place to the deepest of the others
  for (let pass = 0; pass < 3; pass++) for (const {T} of [...mixFrom].sort((a, b) => (pool[b.T.id] || []).length - (pool[a.T.id] || []).length)) if (mix.length < need) {const [m] = choose((pool[T.id] || []).filter(x => x.forced >= floor && light(x)), 1, ci, true); if (m) mix.push({x: m, T})}
  for (const {T} of mixFrom) if (mix.length < need) {const [m] = choose(pool[T.id + '~'] || [], 1, ci, true); if (m) mix.push({x: m, T})}
  for (const {T} of mixFrom) for (const f of T.fill || []) if (mix.length < need) {const [m] = choose((pool[f] || []).filter(x => x.forced >= floor), 1, ci, true); if (m) mix.push({x: m, T: THEMES.find(t => t.id === f)})}
  // last, a chapter still short of twenty (20 Dec: University, Kasparov, Magnus and Bobby came up a puzzle or three
  // short) takes from any theme of its own chapter, then of the chapters beside it, in its band, under that theme's name
  // (a secret set waits until every set has chosen its own, so one does not take what the next one's rows need)
  const kin = [ci, ci + 1, ci - 1].filter(c => CHAPTERS[c] && !CHAPTERS[c].secret === !C.secret);
  if (C.secret) short.push({ci, C, floor, kin, n: need - mix.length});
  else topUp(mix, need, ci, C, floor, kin);
  mix.sort((a, b) => D(a.x) - D(b.x));
  for (const {x, T} of mix) out.push({x, T, ci, mix: true});
  const all = [...rows.flatMap(r => r.row), ...mix.map(m => m.x)].map(D).sort((a, b) => a - b);
  prev = all[all.length >> 1] || prev;
  report.push(`${C.name.padEnd(12)} ${'mix'.padEnd(18)} forced ${mix.map(m => m.x.forced).join(' ')}  · chapter ${all.length} puzzles, median D ${all[all.length >> 1]?.toFixed(1)}`);
}
for (const {ci, C, floor, kin, n} of short.sort((a, b) => CHAPTERS[b.ci].D - CHAPTERS[a.ci].D)) {
  const mix = []; topUp(mix, n, ci, C, floor, kin); for (const {x, T} of mix) out.push({x, T, ci, mix: true});
  if (mix.length) report.push(`${C.name.padEnd(12)} ${'top-up'.padEnd(18)} forced ${mix.map(m => m.x.forced).join(' ')}  · ${n - mix.length} still short`);
}
out.sort((a, b) => a.ci - b.ci);
// the last of Grandmaster, the door to the secret chapter, is the hardest left in its themes (Marcos, 19 Dec: "the last
// of the grand master before Bobby, that last one has to be really hard"): the most moves forced, the narrowest way and
// the most at stake, against black as it plays
{
  const gm = THEMES.filter(t => t.ch === 9), H = x => D(x) + .6 * Math.min(x.stake || 0, 9) + 3 * (x.only || 0) / Math.max(1, x.forced);
  const cand = []; for (const T of gm) for (const x of pool[T.id] || []) if (!used.has(x.start) && !twin(x, 9)) cand.push([H(x), x, T]);
  cand.sort((a, b) => b[0] - a[0]);
  const top = firstClean(cand.map(e => e[1])), best = top, bt = top && cand.find(e => e[1] === top)[2];
  const at = out.map(o => o.ci).lastIndexOf(9);
  // a hand-made last one (the king hunt of the game of the century) takes the place whatever the pools hold
  if (lastHand && at >= 0) out[at] = {...out[at], ...lastHand, mix: true};
  else if (best && at >= 0 && H(best) > H(out[at].x)) {out[at] = {...out[at], x: best, T: bt}; used.add(best.start)}
  if (at >= 0) report.push(`Grandmaster  last (puzzle ${at + 1}): ${out[at].T.id} forced ${out[at].x.forced} D ${D(out[at].x).toFixed(1)} stake ${out[at].x.stake ?? '-'}`);
}
const head = `// Red Queen's puzzles, written by scripts/red-queen/puzzles/assemble.mjs: do not edit by hand, change the themes or the
// generator and run it again. A 4×4 tray with a ledge beneath it: the pawn starts in one of the ledge's pockets and the
// red square is the other (Marcos, 16 Dec: they "start always away ... below the 4x4"). '#' stone, '_' ledge wood,
// lowercase a black piece, '*' the pawn.
// Every puzzle is a forced win (Marcos, 17 Dec: "the puzzle should be independent from black logic"): white wins whatever
// black does, standing still included, proved on the whole game from the start (scripts/red-queen/puzzles/solve.mjs,
// the same rules as forced.js); forced is the moves it takes against black's best defence, and every white piece on the
// board is needed for it (in Grandmaster and Bobby Fischer a piece may be there only to be kept). 200 of them (Marcos,
// 18 Dec), in ten chapters of twenty: Kinder, School, University, then a chapter per four themes, each theme four
// puzzles easiest first and the chapter closing on a mix of the four, every chapter harder than the last; and twenty more
// in a secret chapter, Bobby Fischer, that opens once every puzzle has three stars (Marcos, 19 Dec). The ramp moved up a
// step on 19 Dec: Kinder opens on three first steps and goes on with what School was, and so on up. The nine made by
// hand on 17 Dec keep their places in their themes. A puzzle may start with up to three pawns ('*'), the red square
// always free between them.
// Rating (Marcos, 17 Dec: "favor material saved vs moves"): take and lose are the black pieces taken and white pieces
// lost in the best material win, par its moves; fewest the fewest moves of any win; line the best win move by move
// (Eva plays from it at once while you are on it); worth the material that win ends with, in points (knight and bishop
// 3, rook 5, queen 9, every pawn 1 less the one crowned; your pieces standing and the black ones taken), which the
// result's material reads against.
`;
const fmt = ({x, T, ci, mix}) => JSON.stringify({...{n: 4, rows: 5, hero: 'P', forward: [0, -1]}, name: T.name, theme: T.id, chapter: ci, ...(mix ? {mix: true} : {}), goal: x.goal, ...(x.king ? {king: true} : {}), ...(x.title ? {title: x.title, about: x.about} : {}), start: x.start, ...(x.rise ? {rise: x.rise} : {}), take: x.take, lose: x.lose, worth: x.worth, par: x.par, fewest: x.fewest, forced: x.forced, line: x.line});
const chap = `// The chapters and themes the puzzles belong to (scripts/red-queen/puzzles/themes.mjs)
export const chapters=${JSON.stringify(CHAPTERS.map(c => ({name: c.name, es: c.es, about: c.about, ...(c.secret ? {secret: true} : {})})))};
export const themes=${JSON.stringify(Object.fromEntries(THEMES.map(t => [t.id, {name: t.name, es: t.es}])))};
`;
writeFileSync(new URL('../../../public/kit/red-queen/levels.js', import.meta.url), head + chap + 'export const puzzles=[\n' + out.map(o => ' ' + fmt(o)).join(',\n') + '\n];\n');
console.log(report.join('\n')); console.log('puzzles', out.length);
if (failed.length) console.log('passed over (trapped, food):\n' + [...new Set(failed)].join('\n'));
