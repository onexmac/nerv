// The sling's lights, and everything else he aims with. Marcos (30 Dec): "Controls, let's make them flare, he illuminates the landing
// spot", then "his game controls are to be slimmer lights. Elegant. Not like the rest of the ui". So these are light, not pixels:
// small cut diamonds evenly along the way he'll fly, a beam out of the floor where he'll land, and a slim ring round the finger,
// closing as he pulls. Each has a breath of shade behind it, so white holds on a bright sky. The menus, the wheel and the foot of the screen stay in pixels (./pix.ts).
import type { Paint } from "./gl";
import { PORT, W, WALL, type Carpet, type Level } from "./level";
import type { Sim } from "./sim";
import { R } from "./sim";
import { FIRE, INK, LIGHT, PAPER, WARN, mix3, type RGB } from "./palette";

type Way = NonNullable<ReturnType<Sim["path"]>>;
type End = { x: number; y: number; /** away from what he'll hold on to */ nx: number; ny: number; /** the port that takes him */ port: boolean; hold: boolean; bad: boolean; /** where his middle will be */ hx: number; hy: number; /** what there is of the edge on either side of it, as far as the beam goes */ lo: number; hi: number };
/** How far the light reaches, how much of the tower's own is left round it, and how long it waits for him at most. */
const FAR = 132, REST = 0.68, WAITS = 1.3;
/** The beam (and how strong: Marcos took it down twice), the ring and the diamonds: how big, how thick a line, and how far apart, in the tower's own units. */
const BEAM = 80, STRONG = 0.68, HALF = 58, HAND = 33, LINE = 2.2, GEM = 4.2, GAP = 33, FIRST = 58;
const soft = (v: number) => { const q = Math.min(1, Math.max(0, v)); return q * q * (3 - 2 * q); };


export class Flare {
  private t = 0;
  private k = 0;
  private x = 0; private y = 0;
  private c: RGB = PAPER;
  /** He's on his way there: how much longer the light waits. */
  private waits = 0;
  private bright = 0;
  /** The beam where he lands: gone, 0, to there, 1. */
  private on = 0;
  private end: End | null = null;

  /** What the sling promises ends here. */
  private static end(full: Way | null, L: Level): End | null {
    if (!full || (full.bank && !full.on && !full.hurts && full.port === undefined)) return null;
    const way = full.then ?? full, lip = way.lip, on = lip ? "floor" : way.on, [hx, hy] = lip ? [lip.x + lip.way * 15, lip.y + R] : way.pts[way.pts.length - 1];
    const [nx, ny] = on === "floor" ? [0, 1] : on === "ceil" ? [0, -1] : on === "left" ? [1, 0] : on === "right" ? [-1, 0] : [0, 0];
    // into a port: the light is in its mouth
    if (way.port !== undefined) { const g = L.gates[way.port], y = g.top - PORT.tall; return { x: g.x, y, nx: 0, ny: 0, port: true, hold: true, bad: false, hx, hy, lo: 0, hi: 0 }; }
    const x = hx - nx * R, y = hy - ny * R, flat = nx === 0, at = flat ? x : y;
    // what there is of the edge he lands on: a floor from end to end, whatever it's put together from, and of a wall or a ceiling its moss
    const own: [number, number][] = ny > 0 ? L.solids.filter((q) => Math.abs(q.y + q.h - y) < 2).map((q) => [q.x, q.x + q.w]) : L.carpets.filter((q) => q.on === on && Math.abs(flat ? q.y - y : q.x - x) < 6).map((q) => (flat ? [q.x, q.x + q.len] : [q.y, q.y + q.len]));
    // the piece under him, and then every one that touches it; on a bare wall, as much as the beam wants
    const far = ([a, b]: [number, number]) => Math.max(a - at, at - b, 0), first = [...own].sort((a, b) => far(a) - far(b))[0];
    let [from, to] = first && far(first) < R + 1 ? first : [at - HALF, at + HALF];
    for (let was = -1; was !== to - from; ) { was = to - from; for (const [a, b] of own) if (a <= to + 2 && b >= from - 2) { from = Math.min(from, a); to = Math.max(to, b); } }
    // a ledge goes on into the wall it stands in; its light doesn't
    if (ny) { from = Math.max(from, WALL); to = Math.min(to, W - WALL); }
    // it stands on that, so none of it hangs off an end
    const q = Math.min(to - 4, Math.max(from + 4, at));
    return { x: flat ? q : x, y: flat ? y : q, nx, ny, port: false, hold: !!way.on && way.soft, bad: way.hurts, hx, hy, lo: Math.min(HALF, q - from), hi: Math.min(HALF, to - q) };
  }
  /** How much of the beam stands on this moss already, 0 to 1. */
  over(c: Carpet) { const e = this.end; return e && (c.on === "left" || c.on === "right" ? Math.abs(e.x - c.x) < 6 && e.y > c.y - 10 && e.y < c.y + c.len + 10 : Math.abs(e.y - c.y) < 6 && e.x > c.x - 10 && e.x < c.x + c.len + 10) ? this.on : 0; }
  throw() { if (this.end) this.waits = WAITS; }
  out() { this.waits = 0; }

