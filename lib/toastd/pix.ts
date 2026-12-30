// The interface's one pixel: every key, word, light and gun over the painting sits on the same grid, as Sr. Cubo's does (Marcos,
// 30 Dec: "UI pixel art", "look at Sr. Cubo for the menus"). `u` is that pixel, a whole number of the screen's own, so none is
// ever wider than its neighbour. The letters are the ones his other apps have (lib/axis-cube/glyph.js, lib/sr-cubo/small.ts).
import { GLYPH } from "../axis-cube/glyph.js";
import { SMALL } from "../sr-cubo/small";
import { ART, COLD, HURT, MARKS } from "./sprites";
import { PIX } from "./palette";

type Dot = [x: number, y: number];
type Run = { w: number; px: Dot[] };

/** How many of them across the screen, about, and how big one is: whole in the screen's own pixels. Fat ones: at 168 across every
 *  line was a hair (Marcos, 30 Dec: "Thicker pixels it looks like hairy strokes"). */
const ACROSS = 131;
export const pixel = (width: number, dpr = window.devicePixelRatio || 1) => Math.max(2, Math.round((width / ACROSS) * dpr)) / dpr;

// ---- words
export type Face = "big" | "small";
const FACE: Record<Face, { cap: number; lead: number }> = { big: { cap: 7, lead: 11 }, small: { cap: 5, lead: 9 } }, BIG = GLYPH as Record<string, number[]>;
const cut = new Map<string, Run>();
/** One letter, as wide as its ink; bold is every stroke doubled a pixel to the right. */
function letter(ch: string, face: Face, bold: boolean): Run {
  const key = face + +bold + ch, had = cut.get(key);
  if (had) return had;
  const raw: Dot[] = [];
  if (ch !== " ") {
    if (face === "small") (SMALL[ch] ?? SMALL[ch.toUpperCase()] ?? SMALL["?"]).forEach((row, y) => [...row].forEach((c, x) => { if (c === "#") raw.push([x, y]); }));
    else (BIG[ch] ?? BIG[ch.toUpperCase()] ?? BIG["?"]).forEach((bits, y) => { for (let x = 0; x < 5; x++) if (bits & (16 >> x)) raw.push([x, y]); });
  }
  let g: Run = { w: bold ? 3 : 2, px: [] };
  if (raw.length) {
    const lo = Math.min(...raw.map((q) => q[0])), hi = Math.max(...raw.map((q) => q[0])), px = raw.map(([x, y]): Dot => [x - lo, y]);
    g = { w: hi - lo + 1 + +bold, px: bold ? [...px, ...px.map(([x, y]): Dot => [x + 1, y])] : px };
  }
  cut.set(key, g);
  return g;
}
const line = (text: string, face: Face, bold: boolean): Run => {
  const px: Dot[] = [];
  let x = 0;
  for (const ch of text) { const g = letter(ch, face, bold); for (const [gx, gy] of g.px) px.push([x + gx, gy]); x += g.w + 1; }
  return { w: Math.max(0, x - 1), px };
};
const wrap = (text: string, face: Face, bold: boolean, max: number) => text.split("\n").flatMap((part) => {
  const out: string[] = [];
  let now = "";
  for (const word of part.split(" ")) { const next = now ? `${now} ${word}` : word; if (now && line(next, face, bold).w > max) { out.push(now); now = word; } else now = next; }
  return [...out, now];
});
export type Set_ = { face?: Face; bold?: boolean; max?: number; middle?: boolean };
/** Words as pixels, on lines no wider than `max`. */
export function words(text: string, { face = "small", bold = false, max = 0, middle = false }: Set_ = {}) {
  const f = FACE[face], lines = (max ? wrap(text, face, bold, max) : text.split("\n")).map((t) => line(t, face, bold)), w = Math.max(1, ...lines.map((l) => l.w));
  const px = lines.flatMap((l, i) => l.px.map(([x, y]): Dot => [x + (middle ? (w - l.w) >> 1 : 0), y + i * f.lead]));
  const foot = f.cap + (lines.length - 1) * f.lead;
  return { w, foot, h: Math.max(foot, ...px.map((q) => q[1] + 1)), px };
}
/** Pixels as one path: each row's runs. */
const path = (px: Dot[], dx = 0, dy = 0) => {
  const on = new Set(px.map(([x, y]) => `${x},${y}`));
  let d = "";
  for (const key of on) { const [x, y] = key.split(",").map(Number); if (on.has(`${x - 1},${y}`)) continue; let n = 1; while (on.has(`${x + n},${y}`)) n++; d += `M${x + dx} ${y + dy}h${n}v1h${-n}z`; }
  return d;
};
const svg = (w: number, h: number, inside: string) => `<svg viewBox="0 0 ${w} ${h}" style="width:calc(var(--u)*${w});height:calc(var(--u)*${h})" shape-rendering="crispEdges" aria-hidden="true">${inside}</svg>`;
/** Words for the page, in its colour, with their shadow a pixel under (toastd.css). Their box ends at the last line's foot, and a tail
 *  hangs out of it: "Ship" sits in its key as "Sound" does. */
