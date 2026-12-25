// Red Fish on the tall board: the engine is C++ made for the phone (scripts/red-queen/redfish/full) with what it learnt
// playing itself, both in fish/full.js. As it starts it solves every ending of three pieces, a little at a time; a
// reading of a finished game (review.js) waits for them, a move in a game does not. It runs in a worker
// (fish-worker.js), or on the page itself where a framed page is given no worker.
// ask({board, turn, quiet, past: [[board, turn]...], most, ms, level, fresh, whole})
//   answers {from, to, promo, score, depth, looked}; score is the side to move's, in hundredths of a pawn
import {wasm, net} from './fish/full.js';
// its levels as a player: how far it looks and how far off its eye is, in hundredths of a pawn; the last looks as far as
// its time allows. A reading names how many positions it may look at (most) and uses none of these
const LEVELS = [null, {depth: 1, blur: 420}, {depth: 3, blur: 220}, {depth: 6, blur: 90}, {deep: true}];
export async function engine() {
  let left = 1, nextSet = 0, solved;
  const ended = new Promise(r => {solved = r});
  const [w, n] = [wasm, net].map(x => Uint8Array.from(atob(x), c => c.charCodeAt(0)));
  const X = (await WebAssembly.instantiate(w, {env: {now: () => performance.now()}})).instance.exports, mem = X.memory;
  X.__wasm_call_ctors(); if (n.byteLength !== X.netSize()) throw new Error('full.js'); new Uint8Array(mem.buffer, X.netAt(), n.byteLength).set(n); X.ready();
  const some = () => {const t = performance.now(); while (left > 0 && performance.now() - t < 40) left = X.solve(nextSet++); if (left > 0) setTimeout(some, 5); else solved()}; setTimeout(some, 0);
  const say = s => {const u = new Uint8Array(mem.buffer, X.words(), 40); for (let i = 0; i < 36; i++) u[i] = s.charCodeAt(i); u[36] = 0};
  return {async ask(d) {
    if (d.whole) await ended; if (d.fresh) X.fresh_();
    if (!d.board) return {ready: true};
    X.unpast(); for (const [b, t] of d.past || []) {say(b); X.past(t)} say(d.board); X.set(d.turn, d.quiet);
    const l = d.most ? LEVELS[4] : LEVELS[d.level] || LEVELS[4];
    const score = l.deep ? X.think(60, d.ms || 1500, d.most || 0) : X.human(l.depth, l.blur, (Math.random() * 2 ** 32) >>> 0), m = X.move(), pr = '..NBRQ'[m >> 16];
    return {from: m & 255, to: m >> 8 & 255, promo: pr && pr !== '.' ? pr : '', score, depth: X.depth(), looked: X.looked()};
  }};
}
