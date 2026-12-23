// How to Red Queen ends on the tall tray (Marcos, 20 Dec: "compress some lessons into one board so we make room for red
// chess lessons as well, 8 in all including red chess"): three lessons of Red Chess, played in tall.js on its 4×9 tray,
// after the set's 4×5 lessons (lessons.js). The book's way, as the others: one idea a frame, you play it, you're told.
// Each board teaches up to two things. The rules are tall-rules.js's; nothing here plays a move by itself.
//   start   the tray, 36 squares from a9 (top left) to d1, as tall-rules.js lays it; eaten, the piles at the start
//   frames  say   what the card says, English and Spanish
//           want  (state, {selected}) → true once the frame is done; the last frame's want ends the lesson, and so
//                 does a win for white (tall-rules result)
//           only  the moves allowed while the frame is up: a list of [from, to], or (state, from, to) → true; any
//                 other is refused with `no`, the piece shaking as Red Chess shakes it
//           black black's answers in this frame, in order, each played while it is still a legal quiet move (or the
//                 capture it was written for); with none left, black waits
//           take  the square of the piece the frame says to take: it shakes until it is taken
//           again the piece that shakes only after the lesson went wrong once
//           lost  {when: state → true, say}: the choice went wrong; the card says why and the key is a red Retry
//   wrong   lines that must end in the frame's lost, for the check
//   turn    the board turns to black's side for its answers, as in a game (the first lesson's point)
//   won     what the card says once the lesson is learnt
//   line    the lesson's line, [from, to, promo?] white and black in turn, for the check
//           (scripts/red-queen/puzzles/duel-lessons-check.mjs plays it through tall-rules.js)
// Kept by its own key (D0…), never its place, as the 4×5 lessons are (game.js).
const at = s => (9 - +s.slice(1)) * 4 + 'abcd'.indexOf(s[0]);
const tray = men => {const b = Array(36).fill('.'); for (const [s, p] of Object.entries(men)) b[at(s)] = p; return b.join('')};
const mv = s => s.split(' ').map(m => {const [a, b] = m.split('-'); return [at(a), at(b.replace(/=.$/, ''))].concat(/=./.test(b) ? [b.slice(-1)] : [])});
const one = s => mv(s)[0];
const pieceAt = (sq, p) => (s, from) => from === at(sq) && s.b[from] === p;