export const text = (t: string, set: Set_ = {}) => { const { w, foot, px } = words(t, set); return svg(w, foot, `<path class="td-s" d="${path(px, 0, 1)}"/><path d="${path(px)}"/>`); };
/** Words in an element: read out as they are, seen in pixels. */
export const put = (e: HTMLElement, t: string, set: Set_ = {}) => { if (e.dataset.text === t) return; e.dataset.text = t; e.setAttribute("aria-label", t); e.innerHTML = t ? text(t, set) : ""; };

// ---- drawings
const rows = (name: string) => ART[name].replace(/^\n/, "").split("\n");
/** One of ./sprites.ts for the page. `ink` draws it all in the page's own colour. */
export function icon(name: string, ink = false) {
  const r = rows(name), by = new Map<string, Dot[]>();
  r.forEach((q, y) => [...q].forEach((c, x) => { if (c !== ".") by.set(c, [...(by.get(c) ?? []), [x, y]]); }));
  return svg(r[0].length, r.length, [...by].map(([c, px]) => `<path d="${path(px)}"${ink ? "" : ` fill="${PIX[c]}"`}/>`).join(""));
}
/** A letter twice its size, its corners cut where a big pixel would leave a stair. */
const twice = (px: Dot[]): Dot[] => {
  const on = new Set(px.map(([x, y]) => `${x},${y}`)), is = (x: number, y: number) => on.has(`${x},${y}`), out: Dot[] = [];
  const xs = px.map((q) => q[0]), ys = px.map((q) => q[1]);
  for (let y = Math.min(...ys) - 1; y <= Math.max(...ys) + 1; y++) for (let x = Math.min(...xs) - 1; x <= Math.max(...xs) + 1; x++) {
    const e = is(x, y), b = is(x, y - 1), d = is(x - 1, y), f = is(x + 1, y), h = is(x, y + 1);
    [d === b && d !== h && b !== f ? d : e, b === f && b !== d && f !== h ? f : e, d === h && d !== b && h !== f ? d : e, h === f && d !== h && b !== f ? f : e].forEach((q, i) => { if (q) out.push([x * 2 + (i % 2), y * 2 + (i >> 1)]); });
  }
  return out;
};
/** The name, big, as a cabinet would have it: toast from its lit top to its burnt foot, one shade dithering into the next, a line
 *  round it and three rows of depth under it. */
