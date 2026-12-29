// The rulebook's Wall Street Ram, from the engines' own games (openings-used.txt.gz), and the Amsterdam.
// Marcos, 24 Dec, of the front the engines build when nobody hands them a book (a5, b4, c4, often d4): "That one is the
// one that has to be named Wall Street ram not the other one which looks more like a Amsterdam (side hustle)". So 1. a4
// alone, the old Wall Street Ram, is the Amsterdam, and the Ram is the pawns up side by side behind it.
//   node scripts/red-queen/redfish/full/ram.mjs      (rewrites public/kit/red-queen/openings-data.js)
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), app = path.join(here, '../../../../public/kit/red-queen');
const {initial, legal, play} = await import(path.join(app, 'tall-rules.js')); const {note} = await import(path.join(app, 'review.js'));
const file = path.join(app, 'openings-data.js'), src = fs.readFileSync(file, 'utf8'), D = JSON.parse(src.slice(src.indexOf('export default') + 14).replace(/;?\s*$/, ''));
const sq = i => 'abcd'[i % 4] + (9 - Math.floor(i / 4)), pawns = b => new Set([...b].map((c, i) => c === 'P' ? sq(i) : '').filter(Boolean));
const G = zlib.gunzipSync(fs.readFileSync(path.join(here, 'openings-used.txt.gz'))).toString().trim().split('\n').map(l => {const [h, mv] = l.split(' | '), f = h.split(' '); return {white: +f[1], p12: f[4], san: mv.split(' ')}})
  .filter(g => {const p = pawns(g.p12); return p.has('a5') && p.has('b4') && p.has('c4')});
const tally = gs => ({n: gs.length, w: gs.filter(g => g.white === 1).length, d: gs.filter(g => g.white === .5).length, b: gs.filter(g => g.white === 0).length, agents: 0});
const most = xs => {const c = new Map(); for (const x of xs) c.set(x, (c.get(x) || 0) + 1); return [...c].sort((a, b) => b[1] - a[1])[0][0]};
const line = sans => {let S = initial(); return sans.map(san => {const m = legal(S).find(x => note(S, x).replace(/[+#]/g, '') === san); S = play(S, m); return {san, from: m.from, to: m.to, b: S.b}})};
const NAMES = {b6: 'Dancing Queen', Na7: "Karpov's Corner Defense", a7: "Rook's Step Variation", c7: 'Half Gate Variation', d6: 'Wedge Defense', c6: 'Counter-Gate Defense'};
const vars = Object.entries(NAMES).map(([reply, name]) => {const gs = G.filter(g => g.san[1] === reply); if (!gs.length) return null;
  const eight = most(gs.map(g => g.san.slice(0, 8).join(' '))), twelve = most(gs.filter(g => g.san.slice(0, 8).join(' ') === eight).map(g => g.san.join(' ')));
  return {name, ...tally(gs), line: line(twelve.split(' '))}}).filter(Boolean).sort((a, b) => b.n - a.n).slice(0, 4);
const ram = {name: 'Wall Street Ram', about: "The pawns charge side by side behind the rook's pawn, the red queen stepping in behind them: a bull's opening", ...tally(G), vars};
const OLD = "The rook's pawn charges";   // the old entry's words: what tells 1. a4's page from the Ram's on a second run
for (const o of D.openings) if (o.name === 'Wall Street Ram' && o.about.startsWith(OLD)) {o.name = 'Amsterdam'; o.about = "The rook's pawn two steps, off on the wing: a side hustle"}
for (const d of D.defenses) for (const v of d.vars) if (v.name === 'against Wall Street Ram') v.name = 'against the Amsterdam';
D.openings = D.openings.filter(o => o.name !== 'Wall Street Ram'); D.openings.push(ram);
fs.writeFileSync(file, "// Red Chess openings (eva02), from the arena's games: its agents' and its engine's self-play. The Wall Street Ram is from the\n// engines' night match (scripts/red-queen/redfish/full/ram.mjs); 1. a4 alone is the Amsterdam (Marcos, 24 Dec)\nexport default " + JSON.stringify(D) + '\n');
console.log('Wall Street Ram', JSON.stringify({...ram, vars: ram.vars.map(v => ({...v, line: v.line.map(m => m.san).join(' ')}))}));
console.log(D.openings.map(o => o.name + ' ' + o.n).join(' | '));
