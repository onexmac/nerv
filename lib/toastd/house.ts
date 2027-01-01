// What the lessons are built with: live current, the cells a port lives off and the wire between them, the port
// itself, a gun waiting for him, and the sniper's lens and its shot. Whole drawings, moved and lit here, never redrawn.
import { PORT, W, WALL, type Beam, type Cell, type Gate, type Gun } from "./level";
import { ALONE } from "./guns";
import { BEAM, type Sim } from "./sim";
import type { Paint } from "./gl";
import { ARC, FIRE, INK, LIGHT, PAPER } from "./palette";
import type { Flare } from "./flare";
import { rnd } from "./props";

const span = (p: Paint, key: string) => { const f = p.atlas.frames[key]; return { w: f.w / f.s, h: f.h / f.s }; };
/** A jagged line that is never the same twice. */
function bolt(p: Paint, x0: number, y0: number, x1: number, y1: number, wild: number, n: number, w: number) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / l, uy = (y1 - y0) / l, N = Math.max(2, Math.round(l / 15));
  let x = x0, y = y0;
  for (let s = 1; s <= N; s++) {
    const u = s / N, off = s < N ? (rnd(n + s * 1.7) - 0.5) * wild : 0, nx = x0 + (x1 - x0) * u - uy * off, ny = y0 + (y1 - y0) * u + ux * off;
    p.bar(x, y, nx, ny, w * 2.8, { mix: ARC, a: 0.5 }); p.bar(x, y, nx, ny, w, { mix: PAPER });
    x = nx; y = ny;
  }
}
/** Live current between two plates: on, crackling, or quiet, when only a row of dots shows where it will be. */
export function beam(p: Paint, b: Beam, on: number, t: number, i: number) {
  const q = Math.floor(t * 26) + i * 97, live = on === 1, spark = live || (on > 0 && rnd(q) > 0.3), l = Math.hypot(b.tx - b.x, b.ty - b.y), r = Math.atan2(b.ty - b.y, b.tx - b.x), ux = Math.cos(r), uy = Math.sin(r);
  if (live) {
    // dark under it, so that it reads on a bright sky as well
    p.bar(b.x, b.y, b.tx, b.ty, BEAM.half * 4.2, { mix: INK, a: 0.3 });
    p.bar(b.x, b.y, b.tx, b.ty, BEAM.half * 2.3, { mix: ARC, a: 0.55 }); p.bar(b.x, b.y, b.tx, b.ty, 2.6, { mix: PAPER, a: 0.9 });
    for (let k = 0; k < 2; k++) bolt(p, b.x + ux * 5, b.y + uy * 5, b.tx - ux * 5, b.ty - uy * 5, 17, q * 3 + k * 41, 1.5);
    for (let s = 24; s < l; s += 48) p.round(b.x + ux * s, b.y + uy * s, 40 + rnd(q + s) * 8, { tint: ARC, add: 1, a: 0.4 }, true);
  } else {
    for (let s = 14; s < l - 8; s += 12) p.round(b.x + ux * s, b.y + uy * s, 1.6, { mix: INK, a: 0.4 });
    if (spark) for (const [x, y, k] of [[b.x, b.y, 1], [b.tx, b.ty, -1]]) { const far = 14 + rnd(q + k) * 26; bolt(p, x + ux * 5 * k, y + uy * 5 * k, x + ux * k * far, y + uy * k * far, 13, q + k * 7, 1.2); }
  }
  const s = 0.42;
  for (const [x, y, a] of [[b.x, b.y, r - Math.PI / 2], [b.tx, b.ty, r + Math.PI / 2]]) {
    p.put(spark ? "p.zap1" : "p.zap0", x, y, { rot: a, sx: s, sy: s * 1.5 });
    if (on) p.round(x, y, live ? 30 : 22, { tint: ARC, add: 1, a: spark ? 0.8 : 0.3 }, true);
  }
}
/** A power cell, lit, dead, or on its way back: then a ring fills round it. */
export function cell(p: Paint, c: Cell, dead: number, t: number, i: number) {
  const s = 40 / span(p, "B.coil").h, lit = dead === 0, beat = 0.5 + 0.5 * Math.sin(t * 5 + i * 2), k = lit ? 1 + beat * 0.05 : 1;
  if (lit) { p.round(c.x, c.y, 26, { mix: INK, a: 0.35 }, true); p.round(c.x, c.y, 40 + beat * 8, { tint: ARC, add: 1, a: 0.75 }, true); }
  p.put("B.coil", c.x, c.y, { rot: c.flat ? Math.PI / 2 : 0, sx: s * k, sy: s * k, mid: true, mix: lit ? PAPER : INK, k: lit ? 0.12 + beat * 0.2 : 0.74 });
  if (!lit && dead < Infinity && c.back) {
    const full = 1 - dead / c.back, soon = dead < 1.6 && Math.floor(t * 9) % 2;
    p.ring(c.x, c.y, 23, 28.5, { mix: INK, a: 0.6 }); p.ring(c.x, c.y, 24.2, 27.3, { mix: soon ? PAPER : ARC }, Math.PI / 2 - full * Math.PI * 2, Math.PI / 2);
  }
}
/** How fast the port's question runs down the wire, and how long what holds it shut then flares. */
const ASKS = { pace: 760, tail: 74, flare: 0.75 };
/** The way its power takes: to the wall beside it, up the wall, and across to the port's frame. `ask` is how long ago the shut port
 *  asked for it: a spark runs back down the wire, and whatever feeds it lights up. */
