// White's best win in every puzzle, worked out again from the answers Red Fish already has written (fish/<set>.js), without
// solving black again: the most material, then the fewest moves (Marcos, 27 Dec, 025: "you are favoring moves over material.
// I rather and any chess player have more material than moves"). It is redfish.mjs's plan(), a minute for all of them.
//   node scripts/red-queen/puzzles/white.mjs k/N <out.json>       the k-th of N shares: every trade there is, [points, moves, line]
//   node scripts/red-queen/puzzles/white.mjs --write <out.json ...>   the first of each into levels.js (take, lose, worth, par, line)
import {readFileSync, writeFileSync} from 'node:fs';
const G = new URL('../../../public/kit/red-queen/', import.meta.url), at = f => new URL(f, G);
const {puzzles} = await import(at('levels.js')), {moves, apply, solved, lost, rise, turn, isSentry} = await import(at('engine.js')), {teach, best} = await import(at('redfish.js'));
const V = {Q: 9, R: 5, B: 3, N: 3, '*': 1, '@': 1, q: 9, r: 5, b: 3, n: 3}, pts = (b, white) => {let s = 0; for (const t of b) if (V[t] && isSentry(t) !== white) s += V[t]; return s};
const men = (b, white) => [...b].filter(t => V[t] && isSentry(t) !== white).length, [mode, ...files] = process.argv.slice(2);

if (mode === '--write') {
  const out = Object.assign({}, ...files.map(f => JSON.parse(readFileSync(f, 'utf8')))); let s = readFileSync(at('levels.js'), 'utf8'), n = 0;
  for (const p of puzzles) {
    const [worth, par, line] = out[p.start + p.goal][0]; if (worth === p.worth && par === p.par) continue;
    let b = p.start; teach(p, (await import(at(`fish/${p.chapter}.js`))).default[p.start]); best(p.start, p, 0); line.forEach(([f, t], k) => b = turn(b, f, t, p, k + 1));
    if (!solved(b, p) || line.length !== par) throw new Error('does not win: ' + p.start);
    const was = JSON.stringify(p), q = {...p, take: men(p.start, false) - men(b, false), lose: men(p.start, true) - men(b, true), worth, par, line};
    if (s.split(was).length !== 2) throw new Error('not found once: ' + p.start); s = s.replace(was, () => JSON.stringify(q)); n++;
  }
  writeFileSync(at('levels.js'), s); console.log(n, 'puzzles changed');
} else {
  const [part, N] = mode.split('/').map(Number), out = {};
  for (const [i, p] of puzzles.entries()) {
    if (i % N !== part) continue; teach(p, (await import(at(`fish/${p.chapter}.js`))).default[p.start]);
    const last = Math.max(0, ...(p.rise || []).map(r => r[1])), lvl = c => Math.min(c, last), had = Array.from({length: last + 1}, () => new Map()), nodes = [[p.start, 0]], ways = [], from = []; had[0].set(p.start, 0);
    for (let k = 0; k < nodes.length; k++) {const [b, c] = nodes[k], w = []; ways.push(w); from[k] ??= [];
      for (let f = 0; f < b.length; f++) {const t = b[f]; if (t === '.' || t === '#' || t === '_' || isSentry(t)) continue;
        for (const to of moves(b, p, f)) {let a = apply(b, f, to, p); if (solved(a, p)) {w.push([f, to, -1, pts(a, true) - 1 + pts(p.start, false) - pts(a, false)]); continue}
          if (last) a = rise(a, p, c + 1).b; if (lost(a)) continue; const l = lvl(c + 1), nb = best(a, p, l); if (nb == null || lost(nb)) continue;
          let j = had[l].get(nb); if (j === undefined) {j = nodes.length; had[l].set(nb, j); nodes.push([nb, l])} w.push([f, to, j, 0]); (from[j] ??= []).push(k)}}}
    // the fewest moves home with each haul, the richest first; a poorer one is kept only when it is quicker
    const table = [], hauls = [...new Set(ways.flatMap(w => w.filter(x => x[2] < 0).map(x => x[3])))].sort((a, b) => b - a);
    for (const h of hauls) {const v = new Array(nodes.length).fill(-1), q = []; ways.forEach((w, k) => {if (w.some(x => x[2] < 0 && x[3] === h)) {v[k] = 1; q.push(k)}});
      for (let z = 0; z < q.length; z++) for (const u of from[q[z]] || []) if (v[u] < 0) {v[u] = v[q[z]] + 1; q.push(u)}
      if (v[0] < 0 || table.length && v[0] >= table.at(-1)[1]) continue; const line = [];
      for (let k = 0; ;) {const w = v[k] === 1 ? ways[k].find(x => x[2] < 0 && x[3] === h) : ways[k].find(x => x[2] >= 0 && v[x[2]] === v[k] - 1); line.push([w[0], w[1]]); if (w[2] < 0) break; k = w[2]}
      table.push([h, v[0], line])}
    out[p.start + p.goal] = table;
  }
  writeFileSync(files[0], JSON.stringify(out));
}