export function logo(name: string) {
  const { px } = words(name, { face: "big", bold: true }), face = twice(px), on = new Set(face.map(([x, y]) => `${x},${y}`)), DEEP = 3;
  const paint = new Map<string, string>(), at = (x: number, y: number) => `${x},${y}`;
  for (const [x, y] of face) for (let q = 0; q <= DEEP; q++) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) paint.set(at(x + a, y + q + b), "k");
  for (const [x, y] of face) for (let q = 1; q <= DEEP; q++) paint.set(at(x, y + q), q > 1 ? "d" : "n");
  // the shades, and the row each begins on; the row before one is half of each
  const BANDS: [row: number, c: string][] = [[0, "w"], [3, "h"], [7, "y"], [11, "o"]];
  for (const [x, y] of face) {
    let i = BANDS.findLastIndex(([r]) => y >= r);
    if (BANDS[i + 1] && y === BANDS[i + 1][0] - 1 && (x + y) % 2) i++;
    paint.set(at(x, y), !on.has(at(x, y - 1)) ? "w" : !on.has(at(x, y + 1)) && y < 13 ? "o" : BANDS[Math.max(0, i)][1]);
  }
  const all = [...paint].map(([k, c]) => [...k.split(",").map(Number), c] as [number, number, string]), x0 = Math.min(...all.map((q) => q[0])), y0 = Math.min(...all.map((q) => q[1]));
  const by = new Map<string, Dot[]>();
  for (const [x, y, c] of all) by.set(c, [...(by.get(c) ?? []), [x - x0, y - y0]]);
  return svg(Math.max(...all.map((q) => q[0])) - x0 + 1, Math.max(...all.map((q) => q[1])) - y0 + 1, [...by].map(([c, q]) => `<path d="${path(q)}" fill="${PIX[c]}"/>`).join(""));
}

// ---- corners
/** How far in each row of a round corner begins. */
export const bend = (r: number) => Array.from({ length: r }, (_, y) => Math.max(0, Math.round(r - Math.sqrt(r * r - (r - y - 0.5) ** 2))));
/** A box with corners of r pixels, in steps, as a clip path. */
export function steps(r: number, u: number) {
  const b = bend(r), px = (v: number) => `${+(v * u).toFixed(3)}px`, far = (v: number) => `calc(100% - ${px(v)})`, side: Dot[] = [];
  // up the left edge and in to the top one
  for (let y = r - 1; y >= 0; y--) side.push([b[y], y + 1], [b[y], y]);
  const back = [...side].reverse();
  return `polygon(${[...side.map(([x, y]) => `${px(x)} ${px(y)}`), ...back.map(([x, y]) => `${far(x)} ${px(y)}`), ...side.map(([x, y]) => `${far(x)} ${far(y)}`), ...back.map(([x, y]) => `${px(x)} ${far(y)}`)].join(",")})`;
}

