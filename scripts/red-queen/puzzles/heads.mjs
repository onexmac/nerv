// Red Fish as white on every puzzle, against the written answers, at more and more looks a move: heads.json, which rank.mjs counts as its
// third player. First the games, by redfish/duo.cpp (a line of JSON a puzzle; APP=1 LEAN=1 plays only white against the written answers):
//   node scripts/red-queen/puzzles/heads.mjs --list > puzzles.txt
//   APP=1 LEAN=1 duo play puzzles.txt redfish/puzzle-taught.net <looks> <looks>.json [only.txt]     for 250, 1000, 4000, 16000
//   node scripts/red-queen/puzzles/heads.mjs 250.json 1000.json 4000.json 16000.json                a puzzle won at par twice running need not be played on
import {readFileSync, writeFileSync} from 'node:fs';
const {puzzles} = await import('../../../public/kit/red-queen/levels.js'), pkey = p => [p.start, p.goal, JSON.stringify(p.rise || []), p.king ? 'k' : '', p.n, p.rows].join('|');
if (process.argv[2] === '--list') console.log(puzzles.map((p, i) => [i + 1, p.chapter, p.king ? -1 : p.goal, p.king ? 1 : 0, p.start, ...(p.rise || []).flat()].join(' ')).join('\n'));
else {
  const by = puzzles.map(() => []), NEVER = 64000, V = {Q: 9, R: 5, B: 3, N: 3, '*': 1, '@': 1, q: 9, r: 5, b: 3, n: 3}, lost = p => [...p.start].reduce((s, t) => s + (V[t] || 0), 0) - 1 - p.worth;   // the points the stored answer leaves behind
  for (const f of process.argv.slice(2)) for (const l of readFileSync(f, 'utf8').split('\n')) if (l.trim()) {const r = JSON.parse(l), a = r.app; by[r.i - 1].push({looks: r.looks, won: !!a.won, par: !!a.won && a.pts === lost(puzzles[r.i - 1]) && a.moves === puzzles[r.i - 1].par})}
  const out = {}, n = {}; puzzles.forEach((p, i) => {const g = by[i].sort((x, y) => x.looks - y.looks); if (!g.length) throw new Error('not played: ' + (i + 1));
    let need = NEVER; for (let k = g.length - 1; k >= 0 && g[k].won; k--) need = g[k].looks; out[pkey(p)] = {need, par: g[g.length - 1].par}; n[need] = (n[need] || 0) + 1});
  writeFileSync(new URL('./heads.json', import.meta.url), JSON.stringify(out, null, 0).replaceAll('},"', '},\n"') + '\n'); console.log(n, 'at par', Object.values(out).filter(x => x.par).length);
}
