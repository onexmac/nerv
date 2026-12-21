// Olde's pictures: each piece drawn as a flat lay, one cloth (palette.ts), hairline seams with square caps and mitred
// joins. Every drawing shares one box, 200 × 240, so a picture keeps its proportions wherever it is carried (a tile,
// a sheet, a look) and a flight between them only scales it.
import { CLOTH, UNDER, type Cloth, type ClothKey } from "./palette";

export type Kind =
  | "crew" | "rollneck" | "cardigan" | "polo" | "tee" | "shirt" | "blazer" | "coat" | "trousers" | "cords"
  | "loafers" | "tie" | "scarf";

const S = `stroke-width="1.2" stroke-linecap="square" stroke-linejoin="miter"`;
let uid = 0;

const path = (d: string, fill: string, line?: string, extra = "") =>
  `<path d="${d}" fill="${fill}"${line ? ` stroke="${line}" ${S}` : ""}${extra ? " " + extra : ""}/>`;
const seam = (d: string, line: string, o = 1) => `<path d="${d}" fill="none" stroke="${line}" ${S}${o < 1 ? ` opacity="${o}"` : ""}/>`;
const dot = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
/** Short ribs across a band, a knit's hem or cuff. */
const ribs = (x0: number, x1: number, y0: number, y1: number, line: string, step = 5) => {
  let d = "";
  for (let x = x0; x <= x1; x += step) d += `M${x} ${y0}L${x} ${y1}`;
  return seam(d, line, 0.3);
};

const KNIT_BODY = "M80 36 Q100 50 120 36 L150 45 Q164 50 168 64 L186 174 L162 182 L142 106 L142 212 L58 212 L58 106 L38 182 L14 174 L32 64 Q36 50 50 45 Z";
const knitBody = (k: Cloth) =>
  path(KNIT_BODY, k.base, k.line) +
  path("M32 64 L14 174 L22 177 L40 80 Z", k.shade, undefined, `opacity="0.55"`) +
  path("M168 64 L186 174 L178 177 L160 80 Z", k.shade, undefined, `opacity="0.55"`) +
  seam("M50 45 Q56 76 58 106 M150 45 Q144 76 142 106", k.line, 0.55) +
  seam("M58 198 L142 198 M15.6 164 L40.6 172 M184.4 164 L159.4 172", k.line, 0.8) +
  ribs(62, 138, 199, 211, k.line) +
  ribs(18, 36, 166, 175, k.line, 6);

