// Red Chess, two players on the tall tray (Marcos, 19 Dec; named so then: "no longer tall chess"): "Puzzles don't show all at the same time ... then a line cut and then an
// 8x4 board as puzzle icon (that means horizontal), when tapped the board transforms and 3d rotate it on its horizontal
// form. The board will have a time (game can be 1:00 5:00 or 10:00) ... Pause icon as button on the left of the clock
// and to its left a menu icon to main ... player moves piece and then taps the clock ... once press the board comes down
// and rotates the angle of it as it does so the same ui appears but inverted from above (it's intended for two players
// to play on the same phone)".
// One phone flat on a table between two players: white sits at its foot, black at its head. The tray never turns (its
// ledge is white's side); on the hand-off the view turns to the other player's side, every piece turning about its own
// foot to stand toward them, and the bar goes out at one end and comes in, upside down, at the other.
// The rules: tall-rules.js. The pieces are the game's sprites on the tall render (scene3d's 3D pieces come next).
import {W, H, initial, legal, play, result, white, black, kingOf, reach, attacked, sq} from './tall-rules.js';
import * as rec from './chesslog.js';
import {read, MARKS, STOPS} from './review.js';
import tall from './tall/tall.js';
import * as snd from './sound.js';
import {haptic} from './haptic.js';
import {t, tt, words} from './lang.js';
import {wide as lying, off as offTo, onFlip} from './flip.js';
import {duels, set as duelSet, refusal, answer, reply} from './duel-lessons.js';
import {sets} from './lessons.js';

const $ = id => document.getElementById(id);
const rs = $('rs'), duel = $('duel'), stage = $('dStage'), shell = $('dShell'), boardEl = $('dBoard'), men = $('dMen');
const bars = {w: $('dBarW'), b: $('dBarB')};
let lz = null;   // a lesson on the tray (below), or none: the game
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
for (const [k, v] of Object.entries(tall.css)) stage.style.setProperty('--' + k, v);

// ---------- the pieces' pictures: the white red queen scarlet, black's garnet; a king is his pawn, crowned ----------
const ART = {P: 'p', R: 'r', N: 'n', B: 'b', Q: 'red-q-light', K: 'p', p: 'black-p', r: 'black-r', n: 'black-n', b: 'black-b', q: 'black-red-q', k: 'black-p'};
const NAME = {P: 'pawn', R: 'rook', N: 'knight', B: 'bishop', Q: 'red queen', K: 'king'};
for (const k of new Set(Object.values(ART))) {new Image().src = `pieces/${k}-front.webp`; new Image().src = `shadows/${k}.webp`}
const pic = (el, p) => {
  el.querySelector('.figure img').src = `pieces/${ART[p]}-front.webp`; el.querySelector('.shade img').src = `shadows/${ART[p]}.webp`;
  el.classList.toggle('king', p === 'K' || p === 'k'); el.dataset.p = p;
};

// ---------- the squares: 4 by 9, rank 1 on the ledge; each wears its name as the puzzles' squares do ----------
const cells = [];
for (let i = 0; i < W * H; i++) {
  const c = document.createElement('button'), r = (i / W) | 0, f = i % W;
  c.type = 'button'; c.className = 'cell' + (r === H - 1 ? ' ledge' : ''); c.dataset.i = i;
  c.innerHTML = `<span class="coord${(f + r) % 2 ? ' on-dark' : ''}" aria-hidden="true">${'abcd'[f]}${H - r}</span>`;
  boardEl.append(c); cells.push(c);
}
boardEl.style.gridTemplateColumns = `repeat(${W},minmax(0,1fr))`; boardEl.style.gridTemplateRows = `repeat(${H},minmax(0,1fr))`;

// ---------- the game ----------
let S, ids, els, nextId, sel, moved, mover, started, ready, paused, over, busy, clocks, base = 5, inc = 3, lastTick = 0, nudgeT = 0, view = 0, asking = false, promo = null, mateT = [], offer = null, handT = 0, movedT = 0;
function fresh() {
  rvEnd(); game = []; game0 = null;
  S = initial(); ids = Array(W * H).fill(0); els = new Map(); nextId = 1; dropLost(); men.textContent = '';
  if (window.RQ_DUEL) S = {...S, b: window.RQ_DUEL, seen: {[window.RQ_DUEL + 'w']: 1}};   // a test's position
  for (const x of mateT) clearTimeout(x); mateT = []; for (const c of cells) c.classList.remove('threatened', 'grow', 'watcher');
  sel = -1; moved = false; mover = 'w'; started = false; ready = false; paused = false; over = null; busy = false; asking = false; promo = null; offer = null;
  clocks = {w: base * 60e3, b: base * 60e3};
  rec.begin(S.b, null);
  [...S.b].forEach((p, i) => {if (p !== '.') ids[i] = spawn(p, i)});
  game0 = {S, ids: ids.slice()};
  duel.classList.remove('paused', 'ended'); for (const b of Object.values(bars)) b.classList.remove('times', 'ask', 'end', 'draw', 'nudge', 'picking');
  // the game comes in with white's clock already the picker (Marcos, 20 Dec: "Clock starts with the picker open, not on tap")
  for (const x of bars.w.querySelectorAll('.d-pk [data-m]')) x.setAttribute('aria-pressed', 'false');
  bars.w.classList.add('picking');
  marks(); paintClocks(true);
}
function spawn(p, i, id = nextId++) {
  const el = document.createElement('span');
  el.className = 'dp'; el.innerHTML = '<span class="shade"><img alt="" draggable="false"></span><span class="figure"><img alt="" draggable="false"><i class="crown"></i></span>';
  pic(el, p); place(el, i); men.append(el); els.set(id, el); return id;
}
// where a piece stands; the nearer row covers the farther, as seen from the side whose view it is
function place(el, i) {
  const r = (i / W) | 0; el.style.setProperty('--c', i % W); el.style.setProperty('--r', r); el.dataset.i = i;
  el.style.zIndex = view < .5 ? 2 + r : 2 + H - r;
}
const restack = () => {for (const el of els.values()) place(el, +el.dataset.i)};
const mine = i => S.b[i] !== '.' && (mover === 'w' ? white(S.b[i]) : black(S.b[i]));
const canTouch = () => !over && !busy && !paused && !asking && !promo && !moved && !duel.classList.contains('flipping') && duel.classList.contains('live');
function marks() {
  if (rv) {rvMarks(); return}
  const to = sel >= 0 ? legal(S, sel) : [];
  cells.forEach((c, i) => {
    c.classList.toggle('selected', i === sel);
    const m = to.find(x => x.to === i); c.classList.toggle('legal', !!m); c.classList.toggle('take', !!m && S.b[i] !== '.');
    c.setAttribute('aria-label', `${'abcd'[i % W]}${H - ((i / W) | 0)}${S.b[i] === '.' ? '' : ', ' + (white(S.b[i]) ? 'white ' : 'black ') + NAME[S.b[i].toUpperCase()]}`);
  });
}

// ---------- touch: a tap picks a piece up and a tap sets it down, or it is carried ----------
let g = null;
const cellAt = (x, y) => {const e = document.elementFromPoint(x, y)?.closest?.('.cell'); return e && boardEl.contains(e) ? +e.dataset.i : -1};
boardEl.addEventListener('pointerdown', e => {
  if (e.button > 0 || g) return;
  const c = e.target.closest('.cell'); if (!c) return;
  const i = +c.dataset.i;
  // before the clock is tapped the game hasn't begun (Marcos, 20 Dec: "the timer starts the game, touching the pieces
  // before the timer makes them ripple shake"): the clock flashes and the pieces ripple from the touch
  if (!started && !over && !busy && !asking && duel.classList.contains('live')) {flash(ready ? 'b' : 'w'); wave(i); return}
  if (!canTouch()) {if (moved && !over && !promo && !busy && !paused && !asking) {flash(); nudge(true); if (S.b[i] !== '.') wave(i)} return}
  if (S.b[i] !== '.' && !mine(i) && sel < 0) {wave(i); haptic([6, 40, 6]); return}
  if (mine(i)) {g = {from: i, x0: e.clientX, y0: e.clientY, id: e.pointerId, el: els.get(ids[i])}; boardEl.setPointerCapture?.(e.pointerId)}
  else if (sel >= 0) g = {tapTo: i, id: e.pointerId};
});
boardEl.addEventListener('pointermove', e => {
  if (!g || e.pointerId !== g.id || g.tapTo != null) return;
  const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
  if (!g.held) {
    if (Math.hypot(dx, dy) < 8) return;
    g.held = true; sel = g.from; marks(); g.el.classList.add('held'); haptic(6); snd.pick?.();
  }
  g.el.style.setProperty('--dx', dx + 'px'); g.el.style.setProperty('--dy', dy - 12 + 'px');
  const over = cellAt(e.clientX, e.clientY);
  if (over !== g.over) {cells[g.over]?.classList.remove('over'); g.over = over; if (over >= 0 && legal(S, g.from).some(m => m.to === over)) cells[over].classList.add('over')}
});
function up(e) {
  if (!g || e.pointerId !== g.id) return;
  const s = g; g = null; cells[s.over]?.classList.remove('over');
  if (s.tapTo != null) {const m = legal(S, sel).filter(m => m.to === s.tapTo); if (m.length) go(m); else {sel = -1; marks()} return}
  if (!s.held) {sel = sel === s.from ? -1 : s.from; marks(); haptic(6); snd.key('tap'); if (lz && sel >= 0) advance({selected: sel}); return}
  const to = e.type === 'pointercancel' ? -1 : cellAt(e.clientX, e.clientY), m = legal(S, s.from).filter(m => m.to === to);
  s.el.classList.remove('held');
  if (m.length) go(m, true);
  else {s.el.style.setProperty('--dx', '0px'); s.el.style.setProperty('--dy', '0px'); sel = -1; marks(); snd.back?.()}
}
boardEl.addEventListener('pointerup', up); boardEl.addEventListener('pointercancel', up);
boardEl.addEventListener('contextmenu', e => e.preventDefault());
// every touch in a game goes to its record (chesslog.js): where, on what, whose turn and how far the board had turned
{const what = e => {const x = e.target.closest?.('[data-act],.d-clock,.d-pause,.d-menu,.d-pick,[data-m],.cell'); if (!x) return 'other';
   return x.dataset.act || (x.classList.contains('cell') ? 'square' : x.classList.contains('d-pick') ? 'pick:' + x.dataset.p : x.dataset.m ? 'time:' + x.dataset.m : x.className.split(' ')[0].replace('d-', ''))};
 const log = kind => e => {if (lz || !rec.on() || duel.hidden) return; const c = kind === 'd' ? e.target.closest?.('.cell') : null;
   rec.tap(kind, e.clientX, e.clientY, what(e), c && boardEl.contains(c) ? sq(+c.dataset.i) : kind === 'u' ? (i => i < 0 ? '' : sq(i))(cellAt(e.clientX, e.clientY)) : '', mover, view)};
 duel.addEventListener('pointerdown', log('d'), true); duel.addEventListener('pointerup', log('u'), true)}

