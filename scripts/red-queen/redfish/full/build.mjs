// Red Fish's full-board engine for the phone.  node scripts/red-queen/redfish/full/build.mjs <folder> <packed net>
// WIDE=64 BLIND=1 for a network taught blind (pieces on squares only: no eyes(), SEARCH.md)
// WIDE=512 OPT=4731965 for the player that won the night match (fish512.raw packed), what the review reads with
// writes <folder>/full.js, both in one script (the app would have it in public/kit/red-queen/fish; not in it yet). The net is train.cpp's pack; without one the net it has
// stays. Needs clang with its WebAssembly linker.
import {execFileSync} from 'node:child_process';
import {readFileSync, rmSync, writeFileSync} from 'node:fs';
const at = new URL('.', import.meta.url).pathname, to = process.argv[2].replace(/\/?$/, '/'), wide = process.env.WIDE || '256';
execFileSync('clang++', ['--target=wasm32', '-O3', '-std=c++20', '-nostdlib', '-fno-exceptions', '-fno-rtti', '-fno-threadsafe-statics', '-msimd128', '-mbulk-memory', '-fvisibility=hidden', `-DWIDE=${wide}`, ...(process.env.BLIND ? ['-DBLIND'] : []), ...(process.env.OPT ? [`-DPLAY_AS=${process.env.OPT}`] : []), '-w',
  '-Wl,--no-entry', '-Wl,--export-dynamic', '-Wl,--strip-all', '-Wl,-z,stack-size=2097152', '-Wl,--export=__wasm_call_ctors', at + 'wasm.cpp', '-o', to + 'full.wasm'], {stdio: 'inherit'});
const old = to + 'full.js', net = process.argv[3] ? readFileSync(process.argv[3]).toString('base64') : (await import(old)).net, wasm = readFileSync(to + 'full.wasm').toString('base64'); rmSync(to + 'full.wasm');
writeFileSync(old, `// Red Fish for the full board: its engine and what it learnt, made by scripts/red-queen/redfish/full/build.mjs. Do not edit by hand\nexport const wasm = '${wasm}';\nexport const net = '${net}';\n`);
console.log('full.js', readFileSync(old).length);
