// His guns, all of them, sprung out around him. Hold a finger on him: they shoot out of his coat one after the other, each on
// its own spring and spinning as it comes, past its place and back. Slide to one and let go, or let go first and then tap one.
// They go home the way they came, spinning back. Drawn in pixels, as all of the interface is (Marcos, 30 Dec: "Same for the gun selection").
import { W, type Gun } from "./level";
import type { Sim } from "./sim";
import type { Paint } from "./gl";
import { TURNS } from "./pix";
import { clear, FIRE, INK, PAPER, PIX, type RGB } from "./palette";

/** How long a finger rests on him first, in ms, and how near to his middle it has to be. */
export const REST = 280, ON_HIM = 48;
const OUT = 94, STEP = (50 * Math.PI) / 180, SIZE = 33, LATE = 0.05;
/** A lamp, in pixels from its middle to its rim. */
const LAMP = 15;
const C = Object.fromEntries(Object.entries(PIX).map(([k, c]) => [k, clear(c)])) as Record<string, RGB>;
const KINDS: Gun[] = [1, 2, 3];
type Slot = { kind: Gun; k: number; v: number; big: number; bv: number };

export class Wheel {
  on = false;
  /** The one the finger is over, or 0. */
  pick: Gun = 0;
  /** Has it stayed open with no finger on it? Then the next tap decides. */
  left = false;
  private t = 9; private base = Math.PI / 2;
  private at: [number, number] = [0, 0]; private from: [number, number] = [0, 0];
  private slots: Slot[] = KINDS.map((kind) => ({ kind, k: 0, v: 0, big: 0, bv: 0 }));
  /** Is anything of it still to be seen? */
  get seen() { return this.on || this.slots.some((s) => s.k > 0.01); }
  /** How open it is, for the light around it. */
  get dark() { return Math.max(0, Math.min(1, this.slots[1].k)); }

  /** Out they come: up and around him, or toward the open side where a wall, the top or the thumb's bar is in the way. */
  open(sim: Sim, x: number, y: number, foot: number, head: number) {
    const d = sim.dog;
    this.on = true; this.left = false; this.pick = 0; this.t = 0; this.from = [x, y]; this.at = [d.x, d.y + 14];
    const fits = (a: number) => [-1, 0, 1].reduce((n, i) => { const [px, py] = this.place(a, i, 1); return n + Math.max(0, 42 - px, px - (W - 42)) + Math.max(0, foot + 74 - py, py - (head - 92)); }, 0);
    this.base = [90, 65, 115, 40, 140, 15, 165, -10, 190, -45, 225, -90].map((q) => (q * Math.PI) / 180).reduce((a, b) => (fits(b) < fits(a) - 0.5 ? b : a));
  }
  shut() { if (this.on) { this.on = false; this.left = false; this.t = 0; } }
  private place(base: number, i: number, k: number): [number, number] { const a = base - i * STEP; return [this.at[0] + Math.cos(a) * OUT * k, this.at[1] + Math.sin(a) * OUT * k]; }

  /** The finger is there: which one does it mean? The one under it, or the one it's on its way to. True if that's another one now. */
  point(sim: Sim, x: number, y: number, tap = false): boolean {
    const was = this.pick, own = this.slots.map((s, i) => ({ s, i })).filter(({ s }) => s.kind <= sim.dog.have);
    const near = own.map(({ s, i }) => { const [px, py] = this.place(this.base, i - 1, 1); return { kind: s.kind, l: Math.hypot(px - x, py - y), a: Math.atan2(py - this.at[1], px - this.at[0]) }; }).sort((a, b) => a.l - b.l);
    this.pick = 0;
    if (near[0]?.l < SIZE + 12) this.pick = near[0].kind;
    else if (!tap && Math.hypot(x - this.from[0], y - this.from[1]) > 24) {
      const way = Math.atan2(y - this.from[1], x - this.from[0]), off = (a: number) => Math.abs(Math.atan2(Math.sin(a - way), Math.cos(a - way)));
      const best = near.sort((a, b) => off(a.a) - off(b.a))[0];
      if (best && off(best.a) < STEP * 0.62) this.pick = best.kind;
    }
    return this.pick !== was;
  }

