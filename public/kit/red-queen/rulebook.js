// The book of Red Chess (Marcos, 20 Dec: "Let's put a hunny style book on the right of the board, that has the red
// queen as cover (red book white queen actually, when it opens it has the rulebook and the explanation of the openings
// (interactive pages inside the book)"). Hunny's way: a bound thing, boards past a block of leaves, cloth with a stamp,
// bound at the top as a notepad is, so its cover and its leaves turn up and over. The book on its tile is the book that
// opens: it flies from its place and grows to the whole frame, its pages as big as the screen as Hunny's are (Marcos,
// 20 Dec: "Pages on hunny app are whole screen"), and its cover swings up on the hinge; its leaves turn the same way, following the finger up (next) or down (back). Closing, the same way home.
// The leaves: the rules, each with a board to play through, then the openings most played (openings-data.js, from the
// arena), one a leaf, its line stepped a move at a time, its variations one tap away.
import data from './openings-data.js';
import {figurine} from './figurines.js';
import {haptic} from './haptic.js';
import * as snd from './sound.js';
import {tt, LANG} from './lang.js';

const $ = id => document.getElementById(id);
const rs = $('rs'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
const W = 4, H = 9, sq = i => 'abcd'[i % W] + (H - Math.floor(i / W));
const START = 'rnqb' + 'pppp' + '....'.repeat(5) + 'PPPP' + 'RNQB';
const ART = {P: 'p', R: 'r', N: 'n', B: 'b', Q: 'red-q-light', K: 'p', p: 'black-p', r: 'black-r', n: 'black-n', b: 'black-b', q: 'black-red-q', k: 'black-p'};
const blank = '.'.repeat(W * H);
// a position from a few pieces: {a9: 'r', ...}
const at = o => {const b = [...blank]; for (const [s, p] of Object.entries(o)) b[(H - +s.slice(1)) * W + 'abcd'.indexOf(s[0])] = p; return b.join('')};
const idx = s => (H - +s.slice(1)) * W + 'abcd'.indexOf(s[0]);
// a line written as moves on a board: each step the board after it, and the squares it came from and went to
function steps(b0, moves, caps = []) {
  const out = [{b: b0, cap: caps[0] || ''}]; let b = b0;
  moves.forEach((m, k) => {
    const [f, t, p] = m.split(/[-x=]/), from = idx(f), to = idx(t), a = [...b]; a[to] = m.includes('=') ? m.split('=')[1] : a[from]; a[from] = '.';
    if (p && !m.includes('=')) void p; b = a.join(''); out.push({b, from, to, cap: caps[k + 1] || ''});
  });
  return out;
}

// ---------- the leaves ----------
const L = (en, es) => tt(en, es);
const RULES = [
  {kind: 'title'},
  {h: L('The board', 'El tablero'), p: [
    L('Four files, a to d, and nine ranks. White sits at rank 1, black at rank 9, the phone flat on the table between you.', 'Cuatro columnas, de la a a la d, y nueve filas. Las blancas se sientan en la fila 1, las negras en la 9, con el teléfono plano en la mesa entre los dos.'),
    L('Each side starts with a rook, a knight, its red queen and a bishop, and four pawns in front of them.', 'Cada lado empieza con una torre, un caballo, su reina roja y un alfil, y cuatro peones adelante.')],
   line: steps(START, [])},
  {h: L('The pieces', 'Las piezas'), p: [
    L('They move as in chess. A pawn steps one forward, two from its first rank, and takes diagonally forward. No en passant, no castling.', 'Se mueven como en el ajedrez. Un peón avanza uno, dos desde su primera fila, y come en diagonal hacia adelante. No hay captura al paso ni enroque.'),
    L('The red queen is a queen, and your life. Worth, in pawns: bishop 2, knight 3, rook 5, red queen 9.', 'La reina roja es una dama, y es tu vida. Lo que vale cada una, en peones: alfil 2, caballo 3, torre 5, reina roja 9.')],
   vals: [['P', 1], ['B', 2], ['N', 3], ['R', 5], ['Q', 9]]},
  {h: L('Winning', 'Cómo se gana'), p: [
    L('There is no check. A side that has lost its red queen and all its pawns has lost.', 'No hay jaque. Pierde el lado que se quedó sin su reina roja y sin peones.'),
    L('Take the red queen, then the pawns. Here the rook takes her, and the bishop the last black pawn.', 'Comé la reina roja, después los peones. Acá la torre se la come, y el alfil al último peón negro.')],
   line: steps(at({d1: 'R', a3: 'B', d8: 'q', b5: 'p', a2: 'P'}), ['d1xd8', 'b5-b4', 'a3xb4'])},
  {h: L('Two against one', 'Dos contra uno'), p: [
    L('When a capture leaves one side with a single piece and the other with two or more, the bigger side wins on the spot.', 'Cuando una captura deja a un lado con una sola pieza y al otro con dos o más, el lado más grande gana ahí mismo.'),
    L('Only with its red queen on the board. Without her the game goes on, and the win comes the moment she is crowned again.', 'Solo con su reina roja en el tablero. Sin ella el juego sigue, y la victoria llega en cuanto la vuelve a coronar.'),
    L('A capture that ends the game ends it: there is no taking back.', 'Una captura que termina el juego lo termina: no hay recaptura.')],
   line: steps(at({c6: 'Q', a2: 'P', c5: 'n', b8: 'p'}), ['c6-c5'])},
  {h: L('Crowning', 'Coronar'), p: [
    L('A pawn on the last rank becomes one of your own pieces that has been taken, your pick: the red queen too.', 'Un peón en la última fila se convierte en una de tus piezas que te comieron, la que elijas: también la reina roja.'),
    L('With nothing taken, it may not step there.', 'Si no te comieron nada, no puede pisar esa fila.')],
   line: steps(at({b8: 'P', d9: 'r', a1: 'R', c3: 'p', b2: 'q'}), ['b8-b9=Q']), caught: 'Q'},
  {h: L('The last pawn', 'El último peón'), p: [
    L('The moment a side has no red queen and a single pawn, that pawn becomes a king: it steps one square any way.', 'En cuanto un lado no tiene reina roja y le queda un solo peón, ese peón se vuelve rey: avanza una casilla en cualquier dirección.'),
    L('It is your last life. A king that reaches the last rank is crowned the red queen, there and then.', 'Es tu última vida. Un rey que llega a la última fila se corona reina roja, ahí mismo.')],
   line: steps(at({c7: 'K', a2: 'q', b9: 'r', d6: 'p'}), ['c7-c8', 'a2-a3', 'c8-c9=Q'])},
  {h: L('Draws, and the clock', 'Tablas, y el reloj'), p: [
    L('Draws are chess\'s: the same position three times, fifty moves each without a capture or a pawn move, or a side with no legal move.', 'Las tablas son las del ajedrez: la misma posición tres veces, cincuenta jugadas cada uno sin capturas ni movimientos de peón, o un lado sin jugada legal.'),
    L('Each player has a clock: 1, 5 or 10 minutes, held down before the game to pick. Move, then tap your clock: the board turns to the other side.', 'Cada jugador tiene su reloj: 1, 5 o 10 minutos; se mantiene apretado antes de la partida para elegir. Mové y después tocá tu reloj: el tablero gira hacia el otro lado.')]},
  {kind: 'part', h: L('Openings', 'Aperturas'), p: [L('The first moves most played in the arena, by its players and its engine, each with how it went: white\'s wins, the draws, black\'s wins.', 'Las primeras jugadas más jugadas en la arena, por sus jugadores y su motor, cada una con cómo le fue: victorias de las blancas, tablas, victorias de las negras.')]},
];
const sorted = xs => xs.slice().sort((a, b) => b.n - a.n).map(o => ({...o, vars: o.vars.slice().sort((a, b) => b.n - a.n)}));
const OPEN = sorted(data.openings).map(o => ({kind: 'open', side: 'w', o}));
const DEF = [{kind: 'part', h: L('Defenses', 'Defensas'), p: [L('Black\'s answers, the same games seen from the other side, each with the openings it met.', 'Las respuestas de las negras, las mismas partidas vistas del otro lado, cada una con las aperturas que enfrentó.')]}]
  .concat(sorted(data.defenses).map(o => ({kind: 'open', side: 'b', o})));
const LEAVES = [...RULES, ...OPEN, ...DEF];

// ---------- a board on a leaf: a printed diagram whose pieces stand on it, stepped back and forth ----------
function diagram(line, opt = {}) {
  const el = document.createElement('div'); el.className = 'rb-diag';
  el.innerHTML = `<div class="rb-board">${Array.from({length: W * H}, (_, i) => `<i class="${(i % W + ((i / W) | 0)) % 2 ? 'd' : ''}" data-i="${i}"></i>`).join('')}<span class="rb-men"></span><svg class="rb-arrow" viewBox="0 0 4 9" preserveAspectRatio="none" aria-hidden="true"><path/></svg></div>` +
    // the keys printed as the page's own words: a hand pointing back, the move, a hand pointing on
    (line.length > 1 ? `<div class="rb-step"><button type="button" class="rb-k" data-d="-1"><span class="rb-hand" aria-hidden="true">☜</span> ${L('back', 'atrás')}</button><b class="rb-n"></b><button type="button" class="rb-k" data-d="1">${L('on', 'sigue')} <span class="rb-hand" aria-hidden="true">☞</span></button></div>` : '');
  const men = el.querySelector('.rb-men'), cells = [...el.querySelectorAll('.rb-board i')];
  let k = opt.start ?? 0, ids = new Map(), nid = 0;
  const put = (m, i) => {m.style.left = (i % W) * 25 + '%'; m.style.top = ((i / W) | 0) * 100 / H + '%'};
  function paint(slide) {
    const s = line[k], b = s.b, prev = slide ? line[k - slide] : null;
    // the piece that moved is carried to its new square, both ways; the rest are laid as they stand
    const keep = new Map();
    if (prev && slide > 0 && s.from != null) {const m = ids.get(s.from); if (m) {keep.set(s.to, m); ids.delete(s.from); if (b[s.to] !== prev.b[s.from]) m.dataset.p = b[s.to]}}
    if (prev && slide < 0) {const mv = line[k + 1]; const m = ids.get(mv.to); if (m) {keep.set(mv.from, m); ids.delete(mv.to); m.dataset.p = b[mv.from]}}
    for (const [i, m] of ids) {if (b[i] !== '.' && b[i] === m.dataset.p && !keep.has(i)) keep.set(i, m); else m.remove()}
    ids = new Map();
    [...b].forEach((p, i) => {
      if (p === '.') return;
      let m = keep.get(i);
      if (!m) {m = document.createElement('span'); m.className = 'rb-man'; men.append(m); m.dataset.id = nid++; if (slide) {m.classList.add('fresh'); requestAnimationFrame(() => requestAnimationFrame(() => m.classList.remove('fresh')))}}
      if (m.dataset.p !== p || !m.firstChild) m.innerHTML = figurine(p); m.dataset.p = p;
      m.style.zIndex = 2 + ((i / W) | 0); put(m, i); ids.set(i, m);
    });
    for (const m of men.children) if (![...ids.values()].includes(m)) m.remove();
    // the move just played, as the book marks it: an arrow from where the piece stood to where it went, in the red ink
    const ar = el.querySelector('.rb-arrow path');
    if (s.from != null) {
      const fx = s.from % W + .5, fy = ((s.from / W) | 0) + .5, tx = s.to % W + .5, ty = ((s.to / W) | 0) + .5, d = Math.hypot(tx - fx, ty - fy), ux = (tx - fx) / d, uy = (ty - fy) / d;
      const ex = tx - ux * .34, ey = ty - uy * .34, hx = ex - ux * .26, hy = ey - uy * .26;
      ar.setAttribute('d', `M${fx + ux * .2} ${fy + uy * .2}L${hx} ${hy}M${ex} ${ey}L${hx - uy * .13} ${hy + ux * .13}L${hx + uy * .13} ${hy - ux * .13}Z`);
      ar.parentElement.classList.remove('drawn'); void ar.parentElement.offsetWidth; ar.parentElement.classList.add('drawn');
    } else ar.setAttribute('d', '');
    void cells;
    const n = el.querySelector('.rb-n'); if (n) n.textContent = opt.label ? opt.label(k) : k ? `${k} / ${line.length - 1}` : L('the start', 'el inicio');
    for (const b2 of el.querySelectorAll('.rb-k')) b2.disabled = +b2.dataset.d < 0 ? k === 0 : k === line.length - 1;
    opt.onStep?.(k);
  }
  el.addEventListener('click', e => {
    const b2 = e.target.closest('.rb-k'); if (!b2 || b2.disabled) return;
    const d = +b2.dataset.d; k += d; paint(d); haptic(6); snd.key?.('tap');
  });
  paint(0);
  el.reset = (l2, st = 0) => {line = l2; k = st; men.textContent = ''; ids.clear(); paint(0); const st2 = el.querySelector('.rb-step'); if (st2) st2.hidden = line.length < 2};
  return el;
}

// an opening's leaf: its name, what it is, how it did, its line on the board and its variations
function openLeaf(page, side, o) {
  const pct = (x, n) => Math.round(100 * x / n) + '%';
  page.innerHTML = `<header class="rb-head"><small>${side === 'w' ? L('Opening', 'Apertura') : L('Defense', 'Defensa')}</small><h2>${o.name}</h2></header><p class="rb-about">${o.about || ''}</p>
    <div class="rb-score" aria-label="${L('How it went', 'Cómo le fue')}"><i style="flex:${o.w || .01}" class="w"></i><i style="flex:${o.d || .01}" class="dr"></i><i style="flex:${o.b || .01}" class="b"></i></div>
    <p class="rb-score-t"><span>${L('White', 'Blancas')} ${pct(o.w, o.n)}</span><span>${L('Draws', 'Tablas')} ${pct(o.d, o.n)}</span><span>${L('Black', 'Negras')} ${pct(o.b, o.n)}</span><span class="rb-games">${o.n} ${L('games', 'partidas')}</span></p>
    <div class="rb-body"><div class="rb-vars" role="tablist"></div></div>`;
  const body = page.querySelector('.rb-body'), vars = page.querySelector('.rb-vars');
  const lineOf = v => [{b: data.start}, ...v.line.map(m => ({b: m.b, from: m.from, to: m.to, san: m.san}))];
  let cur = lineOf(o.vars[0]);
  const d = diagram(cur, {start: Math.min(2, cur.length - 1), label: k => k ? `${Math.ceil(k / 2)}${k % 2 ? '.' : '…'} ${cur[k].san}` : L('the start', 'el inicio')});
  body.prepend(d);
  o.vars.slice(0, 4).forEach((v, j) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rb-var'; b.setAttribute('aria-pressed', j === 0);
    b.innerHTML = `<span class="rb-box" aria-hidden="true"></span><span><b>${v.name}</b><small>${v.n} ${L('games', 'partidas')} · ${pct(v.w, v.n)} / ${pct(v.d, v.n)} / ${pct(v.b, v.n)}</small></span>`;
    b.onclick = () => {cur = lineOf(v); for (const x of vars.children) x.setAttribute('aria-pressed', x === b); d.reset(cur, Math.min(2, cur.length - 1)); haptic(6); snd.key?.('tap')};
    vars.append(b);
  });
}
function ruleLeaf(page, r, n) {
  if (r.kind === 'title') {
    page.classList.add('rb-title');
    page.innerHTML = `<div class="rb-mark" aria-hidden="true"></div><h1>Red Chess</h1><p class="rb-sub">${L('The rules, and the openings', 'Las reglas, y las aperturas')}</p>
      <ol class="rb-toc">${LEAVES.map((x, j) => x.h && (x.kind !== 'open') ? `<li><button type="button" data-go="${j}"><span>${x.h}</span><i></i><b>${j + 1}</b></button></li>` : '').join('')}</ol>`;
    return;
  }
  if (r.kind === 'part') {page.classList.add('rb-part'); page.innerHTML = `<h2>${r.h}</h2>${r.p.map(x => `<p>${x}</p>`).join('')}`; return}
  page.innerHTML = `<header class="rb-head"><small>${L('Rule', 'Regla')} ${n}</small><h2>${r.h}</h2></header><div class="rb-body col"><div class="rb-text">${r.p.map(x => `<p>${x}</p>`).join('')}</div></div>`;
  const body = page.querySelector('.rb-body');
  if (r.line) body.append(diagram(r.line, {start: 0}));
  if (r.vals) body.append(Object.assign(document.createElement('div'), {className: 'rb-vals', innerHTML: r.vals.concat([['K', '∞']]).map(([p, v]) => `<span>${figurine(p)}<b>${v}</b></span>`).join('')}));
}