  step(real: number, way: Way | null, aim: number, L: Level) {
    this.t += real; this.waits = Math.max(0, this.waits - real);
    const e = Flare.end(way, L), to = e ? (e.hold ? 0.4 : e.bad ? 0.6 : 0.2) : this.waits > 0 && this.end?.hold ? 0.36 : 0;
    if (e) {
      // the light swings from one place to the next, as one in his paw would
      const ease = this.k < 0.05 ? 1 : 1 - Math.exp(-20 * real);
      this.x += (e.x + e.nx * 12 - this.x) * ease; this.y += (e.y + e.ny * 12 - this.y) * ease;
      this.c = mix3(this.c, e.bad ? WARN : mix3(FIRE, PAPER, 0.35), this.k < 0.05 ? 1 : 1 - Math.exp(-16 * real)); this.end = e; this.waits = 0;
    }
    this.k += (to - this.k) * (1 - Math.exp(-(to > this.k ? 22 : 9) * real)); this.bright += (aim - this.bright) * (1 - Math.exp(-14 * real));
    this.on += ((this.end?.hold && (e || this.waits > 0) ? 1 : 0) - this.on) * (1 - Math.exp(-15 * real));
    if (this.k < 0.004) this.k = 0;
    if (this.on < 0.004) this.on = 0;
  }
  /** Over everything drawn after this. */
  shine(p: Paint) {
    if (this.k < 0.01 && this.bright < 0.01) return p.lamp();
    p.lamp(this.x, this.y, FAR, [this.c[0] * this.k, this.c[1] * this.k, this.c[2] * this.k], 1 - (1 - REST) * this.bright);
  }

