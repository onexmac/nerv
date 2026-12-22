// The book of Red Queen's rules, called Red Chess until 22 Dec (Marcos, 20 Dec: "Let's put a hunny style book on the right of the board, that has the red
// queen as cover (red book white queen actually, when it opens it has the rulebook and the explanation of the openings
// (interactive pages inside the book)"). Hunny's way: a bound thing, boards past a block of leaves, cloth with a stamp,
// bound at the top as a notepad is, so its cover and its leaves turn up and over. The book on its tile is the book that
// opens: it flies from its place and grows to the whole frame, its pages as big as the screen as Hunny's are (Marcos,
// 20 Dec: "Pages on hunny app are whole screen"), and its cover swings up on the hinge; its leaves turn the same way, following the finger up (next) or down (back). Closing, the same way home.
// The leaves: the rules, each with a board to play through, then the openings most played (openings-data.js, from the
// arena), one a leaf, its line stepped a move at a time, its variations one tap away.
import data from './openings-data.js';
import {figurine} from './figurines.js';
import {PageCurl, foldAt, foldY, pulled, solveU, rgb, Spring, Tracker, SPRINGS, rubber, Clock, grainTile, GRAIN} from './curl.js';
import {paintLeaf, ready} from './leafpaint.js';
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
  {kind: 'toc'},
  // chess's basics come first (Marcos, 20 Dec: "Red chess rule book should have the chess basics as well"): how each piece
  // moves and takes, one leaf a piece with its board, marked as chess's, before the rules that are Red Chess's own; the