export function wire(p: Paint, c: { x: number; y: number }, g: Gate, lit: boolean, t: number, ask = 99) {
  const left = c.x < W / 2, side = left ? WALL - 11 : W - WALL + 11, up = g.top - PORT.tall / 2, at: [number, number][] = [[c.x, c.y], [side, c.y], [side, up], [g.x + (left ? -1 : 1) * (PORT.wide / 2 + 6), up]];
  let run = 0, spark = [0, 0];
  const all = at.slice(1).reduce((s, [x, y], k) => s + Math.hypot(x - at[k][0], y - at[k][1]), 0), head = lit ? all - ask * ASKS.pace : -1e9, end = ask - all / ASKS.pace;
  for (let k = 0; k < 3; k++) {
    const [x0, y0] = at[k], [x1, y1] = at[k + 1], l = Math.hypot(x1 - x0, y1 - y0);
    for (let s = k ? 0 : 22; s < l; s += 11) {
      const x = x0 + ((x1 - x0) * s) / l, y = y0 + ((y1 - y0) * s) / l, wave = lit ? Math.max(0, 1 - Math.abs(((((run + s) / 90 - t * 1.6) % 1) + 1.5) % 1 - 0.5) * 5) : 0;
      p.round(x, y, 3.1, { mix: INK, a: 0.75 }); p.round(x, y, 1.6 + wave * 1.1, { mix: lit ? ARC : PAPER, a: lit ? 0.55 + 0.45 * wave : 0.22 });
      const u = (run + s - head) / ASKS.tail;
      if (u >= 0 && u < 1) p.round(x, y, 1.8 + 3.6 * (1 - u), { mix: PAPER, a: 1 - u });
    }
    if (head >= run && head < run + l) spark = [x0 + ((x1 - x0) * (head - run)) / l, y0 + ((y1 - y0) * (head - run)) / l];
    run += l;
  }
  if (head > 0 && head < all) { p.round(spark[0], spark[1], 30, { tint: ARC, add: 1, a: 0.95 }, true); p.round(spark[0], spark[1], 13, { tint: PAPER, add: 1, a: 0.9 }, true); }
  if (lit && end > 0 && end < ASKS.flare) for (const late of [0, 0.2]) { const u = (end - late) / (ASKS.flare - 0.2); if (u > 0 && u < 1) { const r = 20 + 46 * (1 - (1 - u) ** 3); p.round(c.x, c.y, r * 1.5, { tint: ARC, add: 1, a: 0.8 * (1 - u) }, true); p.ring(c.x, c.y, r - 1.6, r + 1.6, { mix: PAPER, a: 1 - u }); } }
}
/** The port: a wheel with a passage through it, in a frame let into the floor. `turn` is how far the wheel is round from open (a quarter
 *  is shut), `k` how open it is for its light, `busy` how much is going on in it. Open, light falls out of its mouth and draws dust up. */
