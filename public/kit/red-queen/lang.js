// Red Queen in Spanish (Marcos, 17 Dec: the menu's language key, "same button text as the cubes"): every word the game
// shows passes through t(), keyed by its English; what is written in the page carries data-t (its words) or data-ta
// (its label for a screen reader). The list of changes stays in English, as The Cubes' does.
const KEY = 'red-queen-lang';
// The game opens in the device's language (Marcos, 20 Dec: "Can we detect the user device language and display
// accordingly (they can change it in the settings of the app as well)"): the first of the phone's languages that the game
// speaks, English when it speaks none of them. A choice made with the settings' key is kept and wins from then on.
const device = () => {
  for (const l of (navigator.languages?.length ? navigator.languages : [navigator.language || ''])) {
    const k = String(l).toLowerCase().split('-')[0];
    if (k === 'es' || k === 'en') return k;
  }
  return 'en';
};
export let LANG = (() => {try {const v = localStorage.getItem(KEY); return v === 'es' || v === 'en' ? v : device()} catch {return device()}})();
const ES = {
  'Puzzle': 'Problema', 'Puzzle Box': 'Caja de problemas', 'Puzzles': 'Problemas', 'Solved': 'Resuelto', 'No moves': 'Sin jugadas', 'Pawn blocked': 'Peón bloqueado', 'Queen blocked': 'Reina bloqueada', 'Missed': 'Fallado',
  'Setting up again': 'Armando de nuevo', 'Fewest': 'Mínimo', 'Material': 'Material', 'Moves': 'Jugadas',
  'Efficiency': 'Eficiencia', 'Repeat': 'Repetir', 'Next': 'Siguiente', 'Retry': 'Reintentar', 'Try again': 'Otra vez', 'Moves': 'Jugadas', '‹ Reset': '‹ Reiniciar', '‹ Previous': '‹ Anterior',
  '‹ Menu': '‹ Menú', 'Home': 'Inicio', 'Back one move': 'Atrás una jugada', 'Next puzzle': 'Siguiente problema', 'Begin': 'Empezar', 'Set': 'Serie', 'Lessons': 'Lecciones', 'Bookmark': 'Marcador', 'Bookmarks': 'Marcadores',
  'Cheat: play the next step': 'Trampa: hacer el siguiente paso', 'Cheat': 'Trampa', 'Back to the previous puzzle': 'Volver al problema anterior',
  'Back to the menu': 'Volver al menú', 'Reset (slide left)': 'Reiniciar (deslizá a la izquierda)',
  'Queen taken': 'Reina capturada', 'Pawn taken': 'Peón capturado', 'Queen kicked out': 'Reina expulsada',
  'Pawn kicked out': 'Peón expulsado', 'Queen under attack': 'Reina amenazada', 'Pawn under attack': 'Peón amenazado',
  'Auto: black answers by itself': 'Auto: las negras responden solas', 'Black to move': 'Juegan las negras',
  'You moved black · no stars': 'Moviste las negras · sin estrellas',
  'Moves copied': 'Jugadas copiadas', 'Couldn\'t copy': 'No se pudo copiar',
  'Looking…': 'Buscando…', 'Cheat · no way through · undo': 'Trampa · sin salida · deshacé',
  'Settings': 'Ajustes', 'Red Queen, two players': 'Red Queen, de a dos', 'Rulebook': 'Libro de reglas', 'Sound': 'Sonido', 'Tilt': 'Inclinación',
  'The light follows the phone': 'La luz sigue al teléfono', 'The board plays along': 'El tablero toca con vos', 'Music': 'Música', 'Flute and piano, in time with you': 'Flauta y piano, a tu ritmo',
  'Update': 'Actualizar', 'Changelog': 'Bitácora', 'Version and changes': 'Versión y cambios', 'Every change, newest first': 'Cada cambio, en inglés',
  // the puzzles
  'Double step': 'Doble paso', 'Clear the lane': 'Carril libre', 'Corner the knight': 'Caballo acorralado',
  'Poisoned rook': 'Torre envenenada', 'Lurking rook': 'Torre al acecho', 'Rush hour': 'Hora pico', 'Closing time': 'Hora de cierre', 'Mix': 'Mezcla',
  // two players (tall.js)
  'Two players': 'Dos jugadores', 'Hold: 1 · 5 · 10': 'Mantené: 1 · 5 · 10', 'Pick a time': 'Elegí el tiempo', 'Wait for black': 'Esperá a las negras', 'Wait to start': 'Esperá la salida', 'Waiting': 'Esperando', 'Start clock': 'Arrancá el reloj', 'Your move': 'Te toca',
  'Paused': 'En pausa', 'Pause': 'Pausa', 'Leave the game?': '¿Dejar la partida?', 'Stay': 'Seguir', 'Leave': 'Dejar', 'Again': 'Otra',
  'Clock: tap when your move is done': 'Reloj: tocalo al terminar tu jugada',
  'White wins': 'Ganan las blancas', 'Black wins': 'Ganan las negras', 'Draw': 'Tablas', 'Draw?': '¿Tablas?', 'Play on': 'Seguir jugando', 'By agreement': 'De común acuerdo', 'Waiting for the other player': 'Esperando al otro jugador', 'Four moves each, no capture, no pawn move': 'Cuatro jugadas cada uno, sin capturas ni peones', 'Two against one': 'Dos contra uno',
  'On time': 'Por tiempo', 'The same position three times': 'La misma posición tres veces', 'Fifty moves without a capture or a pawn move': 'Cincuenta jugadas sin captura ni peón',
  // the review of a game (tall.js, review.js)
  'Review': 'Repaso', 'Reading the game': 'Leyendo la partida', 'Accuracy': 'Precisión', 'Brilliant': 'Brillante', 'Great': 'Genial', 'Book': 'Libro', 'Miss': 'Ocasión perdida', 'Next highlight': 'Próximo momento clave', 'The tally': 'El resumen', 'Best': 'La mejor', 'Good': 'Buena', 'Inaccuracy': 'Imprecisión', 'Mistake': 'Error', 'Blunder': 'Error grave',
  'Better': 'Mejor', 'The start': 'La salida', 'Next move': 'Jugada siguiente', 'Previous move': 'Jugada anterior', 'It could not be read here': 'No se pudo leer aquí', 'White has the edge': 'Ventaja de las blancas', 'Black has the edge': 'Ventaja de las negras', 'Level': 'Parejo',
  'No legal move': 'Sin jugadas legales', 'Pick a piece': 'Elegí una pieza', 'pawn': 'peón', 'rook': 'torre', 'knight': 'caballo', 'bishop': 'alfil', 'red queen': 'reina roja', 'king': 'rey',
};
// more words, from the puzzles' own list (game.js): the chapters' and themes' names
export function words(m) {Object.assign(ES, m)}
export const t = s => LANG === 'es' ? ES[s] ?? s : s;
// words with numbers in them: the English and the Spanish side by side where they are used
export const tt = (en, es) => LANG === 'es' ? es : en;
export function paint(root = document) {
  document.documentElement.lang = LANG;
  for (const el of root.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of root.querySelectorAll('[data-ta]')) el.setAttribute('aria-label', t(el.dataset.ta));
}
// Changing language flaps the words over (Marcos, 18 Dec: "the change language should flap out the text right to left"):
// every word on screen that changes turns to blank a letter at a time from its right end, then the new words flap in
// from the left, each letter turning through a few others before it lands on its own, a split-flap board's way. The
// words are set at once underneath (what reads them, and what measures them, sees the new ones); only the drawing flaps.
// Quiet, and with reduced motion the words are just there.
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const leaves = () => [...document.body.querySelectorAll('*')].filter(el => (!el.children.length || el.hasAttribute('data-flap')) && el.textContent.trim() && el.getClientRects().length && !el.closest('[hidden],[inert],.ld,script,style'));
const UP = 'ABCDEFGHKLNOPRSTUXYZ', LO = 'abcdeghknopqrsuvxyz', NUM = '0123456789';
// a letter turns through others of its own kind (capitals, small letters, figures), so the board keeps its rhythm
const glyph = c => {const g = /[0-9]/.test(c) ? NUM : c === c.toLowerCase() && c !== c.toUpperCase() ? LO : UP; return g[Math.random() * g.length | 0]};
const esc = c => c === '<' ? '&lt;' : c === '&' ? '&amp;' : c;
let flapping = 0;
export function flap(el, from, to) {
  if (still()) {el.textContent = to; return}
  const outGap = Math.min(50, 420 / Math.max(1, from.length)), inGap = Math.min(40, 480 / Math.max(1, to.length)), TURN = 40;
  const outEnd = from.length * outGap + 40, spins = [...to].map(() => 2 + (Math.random() * 3 | 0)), t0 = performance.now(), id = el._flap = (el._flap || 0) + 1;
  el._to = to; const end = outEnd + (to.length - 1) * inGap + 4 * TURN + 20; flapping++;
  const frame = now => {
    if (el._flap !== id) {if (!--flapping) dispatchEvent(new Event('rq-flapped')); return}
    const t = now - t0;
    if (t >= end) {el.textContent = to; el._to = undefined; el.removeAttribute('data-flap'); if (!--flapping) dispatchEvent(new Event('rq-flapped')); return}
    let h = '';
    if (t < outEnd) {   // out: the right end goes blank first
      for (let i = 0; i < from.length; i++) {const gone = t >= (from.length - 1 - i) * outGap; h += gone ? `<span class="fx">${esc(from[i])}</span>` : esc(from[i])}
    } else {           // in: from the left, each letter turning a few times, then landing
      const u = t - outEnd;
      for (let i = 0; i < to.length; i++) {const c = to[i], s = u - i * inGap;
        if (c === ' ' || s >= spins[i] * TURN) {h += esc(c); continue}
        h += s < 0 ? `<span class="fx">${esc(c)}</span>` : `<span class="fl">${esc(c)}<i>${glyph(c)}</i></span>`}
    }
    el.innerHTML = h; requestAnimationFrame(frame);
  };
  el.style.setProperty('--fc', getComputedStyle(el).color); el.setAttribute('data-flap', ''); requestAnimationFrame(frame);
}
export function setLang(l) {
  LANG = l === 'es' ? 'es' : 'en'; try {localStorage.setItem(KEY, LANG)} catch {}
  const before = still() ? [] : leaves().map(el => [el, el.textContent]);
  paint(); dispatchEvent(new Event('rq-lang'));
  for (const [el, was0] of before) {const was = el._to ?? was0, now = el.textContent; if (now !== was && el.isConnected) flap(el, was, now)}
}
