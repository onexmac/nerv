// The interface's drawings, all of them silhouettes in one colour: whatever they lie on gives it. Marcos (31 Dec): "icons are
// silhouettes very clean", "more elegant the silhouette, let's change the rifle more like a techpunk musket". His guns
// face right. No egg in the musket ("delete that egg that you have in the middle"),
// nor in the sniper ("remove the egg from the sniper"): nothing round in the middle of a gun.
// The sniper is one long barrel with a big square end, and a short piece under it: he drew that over the old one.
type Mark = { w: number; h: number; fill?: string[]; line?: [wide: number, d: string][]; dot?: [x: number, y: number, r: number][] };
import { UI } from "./palette";

export const MARKS: Record<string, Mark> = {
  // one barrel, a thick cylinder cut square (Marcos drew it: "thick square barrel for the shotgun, clear cut cilindro really")
  gun1: { w: 106, h: 38, fill: ["M49 1H106V17.5H49z", "M46.8 1V17.5H50.5V19.7H75V26.2a1 1 0 0 1-1 1H53.5c-2 0-3.4.5-4.9 1.5l-2 1.3c-1.3.8-2.6 1.1-4.2 1.1-5.4 0-9.8.4-13.5 2.2C22.8 35.8 15.3 36 8 38c-2.1.6-3.7-.2-4.1-2.4L1.7 21.8c-.3-2.200.8-3.6 3-3.7 7.3-.4 13.3-1.8 18.7-5.7C28.6 8.6 33.2 1 41 1z"], line: [[2, "M30.5 30.5c.4 4.6 3 6 6 5.9 3.7-.1 6.3-2.4 7-7.2"]] },
  gun2: { w: 128, h: 36, fill: ["M50 8.1L118 8.7V12.3L50 12.9z", "M114.5 7h2.8v7h-2.8z", "M118 7.9C121 7.7 123 6.6 124.8 4.7H127V16.3H124.8C123 14.4 121 13.3 118 13.1z", "M54.0 3.1h3.4v14.8h-3.4zM59.8 3.5h3.4v14.0h-3.4zM65.6 4.1h3.4v12.8h-3.4zM71.4 4.7h3.4v11.6h-3.4z", "M80 14.9H104c1.6 0 2.700.6 3.4 1.8-.7 1.2-1.8 1.8-3.4 1.8H80z", "M36 8.6L39.8 5.2H42V3.1a3.1 3.1 0 0 1 6.2 0V5.2h3.2a1 1 0 0 1 1 1V18.2L48.6 21.7H37.2C33.6 21.7 30.2 20.8 26.6 22.3 19.6 25.2 16.6 32.8 8.6 34.8 6.5 35.3 5 34.5 4.5 32.5L1.5 20.7C1 18.7 1.9 17.3 4 17.2c4.6-.2 9.3-.2 14-1.3C25.3 14.2 30.5 11 36 8.6zM7.2 21.2L9.6 30.3C14.5 28.2 17.2 22.2 22.6 19.3c-5 1.4-10.2 1.9-15.4 1.9z", "M36.7 8.9C32.4 7.2 30.3 3.8 31.700.2c1.6 1.5 3.7 2 6.4 1.300.7 1.8-.1 3.3-1.9 3.7-1 .2-1.100.8-.5 1.6l2.2 1.4z"], line: [[1.8, "M30.8 21.2c.4 5 3.2 7 6.6 6.9 3.2-.1 5.4-2.2 6.2-6.6"], [2.2, "M47.5 20.5C51.5 27.5 68 26.5 81 17"]] },
  gun3: { w: 128, h: 28.4, fill: ["M34.02 1.09a0.76 0.76 0 0 1 0.76-0.76h5.21l2.1 1.26H54.18L56.28 0.08h5.38a0.76 0.76 0 0 1 0.76 0.76V6.72a0.76 0.76 0 0 1-0.76 0.76H56.28L54.18 6.13H42.08L39.98 7.31H34.78a0.76 0.76 0 0 1-0.76-0.76zM50.4 6.13H54.18V10.92H50.4z", "M51.24 10.08H63.42a0.84 0.84 0 0 1 0.84 0.84V16.46a0.84 0.84 0 0 1-0.84 0.84H59.05L56.28 19.24H30.66L26.63 26.8c-0.42 0.76-1.09 1.18-2.02 1.09l-2.52-0.17c-1.09-0.08-1.51-0.84-1.18-1.85L23.27 18.48 21.42 17.72 7.06 23.52c-0.5 0.17-0.76 0.59-0.76 1.09v2.02c0 0.84-0.42 1.26-1.26 1.26H2.52c-0.84 0-1.26-0.42-1.26-1.26V11.34c0-0.84 0.42-1.26 1.26-1.26H51.24zM6.3 13.1v6.97L20.5 14.28c0.67-0.25 0.5-1.18-0.17-1.18zM39.23 11.93h1.93l-1.6 5.38h-1.93zM43.26 11.93h1.93l-1.6 5.38h-1.93zM47.29 11.93h1.93l-1.6 5.38h-1.93z", "M36.12 20.58H51.24V24.86a0.84 0.84 0 0 1-0.84 0.84H36.96a0.84 0.84 0 0 1-0.84-0.84z", "M66 10.4H73V11.1L100.6 11.4V16.8L73 17.1V17.8H66z", "M66 20H80.5L84 22.4V24.2H66z", "M101.9 10.1H104.6V18.1H101.9z", "M107 4.6H126a1.2 1.2 0 0 1 1.2 1.2V22.4a1.2 1.2 0 0 1-1.2 1.2H107a1.2 1.2 0 0 1-1.2-1.2V5.8a1.2 1.2 0 0 1 1.2-1.2zM110 8.6V19.6H112.3V8.6zM115.4 8.6V19.6H117.7V8.6zM120.8 8.6V19.6H123.1V8.6z"] },
  // a biscuit: he has three
  bone: { w: 30, h: 15, fill: ["M6.2 0a4.2 4.2 0 0 1 4 3c.2.7.7 1 1.4 1h6.8c.7 0 1.2-.3 1.4-1a4.2 4.2 0 1 1 6.3 4.5 4.2 4.2 0 1 1-6.3 4.5c-.2-.7-.7-1-1.4-1h-6.8c-.7 0-1.2.3-1.4 1A4.2 4.2 0 1 1 3.9 7.5 4.2 4.2 0 0 1 6.2 0z"] },
  left: { w: 10, h: 18, line: [[1.8, "M9 1L1.3 9 9 17"]] },
  right: { w: 10, h: 18, line: [[1.8, "M1 1l7.7 8L1 17"]] },
  down: { w: 18, h: 10, line: [[1.8, "M1 1l8 7.7L17 1"]] },
};
/** One of them for the page, `wide` css pixels across. */
export const mark = (name: string, wide: number) => {
  const { w, h, fill = [], line = [], dot = [] } = MARKS[name];
  return `<svg viewBox="0 0 ${w} ${h}" width="${wide}" height="${+((wide * h) / w).toFixed(2)}" aria-hidden="true">${fill.map((d) => `<path fill-rule="evenodd" d="${d}"/>`).join("")}${dot.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}${line.map(([k, d]) => `<path fill="none" stroke="currentColor" stroke-width="${k}" d="${d}"/>`).join("")}</svg>`;
};