// ---- the sheet the game draws from
export type Cut = { x: number; y: number; w: number; h: number };
export type Sheet = { canvas: HTMLCanvasElement; cuts: Record<string, Cut> };
/** How many ways round a gun is drawn, for its spin. */
export const TURNS = 16;
/** A drawing turned, still on the grid: looked up in one four times its size, so its lines stay whole. */
function turned(r: string[], a: number): string[] {
  const grow = (q: string[]): string[] => q.flatMap((row, y) => [0, 1].map((j) => [...row].flatMap((e, x) => {
    const b = q[y - 1]?.[x] ?? ".", h = q[y + 1]?.[x] ?? ".", d = row[x - 1] ?? ".", f = row[x + 1] ?? ".";
    return j ? [d === h && d !== b && h !== f ? d : e, h === f && d !== h && b !== f ? f : e] : [d === b && b !== f && d !== h ? d : e, b === f && b !== d && f !== h ? f : e];
  }).join("")));
  const big = grow(grow(r)), w = r[0].length, h = r.length, n = Math.ceil(Math.hypot(w, h)) | 1, c = Math.cos(a), s = Math.sin(a);
  return Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, i) => { const x = i - (n - 1) / 2, y = j - (n - 1) / 2; return big[Math.floor((-x * s + y * c + h / 2) * 4)]?.[Math.floor((x * c + y * s + w / 2) * 4)] ?? "."; }).join(""));
}
/** A round or a pointed thing drawn by rule, n pixels each way from its middle. */
const plot = (n: number, c: (i: number, j: number) => string) => Array.from({ length: 2 * n + 1 }, (_, j) => Array.from({ length: 2 * n + 1 }, (_, i) => c(i - n, j - n)).join(""));
/** A ring in flat bands, ink on both sides: from its outer line in, one letter a pixel. */
const hoop = (r: number, bands: string) => plot(r, (i, j) => { const q = Math.floor(r + 0.5 - Math.hypot(i, j)); return q >= 0 && q < bands.length ? bands[q] : "."; });
/** A flare: four points, a white heart, flat bands to its edge, and a line of ink. */
const flare = (n: number) => { const at = (i: number, j: number, m: number) => (Math.abs(i) / m) ** 0.76 + (Math.abs(j) / m) ** 0.76 <= 1, near = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]; return plot(n + 1, (i, j) => (at(i, j, n * 0.6) ? "w" : at(i, j, n * 0.82) ? "h" : at(i, j, n) ? "y" : near.some(([a, b]) => at(i + a, j + b, n)) ? "k" : ".")); };
/** The ring round the finger: twelve blocks, as a fuel gauge has them, `lit` of them on, clockwise from the top. */
export const BLOCKS = 12, DIAL = 14;
const dial = (lit: number, hot = false) => plot(DIAL, (i, j) => {
  const q = Math.floor(DIAL + 0.5 - Math.hypot(i, j)), a = ((Math.atan2(i, -j) / (Math.PI * 2) + 1) % 1) * BLOCKS, n = Math.floor(a), cut = Math.min(a - n, n + 1 - a) * ((Math.PI * 2) / BLOCKS) * Math.hypot(i, j);
  return q < 0 || q > 4 ? "." : q === 0 || q === 4 || cut < 0.55 ? "k" : (n < lit ? (hot ? "hww" : "oyh") : "did")[q - 1];
});
const DRAWN: Record<string, string[]> = { halo: hoop(7, "kywk"), halo2: hoop(8, "kohwk"), flare1: flare(4), flare2: flare(5), flare3: flare(7), flare4: flare(8), "dial.hot": dial(BLOCKS, true) };
for (let i = 0; i <= BLOCKS; i++) DRAWN[`dial.${i}`] = dial(i);

export function sheet(): Sheet {
  const all: [string, string[]][] = [];
  for (const name of Object.keys(ART)) all.push([name, rows(name)]);
  all.push(...Object.entries(DRAWN));
  for (const [name, r] of [...all]) if (MARKS.includes(name)) for (const [to, by] of [["cold", COLD], ["hurt", name === "no" ? { ...HURT, w: "r", h: "r", y: "q" } : HURT]] as const) all.push([`${name}.${to}`, r.map((q) => [...q].map((c) => by[c] ?? c).join(""))]);
  for (const g of ["gun1", "gun2", "gun3"]) for (let i = 1; i < TURNS; i++) all.push([`${g}.${i}`, turned(rows(g), (i / TURNS) * Math.PI * 2)]);
  const W = 256, cuts: Sheet["cuts"] = {};
  let x = 1, y = 1, tall = 0;
  for (const [name, r] of all) { const w = r[0].length; if (x + w + 1 > W) { x = 1; y += tall + 1; tall = 0; } cuts[name] = { x, y, w, h: r.length }; x += w + 1; tall = Math.max(tall, r.length); }
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = y + tall + 1;
  const c = canvas.getContext("2d")!;
  for (const [name, r] of all) { const q = cuts[name]; r.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ".") { c.fillStyle = PIX[ch]; c.fillRect(q.x + i, q.y + j, 1, 1); } })); }
  return { canvas, cuts };
}
