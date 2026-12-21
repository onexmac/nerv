// Re-rate every puzzle fast (Marcos, 20 Dec: "Ok we re-rate it once we have all the puzzles. Let's try to design a more
// efficient (time) way to re-rate"). rank.mjs's two players, run three ways cheaper than one long rank.mjs:
//   only what changed: a play cache under each puzzle's board, goal and blocks and a hash of the rules, black, the solved
//     game and the players (rank.mjs's head says what). Nothing changed: nothing is played. One puzzle changed: one is
//     played. engine.js or black.js changed: everything is.
//   on every core: what is missing goes heaviest first to --jobs worker processes, the next puzzle to whichever is free.
//   a leaner solved game (solve-lean.mjs, the same game node for node; --check proves it), where 97% of the time went.
// Then one rank.mjs pass scores the lot from the cache (the score's scale is fitted on every puzzle at once).
// node scripts/red-queen/puzzles/rerate.mjs [--jobs 4] [--cache file] [--out dir] [--levels path] [rank.mjs's options]
// node scripts/red-queen/puzzles/rerate.mjs --check [0-219]   solve-lean.mjs against solve.mjs on those puzzles
import {fork, spawnSync} from 'node:child_process';
import {cpus, tmpdir} from 'node:os';
import {writeFileSync, mkdtempSync, rmSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';

const RANK = fileURLToPath(new URL('./rank.mjs', import.meta.url));
const argv = process.argv.slice(2), arg = (k, d) => {const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1]};
const JOBS = +arg('jobs', cpus().length), NODE = ['--max-semi-space-size=64'];   // a bigger young heap: the solved game allocates a lot
const pass = []; for (let k = 0; k < argv.length; k++) {if (argv[k] === '--jobs') {k++; continue} if (argv[k] !== '--check') pass.push(argv[k])}
const T0 = Date.now(), secs = () => ((Date.now() - T0) / 1000).toFixed(1);

if (argv.includes('--check')) {
  const {solve, narrowness} = await import('./solve.mjs'), {solveLean} = await import('./solve-lean.mjs');
  const levels = arg('levels', fileURLToPath(new URL('../../../public/kit/red-queen/levels.js', import.meta.url)));
  const {puzzles} = await import(pathToFileURL(levels).href);
  const [a, z] = (argv[argv.indexOf('--check') + 1]?.match(/^\d+(-\d+)?$/) ? argv[argv.indexOf('--check') + 1] : `0-${puzzles.length - 1}`).split('-').map(Number);
  let bad = 0, ta = 0, tb = 0;
  for (let i = a; i <= (z ?? a); i++) {
    const p = puzzles[i]; let t = Date.now(); const B = solveLean(p.start, p, 4e5); tb += Date.now() - t; t = Date.now(); const A = solve(p.start, p, 4e5); ta += Date.now() - t;
    let ok = A.N === B.N && A.forced === B.forced && !!A.overflow === !!B.overflow;
    for (let k = 0; ok && !A.overflow && k < A.N; k++) ok = A.dist[k] === B.dist[k] && B.at(...A.nodes[k]) === k && JSON.stringify(A.succ[k]) === JSON.stringify(B.succ[k]);
    ok &&= A.overflow || narrowness(A).nar === narrowness(B).nar;
    if (!ok) {bad++; console.log(`#${i + 1} ${p.name}: differs`)}
  }
  console.log(`${(z ?? a) - a + 1} puzzles, ${bad} differ; solve ${(ta / 1000).toFixed(1)} s, lean ${(tb / 1000).toFixed(1)} s`);
  process.exit(bad ? 1 : 0);
}

// what the cache lacks
const plan = spawnSync(process.execPath, [RANK, ...pass, '--plan'], {encoding: 'utf8', maxBuffer: 1 << 26});
if (plan.status) {process.stderr.write(plan.stderr); process.exit(1)}
const {hash, todo} = JSON.parse(plan.stdout.trim().split('\n').pop());
process.stderr.write(`rerate: rules and players ${hash}; ${todo.length} puzzles to play on ${Math.min(JOBS, todo.length)} cores\n`);

// play it, the next puzzle to whichever worker is free
const rows = [];
if (todo.length) {
  let next = 0;
  await Promise.all(Array.from({length: Math.min(JOBS, todo.length)}, () => new Promise((done, fail) => {
    const w = fork(RANK, [...pass, '--worker'], {execArgv: NODE, stdio: ['ignore', 'inherit', 'inherit', 'ipc']});
    const feed = () => next < todo.length ? w.send({i: todo[next++]}) : w.send({stop: true});
    w.on('message', m => {if (m.row) {if (m.row.hash !== hash) fail(new Error('worker hash differs')); rows.push(m.row)} feed()});
    w.on('exit', c => c ? fail(new Error('worker exit ' + c)) : done());
  })));
  process.stderr.write(`rerate: played ${rows.length} in ${secs()} s\n`);
}

// score the lot (and keep the new rows in the cache)
const dir = mkdtempSync(tmpdir() + '/rerate-'), file = dir + '/rows.json';
writeFileSync(file, JSON.stringify({rows}));
const fin = spawnSync(process.execPath, [...NODE, RANK, ...pass, '--rows', file], {stdio: 'inherit'});
rmSync(dir, {recursive: true, force: true});
process.stderr.write(`rerate: ${secs()} s in all\n`);
process.exit(fin.status ?? 1);
