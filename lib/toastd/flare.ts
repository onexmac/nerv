// The sling's lights. Marcos (30 Dec): "Controls, let's make them flare, he illuminates the landing spot". Where he pulls from is a
// star that grows with the pull, and round the finger a ring fills as the sling does; the way there is a string of lights with one
// brighter than the rest running along it; and where he'll land the light is a real one: it falls on whatever is there, the rest of
// the tower goes down a little, and it stays lit until he has got there. All of it on the interface's own pixel (./pix.ts).
import type { Paint } from "./gl";
import type { Sim } from "./sim";
import { R } from "./sim";
import { FIRE, INK, PAPER, WARN, mix3, type RGB } from "./palette";

type Way = NonNullable<ReturnType<Sim["path"]>>;
type End = { x: number; y: number; /** away from what he'll hold on to */ nx: number; ny: number; hold: boolean; bad: boolean; /** where his middle will be */ hx: number; hy: number };
/** How far the light reaches, how much of the tower's own is left round it, and how long it waits for him at most. */
const FAR = 132, REST = 0.74, WAITS = 1.3;

const rings = new Map<number, [x: number, y: number, a: number][]>();
/** A ring a pixel wide, r pixels out: each one's place and how far round it is from the top, clockwise, 0 to 1. */
export function ring(r: number) {
  let q = rings.get(r);
  if (!q) {
    const on = new Set<string>();
    for (let a = 0; a < 720; a++) on.add(`${Math.round(Math.cos((a * Math.PI) / 360) * r)},${Math.round(Math.sin((a * Math.PI) / 360) * r)}`);
    // no corner is filled in: a diagonal steps from one to the next
    const all = [...on].map((k) => k.split(",").map(Number)).filter(([x, y]) => !(Math.abs(x) + Math.abs(y) > r * 1.36 && on.has(`${x - Math.sign(x)},${y}`) && on.has(`${x},${y - Math.sign(y)}`)));
    q = all.map(([x, y]): [number, number, number] => [x, y, (Math.atan2(x, y) / (Math.PI * 2) + 1) % 1]).sort((a, b) => a[2] - b[2]);
    rings.set(r, q);
  }
  return q;
}

export class Flare {
  private t = 0;
  private k = 0;
  private x = 0; private y = 0;
  private c: RGB = PAPER;
  /** He's on his way there: how much longer the light waits. */
  private waits = 0;
  private bright = 0;
  private end: End | null = null;

  /** What the sling promises ends here. */
  private static end(full: Way | null): End | null {
    if (!full || (full.bank && !full.on && !full.hurts)) return null;
    const way = full.then ?? full;
    const lip = way.lip, on = lip ? "floor" : way.on, [hx, hy] = lip ? [lip.x + lip.way * 15, lip.y + R] : way.pts[way.pts.length - 1];
    const [nx, ny] = on === "floor" ? [0, 1] : on === "ceil" ? [0, -1] : on === "left" ? [1, 0] : on === "right" ? [-1, 0] : [0, 0];
    return { x: hx - nx * R, y: hy - ny * R, nx, ny, hold: !!way.on && way.soft, bad: way.hurts, hx, hy };
  }
  throw() { if (this.end) this.waits = WAITS; }
  out() { this.waits = 0; }

  step(real: number, way: Way | null, aim: number) {
    this.t += real; this.waits = Math.max(0, this.waits - real);
    const e = Flare.end(way), to = e ? (e.hold ? 1 : e.bad ? 0.85 : 0.3) : this.waits > 0 && this.end?.hold ? 0.9 : 0;
    if (e) {
      // the light swings from one place to the next, as one in his paw would
      const ease = this.k < 0.05 ? 1 : 1 - Math.exp(-20 * real);
      this.x += (e.x + e.nx * 12 - this.x) * ease; this.y += (e.y + e.ny * 12 - this.y) * ease;
      this.c = mix3(this.c, e.bad ? WARN : mix3(FIRE, PAPER, 0.35), this.k < 0.05 ? 1 : 1 - Math.exp(-16 * real)); this.end = e; this.waits = 0;
    }
    this.k += (to - this.k) * (1 - Math.exp(-(to > this.k ? 22 : 9) * real)); this.bright += (aim - this.bright) * (1 - Math.exp(-14 * real));
    if (this.k < 0.004) this.k = 0;
  }
  /** Over everything drawn after this. */
  shine(p: Paint) {
    if (this.k < 0.01 && this.bright < 0.01) return p.lamp();
    const k = this.k * (0.94 + 0.06 * Math.sin(this.t * 17));
    p.lamp(this.x, this.y, FAR, [this.c[0] * k, this.c[1] * k, this.c[2] * k], 1 - (1 - REST) * this.bright);
  }