export function port(p: Paint, g: Gate, turn: number, k: number, busy: number, t: number, below: boolean) {
  const { x, top, world: w } = g, mid = top - PORT.tall / 2, foot = top - PORT.tall, glow = p.light;
  // what's behind the wheel, in the hole and in the two cuts of the frame
  p.bar(x, top - 3, x, foot + 3, 21, { mix: INK });
  p.round(x, mid, 45, { mix: INK });
  if (k > 0.02) p.thread(x, top - 2, x, foot, 17, { mix: glow, tint: glow, add: 1, a: 0.8 * k, fade: [0.8, 1] }, true);
  p.put("p.wheel" + w, x, mid, { rot: turn, rim: 0.5 });
  if (k > 0.02 || busy > 0.02) {
    // its passage is lit from inside, and it's a way through: the same light, turning with it
    const a = Math.min(1, 0.55 * k + busy), sx = Math.sin(-turn) * 33, sy = Math.cos(turn) * 33;
    p.thread(x - sx, mid - sy, x + sx, mid + sy, 13, { mix: glow, tint: glow, add: 1, a, fade: [1, 1] }, true);
    p.thread(x - sx, mid - sy, x + sx, mid + sy, 3 + 5 * busy, { mix: LIGHT, a: a * 0.9, fade: [0.8, 0.8] });
  }
  p.put("p.frame" + w, x, mid, { rim: 0.4 });
  for (const q of [-1, 1]) { const lx = x + q * 58.5; if (k < 0.98) p.round(lx, mid, 7.5, { mix: INK, a: 0.72 * (1 - k) }); if (k > 0.02) p.round(lx, mid, 26, { tint: glow, add: 1, a: 0.75 * k }, true); }
  if (!below || k < 0.02) return;
  const beat = 0.5 + 0.5 * Math.sin(t * 3.4);
  p.thread(x, foot + 4, x, foot - 92 - 8 * beat, 92, { mix: glow, tint: glow, add: 1, a: 0.42 * k, fade: [1, 0] }, true);
  p.thread(x, foot + 4, x, foot - 74 - 8 * beat, 20, { mix: LIGHT, a: 0.3 * k, fade: [1, 0] });
  for (let i = 0; i < 9; i++) { const u = (t * 0.55 + i * 0.31) % 1, o = Math.sin(i * 2.4 + 1) * 30 * (1 - u); p.round(x + o, foot - 96 * (1 - u) ** 1.3, 1.7 * (0.5 + u), { mix: PAPER, a: k * 0.85 * Math.min(1, u * 4) }); }
}
/** What still holds a port shut, as lamps along the foot of its frame: one for each cell and turret, lit while it's alive. */
export function lamps(p: Paint, sim: Sim, g: Gate) {
  const all = [...g.cells.map((c) => sim.cells[c] === 0), ...g.turrets.map((u) => sim.turrets[u].hp > 0)];
  all.forEach((on, k) => { const lx = g.x + (k - (all.length - 1) / 2) * 24, y = g.top - PORT.tall + 13; p.put("p.lamp", lx, y, { sx: 1.35, sy: 1.35, mix: INK, k: on ? 0 : 0.78 }); if (on) p.round(lx, y, 21, { tint: FIRE, add: 1, a: 0.7 }, true); });
}
/** A gun that waits for him, in its own light. */
export function gift(p: Paint, kind: Gun, x: number, y: number, t: number, k = 1) {
  if (k > 0) { p.round(x, y, 74 + Math.sin(t * 2.2) * 5, { tint: FIRE, add: 1, a: 0.6 * k }, true); p.round(x, y, 38, { tint: PAPER, add: 1, a: 0.55 * k }, true); }
  for (let i = 0; i < 5; i++) { const u = (t * 0.45 + i / 5) % 1; p.round(x + Math.sin(i * 2.4 + t * 0.6) * (16 + i * 5), y - 26 + u * 62, 1.5, { mix: PAPER, a: k * Math.sin(u * Math.PI) }); }
  p.put("d." + ALONE[kind], x, y + Math.sin(t * 2.2) * 3.5 * k, { rot: (0.16 + Math.sin(t * 1.3) * 0.06) * k, rim: 0.6 });
}

