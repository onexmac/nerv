// The sling's lights. Marcos (30 Dec): "Controls, let's make them flare, he illuminates the landing spot", then "Thicker pixels, it
// looks like hairy strokes … not classic way of doing it". So no line and no haze here: every light is a solid drawing with a white
// heart and flat bands out to its ink (./sprites.ts), as a shooter's shots are. Where he pulls from is a flare that grows with the
// pull; round the finger, a gauge of twelve blocks; the way there, a few lights with a bright one running along them; and where
// he'll land, a ring over a bar. The one soft thing is the light on the painting itself, which stays until he has got there.
import type { Paint } from "./gl";
import type { Sim } from "./sim";
import { R } from "./sim";
import { BLOCKS, DIAL } from "./pix";
import { clear, FIRE, INK, PAPER, PIX, WARN, mix3, type RGB } from "./palette";

type Way = NonNullable<ReturnType<Sim["path"]>>;
type End = { x: number; y: number; /** away from what he'll hold on to */ nx: number; ny: number; hold: boolean; bad: boolean; /** where his middle will be */ hx: number; hy: number };
const C = Object.fromEntries(Object.entries(PIX).map(([k, c]) => [k, clear(c)])) as Record<string, RGB>;
/** How far the light reaches, how much of the tower's own is left round it, and how long it waits for him at most. */
const FAR = 132, REST = 0.74, WAITS = 1.3;

