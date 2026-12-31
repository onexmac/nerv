// The rooms' own things, painted: spring walls, chains, live floors, swap blocks, fireballs, and the ovens at a door.
// Each is a whole drawing, moved and lit here, never redrawn.
import { RING, ZAP, type Chain, type Fire, type Spring, type Swap, type Zap } from "./level";
import { BLAZE, GUARD, SWING, type Sim } from "./sim";
import type { Paint } from "./gl";
import { ARC, FIRE, HOT, LAMPS, PAPER, SOOT, SPRING } from "./palette";

export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// The cushion was drawn long, with its straps at even steps: its left end, one stretch from strap to strap, and its
// right end, as shares of the drawing and in units. A wall of any length is both ends and as many stretches as fit.
const END: [number, number, number] = [0, 0.1817, 55.2], STEP: [number, number, number] = [0.1817, 0.3085, 38.5], TAIL: [number, number, number] = [0.8326, 1, 49.5];
/** How far the cushion stands out of the wall, and how deep its rail is let into it. */
export const PROUD = 8;
const DEEP = 13.4;
export function cushion(p: Paint, q: Spring, off: (y: number) => number, lit: (y: number) => number, hit: number) {
  const out = q.on === "left" ? 1 : -1, len = q.len + 8, n = Math.max(0, Math.round((len - END[2] - TAIL[2]) / STEP[2])), k = len / (END[2] + TAIL[2] + n * STEP[2]);
  for (let i = 0; i < q.len / 70; i++) p.round(q.x + out * 6, q.y + 35 + i * 70, 44, { tint: SPRING, add: 1, a: 0.16 + 0.4 * hit }, true);
  // it runs from its head down, so on both walls the light falls on it from the shaft
  let y = q.y + q.len + 4;
  for (const [u0, u1, l] of [END, ...Array<typeof STEP>(n).fill(STEP), TAIL]) {
    const cuts = hit ? Math.ceil((l * k) / 6) : 1;
    for (let c = 0; c < cuts; c++) {
      const a = y - (l * k * c) / cuts, b = y - (l * k * (c + 1)) / cuts, x = (at: number) => q.x + out * off(at), foot = q.x - out * DEEP;
      p.warp("p.band", [u0 + ((u1 - u0) * c) / cuts, 0, u0 + ((u1 - u0) * (c + 1)) / cuts, 1], [x(a), a, x(b), b, foot, a, foot, b], { mix: PAPER, k: 0.5 * lit((a + b) / 2) });
    }
    y -= l * k;
  }
}

/** A chain, link by link, and the wrapped grip at its end: pale, like everything he can hold. */
export function chain(p: Paint, c: Chain, th: number) {
  const ux = Math.sin(th), uy = -Math.cos(th), from = 8, n = Math.max(1, Math.round((c.len - from) / 14)), step = (c.len - from) / n;
  p.put("p.bracket", c.x, c.y + RING + 2);
  for (const face of [0, 1]) for (let i = 0; i <= n; i++) if (i % 2 === face) { const l = from + i * step; p.put(face ? "p.link" : "p.edge", c.x + ux * l, c.y + uy * l, { rot: th }); }
  p.put("p.grip", c.x + ux * (c.len - 1), c.y + uy * (c.len - 1), { rot: th });
}
/** The light on a grip nobody holds. */
export const beckon = (p: Paint, x: number, y: number, t: number) => p.round(x, y, 34 + Math.sin(t * 2.4) * 3, { tint: PAPER, add: 1, a: 0.3 }, true);

/** Electrodes: dead, crackling, or alive. An arc jumps from knob to knob, never twice the same way, now and then over two or three.
 *  The plate lies under his feet; the sparks go over them, or his coat would hide the warning. */
export function zap(p: Paint, z: Zap, on: number, t: number, i: number, over: boolean) {
  const live = on === 1, q = Math.floor(t * (live ? 28 : 18)) + i * 131, spark = live || (on > 0 && rnd(q) > 0.2), knob = (k: number): [number, number] => [z.x + (k - 3) * ((z.w * 0.865) / 6), z.y + 8.5];
  if (!over) {
    if (on) p.round(z.x, z.y + 5, live ? 70 + rnd(q) * 12 : 58, { tint: ARC, add: 1, a: live ? 0.95 : spark ? 0.75 : 0.3 }, true);
    p.put(spark ? "p.zap1" : "p.zap0", z.x, z.y, { sx: ZAP, sy: ZAP });
  }
  if (!spark || !over) return;
  const arc = (a: number, b: number, high: number, n: number, w: number) => {
    let [x, y] = knob(a); const [x0, y0] = [x, y], [x1] = knob(b), N = 3 + (b - a) * 2;
    for (let s = 1; s <= N; s++) {
      const u = s / N, nx = x0 + (x1 - x0) * u + (s < N ? (rnd(n + s) - 0.5) * 5 : 0), ny = s < N ? y0 + Math.sin(u * Math.PI) * high + (rnd(n + s * 3) - 0.4) * 5 : y0;
      p.bar(x, y, nx, ny, w * 2.6, { mix: ARC, a: 0.45 }); p.bar(x, y, nx, ny, w, { mix: PAPER });
      x = nx; y = ny;
    }
    for (const k of [a, b]) p.round(...knob(k), 7, { tint: PAPER, add: 1, a: 0.9 }, true);
  };
  for (let k = 0; k < 6; k++) if (rnd(q + k * 5) > (live ? 0.3 : 0.5)) arc(k, k + 1, 2 + rnd(q + k) * 4, q + k * 11, live ? 1.5 : 1.2);
  if (live) { const a = Math.floor(rnd(q + 3) * 4), b = Math.min(6, a + 2 + Math.floor(rnd(q + 4) * 2)); arc(a, b, 12 + rnd(q + 6) * 9, q + 77, 1.7); }
}

