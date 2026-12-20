// eva02, the openings (Marcos, 19 Dec: "can I see in eva02 with buttons for me to pick opening and go fwd or rwd to see
// the most used openings"). The tall openings most played (openings-data.js, from the arena's agents and its engine's
// self-play), one on the tray at a time: the bar steps through it a move at a time, back and forward, the moved piece
// sliding between its squares both ways; the list key opens the openings, most played first. The tray never turns
// (Marcos, 19 Dec: "No board flip for eva02"): white plays up the screen, as in the game's first view.
import sprite from './sprites.js';
import tall from './tall/tall.js';
import data from './openings-data.js';
import {haptic} from './haptic.js';
import * as G from './games.js';

const $ = (id) => document.getElementById(id);
const rs = $('rs'), board = $('board'), shell = $('shell'), stage = $('stage');
for (const [k, v] of Object.entries({...sprite.css, ...tall.css})) rs.style.setProperty('--' + k, v);
$('trayLight').src = 'tall/light.webp'; $('trayDark').srcset = 'tall/dark.webp';
const W = 4, H = 9, N = W * H, sq = (i) => 'abcd'[i % W] + (H - Math.floor(i / W));
// a piece's picture, as the game names them: white's red queen scarlet, black's garnet; a king is its pawn, crowned
const P = {P: 'p', Q: 'red-q-light', R: 'r', B: 'b', N: 'n', K: 'p', p: 'black-p', q: 'black-red-q', r: 'black-r', b: 'black-b', n: 'black-n', k: 'black-p'};
const fig = (t) => `<span class="shade"><img src="shadows/${P[t]}.webp" alt="" draggable="false"></span><span class="figure"><img src="pieces/${P[t]}-front.webp" alt="" draggable="false"></span>${/[Kk]/.test(t) ? '<span class="op-crown" aria-hidden="true"></span>' : ''}`;

const cells = [];
for (let i = 0; i < N; i++) {
  const c = document.createElement('div'); c.className = 'cell' + (i >= W * (H - 1) ? ' ledge' : ''); c.dataset.i = i;
  board.append(c); cells.push(c);
}
// an opening is white's first move, its variations black's main replies (Marcos, 20 Dec: "Let's give them name
// openings. Clever ones with variations as in chess when it makes sense"); at = [opening, variation]
// white's openings or black's defenses (Marcos, 20 Dec: "Black and white as a toggle"), the toggle in the picker: the
// same lines from the other side, each defense with the openings it met; the tray stays as it is
// the agents' games (games.js) are the picker's third key: side 'g', at[0] the game
let side = 'w', at = [0, 0], ply = 0, listing = 'w';   // listing: the side the picker shows, until a line is picked
const groupsOf = (x) => (x === 'w' ? data.openings : data.defenses).slice().sort((a, b) => b.n - a.n)
  .map((o) => ({...o, vars: o.vars.slice().sort((a, b) => b.n - a.n)}));   // most used first, its lines too
const byside = {w: groupsOf('w'), b: groupsOf('b')}, groups = () => byside[side];
const opening = () => groups()[at[0]], open = () => opening().vars[at[1]], BOOK = 2;
const game = () => G.games[at[0]], line = () => side === 'g' ? game().line : open().line;
const boardAt = (k) => k ? line()[k - 1].b : data.start;
const pct = (x, n) => Math.round(100 * x / n) + '%';
// Fischer's Gate first: the agents' own opening and the one Marcos named
{const f = byside.w.findIndex((o) => o.name.startsWith('Fischer')); if (f > 0) at = [f, 0]}
// the toggle: one pill sliding between its two keys
const tog = $('side');
// in the picker (Marcos, 20 Dec: "the toggle inside the opening picker"): it turns the list to the other side; the tray
// keeps its line until one is picked
function setSide(x) {
  if (x === listing) return; listing = x; haptic(8); tock(x === 'w');
  tog.dataset.on = x; for (const k of tog.querySelectorAll('button')) k.setAttribute('aria-pressed', k.dataset.s === x);
  fill(); $('rows').scrollTop = 0;
}
tog.onclick = (e) => {const k = e.target.closest('button'); if (k) setSide(k.dataset.s)};