function crew(k: Cloth) {
  return knitBody(k) + path("M82 35 Q100 30 118 35 Q100 47 82 35 Z", k.shade) + seam("M78 37 Q100 55 122 37", k.line);
}
function rollneck(k: Cloth) {
  return (
    knitBody(k) +
    path("M82 14 L118 14 L121 41 Q100 52 79 41 Z", k.base, k.line) +
    path("M82 14 Q100 20 118 14 Q100 9 82 14 Z", k.shade, k.line) +
    seam("M81 24 L119 24 M80 33 L120 33", k.line, 0.45)
  );
}
function cardigan(k: Cloth) {
  let buttons = "";
  for (const y of [118, 140, 162, 184]) buttons += dot(100, y, 2.6, k.line);
  return (
    knitBody(k) +
    path("M84 37 L100 96 L116 37 Q100 44 84 37 Z", k.shade) +
    seam("M80 36 L97 104 L97 212 M120 36 L103 104 L103 212", k.line) +
    seam("M66 166 L90 166 L90 192 L66 192 Z M110 166 L134 166 L134 192 L110 192 Z", k.line, 0.6) +
    buttons
  );
}
function polo(k: Cloth, knit = true) {
  const body =
    path("M82 34 Q100 42 118 34 L148 42 Q160 46 164 56 L180 100 L156 112 L144 84 L144 212 L56 212 L56 84 L44 112 L20 100 L36 56 Q40 46 52 42 Z", k.base, k.line) +
    path("M36 56 L20 100 L28 104 L42 66 Z", k.shade, undefined, `opacity="0.55"`) +
    path("M164 56 L180 100 L172 104 L158 66 Z", k.shade, undefined, `opacity="0.55"`) +
    seam("M22.9 92 L47.4 104 M177.1 92 L152.6 104 M52 42 Q55 64 56 84 M148 42 Q145 64 144 84", k.line, 0.7) +
    (knit ? seam("M56 198 L144 198", k.line, 0.8) + ribs(60, 140, 199, 211, k.line) : "");
  const collar =
    path("M84 32 Q100 26 116 32 L116 37 Q100 31 84 37 Z", k.shade) +
    path("M96 50 L104 50 L104 96 L96 96 Z", k.base, k.line) +
    dot(100, 62, 2.2, k.line) + dot(100, 76, 2.2, k.line) + dot(100, 90, 2.2, k.line) +
    path("M84 32 L100 50 L92 62 L72 42 Z", k.base, k.line) +
    path("M116 32 L100 50 L108 62 L128 42 Z", k.base, k.line);
  return body + collar;
}
function tee(k: Cloth) {
  return (
    path("M82 34 Q100 46 118 34 L148 42 Q160 46 164 56 L180 100 L156 112 L144 84 L144 212 L56 212 L56 84 L44 112 L20 100 L36 56 Q40 46 52 42 Z", k.base, k.line) +
    path("M36 56 L20 100 L28 104 L42 66 Z", k.shade, undefined, `opacity="0.5"`) +
    path("M164 56 L180 100 L172 104 L158 66 Z", k.shade, undefined, `opacity="0.5"`) +
    path("M84 34 Q100 29 116 34 Q100 44 84 34 Z", k.shade) +
    seam("M80 35 Q100 52 120 35 M22.9 92 L47.4 104 M177.1 92 L152.6 104", k.line, 0.8) +
    seam("M56 204 L144 204", k.line, 0.5)
  );
}
function shirt(k: Cloth) {
  let buttons = "";
  for (const y of [66, 94, 122, 150, 178]) buttons += dot(100, y, 2.2, k.line);
  return (
    path("M78 30 L60 34 L48 40 Q38 44 34 58 L14 172 L36 178 L58 104 L58 204 Q80 216 100 210 Q120 216 142 204 L142 104 L164 178 L186 172 L166 58 Q162 44 152 40 L140 34 L122 30 Z", k.base, k.line) +
    path("M34 58 L14 172 L22 174 L40 72 Z", k.shade, undefined, `opacity="0.5"`) +
    path("M166 58 L186 172 L178 174 L160 72 Z", k.shade, undefined, `opacity="0.5"`) +
    seam("M56 37 Q100 48 144 37", k.line, 0.4) +
    seam("M17.2 154 L41.4 160 M182.8 154 L158.6 160", k.line) +
    seam("M96 50 L96 209 M104 50 L104 209", k.line, 0.7) +
    seam("M112 70 L134 70 L134 94 L123 98 L112 94 Z", k.line, 0.6) +
    buttons +
    path("M78 30 Q100 24 122 30 L122 35 Q100 29 78 35 Z", k.shade) +
    path("M78 30 L100 44 L94 58 L74 40 Z", k.base, k.line) +
    path("M122 30 L100 44 L106 58 L126 40 Z", k.base, k.line) +
    dot(89, 53, 1.6, k.line) + dot(111, 53, 1.6, k.line)
  );
}
function blazer(k: Cloth, long = false) {
  const hem = long ? "L52 234 L148 234" : "L56 214 L100 222 L144 214";
  const buttons = long
    ? dot(90, 132, 3, k.line) + dot(112, 132, 3, k.line) + dot(90, 158, 3, k.line) + dot(112, 158, 3, k.line) + dot(90, 184, 3, k.line) + dot(112, 184, 3, k.line)
    : dot(100, 140, 3, k.line) + dot(99, 166, 3, k.line);
  const front = long ? "M104 120 L104 234" : "M100 120 L97 220";
  return (
    path(`M76 28 L56 32 L44 38 Q34 42 32 56 L16 176 L38 182 L58 108 ${hem} L142 108 L162 182 L184 176 L168 56 Q166 42 156 38 L144 32 L124 28 Z`, k.base, k.line) +
    path("M32 56 L16 176 L24 178 L40 70 Z", k.shade, undefined, `opacity="0.5"`) +
    path("M168 56 L184 176 L176 178 L160 70 Z", k.shade, undefined, `opacity="0.5"`) +
    path("M84 30 L100 100 L116 30 Q100 36 84 30 Z", UNDER.shirt.base, UNDER.shirt.line) +
    path("M76 28 L100 120 L92 124 L64 70 L74 58 L64 44 Z", k.shade, k.line) +
    path("M124 28 L100 120 L108 124 L136 70 L126 58 L136 44 Z", k.shade, k.line) +
    seam(front, k.line) +
    path(long ? "M60 176 L88 178 L88 186 L60 184 Z" : "M62 166 L90 168 L90 176 L62 174 Z", k.base, k.line) +
    path(long ? "M112 178 L140 176 L140 184 L112 186 Z" : "M110 168 L138 166 L138 174 L110 176 Z", k.base, k.line) +
    seam("M114 86 L134 84", k.line) +
    seam("M18 162 L38 168 M182 162 L162 168", k.line, 0.5) +
    buttons
  );
}
function trousers(k: Cloth, cord = false) {
  let wale = "";
  if (cord) {
    let d = "";
    for (let x = 58; x <= 142; x += 4) d += `M${x} 32L${x} 230`;
    wale = `<g clip-path="url(#tr${++uid})">${seam(d, k.line, 0.18)}</g>`;
  }
  const shape = "M54 12 L146 12 L148 28 L144 232 L108 232 L101 92 L99 92 L92 232 L56 232 L52 28 Z";
  return (
    (cord ? `<defs><clipPath id="tr${uid}"><path d="${shape}"/></clipPath></defs>` : "") +
    path(shape, k.base, k.line) +
    path("M52 28 L56 232 L64 232 L60 34 Z", k.shade, undefined, `opacity="0.45"`) +
    wale +
    seam("M52 28 L148 28", k.line) +
    seam("M64 12 L64 28 M68 12 L68 28 M98 12 L98 28 M102 12 L102 28 M132 12 L132 28 M136 12 L136 28", k.line, 0.7) +
    seam("M100 28 L100 76 Q100 86 92 88 M58 30 L70 58 M142 30 L130 58", k.line, 0.8) +
    seam("M76 40 L74 232 M124 40 L126 232", k.line, 0.35)
  );
}
function loafer(k: Cloth) {
  return (
    path("M20 168 Q18 140 44 134 Q72 128 96 126 L128 124 Q160 122 178 142 Q190 154 186 168 Z", k.base, k.line) +
    path("M20 168 L20 178 L52 178 L52 168 Z", k.line) +
    path("M52 170 L186 168 Q190 170 186 176 L52 176 Z", k.line) +
    path("M30 142 Q60 131 100 128 L98 134 Q60 138 32 148 Z", k.shade) +
    seam("M104 126 Q112 144 150 146 Q168 144 172 136", k.line) +
    path("M102 134 L150 132 L150 140 L102 142 Z", k.shade, k.line) +
    seam("M118 136 L130 136", k.line)
  );
}
function loafers(k: Cloth) {
  return `<g transform="translate(6 -46)" opacity="0.92">${loafer(k)}</g><g transform="translate(-2 30)">${loafer(k)}</g>`;
}
function tie(k: Cloth) {
  const id = `tie${++uid}`;
  const shape = "M90 18 L110 18 L114 34 L106 44 L124 196 L100 226 L76 196 L94 44 L86 34 Z";
  let d = "";
  for (let y = 0; y < 320; y += 22) d += `M40 ${y} L170 ${y - 130}`;
  return (
    `<defs><clipPath id="${id}"><path d="${shape}"/></clipPath></defs>` +
    path(shape, k.base, k.line) +
    `<g clip-path="url(#${id})"><path d="${d}" fill="none" stroke="${UNDER.stripe.base}" stroke-width="5" stroke-linecap="square"/></g>` +
    path("M90 18 L110 18 L114 34 L106 44 L94 44 L86 34 Z", k.shade, k.line) +
    seam(shape, k.line)
  );
}
function scarf(k: Cloth) {
  let fringe = "";
  for (let x = 60; x <= 116; x += 4) fringe += `M${x} 212L${x} 226`;
  let fringe2 = "";
  for (let x = 92; x <= 148; x += 4) fringe2 += `M${x} 226L${x} 238`;
  return (
    seam(fringe2, k.line, 0.8) +
    path("M90 30 L150 30 L150 226 L90 226 Z", k.shade, k.line) +
    seam(fringe, k.line, 0.8) +
    path("M58 14 L118 14 L118 212 L58 212 Z", k.base, k.line) +
    ribs(64, 112, 18, 208, k.line, 8)
  );
}

const DRAW: Record<Kind, (k: Cloth) => string> = {
  crew, rollneck, cardigan, polo: (k) => polo(k), tee, shirt, blazer: (k) => blazer(k), coat: (k) => blazer(k, true),
  trousers: (k) => trousers(k), cords: (k) => trousers(k, true), loafers, tie, scarf,
};

/** A piece as an SVG string, in one of the palette's cloths. */
export function garment(kind: Kind, cloth: ClothKey): string {
  return `<svg viewBox="0 0 200 240" aria-hidden="true">${DRAW[kind](CLOTH[cloth])}</svg>`;
}