/** A swap block: there, or only its frame. While he aims, the frames glow: they're next. */
export function swap(p: Paint, q: Swap, there: boolean, since: number, next: number, t: number) {
  const key = `p.swap${q.kind ? "B" : "A"}${there ? 1 : 0}`, c = LAMPS[q.kind], pop = there ? 1 + 0.16 * Math.exp(-since * 9) * Math.cos(since * 30) : 1;
  if (there) p.round(q.x, q.y, 46, { tint: c, add: 1, a: 0.24 + 0.5 * Math.exp(-since * 6) }, true);
  p.put(key, q.x, q.y, { sx: pop, sy: pop, a: there ? 1 : 0.72 });
  if (!there && next > 0) p.round(q.x, q.y, 30, { tint: c, add: 1, a: next * (0.5 + 0.2 * Math.sin(t * 9)) }, true);
}

/** A rolling fireball and the fire it leaves behind it, so it's plain which way it goes. */
export function fire(p: Paint, sim: Sim, q: Fire, i: number, t: number) {
  for (let k = 7; k > 1; k--) { const [x, y] = sim.fireAt(i, t - k * 0.06); p.put(k > 4 ? "x.puff1" : "x.puff0", x, y + k * 1.6, { sx: 0.2 + k * 0.028, sy: 0.2 + k * 0.028, rot: k * 2 + i, mix: SOOT, k: 0.8, a: 0.42 * (1 - k / 8) }); }
  for (let k = 9; k > 0; k--) { const [x, y] = sim.fireAt(i, t - k * 0.034), a = 1 - k / 10; p.round(x + Math.sin(t * 21 + k * 2) * 1.6, y + k * 0.5, 8 + 15 * a, { tint: k > 5 ? HOT : FIRE, add: 1, a: 0.55 * a }, true); }
  const [x, y] = sim.fireAt(i, t);
  p.round(x, y, 38 + Math.sin(t * 17 + i) * 2, { tint: HOT, add: 1, a: 0.7 }, true);
  p.put("f.plasma", x, y, { rot: -q.way * t * 8, sx: (BLAZE / 13) * 1.02, sy: (BLAZE / 13) * 1.02 });
}

// Where the plate over an oven's door is in each of its drawings, from the middle of it, and how it's turned: its lamps are on it.
const PLATE: [x: number, y: number, rot: number][] = [[0, 12.4, 0], [1.4, 13.6, 0], [0, 19.6, 0], [0, 19.4, -0.16]];
/** Three ovens hand in hand. `hurt` is how long ago each was hit. */
export function door(p: Paint, sim: Sim, i: number, hurt: number[], t: number) {
  const o = sim.L.doors[i], s = sim.doors[i], mark = sim.aim.on ? sim.mark(sim.aim.dx, sim.aim.dy) : null;
  for (let k = 0; k < 3; k++) {
    const x = GUARD(k), laugh = s.laugh > 0, aimed = !!mark && mark[0] === i && mark[1] === k;
    const f = s.hit[k] ? (hurt[k] < 0.2 ? 4 : 5) : laugh ? 3 : aimed ? 2 : Math.floor(t / 0.7 + k * 1.3) % 4 === 3 ? 1 : 0;
    const y = o.y + (laugh && !s.hit[k] ? Math.abs(Math.sin(t * 15 + k)) * 3.5 : Math.sin(t * 2 + k) * 0.7), sq = f === 4 ? 1 - 0.14 * Math.exp(-hurt[k] * 14) : 1;
    p.put(`f.guard${f}`, x, y, { rim: 0.6, sy: sq, sx: 2 - sq });
    if (f > 3) continue;
    const [px, py, rot] = PLATE[f], n = o.order[k];
    for (let j = 0; j < n; j++) { const a = (j - (n - 1) / 2) * 9.4, lx = x + px + a * Math.cos(rot), ly = y + py + a * Math.sin(rot); p.put("p.lamp", lx, ly, { sx: 0.84, sy: 0.84 }); p.round(lx, ly, 12, { tint: FIRE, add: 1, a: 0.55 }, true); }
  }
}
/** Where his paws are on it. */
export const paws = (sim: Sim, i: number) => sim.hook(i, SWING.paws);
