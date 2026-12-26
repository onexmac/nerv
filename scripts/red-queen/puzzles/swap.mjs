// Puts new boards in the places of puzzles that leave (25 Dec: the twins, twins.mjs), each set and every other puzzle
// staying where it is. A new board keeps its place's name when it is of the same theme.
//   node scripts/red-queen/puzzles/swap.mjs <picks.json>     [{n: 204, theme, start, goal, take, lose, worth, par, line}, ...], n counting from 1
// Then Red Fish's answers (redfish.mjs --part with AGAIN=1 ONLY=<the places>, and redfish-write.mjs), twins.mjs, and a step
// in moved.js with -1 where a puzzle left, so nobody keeps stars for a board they have not played.
import {readFileSync, writeFileSync} from 'node:fs';
import {puzzles} from '../../../public/kit/red-queen/levels.js';
const file = new URL('../../../public/kit/red-queen/levels.js', import.meta.url), picks = JSON.parse(readFileSync(process.argv[2], 'utf8'));
let s = readFileSync(file, 'utf8');
for (const x of picks) {
  const p = puzzles[x.n - 1], was = JSON.stringify(p), name = x.theme === p.theme ? p.name : puzzles.find(q => q.theme === x.theme)?.name;
  if (!name) throw new Error('no name for ' + x.theme); if (s.split(was).length !== 2) throw new Error('not found once: ' + x.n);
  const {n, rows, hero, forward, chapter} = p, q = {n, rows, hero, forward, name, theme: x.theme, chapter, goal: x.goal, ...(x.king ? {king: true} : {}), start: x.start, ...(x.rise ? {rise: x.rise} : {}), take: x.take, lose: x.lose, worth: x.worth, par: x.par, fewest: x.par, forced: x.par, line: x.line};
  s = s.replace(was, () => JSON.stringify(q));
}
writeFileSync(file, s); console.log(picks.length, 'puzzles replaced');
