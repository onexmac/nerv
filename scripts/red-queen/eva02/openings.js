// eva02, the openings (Marcos, 19 Dec: "can I see in eva02 with buttons for me to pick opening and go fwd or rwd to see
// the most used openings"). The tall openings most played (openings-data.js, from the arena's agents and its engine's
// self-play), one on the tray at a time: the bar steps through it a move at a time, back and forward, the moved piece
// sliding between its squares both ways; the list key opens the openings, most played first. The tray never turns
// (Marcos, 19 Dec: "No board flip for eva02"): white plays up the screen, as in the game's first view.
import sprite from './sprites.js';
import tall from './tall/tall.js';
import data from './openings-data.js';
import {haptic} from './haptic.js';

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
let at = 0, ply = 0;
const open = () => data.openings[at], line = () => open().line;
const boardAt = (k) => k ? line()[k - 1].b : data.start;
const pct = (x, n) => Math.round(100 * x / n) + '%';

function paint(slide = 0) {
  const o = open(), b = boardAt(ply), mv = ply ? line()[ply - 1] : null;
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
  $('title').textContent = `Opening ${at + 1} of ${data.openings.length}`;
  $('stats').innerHTML = `Played <b>${o.n}</b> of ${data.games} games · white wins ${pct(o.w, o.n)} · draws ${pct(o.d, o.n)} · black wins ${pct(o.b, o.n)}<span>${o.agents} by the agents, ${o.engine} by the engine</span>`;
  $('big').textContent = ply ? `${Math.ceil(ply / 2)}${ply % 2 ? '.' : '…'} ${mv.san}` : 'Start';
  $('small').textContent = ply > o.book ? 'played most after it' : `move ${ply} of ${line().length}`;
  $('prev').disabled = ply === 0; $('fwd').disabled = ply === line().length;
  moves();
}
// the line, in two rows' worth: the opening itself, then the moves most played after it, quieter
function moves() {
  const el = $('moves'); el.textContent = '';
  line().forEach((m, k) => {
    if (k % 2 === 0) {const n = document.createElement('i'); n.textContent = k / 2 + 1 + '.'; el.append(n)}
    const b = document.createElement('button'); b.type = 'button'; b.textContent = m.san; b.dataset.k = k + 1;
    if (k >= open().book) b.classList.add('after'); if (k + 1 === ply) b.classList.add('on');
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
function openList() {
  const rows = $('rows'); rows.textContent = '';
  data.openings.forEach((o, k) => {
    const b = document.createElement('button'); b.type = 'button'; if (k === at) b.className = 'on';
    const l = document.createElement('span'); l.className = 'op-l';
    const n = document.createElement('b'); n.textContent = String(k + 1).padStart(2, '0');
    const s = document.createElement('em'); s.textContent = o.line.slice(0, o.book).map((m, j) => (j % 2 ? '' : j / 2 + 1 + '. ') + m.san).join(' ');
    l.append(n, s);
    const r = document.createElement('span'); r.className = 'op-r';
    const c = document.createElement('small'); c.textContent = `${o.n}×`;
    const bar = document.createElement('span'); bar.className = 'op-wdb'; bar.style.setProperty('--w', o.w / o.n); bar.style.setProperty('--d', o.d / o.n);
    bar.setAttribute('aria-label', `white ${pct(o.w, o.n)}, draws ${pct(o.d, o.n)}, black ${pct(o.b, o.n)}`);
    r.append(c, bar); b.append(l, r);
    b.onclick = () => {at = k; ply = open().book; paint(); closeList(); haptic(8)};
    rows.append(b);
  });
  sheet.hidden = false; sheet.classList.add('out'); requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.remove('out')));
  rows.querySelector('.on')?.scrollIntoView({block: 'center'});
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
  const r = stage.getBoundingClientRect(), ar = parseFloat(tall.css['tray-ar']);
  const w = Math.min(r.width - 16, (r.height - 12) * ar, 460);
  shell.style.setProperty('--s', w + 'px');
}
new ResizeObserver(fit).observe(stage); addEventListener('resize', fit);
ply = open().book; paint(); fit();
window.__rqOpen = {data, get: () => ({at, ply})};   // for the bench
