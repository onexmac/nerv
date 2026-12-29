// Puts the puzzles in order of how hard they play (Marcos, 20 Dec: "Arrange inside the sets the puzzles based on how
// hard. And move and swap the ones from kinder to university. The other sets are themed so arrange them within."), from a
// rank.json (rank.mjs or rerate.mjs) of the same puzzles. Rewrites levels.js with the same head and exports, the puzzle
// lines reordered; only the order and the first three chapters' chapter numbers change.
//   Kinder, School and University are one pool: easiest first by score (D breaks a tie), cut back into chapters of the
//     sizes they had, so a puzzle can move from one to another. Pinned: Kinder opens on its three first steps, in their
//     order (Marcos, 20 Dec: "The first puzzle is perfect"; first moves, then white pieces and a jumping block, then white
//     pieces and an enemy), and the food puzzles (themes.mjs, food: true) stay in Kinder, placed by score there.
//   The themed sets (chapter 3 on, the secret ones too) keep their puzzles. Each theme's four stay together, so the box's
//     theme rows stay whole (game.js newRow): the themes go by their mean score, each easiest first, the mix last, easiest
//     first.
//   Pure order breaks the first three chapters' theme rows into a header almost every puzzle (game.js newRow starts a row
//   wherever the theme changes); --group lays each of the three out theme by theme after the cut, as the themed sets are.
//   --pool A,B: those sets as one pool too (Marcos, 21 Dec: "Combined university and grandmaster, use their rank and the
//     first 20 go to university, the hardest 20 to grandmaster"): easiest first, cut back into sets of the sizes they had,
//     in the order named; a plain set (Kinder, School, University: rows of four, no theme names) laid out easiest first,
//     a themed one theme by theme. A set named here leaves the Kinder–School–University pool.
//   --sets: then the sets themselves go in order of how hard they play (Marcos, 21 Dec: "Ok so order them in ranking,
//     aggregate on sets for those rankings"): each set's median score, easiest first, the open sets among themselves and
//     the secret ones after them among themselves (they open one after another, so the chain runs easiest first too).
//   --head A,B: with --sets, these sets go first in the order named, the rest after them by median (Marcos, 21 Dec:
//     "After school move university, then Pairs"; Pairs plays easier than the University cut but comes after it).
//   Whatever the pool, Kinder takes no puzzle with a crimson king nor one whose best win is over 12 moves, and School no
//     king (Marcos, 24 Dec: "Yes reorder", to moving long ones like puzzle 14 out of Kinder): the next easiest go instead.
//   --open: with --sets, only the open sets are moved; the secret ones keep Marcos's order (20 Dec: "Capablanca,
//     Kasparov, Magnus, Bobby. In this order, Bobby is last").
//   --within: no pool at all (Marcos, 26 Dec, after Red Fish 3.2 shortened 129 puzzles: "Yes re-rank"): every set keeps its
//     puzzles and only their order inside it changes. A plain set goes easiest first, a themed one theme by theme; Kinder's
//     first four stay where he put them (the first, "perfect"; 003 and 004, which he swapped).
//   In place (no --out), Red Fish's answers (fish/<set>.js) follow their puzzles, and moved.js says where each puzzle went,
//   so a player's stars and bookmarks go with it (game.js).
// node scripts/red-queen/puzzles/arrange.mjs <levels.js> <rank.json> [--out levels.js] [--group] [--pool A,B] [--sets] [--head A,B] [--open] [--within]   (no --out: in place)
import {readFileSync, writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {THEMES} from './themes.mjs';

const [LEVELS, RANK] = process.argv.slice(2).filter((a, k, all) => !a.startsWith('--') && all[k - 1] !== '--out' && all[k - 1] !== '--pool' && all[k - 1] !== '--head').map(f => resolve(f));
const POOL = process.argv.includes('--pool') ? process.argv[process.argv.indexOf('--pool') + 1].split(',').map(x => x.trim()) : [];
const HEADN = process.argv.includes('--head') ? process.argv[process.argv.indexOf('--head') + 1].split(',').map(x => x.trim()) : [];
const OUT = process.argv.includes('--out') ? resolve(process.argv[process.argv.indexOf('--out') + 1]) : LEVELS;
if (!LEVELS || !RANK) {console.error('usage: arrange.mjs <levels.js> <rank.json> [--out levels.js]'); process.exit(1)}
const WITHIN = process.argv.includes('--within'), SETS = process.argv.includes('--sets'), GROUP = process.argv.includes('--group'), PLAIN = ['Kinder', 'School', 'University'], FIRST = ['first-steps', 'first-block', 'first-enemy'], FOOD = new Set(THEMES.filter(t => t.food).map(t => t.id));

// the file as lines: everything up to the puzzles' opening, one puzzle a line, the close
const text = readFileSync(LEVELS, 'utf8'), lines = text.split('\n');
const open = lines.findIndex(l => l.startsWith('export const puzzles=[')), close = lines.findIndex((l, k) => k > open && l.startsWith('];'));
const items = lines.slice(open + 1, close).map((l, k) => ({k, line: l.replace(/,$/, ''), p: JSON.parse(l.replace(/,$/, ''))}));
const {chapters, puzzles} = await import(pathToFileURL(LEVELS).href + '?' + Date.now());
// the sets by name, not number: --sets moves them (the plain three were 0, 1, 2 until 21 Dec)
const chNum = n => {const c = chapters.findIndex(x => x.name === n); if (c < 0) throw new Error(`no set named ${n}`); return c};
const HEAD = HEADN.map(chNum);
const EARLY = WITHIN ? [] : PLAIN.filter(n => !POOL.includes(n)).map(chNum), POOLED = POOL.map(chNum);
if (items.length !== puzzles.length) throw new Error(`read ${items.length} puzzle lines, the module has ${puzzles.length}`);
if (items.some(x => x.p.lesson != null || x.p.chapter == null)) throw new Error('a lesson or a puzzle without a chapter: arrange does not place those');

// each puzzle's score, matched on its board, goal and blocks (rank.mjs's key), not its place
const pkey = p => [p.start, p.goal, JSON.stringify(p.rise || []), p.king ? 'k' : '', p.n, p.rows].join('|');
const rank = JSON.parse(readFileSync(RANK, 'utf8')), byKey = new Map(rank.puzzles.map(r => [r.key, r]));
const miss = items.filter(x => !byKey.has(pkey(x.p)));
if (miss.length) throw new Error(`${miss.length} puzzles not in ${RANK} (rate them first): ${miss.slice(0, 5).map(x => '#' + (x.k + 1) + ' ' + x.p.name).join(', ')}`);
for (const x of items) {const r = byKey.get(pkey(x.p)); x.score = r.score; x.D = r.D}
const easy = (a, b) => a.score - b.score || a.D - b.D || a.k - b.k;

// chapters in the order the file has them
const chOrder = [...new Set(items.map(x => x.p.chapter))], of = c => items.filter(x => x.p.chapter === c);
for (const c of chOrder) {const ks = of(c).map(x => x.k); if (ks[ks.length - 1] - ks[0] !== ks.length - 1) throw new Error(`chapter ${c} is not in one run`)}
const before = new Map(chOrder.map(c => [c, of(c)]));
const after = new Map(), chapterOf = new Map();

// Kinder, School, University: one pool
if (!WITHIN) {
  const early = EARLY.filter(c => before.has(c)), sizes = early.map(c => before.get(c).length);
  const kinder = before.get(0) || [];
  const pinned = FIRST.flatMap(t => kinder.filter(x => x.p.theme === t)).slice(0, 3).sort((a, b) => FIRST.indexOf(a.p.theme) - FIRST.indexOf(b.p.theme) || a.k - b.k);
  const pool = early.flatMap(c => before.get(c)).filter(x => !pinned.includes(x)).sort(easy);
  const food = pool.filter(x => FOOD.has(x.p.theme));
  const rest = pool.filter(x => !food.includes(x));
  const kRoom = sizes[0] - pinned.length - food.length;
  if (kRoom < 0) throw new Error('Kinder cannot hold its first steps and its food puzzles');
  const cut = [[...pinned, ...[...food, ...rest.slice(0, kRoom)].sort(easy)]];
  let at = kRoom; for (let j = 1; j < early.length; j++) {cut.push(rest.slice(at, at + sizes[j])); at += sizes[j]}
  // --group: after the cut, each of the three laid out theme by theme as the themed sets are (the first steps still first)
  if (GROUP) for (let j = 0; j < cut.length; j++) {const keep = j ? [] : pinned; cut[j] = [...keep, ...byTheme(cut[j].filter(x => !keep.includes(x)))]}
  early.forEach((c, j) => {after.set(c, cut[j]); for (const x of cut[j]) chapterOf.set(x, c)});
}
// --pool: those sets as one pool, easiest first, cut in the order named
if (POOLED.length) {
  const sizes = POOLED.map(c => before.get(c).length), pool = POOLED.flatMap(c => before.get(c)).sort(easy);
  const fits = {Kinder: x => !x.p.king && x.p.par <= 12, School: x => !x.p.king};
  POOLED.forEach((c, j) => {
    const ok = fits[chapters[c].name] || (() => true), cut = pool.filter(ok).slice(0, sizes[j]); for (const x of cut) pool.splice(pool.indexOf(x), 1);
    const out = PLAIN.includes(chapters[c].name) ? (GROUP ? byTheme(cut) : cut) : byTheme(cut);
    after.set(c, out); for (const x of out) chapterOf.set(x, c);
  });
}
// the themed sets: within, theme by theme
for (const c of chOrder) {
  if (EARLY.includes(c) || POOLED.includes(c)) continue;
  // --within: a plain set easiest first; Kinder keeps its first four where Marcos put them
  const g = before.get(c), keep = WITHIN && chapters[c].name === 'Kinder' ? g.slice(0, 4) : [];
  const out = WITHIN && PLAIN.includes(chapters[c].name) ? [...keep, ...g.filter(x => !keep.includes(x)).sort(easy)] : byTheme(g);
  after.set(c, out); for (const x of out) chapterOf.set(x, c);
}
function byTheme(g) {
  const groups = new Map();
  for (const x of g) if (!x.p.mix) (groups.get(x.p.theme) || groups.set(x.p.theme, []).get(x.p.theme)).push(x);
  const mean = a => a.reduce((s, x) => s + x.score, 0) / a.length;
  const rows = [...groups.values()].map(a => a.sort(easy)).sort((a, b) => mean(a) - mean(b) || a[0].k - b[0].k);
  return [...rows.flat(), ...g.filter(x => x.p.mix).sort(easy)];
}

// --sets: the sets by their median score, the open ones first, then the secret ones; a set keeps its name and puzzles,
// only its number changes (renum: old chapter number → new)
const med = g => {const v = g.map(x => x.score).sort((a, b) => a - b); return v.length % 2 ? v[v.length >> 1] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2};
const setOrder = !SETS ? chOrder : [...chOrder.filter(c => !chapters[c]?.secret), ...chOrder.filter(c => chapters[c]?.secret)]
  .map((c, k) => ({c, k, m: med(after.get(c)), secret: !!chapters[c]?.secret})).sort((a, b) => a.secret - b.secret || (a.secret && process.argv.includes('--open') ? 0 : a.m - b.m) || a.k - b.k).map(o => o.c)
  .sort((a, b) => (HEAD.includes(a) ? HEAD.indexOf(a) : HEAD.length) - (HEAD.includes(b) ? HEAD.indexOf(b) : HEAD.length));   // --head first, as named; the sort is stable
const renum = new Map(setOrder.map((c, k) => [c, k]));
// write: a puzzle whose chapter stays keeps its line as it was
const newItems = setOrder.flatMap(c => after.get(c));
if (newItems.length !== items.length || new Set(newItems).size !== items.length) throw new Error('lost or doubled a puzzle');
const newCh = x => renum.get(chapterOf.get(x));
const lineOf = x => newCh(x) === x.p.chapter ? x.line : ' ' + JSON.stringify({...x.p, chapter: newCh(x)});
const chLine = lines.findIndex(l => l.startsWith('export const chapters='));
if (SETS && chLine < 0) throw new Error('no chapters line to reorder');
const head = lines.slice(0, open + 1).map((l, k) => SETS && k === chLine ? 'export const chapters=' + JSON.stringify(setOrder.map(c => chapters[c])) + ';' : l);
const outText = [...head, newItems.map(x => lineOf(x)).join(',\n'), ...lines.slice(close)].join('\n');
writeFileSync(OUT, outText);
if (OUT === LEVELS) {
  const dir = dirname(LEVELS), all = {}; for (const c of chOrder) Object.assign(all, (await import(pathToFileURL(`${dir}/fish/${c}.js`).href)).default);
  for (const c of setOrder) {const o = {}; for (const x of after.get(c)) {if (!all[x.p.start]) throw new Error('no answers for ' + x.p.start); o[x.p.start] = all[x.p.start]}
    writeFileSync(`${dir}/fish/${renum.get(c)}.js`, `// Red Fish's answers, written by scripts/red-queen/puzzles/redfish-write.mjs (redfish.js reads them): do not edit by hand\nexport default ${JSON.stringify(o)};\n`)}
  // each re-order is a step of its own, added after the ones before it, so a save from any of them walks the rest (game.js);
  // moved and since are the first one's two starts (24 Dec) and stay
  const to = []; newItems.forEach((x, k) => {to[x.k] = k}); const {moved, since, orders = []} = await import(pathToFileURL(`${dir}/moved.js`).href);
  writeFileSync(`${dir}/moved.js`, `// where each puzzle went each time the sets were put in order (arrange.mjs), counting from 0: a player's stars follow. moved: from the order\n// players had on 24 Dec; since: from the one before that in the lab; orders: every order after it, one step each; -1, the puzzle left\nexport const moved=${JSON.stringify(moved)};\nexport const since=${JSON.stringify(since)};\nexport const orders=${JSON.stringify([...orders, to])};\n`);
}

// ---- the summary ----
const avgRanks = v => {const o = v.map((x, k) => [x, k]).sort((a, b) => a[0] - b[0]), r = []; for (let a = 0; a < o.length;) {let z = a; while (z + 1 < o.length && o[z + 1][0] === o[a][0]) z++; for (let j = a; j <= z; j++) r[o[j][1]] = (a + z) / 2; a = z + 1} return r};
const pearson = (x, y) => {const n = x.length, mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n; let a = 0, b = 0, c = 0; for (let k = 0; k < n; k++) {a += (x[k] - mx) * (y[k] - my); b += (x[k] - mx) ** 2; c += (y[k] - my) ** 2} return b && c ? a / Math.sqrt(b * c) : 0};
const spear = g => g.length < 3 ? null : +pearson(g.map((x, k) => k), avgRanks(g.map(x => x.score))).toFixed(2);
const median = g => {const s = g.map(x => x.score).sort((a, b) => a - b); return s.length ? +(s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2).toFixed(2) : null};
// the box's theme rows a chapter shows (game.js newRow, a header wherever the theme changes)
const rowsIn = (seq, c) => {let n = 0, was = null; for (const q of seq) {if (q.chapter === c && (!was || was.chapter !== q.chapter || (q.mix ? !was.mix : was.theme !== q.theme || was.mix))) n++; was = q} return n};
const seqBefore = items.map(x => x.p), seqAfter = newItems.map(x => ({...x.p, chapter: chapterOf.get(x)}));   // old numbers, new order
const name = c => chapters[c]?.name + (chapters[c]?.secret ? ' (secret)' : '');
const say = [];
say.push(`arrange: ${items.length} puzzles, ${chOrder.length} chapters; scores from ${RANK}`, '',
  'chapter              n  spearman before → after  median before → after  theme rows before → after');
for (const c of chOrder) say.push(`${String(c).padStart(2)} ${name(c).padEnd(17)} ${String(after.get(c).length).padStart(2)}  ${String(spear(before.get(c))).padStart(5)} → ${String(spear(after.get(c))).padEnd(12)} ${String(median(before.get(c))).padStart(6)} → ${String(median(after.get(c))).padEnd(14)} ${String(rowsIn(seqBefore, c)).padStart(2)} → ${rowsIn(seqAfter, c)}`);
// moves across the first three
const early = EARLY.filter(c => before.has(c)), moved = items.filter(x => early.includes(x.p.chapter) && chapterOf.get(x) !== x.p.chapter);
say.push('', `Kinder–School–University: ${moved.length} puzzles change chapter`);
for (const a of early) say.push('  from ' + name(a).padEnd(11) + early.map(b => `${name(b)} ${items.filter(x => x.p.chapter === a && chapterOf.get(x) === b).length}`).join(', '));
for (const x of moved.sort((a, b) => a.score - b.score)) say.push(`  #${x.k + 1} ${x.p.name} (${x.p.theme}${x.p.mix ? ', mix' : ''}) score ${x.score}: ${name(x.p.chapter)} → ${name(chapterOf.get(x))}`);
if (POOLED.length) {
  say.push('', `${POOLED.map(name).join('–')}: ${items.filter(x => POOLED.includes(x.p.chapter) && chapterOf.get(x) !== x.p.chapter).length} puzzles change set`);
  for (const a of POOLED) say.push('  from ' + name(a).padEnd(12) + POOLED.map(b => `${name(b)} ${items.filter(x => x.p.chapter === a && chapterOf.get(x) === b).length}`).join(', '));
  for (const c of POOLED) {const g = after.get(c).map(x => x.score); say.push(`  ${name(c)}: scores ${Math.min(...g).toFixed(1)} to ${Math.max(...g).toFixed(1)}`)}
}
// the ramp: each chapter's median above the one before
if (SETS) say.push('', 'sets by median score: ' + setOrder.map((c, k) => `${String(k + 1).padStart(2, '0')} ${name(c)} ${median(after.get(c))}`).join(' · '));
const meds = setOrder.map(c => [c, median(after.get(c))]), dips = meds.filter(([c, m], k) => k && m < meds[k - 1][1]);
say.push('', 'medians in order: ' + meds.map(([c, m]) => `${name(c)} ${m}`).join(' · '));
say.push(dips.length ? 'below the chapter before: ' + dips.map(([c, m]) => `${name(c)} ${m} < ${name(meds[meds.findIndex(([d]) => d === c) - 1][0])} ${meds[meds.findIndex(([d]) => d === c) - 1][1]}`).join('; ') : 'every chapter\'s median is above the one before');
// the game reads it as before: it loads, the same puzzles, each chapter in one run (game.js newChap opens it once)
const back = (await import(pathToFileURL(OUT).href + '?' + Date.now())).puzzles;
const {chapters: chBack} = await import(pathToFileURL(OUT).href + '?' + Date.now() + 'c');
if (SETS && back.some((q, k) => k && q.chapter < back[k - 1].chapter)) throw new Error('chapters out of order in the file');
if (SETS && chBack.map(c => c.name).join() !== setOrder.map(c => chapters[c].name).join()) throw new Error('chapters line does not match');
const runs = back.filter((q, k) => !k || back[k - 1].chapter !== q.chapter).length, sameSet = JSON.stringify(back.map(pkey).sort()) === JSON.stringify(puzzles.map(pkey).sort());
const fieldsKept = back.every(q => {const x = items.find(y => pkey(y.p) === pkey(q) && y.p.name === q.name); return x && JSON.stringify({...x.p, chapter: 0}) === JSON.stringify({...q, chapter: 0})});
say.push('', `game check: loads ${back.length} puzzles, same set ${sameSet}, every field but chapter kept ${fieldsKept}, chapters in one run each ${runs === chOrder.length}, first puzzle ${back[0].name} ${back[0].start === puzzles[0].start ? '(the same)' : '(CHANGED)'}`);
say.push(`wrote ${OUT}`);
console.log(say.join('\n'));