/** The sniper's glass: how big it is, how much bigger things are in it, and how far over the finger it stays. */
export const LENS = { r: 64, zoom: 2.1, over: 108 };
/** Its frame and its cross, `k` open. With something to hit the corners close on it. */
export function lens(p: Paint, f: Flare, x: number, y: number, k: number, mark: { x: number; y: number } | null, at: { x: number; y: number }) {
  // its rim, a slim ring with a shade round it, and a cross that thins out before the middle
  const r = LENS.r * k; if (r < 6) return;
  p.hoop(x, y, r + 2, 16, { mix: INK, a: 0.6 }, 0, Math.PI * 2, true);
  p.hoop(x, y, r, 14, { mix: p.light, tint: p.light, add: 1, a: 0.45 }, 0, Math.PI * 2, true);
  p.hoop(x, y, r, 3, { mix: LIGHT });
  for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.thread(x + ux * r, y + uy * r, x + ux * r * 0.3, y + uy * r * 0.3, 1.8, { mix: LIGHT, fade: [1, 0.15] });
  p.gem(x, y, 2.4, { mix: LIGHT });
  if (!mark) return;
  const mx = x + (mark.x - at.x) * LENS.zoom, my = y + (mark.y - at.y) * LENS.zoom;
  if (Math.hypot(mx - x, my - y) < r - 24) f.mark(p, mx, my, true, 1.9);
}
/** Anti-matter: a hole torn in the light, from the barrel to whatever the cross was on. It closes on itself, and what it
 *  tore loose is drawn into it. */
export function ray(p: Paint, q: { x: number; y: number; tx: number; ty: number; t: number }, life: number) {
  const k = q.t / life, w = (1 - k) ** 1.6, l = Math.hypot(q.tx - q.x, q.ty - q.y) || 1, ux = (q.tx - q.x) / l, uy = (q.ty - q.y) / l, N = Math.max(3, Math.round(l / 16)), step = Math.floor(q.t * 30);
  // a stroke of ink with a white edge: never the same width twice, thin at the barrel
  const wide = (i: number) => w * (0.45 + 0.55 * Math.min(1, (i / N) * 3)) * (0.72 + rnd(i * 2.3 + step + q.x) * 0.56), off = (i: number) => (i === 0 || i === N ? 0 : (rnd(i * 5.1 + step + q.y) - 0.5) * 5 * w);
  for (const [r, L] of [[17, { mix: LIGHT, a: 0.4 }], [9.5, { mix: LIGHT }], [5.6, { mix: INK }]] as const)
    for (let i = 0; i < N; i++) {
      const a = i / N, b = (i + 1) / N, ra = wide(i) * r, rb = wide(i + 1) * r, oa = off(i), ob = off(i + 1), xa = q.x + ux * l * a - uy * oa, ya = q.y + uy * l * a + ux * oa, xb = q.x + ux * l * b - uy * ob, yb = q.y + uy * l * b + ux * ob;
      p.slab([xa - uy * ra, ya + ux * ra, xb - uy * rb, yb + ux * rb, xa + uy * ra, ya - ux * ra, xb + uy * rb, yb - ux * rb], L);
    }
  for (const [x, y, s, r] of [[q.x, q.y, 0.2, 1], [q.tx, q.ty, 0.66, -2]]) {
    const n = s * w * (1 + Math.sin(k * Math.PI) * 0.25);
    p.put("x.boom0", x, y, { rot: r * (1 + k * 3), sx: n * 1.35, sy: n * 1.35, mid: true, mix: LIGHT, k: 1 }); p.put("x.boom0", x, y, { rot: r * (1 + k * 3), sx: n, sy: n, mid: true, mix: INK, k: 1 });
  }
  for (let i = 0; i < 18; i++) {
    const s = rnd(i + q.x), o = (rnd(i * 3 + q.y) - 0.5) * 80 * Math.max(0, 1 - k * 1.7), m = i % 3 ? INK : LIGHT;
    if (i < 11) p.round(q.x + ux * s * l - uy * o, q.y + uy * s * l + ux * o, 2.4 * (1 - k), { mix: m });
    else { const a = s * Math.PI * 2, far = (26 + rnd(i) * 44) * Math.max(0, 1 - k * 1.5); p.bar(q.tx + Math.cos(a) * far, q.ty + Math.sin(a) * far, q.tx + Math.cos(a) * (far + 13 * (1 - k)), q.ty + Math.sin(a) * (far + 13 * (1 - k)), 2.4 * (1 - k), { mix: m }); }
  }
}