/** Round things row by row: each pixel's colour from how far out it is, in pixels, and its row, the top one first. */
export function round(p: Paint, x: number, y: number, r: number, c: (d: number, up: number) => RGB | null) {
  const u = p.px;
  for (let j = -r; j <= r; j++) for (let i = 0; i <= r; ) {
    const q = c(Math.hypot(i, j), j); let n = 1;
    while (i + n <= r && c(Math.hypot(i + n, j), j) === q) n++;
    if (q) { p.block(x + i * u, y + j * u, n, 1, { mix: q }); p.block(x - (i + n - 1) * u, y + j * u, n, 1, { mix: q }); }
    i += n;
  }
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
    const way = full.then ?? full, lip = way.lip, on = lip ? "floor" : way.on, [hx, hy] = lip ? [lip.x + lip.way * 15, lip.y + R] : way.pts[way.pts.length - 1];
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
    p.lamp(this.x, this.y, FAR, [this.c[0] * this.k, this.c[1] * this.k, this.c[2] * this.k], 1 - (1 - REST) * this.bright);
  }

  /** The way there and where it ends, behind him. `live` is how much of the sling is back after a shot, 0 to 1: the lights that
   *  aren't yet are cold. They come out one after the other. */
  way(p: Paint, way: Way | null, show: number, live: number) {
    const e = this.end, t = this.t, cold = live < 1 ? ".cold" : "";
    // the light he threw, still there while he flies
    if (e?.hold && (this.waits > 0 || (way && show > 0.5))) this.bar(p, e, way ? cold : "");
    if (!way || show <= 0.05) return;
    const bank = way.bank, open = !!bank && !way.on && !way.hurts, hurt = way.hurts || way.then?.hurts ? ".hurt" : "";
    // off bare metal the way goes on, down to what takes him
    const all = way.then ? [...way.pts, ...way.then.pts] : way.pts, n = all.length - 1, turn = bank ? way.pts.indexOf(bank) : way.then ? way.pts.length - 1 : -1, last = all[n];
    // where he'd touch a spring wall, as a pool guide draws the ball there
    if (bank) p.pix("halo.cold", p.gx(bank[0]), p.gy(bank[1]));
    const run = Math.floor(t * 16) % (n + 10);
    // two steps apart, counted from where he turns, so one is always there
    all.forEach(([x, y], i) => {
      const past = turn >= 0 && i > turn;
      if (i < 1 || i > show * 1.2 * n || (turn >= 0 ? Math.abs(i - turn) : i) % 2 || (i === turn && bank) || (!open && Math.hypot(x - last[0], y - last[1]) < 9 * p.px)) return;
      const lit = i <= live * n, hot = lit && Math.abs(i - run) < 1.1;
      p.pix(`ball${hot ? 3 : past && i !== turn ? 1 : 2}${lit ? hurt : ".cold"}`, p.gx(x), p.gy(y));
    });
    if (!e || show < 0.8) return;
    const X = p.gx(e.hx), Y = p.gy(e.hy);
    if (e.hold) p.pix((Math.floor(t * 5) % 2 ? "halo2" : "halo") + cold, X, Y);
    else p.pix("no" + (hurt || cold), X, Y);
  }
  /** Where he'll land: a bar of light on the edge itself, a shaft of it standing on that in three flat steps, and sparks going up it. */
  private bar(p: Paint, e: End, cold: string) {
    if (!e.nx && !e.ny) return;
    const u = p.px, X = p.gx(e.x), Y = p.gy(e.y), up = e.nx === 0, way = up ? e.ny : e.nx, HALF = 8;
    /** A block `i` along the edge and `j` away from it. */
    const at = (i: number, j: number, w: number, h: number, L: Parameters<Paint["block"]>[4]) => (up ? p.block(X + i * u, Y + (way > 0 ? j : -j - h) * u, w, h, L) : p.block(X + (way > 0 ? j : -j - h) * u, Y + i * u, h, w, L));
    if (!cold) for (const [j, h, a] of [[2, 9, 0.5], [11, 8, 0.3], [19, 7, 0.14]]) at(-HALF + 1, j, HALF * 2 - 1, h, { tint: C.h, mix: C.h, add: 1, a });
    at(-HALF, -2, HALF * 2 + 1, 5, { mix: INK }); at(-HALF - 1, -1, HALF * 2 + 3, 3, { mix: INK });
    at(-HALF, -1, HALF * 2 + 1, 1, { mix: cold ? C.d : C.o }); at(-HALF, 0, HALF * 2 + 1, 1, { mix: cold ? C.i : C.h }); at(-HALF, 1, HALF * 2 + 1, 1, { mix: cold ? C.m : C.w });
    if (!cold) for (let i = 0; i < 3; i++) { const k = (this.t * 0.9 + i / 3) % 1; at([-6, 4, -1][i], 5 + Math.floor(k * 22), 2, 2, { mix: C.w }); }
  }

  /** The sling itself, over everything: the flare it hangs from, the beads between, and the gauge round the finger. */
  sling(p: Paint, q: { x: number; y: number; px: number; py: number }, power: number, show: number, live: number) {
    if (show < 0.3) return;
    const u = p.px, t = this.t, l = Math.hypot(q.px - q.x, q.py - q.y) || 1, ux = (q.px - q.x) / l, uy = (q.py - q.y) / l, full = power > 0.985, cold = live < 1 ? ".cold" : "", STEP = 8;
    // the beads run from the finger into the flare
    for (let s = 7 + STEP - (Math.floor(t * (12 + 20 * power)) % STEP); s < l / u - DIAL - 2; s += STEP) p.pix("ball1" + cold, p.gx(q.x + ux * s * u), p.gy(q.y + uy * s * u));
    const lit = Math.max(1, Math.round(power * BLOCKS * Math.min(1, live)));
    p.pix(full && live >= 1 && Math.floor(t * 9) % 2 ? "dial.hot" : `dial.${lit}`, p.gx(q.px), p.gy(q.py));
    p.pix(`flare${Math.min(4, 1 + Math.floor(power * 2.4) + (Math.floor(t * 7) % 2))}`, p.gx(q.x), p.gy(q.y));
  }
  /** The way out of a sling: back in here there is none. Eight beads round it, lit once he's in. */
  home(p: Paint, x: number, y: number, back: number, near: number, off: boolean) {
    if (near < 0.3) return;
    const turn = off ? 0 : Math.floor(this.t * 4) / 16;
    for (let i = 0; i < 8; i++) { const a = ((i + turn) / 8) * Math.PI * 2; p.pix(off ? "ball2" : "ball1.cold", p.gx(x + Math.cos(a) * back), p.gy(y + Math.sin(a) * back)); }
  }
}