  /** A diamond of light: a breath of shade, its glow, and itself. */
  private gem(p: Paint, x: number, y: number, r: number, a: number, c: RGB, glow: RGB) {
    p.round(x, y, r * 3, { mix: INK, a: 0.34 * a }, true);
    p.round(x, y, r * 4.4, { mix: glow, tint: glow, add: 1, a: 0.75 * a }, true);
    p.gem(x, y, r, { mix: c, a });
  }
  /** A ring of it, or as much of one as `a` to `b`. */
  private ring(p: Paint, x: number, y: number, r: number, w: number, k: number, c: RGB, glow: RGB, a = 0, b = Math.PI * 2) {
    // its haze never fills it: what's inside stays to be seen
    p.hoop(x, y, r, Math.min(w * 6, r * 1.1), { mix: INK, a: 0.42 * k }, a, b, true);
    p.hoop(x, y, r + w * 0.4, Math.min(w * 7, r * 0.95), { mix: glow, tint: glow, add: 1, a: 0.5 * k }, a, b, true);
    p.hoop(x, y, r, w, { mix: c, a: k }, a, b);
  }
  /** A thread of it, as strong at each end as `fade` says. */
  private thread(p: Paint, x0: number, y0: number, x1: number, y1: number, w: number, k: number, c: RGB, glow: RGB, fade: [number, number]) {
    p.thread(x0, y0, x1, y1, w * 5, { mix: INK, a: 0.2 * k, fade }, true);
    p.thread(x0, y0, x1, y1, w * 7, { mix: glow, tint: glow, add: 1, a: 0.5 * k, fade }, true);
    p.thread(x0, y0, x1, y1, w, { mix: c, a: k, fade });
  }
  /** Two short threads crossing: not there. */
  private no(p: Paint, x: number, y: number, k: number, c: RGB, glow: RGB) { p.round(x, y, 22, { mix: glow, a: 0.55 * k }, true); for (const q of [1, -1]) this.thread(p, x - 6.5, y - 6.5 * q, x + 6.5, y + 6.5 * q, LINE + 0.5, k, c, glow, [1, 1]); }

