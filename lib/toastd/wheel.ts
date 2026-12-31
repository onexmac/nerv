// His guns, all of them, sprung out around him. Hold a finger on him: they shoot out of his coat one after the other, each on
// its own spring and spinning as it comes, past its place and back. Slide to one and let go, or let go first and then tap one.
// They go home the way they came, spinning back. Around him a scale of fine lines swells to where the finger is pointing.
import { W, type Gun } from "./level";
import type { Sim } from "./sim";
import type { Paint } from "./gl";
import { MARKS } from "./marks";
import { mix3, rgb, UI } from "./palette";

/** How long a finger rests on him first, in ms, and how near to his middle it has to be. */
export const REST = 280, ON_HIM = 48;
const OUT = 106, STEP = (50 * Math.PI) / 180, SIZE = 36, LATE = 0.05;
/** A disc's own size, and the scale's: how many lines, and where they begin. */
const DISC = 29, LINES = 72, RING = 66;
const KEY = rgb(UI.ink), PAPER = rgb(UI.paper);
const KINDS: Gun[] = [1, 2, 3];
type Slot = { kind: Gun; k: number; v: number; big: number; bv: number };

export class Wheel {
  on = false;
  /** The one the finger is over, or 0. */
  pick: Gun = 0;
  /** Has it stayed open with no finger on it? Then the next tap decides. */
  left = false;
  private t = 9; private base = Math.PI / 2;
  /** How far the scale has swollen, and toward where. */
  private swell = 0; private toward = Math.PI / 2;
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
    const fits = (a: number) => [-1, 0, 1].reduce((n, i) => { const [px, py] = this.place(a, i, 1); return n + Math.max(0, 48 - px, px - (W - 48)) + Math.max(0, foot + 78 - py, py - (head - 98)); }, 0);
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
    // the scale swells to where he points, and runs round to the next one
    const i = this.on && this.pick ? this.pick - 1 : -1, to = this.base - (i - 1) * STEP;
    this.swell += (+(i >= 0) - this.swell) * (1 - Math.exp(-15 * real));
    if (i >= 0) this.toward += Math.atan2(Math.sin(to - this.toward), Math.cos(to - this.toward)) * (this.swell < 0.12 ? 1 : 1 - Math.exp(-22 * real));
    for (let n = 0; n < 4; n++) this.slots.forEach((s, i) => {
      // one after the other; going home, the last one out is the first one in
      const go = this.t > (this.on ? i : 2 - i) * LATE, to = this.on ? 1 : 0, h = real / 4;
      if (go) { s.v += ((to - s.k) * (this.on ? 300 : 420) - s.v * (this.on ? 15.5 : 34)) * h; s.k += s.v * h; }
      if (!this.on && s.k < 0.01) s.k = s.v = 0;
      s.bv += (((this.on && this.pick === s.kind ? 1 : 0) - s.big) * 520 - s.bv * 22) * h; s.big += s.bv * h;
    });
  }

  /** Each a dark disc with its silhouette in it, turned inside out when the finger is on it. One that isn't his yet is hardly there. */
  draw(p: Paint, sim: Sim) {
    if (!this.seen) return;
    const d = sim.dog, [cx, cy] = this.at, open = this.dark;
    for (let i = 0; i < LINES; i++) {
      const a = (i / LINES) * Math.PI * 2, off = Math.abs(Math.atan2(Math.sin(a - this.toward), Math.cos(a - this.toward))), near = this.swell * Math.max(0, 1 - off / 0.42) ** 1.5, r = RING - 10 * (1 - open), c = Math.cos(a), n = Math.sin(a);
      p.bar(cx + c * r, cy + n * r, cx + c * (r + 6 + 9 * near), cy + n * (r + 6 + 9 * near), 0.7 + 1.5 * near, { mix: PAPER, a: open * (0.42 + 0.58 * near) });
    }
    // the one he means last, over its neighbours
    [...this.slots.entries()].sort(([, a], [, b]) => a.big - b.big).forEach(([i, s]) => {
      if (s.k < 0.03) return;
      const has = s.kind <= d.have, [x, y] = this.place(this.base, i - 1, s.k), big = Math.max(0, Math.min(1.15, s.big)), k = Math.min(1, big), r = DISC * Math.min(1.06, 0.3 + s.k * 0.7) * (1 + 0.16 * big), a = has ? 1 : 0.42;
      // the one in his paws has a line round it
      if (s.kind === d.gun) p.round(x, y, (r + 1.7 * Math.min(1, s.k)) / 0.921, { mix: PAPER, a });
      p.round(x, y, r / 0.921, { mix: mix3(KEY, PAPER, k), a });
      // a turn and a half on the way out, on the same spring, so it swings past and back like the ring does
      const name = `gun${s.kind}`; p.mark(name, x, y, (MARKS[name].w / 128) * r * 1.62, { mix: mix3(PAPER, KEY, k), a: has ? 1 : 0.36, rot: (1 - s.k) * 3 * Math.PI });
    });
  }
}
