// The bench's Route: a room's ideal way up, drawn over the room. A number where he stands or hangs, his line to the next one,
// what he does there or on the way, and a wedge as wide as a sling from there may be off. The lines are the real ones:
// scripts/toastd/route.mjs plays every room with everything in it moving, and writes down where he went.
import { W } from "./level";
import { PIX } from "./palette";
import { words, type Set_ } from "./pix";

type Spot = [x: number, y: number];
export type Leg = { how: string; from: Spot; to: Spot; /** how far off it may be, and its middle, in degrees */ deg?: number; a?: number; pts?: Spot[]; marks?: [what: string, x: number, y: number][]; shots?: Spot[] };
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export class Route {
  readonly el = document.createElement("canvas");
  private c = this.el.getContext("2d")!;
  private was = "";
  on = false;
  constructor(private rooms: Leg[][], private floors: number[]) { this.el.className = "td-route"; this.el.setAttribute("aria-hidden", "true"); }

  /** Over the room he is in, while that's asked for, in the interface's pixels. `cam` is the height at the frame's foot, `unit` how
   *  many of the page's pixels one of the room's is, and `u` how many of them one of the interface's is. */
  draw(room: number, cam: number, unit: number, w: number, h: number, u: number) {
    const key = this.on ? [room, cam.toFixed(1), unit, w, h, u].join() : "";
    if (key === this.was) return;
    this.was = key;
    const WIDE = Math.ceil(w / u), TALL = Math.ceil(h / u), c = this.c, base = this.floors[room];
    this.el.width = WIDE; this.el.height = TALL; this.el.style.width = `${WIDE * u}px`; this.el.style.height = `${TALL * u}px`;
    if (!this.on || !this.rooms[room]) return;
    const INK = PIX.k, PAPER = PIX.w, at = ([x, y]: Spot): Spot => [Math.round((x * unit) / u), Math.round(TALL - ((y + base - cam) * unit) / u)];
    const box = (x: number, y: number, a: number, b: number, q: string) => { c.fillStyle = q; c.fillRect(x, y, a, b); };
    const disc = (x: number, y: number, r: number, q: string) => { for (let j = -r; j <= r; j++) { const k = Math.round(Math.sqrt((r + 0.35) ** 2 - j * j) - 0.5); box(x - k, y + j, 2 * k + 1, 1, q); } };
    const spot = (x: number, y: number, r: number) => { disc(x, y, r + 1, INK); disc(x, y, r, PAPER); };
    /** Every pixel from one place to the next. */
    const walk = (pts: Spot[]) => { const out: Spot[] = []; pts.map(at).forEach(([x, y], i, all) => { if (!i) return; const [a, b] = all[i - 1], n = Math.max(1, Math.abs(x - a), Math.abs(y - b)); for (let k = 0; k <= n; k++) out.push([Math.round(a + ((x - a) * k) / n), Math.round(b + ((y - b) * k) / n)]); }); return out; };
    // beads, as a map's path has them; hollow where he shoots or swings
    const line = (pts: Spot[], dots = false) => walk(pts).forEach(([x, y], i) => { if (i % 6 !== 3) return; box(x - 1, y - 2, 3, 5, INK); box(x - 2, y - 1, 5, 3, INK); box(x - 1, y - 1, 3, 3, dots ? PIX.y : PAPER); if (dots) box(x, y, 1, 1, INK); });
    const write = (t: string, x: number, y: number, q: string, set: Set_ = {}) => { c.fillStyle = q; const g = words(t, set); for (const [i, j] of g.px) c.fillRect(x + i, y + j, 1, 1); return g.w; };
    const legs = this.rooms[room], stops: { p: Spot; does: string[] }[] = [];
    const stop = (p: Spot) => { let s = stops.findLast((q) => Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < 26); if (!s) stops.push(s = { p, does: [] }); return s; };
    const said: [text: string, p: Spot, off: number][] = [];
    let last: Spot | null = null;
    for (const l of legs) {
      // on a chain he lets go somewhere else than he took hold: that much of the way he swings
      const go = /^(sling|up)/.test(l.how) && l.pts ? l.pts[0] : l.from;
      if (last && Math.hypot(last[0] - go[0], last[1] - go[1]) > 3) line([last, go], true);
      last = l.to;
      const s = stop(go), did = l.how.split(" ")[0];
      if (l.deg && l.a !== undefined && (did === "sling" || did === "up")) {
        // as wide as he may be off: every other pixel
        const [x, y] = at(go), a = (l.a * Math.PI) / 180, k = (l.deg * Math.PI) / 360, R = Math.round((84 * 0.92) / (u / unit));
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
          const r = Math.hypot(i, j), off = Math.abs(Math.atan2(Math.sin(Math.atan2(-j, i) - a), Math.cos(Math.atan2(-j, i) - a)));
          if (r > R || off > k) continue;
          if (r > R - 1 || (k - off) * r < 0.8) box(x + i, y + j, 1, 1, INK); else if ((x + i + y + j) % 2) box(x + i, y + j, 1, 1, PAPER);
        }
      }
      if (did !== "sling") s.does.push(did === "up" ? "roll up" : did);
      for (const q of l.shots ?? []) { line([l.from, q], true); const [x, y] = at(q); for (const [t, o] of [[INK, 1], [PAPER, 0]] as const) for (let k = -3; k <= 3; k++) { box(x + k - o, y + k - o, 1 + 2 * o, 1 + 2 * o, t); box(x + k - o, y - k - o, 1 + 2 * o, 1 + 2 * o, t); } }
      if (l.pts && l.pts.length > 1) line(l.pts);
      for (const [what, x, y] of l.marks ?? []) { spot(...at([x, y]), 2); said.push([what, [x, y], 5]); }
      if (l === legs[legs.length - 1]) spot(...at(l.to), 3);
    }
    stops.forEach((s, i) => {
      const [x, y] = at(s.p), n = String(i + 1), g = words(n, { bold: true });
      spot(x, y, 6); write(n, x - (g.w >> 1), y - 2, INK, { bold: true });
      if (s.does.length) said.push([s.does.join(", "), s.p, 9]);
    });
    // beside its place, on the side towards the middle, or wherever else there is room for it
    const HIGH = 11, full = stops.map((s) => { const [x, y] = at(s.p); return [x - 8, y - 8, 16, 16]; });
    for (const [t, p, off] of said) {
      const text = cap(t), [x, y] = at(p), wide = words(text).w + 8, right = [x + off, y - 5], left = [x - off - wide, y - 5], mid = Math.max(4, Math.min(WIDE - 4 - wide, x - (wide >> 1)));
      // never over his biscuits at the foot
      const free = ([a, b]: number[]) => a >= 4 && a + wide <= WIDE - 4 && b + HIGH <= TALL - 24 && !full.some(([i, j, m, n]) => a < i + m && a + wide > i && b < j + n && b + HIGH > j);
      const [x0, y0] = [...(p[0] < W / 2 ? [right, left] : [left, right]), [mid, y + off], [mid, y - off - HIGH]].find(free) ?? right;
      full.push([x0, y0, wide, HIGH]);
      box(x0 + 1, y0, wide - 2, HIGH, INK); box(x0, y0 + 1, wide, HIGH - 2, INK); write(text, x0 + 4, y0 + 3, PAPER);
    }
  }
}
