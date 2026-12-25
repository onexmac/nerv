// Sr. Cubo's cube code, the QRC (quick response cube; Marcos, 19 Dec): a warehouse of six by six squares in the game's
// six colours that carries a player, as a QR code does. Two phones meet by one reading the other's: from its screen
// with the camera, or from a picture of it brought from the photos (a hold on a code saves it as a picture and opens
// the phone's sharing). There are no links.
//
// The code: the four corners are fixed (pink top left, yellow top right, blue bottom right, green bottom left), so a
// code read turned or upside down reads right; the other 32 squares are base-6 digits, a colour each: the player's
// number (16 digits), the mode (1), a fill drawn from the number so every code looks its own (11), and a check (4).
import { LOOK, SHADES, type Square } from "./skins";
import { QR_FLOOR, QR_GROUND } from "./palette";
import type { Mode } from "./net";

export const QN = 6;
const COLOURS: Square[] = ["red", "orange", "yellow", "green", "blue", "pink"];
const CORNER = { tl: 5, tr: 2, br: 4, bl: 3 };
const CORNERS = [0, QN - 1, QN * QN - 1, QN * (QN - 1)];
const DATA = Array.from({ length: QN * QN }, (_, i) => i).filter((i) => !CORNERS.includes(i));

function check(d: number[]) {
  let h = 17;
  d.forEach((x, i) => { h = (h * 31 + x * 7 + i) % 1296; });
  return [Math.floor(h / 216), Math.floor(h / 36) % 6, Math.floor(h / 6) % 6, h % 6];
}

/** The 32 digits of a player's code. */
function digits(player: number, mode: Mode) {
  const d: number[] = [];
  let n = player;
  for (let i = 0; i < 16; i++) { d.unshift(n % 6); n = Math.floor(n / 6); }
  d.push(mode === "async" ? 1 : 0);
  let s = player % 2147483647 || 1;
  for (let i = 0; i < 11; i++) { s = (s * 48271) % 2147483647; d.push(s % 6); }
  d.push(...check(d));
  return d;
}

/** A player's code: 36 colours, row by row. */
export function encode(player: number, mode: Mode): Square[] {
  const d = digits(player, mode);
  const g = Array<number>(QN * QN);
  g[0] = CORNER.tl; g[QN - 1] = CORNER.tr; g[QN * QN - 1] = CORNER.br; g[QN * (QN - 1)] = CORNER.bl;
  DATA.forEach((at, i) => { g[at] = d[i]; });
  return g.map((x) => COLOURS[x]);
}