function paint(slide = 0) {
  const o = side === 'g' ? null : open(), b = boardAt(ply), mv = ply ? line()[ply - 1] : null;
  for (let i = 0; i < N; i++) {
    const t = b[i], c = cells[i];
    if (c.dataset.t !== t) {c.dataset.t = t; c.innerHTML = (t === '.' ? '' : fig(t)) + `<span class="coord${(i % W + Math.floor(i / W)) % 2 ? ' on-dark' : ''}" aria-hidden="true">${sq(i)}</span>`}
    c.classList.toggle('was', !!mv && i === mv.from); c.classList.toggle('now', !!mv && i === mv.to);
    c.setAttribute('aria-label', sq(i) + (t === '.' ? '' : ' ' + t));
  }
  // the piece that moved slides from where it was, forward or back alike (Both ways)
  if (slide) {
    const m = slide > 0 ? line()[ply - 1] : line()[ply], from = slide > 0 ? m.from : m.to, to = slide > 0 ? m.to : m.from;
    const a = cells[from].getBoundingClientRect(), z = cells[to].getBoundingClientRect();
    for (const el of cells[to].querySelectorAll('.figure,.shade,.op-crown'))
      el.animate([{transform: `translate(${a.left - z.left}px,${a.top - z.top}px)`}, {transform: 'none'}], {duration: 380, easing: 'cubic-bezier(.3,1.3,.5,1)'});
  }
  rs.classList.toggle('game', side === 'g');
  $('big').textContent = ply ? `${Math.ceil(ply / 2)}${ply % 2 ? '.' : '…'} ${mv.san}` : 'Start';
  if (side === 'g') {   // a game: its players, the move's reason in its player's words, the material after it
    const h = G.head(game(), ply), st = $('stats');
    $('title').textContent = h.title; $('vname').textContent = h.name;
    st.textContent = h.why; const tag = document.createElement('span'); tag.textContent = h.tag; st.append(tag);
    $('small').textContent = `move ${ply} of ${line().length}${ply ? ' · ' + G.even(mv.mat) : ''}`;
  } else {
  $('title').textContent = opening().name; $('vname').textContent = o.name;
  $('stats').innerHTML = `${opening().about}.<span>Played ${o.n} times · ${side === 'w' ? `white ${pct(o.w, o.n)} · draws ${pct(o.d, o.n)} · black ${pct(o.b, o.n)}` : `black ${pct(o.b, o.n)} · draws ${pct(o.d, o.n)} · white ${pct(o.w, o.n)}`}</span>`;
  $('small').textContent = ply > BOOK ? 'played most after it' : `move ${ply} of ${line().length}`;
  }
  $('prev').disabled = ply === 0; $('fwd').disabled = ply === line().length;
  moves();
}
// the line, in two rows' worth: the opening itself, then the moves most played after it, quieter
function moves() {
  const el = $('moves'); el.textContent = '';
  line().forEach((m, k) => {
    if (k % 2 === 0) {const n = document.createElement('i'); n.textContent = k / 2 + 1 + '.'; el.append(n)}
    const b = document.createElement('button'); b.type = 'button'; b.textContent = m.san; b.dataset.k = k + 1;
    if (k >= BOOK && side !== 'g') b.classList.add('after'); if (k + 1 === ply) b.classList.add('on');
    el.append(b);
  });
  el.querySelector('.on')?.scrollIntoView({block: 'nearest', inline: 'center'});
}
$('moves').onclick = (e) => {const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.k; const d = Math.sign(k - ply); ply = k; paint(Math.abs(d) === 1 && k !== 0 ? d : 0); haptic(6)};
function step(d) {const k = ply + d; if (k < 0 || k > line().length) return; ply = k; paint(d); haptic(6); tock(d > 0)}
$('prev').onclick = () => step(-1); $('fwd').onclick = () => step(1);
addEventListener('keydown', (e) => {if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'Escape') closeList()});
{  // a swipe across the tray steps too: left for forward, right for back
  let s0 = null;
  stage.addEventListener('pointerdown', (e) => {s0 = {x: e.clientX, y: e.clientY}});
  stage.addEventListener('pointerup', (e) => {if (!s0) return; const dx = e.clientX - s0.x, dy = e.clientY - s0.y; s0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1)});
}