// ---------- the press's slips (Marcos, 20 Dec: "Printing mistakes happen from time to time not everywhere ... the line
// all blotched instead of just some parts"): most pages print clean; now and then one page carries a slip in one spot of
// its board or score, a smear, ink starved to specks or ink run thick, sharp elsewhere. Each filter keeps the page as
// printed and lays the slipped copy over it only inside a few soft patches of a slow noise.
const SLIPS = [['smear', 11], ['starved', 4], ['heavy', 23], ['smear', 37], ['starved', 52], ['heavy', 8]];
const MISPRINTS = SLIPS.map(([kind, seed], k) => {
  const slip = kind === 'smear'
    ? `<feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="${seed}" result="g"/><feDisplacementMap in="SourceGraphic" in2="g" scale="5" xChannelSelector="R" yChannelSelector="G" result="w"/><feOffset in="SourceGraphic" dx="1.6" dy=".9"/><feComponentTransfer result="gh"><feFuncA type="linear" slope=".4"/></feComponentTransfer><feBlend in="w" in2="gh" mode="multiply" result="s"/>`
    : kind === 'heavy'
      ? `<feMorphology in="SourceGraphic" operator="erode" radius=".7" result="t"/><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="1" seed="${seed}" result="g"/><feDisplacementMap in="t" in2="g" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="s"/>`
      : `<feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="${seed}" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 0 0 0 -4.1" result="h"/><feComposite in="SourceGraphic" in2="h" operator="out" result="o"/><feFlood style="flood-color:var(--paper)"/><feComposite in2="h" operator="in" result="w"/><feMerge result="s"><feMergeNode in="o"/><feMergeNode in="w"/></feMerge>`;
  return `<filter id="rb-slip${k}" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">${slip}` +
    `<feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="2" seed="${seed + 5}" result="p"/>` +
    `<feColorMatrix in="p" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 14 0 0 0 -9.6" result="m"/>` +
    `<feComposite in="s" in2="m" operator="in" result="a"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="a"/></feMerge></filter>`;
}).join('');
// which pages slip: about one in four, each with its own kind and place
const slipOf = j => [-1, -1, 0, -1, -1, 1, -1, -1, -1, 2, -1, -1, 3, -1, -1, -1, 4, -1, -1, 5, -1][j % 21];

