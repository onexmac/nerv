// Every drawing of LATAM 2031, made here: the pawn and the line round it (the cover, the icons, Inés's drawing), the
// board as it stands at the end of each year, and the page of figures of each year, in both languages.
//
//   node scripts/latam2031/art.mjs
//
// The book's drawings are ink on nothing (a .webp whose alpha is the ink), as Hunny's reader wants them. The pieces on
// the boards are the ones in Red Queen’s rulebook. The game is replayed from its moves, so the boards are the ones
// the letters play.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import sharp from "sharp";
import { YEARS } from "../../lib/latam2031/figures.ts";
const { chromium } = createRequire(import.meta.url)("playwright");

const root = process.cwd();
const IMG = path.join(root, "public/kit/latam2031/img/latam2031");
const APP = path.join(root, "app/(latam2031)/kit/latam2031");
const DATA = path.join(root, "data/latam2031/book/latam2031");
fs.mkdirSync(IMG, { recursive: true });
fs.mkdirSync(APP, { recursive: true });

// ---------- the pawn ----------
// Red Queen's paper pieces, the ones printed in its rulebook (figurines.js): each on a 100 square, its foot at 89
const src = fs.readFileSync(path.join(root, "public/kit/red-queen/figurines.js"), "utf8");
const { P, LINES } = new Function(`${src.slice(src.indexOf("const P = {"), src.indexOf("// one piece as an SVG"))}; return { P, LINES };`)();
// ---------- the mark ----------
// A solid pawn cut out by hand, and one black line that goes round it (Marcos, 24 Dec:
// "filled white squibbled pawn (like hand drawn borders) not so many lines over black scrabbled line … how Anthropic
// brand works, try to mimic look at duet"). The way of drawing is theirs; the drawing is ours. On a 1000 square.
const INK = "#1a1213";
const PAPER = "#fbf4e8";
const f1 = (n) => +n.toFixed(1);
/** A curve through every point (Catmull-Rom), so the drawing is kept as the points a hand would mark. */
function smooth(p, closed) {
  const n = p.length;
  const at = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${p[0].map(f1)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f1(b[0] + (c[0] - a[0]) / 5.4)},${f1(b[1] + (c[1] - a[1]) / 5.4)} ${f1(c[0] - (e[0] - b[0]) / 5.4)},${f1(c[1] - (e[1] - b[1]) / 5.4)} ${c.map(f1)}`;
  }
  return d + (closed ? "Z" : "");
}
const PAWN = [[492, 118], [560, 126], [612, 170], [626, 236], [602, 298], [568, 328], [600, 346], [636, 366], [628, 398], [584, 410], [574, 440], [584, 520], [612, 610], [660, 690], [708, 742], [744, 762], [756, 806], [748, 862], [716, 880], [600, 874], [480, 884], [350, 876], [272, 882], [250, 858], [254, 800], [266, 762], [312, 738], [352, 680], [392, 600], [414, 510], [420, 440], [412, 412], [368, 402], [356, 372], [384, 350], [426, 332], [394, 304], [368, 246], [376, 178], [424, 132]];
// the line is a finger's circle: it begins in front, goes round behind, and coming back it does not close; it runs on
// just outside where it began, thinner as the finger lifts (Marcos, 24 Dec, over a circle of his own: "See I didn't
// actually close it but my finger kept going, try this orbit you did but with that gesture")
const ROUND = [[540, 616], [690, 584], [832, 506], [912, 424], [880, 362], [768, 352], [624, 384], [470, 428], [290, 492], [146, 572], [76, 652], [104, 716], [240, 744], [436, 730], [622, 688], [786, 624], [934, 528]];
const BEHIND = [5.2, 8.6]; // (between these points it passes behind the pawn)
/** The line's two halves, what passes behind and what passes in front, its width easing off to the end. */
function line(w, c) {
  const n = ROUND.length - 1;
  const N = 480;
  const at = (i) => ROUND[Math.max(0, Math.min(n, i))];
  const q = Array.from({ length: N + 1 }, (_, k) => {
    const u = (k / N) * n;
    const i = Math.min(n - 1, Math.floor(u));
    const t = u - i;
    const [A, B, C, D] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const v = (j) => 0.5 * (2 * B[j] + (C[j] - A[j]) * t + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * t * t + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * t ** 3);
    const z = k / N;
    return { u, x: v(0), y: v(1), w: w * (1.08 - 0.12 * z - 0.4 * Math.max(0, (z - 0.72) / 0.28) ** 1.3 + 0.04 * Math.sin(z * 17)) };
  });
  const part = (is) => `<g fill="none" stroke="${c}" stroke-linecap="round">${q.slice(1).map((e, k) => (is(e.u) ? `<path d="M${q[k].x.toFixed(2)},${q[k].y.toFixed(2)}L${e.x.toFixed(2)},${e.y.toFixed(2)}" stroke-width="${e.w.toFixed(2)}"/>` : "")).join("")}</g>`;
  const behind = (u) => u > BEHIND[0] && u < BEHIND[1];
  return [part(behind), part((u) => !behind(u))];
}
/** `on`: the pawn's paper (none, on the page: its outline in pen, and the line behind it cut away). `ink`: the line. */
function markSvg({ on = PAPER, ink = INK, w = 46, round = true }, W = 1000, H = 1000, view = "0 0 1000 1000") {
  const [back, front] = round ? line(w, ink) : ["", ""];
  const pawn = on ? `<path d="${smooth(PAWN, true)}" fill="${on}"/>` : `<path d="${smooth(PAWN, true)}" fill="none" stroke="${ink}" stroke-width="17" stroke-linejoin="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${view}"><defs><mask id="hide" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000"><rect width="1000" height="1000" fill="#fff"/><path d="${smooth(PAWN, true)}" fill="#000"/></mask></defs><g${on ? "" : ' mask="url(#hide)"'}>${back}</g>${pawn}${front}</svg>`;
}

