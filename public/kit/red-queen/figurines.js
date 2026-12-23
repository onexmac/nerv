// The book's pieces (rulebook.js): drawn as the diagrams of a printed chess book are, Fischer's among them, white ones
// in outline on the paper, black ones solid with their lines cut in white, the red queens in the second ink, red.
// Each on a 100 square, its foot on the line at 90. Our own drawings, made for this book.
const P = {
  // the pawn: a ball on a collar on a flared foot
  p: `<circle cx="50" cy="29" r="11.5"/><path d="M39 42.5h22l-3 5.5H42z"/><path d="M42.5 48C42 61 35 71 28 80h44c-7-9-14-19-14.5-32z"/><path d="M22 80h56v9H22z"/>`,
  // the rook: a tower, its battlements cut three ways
  r: `<path d="M27 15h10v7h6.5v-7h13v7H63v-7h10v17l-6 5H33l-6-5z"/><path d="M33 37h34l-2.5 37h-29z"/><path d="M28 74h44l3 6H25z"/><path d="M21 80h58v9H21z"/>`,
  // the bishop: the mitre with its cut, a bead on top, a collar, a skirt
  b: `<circle cx="50" cy="11.5" r="5.2"/><path d="M50 16.5c13 9 18.5 20 15 30-1.5 4-4 6.5-6 7.5H41c-2-1-4.5-3.5-6-7.5-3.5-10 2-21 15-30z"/><path d="M39 54h22v6H39z"/><path d="M42 60c-1 9-7 15-15 20h46c-8-5-14-11-15-20z"/><path d="M22 80h56v9H22z"/>`,
  // the knight: a horse's head and neck looking left, its mane down the back
  n: `<path d="M31 80c1-11 6-18 14-24 3-2.5 4.5-5 4-8-3.5 3-9 4.5-14 5.5-5 1-9.5 4-12.5 2-3-2-2.5-6 .5-9.5 6-7 11-12.5 14.5-19 1.5-3 2-6.5 1.5-10l5.5 5 3.5-8 4 7.5C70 25 78 42 76 61c-.7 7-2.5 13-4 19z"/><path d="M21 80h58v9H21z"/>`,
  // the queen: a crown of five points, each with its ball, on a waisted body
  q: `<circle cx="15" cy="25" r="5"/><circle cx="32" cy="16" r="5"/><circle cx="50" cy="12" r="5"/><circle cx="68" cy="16" r="5"/><circle cx="85" cy="25" r="5"/>
      <path d="M16 29l12 31 4-40 11 35 7-39 7 39 11-35 4 40 12-31-6 39H22z"/><path d="M23 68h54l-3 6H26z"/><path d="M26 74h48l4 6H22z"/><path d="M20 80h60v9H20z"/>`,
  // the king: the cross, a crown band, the body
  k: `<path d="M47 6h6v7h7v6h-7v8h-6v-8h-7v-6h7z"/><path d="M50 28c-11-7-30-6-32 9-1.5 11 8 21 12 31h40c4-10 13.5-20 12-31-2-15-21-16-32-9z"/><path d="M28 68h44l-2 6H30z"/><path d="M27 74h46l4 6H23z"/><path d="M21 80h58v9H21z"/>`,
};
// the lines drawn in white on a black piece, and in ink on a white one, where its parts meet
const LINES = {
  p: `<path d="M40 48h20M27 80h46"/>`, r: `<path d="M33 37h34M29 74h42M25 80h50"/>`,
  b: `<path d="M50 30l7 9M40 54h20M40 60h20M27 80h46"/>`, n: `<path d="M57 26c6 10 9 24 7 40M41 33.5l2.2 2.2"/><circle cx="42.6" cy="34.6" r="2.2" class="eye"/><path d="M26 80h48"/>`,
  q: `<path d="M23 68h54M26 74h48M22 80h56"/>`, k: `<path d="M50 28v40M29 68h42M28 74h44M23 80h54"/>`,
};
// the footer's four keys, all in the one ink, solid (Marcos, 22 Dec): the paper book's queen for main and its knight for
// the Puzzle Box (a horse for main was tried, then "let's invert them"), two pawns and a slash, as a percent sign, for
// the two-player board ("both pawns dark"), the rook for the settings
const solid = k => `<g stroke="var(--ink)" stroke-width="3.6" stroke-linejoin="round">${P[k]}</g><g fill="none" stroke="var(--paper)" stroke-width="2.6" stroke-linecap="round">${LINES[k]}</g>`, pawn = at => `<g transform="${at}" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round">${P.p}</g>`;
const TABS = {
  box: solid('q'), marks: solid('n'), set: solid('r'),
  board: `${pawn('translate(-6.5 -5) scale(.6)')}<path d="M73 10 27 90" fill="none" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/>${pawn('translate(46.5 41.5) scale(.6)')}`,
};
export const tabIcon = k => `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="var(--ink)">${TABS[k]}</g></svg>`;
// one piece as an SVG: white ones paper filled and inked round, black ones inked solid, the red queens in red
export function figurine(t) {
  const k = t.toLowerCase(), black = t !== t.toUpperCase(), red = k === 'q', ink = red ? 'var(--ink-red)' : 'var(--ink)';
  return `<svg class="fig ${black ? 'fb' : 'fw'}${red ? ' fr' : ''}" viewBox="0 0 100 100" aria-hidden="true">
    <g fill="${black ? ink : 'var(--paper)'}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round">${P[k]}</g>
    <g fill="none" stroke="${black ? 'var(--paper)' : ink}" stroke-width="${black ? 2.2 : 2.6}" stroke-linecap="round" opacity="${black ? .9 : 1}">${LINES[k]}</g></svg>`;
}
// a piece for the diagrams, in place of its dot (Marcos, 23 Dec, eva04: "instead of dots using paper pieces, keep the dot
// colors"): the book's drawing as a picture, solid in the dot's colour, its parts parted by a line and its edge by a rim
export const paper = (k, fill, line, rim, o = 1) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 0 96 96"><g stroke-linejoin="round"><g fill="none" stroke="${rim}" stroke-opacity="${o}" stroke-width="9">${P[k]}</g><g fill="${fill}" stroke="${fill}" stroke-width="2.4">${P[k]}</g></g><g fill="none" stroke="${line}" stroke-width="2.8" stroke-linecap="round">${LINES[k].replace(' class="eye"', ` fill="${line}" stroke="none"`)}</g></svg>`)}")`;