// contents name only their part, so it still fits its leaf
  {kind: 'part', h: L('Chess, first', 'Primero, el ajedrez'), p: [L('Red Queen is played with chess\'s pieces, and they move as they do in chess. The next five pages show how. If you know them, the rules start after.', 'Red Queen se juega con las piezas del ajedrez, y se mueven como en el ajedrez. Las cinco páginas que siguen muestran cómo. Si ya las conocés, las reglas empiezan después.')]},
  {kind: 'basic', h: L('The pawn', 'El peón'), p: [
    L('A pawn steps one square straight ahead, or two from its first rank. It never steps back.', 'Un peón avanza una casilla derecho hacia adelante, o dos desde su primera fila. Nunca retrocede.'),
    L('It takes one square diagonally forward, never straight ahead.', 'Come una casilla en diagonal hacia adelante, nunca de frente.')],
   line: steps(at({b2: 'P', c5: 'p'}), ['b2-b4', 'b4xc5'])},
  {kind: 'basic', h: L('The rook', 'La torre'), p: [
    L('A rook slides as far as it likes along its rank or its file, until a piece stands in the way.', 'Una torre se desliza todo lo que quiera por su fila o su columna, hasta que una pieza se le cruce.'),
    L('To take, a piece lands on an enemy\'s square, and the enemy leaves the board. Every piece takes this way.', 'Para comer, una pieza cae en la casilla de una enemiga, y la enemiga sale del tablero. Todas las piezas comen así.')],
   line: steps(at({a1: 'R', d7: 'p'}), ['a1-d1', 'd1xd7'])},
  {kind: 'basic', h: L('The bishop', 'El alfil'), p: [
    L('A bishop slides along the diagonals, as far as it likes.', 'Un alfil se desliza por las diagonales, todo lo que quiera.'),
    L('It stays on squares of its own colour all game.', 'Se queda toda la partida en casillas de su mismo color.')],
   line: steps(at({a2: 'B', b7: 'p'}), ['a2-d5', 'd5xb7'])},
  {kind: 'basic', h: L('The knight', 'El caballo'), p: [
    L('A knight jumps in an L: two squares one way, then one to the side.', 'Un caballo salta en L: dos casillas para un lado, y una de costado.'),
    L('It is the only piece that leaps over others.', 'Es la única pieza que salta por encima de las demás.')],
   line: steps(at({b1: 'N', a2: 'P', b2: 'P', c2: 'P', b6: 'p'}), ['b1-c3', 'c3-d5', 'd5xb6'])},
  {kind: 'basic', h: L('The queen', 'La dama'), p: [
    L('The queen moves as a rook and as a bishop: any way, in a straight line, as far as she likes.', 'La dama se mueve como torre y como alfil: para cualquier lado, en línea recta, todo lo que quiera.'),
    L('In this game she is the red queen, and your life.', 'En este juego es la reina roja, y es tu vida.')],
   line: steps(at({c1: 'Q', a8: 'p'}), ['c1-c6', 'c6xa8'])},
  {h: L('The board', 'El tablero'), p: [
    L('Four files, a to d, and nine ranks. White sits at rank 1, black at rank 9, the phone flat on the table between you.', 'Cuatro columnas, de la a a la d, y nueve filas. Las blancas se sientan en la fila 1, las negras en la 9, con el teléfono plano en la mesa entre los dos.'),
    L('Each side starts with a rook, a knight, its red queen and a bishop, and four pawns in front of them.', 'Cada lado empieza con una torre, un caballo, su reina roja y un alfil, y cuatro peones adelante.')],
   line: steps(START, [])},
  {h: L('The pieces', 'Las piezas'), p: [
    L('They move as in chess. A pawn steps one forward, two from its first rank, and takes diagonally forward. No en passant, no castling.', 'Se mueven como en el ajedrez. Un peón avanza uno, dos desde su primera fila, y come en diagonal hacia adelante. No hay captura al paso ni enroque.'),
    L('The red queen is a queen, and your life. Worth, in pawns: bishop 2, knight 3, rook 5, red queen 9.', 'La reina roja es una dama, y es tu vida. Lo que vale cada una, en peones: alfil 2, caballo 3, torre 5, reina roja 9.')],
   vals: [['P', 1], ['B', 2], ['N', 3], ['R', 5], ['Q', 9]]},
  {h: L('Winning', 'Cómo se gana'), p: [
    L('There is no check until a side is down to its king (below). A side that has lost its red queen and all its pawns has lost.', 'No hay jaque hasta que a un lado le queda su rey (más adelante). Pierde el lado que se quedó sin su reina roja y sin peones.'),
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
    L('It is your last life. A king that reaches the last rank is crowned the red queen, there and then.', 'Es tu última vida. Un rey que llega a la última fila se corona reina roja, ahí mismo.'),
    L('As in chess it is never taken: you may not leave it attacked, and attacked with no way out is checkmate, and you have lost.', 'Como en el ajedrez, nunca se come: no podés dejarlo atacado, y atacado y sin salida es jaque mate, y perdiste.')],
   line: steps(at({c7: 'K', a2: 'q', b9: 'r', d6: 'p'}), ['c7-c8', 'a2-a3', 'c8-c9=Q'])},
  {h: L('Draws, and the clock', 'Tablas, y el reloj'), p: [
    L('Draws are chess\'s: the same position three times, fifty moves each without a capture or a pawn move, or a side with no legal move and its king not attacked.', 'Las tablas son las del ajedrez: la misma posición tres veces, cincuenta jugadas cada uno sin capturas ni movimientos de peón, o un lado sin jugada legal y con su rey sin atacar.'),
    L('Each player has a clock, set as grandmasters play: 1 minute and 1 second a move, 5 minutes and 3 seconds, or 10 minutes and 5 seconds. White taps theirs to pick the time, and black starts the game by tapping theirs. Move, then tap your clock: your seconds are added and the board turns to the other side.', 'Cada jugador tiene su reloj, como juegan los grandes maestros: 1 minuto y 1 segundo por jugada, 5 minutos y 3 segundos, o 10 minutos y 5 segundos. Las blancas tocan el suyo para elegir el tiempo y las negras arrancan la partida tocando el suyo. Mové y después tocá tu reloj: se te suman tus segundos y el tablero gira hacia el otro lado.'),
    L('A side whose time runs out loses. In chess that is a draw when the other side could never win; in Red Queen the other side always can, so the flag always loses.', 'Pierde el lado al que se le acaba el tiempo. En el ajedrez es tablas si el otro lado ya no podría ganar nunca; en Red Queen siempre puede, así que quedarse sin tiempo siempre pierde.')]},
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
  el.innerHTML = `<div class="rb-board">${Array.from({length: W * H}, (_, i) => `<i class="${(i % W + ((i / W) | 0)) % 2 ? 'd' : ''}" data-i="${i}"></i>`).join('')}<span class="rb-men"></span><svg class="rb-arrow" viewBox="0 0 4 9" preserveAspectRatio="none" aria-hidden="true"><path/><path class="nx"/><path class="nx"/></svg>${press()}</div>` +
    // the keys printed on the page: a hand pointing back in its square, the move, a hand pointing on in its square
    (line.length > 1 ? `<div class="rb-step"><button type="button" class="rb-k" data-d="-1" aria-label="${L('Back', 'Atrás')}"><span class="rb-hand" aria-hidden="true">☜</span></button><b class="rb-n"></b><button type="button" class="rb-k" data-d="1" aria-label="${L('On', 'Sigue')}"><span class="rb-hand" aria-hidden="true">☞</span></button></div>` : '');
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
    const [ar, ...nx] = el.querySelectorAll('.rb-arrow path');
    const arrow = mv => {
      if (!mv || mv.from == null) return '';
      const fx = mv.from % W + .5, fy = ((mv.from / W) | 0) + .5, tx = mv.to % W + .5, ty = ((mv.to / W) | 0) + .5, d = Math.hypot(tx - fx, ty - fy), ux = (tx - fx) / d, uy = (ty - fy) / d;
      const ex = tx - ux * .34, ey = ty - uy * .34, hx = ex - ux * .26, hy = ey - uy * .26;
      return `M${fx + ux * .2} ${fy + uy * .2}L${hx} ${hy}M${ex} ${ey}L${hx - uy * .13} ${hy + ux * .13}L${hx + uy * .13} ${hy - ux * .13}Z`;
    };
    // at the start the board already reads (Marcos, 20 Dec: "The interactive board should have one or two arrows at the
    // beginning so it can be understood without interaction. Interaction helps then"): the line's first move or two are
    // printed on it ahead, the second fainter; stepping on, each arrow is the move just played
    ar.setAttribute('d', arrow(s));
    nx.forEach((p2, j) => p2.setAttribute('d', s.from == null && k === 0 ? arrow(line[j + 1]) : ''));
    if (s.from != null || slide) {ar.parentElement.classList.remove('drawn'); void ar.parentElement.offsetWidth; ar.parentElement.classList.add('drawn')}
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
  page.innerHTML = `<header class="rb-head rb-oh"><small>${side === 'w' ? L('Opening', 'Apertura') : L('Defense', 'Defensa')}</small><h2>${o.name}</h2></header><p class="rb-about">${o.about || ''}</p>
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
// the pages as the Pooh book's (Hunny, Winnie-the-Pooh; Marcos, 20 Dec: "Like a Pooh book, your rulebook doesn't match
// the design"): a title page, a page of contents, and each rule opening as its chapters do, a kicker in small capitals,
// the title in red capitals, the first letter dropped in red
const NUM = [L('One', 'Uno'), L('Two', 'Dos'), L('Three', 'Tres'), L('Four', 'Cuatro'), L('Five', 'Cinco'), L('Six', 'Seis'), L('Seven', 'Siete'), L('Eight', 'Ocho'), L('Nine', 'Nueve')];
const folio = j => j - 1;   // the title and the contents go unnumbered; the first rule is page 1
const drop = x => `<span class="rb-drop">${x[0]}</span>${x.slice(1)}`;
function ruleLeaf(page, r, n) {
  if (r.kind === 'title') {
    page.classList.add('rb-title');
    page.innerHTML = `<div><h1>Red Queen</h1><p class="rb-sub">${L('The rules, and the openings', 'Las reglas, y las aperturas')}</p></div>
      <div class="rb-imp"><b>Red Queen</b><span>2026</span></div>`;
    return;
  }
  if (r.kind === 'toc') {
    let k = 0;
    page.classList.add('rb-contents');
    page.innerHTML = `<h2 class="rb-ch">${L('Contents', 'Contenido')}</h2>
      <ol class="rb-toc">${LEAVES.map((x, j) => x.h && x.kind !== 'open' && x.kind !== 'basic' ? `<li><button type="button" data-go="${j}"><span>${x.kind ? '' : `<small>${L('Rule', 'Regla')} ${NUM[k++]}</small>`}${x.h}</span><b>${folio(j)}</b></button></li>` : '').join('')}</ol>`;
    return;
  }
  if (r.kind === 'part') {page.classList.add('rb-part'); page.innerHTML = `<h2>${r.h}</h2><i class="rb-orn" aria-hidden="true"></i>${r.p.map(x => `<p>${x}</p>`).join('')}`; return}
  page.innerHTML = `<header class="rb-head"><small>${r.kind === 'basic' ? L('Chess', 'Ajedrez') : `${L('Rule', 'Regla')} ${NUM[n - 1]}`}</small><h2>${r.h}</h2></header><div class="rb-body col"><div class="rb-text">${r.p.map((x, k) => `<p>${k ? x : drop(x)}</p>`).join('')}</div></div>`;
  const body = page.querySelector('.rb-body');
  if (r.line) body.append(diagram(r.line, {start: 0}));
  if (r.vals) body.append(Object.assign(document.createElement('div'), {className: 'rb-vals', innerHTML: r.vals.concat([['K', '∞']]).map(([p, v]) => `<span>${figurine(p)}<b>${v}</b></span>`).join('')}));
}

// ---------- the press's slips (Marcos, 20 Dec: "Printing mistakes happen from time to time not everywhere"; "The ink
// blotches you make also on the board borderline and a tiny bit of print smudge in some places (tiniest so it feels
// organic)"; "No stains like this. Just printing errors. And have them on the drawing before the page so they don't
// arrive later"): each board is printed with a few small faults of its own, drawn into it as ink, never a filter laid
// over it, so the picture a turning page carries holds them too (leafpaint.js draws a board's SVG as it stands). Ink
// spread where the press bit into the rule, the rule starved to specks for a stretch, a fleck of ink beside it, and
// now and then the rule printed twice a hair apart. In the board's own units: 400 across, 900 down, the rule's middle
// a few units in from the edge
let presses = 0;
function press() {
  let s = (presses++ * 2654435761 + 977) >>> 0;
  const rnd = () => {s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296};
  const IN = 3.3, PER = 2 * (400 + 900);
  // a point on the rule a length t round it, the way out from the board there and the way along it
  const at = (t, off = 0) => {
    t = ((t % PER) + PER) % PER;
    if (t < 400) return [t, IN - off, 1, 0];
    if (t < 1300) return [400 - IN + off, t - 400, 0, 1];
    if (t < 1700) return [1700 - t, 900 - IN + off, 1, 0];
    return [IN - off, PER - t, 0, 1];
  };
  const r2 = n => n.toFixed(1);
  // a blot: a lump of ink, its edge ragged, longer along the rule than across it
  const blot = (x, y, ax, ay, a, b) => {
    const n = 9, pts = [];
    for (let i = 0; i < n; i++) {
      const th = i / n * 2 * Math.PI, k = .72 + .5 * rnd(), u = Math.cos(th) * a * k, v = Math.sin(th) * b * k;
      pts.push([x + u * ax + v * ay, y + u * ay + v * ax]);
    }
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], m0 = mid(pts[n - 1], pts[0]);
    return `<path class="pi" d="M${r2(m0[0])} ${r2(m0[1])}${pts.map((p, i) => {const m = mid(p, pts[(i + 1) % n]); return `Q${r2(p[0])} ${r2(p[1])} ${r2(m[0])} ${r2(m[1])}`}).join('')}Z"/>`;
  };
  let out = '';
  for (let i = 0, n = 1 + (rnd() * 2.4 | 0); i < n; i++) {
    const [x, y, ax, ay] = at(rnd() * PER, (rnd() - .35) * 2.2);
    out += blot(x, y, ax, ay, 7 + rnd() * 10, 5 + rnd() * 3);
  }
  // starved: the rule thins to specks for a short stretch, paper showing through
  if (rnd() < .55) {
    const t0 = rnd() * PER, len = 14 + rnd() * 26;
    for (let d = 0; d < len; d += 2.2 + rnd() * 3) {
      const [x, y] = at(t0 + d, (rnd() - .5) * 4);
      out += `<circle class="pg" cx="${r2(x)}" cy="${r2(y)}" r="${r2(1.1 + rnd() * 1.3)}"/>`;
    }
  }
  // flecks: a grain or two of ink thrown off beside the rule, outside or in
  for (let i = 0, n = rnd() * 2.6 | 0; i < n; i++) {
    const [x, y] = at(rnd() * PER, (rnd() < .6 ? 1 : -1) * (5 + rnd() * 9));
    out += `<circle class="pi" cx="${r2(x)}" cy="${r2(y)}" r="${r2(1.2 + rnd() * 1.2)}"/>`;
  }
  // doubled: the rule printed again a hair outside itself, faint, for a short way
  if (rnd() < .3) {
    const t0 = rnd() * PER, len = 30 + rnd() * 50, [x0, y0, ax, ay] = at(t0, 4.2), [x1, y1] = at(t0 + len, 4.2);
    if (Math.abs((x1 - x0) * ay - (y1 - y0) * ax) < 1) out += `<path class="pd" d="M${r2(x0)} ${r2(y0)}L${r2(x1)} ${r2(y1)}"/>`;
  }
  return `<svg class="rb-press" viewBox="-12 -12 424 924" preserveAspectRatio="none" aria-hidden="true">${out}</svg>`;
}

// ---------- the book ----------
const book = document.createElement('section'); book.className = 'rb shut'; book.setAttribute('aria-label', L('The book of Red Queen', 'El libro de Red Queen'));
book.innerHTML = `<div class="rb-bg"></div><div class="rb-stage"><div class="rb-bk"><i class="rb-back"></i><i class="rb-edge"></i><div class="rb-leaves"></div>
  <div class="rb-lid"><i class="rb-out rb-cloth"><i class="rb-plate"><i class="rb-queen"></i></i></i><i class="rb-in"></i></div></div></div>
  <button type="button" class="rb-home" aria-label="${L('Back to the box', 'Volver a la caja')}"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/></svg></button>`;
rs.append(book);
const stage = book.querySelector('.rb-stage'), bk = book.querySelector('.rb-bk'), lid = book.querySelector('.rb-lid'), leavesEl = book.querySelector('.rb-leaves');
// the shade the book brings in (the felt behind it, the key) is set on the two things it shades, never on the book: a
// variable on the book is a new style for every page in it, every frame, and that was what held the opening on a
// phone (Marcos, 20 Dec: "It janks and then just shows open")
const shaded = [book.querySelector('.rb-bg'), book.querySelector('.rb-home')];
const rounded = [...book.querySelectorAll('.rb-back,.rb-out,.rb-in')];
const shadeIn = v => {for (const el of shaded) el.style.setProperty('--in', v)};
const leaves = [];
let rn = 0;
LEAVES.forEach((r, j) => {
  const pg = document.createElement('article'); pg.className = 'rb-leaf'; pg.dataset.j = j;
  const face = document.createElement('div'); face.className = 'rb-face'; pg.append(face, Object.assign(document.createElement('i'), {className: 'rb-backside'}));
  if (r.kind === 'open') openLeaf(face, r.side, r.o); else ruleLeaf(face, r, r.h && !r.kind ? ++rn : 0);
  if (folio(j) > 0) face.insertAdjacentHTML('beforeend', `<span class="rb-pn">${folio(j)}</span>`);
  leavesEl.append(pg); leaves.push(pg);
});
// no footer (Marcos, 20 Dec: "No hunny footer, just a floating button with the four square icon to go back, 3d page
// flip by default"); the leaves turn as Hunny's do (Marcos, 20 Dec: "The rulebook has to behave like a hunny book"):
// one leaf lies open, the real page; to turn it, it is painted once into a picture (leafpaint.js) and carried on a
// sheet of WebGL (curl.js, Hunny's own curl.ts) that bends as paper does, peeling from its foot and going over the
// head, its lines bending with it, the next leaf already the real page underneath. Back, the leaf before comes over
// the top and down onto this one. The finger holds the paper: forward its edge follows the finger, back the roll does;
// a flick finishes or takes back, a slow release goes by how far it was carried.
let page = 0, open = false, busy = false, tile = null;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// only the open leaf and the two beside it are laid out (the rest skipped, style.css): a sheet turns to one of them
// the book opens where it was left (Marcos, 22 Dec: "when openning the rulebook, it should remember the page I was at"),
// in this session and the next
const PAGE_KEY = 'rq-rulebook-page';
function show(n) {leaves.forEach((pg, j) => {pg.classList.toggle('on', j === n); pg.classList.toggle('near', Math.abs(j - n) === 1)}); try {localStorage.setItem(PAGE_KEY, String(n))} catch {}}
let curl = null, flip = null, paper = null, tilt = .14, snapT = 0, grain = null;
const ver = new Uint16Array(LEAVES.length);   // a leaf's look changed (a step on its board, a variation): its picture is old
const scratch = document.createElement('canvas'), probe = document.createElement('i');
probe.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden'; book.append(probe);
// the paper's tooth, Hunny's (grain.ts, as its light papers have it): the page's background, the pictures and the back of the sheet are one paper
const gdpr = Math.min(3, devicePixelRatio || 1);
grain = grainTile(.03);
grain.toBlob(b => {if (b) {const u = URL.createObjectURL(b); book.style.setProperty('--grain-img', `url("${u}")`); book.style.setProperty('--grain-size', `${GRAIN / gdpr}px`); Object.assign(new Image(), {src: u}).decode?.().catch(() => {})}});
// the faces the pages are set in, fetched once the box stands: a face is fetched only when a page first shows it, so
// the book's first page waited on its Bodoni cuts and Google's Newsreader, and a page turn on its picture (leafpaint.js
// paints only once they are in)
{const faces = () => {if (!document.fonts?.load) return; const go = window.requestIdleCallback ? f => requestIdleCallback(f, {timeout: 2000}) : f => setTimeout(f, 200);
  go(() => {for (const f of ['500 28px "RQ Bodoni 9"', '500 44px "RQ Bodoni 11"', '400 50px "RQ Bodoni 20"', '400 17px "Newsreader"', '500 17px "Newsreader"', 'italic 400 17px "Newsreader"']) document.fonts.load(f).catch(() => {})})};
 if (window.__rqIn) setTimeout(faces, 1200); else document.addEventListener('rq-reveal', () => setTimeout(faces, 1200), {once: true})}
function curlOn() {
  if (reduce.matches) return false;
  if (!curl) {curl = new PageCurl(); curl.canvas.classList.add('rb-curl'); curl.grain(grain); bk.append(curl.canvas)}
  return curl.ok;
}
const curlR = () => clamp(bk.clientHeight * .2, 110, 180);   // a wide bend: the whole lifted page curves, not its tip
function paperOf() {
  const col = v => {probe.style.color = `var(${v})`; return rgb(getComputedStyle(probe).color)};
  const st = getComputedStyle(book), num = (v, d) => {const n = parseFloat(st.getPropertyValue(v)); return Number.isFinite(n) ? n : d};
  return {paper: col('--paper'), back: col('--curl-back'), lit: col('--curl-lit'), dim: col('--curl-dim'), rim: col('--curl-rim'), cast: num('--curl-cast', .26), ghost: num('--curl-ghost', .1)};
}
const keyOf = j => `${j}|${ver[j]}`;
// leaf j as a picture on the sheet, now, or null when a drawing it needs is still coming
function snapOf(j) {
  if (!curlOn() || j < 0 || j >= LEAVES.length) return null;
  const key = keyOf(j); if (curl.has(key)) return key;
  curl.size(bk.clientWidth, bk.clientHeight);
  if (!paintLeaf(leaves[j].firstChild, scratch, curl.dpr, grain)) return null;
  return curl.load(key, scratch, 3) ? key : null;
}
// the pictures a turn needs are painted in idle moments ahead of it, so a turn's first frame costs nothing: this leaf
// (a turn forward peels it), the next (the turn after that peels it) and the one before (a turn back brings it over),
// at once, even while a sheet is still turning. Turning fast (Marcos, 22 Dec: "There's a
// flicker when passing pages fast on the rulebook") the next leaf's picture had never been made: only this leaf and the
// one before were, 160 ms after a turn landed, so every other quick turn found no picture and the page changed with a
// fade up from blank. Don't paint only at rest: a reader passing pages never rests
function queueSnap() {
  clearTimeout(snapT);
  if (!open || !curlOn()) return;
  const idle = window.requestIdleCallback?.bind(window) ?? (f => setTimeout(f, 0));
  const one = j => {if (j < 0 || j >= LEAVES.length || !open) return; if (!snapOf(j)) ready(leaves[j].firstChild).then(() => open && snapOf(j))};
  const at = page;
  idle(() => {one(at); idle(() => {one(at + 1); idle(() => one(at - 1), {timeout: 160})}, {timeout: 120})}, {timeout: 120});
}
const flipS = new Spring(0, u => {
  const f = flip; if (!f || !curl || !paper) return;
  if (f.commit !== undefined) {const flat = f.dir > 0 ? !f.commit : f.commit; if (flat ? u < .004 : u > .98) return landFlip(f)}
  curl.draw(f.key, foldAt(u, tilt, bk.clientWidth, bk.clientHeight, curlR()), paper);
});
function clearSheet() {flip = null; curl?.canvas.classList.remove('on')}
// no sheet to turn (no WebGL, or less motion asked for): the page simply changes, with a breath of a fade
function plainChange(dir) {
  const f = leaves[page].firstChild;
  f.animate?.(reduce.matches ? [{opacity: .4}, {opacity: 1}] : [{opacity: 0, transform: `translate3d(0,${dir * 22}px,0)`}, {opacity: 1, transform: 'none'}], {duration: 170, easing: 'ease-out'});
  turned();
}
/** Forward, the sheet is this leaf peeling off the next; back, the leaf before coming over this one. */
function startFlip(to) {
  finishFlip();
  if (to < 0 || to >= LEAVES.length || to === page) return '';
  const from = page, dir = to > page ? 1 : -1, key = curlOn() ? snapOf(dir > 0 ? page : to) : null;
  if (window.__rqTrace) (window.__rbTurns ??= []).push([performance.now() | 0, from, to, key ? 'flip' : 'slid']);   // a test's trace
  if (!key) {page = to; show(to); plainChange(dir); return 'slid'}
  paper = paperOf(); flip = {dir, from, to, key};
  curl.canvas.classList.add('on');
  // the sheet goes down and the leaf beneath it changes in the same frame
  flipS.jump(dir > 0 ? 0 : 1);
  if (dir > 0) {page = to; show(to); queueSnap()}
  return 'flip';
}
function landFlip(f) {
  if (f.dir > 0 && !f.commit) {page = f.from; show(f.from)}
  if (f.dir < 0 && f.commit) {page = f.to; show(f.to)}
  clearSheet();
  if (f.commit) turned(); else queueSnap();
}
function endFlip(commit, velocity = 0) {
  const f = flip; if (!f) return;
  f.commit = commit;
  const flat = f.dir > 0 ? !commit : commit;
  flipS.to(flat ? 0 : 1, {...SPRINGS.flip, velocity, rest: .002}, () => flip === f && landFlip(f));
}
function finishFlip() {const f = flip; if (!f) return; flipS.stop(); landFlip(f)}
function turned() {queueSnap()}
/** The fold's lean for a finger at x of the page's width: the whole foot lifts, the corner on the finger's side first. */
const tiltAt = x => {const k = clamp(x * 2 - 1, -1, 1); return (k < 0 ? -1 : 1) * (.02 + .09 * Math.abs(k))};
function turnBy(dir, x = .78) {
  if (!open || busy) return;
  finishFlip(); tilt = tiltAt(x);
  const how = startFlip(page + dir); if (!how) return;
  haptic(6); snd.key?.('tap');
  if (how === 'flip') endFlip(true);
}
// to a leaf from the contents, or back to the first as the book shuts: one sheet, as Hunny's chapter list turns
function flipTo(n) {
  return new Promise(res => {
    tilt = tiltAt(.78);
    const how = startFlip(n);
    if (how !== 'flip') return res();
    const f = flip; f.commit = true;
    const flat = f.dir < 0;
    flipS.to(flat ? 0 : 1, {...SPRINGS.flip, rest: .002}, () => {if (flip === f) landFlip(f); res()});
  });
}
const goTo = n => flipTo(n);
// a step on a board or a variation picked: the leaf looks different now, so its picture is made again
book.addEventListener('click', e => {const lf = e.target.closest('.rb-leaf'); if (lf && e.target.closest('button')) {ver[+lf.dataset.j]++; setTimeout(queueSnap, 520)}}, true);

// ---- the finger, as Hunny's: up turns this leaf over, down brings the one before back; across to the right, or a
// pull down on the first leaf, takes the book home
{
  let id = -1, x0 = 0, y0 = 0, lock = '', dir = 1, col = 0, k = 0, t0 = 0;
  const tr = new Tracker();
  const uFor = dy => {
    const w = bk.clientWidth, hh = bk.clientHeight, r = curlR();
    if (dir > 0) {const want = Math.max(0, -dy); return solveU(u => {const f = foldAt(u, tilt, w, hh, r); return pulled(col * f.nx + hh * f.ny - f.m, f.r) * f.ny >= want})}
    const want = Math.max(0, dy) * 1.15;
    return solveU(u => {const f = foldAt(u, tilt, w, hh, r); return foldY(f, col) + 1.3 * f.r <= want});
  };
  book.addEventListener('pointerdown', e => {
    if (!open || busy || e.target.closest('.rb-home')) return;
    if (id !== -1 && e.isPrimary) up({pointerId: id, clientX: x0, clientY: y0}, true);
    id = e.pointerId; x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); lock = ''; tr.reset();
  });
  book.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (!lock) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      const sr = bk.getBoundingClientRect();
      if (Math.abs(dx) > Math.abs(dy)) lock = dx > 0 ? 'away' : 'no';
      else {
        dir = dy < 0 ? 1 : -1;
        if (dir < 0 && page === 0) lock = 'shut';
        else {
          col = x0 - sr.left; tilt = tiltAt(col / sr.width);
          // a turn still on its way lands first, so the leaf this one starts from is the one on screen
          finishFlip();
          lock = !curlOn() ? 'plain' : startFlip(page + dir) === 'flip' ? 'y' : 'no';
        }
      }
      try {book.setPointerCapture(id)} catch {}
    }
    if (lock === 'y') {const u = uFor(dy); tr.add(u * 1000, dy); flipS.jump(u)}
    else if (lock === 'shut' || lock === 'away') {k = Math.max(0, lock === 'shut' ? dy : dx); stage.style.translate = lock === 'shut' ? `0 ${rubber(k, 220)}px` : `${rubber(k, 220)}px 0`; tr.add(k, k)}
  });
  function up(e, cancel = false) {
    if (e.pointerId !== id) return;
    id = -1;
    if (lock === 'plain' && !cancel && Math.abs(e.clientY - y0) > 36) turnBy(dir);
    if (lock === 'shut' || lock === 'away') {
      const v = tr.velocity().x, h = bk.offsetHeight || 500, m = lock;
      if (!cancel && (k > Math.min(140, h * .22) || v > .7)) shut();
      else swing(() => parseFloat(stage.style.translate.split(' ')[m === 'shut' ? 1 : 0]) || 0, x => stage.style.translate = m === 'shut' ? `0 ${x}px` : `${x}px 0`, 0, {w: 18, z: .9});
      return;
    }
    if (lock !== 'y') return;
    const tv = tr.velocity(), pull = -(e.clientY - y0) * dir, speed = -tv.y * dir;
    const commit = !cancel && (speed > .3 || (speed > -.3 && pull > 84));
    if (commit) {haptic(6); snd.key?.('tap')}
    endFlip(commit, tv.x);
  }
  book.addEventListener('pointerup', e => up(e)); book.addEventListener('pointercancel', e => up(e, true));
  let wheelT = 0;
  book.addEventListener('wheel', e => {e.preventDefault(); const now = performance.now(); if (Math.abs(e.deltaY) < 12 || now - wheelT < 480) return; wheelT = now; turnBy(e.deltaY > 0 ? 1 : -1)}, {passive: false});
}
book.addEventListener('click', e => {
  const go = e.target.closest('[data-go]'); if (go) {goTo(+go.dataset.go); return}
  if (e.target.closest('.rb-home')) shut();
});
// a spring from where a thing is to where it goes; both ways the same (Both ways)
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

// ---- out of its tile and back: the same book, carried; the cover swings up on its hinge once it is in place ----
let lidAt = 0;
const setLid = x => {lidAt = x; lid.style.visibility = x > .995 ? 'hidden' : 'visible'; lid.style.transform = `rotateX(${-178 * x}deg)`; lid.style.setProperty('--lit', (1 - Math.abs(x - .5) * 2).toFixed(3)); bk.style.setProperty('--open', x.toFixed(3))};
function carry(p, A, B) {   // the book from its tile's box (p = 0) to the whole frame (p = 1); laid, never stretched
  const F = book.getBoundingClientRect(), k = 1 - p, lerp = (a, b) => a * k + b * p;
  Object.assign(bk.style, {left: lerp(A.left - F.left, 0) + 'px', top: lerp(A.top - F.top, 0) + 'px', width: lerp(A.width, B.width) + 'px', height: lerp(A.height, B.height) + 'px'});
  {const r = lerp(3, 0) + 'px'; for (const el of rounded) el.style.setProperty('--r', r)}
}
const unlay = () => {for (const k of ['left', 'top', 'width', 'height']) bk.style[k] = ''};
// ---------- the book in depth: Hunny's ----------
// The book in the box is Hunny's card (hunnybook.css): cover.ts paints its cover, stamping the queen and the crest into
// the cloth, and book3d.ts renders it in three, boards, leaves, head, under one light; a sideways drag on it turns it in
// the hand. It opens as Hunny's books open (lib/hunny/reader.ts, "a book opens", ported below as it is there): it
// comes up off its place toward the reader in one arc, tipping and turning a little, its board swinging over the top
// while it travels, the blank leaf under it rolling away, and the page under that grows to be the screen. Shutting
// runs it back, quicker. book.js (three and Hunny's book) is fetched once the box is up; until then, or where there
// is no WebGL 2, the book opens as it did, its lid swinging up (below).
let fronts = null, deep = null, planOf = null;
// Everything the first opening and the first turn would make on the tap is made once, ahead, in idle moments (Marcos,
// 20 Dec: "It janks and then just shows open", "Have all that on loading screen"): the sheet that turns and the first
// leaves' pictures on it, and one flight of the book in depth, drawn and put away in the same moment, so its shaders,
// its canvases and its lining are there before the tap. Nothing of it shows.
let warmed = false;
function warm(tries = 0) {
  if (warmed || open || busy) return;
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, {timeout: 1500}) : f => setTimeout(f, 120);
  idle(() => {
    if (warmed || open || busy) return;
    try {if (curlOn()) for (const j of [0, 1]) if (!snapOf(j)) ready(leaves[j].firstChild).then(() => !open && snapOf(j))} catch (err) {console.warn('rulebook: warm sheet', err?.message || err)}
    const card = cardOf();
    let fl = null;
    try {fl = deep && card ? deep.fly(card, liftUnder, lift) : null} catch (err) {console.warn('rulebook: warm flight', err?.message || err)}
    if (!fl) {if (deep && tries < 40) setTimeout(() => warm(tries + 1), 500); return}
    try {
      const fr = book.getBoundingClientRect(), r = card.querySelector('.bk-cover')?.getBoundingClientRect() || card.getBoundingClientRect();
      const x = r.left - fr.left, y = r.top - fr.top;
      fl.frame({ms: 0, x, y, w: r.width, h: r.height, ow: r.width, oh: r.height, W: fr.width, H: fr.height, tip: 0, yaw: 0, deg: 0, curl: 0, sheets: []});
      fl.frame({ms: 600, x: 0, y: 0, w: fr.width, h: fr.height, ow: r.width, oh: r.height, W: fr.width, H: fr.height, tip: 4, yaw: -6, deg: 90, curl: .5, sheets: []});
    } catch (err) {console.warn('rulebook: warm frame', err?.message || err)}
    try {fl.end()} catch {}
    for (const l of lifts) l.classList.remove('b3fly');
    warmed = true;
  });
}
// the book lives in its key in the footer (Marcos, 22 Dec), which is smaller than it: it buds out of the key, small and
// clear, as it sets off, and goes back into it the same way
// (bud, 0 in the key to 1 at the card's own size, is read off the flight's own clock, so it can never run ahead of it)
let budding = false;
function budStart(card) {
  budding = !$('box').contains(card); if (!budding) return;
  const r = tile.getBoundingClientRect();
  for (const el of [stage, ...lifts]) {const b = book.getBoundingClientRect(); el.style.transformOrigin = `${r.left + r.width / 2 - b.left}px ${r.top + r.height / 2 - b.top}px`}
}
function bud(t) {
  if (!budding) return; const v = easeSine(clamp01(t / .16));
  for (const el of [stage, ...lifts]) {el.style.scale = v >= 1 ? '' : (.26 + .74 * v).toFixed(4); el.style.opacity = v >= 1 ? '' : Math.min(1, v * 1.8).toFixed(3)}
}
function budEnd() {if (!budding) return; budding = false; for (const el of [stage, ...lifts]) {el.style.scale = ''; el.style.opacity = ''; el.style.transformOrigin = ''}}
const cardOf = t => (t || document).querySelector('.rq-card');
(async () => {
  const m = await import('./book.js');
  planOf = m.planOf;   // first: the painted opening needs only this, whatever the rest manages on this phone
  await new Promise(r => {const go = () => cardOf() ? r() : setTimeout(go, 200); go()});
  fronts = m.covers(rs);
  // the box is laid again now and then: each new card is laid (cover.ts carries the cover's one canvas to it)
  // the one book on the shelf is the one to be opened (Marcos, 20 Dec: "Remember loading should preload expected taps,
  // rulebook, red chess, next puzzle"): primed, its lining is made as fine as the page and the drawing surface as large
  // as the flight's while it arrives, not on the tap; a box laid again primes its new card
  const lay = () => {const c = cardOf(); if (c && !c._laid) {c._laid = true; fronts.lay(c); deep?.prime(c)}};
  lay(); new MutationObserver(lay).observe($('box'), {childList: true, subtree: true});
  try {deep = m.shelf3d({frame: rs, scroller: $('home'), fronts, can: () => !open && !busy && !rs.classList.contains('book-on')})} catch (err) {console.warn('book in depth: shelf', err?.message || err)}
  deep?.prime(cardOf());
  warm();
})().catch(e => console.warn('book in depth', e));

// the opening, as reader.ts has it: the book in two layers about the page, its body under and its board over
const lifts = ['hb-lift rq-lift under', 'hb-lift rq-lift'].map(c => Object.assign(document.createElement('div'), {className: c}));
stage.before(lifts[0]); stage.after(lifts[1]);
const [liftUnder, lift] = lifts;
const DEPTH = 1500, SHUT_MS = 1150;
let op = null;
const clamp01 = x => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const easeSine = u => (1 - Math.cos(Math.PI * u)) / 2;
const hump = u => Math.sin(Math.PI * easeSine(u));
function beats(t, P) {
  const e = clamp01(t) * P.ms, T = P.ms, span = w => easeSine(seg(e, w[0], w[1]));
  return {e, travel: easeSine(clamp01(t) ** P.k), up: hump(seg(e, 0, Math.min(T, 1150))),
    tip: -7 * hump(seg(e, 0, 640)) + 13 * hump(seg(e, 220, T)), yaw: -11 * hump(seg(e, 60, T)),
    deg: 176 * span(P.cover), curl: span(P.fly), shade: easeSine(seg(e, 0, .6 * T))};
}
const openS = new Clock(0, k => {
  const o = op; if (!o) return;
  const t = clamp01(k), B = beats(t, o.plan);
  bud(t);
  const bw = o.w + (o.W - o.w) * B.travel, bh = o.h + (o.H - o.h) * B.travel, g = 1 + .1 * B.up;
  const w = bw * g, hh = bh * g, x = o.x * (1 - B.travel) - (w - bw) / 2, y = o.y * (1 - B.travel) - (hh - bh) / 2 - 28 * B.up;
  const sc = Math.max(w / o.W, hh / o.H), cutX = Math.max(0, (o.W * sc - w) / 2 / sc), cutB = Math.max(0, (o.H * sc - hh) / sc);
  const {tip, yaw, deg, curl} = B, cx = x + w / 2, cy = y + hh / 2;
  const turn = `translate3d(${cx.toFixed(2)}px,${cy.toFixed(2)}px,0) rotateX(${tip.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg) translate3d(${(-cx).toFixed(2)}px,${(-cy).toFixed(2)}px,0)`;
  const px = o.W / 2, py = o.H * .45;
  bk.style.transform = `translate3d(${px}px,${py}px,0) perspective(${DEPTH}px) translate3d(${-px}px,${-py}px,0) ${turn} translate3d(${(x - cutX * sc).toFixed(2)}px,${y.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
  bk.style.clipPath = `inset(0 ${cutX.toFixed(2)}px ${cutB.toFixed(2)}px ${cutX.toFixed(2)}px round ${(3 / sc).toFixed(2)}px)`;
  shadeIn(B.shade.toFixed(3));
  const sx = w / o.w, sy = hh / o.h, body = `${turn} translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale3d(${sx.toFixed(4)},${sy.toFixed(4)},${sy.toFixed(4)})`;
  for (const l of o.lids) {l.style.transform = body; l.style.setProperty('--up', t.toFixed(3))}
  const rad = deg * Math.PI / 180;
  o.leaf.style.transform = `rotateX(${deg.toFixed(2)}deg)`;
  o.fly.style.transform = `translateZ(calc(.2px - var(--b))) rotateX(${(175 * curl).toFixed(2)}deg)`;
  o.fly.style.setProperty('--dim', Math.sin(Math.PI * curl).toFixed(3));
  const top = o.lids[1];
  top.style.setProperty('--dim', Math.abs(Math.sin(rad)).toFixed(3));
  top.style.setProperty('--cast', (Math.max(0, Math.cos(rad)) * Math.min(1, Math.max(0, deg / 6))).toFixed(3));
  top.style.setProperty('--reach', Math.max(.05, Math.cos(rad)).toFixed(3));
  // the book in depth draws its frame; a frame it cannot draw on this phone hands the flight to the painted book
  // under it, which has run along unseen, and the opening goes on (a throw here stopped the clock: no opening at all)
  // and a phone that can't draw it at the page's pace (two of its first six frames over 45 ms) has the painted book,
  // which has run along under it on the same path: the opening never stalls behind the book in depth
  const now = performance.now();
  if (o.fl && o.at && ++o.seen <= 6 && now - o.at > 45 && ++o.slow >= 2) {
    console.warn('rulebook: painted flight'); try {o.fl.end()} catch {} o.fl = null; for (const l of lifts) l.classList.remove('b3fly');
  }
  o.at = now;
  if (o.fl) try {o.fl.frame({ms: B.e, x, y, w, h: hh, ow: o.w, oh: o.h, W: o.W, H: o.H, tip, yaw, deg, curl, sheets: []})} catch (err) {
    console.warn('book in depth: frame', err?.message || err); try {o.fl.end()} catch {} o.fl = null; for (const l of lifts) l.classList.remove('b3fly');
  }
});
/** Take the card's book up off the box into the two layers (reader.ts `takeUp`). Says how to put it back, or nothing
 *  where it cannot be taken. */
function takeUp(card) {
  const bkc = card?.querySelector('.bk'), body = bkc?.querySelector('.bk-body'), leaf = bkc?.querySelector('.bk-leaf'), cover = leaf?.querySelector('.bk-cover');
  if (!bkc || !body || !leaf || !cover || !planOf) return null;
  const fr = book.getBoundingClientRect(), r = cover.getBoundingClientRect();
  if (!r.width || !fr.width) return null;
  const size = `width:${leaf.offsetWidth}px;height:${leaf.offsetHeight}px`;
  const lidOf = (layer, ...parts) => {
    const l = document.createElement('div'); l.className = 'bk-lid'; l.style.cssText = size;
    for (const k of ['book', 'cloth', 'foil', 'crest', 'crestH']) if (card.dataset[k]) layer.dataset[k] = card.dataset[k];
    l.append(...parts); layer.append(l); return l;
  };
  const fly = Object.assign(document.createElement('i'), {className: 'bk-flyleaf'});
  const lids = [lidOf(liftUnder, body), lidOf(lift, Object.assign(document.createElement('i'), {className: 'bk-cast'}), fly, leaf)];
  bkc.classList.add('up');
  let fl = null; try {fl = deep?.fly(card, liftUnder, lift) ?? null} catch (err) {console.warn('book in depth: fly', err)}
  if (fl) for (const l of lifts) l.classList.add('b3fly');
  op = {at: 0, seen: 0, slow: 0, x: r.left - fr.left, y: r.top - fr.top, w: r.width, h: r.height, W: fr.width, H: fr.height, lids, leaf, fly, fl, plan: planOf(0, 0)};
  bk.classList.add('carried'); bk.style.transformOrigin = '0 0';
  return () => {
    bkc.append(body, leaf); bkc.classList.remove('up'); leaf.style.transform = '';
    for (const l of lids) l.remove();
    fl?.end(); for (const l of lifts) l.classList.remove('b3fly');
    op = null; bk.classList.remove('carried'); bk.style.transformOrigin = bk.style.clipPath = bk.style.transform = '';
  };
}

// a motion that hasn't ended by its time is taken as ended (a frame loop a phone stopped must not hold the book)
const within = (pr, ms) => Promise.race([pr, new Promise(r => setTimeout(r, ms))]);
document.addEventListener('rq-book', async e => {
  if (open || busy) return; busy = true; tile = e.detail;
  book.classList.remove('shut'); rs.classList.add('book-on'); stage.style.translate = '';
  const card = cardOf(tile);
  await new Promise(r => requestAnimationFrame(r));
  // the book in depth, and if any of it fails on this phone, the lid as before: never stuck half open with every tap
  // after it refused (Marcos, 20 Dec: "Rulebook still doesn't open")
  let back = null;
  try {back = takeUp(card)} catch (err) {console.warn('book in depth: take up', err); back = null}
  if (back) {
    try {
      setLid(1); haptic(8); snd.fly?.(); snd.key?.('open');
      budStart(card); bud(0);
      const t0 = performance.now();
      await within(new Promise(r => {openS.jump(0); openS.to(1, op.plan.ms, r)}), op.plan.ms + 1500);
      if (performance.now() - t0 > op.plan.ms + 1400) console.warn('rulebook: opening timed out');
      back(); budEnd(); shadeIn(1);
      open = true; busy = false; queueSnap(); return;
    } catch (err) {console.warn('book in depth: open', err); try {back()} catch {} budEnd(); shadeIn(0)}
  }
  // without the book in depth: the lid swings up, as before
  console.warn('rulebook: plain lid', planOf ? (card ? 'no take up' : 'no card') : 'book.js not in');
  const mini = card?.querySelector('.bk') || tile; setLid(0);
  const A = mini.getBoundingClientRect(), B = bk.getBoundingClientRect();
  carry(0, A, B); tile.classList.add('hold'); haptic(8); snd.fly?.();
  await swing(() => 0, p => {carry(p, A, B); shadeIn(Math.min(1, p).toFixed(3))}, 1, {w: 14, z: .78}).catch(() => {});
  unlay();
  snd.key?.('open');
  await swing(() => lidAt, setLid, 1, {w: 9, z: .8});
  open = true; busy = false; queueSnap();
});
async function shut() {
  if (!open || busy) return; busy = true; open = false; haptic(8); snd.key?.('close');
  stage.style.translate = '';
  finishFlip();
  // the box brought to the book's place first, behind the page (reader.ts `closeCover`)
  const home = $('home'), card = cardOf(tile);
  if (card && home.contains(card)) {const hr = home.getBoundingClientRect(), cr = card.getBoundingClientRect(); if (cr.top < hr.top + 12) home.scrollTop += cr.top - hr.top - 12; else if (cr.bottom > hr.bottom - 120) home.scrollTop += cr.bottom - (hr.bottom - 120)}
  let back = null;
  try {back = takeUp(card)} catch (err) {console.warn('book in depth: take up', err); back = null}
  if (back) {
    try {
      snd.fly?.(); budStart(card); rs.classList.add('book-back');
      await within(new Promise(r => {openS.jump(1); openS.to(0, SHUT_MS, r)}), SHUT_MS + 1500);
      back(); budEnd(); rs.classList.remove('book-on', 'book-back'); book.classList.add('shut'); busy = false; return;
    } catch (err) {console.warn('book in depth: shut', err); try {back()} catch {} budEnd()}
  }
  await swing(() => lidAt, setLid, 0, {w: 11, z: .9});
  const mini = card?.querySelector('.bk') || tile, A = mini.getBoundingClientRect(), B = bk.getBoundingClientRect();
  snd.fly?.();
  await swing(() => 1, p => {carry(p, A, B); shadeIn(Math.max(0, p).toFixed(3))}, 0, {w: 15, z: 1});
  tile.classList.remove('hold'); rs.classList.remove('book-on', 'book-back'); book.classList.add('shut'); unlay(); busy = false;
}
{let n = 0; try {n = +localStorage.getItem(PAGE_KEY) || 0} catch {} page = Math.max(0, Math.min(leaves.length - 1, n | 0)); show(page)}
void LANG;