  /** The way there and where it ends, behind him. `live` is how much of the sling is back after a shot, 0 to 1. */
  way(p: Paint, way: Way | null, show: number, live: number) {
    const u = p.px, g = (v: number) => Math.round(v / u) * u, e = this.end, t = this.t;
    // the light he threw, still there while he flies
    if (e?.hold && (this.waits > 0 || (way && show > 0))) this.spot(p, e, way ? show * (live < 1 ? 0.4 : 1) : Math.min(1, this.waits * 4), !!way);
    if (!way || show <= 0) return;
    const FAINT = 0.28, aim = show * (live < 1 ? FAINT : 1), b = way.bank, open = !!b && !way.on && !way.hurts, bad = way.hurts || !!way.then?.hurts, c = bad ? WARN : PAPER;
    // off bare metal the way goes on, down to what takes him
    const all = way.then ? [...way.pts, ...way.then.pts] : way.pts, n = all.length - 1, turn = b ? way.pts.indexOf(b) : way.then ? way.pts.length - 1 : -1;
    // where he'd touch a spring wall, as a pool guide draws the ball there
    if (b) for (const [x, y] of ring(Math.round(R / u))) { p.block(g(b[0]) + x * u, g(b[1]) + y * u, 1, 1, { mix: PAPER, a: 0.8 * aim }); }
    const crest = ((t * 1.25) % 1) * (n + 7) - 3;
    all.forEach(([x, y], i) => {
      if (i < 1 || i === turn || (i === n && !open)) return;
      const k = Math.exp(-(((i - crest) / 1.5) ** 2)), on = i <= live * n ? show : aim, past = turn >= 0 && i > turn, size = k > 0.55 ? 3 : k > 0.16 || (!past && i % 2) ? 2 : 1, X = g(x), Y = g(y);
      if (k > 0.1) p.round(X + u / 2, Y + u / 2, 10 + 16 * k, { tint: bad ? WARN : FIRE, add: 1, a: 0.95 * k * on }, true);
      p.pix(`lit${size + 1}`, X, Y, { mix: INK, a: 0.6 * on }); p.pix(`lit${size}`, X, Y, { mix: c, a: on });
    });
    if (way.then) { const [x, y] = way.pts[turn]; p.inked("lit3", g(x), g(y), { mix: INK, a: 0.7 * aim }, { mix: c, a: aim }); }
    if (!e) return;
    if ((way.then ?? way).on === "chain") this.halo(p, g(e.hx), g(e.hy), aim);
    else if (!e.hold && !open) { const X = g(e.hx), Y = g(e.hy); if (e.bad) p.round(X, Y, 34, { tint: WARN, add: 1, a: 0.8 * aim }, true); p.inked("no", X, Y, { mix: INK, a: 0.8 * aim }, { mix: e.bad ? WARN : PAPER, a: aim }); }
  }
  /** Him, there, as a ring of light. */
  private halo(p: Paint, X: number, Y: number, a: number) {
    const u = p.px, r = Math.round((R - 1) / u);
    p.round(X + u / 2, Y + u / 2, 34, { tint: FIRE, add: 1, a: 0.5 * a }, true);
    for (const [x, y] of ring(r + 1)) p.block(X + x * u, Y + y * u, 1, 1, { mix: INK, a: 0.5 * a });
    for (const [x, y] of ring(r)) p.block(X + x * u, Y + y * u, 1, 1, { mix: PAPER, a });
  }
  /** Where he'll land: a bar of light on the edge itself, a shaft of it standing on that, in steps, and sparks going up it. */
  private spot(p: Paint, e: End, a: number, aiming: boolean) {
    const u = p.px, g = (v: number) => Math.round(v / u) * u, t = this.t, X = g(e.x), Y = g(e.y), up = e.nx === 0, way = up ? e.ny : e.nx, HALF = 8, HIGH = 42;
    /** A block `i` along the edge and `j` away from it. */
    const at = (i: number, j: number, w: number, h: number, L: Parameters<Paint["block"]>[4]) => (up ? p.block(X + i * u, Y + (way > 0 ? j : -j - h) * u, w, h, L) : p.block(X + (way > 0 ? j : -j - h) * u, Y + i * u, h, w, L));
    if (e.nx || e.ny) {
      const beat = Math.floor(t * 9) % 2;
      for (let j = 0; j < HIGH; j += 3) { const k = 1 - j / HIGH; at(-HALF, j, HALF * 2 + 1, 3, { tint: mix3(FIRE, PAPER, 0.4), mix: mix3(FIRE, PAPER, 0.4), add: 1, a: 0.6 * k ** 1.3 * a * (j % 6 === beat * 3 ? 1 : 0.86) }); }
      // its two edges, breaking up into sparks as they go
      for (let j = 3; j < HIGH; j++) if (j < 12 || (j < 22 ? j % 3 > 0 : j < 32 ? j % 2 : j % 4 === 0)) for (const i of [-HALF, HALF]) at(i, j, 1, 1, { mix: PAPER, a: a * (1 - (j / HIGH) * 0.6) });
      p.round(e.x + e.nx * 5, e.y + e.ny * 5, 46, { tint: FIRE, add: 1, a: 0.75 * a }, true);
      at(-HALF - 1, -2, HALF * 2 + 3, 4, { mix: INK, a: 0.7 * a }); at(-HALF, -1, HALF * 2 + 1, 2, { mix: PAPER, a });
      at(-HALF, -1, 2, 2, { mix: FIRE, a }); at(HALF - 1, -1, 2, 2, { mix: FIRE, a });
      for (let i = 0; i < 6; i++) { const k = (t * (0.9 + (i % 3) * 0.25) + i * 0.37) % 1; at(Math.round(((i * 0.618) % 1) * (HALF * 2 - 4)) - HALF + 2, Math.round(3 + k * 26), 1, k < 0.5 ? 2 : 1, { mix: PAPER, a: a * (1 - k) }); }
    }
    if (aiming) this.halo(p, g(e.hx), g(e.hy), a);
  }