// ---------- the book ----------
const book = document.createElement('section'); book.className = 'rb'; book.hidden = true; book.setAttribute('aria-label', L('The book of Red Chess', 'El libro del Red Chess'));
book.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${MISPRINTS}</svg><div class="rb-bg"></div><div class="rb-stage"><div class="rb-bk"><i class="rb-back"></i><i class="rb-edge"></i><div class="rb-leaves"></div>
  <div class="rb-lid"><i class="rb-out"><i class="bk-queen"></i><i class="bk-rule"></i><b class="bk-name">Red Chess</b></i><i class="rb-in"></i></div></div></div>
  <button type="button" class="rb-home" aria-label="${L('Back to the box', 'Volver a la caja')}"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/></svg></button>`;
rs.append(book);
const stage = book.querySelector('.rb-stage'), bk = book.querySelector('.rb-bk'), lid = book.querySelector('.rb-lid'), leavesEl = book.querySelector('.rb-leaves');
const leaves = [];
let rn = 0;
LEAVES.forEach((r, j) => {
  const pg = document.createElement('article'); pg.className = 'rb-leaf'; pg.dataset.j = j;
  if (slipOf(j) >= 0) pg.style.setProperty('--slip', `url(#rb-slip${slipOf(j)})`);
  const face = document.createElement('div'); face.className = 'rb-face'; pg.append(face, Object.assign(document.createElement('i'), {className: 'rb-backside'}));
  if (r.kind === 'open') openLeaf(face, r.side, r.o); else ruleLeaf(face, r, r.h && !r.kind ? ++rn : 0);
  face.insertAdjacentHTML('beforeend', `<span class="rb-pn">${j + 1}</span>`);
  leavesEl.append(pg); leaves.push(pg);
});
// no footer (Marcos, 20 Dec: "No hunny footer, just a floating button with the four square icon to go back, 3d page
// flip by default"): the leaves turn by the finger, or from the contents; the key takes the book home
// a leaf turned is up over the hinge, out of sight above; the open one lies flat; the rest wait under it
let page = 0, open = false, busy = false, tile = null;
const turnOf = new Float32Array(LEAVES.length);   // 0 flat, 1 turned over the top
function lay() {
  leaves.forEach((pg, j) => {
    const f = turnOf[j];
    pg.style.transform = `rotateX(${-180 * f}deg)`; pg.style.zIndex = f > .5 ? 200 + j : 100 - j;
    // over the top and gone, or waiting deep under the open one: not drawn
    pg.style.visibility = f > .995 || j > page + 1 && f < .01 ? 'hidden' : 'visible';
    pg.style.setProperty('--lit', (1 - Math.abs(f - .5) * 2).toFixed(3));
  });
}
// a spring from where a leaf is to where it goes; both ways the same (Both ways)
function swing(get, set, to, {w = 16, z = .8} = {}) {
  return new Promise(res => {
    if (reduce.matches) {set(to); res(); return}
    let x = get(), v = 0, last = performance.now();
    const step = now => {
      const dt = Math.min(.033, (now - last) / 1000); last = now;
      for (let i = 0; i < 4; i++) {const h = dt / 4; v += (w * w * (to - x) - 2 * z * w * v) * h; x += v * h}
      set(x);
      if (Math.abs(to - x) < .001 && Math.abs(v) < .01) {set(to); res()} else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
async function turn(d) {
  const j = d > 0 ? page : page - 1; if (j < 0 || j >= LEAVES.length - (d > 0 ? 1 : 0)) return;
  page += d; lay(); haptic(6); snd.key?.('tap');
  await swing(() => turnOf[j], x => {turnOf[j] = x; lay()}, d > 0 ? 1 : 0, {w: 13, z: .82});
}
async function goTo(n) {
  if (n === page) return;
  const d = n > page ? 1 : -1;
  // the leaves between go over together, each a beat after the last
  const js = d > 0 ? Array.from({length: n - page}, (_, k) => page + k) : Array.from({length: page - n}, (_, k) => page - 1 - k);
  page = n; lay(); haptic(8);
  await Promise.all(js.slice(-6).map((j, k) => new Promise(r => setTimeout(r, k * 55)).then(() => swing(() => turnOf[j], x => {turnOf[j] = x; lay()}, d > 0 ? 1 : 0, {w: 13, z: .82}))));
  for (const j of js) turnOf[j] = d > 0 ? 1 : 0; lay();
}
// ---- the finger: up turns the leaf over, down brings the last one back; at the first leaf a pull down shuts the
// book, and a swipe to the right does from anywhere
let g = null;
book.addEventListener('pointerdown', e => {
  if (!open || busy || e.target.closest('button')) return;
  g = {x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now(), j: -1, mode: ''};
});
book.addEventListener('pointermove', e => {
  if (!g || e.pointerId !== g.id) return;
  const dx = e.clientX - g.x, dy = e.clientY - g.y, h = bk.offsetHeight || 500;
  if (!g.mode) {
    if (Math.hypot(dx, dy) < 9) return;
    g.mode = Math.abs(dx) > Math.abs(dy) * 1.3 ? (dx > 0 ? 'away' : 'none') : dy < 0 ? (page < LEAVES.length - 1 ? 'up' : 'none') : page > 0 ? 'down' : 'shut';
    g.j = g.mode === 'up' ? page : page - 1;
    try {book.setPointerCapture(e.pointerId)} catch {}
  }
  if (g.mode === 'up') {turnOf[g.j] = Math.min(1, Math.max(0, -dy / (h * .9))); lay()}
  else if (g.mode === 'down') {turnOf[g.j] = 1 - Math.min(1, Math.max(0, dy / (h * .9))); lay()}
  else if (g.mode === 'shut' || g.mode === 'away') {const k = Math.max(0, g.mode === 'shut' ? dy : dx); stage.style.translate = g.mode === 'shut' ? `0 ${k * .55}px` : `${k * .55}px 0`; g.k = k}
});
function lift(e) {
  if (!g || e.pointerId !== g.id) return;
  const s = g; g = null; const dt = (performance.now() - s.t) / 1000, dy = e.clientY - s.y, dx = e.clientX - s.x, h = bk.offsetHeight || 500;
  if (s.mode === 'up' || s.mode === 'down') {
    const f = turnOf[s.j], fling = (s.mode === 'up' ? -dy : dy) / Math.max(.08, dt);
    const go = s.mode === 'up' ? f > .35 || fling > 900 : f < .65 || fling > 900;
    if (go) page += s.mode === 'up' ? 1 : -1;
    lay(); if (go) {haptic(6); snd.key?.('tap')}
    swing(() => turnOf[s.j], x => {turnOf[s.j] = x; lay()}, s.mode === 'up' ? (go ? 1 : 0) : (go ? 0 : 1), {w: 13, z: .82});
  } else if (s.mode === 'shut' || s.mode === 'away') {
    if ((s.k || 0) > Math.min(140, h * .22) || (s.k || 0) / Math.max(.08, dt) > 700) shut();
    else swing(() => parseFloat(stage.style.translate.split(' ')[s.mode === 'shut' ? 1 : 0]) || 0, x => stage.style.translate = s.mode === 'shut' ? `0 ${x}px` : `${x}px 0`, 0, {w: 18, z: .9});
  }
}
book.addEventListener('pointerup', lift); book.addEventListener('pointercancel', lift);
book.addEventListener('click', e => {
  const go = e.target.closest('[data-go]'); if (go) {goTo(+go.dataset.go); return}
  if (e.target.closest('.rb-home')) shut();
});

// ---- out of its tile and back: the same book, carried; the cover swings up on its hinge once it is in place ----
let lidAt = 0;
const setLid = x => {lidAt = x; lid.style.visibility = x > .995 ? 'hidden' : 'visible'; lid.style.transform = `rotateX(${-178 * x}deg)`; lid.style.setProperty('--lit', (1 - Math.abs(x - .5) * 2).toFixed(3)); bk.style.setProperty('--open', x.toFixed(3))};
function carry(p, A, B) {   // the book from its tile's box (p = 0) to the whole frame (p = 1); laid, never stretched
  const F = book.getBoundingClientRect(), k = 1 - p, lerp = (a, b) => a * k + b * p;
  Object.assign(bk.style, {left: lerp(A.left - F.left, 0) + 'px', top: lerp(A.top - F.top, 0) + 'px', width: lerp(A.width, B.width) + 'px', height: lerp(A.height, B.height) + 'px'});
  bk.style.setProperty('--r', lerp(3, 0) + 'px');
}
const unlay = () => {for (const k of ['left', 'top', 'width', 'height']) bk.style[k] = ''};
document.addEventListener('rq-book', async e => {
  if (open || busy) return; busy = true; tile = e.detail;
  const mini = tile.querySelector('.rq-book');
  book.hidden = false; rs.classList.add('book-on'); setLid(0); stage.style.translate = '';
  await new Promise(r => requestAnimationFrame(r));
  const A = mini.getBoundingClientRect(), B = bk.getBoundingClientRect();
  carry(0, A, B); tile.classList.add('hold'); haptic(8); snd.fly?.();
  await swing(() => 0, p => {carry(p, A, B); book.style.setProperty('--in', Math.min(1, p).toFixed(3))}, 1, {w: 14, z: .78}).catch(() => {});
  unlay();
  snd.key?.('open');
  await swing(() => lidAt, setLid, 1, {w: 9, z: .8});
  open = true; busy = false; lay();
});
async function shut() {
  if (!open || busy) return; busy = true; open = false; haptic(8); snd.key?.('close');
  stage.style.translate = '';
  if (page) await goTo(0);
  await swing(() => lidAt, setLid, 0, {w: 11, z: .9});
  const mini = tile.querySelector('.rq-book'), A = mini.getBoundingClientRect(), B = bk.getBoundingClientRect();
  snd.fly?.();
  await swing(() => 1, p => {carry(p, A, B); book.style.setProperty('--in', Math.max(0, p).toFixed(3))}, 0, {w: 15, z: 1});
  tile.classList.remove('hold'); rs.classList.remove('book-on'); book.hidden = true; unlay(); busy = false;
}
lay();
void LANG;