// ---- drawn: the squares on their dark well, as the warehouse draws them
export const QW = QN * 16 + (QN - 1) * 2 + 4, QH = QN * 18 + (QN - 1) * 2 + 4;
export function codeSvg(code: Square[], margin = 0, standalone = false) {
  const W = QW + 2 * margin, H = QH + 2 * margin;
  let body = standalone ? `<rect width="${W}" height="${H}" fill="${QR_GROUND}"/>` : "";
  body += `<rect x="${margin}" y="${margin}" width="${QW}" height="${QH}" fill="${QR_FLOOR}"/>`;
  code.forEach((k, i) => {
    const x = margin + 2 + (i % QN) * 18, y = margin + 2 + Math.floor(i / QN) * 20;
    body += LOOK.square(k).replace("<svg ", `<svg x="${x}" y="${y}" width="16" height="18" `);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges">${body}</svg>`;
}

/** The code as a picture, big and sharp, and the phone's sharing opened with it (or, where there's none, saved). */
export async function shareCode(code: Square[], name = "sr-cubo-code.png") {
  const M = 12, S = 10, svg = codeSvg(code, M, true);
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await img.decode();
  const cv = document.createElement("canvas");
  cv.width = (QW + 2 * M) * S; cv.height = (QH + 2 * M) * S;
  const cx = cv.getContext("2d")!;
  cx.imageSmoothingEnabled = false;
  cx.drawImage(img, 0, 0, cv.width, cv.height);
  const blob = await new Promise<Blob | null>((ok) => cv.toBlob(ok, "image/png"));
  if (!blob) return "failed";
  const file = new File([blob], name, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  try {
    if (nav.share && nav.canShare?.({ files: [file] })) { await nav.share({ files: [file], title: "Sr. Cubo" }); return "shared"; }
  } catch { /* (cancelled, or not allowed here: saved instead) */ }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return "saved";
}

// ---- read: from a picture's pixels (a camera's frame, or a photo), wherever the code is in it, turned or tilted
// (Marcos, 24 Dec: "The cubo code is not getting recognized when the camera has the cubo code in view": the reader
// took every coloured pixel in view for the code, and the code is shown on a honey pop-up with a honey cubo under it).
// Now the squares are found one by one, each an island in the dark between them; islands a step apart are joined into
// a lattice, six by six of it laid on the picture in perspective, and each square's colour read where it says.
type Read = { player: number; mode: Mode };
type Isle = { x: number; y: number; n: number };
type Pt = { x: number; y: number };

const hueOf = (hex: string) => hueRgb(parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16));
const HUES = COLOURS.map((k) => hueOf(SHADES[k].M));
function hueRgb(r: number, g: number, b: number) {
  const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
  if (!d) return 0;
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
/** from a to b round the wheel, −180 to 180 */
const hueTo = (a: number, b: number) => ((b - a + 540) % 360) - 180;

// (the workings kept from look to look: a camera asks thirty times a second)
let sum = new Uint32Array(0), on = new Uint8Array(0), todo = new Int32Array(0), val = new Uint8Array(0);

/** The bright islands: pixels brighter than what's round them, joined to their neighbours, the size a square may be. */
function isles(W: number, H: number, R: number, share: number): Isle[] {
  // each pixel against the mean round it, by running sums
  if (sum.length < (W + 1) * (H + 1)) { sum = new Uint32Array((W + 1) * (H + 1)); on = new Uint8Array(W * H); todo = new Int32Array(W * H); }
  sum.fill(0, 0, W + 1);
  for (let y = 1; y <= H; y++) sum[y * (W + 1)] = 0;
  for (let y = 0; y < H; y++) for (let x = 0, line = 0; x < W; x++) {
    line += val[y * W + x];
    sum[(y + 1) * (W + 1) + x + 1] = sum[y * (W + 1) + x + 1] + line;
  }
  for (let y = 0; y < H; y++) {
    const y0 = Math.max(0, y - R) * (W + 1), y1 = Math.min(H, y + R + 1) * (W + 1), high = (y1 - y0) / (W + 1);
    for (let x = 0, i = y * W; x < W; x++, i++) {
      const v = val[i];
      if (v <= 50) { on[i] = 0; continue; }
      const x0 = x > R ? x - R : 0, x1 = x + R + 1 < W ? x + R + 1 : W;
      on[i] = v * (x1 - x0) * high > (sum[y1 + x1] - sum[y0 + x1] - sum[y1 + x0] + sum[y0 + x0]) * share ? 1 : 0;
    }
  }
  const out: Isle[] = [], most = (W * H) / 30;
  for (let i = 0; i < W * H; i++) {
    if (!on[i]) continue;
    let top = 0, n = 0, sx = 0, sy = 0, x0 = W, x1 = 0, y0 = H, y1 = 0;
    todo[top++] = i; on[i] = 0;
    while (top) {
      const at = todo[--top], x = at % W, y = (at - x) / W;
      n++; sx += x; sy += y;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x > 0 && on[at - 1]) { on[at - 1] = 0; todo[top++] = at - 1; }
      if (x < W - 1 && on[at + 1]) { on[at + 1] = 0; todo[top++] = at + 1; }
      if (y > 0 && on[at - W]) { on[at - W] = 0; todo[top++] = at - W; }
      if (y < H - 1 && on[at + W]) { on[at + W] = 0; todo[top++] = at + W; }
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    if (n >= 16 && n < most && w / h < 2.6 && h / w < 2.6 && n > w * h * 0.42) out.push({ x: sx / n, y: sy / n, n });
  }
  return out;
}

/** The lattice an island belongs to: its neighbours a step away each side, theirs, and so on, by column and row. */
function lattice(all: Isle[], seed: Isle, a: Pt, b: Pt) {
  const got = new Map<string, { i: number; j: number; at: Isle }>(), used = new Set<Isle>([seed]);
  const queue = [{ i: 0, j: 0, at: seed, a, b }];
  got.set("0,0", queue[0]);
  while (queue.length && got.size < 80) {
    const c = queue.shift()!;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const i = c.i + di, j = c.j + dj, key = `${i},${j}`;
      if (got.has(key) || Math.abs(i) > 6 || Math.abs(j) > 6) continue;
      const s = di ? c.a : c.b, k = di + dj, px = c.at.x + s.x * k, py = c.at.y + s.y * k;
      let best: Isle | null = null, near = Math.hypot(s.x, s.y) * 0.28;
      for (const o of all) {
        const d = Math.hypot(o.x - px, o.y - py);
        if (d < near && !used.has(o) && o.n > c.at.n * 0.45 && o.n < c.at.n * 2.2) { near = d; best = o; }
      }
      if (!best) continue;
      used.add(best);
      // (the step is learnt as it goes, half and half: a tilt shortens it a little every square)
      const step = { x: (s.x + (best.x - c.at.x) * k) / 2, y: (s.y + (best.y - c.at.y) * k) / 2 };
      const next = { i, j, at: best, a: di ? step : c.a, b: di ? c.b : step };
      got.set(key, next); queue.push(next);
    }
  }
  return [...got.values()];
}

/** The perspective that takes (column, row) to the picture, fitted to all the squares found; null if there's none. */
function lay(pts: { i: number; j: number; at: Pt }[]): ((i: number, j: number) => Pt) | null {
  // (about the middle and to a scale of one, so the sums stay even)
  let mx = 0, my = 0, sc = 0;
  for (const p of pts) { mx += p.at.x / pts.length; my += p.at.y / pts.length; }
  for (const p of pts) sc += Math.hypot(p.at.x - mx, p.at.y - my) / pts.length;
  if (!sc) return null;
  const m = Array.from({ length: 8 }, () => new Float64Array(9));
  const add = (r: number[]) => { for (let p = 0; p < 8; p++) for (let q = 0; q < 9; q++) m[p][q] += r[p] * r[q]; };
  for (const { i, j, at } of pts) {
    const u = (i - 2.5) / 2.5, v = (j - 2.5) / 2.5, x = (at.x - mx) / sc, y = (at.y - my) / sc;
    add([u, v, 1, 0, 0, 0, -u * x, -v * x, x]);
    add([0, 0, 0, u, v, 1, -u * y, -v * y, y]);
  }
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    if (Math.abs(m[p][c]) < 1e-9) return null;
    [m[c], m[p]] = [m[p], m[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = m[r][c] / m[c][c]; for (let q = c; q < 9; q++) m[r][q] -= f * m[c][q]; }
  }
  const h = m.map((r, k) => r[8] / r[k]);
  return (i, j) => {
    const u = (i - 2.5) / 2.5, v = (j - 2.5) / 2.5, z = h[6] * u + h[7] * v + 1;
    return { x: mx + (sc * (h[0] * u + h[1] * v + h[2])) / z, y: my + (sc * (h[3] * u + h[4] * v + h[5])) / z };
  };
}

/** What 36 hues (row by row, turned any way) carry. The four corners, known, say how the camera bends each part of the
    wheel. Of the other 32, 15 follow from the first 17 (the fill and the check), so a square between two colours is
    settled by them: the doubtful ones are tried both ways, and a code stands only if nearly all the 15 agree. */
function decode(cell: number[]): Read | null {
  const at = (i: number, turn: number) => {
    let r = Math.floor(i / QN), c = i % QN;
    for (let t = 0; t < turn; t++) [r, c] = [QN - 1 - c, r];
    return r * QN + c;
  };
  for (let turn = 0; turn < 4; turn++) {
    // the corners round the wheel: yellow, green, blue, pink, each by how far it reads from its own hue
    const known = ([[QN - 1, CORNER.tr], [QN * (QN - 1), CORNER.bl], [QN * QN - 1, CORNER.br], [0, CORNER.tl]] as const)
      .map(([i, k]) => ({ h: HUES[k], off: hueTo(HUES[k], cell[at(i, turn)]) }));
    if (known.some((k) => Math.abs(k.off) > 45)) continue;
    const seen = HUES.map((h) => {
      const n = known.findIndex((k) => k.h > h), hi = known[n < 0 ? 0 : n], lo = known[(n < 0 ? 4 : n || 4) - 1];
      const span = (hi.h - lo.h + 360) % 360, f = ((h - lo.h + 360) % 360) / span;
      return h + lo.off * (1 - f) + hi.off * f;
    });
    const near = DATA.map((i) => {
      const d = seen.map((h, k) => ({ k, d: Math.abs(hueTo(h, cell[at(i, turn)])) })).sort((x, y) => x.d - y.d);
      return { one: d[0].k, two: d[1].k, gap: d[1].d - d[0].d };
    });
    const doubt = Array.from({ length: 17 }, (_, i) => i).sort((x, y) => near[x].gap - near[y].gap).filter((i) => near[i].gap < 30).slice(0, 9);
    let best: Read | null = null, bestOff = 1e9;
    const d = near.map((n) => n.one);
    for (let bits = 0; bits < 1 << doubt.length; bits++) {
      let off = 0;
      doubt.forEach((i, b) => { const two = (bits >> b) & 1; d[i] = two ? near[i].two : near[i].one; if (two) off += near[i].gap; });
      if (off >= bestOff || d[16] > 1) continue;
      let player = 0;
      for (let i = 0; i < 16; i++) player = player * 6 + d[i];
      const want = digits(player, d[16] === 1 ? "async" : "match");
      let wrong = 0;
      for (let i = 17; i < 32 && wrong < 9; i++) if (want[i] !== near[i].one) { wrong += want[i] === near[i].two ? 1 : 9; off += near[i].gap; }
      if (wrong <= 4 && off < bestOff) { bestOff = off; best = { player, mode: d[16] === 1 ? "async" : "match" }; }
    }
    if (best) return best;
  }
  return null;
}

/** A code found in a picture's pixels, or null: one look, R the reach a pixel is weighed against and share how much of
    it it has to beat. */
function read(img: ImageData, near: number, share: number): Read | null {
  const { width: W, height: H, data } = img;
  if (val.length < W * H) val = new Uint8Array(W * H);
  for (let i = 0, k = 0; i < W * H; i++, k += 4) { const r = data[k], g = data[k + 1], b = data[k + 2]; val[i] = r > g ? (r > b ? r : b) : g > b ? g : b; }
  // a square's colour: its pixels about a place, by weight of colour, so the white of its shine counts for little
  const hueAt = (at: Pt, r: number) => {
    let sr = 0, sg = 0, sb = 0;
    for (let y = Math.round(at.y - r); y <= at.y + r; y++) for (let x = Math.round(at.x - r); x <= at.x + r; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const i = (y * W + x) * 4, lo = Math.min(data[i], data[i + 1], data[i + 2]);
      sr += data[i] - lo; sg += data[i + 1] - lo; sb += data[i + 2] - lo;
    }
    return hueRgb(sr, sg, sb);
  };
  const all = isles(W, H, Math.max(3, Math.round(Math.max(W, H) / near)), share), done = new Set<Isle>();
  if (all.length < 14 || all.length > 900) return null;
  for (const seed of all) {
    if (done.has(seed)) continue;
    const by = all.filter((o) => o !== seed && o.n > seed.n * 0.5 && o.n < seed.n * 2)
      .map((o) => ({ x: o.x - seed.x, y: o.y - seed.y, d: Math.hypot(o.x - seed.x, o.y - seed.y) }))
      .filter((o) => o.d < Math.sqrt(seed.n) * 2.2).sort((p, q) => p.d - q.d).slice(0, 5);
    let found: ReturnType<typeof lattice> = [];
    for (const a of by) for (const b of by) {
      const turn = (a.x * b.y - a.y * b.x) / (a.d * b.d);
      if (turn < 0.7 || a.d > b.d * 1.7 || b.d > a.d * 1.7) continue;
      const l = lattice(all, seed, a, b);
      if (l.length > found.length) found = l;
    }
    if (found.length < 14) continue;
    for (const f of found) done.add(f.at);
    // six by six of it, wherever most of the squares are first
    const is = found.map((f) => f.i), js = found.map((f) => f.j), at: { i: number; j: number; n: number }[] = [];
    for (let i = Math.min(...is) - 2; i <= Math.max(...is) - 3; i++) for (let j = Math.min(...js) - 2; j <= Math.max(...js) - 3; j++)
      at.push({ i, j, n: found.filter((f) => f.i >= i && f.i < i + QN && f.j >= j && f.j < j + QN).length });
    for (const o of at.sort((p, q) => q.n - p.n).slice(0, 6)) {
      if (o.n < 14) break;
      const put = lay(found.filter((f) => f.i >= o.i && f.i < o.i + QN && f.j >= o.j && f.j < o.j + QN).map((f) => ({ i: f.i - o.i, j: f.j - o.j, at: f.at })));
      if (!put) continue;
      const cell: number[] = [];
      for (let r = 0; r < QN; r++) for (let c = 0; c < QN; c++) {
        const p = put(c, r), q = put(c + 0.5, r), s = put(c, r + 0.5);
        cell.push(hueAt(p, Math.max(1, Math.min(Math.hypot(q.x - p.x, q.y - p.y), Math.hypot(s.x - p.x, s.y - p.y)) * 0.55)));
      }
      const got = decode(cell);
      if (got) return got;
    }
  }
  return null;
}

// The looks, quickest first: the middle square the camera shows, small; then sharper, softer, and the whole picture, for
// a code far off or to one side. [the whole?, its longest side in pixels, near, share]
const LOOKS: [boolean, number, number, number][] = [
  [false, 300, 16, 0.95], [false, 480, 16, 0.95], [false, 300, 16, 1.12], [true, 640, 40, 0.98], [false, 480, 40, 0.98], [true, 900, 16, 0.95], [true, 900, 40, 0.98],
];
let pad: CanvasRenderingContext2D | null = null;
function look(src: CanvasImageSource, w: number, h: number, [whole, to, near, share]: (typeof LOOKS)[number]): Read | null {
  pad ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const m = Math.min(w, h), sw = whole ? w : m, sh = whole ? h : m, k = Math.min(1, to / Math.max(sw, sh));
  const W = Math.max(1, Math.round(sw * k)), H = Math.max(1, Math.round(sh * k));
  if (pad.canvas.width !== W || pad.canvas.height !== H) { pad.canvas.width = W; pad.canvas.height = H; }
  pad.drawImage(src, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, W, H);
  return read(pad.getImageData(0, 0, W, H), near, share);
}

/** Read from a picture: every look at it, till one finds the code. */
export function readFrom(src: CanvasImageSource, w: number, h: number): Read | null {
  for (const l of LOOKS) { const got = look(src, w, h, l); if (got) return got; }
  return null;
}

/** Read from the camera (Marcos, 24 Dec: "so the detection is snappy fast"): a look at every frame it gives, never a
    timer's, the quick look every other frame and the heavier ones by turns between, so no one frame holds the phone up.
    Returns what stops it. */
export function watch(video: HTMLVideoElement, found: (r: Read) => void): () => void {
  let n = 0, off = false, id = 0;
  const each = typeof video.requestVideoFrameCallback === "function";
  const next = () => { if (!off) id = each ? video.requestVideoFrameCallback(go) : requestAnimationFrame(go); };
  const go = () => {
    if (off) return;
    if (video.readyState >= 2 && video.videoWidth) {
      const got = look(video, video.videoWidth, video.videoHeight, LOOKS[n % 2 ? 1 + ((n >> 1) % (LOOKS.length - 1)) : 0]);
      n++;
      if (got) found(got);
    }
    next();
  };
  next();
  return () => { off = true; if (each) video.cancelVideoFrameCallback(id); else cancelAnimationFrame(id); };
}