// a move: a pawn reaching its last rank asks first which of its side's lost pieces it becomes
function go(ms, carried = false) {
  const m = ms[0];
  // in a lesson the frame may turn the move down: the piece goes back, shakes, and the card says why
  const no = lz && refusal(frame(), S, m.from, m.to);
  if (no) {const el = els.get(ids[m.from]); el.style.setProperty('--dx', '0px'); el.style.setProperty('--dy', '0px'); sel = -1; marks(); refuse(no, m.from); return}
  if (ms.length > 1 || m.promo && S.b[m.from].toUpperCase() === 'P') {
    const el = els.get(ids[m.from]); place(el, m.to); el.style.setProperty('--dx', '0px'); el.style.setProperty('--dy', '0px');
    sel = -1; marks(); snd.down(false, 0, S.b[m.from]); haptic(8);
    promo = {ms, el}; setTimeout(() => layLost(ms), 340);
    return;
  }
  commit(m);
}
function commit(m, picked = false) {
  const el = els.get(ids[m.from]), took = ids[m.to], piece = S.b[m.from], lost = S.b[m.to];
  snd.table(S.b); S = play(S, m);
  if (!lz) game.push({m, S});
  if (!lz) {movedT = performance.now(); rec.move({ply: S.ply, side: mover, piece, from: sq(m.from), to: sq(m.to), took: S.took || undefined, promo: m.promo || undefined,
    kinged: S.kinged.length ? S.kinged.map(sq) : undefined, think: Math.round(movedT - handT), clocks: {w: Math.round(clocks.w), b: Math.round(clocks.b)}, board: S.b})}
  if (lz) cells[m.to].classList.remove('watcher');
  if (took) {const v = els.get(took); els.delete(took); knock(v, m.from, m.to)}
  ids[m.to] = ids[m.from]; ids[m.from] = 0;
  el.style.setProperty('--dx', '0px'); el.style.setProperty('--dy', '0px'); place(el, m.to);
  sel = -1; moved = true; marks(); sing(S.b, mover, piece); if (took) snd.kick(.05, lost, true); snd.table(S.b); haptic(8);
  // a crowning, on the square: the promoted pawn as the piece picked, the king reaching his rank as the red queen, a
  // last pawn as a king; each as the red queen comes in the puzzles, a spin into a blur and out of it
  if (m.promo) crown(el, m.promo, picked ? 0 : 360);
  for (const i of S.kinged) crown(els.get(ids[i]), S.b[i], 360);
  if (lz) {if (!lz.black) lessonAfter(m, picked); paintClocks(true); return}
  clearTimeout(nudgeT); nudgeT = setTimeout(() => nudge(true), 2000);   // moved, and the clock not tapped: it flashes
  paintClocks(true);
  const r = result(S); if (r) setTimeout(() => end(r), m.promo || S.kinged.length ? 1500 : 420);
  else if (started) turnTo(mover === 'w' ? 'b' : 'w', true);
}
// a taken piece is knocked off the way its taker came, tumbling out past the rail and brushing what stands in its way, as
// on the puzzles' board (scene3d thrown); with no 3D board it fades where it stands. The taker
// slides at one even ease while it does (.taker), so the two meet and part without a jerk
function knock(v, from, to) {
  const flies = document.documentElement.classList.contains('duel3d');
  if (!flies) {v.classList.add('eaten'); setTimeout(() => v.remove(), 420); return}
  v.style.setProperty('--kx', to % W - from % W); v.style.setProperty('--kz', ((to / W) | 0) - ((from / W) | 0)); v.classList.add('kicked');
  setTimeout(() => v.remove(), 1400);
  const el = els.get(ids[from]); if (el) {el.classList.add('taker'); setTimeout(() => el.classList.remove('taker'), 420)}
}
// the side that lost lays its pieces down one after another, each its own way, as the puzzles' do (game.js layDown)
function layDown(side) {
  let t = 0;
  [...S.b].forEach((q, i) => {
    if (q === '.' || !(side === 'w' ? white(q) : black(q))) return;
    const el = els.get(ids[i]), S0 = S; if (!el) return;
    mateT.push(setTimeout(() => {if (S !== S0 || !el.isConnected) return; el.style.setProperty('--fall', fallDir(i) + 'deg'); el.classList.add('resign')}, t));
    t += 110;
  });
}
function crown(el, p, delay = 0) {
  if (!el) return;
  setTimeout(() => {
    el.classList.remove('promoting'); void el.offsetWidth; el.classList.add('promoting'); snd.promote(.7);
    const fig = el.querySelector('.figure'); let swapped = false;
    // the new piece takes the old one's place at the height of the spin, read off the spin itself (the puzzles' lesson)
    const watch = () => {if (swapped || !el.isConnected) return; if ((parseFloat(getComputedStyle(fig).getPropertyValue('--spin')) || 0) >= 2.4) {swapped = true; pic(el, p)} else requestAnimationFrame(watch)};
    requestAnimationFrame(watch);
    const done = e => {if (e.animationName !== 'promote') return; fig.removeEventListener('animationend', done); if (!swapped) pic(el, p); el.classList.remove('promoting')};
    fig.addEventListener('animationend', done);
  }, delay);
}

// ---------- a pawn on its last rank: its side's lost pieces lie on the table past the board's far edge, the enemy's side,
// all fallen (Marcos, 23 Dec: "on pawn promotion the pieces have to be above the board (on enemy side and all fallen,
// when picked they hop and fade in a blurry spin like pawn to queen animation and blurry spin fade into place"). Each is
// a piece as the ones on the board are, laid by the 3D board (scene3d's lieOf) a row and a bit beyond the edge; the one
// picked stands up as it hops and spins into a blur, gone at its height, as the pawn spins into it ----------
// The board goes down to near the middle of the screen, and they lie in the middle of the room it leaves (Marcos, 23
// Dec: "Make more room, board should go down nearly at the middle")
const LOST_GAP = 1.24, EDGE_AT = .48;   // squares, one piece to the next; the board's edge, of the screen from the far end
function layLost(ms, again = false) {
  if (!promo || promo.ms !== ms) return;   // left, or out of time, in between
  dropLost();
  const kinds = [...new Set(ms.map(m => m.promo))], w = mover === 'w';
  // the room: from the other's clock (a lesson's card) to the frame's edge once the board is down
  const b = boardEl.getBoundingClientRect(), row = b.height / H, frame = .5 * row, d = duel.getBoundingClientRect(), f = (lz ? sayEl.parentElement : bars[w ? 'b' : 'w']).getBoundingClientRect();
  // on its side nothing stands over the board: the clocks are in the column beside it
  const top = lying() ? 8 : Math.max(8, w ? f.bottom - d.top : d.bottom - f.top), edge = w ? b.top - d.top : d.bottom - b.bottom;
  const to = Math.max(edge, d.height * EDGE_AT, top + 2.3 * row), at = Math.min((to - top - frame) / 2 + frame, 2.05 * row) / row;
  duel.style.setProperty('--push', to - edge + 'px');
  promo.lost = kinds.map((p, k) => {
    const el = document.createElement('button'), off = k - (kinds.length - 1) / 2;
    el.type = 'button'; el.className = 'dp d-pick'; el.setAttribute('aria-label', t(NAME[p.toUpperCase()]));
    el.innerHTML = '<span class="shade"><img alt="" draggable="false"></span><span class="figure"><img alt="" draggable="false"></span>';
    pic(el, p); el.style.setProperty('--c', (W - 1) / 2 + off * LOST_GAP); el.style.setProperty('--r', w ? -at - .5 : H + at - .5);
    el.dataset.lie = (w ? -90 : 90) + (k % 2 ? 1 : -1) * (42 + k * 3);   // heads away from the player, fallen this way and that
    men.append(el); return el;
  });
  duel.dataset.mover = mover; void men.offsetWidth; duel.classList.add('promo'); if (!again) {haptic(8); snd.key('open')} showLost(top + .3 * row, Math.min(1.2 * row, to - top - at * row - .35 * row), w);
}
// how much of each lost piece shows, by where the slide has it: nothing until it comes out from under what stands over the
// board (the clock, a lesson's card), whole about a square further on, before it stops; going back, the same the other way
let lostRun = 0;
function showLost(top, room, w) {
  const id = ++lostRun, step = () => {
    const all = [...men.querySelectorAll('.d-pick')]; if (id !== lostRun || !all.length) return;
    const d = duel.getBoundingClientRect();
    for (const el of all) {
      const r = el.getBoundingClientRect(), y = (r.top + r.bottom) / 2, u = Math.max(0, Math.min(1, ((w ? y - d.top : d.bottom - y) - top) / room));
      el.style.opacity = u * u * (3 - 2 * u);
    }
    requestAnimationFrame(step);
  };
  step();
}
const dropLost = () => {lostRun++; for (const x of men.querySelectorAll('.d-pick')) x.remove(); duel.classList.remove('promo')};
// the board going back up takes them along, out of view, and then they are gone
const SLIDE = 1250;
function closeLost() {const id = lostRun; duel.classList.remove('promo'); setTimeout(() => {if (id === lostRun) dropLost()}, reduce.matches ? 0 : SLIDE)}
men.addEventListener('click', e => {
  const k = e.target.closest('.d-pick'); if (!k || !promo?.lost || promo.picked || paused || asking || over) return;
  const me = promo, m = me.ms.find(x => x.promo === k.dataset.p); me.picked = true;
  k.classList.add('chosen'); for (const x of me.lost) if (x !== k) x.classList.add('left');
  haptic(10); snd.key('on');
  // it is at its height and going when the pawn starts its own spin, so one runs into the other
  setTimeout(() => {if (promo !== me) return; promo = null; commit(m, true)}, reduce.matches ? 0 : 430);
  // the board goes back once she is in place, coming down out of the spin
  setTimeout(() => {if (!promo) {closeLost(); snd.key('close')}}, reduce.matches ? 200 : 1400);
});