// ---------- the game ----------
const START = "rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR";
const sq = (s) => (8 - +s[1]) * 8 + "abcdefgh".indexOf(s[0]);
const MOVES = "d2d4 g8f6 c2c4 c7c5 d4d5 e7e6 b1c3 e6d5 c4d5 d7d6 e2e4 f6d7 f1d3 b8a6 c1f4 d7e5 f4e5 d6e5 g1f3 c5c4 d3e2 d8c7 f3d2 f8b4 d1c2 b4c5 e1g1 c8d7 d5d6 a6b4 d6c7 b4c2 c7c8Q".split(" ");
/** The board after so many half-moves, and where the paper pawn is on it (the c-pawn). */
function board(n) {
  const b = [...START];
  let p = sq("c2");
  for (const m of MOVES.slice(0, n)) {
    const [f, t] = [sq(m.slice(0, 2)), sq(m.slice(2, 4))];
    b[t] = m[4] ?? b[f];
    b[f] = ".";
    if (m === "e1g1") (b[sq("f1")] = "R"), (b[sq("h1")] = ".");
    if (f === p) p = t;
  }
  return { b, p, last: MOVES[n - 1] };
}
function boardSvg(n) {
  const { b, p } = board(n);
  const S = 50;
  let holes = "";
  let cuts = "";
  let hatch = "";
  let g = `<rect x="3" y="3" width="${S * 8 + 4}" height="${S * 8 + 4}" fill="none" stroke="#000" stroke-width="3"/>`;
  for (let i = 0; i < 64; i++) {
    const x = 5 + (i % 8) * S;
    const y = 5 + (i >> 3) * S;
    if (((i % 8) + (i >> 3)) % 2) hatch += Array.from({ length: 7 }, (_, k) => `<path d="M${x + 1},${y + 4 + k * 7} H${x + S - 1}" stroke="#000" stroke-width="1.1" opacity=".5"/>`).join("");
    const c = b[i];
    if (c === ".") continue;
    const white = c === c.toUpperCase();
    const at = `translate(${x + 2.5} ${y + 1}) scale(.45)`;
    const k = c.toLowerCase();
    // (a piece clears the hatching behind it; the paper pawn has its folds, and a ring of scribble)
    holes += `<g transform="${at}" fill="#000" stroke="#000" stroke-width="11">${P[k]}</g>`;
    if (white) g += `<g transform="${at}" fill="none" stroke="#000" stroke-width="4.4" stroke-linejoin="round"><g>${P[k]}</g></g>`;
    else {
      cuts += `<mask id="c${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/><g fill="none" stroke="#000" stroke-width="3">${LINES[k]}</g></mask>`;
      g += `<g transform="${at}"><g mask="url(#c${i})" fill="#000" stroke="#000" stroke-width="3.6">${P[k]}</g></g>`;
    }
    if (i === p) g += `<g transform="${at}" fill="none" stroke="#000" stroke-width="2.2"><path d="M50 18V89M50 60L28 80M50 60L72 80"/></g>`;
  }
  const [bk, fr] = line(46, "#000");
  g += `<g transform="translate(${5 + (p % 8) * S - 5} ${5 + (p >> 3) * S - 6}) scale(.06)">${bk.replace("<g ", '<g mask="url(#pb)" ')}${fr}</g>`;
  cuts += `<mask id="pb" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000"><rect width="1000" height="1000" fill="#fff"/><path d="${smooth(PAWN, true)}" fill="#000"/></mask>`;
  return { w: 820, h: 820, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="820" viewBox="0 0 410 410">${cuts}<mask id="h" maskUnits="userSpaceOnUse" x="0" y="0" width="410" height="410"><rect width="410" height="410" fill="#fff"/>${holes}</mask><g mask="url(#h)">${hatch}</g>${g}</svg>` };
}

// ---------- a year's figures ----------
const L = {
  en: { bill: "Anthropic’s bill for computers", each: "one square, one billion dollars", meant: "hollow, what it meant to spend", gdp: "What Latin America produced", unit: "trillion dollars", imf: "IMF, before the story", one: "the richest one", fifty: "the poorest fifty", of: "of every 100 coins", n: (x) => String(x) },
  es: { bill: "La cuenta de computadoras de Anthropic", each: "un cuadro, mil millones de dólares", meant: "vacíos, lo que pensaba gastar", gdp: "Lo que produjo América Latina", unit: "billones de dólares", imf: "FMI, antes del cuento", one: "la persona más rica", fifty: "las 50 más pobres", of: "de cada 100 monedas", n: (x) => String(x).replace(".", ",") },
};
const T = (x, y, s, size, o = "") => `<text x="${x}" y="${y}" font-size="${size}" ${o}>${s}</text>`;
const HEAD = 41; // (a page's column is about a third of this drawing's width: nothing here is under 12 px on a phone)
const LINE = 38;
function yearSvg(d, lang) {
  const t = L[lang];
  let g = "";
  const cap = 'class="u"';
  const it = 'class="i"';
  // the bill, a square a thousand million
  g += T(0, 40, t.bill, HEAD, cap);
  const cols = 24;
  const s = 32;
  const step = s + (1000 - cols * s) / (cols - 1);
  const top = 68;
  const all = Math.max(d.bill, d.meant ?? 0);
  for (let i = 0; i < all; i++) {
    const x = ((i % cols) * step).toFixed(1);
    const y = (top + Math.floor(i / cols) * step).toFixed(1);
    g += i < d.bill ? `<rect x="${x}" y="${y}" width="${s}" height="${s}"/>` : `<rect x="${+x + 1.5}" y="${+y + 1.5}" width="${s - 3}" height="${s - 3}" fill="none" stroke="#000" stroke-width="3"/>`;
  }
  let y = top + Math.ceil(all / cols) * step + 34;
  g += T(0, y, t.each, LINE, it);
  if (d.meant) g += T(0, (y += 46), t.meant, LINE, it);
  // what the region produced
  y += 108;
  g += T(0, y, t.gdp, HEAD, cap) + T(0, y + 48, t.unit, LINE, it);
  const H = 250;
  const y0 = y + 84;
  const X = (yr) => 40 + ((yr - 2025) / 5) * 800;
  const Y = (v) => y0 + H - ((v - 6.5) / (10.2 - 6.5)) * H;
  const upto = YEARS.filter((q) => q.y <= d.y);
  const path = (k, l) => l.map((q, i) => `${i ? "L" : "M"}${X(q.y).toFixed(1)},${Y(q[k]).toFixed(1)}`).join("");
  g += `<path d="M0,${y0 + H + 26}H1000" stroke="#000" stroke-width="2.5"/>`;
  for (const q of YEARS) g += `<path d="M${X(q.y)},${y0 + H + 26}v10" stroke="#000" stroke-width="2.5"/>${T(X(q.y), y0 + H + 74, q.y, 35, `class="u ${q.y === d.y ? "" : "f"}" text-anchor="middle"`)}`;
  g += `<path d="${path("imf", upto.filter((q) => q.y >= 2026))}" fill="none" stroke="#000" stroke-width="4" stroke-dasharray="4 10"/>`;
  g += `<path d="${path("gdp", upto)}" fill="none" stroke="#000" stroke-width="8"/>`;
  g += `<circle cx="${X(d.y)}" cy="${Y(d.gdp)}" r="13"/>` + T(X(d.y) + 28, Y(d.gdp) + (d.y === 2027 ? 44 : 20), t.n(d.gdp.toFixed(1)), 64, 'class="d"');
  const imf = `${t.imf}, ${t.n(d.imf.toFixed(1))}`;
  g += d.y >= 2029 ? T(X(d.y) - 26, Y(d.imf) - 16, imf, LINE, `${it} text-anchor="end"`) : T(X(d.y) + 24, Y(d.imf) - 14, imf, LINE, it);
  // whose it is: a hundred coins, one person and fifty
  y = y0 + H + 190;
  const pawn = (x, yy, k) => `<g transform="translate(${x - 50 * k} ${yy - 89 * k}) scale(${k})">${P.p}</g>`;
  const coins = (n, x, yy, c, r, st) => Array.from({ length: n }, (_, i) => `<circle cx="${x + r + (i % c) * st}" cy="${yy + r + Math.floor(i / c) * st}" r="${r}"/>`).join("");
  const R = 510;
  g += T(0, y, t.one, HEAD, cap) + T(R, y, t.fifty, HEAD, cap);
  g += pawn(56, y + 256, 2) + coins(d.top1, 138, y + 40, 8, 14, 40);
  for (let i = 0; i < 50; i++) g += pawn(R + 13 + (i % 10) * 29, y + 74 + Math.floor(i / 10) * 45.5, 0.48);
  g += coins(d.low50, R + 330, y + 40, 3, 14, 40);
  g += T(0, y + 336, `<tspan class="d" font-size="64">${d.top1}</tspan> ${t.of}`, LINE, it) + T(R, y + 336, `<tspan class="d" font-size="64">${d.low50}</tspan> ${t.of}`, LINE, it);
  const h = Math.ceil(y + 360);
  return { w: 1000, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="${h}" viewBox="0 0 1006 ${h}">${g}</svg>` };
}