  step(real: number, sim: Sim) {
    if (!this.seen) return;
    const d = sim.dog, ease = 1 - Math.exp(-20 * real);
    this.t += real; this.at[0] += (d.x - this.at[0]) * ease; this.at[1] += (d.y + 14 - this.at[1]) * ease;
    for (let n = 0; n < 4; n++) this.slots.forEach((s, i) => {
      // one after the other; going home, the last one out is the first one in
      const go = this.t > (this.on ? i : 2 - i) * LATE, to = this.on ? 1 : 0, h = real / 4;
      if (go) { s.v += ((to - s.k) * (this.on ? 300 : 420) - s.v * (this.on ? 15.5 : 34)) * h; s.k += s.v * h; }
      if (!this.on && s.k < 0.01) s.k = s.v = 0;
      s.bv += (((this.on && this.pick === s.kind ? 1 : 0) - s.big) * 520 - s.bv * 22) * h; s.big += s.bv * h;
    });
  }

  /** In pixels, each a lamp: lit orange when it's his, dark iron when it isn't yet. On the screen's own grid, `foot` its lowest row. */
  draw(p: Paint, sim: Sim, foot: number) {
    if (!this.seen) return;
    const d = sim.dog, u = p.px, gx = (v: number) => Math.round(v / u) * u, gy = (v: number) => foot + Math.round((v - foot) / u) * u;
    const disc = (x: number, y: number, r: number, c: (k: number, i: number) => RGB | null) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt((r + 0.35) ** 2 - j * j) - 0.5), q = c((r - j) / (2 * r), j); if (q) p.block(x - w * u, y + j * u, 2 * w + 1, 1, { mix: q }); } };
    // the way each came stays, as a string of lights
    this.slots.forEach((s, i) => { if (s.k < 0.1) return; for (let q = 0.3; q < Math.min(0.62, s.k); q += 0.075) { const [x, y] = this.place(this.base, i - 1, q); p.block(gx(x), gy(y), 1, 1, { mix: PAPER, a: 0.85 }); } });
    this.slots.forEach((s, i) => {
      if (s.k < 0.03) return;
      const has = s.kind <= d.have, mine = s.kind === d.gun, [x, y] = this.place(this.base, i - 1, s.k), X = gx(x), Y = gy(y), hot = Math.max(0, Math.min(1.1, s.big)), r = Math.round(LAMP * Math.min(1.06, 0.3 + s.k * 0.7) + hot * 3);
      disc(X, Y - 2 * u, r + 1, () => INK);
      if (has && hot > 0.05) p.round(X, Y, (r + 13) * u, { tint: FIRE, add: 1, a: 0.85 * hot }, true);
      disc(X, Y, r + 1, () => INK);
      disc(X, Y, r, () => (has ? (hot > 0.5 ? PAPER : C.h) : C.i));
      // lit from the top: each shade begins a row of dots before it's whole
      const shades = has ? (hot > 0.5 ? [C.w, C.h, C.y] : [C.h, C.y, C.o]) : [C.i, C.d, C.d], from = [0, 0.2, 0.66];
      disc(X, Y, r - 1, (k) => shades[from.findLastIndex((f) => k >= f)]);
      for (const n of [1, 2]) { const j = Math.round((r - 1) * (1 - 2 * from[n])) + 1, w = Math.round(Math.sqrt((r - 1) ** 2 - j * j)) - 1; for (let q = -w + (w & 1); q <= w; q += 2) p.block(X + q * u, Y + j * u, 1, 1, { mix: shades[n] }); }
      // a turn and a half on the way out, on the same spring, so it swings past and back like the ring does
      const turn = ((Math.round((1 - s.k) * 1.5 * TURNS) % TURNS) + TURNS) % TURNS, name = `gun${s.kind}${turn ? `.${turn}` : ""}`;
      if (r > 8) { if (has) p.pix(name, X, Y - 2 * u, { mix: C.n, a: 0.7 }); p.pix(name, X, Y, has ? {} : { mix: INK }); }
      // the one in his paws: its rounds, as lamps on the rim
      const N = d.gun === 1 ? 2 : 1;
      if (mine && s.k > 0.6) for (let n = 0; n < N; n++) { const bx = X + (n * 6 - (N - 1) * 3) * u, by = Y - (r + 1) * u; p.block(bx - 2 * u, by - 2 * u, 5, 5, { mix: INK }); p.block(bx - u, by - u, 3, 3, { mix: n < d.shells ? PAPER : C.d }); if (n < d.shells) p.block(bx - u, by - u, 3, 1, { mix: C.h }); }
    });
  }
}