// ---------- the clocks ----------
const fmt = ms => {
  ms = Math.max(0, ms); if (ms < 10e3) return `0:0${Math.floor(ms / 1000)}.${Math.floor(ms % 1000 / 100)}`;
  const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
let shownT = '';
function paintClocks(all = false) {
  // in a lesson the clock is no clock: its face says whose move it is, and once the lesson is learnt it is the key on
  if (lz) {
    const dt = bars.w.querySelector('.d-t');
    dt.textContent = lz.failed ? t('Retry') : lz.done ? (lz.last ? tt('Puzzle 001', 'Problema 001') : t('Next')) : mover === 'w' ? t('White to move') : t('Black to move');
    dt.classList.add('words'); bars.w.classList.toggle('on', lz.done || lz.failed); bars.w.classList.toggle('fail', lz.failed); bars.w.classList.remove('low'); duel.classList.remove('idle'); return;
  }
  const key = [Math.ceil(clocks.w / 100), Math.ceil(clocks.b / 100), mover, moved, paused, started, ready, over].join();
  if (!all && key === shownT) return; shownT = key;
  for (const [side, bar] of Object.entries(bars)) {
    const other = side === 'w' ? 'b' : 'w';
    // before the start, once a time is picked, the clock says what comes next in big letters where its own time goes,
    // the other's time small beside it, and nothing under (Marcos, 20 Dec: "once selected it says in big letters wait
    // to start instead of owns clock, and black time small (no under message never), on the other side same thing
    // white clock small and big letters saying start clock")
    // (and while white picks, black's reads Waiting: Marcos, 20 Dec: "While white picks above it say waiting")
    const words = started || over ? '' : side === 'b' ? (ready ? t('Start clock') : t('Waiting')) : ready ? t('Wait to start') : '';
    const dt = bar.querySelector('.d-t'); dt.textContent = words || fmt(clocks[side]); dt.classList.toggle('words', !!words);
    bar.querySelector('.d-ot').textContent = fmt(clocks[other]);
    bar.classList.toggle('low', started && clocks[side] < 10e3);
  }
  duel.classList.toggle('idle', !started);
  for (const [side, bar] of Object.entries(bars)) bar.classList.toggle('on', started && !paused && !over && side === mover);
}
function tick(now) {
  requestAnimationFrame(tick);
  if (duel.hidden) return;
  const dt = now - lastTick; lastTick = now;
  if (lz) return;   // a lesson has no clock
  // nor does it run while the loading screen is up, over a game coming back to a board built again
  if (started && !paused && !over && !asking && dt > 0 && document.documentElement.classList.contains('rq-in')) {
    clocks[mover] -= dt;
    if (clocks[mover] <= 0) {clocks[mover] = 0; paintClocks(true); end({win: mover === 'w' ? 'b' : 'w', why: 'time'}); return}
  }
  paintClocks();
}
requestAnimationFrame(t0 => {lastTick = t0; tick(t0)});
// one piece rocks on its foot, `at` ms from now, `a` hard
function rock(el, at, a) {
  el.dataset.shake = performance.now() + at; el.dataset.amp = a;
  // without the 3D board, the sprite rocks the same way
  el.classList.remove('shake'); el.style.setProperty('--sd', at + 'ms'); el.style.setProperty('--sa', a); void el.offsetWidth; el.classList.add('shake');
}
// a piece touched when it can't be moved shakes, and the shake runs out from it to its neighbours as a ripple, nearest
// first, as far as four squares away, fainter as it goes (Marcos, 20 Dec: "If player tries to grab a piece the timer
// flashes and the pieces shake (the shake happens like a wave starting from the one player touched and then it propagates
// to the closest one to its square up to four squares)")
function wave(from) {
  const fr = (from / W) | 0, fc = from % W;
  for (const [id, el] of els) {
    // rings round the touch, as on water: each square reached by its distance, 130 ms a square (Marcos, 20 Dec: "too
    // fast so it doesn't look like a wave of shakes that spread")
    const i = +el.dataset.i, d = Math.hypot(((i / W) | 0) - fr, i % W - fc);
    if (d > 4.3) continue;
    // the touched piece shakes hardest, each square out a little over half the one before, the wave a touch slower
    // (Marcos, 20 Dec: "the touched piece shakes more than the outer pieces and cascade them a tad more")
    const at = Math.round(d * 165), a = (d < .5 ? 1.5 : Math.pow(.55, d)).toFixed(2);   // each square out, a little over half the force (Marcos, 20 Dec: "less force on the shake the farther from the center")
    rock(el, at, a);
  }
  snd.key?.('nope');
}
// the running clock flashes once: it is what the hand should go to
function flash(side = mover) {const k = bars[side]?.querySelector('.d-clock'); if (!k) return; k.classList.remove('flash'); void k.offsetWidth; k.classList.add('flash'); k.addEventListener('animationend', () => k.classList.remove('flash'), {once: true}); haptic([8, 50, 8])}
function nudge(on) {for (const b of Object.values(bars)) b.classList.toggle('nudge', on && moved && !over && b.dataset.side === mover)}

// the clock key: done with the move, hand the phone's other end the game; before the game a long press sets the time
for (const [side, bar] of Object.entries(bars)) {
  const clock = bar.querySelector('.d-clock');
  clock.addEventListener('contextmenu', e => e.preventDefault());
  clock.addEventListener('click', e => {
    if (lz) {
      if (side !== 'w' || busy) return;
      if (lz.failed) {haptic(12); snd.key('open'); lessonStart(lz.n, true); return}
      if (lz.done) {haptic(12); snd.key('open'); lessonNext(); return}
      clock.classList.remove('nope'); void clock.offsetWidth; clock.classList.add('nope'); haptic([8, 60, 8]); return;
    }
    // before the game, as over a real board: white's clock is the time picker itself, its face turned into the three
    // times (Marcos, 20 Dec: "The time picker is the clock screen itself not a separate entity"); once one is picked,
    // black's clock starts white's time
    if (!started && !over && !busy) {
      if (side === 'w') {
        const m = bar.classList.contains('picking') && e.target.closest('[data-m]');
        if (m) {
          base = +m.dataset.m; inc = +m.dataset.i; clocks = {w: base * 60e3, b: base * 60e3}; ready = true; haptic(8); snd.key('on');
          picking(bar, false); paintClocks(true);
        } else picking(bar, !ready || !bar.classList.contains('picking'));   // nothing picked yet: it stays open
        return;
      }
      if (!ready) {flash('w'); haptic([8, 60, 8]); snd.key('nope'); return}
      picking(bars.w, false);
      started = true; mover = 'w'; lastTick = handT = performance.now(); haptic(12); snd.clock(); paintClocks(true);
      rec.clock({min: base, inc}); rec.event('start', {clock: {min: base, inc}}); return;
    }
    if (paused && !over && !asking) {pause(false); return}   // either clock takes the game off pause
    if (side !== mover || over || busy || promo || asking) return;
    if (!moved) {clock.classList.remove('nope'); void clock.offsetWidth; clock.classList.add('nope'); haptic([8, 60, 8]); snd.key('nope'); return}
    clearTimeout(nudgeT); nudge(false); haptic(12); snd.clock();
    const turned = view, gone = performance.now() - movedT;
    clocks[mover] += inc * 1000; moved = false; mover = mover === 'w' ? 'b' : 'w'; lastTick = handT = performance.now();
    rec.event('clock', {side: side, after: Math.round(gone), view: +turned.toFixed(2)});
    turnTo(mover); paintClocks(true);
    // four moves each without a capture or a pawn move: the two players are asked if it's a draw, and again every four
    // after that (Marcos, 22 Dec: a king and a knight against a red queen, "nobody wanted to give in, after the 4th move
    // offer a draw to the players above the clock")
    if (S.quiet && S.quiet % 8 === 0) offerDraw(true);
  });
  // either side may pause the game or ask to leave it, whoever's move it is (Marcos, 20 Dec: "Either side should be
  // able to pause and to tap the leave game")
  bar.querySelector('.d-pause').addEventListener('click', () => {if (rv) {if (rv.bar === bar) rvStep(-1); return} if (!started || over || asking) return; pause(!paused)});
  bar.querySelector('.d-fwd').addEventListener('click', () => {if (rv?.bar === bar) rvStep(1)});
  bar.querySelector('.d-hop').addEventListener('click', () => {if (rv?.bar === bar) rvHop()});
  // a finger along the game's curve goes through the game
  clock.addEventListener('pointerdown', e => {if (rv?.bar !== bar || !(rv.done || rv.failed) || e.button > 0) return; clock.setPointerCapture?.(e.pointerId); rv.scrub = e.pointerId; clearTimeout(rv.runT); if (rv.card) rvCard(false); rvScrub(e)});
  clock.addEventListener('pointermove', e => {if (rv && rv.scrub === e.pointerId) rvScrub(e)});
  for (const k of ['pointerup', 'pointercancel']) clock.addEventListener(k, e => {if (rv && rv.scrub === e.pointerId) rv.scrub = null});
  bar.querySelector('.d-menu').addEventListener('click', () => {
    if (lz) {leave(); return}   // a lesson is left straight away, back to its tile
    if (rv) {if (rv.bar === bar && (rv.done || rv.failed)) {clearTimeout(rv.runT); rvCard(!rv.card)} return}   // OK: the tally up, and down again
    // a game that has ended: the key goes back to the box, and the next game starts fresh (Marcos, 22 Dec: "When the
    // game finishes the menu button should send me back to main, and restart the game")
    if (over && !busy) {leave(); return}
    // before the clock starts there is no game to leave (Marcos, 22 Dec: "if I press menu and the clock hasn't start we
    // just go out"); not while the board is still on its way in
    if (!started && !busy) {if (duel.classList.contains('live')) leave(); return}
    if (busy || over || offer) return;
    const other = bars[side === 'w' ? 'b' : 'w'];
    if (other.classList.contains('ask')) ask(other, false);
    ask(bar, !bar.classList.contains('ask'));
  });
  bar.addEventListener('click', e => {
    const a = e.target.closest('[data-act]')?.dataset.act; if (!a) return;
    if (a === 'stay') ask(bar, false);
    else if (a === 'play' && offer) {rec.event('draw-declined', {side}); offerDraw(false)}
    else if (a === 'draw' && offer) agree(side);
    else if (a === 'leave' || a === 'box') leave();
    else if (a === 'again') again();
    else if (a === 'review') review(side);
  });
}
// the game pauses by itself when the page is put away or loses the phone's attention (Marcos, 22 Dec: "If the player gets
// a message and the turn is on the upper player pause the game. If they leave the app the game pauses as well"): the
// app left, the screen locked, a message opened, Notification or Control Centre pulled down. A banner that only
// arrives over the page tells the page nothing, so that one can't pause it. Either clock takes it off pause, as ever
{const away = why => {if (!lz && started && !over && !paused && !duel.hidden) pause(true, why)};
 document.addEventListener('visibilitychange', () => {if (document.visibilityState === 'hidden') away('hidden')});
 addEventListener('pagehide', () => away('hidden')); addEventListener('blur', () => away('blur'))}
// the bar grows up into what it holds (the times, the question, the result), a touch past its height and back, and
// shrinks back into the row; one element changing
function grow(bar, kind, on, quiet = false) {
  for (const k of ['times', 'ask', 'end', 'draw']) bar.classList.toggle(k, on && k === kind);
  if (on) bar.dataset.kind = kind;   // what it holds stays while it shrinks back
  const in_ = bar.querySelector('.d-grow'), part = bar.querySelector('.d-' + kind);
  in_.style.height = on ? part.offsetHeight + 'px' : '0px';
  if (!quiet) {snd.key(on ? 'open' : 'close'); haptic(6)}
}
// the draw offer: the same card rises from both clocks at once, the clocks stop, and it is a draw when both players have
// tapped Draw; Play on from either folds both and the game goes on
function offerDraw(on) {
  const both = Object.values(bars);
  if (on) {
    offer = {w: false, b: false}; asking = true; duel.classList.add('paused');
    both.forEach((b, k) => {const c = b.querySelector('.d-draw'); c.querySelector('[data-act="draw"]').setAttribute('aria-pressed', 'false');
      const s = c.querySelector('small'); s.dataset.t = 'Four moves each, no capture, no pawn move'; s.textContent = t(s.dataset.t); grow(b, 'draw', true, k > 0)});
    rec.event('draw-offered', {quiet: S.quiet});
  } else {
    offer = null; asking = false; lastTick = performance.now(); duel.classList.toggle('paused', paused);
    both.forEach((b, k) => {if (b.classList.contains('draw')) grow(b, 'draw', false, k > 0)});
  }
}
function agree(side) {
  if (!offer || offer[side]) return;
  offer[side] = true; haptic(8); snd.key('on'); rec.event('draw-agreed', {side});
  const c = bars[side].querySelector('.d-draw'), s = c.querySelector('small');
  c.querySelector('[data-act="draw"]').setAttribute('aria-pressed', 'true'); s.dataset.t = 'Waiting for the other player'; s.textContent = t(s.dataset.t);
  if (offer.w && offer.b) {offerDraw(false); setTimeout(() => end({draw: true, why: 'agreed'}), 420)}
}
// the clock's face turns into the three times and back (one element: its time folds away, the times unfold in its place)
function picking(bar, on) {
  if (on === bar.classList.contains('picking')) return;
  for (const x of bar.querySelectorAll('.d-pk [data-m]')) x.setAttribute('aria-pressed', ready && +x.dataset.m === base);
  bar.classList.toggle('picking', on); snd.key(on ? 'open' : 'close'); haptic(6);
}
let wasPaused = false;
function ask(bar, on) {
  if (on) {wasPaused = paused; asking = true} else {asking = false; lastTick = performance.now()}
  grow(bar, 'ask', on); duel.classList.toggle('paused', on || paused);
}
function pause(on, why) {if (!lz) rec.event('pause', {on, why}); paused = on; lastTick = performance.now(); duel.classList.toggle('paused', on); haptic(8); snd.key(on ? 'off' : 'on'); paintClocks(true)}
function end(r) {
  if (over) return; over = r;
  if (promo) {place(promo.el, promo.ms[0].from); promo = null; dropLost()}   // out of time with the pawn still to choose: it goes back
  if (!lz) rec.end({...r, clocks: {w: Math.round(clocks.w), b: Math.round(clocks.b)}}); clearTimeout(nudgeT); nudge(false); sel = -1; marks();
  const bar = bars[mover], why = {queen: tt('No red queen and no pawn left', 'Sin reina roja ni peones'), two: t('Two against one'), time: t('On time'),
    repeat: t('The same position three times'), fifty: t('Fifty moves without a capture or a pawn move'), stale: t('No legal move'),
    mate: tt('Checkmate', 'Jaque mate'), agreed: t('By agreement')}[r.why];
  for (const b of Object.values(bars)) {b.classList.remove('sum'); b.querySelector('.d-sum').textContent = ''}
  bar.classList.toggle('norev', !!lz || game.length < 2);
  bar.querySelector('.d-end-t').textContent = r.draw ? t('Draw') : r.win === 'w' ? t('White wins') : t('Black wins');
  bar.querySelector('.d-end-w').textContent = why;
  duel.classList.add('ended'); paintClocks(true);
  // a checkmate is shown before the bar says so: the squares that hold him, then the king going down
  const lead = r.why === 'mate' ? mateShow() : 0;
  mateT.push(setTimeout(() => {grow(bar, 'end', true); r.draw ? snd.resign?.() : snd.fanfare()}, 260 + lead));
}
// Checkmate (Marcos, 21 Dec: "Even on red chess the king is never eaten. If the player loses by check mate you mark red
// the covered spaces by cascading them from the pieces that cover them and make him fall"). The king's square and every
// square he could step to that the other side covers: each covering piece's square pulses, then its lines run out of it
// to those squares a square at a time, red (the How to chess check lines, on this board); a piece at a time, the one
// giving check first. Then he goes down, away from it, toward the most room, as the puzzles' kings do (scene3d's
// solver). It returns how long it takes.
function mateShow() {
  const side = S.side, by = side === 'w' ? 'b' : 'w', b = S.b, K = kingOf(b, side); if (K < 0) return 0;
  const mineAt = i => b[i] !== '.' && (side === 'w' ? white(b[i]) : black(b[i]));
  // the squares round him he could stand on, and the board as it would be with him off his own (a line through him
  // covers the square behind him)
  const kx = K % W, ky = (K / W) | 0, ring = [K], bare = b.slice(0, K) + '.' + b.slice(K + 1);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = kx + dx, y = ky + dy; if ((dx || dy) && x >= 0 && x < W && y >= 0 && y < H && !mineAt(y * W + x)) ring.push(y * W + x);
  }
  // each piece of the other side and the lines it holds there, the ones giving check first
  const holds = [];
  for (let f = 0; f < b.length; f++) {
    if (b[f] === '.' || mineAt(f)) continue;
    const lines = ring.map(q => reach(q === K ? b : bare, f, q)).filter(Boolean);
    if (lines.length) holds.push({f, lines, check: !!reach(b, f, K)});
  }
  holds.sort((a, c) => c.check - a.check);
  const at = (ms, fn) => mateT.push(setTimeout(fn, ms));
  let t0 = 200;
  for (const h of holds) {
    at(t0, () => {const c = cells[h.f]; c.classList.remove('watcher'); void c.offsetWidth; c.classList.add('watcher'); setTimeout(() => c.classList.remove('watcher'), 700)});
    let n = 0;
    for (const l of h.lines) l.forEach((q, k) => {n = Math.max(n, k + 1); at(t0 + 260 + k * 130, () => cells[q].classList.add('threatened', 'grow'))});
    t0 += 260 + n * 130 + 260;
  }
  // he goes down: away from the piece giving check, toward the most room on the board
  const from = holds.find(h => h.check)?.f ?? -1;
  at(t0 + 200, () => {
    const el = els.get(ids[K]); if (!el) return;
    el.style.setProperty('--fall', fallDir(K, from) + 'deg'); el.classList.add('resign'); snd.resign?.(); haptic(14);
  });
  return t0 + 1600;
}
// where a piece goes down: of sixteen ways round, the one with the most room on the board before an edge or a piece,
// leaning away from what took it (degrees on the board: 0 along the files to the right, 90 down the ranks toward white)
function fallDir(i, away = -1) {
  const c = i % W, r = (i / W) | 0, ax = away >= 0 ? c - away % W : 0, ay = away >= 0 ? r - ((away / W) | 0) : 0, al = Math.hypot(ax, ay) || 1;
  let best = 0, top = -1e9;
  for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8, dx = Math.cos(a), dy = Math.sin(a); let room = 1.7;
    let edge = false;
    for (let t = .5; t <= 1.7; t += .1) {
      const x = c + .5 + dx * t, y = r + .5 + dy * t, q = Math.floor(y) * W + Math.floor(x);
      if (x < 0 || y < 0 || x >= W || y >= H) {room = t; edge = true; break}
      if (q !== i && S.b[q] !== '.') {room = t; break}
    }
    // onto the board, not over its edge onto the raised frame (Marcos, 21 Dec: "favor drops into the board not into the
    // frame"); away from the checker only leans it
    const sc = room - (edge ? .9 : 0) + (away >= 0 ? .3 * (dx * ax + dy * ay) / al : 0) + .12 * Math.sin(i * 7.3 + k * 2.1);
    if (sc > top) {top = sc; best = k * 22.5}
  }
  return best;
}
function again() {
  rvEnd();
  const back = view > .5;
  grow(bars[mover], 'end', false); for (const el of els.values()) el.classList.add('eaten');
  setTimeout(() => {fresh(); for (const el of els.values()) {el.classList.add('fresh'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('fresh')))} if (back) turnTo('w')}, 320);
}