// ---------- drawn, and written ----------
const css = `body{margin:0;background:transparent}svg{display:block;overflow:visible}text{font-family:Inter;font-weight:500}.u{font-weight:600;letter-spacing:.01em}.i{font-family:Newsreader;font-style:italic;font-weight:400}.d{font-family:Newsreader;font-style:normal;font-weight:500}.f{opacity:.5}`;
const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 1200, height: 1700 }, deviceScaleFactor: 1 });
await page.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600&family=Newsreader:ital,opsz,wght@0,6..72,500;1,6..72,400&display=block"><style>${css}</style><div id="a"></div><p style="font:500 9px Inter">a</p><p style="font:italic 400 9px Newsreader">a</p><p style="font:500 9px Newsreader">a</p><p style="font:600 9px Inter">a</p>`);
await page.evaluate(() => document.fonts.ready);
async function shot(svg) {
  await page.evaluate((s) => (document.getElementById("a").innerHTML = s), svg);
  return page.locator("#a > svg").screenshot({ omitBackground: true });
}
const pictures = [];
async function ink(name, svg, put) {
  const buf = await sharp(await shot(svg)).webp({ quality: 88, alphaQuality: 90 }).toBuffer();
  const m = await sharp(buf).metadata();
  fs.writeFileSync(path.join(IMG, `${name}.webp`), buf);
  for (const p of put) pictures.push({ ...p, src: name, w: m.width, h: m.height });
  console.log(name, m.width, m.height, (buf.length / 1024).toFixed(0) + " KB");
}
// the cover's, in two foils: the paper in the cover's own, and in cyan what is struck in the second (book.ts, `art.ink`)
await ink("cover", markSvg({ on: "#fff", ink: "#0ff" }, 1100, 990, "20 70 980 882"), []);
await ink("pawn", markSvg({ on: null, ink: "#000", round: false }, 500, 640, "190 110 620 794"), [{ unit: "c1", at: 0, orn: true }]);
await ink("ines", markSvg({ on: null, ink: "#000", w: 40 }, 900, 810, "20 70 980 882"), [{ unit: "c12", at: 9 }]);
const ends = { 2027: 18, 2028: 24, 2029: 28, 2030: 32 };
const unitOf = Object.fromEntries(Object.keys(ends).map((y) => [y, null]));
{
  // the units of figures, by their place in the text
  const heads = fs.readFileSync(path.join(DATA, "en.md"), "utf8").split("\n").filter((l) => /^# Chapter|^## [A-Z ]+/.test(l));
  heads.forEach((l, i) => {
    const m = /^## OVERVIEW (\d+)/.exec(l);
    if (m) unitOf[m[1]] = `s${i}`;
  });
}
for (const d of YEARS.filter((q) => !q.real)) {
  for (const lang of ["en", "es"]) {
    const p = yearSvg(d, lang);
    await ink(`year-${d.y}-${lang}`, p.svg, [{ unit: unitOf[d.y], at: 2, lang, map: true }]);
  }
  // (not 2030’s: the last letter’s board is one move on. Marcos, 24 Dec: "Cut back but just a little. Keep it a bit chess smart")
  if (d.y < 2030) await ink(`board-${d.y}`, boardSvg(ends[d.y]).svg, [{ unit: unitOf[d.y], at: 9999 }]);
}
await ink("board-end", boardSvg(33).svg, [{ unit: "c22", at: 9999 }]);
fs.writeFileSync(path.join(DATA, "pictures.json"), "[\n" + pictures.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n");

// the icon: the book's red, the pawn, the line round it
const icon = (r) => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1000 1000"><defs><radialGradient id="g" cx="50%" cy="28%" r="88%"><stop offset="0" stop-color="#c22a3d"/><stop offset=".55" stop-color="#97192b"/><stop offset="1" stop-color="#5f0f1b"/></radialGradient></defs><rect width="1000" height="1000" rx="${r}" fill="url(#g)"/>${markSvg({ w: 50 }).replace(/^<svg[^>]*>/, '<svg x="185" y="180" width="640" height="640" viewBox="0 0 1000 1000">')}</svg>`;
for (const [name, r, size] of [["icon.png", 223, 512], ["apple-icon.png", 0, 180]]) fs.writeFileSync(path.join(APP, name), await sharp(await shot(icon(r))).resize(size, size).png().toBuffer());
await br.close();