  /** The way there and where it ends, behind him. `live` is how much of the sling is back after a shot, 0 to 1: the lights that
   *  aren't yet are faint. They come out one after the other. */
  way(p: Paint, way: Way | null, show: number, live: number) {
    const e = this.end, t = this.t, hurt = !!way && (way.hurts || !!way.then?.hurts), c = hurt ? mix3(LIGHT, WARN, 0.14) : LIGHT, glow = hurt ? WARN : p.light, up = live < 1 ? 0.4 : 1;
    if (e && this.on > 0.01) this.land(p, e, this.on * (way ? up : 1));
    if (!way || show <= 0.05) return;
    const bank = way.bank, open = !!bank && !way.on && !way.hurts && way.port === undefined;
    // off bare metal the way goes on, down to what takes him
    const all = way.then ? [...way.pts, ...way.then.pts] : way.pts, turn = bank ? way.pts.indexOf(bank) : way.then ? way.pts.length - 1 : all.length;
    let long = 0, upto = 0;
    for (let i = 1; i < all.length; i++) { const l = Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]); long += l; if (i <= turn) upto += l; }
    // where he'd touch a spring wall, as a pool guide draws the ball there
    if (bank) this.ring(p, bank[0], bank[1], 7, 1.8, 0.8 * show, c, glow);
    // evenly along it whatever his speed, a light running through them; the first one well clear of him
    const run = (t * 300) % (long + 160);
    for (let i = 1, s = 0, next = Math.min(FIRST, long * 0.4); i < all.length; i++) {
      const [x0, y0] = all[i - 1], [x1, y1] = all[i], l = Math.hypot(x1 - x0, y1 - y0);
      for (; l && next <= s + l; next += GAP) {
        const u = (next - s) / l, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, left = open ? 99 : e ? Math.hypot(x - e.hx, y - e.hy) : long - next, past = next > upto;
        const a = soft((show * 1.25 * long - next) / 40) * soft((left - (e?.hold ? 2 : 11)) / 9) * (next <= live * long ? 1 : 0.35) * (past ? 0.8 : 1) * (bank && Math.abs(next - upto) < 13 ? 0 : 1);
        if (a > 0.02) this.gem(p, x, y, (past ? 3.2 : GEM) * (1 + 0.38 * Math.max(0, 1 - Math.abs(next - run) / 48)), a, c, glow);
      }
      s += l;
    }
    if (e && !e.hold && show > 0.6) this.no(p, e.hx, e.hy, soft((show - 0.6) / 0.4) * (hurt ? 1 : 0.7) * up, c, glow);
  }
  /** Where he'll land: a beam out of the floor itself, or of the wall or the ceiling, bright where it leaves it and gone by its end.
   *  It rises as he aims and sinks back in once he's there. Marcos (30 Dec): "the landing shouldn't be a circle, it should be like a
   *  beam coming from the floor itself". */
  private land(p: Paint, e: End, k: number) {
    const t = this.t, glow = p.light, { x, y, nx, ny } = e, beat = 0.5 + 0.5 * Math.sin(t * 5);
    // the port's mouth: a shaft of it falls out, as wide as its passage's frame
    if (e.port) {
      k *= STRONG;
      const l = (96 + 6 * beat) * this.on;
      p.thread(x, y, x, y - l, 150, { mix: INK, a: 0.26 * k, fade: [1, 0] }, true); p.thread(x, y, x, y - l, 130, { mix: glow, tint: glow, add: 1, a: 0.45 * k, fade: [1, 0] }, true);
      p.thread(x, y, x, y - l, 64, { mix: LIGHT, a: 0.3 * k, fade: [1, 0] }); p.thread(x, y, x, y - l * 1.05, 22, { mix: LIGHT, a: 0.6 * k, fade: [1, 0] });
      return;
    }
    // a chain has no floor: the glint is on its handle
    if (!nx && !ny) { this.glint(p, x, y, 15 + 3 * beat, k, GEM); return; }
    k *= STRONG;
    const long = (BEAM + 5 * beat) * this.on, open = 0.4 + 0.6 * this.on, lo = e.lo * open, hi = e.hi * open, wide = lo + hi, mid = (hi - lo) / 2;
    /** A shaft of it, `w` across, `o` along the edge from where he lands and `l` high. */
    const up = (o: number, w: number, l: number, L: Parameters<Paint["thread"]>[5], haze = true) => { const X = x + Math.abs(ny) * o, Y = y + Math.abs(nx) * o; p.thread(X, Y, X + nx * l, Y + ny * l, w, L, haze); };
    // the shade it stands in, its glow, and its body, which is as wide as the floor lets it be
    up(mid, wide * 1.7, long, { mix: INK, a: 0.34 * k, fade: [1, 0] });
    up(mid, wide * 1.8, long * 0.9, { mix: glow, tint: glow, add: 1, a: 0.38 * k, fade: [1, 0] });
    up(mid, wide, long, { mix: LIGHT, a: 0.24 * k, fade: [1, 0] }, false);
    up(mid, wide, long * 0.5, { mix: LIGHT, a: 0.22 * k, fade: [1, 0] }, false);
    // shafts in it, coming and going, and the brightest where he'll be
    for (let i = 0; i < 5; i++) { const o = -lo + wide * [0.14, 0.33, 0.52, 0.7, 0.88][i], q = 0.5 + 0.5 * Math.sin(t * [1.7, 2.3, 1.3, 2.7, 1.9][i] + i * 2); up(o, [13, 20, 11, 22, 12][i] * open, long * (0.7 + 0.35 * q), { mix: LIGHT, a: (0.14 + 0.24 * q) * k, fade: [1, 0] }); }
    up(0, 30 * open, long * 1.05, { mix: LIGHT, a: 0.46 * k, fade: [1, 0] });
    // the floor it leaves, alight to its very end, or thinning out where it goes on
    for (const q of [-lo, hi]) {
      const last = (q < 0 ? e.lo : e.hi) < HALF ? 1 : 0;
      const X = x + Math.abs(ny) * q, Y = y + Math.abs(nx) * q;
      p.thread(x, y, X, Y, 26, { mix: glow, tint: glow, add: 1, a: 0.6 * k, fade: [1, 0.35 * last] }, true);
      p.thread(x, y, X, Y, 3, { mix: LIGHT, a: 0.85 * k, fade: [1, 0.55 * last] });
    }
    // and motes going up in it
    for (let i = 0; i < 8; i++) { const u = (t * 0.42 + i * 0.27) % 1, o = -lo + wide * [0.5, 0.12, 0.82, 0.3, 0.68, 0.06, 0.94, 0.42][i]; p.gem(x + nx * long * u + Math.abs(ny) * o, y + ny * long * u + Math.abs(nx) * o, i % 3 ? 1.6 : 2.2, { mix: LIGHT, a: k * soft(u * 6) * soft((1 - u) * 2) }); }
  }
  /** Four rays that thin to nothing, and a diamond in the middle. */
  private glint(p: Paint, x: number, y: number, long: number, k: number, r: number) {
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1.35], [0, -1.35]]) this.thread(p, x, y, x + i * long, y + j * long, 1.9, k, LIGHT, p.light, [1, 0]);
    this.gem(p, x, y, r, k, LIGHT, p.light);
  }

  /** The sling itself, over everything: the glint it hangs from, a thread to the finger, and the ring round that, which closes from
   *  the thread's end both ways as he pulls. */
  sling(p: Paint, q: { x: number; y: number; px: number; py: number }, power: number, show: number, live: number) {
    const k = soft(show * 1.4) * (live < 1 ? 0.55 : 1); if (k < 0.01) return;
    const t = this.t, l = Math.hypot(q.px - q.x, q.py - q.y) || 1, ux = (q.px - q.x) / l, uy = (q.py - q.y) / l, full = power > 0.985 && live >= 1, r = HAND * (1.12 - 0.12 * soft(show)), glow = p.light, at = Math.atan2(-uy, -ux), a = Math.PI * Math.min(1, power * Math.min(1, live)), beat = full ? 0.5 + 0.5 * Math.sin(t * 11) : 0;
    if (l > r + 4) this.thread(p, q.x, q.y, q.px - ux * r, q.py - uy * r, 1.9, 0.85 * k, LIGHT, glow, [0.25, 1]);
    p.hoop(q.px, q.py, r, 1.7, { mix: LIGHT, a: 0.42 * k });
    if (a > 0.05) this.ring(p, q.px, q.py, r, LINE + 0.5 * beat, k, LIGHT, glow, at - a, at + a);
    // the glint: four rays that thin to nothing, breathing, longer the harder he pulls
    this.glint(p, q.x, q.y, (9 + 15 * power) * (1 + 0.12 * Math.sin(t * 9)), k, GEM + 1.4 * power);
  }
  /** The way out of a sling: back in here there is none. A faint ring round it, lit once he's in. */
  home(p: Paint, x: number, y: number, back: number, near: number, off: boolean) {
    const k = soft(near); if (k < 0.02) return;
    if (off) this.ring(p, x, y, back, LINE, k, LIGHT, p.light); else p.hoop(x, y, back, 1.7, { mix: LIGHT, a: 0.5 * k });
  }
  /** What a gun points at: a thread from its muzzle and a small ring on the end of it, which closes on what it will hit. */
  sight(p: Paint, from: readonly [number, number], x: number, y: number, on: boolean) {
    const l = Math.hypot(x - from[0], y - from[1]) || 1, ux = (x - from[0]) / l, uy = (y - from[1]) / l, r = on ? 9 : 5;
    if (l > r + 6) this.thread(p, from[0] + ux * 5, from[1] + uy * 5, x - ux * r, y - uy * r, 1.6, 0.8, LIGHT, FIRE, [0.9, 0.55]);
    this.mark(p, x, y, on);
  }
  /** That ring on its own. */
  mark(p: Paint, x: number, y: number, on: boolean, s = 1) {
    const r = (on ? 9 + 0.8 * Math.sin(this.t * 10) : 5) * s; this.ring(p, x, y, r, 2.1, 1, LIGHT, on ? WARN : FIRE);
    if (on) for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; this.thread(p, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 6), y + Math.sin(a) * (r + 6), 2.1, 1, LIGHT, WARN, [1, 0.2]); }
    this.gem(p, x, y, on ? 2.6 : 1.8, 1, LIGHT, on ? WARN : FIRE);
  }
}