// ---------- the hand-off: the board dips toward flat and turns its angle to the other player's side; every piece turns
// about its own foot to stand toward them (scaled down its height at the turn's middle, as seen from overhead); the bar
// goes out at one end and the same bar, the other player's, comes in at the other ----------
const under = (w, z) => {const d = w * Math.sqrt(1 - z * z); return t => 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t))};
const crit = w => t => 1 - (1 + w * t) * Math.exp(-w * t);
const sstep = (a, b, x) => {x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x)};
let turning = 0, turnGoal = 0;
function turnTo(side, early = false) {
  // a plain turn, no bounce at its end (Marcos, 20 Dec: "Don't bounce the board just 3d turn it"), and both bars stay
  // where they are, each at its player's end (Marcos: "both footers fit on red chess so keep them both").
  // In a game it starts as the move is made, not at the clock (Marcos, 22 Dec: "As soon as the player makes a move on
  // red chess start moving the board away to the other perspective, I want it to happen slower, that'll buy us some
  // time so we can time it slower, ease in"; then "Let's try 3 seconds"): 3 s, setting off slowly; the clock then finds it on its way
  const to = side === 'w' ? 0 : 1;
  if (turnGoal === to && (duel.classList.contains('flipping') || view === to)) return;
  const from = view, T = early ? 3 : .95, id = ++turning; turnGoal = to;
  const spring = early
    // setting off slowly, a cubic ease in to the middle of the turn at 60% of its time, then a quadratic ease out, the
    // two meeting at the same speed so the turn never kinks
    ? s => {const u = Math.min(1, s / T); return u < .6 ? .5 * (u / .6) ** 3 : .5 + .5 * (1 - (1 - (u - .6) / .4) ** 2)}
    : s => {const u = Math.min(1, s / T); return u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2};
  duel.classList.add('flipping');
  // with Reduce Motion the board changes sides at once, but only when the piece moved has landed (game.js reduce)
  if (reduce.matches) {setTimeout(() => {if (id !== turning) return; view = to; setTurn(to, 1); restack(); duel.classList.toggle('far', to === 1); duel.classList.remove('flipping')}, early ? 460 : 0); return}
  let t0 = null, stacked = false;
  const step = now => {
    if (id !== turning) return; t0 ??= now; const s = (now - t0) / 1000, k = spring(s), v = from + (to - from) * k, mid = sstep(0, .5, k) * (1 - sstep(.5, 1, k));
    view = v; setTurn(v, 1 - .55 * mid, 1 - .05 * mid, mid);
    if (!stacked && Math.abs(v - from) > .5) {stacked = true; restack(); duel.classList.toggle('far', to === 1)}
    if (s < T) requestAnimationFrame(step); else {
      view = to; setTurn(to, 1, 1); restack(); duel.classList.toggle('far', to === 1); duel.classList.remove('flipping');
      // when the board came to rest, from the move and from the clock tap (negative: it had settled before the tap), to
      // time the turn against how long players take to tap (Marcos, 22 Dec: "how long does it take to settle after a
      // player usually taps the clock")
      if (early && !lz) {const at = performance.now(); rec.event('settled', {move: Math.round(at - movedT), clock: handT > movedT ? Math.round(at - handT) : null})}
    }
  };
  requestAnimationFrame(step);
}
// overhead, the tray is seen without its tilt: its squares as deep as they are wide (1 / sin 52°, 27% deeper), its pieces
// down to their tops; there its picture turns to the other side, where the turn can't be seen
const deep = () => document.documentElement.classList.contains('duel3d');
function setTurn(v, squash = 1, dip = 1, over = 0) {
  if (deep()) {squash = 1; dip = 1; over = 0}   // in 3D the camera turns over the top: nothing is scaled
  duel.style.setProperty('--turn', v); duel.style.setProperty('--squash', squash); duel.style.setProperty('--dip', dip); duel.style.setProperty('--tall', 1 + .27 * over);
}

