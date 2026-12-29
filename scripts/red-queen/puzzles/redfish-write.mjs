// Red Fish's answers into the game, from the files redfish.mjs left (its head tells how): fish/<set>.js, and in levels.js
// each puzzle's best win against it (take, lose, worth, par, line), which the stars are counted by.
//   node scripts/red-queen/puzzles/redfish-write.mjs <dir>           writes them
//   node scripts/red-queen/puzzles/redfish-write.mjs --check [k/N]   plays every stored line against the written answers; exits 1
//                                                                    if one doesn't win as it says
import {readFileSync, writeFileSync, existsSync, mkdirSync} from 'node:fs';
const G = new URL('../../../public/kit/red-queen/', import.meta.url);
const {puzzles} = await import(new URL('levels.js', G)), [dir, share = '0/1'] = process.argv.slice(2);
if (dir !== '--check') {
  let s = readFileSync(new URL('levels.js', G), 'utf8'); const sets = {}, bad = []; let n = 0;
  for (const [i, p] of puzzles.entries()) {
    const f = `${dir}/${i + 1}.json`; if (!existsSync(f)) {bad.push(i + 1); continue} const r = JSON.parse(readFileSync(f)); if (!r.win) {bad.push(i + 1); continue}
    if (r.book.some(x => x > 56)) throw new Error('too many answers for one character: ' + (i + 1));   // 35+57 is the backslash
    (sets[p.chapter] ||= {})[p.start] = r.book.map(x => String.fromCharCode(35 + x)).join('');
    const was = JSON.stringify(p), q = {...p, take: r.take, lose: r.lose, worth: r.worth, par: r.par, line: r.line}; if (JSON.stringify(q) === was) continue;
    if (s.split(was).length !== 2) throw new Error('not found once: ' + p.start); s = s.replace(was, () => JSON.stringify(q)); n++;
  }
  if (bad.length) throw new Error('not solved: ' + bad.join(' '));
  const out = new URL('fish/', G); mkdirSync(out, {recursive: true});   // full.js, the two-player board's, lives there too: never cleared
  for (const [k, v] of Object.entries(sets)) writeFileSync(new URL(`${k}.js`, out), `// Red Fish's answers, written by scripts/red-queen/puzzles/redfish-write.mjs (redfish.js reads them): do not edit by hand\nexport default ${JSON.stringify(v)};\n`);
  writeFileSync(new URL('levels.js', G), s); console.log(n, 'puzzles changed,', Object.keys(sets).length, 'sets written');
} else {
  const {turn, solved, moves} = await import(new URL('engine.js', G)), {teach, best} = await import(new URL('redfish.js', G)), [k, N] = share.split('/').map(Number), bad = [], fish = {};
  const V = {Q: 9, R: 5, B: 3, N: 3, '*': 1, '@': 1, q: 9, r: 5, b: 3, n: 3}, sum = (b, re) => [...b].reduce((s, t) => s + (re.test(t) ? V[t] : 0), 0);
  for (const [i, p] of puzzles.entries()) {if (i % N !== k) continue; const text = (fish[p.chapter] ||= (await import(new URL(`fish/${p.chapter}.js`, G))).default)[p.start];
    let b = p.start, ok = !!text; if (ok) {teach(p, text); best(p.start, p, 0)}
    for (const [m, [f, t]] of p.line.entries()) {if (!ok || solved(b, p) || !moves(b, p, f).includes(t)) {ok = false; break} b = turn(b, f, t, p, m + 1)}
    const haul = sum(b, /[QRBN*@]/) - 1 + sum(p.start, /[nbrq]/) - sum(b, /[nbrq]/); if (!ok || !solved(b, p) || haul !== p.worth || p.line.length !== p.par) bad.push(i + 1)}
  console.log(bad.length ? `wrong: ${bad.join(' ')}` : `share ${share}: every line wins as written`); process.exit(bad.length ? 1 : 0);
}