/** Where one lies on the sheet the game draws from, how many of its pixels a unit of the drawing is, and its core: halfway from the
 *  middle of its box to the middle of its ink, since that's where the eye centres it (LCL). */
export type Cut = { x: number; y: number; w: number; h: number; cx: number; cy: number };
export type Sheet = { canvas: HTMLCanvasElement; cuts: Record<string, Cut> };
/** His guns, white, for the wheel around him: a colour goes over them there. */
export function sheet(): Sheet {
  const K = 4, PAD = 6, names = ["gun1", "gun2", "gun3"], cuts: Sheet["cuts"] = {}, canvas = document.createElement("canvas"), c = canvas.getContext("2d", { willReadFrequently: true })!;
  canvas.width = Math.max(...names.map((n) => MARKS[n].w)) * K + PAD * 2; canvas.height = names.reduce((y, n) => y + Math.ceil(MARKS[n].h * K) + PAD * 2, 0);
  c.fillStyle = c.strokeStyle = UI.page;
  let y = PAD;
  for (const n of names) {
    const { w, h, fill = [], line = [], dot = [] } = MARKS[n], W = Math.ceil(w * K), H = Math.ceil(h * K);
    c.setTransform(K, 0, 0, K, PAD, y);
    for (const d of fill) c.fill(new Path2D(d), "evenodd");
    for (const [x, q, r] of dot) { c.beginPath(); c.arc(x, q, r, 0, 7); c.fill(); }
    for (const [k, d] of line) { c.lineWidth = k; c.stroke(new Path2D(d)); }
    const px = c.getImageData(PAD, y, W, H).data;
    let m = 0, mx = 0, my = 0;
    for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) { const a = px[(j * W + i) * 4 + 3]; m += a; mx += a * i; my += a * j; }
    cuts[n] = { x: PAD, y, w: W, h: H, cx: (mx / m + W / 2) / 2, cy: (my / m + H / 2) / 2 };
    y += H + PAD * 2;
  }
  return { canvas, cuts };
}
