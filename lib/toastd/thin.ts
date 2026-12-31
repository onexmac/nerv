// His whole name in small letters under the word: the word's own type (./word.ts), tall blocks with their corners round, but drawn with
// a thin stem where the big one has a slit. Marcos (31 Dec): "on same typography (but with less weight) have the whole name below in
// black, small, with good character separation". Only the letters the name has. A line is an open stroke, square at its ends.
const H = 1000, S = 138, l = S / 2, t = S / 2, b = H - S / 2, Q = 74, BIG = 126;
type Pen = { w: number; line: string };
/** From where it is, round a corner at x, y and on towards `to`. */
const bend = (x: number, y: number, dx: number, dy: number) => `Q${x} ${y} ${x + dx} ${y + dy}`;
/** A bowl open to the left, from y to y2, its outside at R. */
const bowl = (R: number, y: number, y2: number, q = Q, from = 0) => `M${from} ${y}H${R - q}${bend(R, y, 0, q)}V${y2 - q}${bend(R, y2, -q, 0)}H${from}`;
const W = 440, R = W - l, m = 474;
const LETTERS: Record<string, Pen> = {
  T: { w: 420, line: `M0 ${t}H420M210 ${t}V${H}` },
  U: { w: W, line: `M${l} 0V${b - Q}${bend(l, b, Q, 0)}H${R - Q}${bend(R, b, 0, -Q)}V0` },
  R: { w: W, line: `M${l} 0V${H}${bowl(R, t, m)}M${R - Q} ${m}${bend(R, m, 0, Q)}V${H}` },
  I: { w: S, line: `M${l} 0V${H}` },
  G: { w: W, line: `M${R} 300V${t + Q}${bend(R, t, -Q, 0)}H${l + Q}${bend(l, t, 0, Q)}V${b - Q}${bend(l, b, Q, 0)}H${R - Q}${bend(R, b, 0, -Q)}V${m + 40}H${W * 0.5}` },
  O: { w: W, line: `M${l + Q} ${t}H${R - Q}${bend(R, t, 0, Q)}V${b - Q}${bend(R, b, -Q, 0)}H${l + Q}${bend(l, b, 0, -Q)}V${t + Q}${bend(l, t, Q, 0)}Z` },
  B: { w: W, line: `M${l} 0V${H}${bowl(R, t, m)}${bowl(R, m, b)}` },
  A: { w: W, line: `M${l} ${H}V${t + BIG}${bend(l, t, BIG, 0)}H${R - BIG}${bend(R, t, 0, BIG)}V${H}M${l} 622H${R}` },
  L: { w: 390, line: `M${l} 0V${b}H390` },
  C: { w: W, line: `M${R} 320V${t + Q}${bend(R, t, -Q, 0)}H${l + Q}${bend(l, t, 0, Q)}V${b - Q}${bend(l, b, Q, 0)}H${R - Q}${bend(R, b, 0, -Q)}V680` },
  E: { w: 400, line: `M400 ${t}H${l}V${b}H400M${l} ${m}H370` },
  S: { w: W, line: `M${R} 300V${t + Q}${bend(R, t, -Q, 0)}H${l + Q}${bend(l, t, 0, Q)}V${m + 26 - Q}${bend(l, m + 26, Q, 0)}H${R - Q}${bend(R, m + 26, 0, Q)}V${b - Q}${bend(R, b, -Q, 0)}H${l + Q}${bend(l, b, 0, -Q)}V700` },
  P: { w: W, line: `M${l} 0V${H}${bowl(R, t, 560)}` },
  D: { w: W, line: `M${l} 0V${H}${bowl(R, t, b, BIG)}` },
};
/** Between two letters, and what a space adds to that. */
const TRACK = 330, SPACE = 400;

/** Words in it, `wide` css pixels across: how high they come is theirs. */
export function thin(words: string, wide: number) {
  let x = 0, out = "";
  for (const c of words.toUpperCase()) {
    const p = LETTERS[c];
    if (!p) { x += SPACE; continue; }
    out += `<path class="td-stem" transform="translate(${x})" d="${p.line}"/>`;
    x += p.w + TRACK;
  }
  const w = x - TRACK, high = (wide * H) / w;
  return { high, svg: `<svg viewBox="0 0 ${w} ${H}" width="${wide.toFixed(2)}" height="${high.toFixed(2)}" stroke-width="${S}" aria-hidden="true">${out}</svg>` };
}