// ---------- the openings, most played first ----------
const sheet = $('list');
function openList() {listing = side; tog.dataset.on = side; for (const k of tog.querySelectorAll('button')) k.setAttribute('aria-pressed', k.dataset.s === side); fill(); show()}
// how much it was used: an opening or defense of all the games, a line of its opening's or defense's games
const used = (n, of) => Math.round(100 * n / of) + '%';
function fill() {
  const rows = $('rows'); rows.textContent = '';
  const wdb = (o, of) => {const r = document.createElement('span'); r.className = 'op-r';
    const c = document.createElement('small'); c.textContent = used(o.n, of);
    const bar = document.createElement('span'); bar.className = 'op-wdb'; bar.style.setProperty('--w', o.w / o.n); bar.style.setProperty('--d', o.d / o.n);
    bar.setAttribute('aria-label', `white ${pct(o.w, o.n)}, draws ${pct(o.d, o.n)}, black ${pct(o.b, o.n)}`);
    r.append(c, bar); return r};
  if (listing === 'g') {G.rows(rows, side === 'g' ? at[0] : -1, (k) => {side = 'g'; at = [k, 0]; ply = 0; paint(); closeList(); haptic(8)}); return}
  byside[listing].forEach((o, k) => {
    // the opening's own row opens it too, on its most played line (Marcos, 20 Dec: "Why I cannot select some openings?
    // Like the wall street?": only the lines under a name took a tap)
    const h = document.createElement('button'); h.type = 'button'; h.className = 'op-h';
    h.onclick = () => {side = listing; at = [k, 0]; ply = BOOK; paint(); closeList(); haptic(8)};
    const n = document.createElement('b'); n.textContent = o.name;
    const m = document.createElement('em'); m.textContent = listing === 'w' ? '1. ' + o.vars[0].line[0].san : '1… ' + o.vars[0].line[1].san;
    h.append(n, m, wdb(o, data.games)); rows.append(h);
    o.vars.forEach((v, j) => {
      const b = document.createElement('button'); b.type = 'button'; if (listing === side && k === at[0] && j === at[1]) b.className = 'on';
      const l = document.createElement('span'); l.className = 'op-l';
      const vn = document.createElement('b'); vn.textContent = v.name;
      const s = document.createElement('em'); s.textContent = `1. ${v.line[0].san} ${v.line[1].san}`;
      l.append(vn, s); b.append(l, wdb(v, o.n));
      b.onclick = () => {side = listing; at = [k, j]; ply = BOOK; paint(); closeList(); haptic(8)};
      rows.append(b);
    });
  });
}
function show() {
  sheet.hidden = false; sheet.classList.add('out'); requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.remove('out')));
  $('rows').querySelector('.on')?.scrollIntoView({block: 'center'});
}
function closeList() {if (sheet.hidden) return; sheet.classList.add('out'); setTimeout(() => {sheet.hidden = true; sheet.querySelector('.list-in').style.transform = ''}, 320)}
$('pick').onclick = openList; $('listX').onclick = closeList;
sheet.addEventListener('click', (e) => {if (e.target === sheet) closeList()});
{  // pulled down or swiped right, it goes
  const inner = sheet.querySelector('.list-in'); let s0 = null;
  inner.addEventListener('pointerdown', (e) => {s0 = {x: e.clientX, y: e.clientY, top: $('rows').scrollTop}});
  inner.addEventListener('pointermove', (e) => {if (!s0) return; const dy = e.clientY - s0.y, dx = e.clientX - s0.x;
    if (dx > 12 && dx > Math.abs(dy)) inner.style.transform = `translateX(${dx}px)`; else if (dy > 0 && s0.top <= 0) inner.style.transform = `translateY(${dy}px)`});
  const up = (e) => {if (!s0) return; const dy = e.clientY - s0.y, dx = e.clientX - s0.x, top = s0.top; s0 = null;
    if (dx > 80 && dx > Math.abs(dy) || dy > 80 && top <= 0) closeList(); else inner.style.transform = ''};
  inner.addEventListener('pointerup', up); inner.addEventListener('pointercancel', up);
}

// ---------- a wooden tock, quiet ----------
let ac = null;
function tock(up) {
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime, n = ac.createBufferSource(), buf = ac.createBuffer(1, ac.sampleRate * .06, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * .008));
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = up ? 1500 : 900; f.Q.value = 4;
    const v = ac.createGain(); v.gain.value = .35; n.buffer = buf; n.connect(f).connect(v).connect(ac.destination); n.start(t);
  } catch {}
}

// ---------- the tray, as large as fits between the stats and the bar ----------
function fit() {
  // the stage's own room, its padding (the bar's height under it) left out
  const cs = getComputedStyle(stage), ar = parseFloat(tall.css['tray-ar']);
  const h = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const w = Math.min(stage.clientWidth - 16, h * ar, 460);
  shell.style.setProperty('--s', w + 'px');
}
new ResizeObserver(fit).observe(stage); addEventListener('resize', fit);
ply = BOOK; paint(); fit();
window.__rqOpen = {data, get: () => ({at, ply})};   // for the bench
