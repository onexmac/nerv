// The lava: two lengths of painted skin that heave to and fro one behind the other, him between them, and under them a red that gets
// darker the deeper it is. It keeps to the shaft, laps a little over the walls, and never shows under the room's own floor.
import type { Paint } from "./gl";
import { HOT, LAVA, PAPER } from "./palette";
import { WALL, W } from "./level";
import { rnd } from "./props";

/** How far over the walls it goes, how long it takes to fade there, and how deep the skin is, in units. */
const LAP = 9, SOFT = 9, SKIN = 30;
const X0 = WALL - LAP, X1 = W - WALL + LAP;
const wave = (t: number, x: number) => Math.sin(t * 1.9 + x * 0.021) * 2.2 + Math.sin(t * 1.13 - x * 0.034) * 1.4;

/** One length of skin, slid along by `sway` and cut at the walls, where it fades; nothing of it under `foot`. */
function skin(p: Paint, key: string, y: number, sway: number, foot: number, t: number, look: { k?: number; a?: number; sy?: number } = {}) {
  const f = p.atlas.frames[key], long = f.w / f.s, sy = look.sy ?? 1, deep = ((f.h - f.ay) / f.s) * sy, tall = (f.h / f.s) * sy, cut = Math.min(1, (tall - Math.max(0, foot - (y - deep))) / tall);
  if (cut <= 0) return;
  const from = X0 - (W / 2 - long / 2 + sway), n = 10, L = { sy, a: look.a ?? 1, ...(look.k ? { mix: LAVA.deep, k: look.k } : null) };
  // it's a row of strips, each at its own height: that's how it heaves
  const edge = (i: number) => (i === 0 ? X0 : i === n + 1 ? X1 : X0 + SOFT + ((X1 - X0 - 2 * SOFT) * (i - 1)) / (n - 1));
  for (let i = 0; i <= n; i++) {
    const a = edge(i), b = edge(i + 1), u0 = (from + a - X0) / long, u1 = (from + b - X0) / long, h0 = wave(t, a), h1 = wave(t, b), top = y + (f.ay / f.s) * sy, low = top - tall * cut;
    p.warp(key, [u0, 0, u1, cut], [a, top + h0, b, top + h1, a, low + h0 * +(cut === 1), b, low + h1 * +(cut === 1)], { ...L, fade: i === 0 ? [0, 1] : i === n ? [1, 0] : undefined });
  }
}

/** What's behind him: the skin further off, and all that's under it. */
export function under(p: Paint, y: number, foot: number, t: number) {
  skin(p, "l.1", y + 5, Math.sin(t * 0.43 + 2) * 20, foot, t * 0.93 + 7, { k: 0.28, sy: 0.92 });
}

/** What's in front of him, from its skin down to the floor. */
export function over(p: Paint, y: number, foot: number, t: number, low: number) {
  const to = Math.max(foot, low), top = y - SKIN * 0.55;
  if (top > to) {
    p.slab([X0 + SOFT, top, X1 - SOFT, top, X0 + SOFT, to, X1 - SOFT, to], { mix: LAVA.body });
    for (const [a, b, fade] of [[X0, X0 + SOFT, [0, 1]], [X1 - SOFT, X1, [1, 0]]] as const) p.slab([a, top, b, top, a, to, b, to], { mix: LAVA.body, fade: [...fade] });
    // it's hotter near its skin, and what hangs from it runs down into the dark
    p.slab([X0 + SOFT, top, X1 - SOFT, top, X0 + SOFT, Math.max(to, top - 190), X1 - SOFT, Math.max(to, top - 190)], { mix: LAVA.warm, down: [0.95, top - 190 < to ? 1 - (top - to) / 190 : 0] });
    skin(p, "l.0", y - 34, Math.sin(t * 0.21 + 1) * 23, foot, t * 0.5 + 3, { k: 0.72, a: 0.8, sy: 3.1 });
    skin(p, "l.1", y - 12, Math.sin(t * 0.29 + 4) * 22, foot, t * 0.7 + 9, { k: 0.34, sy: 1.9 });
  }
  // three bubbles at a time: each swells, bursts, and the next comes up somewhere else; now and then it's a tongue of it
  for (let i = 0; i < 3; i++) {
    const long = 1.5 + i * 0.32, n = Math.floor(t / long + i * 0.4), u = (t / long + i * 0.4) % 1, x = 62 + rnd(n * 3 + i * 17) * (W - 124), h = y + wave(t, x) - 5, s = 0.62 + rnd(n + i) * 0.4;
    if (h - 12 < foot) continue;
    if (rnd(n * 5 + i) > 0.72) { const g = Math.sin(Math.min(1, u * 1.6) * Math.PI); if (g > 0.05) p.put("x.lick", x, h, { sx: s * (1.1 - 0.25 * g), sy: s * 1.1 * g }); }
    else if (u < 0.62) { const g = Math.min(1, u / 0.5) ** 0.7; p.put("x.bub0", x, h, { sx: s * g, sy: s * g * (0.8 + 0.2 * Math.sin(u * 40) * u) }); }
    else if (u < 0.8) { const g = (u - 0.62) / 0.18; p.put("x.bub1", x, h, { sx: s * (0.9 + 0.35 * g), sy: s * (1.15 - 0.5 * g) }); }
  }
  skin(p, "l.0", y - 2, Math.sin(t * 0.37) * 21, foot, t);
}

/** Its light, on everything over it; and at the foot of the picture while it's still out of sight: that's how he knows. */
export function glow(p: Paint, y: number, foot: number, t: number, cam: number) {
  const beat = 0.9 + 0.1 * Math.sin(t * 5.3) * Math.sin(t * 3.1);
  if (y > cam - 20) { p.air(y - 10, y + 150, HOT, 0.42 * beat, 0, 1); if (y > foot) p.air(Math.max(foot, y - 90), y - 10, HOT, 0, 0.42 * beat, 1); return; }
  const near = Math.max(0, 1 - (cam - y) / 420);
  if (near > 0) { p.air(cam - 12, cam + 40 + 120 * near, HOT, (0.2 + 0.5 * near) * beat, 0, 1); p.air(cam - 12, cam + 14 + 16 * near, PAPER, 0.16 * near * beat, 0, 1); }
}
