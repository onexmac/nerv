// The name, in type drawn for it: blocks as heavy as they go, their insides cut down to slits. Marcos (31 Dec), over a poster set in
// letters like these: "Let's do a Home Screen, very white, with toastd all caps in a typography like this one". A letter is a
// thousand high. A stem is a quarter of that and a slit three hundredths, as his poster has them.
const H = 1000, STEM = 254, SLIT = 32, NOTCH = 92, GAP = 20, ROUND = 74;
const f = (n: number) => +n.toFixed(1);
/** A block from x, its corners as round as asked: head left, head right, foot right, foot left. */
const block = (x: number, y: number, w: number, h: number, [a, b, c, d]: number[]) => {
  const arc = (r: number, i: number, j: number) => (r ? `a${r} ${r} 0 0 1 ${i * r} ${j * r}` : "");
  return `M${f(x + a)} ${f(y)}H${f(x + w - b)}${arc(b, 1, 1)}V${f(y + h - c)}${arc(c, -1, 1)}H${f(x + d)}${arc(d, -1, -1)}V${f(y + a)}${arc(a, 1, -1)}z`;
};
/** A slit's own end is round; one that runs out of the letter is open. */
const slit = (x: number, y0: number, y1: number, open = false) => { const r = SLIT / 2; return `M${f(x - r)} ${f(y0 + r)}a${r} ${r} 0 0 1 ${SLIT} 0V${f(open ? y1 : y1 - r)}${open ? `h${-SLIT}` : `a${r} ${r} 0 0 1 ${-SLIT} 0`}z`; };
const WIDE = STEM * 2 + SLIT;

const T = (x: number) => { const w = WIDE - 24, s = STEM + 20, side = (w - s) / 2; return { w, d: `M${f(x)} 0h${w}v${STEM + 6}h${-side}V${H}h${-s}V${STEM + 6}h${-side}z` }; };
const O = (x: number) => ({ w: WIDE, d: block(x, 0, WIDE, H, [ROUND, ROUND, ROUND, ROUND]) + slit(x + WIDE / 2, 206, H - 206) });
const A = (x: number) => ({ w: WIDE, d: block(x, 0, WIDE, H, [ROUND * 1.7, ROUND * 1.7, 0, 0]) + slit(x + WIDE / 2, 214, 548) + slit(x + WIDE / 2, 716, H, true) });
const D = (x: number) => ({ w: WIDE, d: block(x, 0, WIDE, H, [0, ROUND * 1.9, ROUND * 1.9, 0]) + slit(x + WIDE / 2, 206, H - 206) });
/** One line all the way round: each bowl is a slit that turns out through the letter's side. */
const S = (x: number) => {
  const w = WIDE, m = x + w / 2, r = SLIT / 2, R = ROUND, a = 206, hi = 398, lo = H - hi, u = hi - NOTCH, v = lo + NOTCH, b = H - a;
  const cr = (i: number, j: number, k = R) => `a${k} ${k} 0 0 1 ${i * k} ${j * k}`;
  return { w, d: `M${f(x + R)} 0H${f(x + w - R)}${cr(1, 1)}V${u}H${f(m + r)}V${a + r}a${r} ${r} 0 0 0 ${-SLIT} 0V${hi}H${f(x + w - R)}${cr(1, 1)}V${H - R}${cr(-1, 1)}H${f(x + R)}${cr(-1, -1)}V${v}H${f(m - r)}V${b - r}a${r} ${r} 0 0 0 ${SLIT} 0V${lo}H${f(x + R)}${cr(-1, -1)}V${R}${cr(1, -1)}z` };
};
let x = 0;
const letters = [T, O, A, S, T, D].map((q) => { const l = q(x); x += l.w + GAP; return l.d; });
export const WORD = { w: f(x - GAP), h: H, letters };
/** The name for the page. Its size is the page's to give. */
export const word = () => `<svg viewBox="0 0 ${WORD.w} ${WORD.h}" role="img" aria-label="TOASTD">${letters.map((d) => `<path fill-rule="evenodd" d="${d}"/>`).join("")}</svg>`;