// ---------- in from its tile, and back: the same board, lying on its side in the box, grows into its place and turns
// upright; going back, the same way home ----------
let tile = null, glide = null;   // glide: the board's flight or slide under way
function fit() {
  const ar = parseFloat(tall.css['tray-ar']), w = Math.min(stage.clientWidth - 8, stage.clientHeight * ar, 460);
  shell.style.width = Math.max(120, w) + 'px'; stage.style.setProperty('--sqw', Math.max(120, w) * parseFloat(tall.css.fw) / 400 + 'px');
}
new ResizeObserver(fit).observe(stage);
// the screen turned (flip.js): a piece in hand goes back, unplayed; a flight or a slide is over; and the board, a card
// that is up and the lost pieces lying by the board are laid again for the new screen
onFlip(() => {
  if (g) {const s = g; g = null; cells[s.over]?.classList.remove('over'); if (s.held) {s.el.classList.remove('held'); s.el.style.setProperty('--dx', '0px'); s.el.style.setProperty('--dy', '0px'); sel = -1; marks()}}
  if (glide?.playState === 'running') glide.finish();
}, () => {
  if (duel.hidden) return; fit();
  for (const b of Object.values(bars)) {const k = ['times', 'ask', 'end', 'draw'].find(k => b.classList.contains(k)); if (k) b.querySelector('.d-grow').style.height = b.querySelector('.d-' + k).offsetHeight + 'px'}
  if (promo?.lost && !promo.picked && promo.laid !== innerWidth) {promo.laid = innerWidth; duel.style.setProperty('--push', '0px'); layLost(promo.ms, true)}
});
// Out and back (Marcos, 22 Dec: "the board shrinks behind the footer not above it"; "the animation kinda janks a little when
// closing it"; "I like when the board spinned"): from behind the footer for the board's key there, from its tile in the box
// for a lesson's, spinning a quarter turn on the way. Tipping its camera as it went had the whole scene, its mirror and its
// shadows drawn again on every frame; here the board keeps the picture it has and only moves, turns and changes size, on
// the same springs, their course handed to the compositor whole, so nothing the page does can hold it up
const footer = () => !tile.querySelector('.mini');
async function fly(back) {
  const mini = tile.querySelector('.mini'), shape = back ? crit(12) : under(13, .7), T = back ? .72 : .9, N = Math.round(T * 60), end = back ? shape(T) : 1;
  const h = window.__rqPress, p0 = mini && !back && h && performance.now() - h.t < 1500 ? h.s : 1;   // a tile still pressed goes on from the size it is at (game.js fly)
  if (mini) mini.style.transition = 'none';
  const A = shell.getBoundingClientRect(), B = (mini || tile).getBoundingClientRect(), mw = mini?.offsetWidth, mh = mini?.offsetHeight;
  // lying on its side at the far end: as wide and as deep as its tile's drawing, or small enough for the footer to cover
  const kx = mini ? mh / A.width : 52 / A.height, ky = mini ? mw / A.height : kx;
  const dx = B.left + B.width / 2 - (A.left + A.width / 2), dy = B.top + B.height / 2 - (A.top + A.height / 2), board = [], drawing = [];
  for (let i = 0; i <= N; i++) {
    const s = i / 60, m = shape(s) / end, p = back ? m : 1 - m, q = 1 - p, k = 1 - (1 - p0) * (1 - sstep(0, .25, s)), x = (1 + (kx - 1) * p) * k, y = (1 + (ky - 1) * p) * k, offset = i / N;
    // it fades where the footer covers it, or into its tile's drawing, which rides on it, turned and stretched as it is,
    // and stays whole under it until it is covered
    const op = mini ? back ? 1 - sstep(T - .36, T - .06, s) : sstep(0, .2, s) : back ? 1 - sstep(T - .3, T - .08, s) : sstep(0, .08, s);
    board.push({transform: `translate(${(dx * p).toFixed(2)}px,${(dy * p).toFixed(2)}px) rotate(${(90 * p).toFixed(2)}deg) scale(${x.toFixed(4)},${y.toFixed(4)})`, opacity: op, offset});
    if (mini) drawing.push({transform: `translate(${(-dx * q).toFixed(2)}px,${(-dy * q).toFixed(2)}px) rotate(${(-90 * q).toFixed(2)}deg) scale(${(A.height * y / mw).toFixed(4)},${(A.width * x / mh).toFixed(4)})`, opacity: back ? sstep(T - .48, T - .36, s) : 1 - sstep(.2, .3, s), offset});
  }
  duel.classList.add('flying'); tile.classList.add('hold');
  const how = {duration: T * 1000, fill: 'both'}, runs = [glide = shell.animate(board, how)]; if (mini) runs.push(mini.animate(drawing, how));
  await Promise.race([runs[0].finished.catch(() => {}), new Promise(r => setTimeout(r, T * 1000 + 1500))]);
  // taken off once the board is up, or put away (leave)
  return () => {for (const a of runs) a.cancel(); if (mini) mini.style.transition = ''; duel.classList.remove('flying'); tile.classList.remove('hold')};
}
document.addEventListener('rq-duel', async e => {
  if (!duel.hidden) return;
  tile = e.detail; fresh(); view = 0; setTurn(0); restack(); duel.classList.remove('far');
  if (tile.dataset.dl != null) lessonStart(+tile.dataset.dl);
  bars.w.classList.add('away'); bars.b.classList.add('away');
  setTimeout(() => {bars.w.classList.remove('away'); bars.b.classList.remove('away')}, reduce.matches ? 0 : 280);   // the bars come in as the board flies
  duel.hidden = false; duel.classList.remove('live'); rs.classList.add('duel-on'); fit(); snd.duck(.6);
  haptic(8);
  if (reduce.matches) {duel.classList.add('live'); return}
  // held out of sight until the 3D board has drawn itself there, then out
  shell.style.opacity = 0; duel.classList.add('flying'); for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r));
  shell.style.opacity = ''; (await fly(false))();
  duel.classList.add('live');
});
// a board coming in from the right, its pieces landing one after another as it settles; off, the slide that took the last
// one away, let go once this one is drawn
async function slideIn(off) {
  if (reduce.matches) {off?.cancel(); duel.classList.remove('slid', 'sliding'); return}
  // the pieces hidden and the 3D board drawn before it sets off
  const row = [...els.values()].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || b.getBoundingClientRect().left - a.getBoundingClientRect().left);
  for (const el of row) {el.style.transition = 'none'; el.style.opacity = 0}
  shell.style.opacity = 0; for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r)); shell.style.opacity = ''; off?.cancel();
  const run = glide = shell.animate([{transform: offTo(1)}, {transform: 'none'}], {duration: 640, easing: 'cubic-bezier(.22,1.12,.4,1)'});
  setTimeout(() => {
    duel.classList.remove('sliding'); snd.gather();
    row.forEach((el, k) => {el.style.opacity = ''; el.animate([{scale: .25, opacity: 0}, {opacity: 1, offset: .4}, {scale: 1, opacity: 1}], {duration: 500, delay: Math.min(k, 6) * 55, easing: 'cubic-bezier(.3,1.55,.5,1)', fill: 'backwards'})});
  }, 340);
  await Promise.race([run.finished.catch(() => {}), new Promise(r => setTimeout(r, 2100))]);
  await new Promise(r => setTimeout(r, Math.max(0, 340 - 640 + Math.min(row.length, 7) * 55 + 520)));
  for (const el of els.values()) el.style.transition = '';
  duel.classList.remove('slid', 'sliding');
}
// from the last 4×5 lesson (game.js toDuel): in from the right, upright and in place from the first, on the slide a
// puzzle's board has, its pieces landing one after another as it settles (game.js come, pop)
document.addEventListener('rq-duel-in', async e => {
  if (!duel.hidden) return;
  tile = e.detail.tile; fresh(); view = 0; setTurn(0); restack(); duel.classList.remove('far'); lessonStart(+tile.dataset.dl);
  busy = true;   // nothing is played, and nothing closed, until it stands
  bars.w.classList.add('away'); bars.b.classList.add('away'); setTimeout(() => {bars.w.classList.remove('away'); bars.b.classList.remove('away')}, reduce.matches ? 0 : 280);
  duel.hidden = false; duel.classList.remove('live'); duel.classList.add('slid', 'sliding'); void duel.offsetWidth; rs.classList.add('duel-on'); fit(); snd.duck(.6);
  await slideIn();
  e.detail.under(); duel.classList.add('live'); busy = false;
});
let gliding = false;
async function leave() {
  if (gliding || busy && !lz?.done) return; busy = true;
  const was = lz; if (was) clearTimeout(lz.noT);
  rvEnd();
  if (!was && rec.on()) rec.end({left: true, clocks: {w: Math.round(clocks.w), b: Math.round(clocks.b)}});
  offer = null;
  for (const b of Object.values(bars)) {const k = ['ask', 'end', 'draw'].find(k => b.classList.contains(k)); if (k) grow(b, k, false); b.classList.add('away')}
  duel.classList.remove('live', 'paused'); snd.fly();
  if (view > .01) {turnTo('w'); bars.w.classList.add('away'); await new Promise(r => setTimeout(r, 700))}
  // main under it, at its top, or at the lesson's tile (game.js; it may have laid the box again, so the tile is found anew)
  document.dispatchEvent(new CustomEvent('rq-home'));
  if (was) tile = document.querySelector(`#box .tile[data-dl="${was.n}"]`) || tile;
  const home = $('home'), r = tile.getBoundingClientRect(), h = home.getBoundingClientRect(), foot = lying() ? 16 : 120;
  if (footer()) {/* back behind the footer */}
  else if (r.bottom > h.bottom - foot) home.scrollTop += r.bottom - h.bottom + foot; else if (r.top < h.top + 60) home.scrollTop -= h.top + 60 - r.top;
  rs.classList.remove('duel-on');
  const landed = reduce.matches ? null : await fly(true);
  duel.hidden = true; landed?.(); busy = false; over = null; started = false; snd.duck(1);
  if (was) {lz = null; duel.classList.remove('lesson'); bars.w.classList.remove('on')}
}
// ---------- the review of a finished game (Marcos, 24 Dec, of chess.com's Game Review: "I meant to create a similar
// system after red queen matches ... Our ui. Not all the features (no need of mascot for example. I like the color
// momentum bar (who has the edge)"). Red Fish reads the game on the phone itself (review.js, fish-engine.js). It is read
// from the seat the game ended at: the other player's clock goes out and the reading's head comes in at that end, who
// has the edge as a bar and the move shown with its mark; this player's row becomes the reading's keys: the menu key
// reads OK and brings up the tally, the clock is the game's curve (a finger along it goes through the game), and after it
// the pause key, a step back, a step on beside it, and a round key to the next highlight. The pieces go back and forth on
// the board itself: the result's card folds and they run back through the game as it is read, one position for each one
// read, so the board is at its start when the reading is ready (Marcos, 24 Dec: "as you analyze start making the pieces
// go back in time super fast"). The card comes back with OK, or a step past the last move ----------
// does a side stand on the other's red queen? Its tune is the dark one then, and only then (sound.js down)
const scares = (b, side) => {const q = b.indexOf(side === 'b' ? 'Q' : 'q'); return q >= 0 && attacked(b, q, side)}, sing = (b, side, piece) => {const x = scares(b, side); snd.down(x, 0, piece, x)};
let game = [], game0 = null, rv = null, fish = null;
const head = $('dHead');
const SIGN = {brilliant: '!!', great: '!', book: '', best: '', good: '', inaccuracy: '?!', mistake: '?', miss: '?', blunder: '??'};
const MARK = {brilliant: 'Brilliant', great: 'Great', book: 'Book', miss: 'Miss', best: 'Best', good: 'Good', inaccuracy: 'Inaccuracy', mistake: 'Mistake', blunder: 'Blunder'};
// Red Fish: in a worker, or on the page itself where a framed page is given no worker
function fishAsk() {
  if (fish) return fish;
  let n = 0, w = null, own = null; const waits = new Map();
  const local = async d => {own ??= import('./fish-engine.js').then(m => m.engine()); const E = await own; await new Promise(r => setTimeout(r)); return E.ask(d)};
  try {
    w = new Worker(new URL('./fish-worker.js', import.meta.url), {type: 'module'});
    w.onmessage = ({data}) => {const f = waits.get(data.id); waits.delete(data.id); f?.(data)};
    w.onerror = () => {w = null; const all = [...waits.values()]; waits.clear(); for (const f of all) f({error: 'worker'})};
  } catch {w = null}
  return fish = d => !w ? local(d) : new Promise((res, rej) => {const id = ++n; waits.set(id, r => r.error ? (w ? rej(new Error(r.error)) : local(d).then(res, rej)) : res(r)); w.postMessage({...d, id})});
}
// who stands where at each position of the game: the pieces' own numbers, played again from the start
function tracks() {let cur = game0.ids.slice(); const at = [cur]; for (const {m} of game) {cur = cur.slice(); cur[m.to] = cur[m.from]; cur[m.from] = 0; at.push(cur)} return at}
async function review(side) {
  if (rv || lz || !over || game.length < 2 || !game0) return;
  const bar = bars[side], N = game.length, run = {}, moves = game.slice(), start = game0.S;
  rv = {seat: side, bar, run, N, at: N, pos: [start, ...moves.map(x => x.S)], tr: tracks(), edge: [], plies: [], got: -1, done: false, card: false, sum: null, scrub: null, runT: 0};
  for (const x of mateT) clearTimeout(x); mateT = [];
  grow(bar, 'end', false);
  duel.classList.add('review'); bars[side === 'w' ? 'b' : 'w'].classList.add('away');
  head.dataset.seat = side; void head.offsetWidth; head.classList.remove('away');
  rowTo(bar, () => bar.classList.add('rev', 'reading')); duel.classList.add('rewind'); turnTo(side);
  paintHead(); drawCurve(); rvKeys();
  const ask = fishAsk(); let first = true;
  try {
    const out = await read(start, moves, (s, past, most, ms) => {const fresh = first; first = false; return ask({board: s.b, turn: s.side === 'w' ? 0 : 1, quiet: s.quiet, past, most, ms, whole: true, fresh})},
      ({at, of, edge, ply}) => {if (rv?.run !== run) return; rv.edge[at] = edge; if (ply) rv.plies[ply.k] = ply; rv.got = at; drawCurve(); rvShow(of - at, true); paintHead()});
    if (rv?.run !== run) return;
    rv.done = true; rv.sum = out; bar.classList.remove('reading'); duel.classList.remove('rewind');
    // the tally, waiting in the folded card: white's count, the mark, black's, as a tennis match is told (Marcos, 24 Dec)
    const row = (k, a, b) => `<span class="d-sr" data-mark="${k}"><b${a ? '' : ' class="z"'}>${a}</b><span><i></i>${t(MARK[k])}</span><b${b ? '' : ' class="z"'}>${b}</b></span>`;
    bar.querySelector('.d-sum').innerHTML = `<span class="d-sr d-sh"><b>${out.acc.w ?? ''}</b><span>${t('Accuracy')}</span><b>${out.acc.b ?? ''}</b></span>` + MARKS.map(k => row(k, out.counts.w[k], out.counts.b[k])).join('');
    bar.classList.add('sum');
    paintHead(); drawCurve(); rvMarks(); rvKeys(); haptic(12); snd.key('on');
  } catch {
    if (rv?.run !== run) return;
    rv.failed = true; bar.classList.remove('reading'); duel.classList.remove('rewind'); paintHead(); rvKeys(); haptic([8, 60, 8]); snd.key('nope');
  }
}
// the head: who has the edge at the position shown (while the reading runs, at the last position read, so the bar goes
// through the game's swings as the curve is drawn), and the move that led there, with its mark and the better move
function paintHead() {
  if (!rv) return;
  const i = rv.done ? rv.at : Math.max(0, rv.got), e = rv.edge[i] ?? .5, pct = Math.round(e * 100), bar = head.querySelector('.d-edge');
  bar.style.setProperty('--w', e.toFixed(3));
  head.querySelector('.d-edge-w').textContent = pct >= 50 ? pct : ''; head.querySelector('.d-edge-b').textContent = pct < 50 ? 100 - pct : '';
  bar.setAttribute('aria-label', `${pct > 50 ? t('White has the edge') : pct < 50 ? t('Black has the edge') : t('Level')} ${Math.max(pct, 100 - pct)}%`);
  const mv = head.querySelector('.d-mv'), mn = head.querySelector('.d-mn'), bt = head.querySelector('.d-bt');
  const p = rv.done && rv.at ? rv.plies[rv.at - 1] : null;
  head.dataset.mark = p ? p.mark : '';
  if (rv.failed) {mv.textContent = t('It could not be read here'); mn.textContent = bt.textContent = ''; return}
  if (!rv.done) {mv.textContent = t('Reading the game'); mn.textContent = `${Math.max(0, rv.got)} / ${rv.N}`; bt.textContent = ''; return}
  mv.textContent = p ? `${(p.k >> 1) + 1}${p.side === 'w' ? '.' : '...'} ${p.san}${SIGN[p.mark]}` : t('The start');
  mn.textContent = p ? t(MARK[p.mark]) : '';
  bt.textContent = ''; if (p?.best) {const a = document.createElement('span'), b = document.createElement('b'); a.textContent = t('Better'); b.textContent = p.best.san; bt.append(a, ' ', b)}
  else if (p?.mark === 'book' && p.line) {const b = document.createElement('b'); b.textContent = p.line; bt.append(b)}
}
// on the board: the square the move went to, lit, or red when the move was a mistake; and where the better move went, a dot
function rvMarks() {
  const p = rv.done && rv.at ? rv.plies[rv.at - 1] : null, m = rv.at ? game[rv.at - 1].m : null, bad = p?.mark === 'mistake' || p?.mark === 'miss' || p?.mark === 'blunder', to = p?.best ? p.best.m.to : -1;
  cells.forEach((c, i) => {
    c.classList.remove('grow', 'watcher');
    c.classList.toggle('selected', !!m && !bad && i === m.to); c.classList.toggle('threatened', !!m && bad && i === m.to);
    c.classList.toggle('legal', i === to); c.classList.toggle('take', i === to && S.b[i] !== '.');
  });
}
// a position of the game on the board: each piece goes to where it stood, the ones taken since come back, the ones not
// yet taken go. One move on, it is played as it was: the taken piece knocked off, the pawn crowned
function rvShow(i, quick = false) {
  i = Math.max(0, Math.min(rv.N, i)); const from = rv.at; if (i === from) return false;
  for (const x of mateT) clearTimeout(x); mateT = [];
  const tr = rv.tr[i], s = rv.pos[i], one = i - from === 1 && !quick, m = one ? game[from].m : null, want = new Map();
  tr.forEach((id, q) => {if (id) want.set(id, q)});
  for (const [id, el] of [...els]) {
    if (want.has(id)) continue; els.delete(id);
    if (one && rv.tr[from][m.to] === id) {knock(el, m.from, m.to); snd.kick(.05, '', true)} else {el.classList.add('eaten'); setTimeout(() => el.remove(), 420)}
  }
  for (const [id, q] of want) {
    const p = s.b[q]; let el = els.get(id);
    if (!el) {spawn(p, q, id); el = els.get(id); el.classList.add('fresh'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('fresh'))); continue}
    el.classList.remove('resign', 'fallen');
    if (+el.dataset.i !== q) place(el, q);
    if (el.dataset.p !== p) {if (one) crown(el, p, 360); else pic(el, p)}
  }
  ids = tr.slice(); S = s; rv.at = i;
  // back on the last position of a game that ended in mate, the king lies down again
  if (i === rv.N && over?.why === 'mate') els.get(ids[kingOf(s.b, s.side)])?.classList.add('fallen');
  rvMarks(); paintHead(); drawCurve(true); rvKeys();
  return true;
}
function rvStep(d) {
  if (!rv || !(rv.done || rv.failed)) return; clearTimeout(rv.runT);
  if (rv.card) {if (d < 0) rvCard(false); return}                  // the first step back folds the card: the position under it, whole
  if (d > 0 && rv.at === rv.N) {rvCard(true); return}             // and a step past the last move raises it again
  const from = rv.at; if (!rvShow(from + d)) {haptic([6, 40, 6]); return}
  haptic(6); d > 0 ? sing(rv.pos[from + 1].b, rv.pos[from].side, rv.pos[from].b[game[from].m.from]) : snd.key('tap');
}
// on to the next highlight, the moves between run through fast and its own played as it was; past the last of them, to
// the end of the game, and from there the tally
function rvHop() {
  if (!rv || !rv.done || rv.card) return; clearTimeout(rv.runT);
  if (rv.at === rv.N) {rvCard(true); return}
  const p = rv.plies.find(x => x.k >= rv.at && STOPS.has(x.mark)), to = p ? p.k + 1 : rv.N, run = rv.run;
  haptic(8);
  const on = () => {if (rv?.run !== run) return; if (reduce.matches && to - rv.at > 1) rvShow(to - 1, true); if (to - rv.at > 1) {rvShow(rv.at + 1, true); rv.runT = setTimeout(on, 90)} else {const q = rv.pos[rv.at], g = game[rv.at]; rvShow(to); sing(rv.pos[rv.at].b, q.side, g && q.b[g.m.from])}};
  on();
}
function rvCard(on) {rv.card = on; grow(rv.bar, 'end', on); rvKeys()}
function rvKeys() {
  const can = rv.done || rv.failed, off = (k, v) => {const el = rv.bar.querySelector(k); el.classList.toggle('off', v); el.setAttribute('aria-disabled', v)};
  off('.d-menu', !can); off('.d-pause', !can || !rv.card && rv.at === 0); off('.d-fwd', !can || rv.card); off('.d-hop', !rv.done || rv.card);
}
// the row changes places (the pause key goes over to the other side of the curve and back): each key slides from where
// it stood to where it stands now
function rowTo(bar, change) {
  const ks = [...bar.querySelectorAll('.d-pause,.d-clock')], was = ks.map(k => k.offsetLeft); change();
  for (const [k, x] of [['.d-menu', rv ? 'The tally' : 'Home'], ['.d-pause', rv ? 'Previous move' : 'Pause']]) {const el = bar.querySelector(k); el.dataset.ta = x; el.setAttribute('aria-label', t(x))}
  if (!reduce.matches) ks.forEach((k, i) => {const dx = was[i] - k.offsetLeft; if (dx) k.animate([{transform: `translateX(${dx}px)`}, {transform: 'none'}], {duration: 520, easing: 'cubic-bezier(.3,1.25,.5,1)'})});
}
function rvScrub(e) {
  const r = rv.bar.querySelector('.d-curve').getBoundingClientRect(), u = ((rv.seat === 'b' ? r.right - e.clientX : e.clientX - r.left) - CV) / (r.width - 2 * CV);
  if (rvShow(Math.round(Math.max(0, Math.min(1, u)) * rv.N), true)) haptic(4);
}
// the game's curve, where the clock was: white's chance from the foot up, a position at a time as it is read; a dot on
// each highlight; the position shown, a line across it
const CV = 9;
function drawCurve(only = false) {
  if (!rv) return;
  const box = rv.bar.querySelector('.d-curve'), svg = box.firstElementChild, w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
  const N = rv.N, x = i => CV + (w - 2 * CV) * i / N, y = e => 4 + (h - 8) * (1 - e), n = rv.done ? N : rv.got, f = v => v.toFixed(1);
  if (!only || !svg.childElementCount) {
    let line = ''; for (let i = 0; i <= n; i++) line += `${i ? 'L' : 'M'}${f(x(i))} ${f(y(rv.edge[i] ?? .5))}`;
    const dots = rv.plies.map(p => p && STOPS.has(p.mark) && rv.edge[p.k + 1] != null ? `<circle class="cv-dot" data-mark="${p.mark}" cx="${f(x(p.k + 1))}" cy="${f(y(rv.edge[p.k + 1]))}" r="${p.mark === 'book' ? 2 : 2.8}"/>` : '').join('');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `<path class="cv-w" d="${n >= 0 ? `${line}L${f(x(n))} ${h}L${f(x(0))} ${h}Z` : ''}"/><path class="cv-mid" d="M0 ${h / 2}H${w}"/>${dots}<g class="cv-at"><path d="M0 0V${h}"/><circle r="3.6"/></g>`;
  }
  const at = svg.querySelector('.cv-at'); at.setAttribute('transform', `translate(${f(x(rv.at))} 0)`); at.querySelector('circle').setAttribute('cy', f(y(rv.edge[rv.at] ?? .5))); at.style.opacity = rv.done ? 1 : 0;
}
new ResizeObserver(() => drawCurve()).observe(bars.w.querySelector('.d-curve')); new ResizeObserver(() => drawCurve()).observe(bars.b.querySelector('.d-curve'));
// the reading put away: the row is the clock's again, the other player's bar comes back; the card keeps what it shows
// until it is down (end clears it for the next game)
function rvEnd() {
  if (!rv) return; const {bar} = rv; clearTimeout(rv.runT); rv = null;
  duel.classList.remove('review', 'rewind'); head.classList.add('away'); rowTo(bar, () => bar.classList.remove('rev', 'reading'));
  for (const b of Object.values(bars)) {b.classList.remove('away'); for (const k of b.querySelectorAll('.k.off')) k.classList.remove('off')}
  for (const c of cells) c.classList.remove('selected', 'threatened', 'legal', 'take');
}
// for the bench: read the game, or lay a position to try (a promotion, an ending)
window.__rqDuel = {get S() {return S}, get lesson() {return lz && {key: lz.d.key, k: lz.k, done: lz.done, failed: lz.failed}}, get busy() {return busy}, get mover() {return mover}, get view() {return view}, tip: 0,
  set(b, eaten = {w: '', b: ''}, side = 'w') {S = {...initial(), b, eaten, side, seen: {}}; mover = side; moved = false; sel = -1; clearTimeout(nudgeT); for (const x of Object.values(bars)) x.classList.remove('nudge'); ids.fill(0); els.clear(); men.textContent = ''; [...b].forEach((p, i) => {if (p !== '.') ids[i] = spawn(p, i)}); game = []; game0 = {S, ids: ids.slice()}; marks()},
  // a move laid straight on the board with no clock, and a flag fallen: to bring a game to its end for the review's bench
  move(from, to, promo) {const m = legal(S, from).find(x => x.to === to && (!promo || x.promo === promo)); if (!m || over) return false; mover = S.side; commit(m, true); if (!result(S)) mover = S.side; moved = false; return true},
  flag() {end({win: mover === 'w' ? 'b' : 'w', why: 'time'})},
  get review() {return rv && {at: rv.at, N: rv.N, done: rv.done, failed: !!rv.failed, card: rv.card, got: rv.got, sum: rv.sum && {acc: rv.sum.acc, counts: rv.sum.counts}, plies: rv.plies.map(p => p && p.san + SIGN[p.mark])}}};