  /** The sling itself, over everything: the star it hangs from, the string, and the ring round the finger. Placed on the screen's own grid. */
  sling(p: Paint, q: { x: number; y: number; px: number; py: number }, foot: number, power: number, show: number, live: number) {
    const u = p.px, gx = (v: number) => Math.round(v / u) * u, gy = (v: number) => foot + Math.round((v - foot) / u) * u, t = this.t, a = show * (0.35 + 0.65 * live);
    const x = gx(q.x), y = gy(q.y), l = Math.hypot(q.px - q.x, q.py - q.y) || 1, ux = (q.px - q.x) / l, uy = (q.py - q.y) / l, full = power > 0.985, RING = 13;
    p.round(q.px, q.py, 40 + 26 * power, { tint: FIRE, add: 1, a: (0.14 + 0.2 * power) * a }, true);
    // the string: lights running up it, into the star
    for (let s = 5 + 4 - ((t * (10 + 26 * power)) % 4); s < l / u - RING - 1; s += 4) { const X = gx(q.x + ux * s * u), Y = gy(q.y + uy * s * u); p.block(X - u, Y - u, 3, 3, { mix: INK, a: 0.45 * a }); p.block(X, Y, 1, 1, { mix: PAPER, a }); }
    const X = gx(q.px), Y = gy(q.py), lit = mix3(FIRE, PAPER, full ? 0.5 + 0.5 * Math.sin(t * 22) : 0.15);
    for (const [i, j] of ring(RING + 1)) p.block(X + i * u, Y + j * u, 1, 1, { mix: INK, a: 0.5 * a });
    for (const [i, j, k] of ring(RING)) p.block(X + i * u, Y + j * u, 1, 1, k <= power ? { mix: lit, a } : { mix: PAPER, a: 0.32 * a });
    for (const [i, j, k] of ring(RING - 1)) if (k <= power) p.block(X + i * u, Y + j * u, 1, 1, { mix: lit, a });
    const star = Math.min(3, 1 + Math.floor(power * 2.6 + (Math.floor(t * 8) % 2) * 0.35));
    p.round(x + u / 2, y + u / 2, 22 + 40 * power, { tint: FIRE, add: 1, a: (0.6 + 0.4 * power) * a }, true);
    p.inked(`star${star}`, x, y, { mix: INK, a: 0.4 * a }, { mix: PAPER, a });
  }
  /** The way out of a sling: back in here there is none. Dotted, and fuller once he's in. */
  home(p: Paint, x: number, y: number, foot: number, back: number, near: number, off: boolean) {
    const u = p.px, X = Math.round(x / u) * u, Y = foot + Math.round((y - foot) / u) * u, turn = Math.floor(this.t * 6) % 4;
    ring(Math.max(3, Math.round(back / u))).forEach(([i, j], n) => { if (!off && (n + turn) % 4 > 1) return; p.block(X + i * u, Y + (j - 1) * u, 1, 1, { mix: INK, a: 0.5 * near }); p.block(X + i * u, Y + j * u, 1, 1, { mix: PAPER, a: near }); });
  }
}
