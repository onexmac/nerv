// His guns, all of them, sprung out around him. Hold a finger on him: they shoot out of his coat one after the other, each on
// its own spring and spinning as it comes, past its place and back. Slide to one and let go, or let go first and then tap one.
// They go home the way they came, spinning back.
import { W, type Gun } from "./level";
import { ALONE } from "./guns";
import type { Sim } from "./sim";
import type { Paint } from "./gl";
import { FIRE, HOT, INK, PAPER, mix3 } from "./palette";

/** How long a finger rests on him first, in ms, and how near to his middle it has to be. */
export const REST = 280, ON_HIM = 48;
const OUT = 94, STEP = (50 * Math.PI) / 180, SIZE = 30, LATE = 0.05, LEAN = -0.42;
/** How big each one is in its ring. Its own point is its centre of mass, so it hangs from that. */
const FIT = [0, 0.9, 0.74, 0.46];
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

  draw(p: Paint, sim: Sim) {
    if (!this.seen) return;
    const d = sim.dog;
    // the light goes down around him, and the way each came stays as a thread
    this.slots.forEach((s, i) => { if (s.k < 0.03) return; const [x, y] = this.place(this.base, i - 1, s.k), [x0, y0] = this.place(this.base, i - 1, Math.min(0.42, s.k)); p.bar(x0, y0, x, y, 3, { mix: PAPER, a: 0.3 * Math.min(1, s.k) }); });
    this.slots.forEach((s, i) => {
      if (s.k < 0.03) return;
      const has = s.kind <= d.have, mine = s.kind === d.gun, [x, y] = this.place(this.base, i - 1, s.k), grow = Math.min(1, 0.25 + s.k * 0.75) * (1 + s.big * 0.24), r = SIZE * grow;
      // a turn and a half on the way out, on the same spring, so it swings past and back like the ring does
      const turn = (1 - s.k) * -Math.PI * 3;
      p.round(x, y - 4 * grow, r * 1.35, { mix: INK, a: 0.5 }, true);
      p.round(x, y, r + 3.6, { mix: INK });
      p.round(x, y, r + 1.6, { mix: has ? PAPER : INK, a: has ? 1 : 0.6 });
      p.round(x, y, r - 1.4, { mix: has ? mix3(HOT, FIRE, 0.35 + s.big * 0.65) : mix3(INK, HOT, 0.12) });
      if (has) p.round(x, y, r * 0.95, { tint: PAPER, add: 1, a: 0.45 + s.big * 0.35 }, true);
      const size = FIT[s.kind] * grow;
      p.put("d." + ALONE[s.kind], x, y, { rot: turn + LEAN * -1, sx: size, sy: size, rim: has ? 0.35 : 0, mix: INK, k: has ? 0 : 0.8, a: has ? 1 : 0.7 });
      // the one in his paws: its rounds, as beads on the rim
      if (mine) for (let n = 0; n < (d.gun === 1 ? 2 : 1); n++) { const a = -Math.PI / 2 + (n - (d.gun === 1 ? 0.5 : 0)) * 0.42; p.round(x + Math.cos(a) * (r + 1), y + Math.sin(a) * (r + 1), 5 * grow, { mix: INK }); p.round(x + Math.cos(a) * (r + 1), y + Math.sin(a) * (r + 1), 3 * grow, { mix: n < d.shells ? PAPER : mix3(INK, PAPER, 0.25) }); }
    });
  }
}