// ---------- How to Red Queen's last lessons, on this tray (duel-lessons.js; Marcos, 20 Dec: "8 in all including red
// chess"). Out of their tiles in the box, as the game comes out of its own; no clock: its face says whose move it is
// and, once the lesson is learnt, is the key on. The card is one element at the top, its words changing in place as the
// frames go by, as the 4×5 lessons' card does (game.js). Black answers only as a frame scripts it; the first lesson
// turns the board to black's side for it, as a game does ----------
words(Object.fromEntries(duels.map(d => [d.name, d.es])));
words({'White to move': 'Juegan las blancas', 'Black to move': 'Juegan las negras'});
const sayEl = $('dSay'), labelEl = $('dLabel'), countEl = $('dCount');
const frame = () => lz.d.frames[lz.k];
const setEnd = () => (sets.find(x => x.name === duelSet) || sets[sets.length - 1])?.end || {en: '', es: ''};
function sayIt(text, no = false) {
  if (sayEl.textContent === text && sayEl.classList.contains('no') === no && !sayEl.classList.contains('swap')) return;
  const put = () => {sayEl.textContent = text; sayEl.classList.toggle('no', no); sayEl.classList.remove('swap')};
  clearTimeout(sayEl._t); if (reduce.matches || !sayEl.textContent) {put(); return}
  sayEl.classList.add('swap'); sayEl._t = setTimeout(put, 170);
}
function say() {
  if (!lz) return; clearTimeout(lz.noT);
  const w = lz.d.won, end = lz.last ? setEnd() : {en: 'On to the next lesson.', es: 'A la siguiente lección.'};
  const s = lz.done ? {en: w.en + ' ' + end.en, es: w.es + ' ' + end.es} : lz.failed ? (typeof frame().lost.say === 'function' ? frame().lost.say(S) : frame().lost.say) : frame().say;
  sayIt(tt(s.en, s.es));
  labelEl.textContent = `${t('Lesson')} ${lz.num} · ${t(lz.d.name)}`; countEl.textContent = `${lz.num} / ${lz.of}`;
}
function refuse(no, from) {
  clearTimeout(lz.noT); sayIt(tt(no.en, no.es), true); haptic([8, 60, 8]); wave(from); lz.noT = setTimeout(say, 2600);
}
// the piece a frame says to take shakes, soft, a second in and every couple after, until it is taken (Marcos, 23 Dec:
// "Lesson 22 it's easy to get it wrong if you don't read, so shake the piece you want players to take"). With no motion
// wanted its square is marked instead
let beckonT = 0;
function beckon() {
  // (`again`: only once the lesson has gone wrong, so the first time the choice is the player's)
  clearTimeout(beckonT); const me = lz, k = lz.k, f0 = frame(), i = f0.take ?? (lz.again ? f0.again : -1) ?? -1;
  if (reduce.matches) {cells.forEach((c, j) => c.classList.toggle('watcher', j === i)); return}
  if (i < 0) return;
  const go = () => {
    if (lz !== me || lz.k !== k || lz.done || lz.failed || duel.hidden) return;
    const el = els.get(ids[i]); if (el && !busy && !moved && black(S.b[i]) && duel.classList.contains('live')) rock(el, 0, 1.15);
    beckonT = setTimeout(go, 2000);
  };
  beckonT = setTimeout(go, 1000);
}
function advance(ctx = {selected: -1}) {
  if (!lz || lz.done || lz.failed) return;
  while (lz.k < lz.d.frames.length - 1 && frame().want?.(S, ctx)) {lz.k++; lz.used = 0; beckon()}
  say();
}
function lessonStart(n, anew = false) {
  const d = duels[n]; tile = document.querySelector(`#box .tile[data-dl="${n}"]`) || tile;
  if (rec.on()) rec.end({left: 'lesson'});
  lz = {n, d, k: 0, used: 0, done: false, failed: false, again: !!(anew && lz?.failed && lz.n === n), num: tile.dataset.n || String(n + 1).padStart(2, '0'), of: tile.dataset.of || '', last: n === duels.length - 1};
  S = {...initial(), b: d.start, eaten: {...d.eaten}, side: 'w', seen: {}};
  for (const x of mateT) clearTimeout(x); mateT = [];
  const old = [...els.values()];
  ids.fill(0); els.clear(); dropLost();
  if (anew) {for (const el of old) {el.classList.add('eaten'); setTimeout(() => el.remove(), 420)}} else men.textContent = '';
  [...S.b].forEach((p, i) => {if (p !== '.') ids[i] = spawn(p, i)});
  if (anew) for (const el of els.values()) {el.classList.add('fresh'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('fresh')))}
  mover = 'w'; moved = false; sel = -1; over = null; busy = false; started = true; ready = true; paused = false; asking = false; promo = null; beckon();
  clearTimeout(nudgeT); for (const b of Object.values(bars)) b.classList.remove('picking', 'nudge', 'on');
  duel.classList.add('lesson'); duel.classList.remove('idle', 'ended', 'paused');
  marks(); say(); paintClocks(true);
}
// after white's move: the lesson learnt, or black's scripted answer (the board turned to it in the first lesson), then
// the frames move on
function lessonAfter(m, picked = false) {
  busy = true; clearTimeout(nudgeT);
  const me = lz;
  setTimeout(() => {
    if (lz !== me) return;
    const r = result(S), lastF = lz.k === lz.d.frames.length - 1;
    if (r?.win === 'w' || lastF && frame().want?.(S, {selected: -1})) {learnt(); return}
    const own = lz.d.free ? reply(frame(), S) : null, a = own ? {k: lz.used - 1, m: own} : answer(frame(), S, lz.used, legal);
    if (!a) {S = {...S, side: 'w'}; moved = false; busy = false; advance(); return}
    lz.used = a.k + 1; mover = 'b'; paintClocks(true);
    const turn = lz.d.turn && !reduce.matches;
    const black = () => {
      if (lz !== me) return;
      moved = false; lz.black = true; commit(legal(S, a.m.from).find(x => x.to === a.m.to && x.promo === (a.m.promo ?? x.promo))); lz.black = false;
      setTimeout(() => {
        if (lz !== me) return;
        if (frame().lost?.when(S)) {if (turn) {turnTo('w'); setTimeout(() => lz === me && missed(), 1000)} else missed(); return}
        const back = () => {if (lz !== me) return; mover = 'w'; moved = false; busy = false; advance(); paintClocks(true)};
        if (turn) {turnTo('w'); setTimeout(back, 1000)} else back();
      }, S.kinged.length ? 1500 : 560);
    };
    // the board back in its place first
    setTimeout(() => {if (lz !== me) return; if (turn) {turnTo('b'); setTimeout(black, 1050)} else black()}, picked && !reduce.matches ? SLIDE : 0);
  }, m.promo || S.kinged.length ? 1500 : 460);
}
// the lesson gone wrong: it stops there, the card says why, and the key is a red Retry (as under the small boards, never
// put back on a timer)
function missed() {
  lz.failed = true; clearTimeout(beckonT); over = {lesson: true}; busy = false; sel = -1; mover = 'w'; marks();
  // and white's pieces go down, once the one taken has landed (Marcos, 23 Dec: "the pieces should fall after this, this
  // is failed")
  mateT.push(setTimeout(() => {if (lz?.failed) {snd.resign?.(); layDown('w')}}, 420));
  haptic([8, 60, 8]); snd.key('nope'); say(); paintClocks(true);
}
function learnt() {
  lz.done = true; clearTimeout(beckonT); over = {lesson: true}; busy = false; sel = -1; marks();
  document.dispatchEvent(new CustomEvent('rq-learnt', {detail: lz.d.key}));
  snd.fanfare(); haptic([10, 40, 14]); say(); paintClocks(true);
}
// Next: pushed off to the left, and the next lesson's board in from the right (Marcos, 23 Dec: "full boards slide left once
// done like puzzle boards for the next one"; game.js leave). After the last, the title page of the set that follows rises
// where the board was, as it does after a puzzle, with no trip home between
async function lessonNext() {
  if (gliding) return; gliding = busy = true;
  const {n, last} = lz; let off = null;
  if (!reduce.matches) {
    duel.classList.add('slid'); void duel.offsetWidth; duel.classList.add('going');
    off = glide = shell.animate([{transform: 'none'}, {transform: offTo(-1)}], {duration: 330, delay: 140, easing: 'cubic-bezier(.5,0,.85,.3)', fill: 'forwards'});
    await Promise.race([off.finished.catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
  }
  if (!last) {duel.classList.add('sliding'); duel.classList.remove('going'); lessonStart(n + 1); busy = true; await slideIn(off); gliding = busy = false; return}
  bars.w.classList.add('away'); duel.classList.remove('live');
  document.dispatchEvent(new CustomEvent('rq-home')); document.dispatchEvent(new CustomEvent('rq-first'));
  rs.classList.remove('duel-on'); await new Promise(r => setTimeout(r, reduce.matches ? 0 : 380));
  duel.hidden = true; off?.cancel(); lz = null; duel.classList.remove('lesson', 'slid', 'going'); bars.w.classList.remove('on');
  over = null; started = false; snd.duck(1); gliding = busy = false;
}
addEventListener('rq-lang', () => {if (lz) {say(); paintClocks(true)}});
