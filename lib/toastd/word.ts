// The name, in type drawn for it: blocks as heavy as they go, their insides cut down to slits. Marcos (31 Dec), over a poster set in
// letters like these: "Let's do a Home Screen, very white, with toastd all caps in a typography like this one". A letter is tall, a
// stem a quarter of its height and a slit three hundredths, as his poster has them. In the bar the word lies in a line. On the title
// it's the same word on its side, with the scene behind it: "the letters we had, just flip ... the whole word the t at the bottom".
type Pen = (string | number)[];
/** A block, its corners as round as asked: head left, head right, foot right, foot left. */
const block = (x: number, y: number, w: number, h: number, [a, b, c, d]: number[]): Pen => [
  "M", x + a, y, "L", x + w - b, y, "Q", x + w, y, x + w, y + b, "L", x + w, y + h - c, "Q", x + w, y + h, x + w - c, y + h, "L", x + d, y + h, "Q", x, y + h, x, y + h - d, "L", x, y + a, "Q", x, y, x + a, y, "Z"];
const line = (...p: number[]): Pen => p.flatMap((v, i) => (i % 2 ? [v] : [i ? "L" : "M", v])).concat("Z");

/** What a letter is made of, for a box w by h: a slit and a corner. */
type Cut = { w: number; h: number; slit: number; r: number };
const slot = (x: number, y: number, w: number, h: number) => block(x, y, w, h, [w / 2, w / 2, w / 2, w / 2]);
const O = ({ w, h, slit: s, r }: Cut, right = r, left = r): Pen => [...block(0, 0, w, h, [left, right, right, left]), ...slot(w / 2 - s / 2, h * 0.206, s, h * 0.588)];
const T = ({ w, h }: Cut): Pen => { const bar = h * 0.26, a = w * 0.245; return line(0, 0, w, 0, w, bar, w - a, bar, w - a, h, a, h, a, bar, 0, bar); };
const A = ({ w, h, slit: s, r }: Cut): Pen => {
  const R = r * 1.7, m = w / 2;
  return [...block(0, 0, w, h, [R, R, 0, 0]), ...slot(m - s / 2, h * 0.214, s, h * 0.334), ...line(m - s / 2, h * 0.716, m + s / 2, h * 0.716, m + s / 2, h + 0.01, m - s / 2, h + 0.01)];
};
/** One line all the way round: each bowl is a slit that turns out through the letter's side. */
const S = ({ w, h, slit: s, r }: Cut): Pen => {
  // where the bowl's slit stands, how high it reaches, and the mouth it leaves by
  const m = w / 2, a = h * 0.206, hi = h * 0.398, u = hi - h * 0.092, q = s / 2;
  const half = (p: (x: number, y: number) => [number, number]): Pen => ["L", ...p(w - r, 0), "Q", ...p(w, 0), ...p(w, r), "L", ...p(w, u), "L", ...p(m + q, u), "L", ...p(m + q, a), "L", ...p(m - q, a), "L", ...p(m - q, hi), "L", ...p(w - r, hi), "Q", ...p(w, hi), ...p(w, hi + r)];
  const there = half((x, y) => [x, y]), back = half((x, y) => [w - x, h - y]);
  return ["M", r, 0, ...there, "L", w, h - r, "Q", w, h, w - r, h, ...back, "L", 0, r, "Q", 0, 0, r, 0, "Z"];
};
const DRAW: ((c: Cut) => Pen)[] = [T, O, A, S, T, (c) => O(c, c.r * 1.9, 0)];

/** Letters' widths, their height being a thousand, and the room between two of them. */
const WIDTHS = [516, 540, 540, 540, 516, 540], GAP = 20;
export const WORD = { w: WIDTHS.reduce((s, w) => s + w + GAP, -GAP), h: 1000 };
/** Where the word is: its middle, how long and how tall it is, and how far it's turned (a quarter turn back and it reads upwards). */
export type Lay = { x: number; y: number; w: number; h: number; turn: number };
export const between = (a: Lay, b: Lay, k: number): Lay => { const m = (p: number, q: number) => p + (q - p) * k; return { x: m(a.x, b.x), y: m(a.y, b.y), w: m(a.w, b.w), h: m(a.h, b.h), turn: m(a.turn, b.turn) }; };
/** How far along the word each letter starts, from the word's middle. */
export const along = (w: number) => { const k = w / WORD.w; let x = -w / 2; return WIDTHS.map((v) => { const at = x; x += (v + GAP) * k; return at; }); };
/** The letters, one path each. */
export function letters({ x, y, w, h, turn }: Lay): string[] {
  const k = w / WORD.w, c = Math.cos(turn), s = Math.sin(turn), at = along(w);
  return DRAW.map((draw, i) => {
    const wide = WIDTHS[i] * k, pen = draw({ w: wide, h, slit: 32 * k, r: 74 * k }), out: string[] = [];
    for (let j = 0; j < pen.length; j++) {
      if (typeof pen[j] === "string") { out.push(pen[j] as string); continue; }
      const px = (pen[j] as number) + at[i], py = (pen[++j] as number) - h / 2;
      out.push((x + px * c - py * s).toFixed(2), (y + px * s + py * c).toFixed(2));
    }
    return out.join(" ");
  });
}
/** The name in a line, for a button. */
export const word = () => `<svg viewBox="0 0 ${WORD.w} ${WORD.h}" role="img" aria-label="TOASTD"><path fill-rule="evenodd" d="${letters({ x: WORD.w / 2, y: WORD.h / 2, ...WORD, turn: 0 }).join("")}"/></svg>`;