export const set = 'How to Red Queen';
export const duels = [
 {key: 'D0', name: 'Red Queen', es: 'Red Queen', turn: true,
  start: tray({b8: 'q', d9: 'n', c3: 'P', a2: 'P', b1: 'Q'}), eaten: {w: '', b: ''},
  line: [...mv('c3-c4 b8-b4'), ...mv('b1-b4')],
  frames: [
   {say: {en: 'Red Queen is also for two, on one phone. White moves, then black, and the board turns to whoever plays. Push a pawn.',
     es: 'Red Queen también es de a dos, en un teléfono. Mueven las blancas, después las negras, y el tablero gira hacia quien juega. Mové un peón.'},
    want: s => s.b.includes('q') && s.b[at('b4')] === 'q', only: (s, f) => s.b[f] === 'P', no: {en: 'Push a pawn.', es: 'Mové un peón.'},
    black: mv('b8-b4')},
   {say: {en: 'There is no king. A side loses when its red queen and all its pawns are gone. Black has no pawns: take its red queen.',
     es: 'No hay rey. Pierde el bando que se queda sin reina roja y sin peones. Las negras no tienen peones: comete su reina roja.'},
    take: at('b4'), only: [one('b1-b4')], no: {en: 'Take the red queen on b4.', es: 'Comete la reina roja en b4.'}},
  ],
  won: {en: 'No red queen, no pawn: white wins.', es: 'Sin reina roja ni peones: ganan las blancas.'}},
 // his to decide (Marcos, 23 Dec: "Lesson 22 don't make me tap the pawn. Doesn't make sense, allow the user to decide if they
 // decide to promote have black queen take his piece, the other eaten pieces should appear there"): push now and the
 // black red queen, who watches b9, eats what the pawn became (she would sooner do that than trade: the c-pawn guards
 // d4); trade queens first, and b9 is safe and his own is among the pieces on offer
 {key: 'D1', name: 'Promotion', es: 'Coronación',
  start: tray({d9: 'r', b8: 'P', a7: 'p', c7: 'p', d7: 'q', d4: 'Q', c3: 'P', a2: 'P'}), eaten: {w: 'RN', b: ''},
  line: [...mv('d4-d7 d9-d7'), ...mv('b8-b9=Q')], wrong: [mv('b8-b9=N d7-b9'), mv('b8-b9=R d7-b9')],
  frames: [
   {say: {en: 'On the last rank a pawn becomes one of your eaten pieces, your pick. Promote now, or trade red queens first?',
     es: 'En la última fila un peón se vuelve una de tus piezas comidas, la que elijas. ¿Coronás ya o cambiás reinas rojas primero?'},
    want: s => s.eaten.w.includes('Q'), again: at('d7'), only: [one('b8-b9'), one('d4-d7')],
    no: {en: 'Push the pawn on b8, or take the red queen on d7.', es: 'Subí el peón de b8 o comete la reina roja en d7.'},
    black: mv('d7-b9 d9-d7'),
    lost: {when: s => s.b[at('b9')] === 'q', say: {en: 'The black red queen was watching b9, and ate it. Trade red queens first, then promote.',
     es: 'La reina roja negra vigilaba b9 y se la comió. Primero cambiá reinas rojas y después coroná.'}}},
   {say: {en: 'No one watches b9 now, and your red queen is among the eaten. Push the pawn and pick.',
     es: 'Ya nadie vigila b9, y tu reina roja está entre las comidas. Subí el peón y elegí.'},
    want: s => /[QRN]/.test(s.b[at('b9')]), only: pieceAt('b8', 'P'), no: {en: 'Push the pawn on b8.', es: 'Subí el peón de b8.'}},
  ],
  won: {en: 'Back on the board. Any eaten piece can return that way, your red queen too.', es: 'De vuelta en el tablero. Cualquier pieza comida puede volver así, tu reina roja también.'}},
 {key: 'D2', name: 'Last life', es: 'La última vida',
  start: tray({c6: 'n', b7: 'P', d4: 'P', c1: 'q', a1: 'R'}), eaten: {w: 'Q', b: ''},
  line: [...mv('a1-a4 c6-d4 b7-b8 c1-c2'), ...mv('b8-b9=Q c2-c3'), ...mv('a4-d4')],
  frames: [
   {say: {en: 'Your red queen is gone; two pawns keep you alive. Lift your rook to a4.',
     es: 'Tu reina roja no está; dos peones te mantienen con vida. Subí la torre a a4.'},
    want: s => s.b.includes('K'), only: [one('a1-a4')], no: {en: 'The rook to a4.', es: 'La torre a a4.'},
    black: mv('c6-d4')},
   {say: {en: 'No red queen and one pawn: it turns king, your last life. He steps one square, any way. Walk him to the last rank.',
     es: 'Sin reina roja y con un solo peón, ese peón se vuelve rey: tu última vida. Da un paso, para cualquier lado. Llevalo a la última fila.'},
    want: s => s.b.includes('Q'), only: (s, f) => s.b[f] === 'K', no: {en: 'Move the king.', es: 'Mové el rey.'},
    black: mv('c1-c2 c2-c3 c3-b3 b3-b2')},
   {say: {en: 'Crowned the red queen on the spot. Two against one: a capture leaving black one piece, and you two with her, wins. Take the knight.',
     es: 'Coronado reina roja en el acto. Dos contra uno: si una captura deja a las negras con una pieza y a vos con dos y tu reina, ganás. Comete el caballo.'},
    take: at('d4'), only: [one('a4-d4')], no: {en: 'Take the knight on d4.', es: 'Comete el caballo en d4.'}},
  ],
  won: {en: 'Two against one: white wins.', es: 'Dos contra uno: ganan las blancas.'}},
 // the three before, asked for (Marcos, 20 Dec: "Let's make them think so they learn to retrieve the lesson we teach"):
 // two against one needs the red queen on the board (D2), and an eaten red queen comes back by promotion (D1). Either
 // order wins: take first and crown while black is down to one, or crown first and take.
 {key: 'D3', name: 'Down to one', es: 'Queda una',
  start: tray({d7: 'k', b8: 'P', a5: 'n', c2: 'P', a1: 'R'}), eaten: {w: 'Q', b: 'q'},
  line: mv('a1-a5 d7-d6 b8-b9=Q'),
  frames: [
   {say: {en: 'Black is down to its last life and a knight; your red queen is eaten. Win in two moves.',
     es: 'A las negras les quedan su última vida y un caballo; tu reina roja está comida. Ganá en dos jugadas.'},
    black: mv('d7-d6 d6-d7')},
  ],
  won: {en: 'Two against one, with your red queen back: the order didn’t matter.', es: 'Dos contra uno, con tu reina roja de vuelta: el orden no importaba.'}},
];
// what a frame says to a move: null when it may be played, else the card's words instead
export function refusal(f, s, from, to) {
  const ok = !f.only || (typeof f.only === 'function' ? f.only(s, from, to) : f.only.some(([a, c]) => a === from && c === to));
  return ok ? null : f.no || {en: 'Not that move, not yet.', es: 'Esa jugada no, todavía no.'};
}
// black's next answer in a frame: the first of its list not yet played that is a legal move now, quiet unless written
// as a capture (it was a capture when its square held a white piece in the line)
export function answer(f, s, used, legal) {
  for (let k = used; k < (f.black || []).length; k++) {
    const [from, to] = f.black[k];
    if (legal(s, from).some(m => m.to === to)) return {k, m: {from, to}};
  }
  return null;
}
