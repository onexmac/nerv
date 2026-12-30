// The foot of the screen, in pixels: an iron box with his three biscuits in it, and, once he has a gun, that gun and what's in it.
// The gun's half slides out of the biscuits' half when there is one.
import type { Paint } from "./gl";
import { bend } from "./pix";
import { clear, FIRE, INK, PAPER, PIX, type RGB } from "./palette";

const C = Object.fromEntries(Object.entries(PIX).map(([k, c]) => [k, clear(c)])) as Record<string, RGB>;
/** From the frame's edges, and as high as the bench's key. */
export const HUD = { edge: 4, high: 22 };
const BONES = 55, GUN = 47;

/** An iron plate, its foot's left corner at x, y: lit along its top, dark along its foot, a line of ink round it. */
export function plate(p: Paint, x: number, y: number, w: number, h: number, r: number, face: [top: string, body: string, foot: string] = ["m", "i", "d"]) {
  const u = p.px, b = bend(r), inset = (j: number) => (j < r ? b[j] : j >= h - r ? b[h - 1 - j] : 0);
  // j counts down from the top
  for (let j = 0; j < h; j++) { const i = inset(j); p.block(x + i * u, y + (h - 1 - j) * u, w - 2 * i, 1, { mix: INK }); }
  for (let j = 1; j < h - 1; j++) { const i = inset(j) + 1; p.block(x + i * u, y + (h - 1 - j) * u, w - 2 * i, 1, { mix: C[j === 1 ? face[0] : j >= h - 3 ? face[2] : face[1]] }); }
}

export class Hud {
  /** How far out the gun's half is, and how fast it goes. */
  private out = 0; private v = 0;
  /** Its corner, in pixels: the frame's own, drawn inward (harmonics). */
  round = 8;
  step(real: number, gun: number) { for (let n = 0; n < 4; n++) { const h = real / 4; this.v += (((gun ? 1 : 0) - this.out) * 340 - this.v * 27) * h; this.out += this.v * h; } }

  /** `show`: how much of it is up, 0 to 1. `bones` and `shells` run from 1, there, to 0, gone. `load`: how much of the one round is back. */
  draw(p: Paint, foot: number, show: number, bones: number[], gun: 0 | 1 | 2 | 3, shells: number[], load: number, t: number) {
    const u = p.px, y = foot + Math.round(HUD.edge - (1 - show) * (HUD.edge + HUD.high + 4)) * u, x = HUD.edge * u, wide = Math.max(0, Math.round(GUN * this.out)), H = HUD.high, at = (i: number, j: number, w: number, h: number, c: RGB, a = 1) => p.block(x + i * u, y + j * u, w, h, { mix: c, a });
    plate(p, x, y, BONES + wide, H, this.round);
    // a well for each half, fifteen high, on a foot a pixel deeper than its top
    const well = (i: number, w: number) => { if (w < 6) return; at(i + 1, 4, w - 2, H - 7, C.k); at(i, 5, w, H - 9, C.k); at(i + 1, 4, w - 2, 1, C.d); at(i + 1, H - 4, w - 2, 1, INK); };
    well(3, BONES - 6);
    bones.forEach((v, i) => {
      const X = x + (11 + i * 16) * u, Y = y + 11 * u;
      p.pix("bone", X, Y, { mix: C.d });
      // one gone: white for a blink, and up out of its place
      if (v > 0.03) p.pix("bone", X, Y + Math.round((1 - v) * 5) * u, v > 0.97 ? {} : { mix: PAPER, a: v > 0.5 ? 1 : v * 2 });
    });
    if (wide < 14) return;
    well(BONES - 1, wide - 2);
    // two screws where the halves meet
    for (const j of [5, H - 5]) at(BONES - 2, j, 1, 1, C.l);
    if (!gun || wide < GUN - 6) return;
    // the gun on a tile lit as its lamp in the wheel is, and out while it's empty
    const lit = shells.some((v) => v > 0.5), [a, b, c] = lit ? [C.h, C.y, C.o] : [C.l, C.m, C.i];
    at(BONES, 5, 29, 13, b); at(BONES + 1, 4, 27, 15, b); at(BONES + 1, 18, 27, 1, a); at(BONES + 1, 4, 27, 2, c); at(BONES, 5, 29, 1, c);
    p.pix(`gun${gun}`, x + (BONES + 14) * u, y + 10 * u, { mix: lit ? C.n : C.d, a: 0.7 }); p.pix(`gun${gun}`, x + (BONES + 14) * u, y + 11 * u);
    const X = BONES + 32;
    if (gun === 1) shells.forEach((v, i) => { const sx = x + (X + 2 + i * 6) * u, sy = y + 11 * u; at(X + i * 6, 8, 4, 8, C.d); if (v > 0.03) p.pix("shell", sx, sy + Math.round((1 - v) * 4) * u, v > 0.97 ? {} : { mix: PAPER, a: v }); });
    else {
      // the other two have one round, and it comes back a light at a time
      const N = 5, lit = Math.floor(load * N + 0.001);
      for (let i = 0; i < N; i++) { const on = i < lit; at(X, 6 + i * 2, 9, 1, on ? (load >= 1 ? C.h : C.y) : C.d); at(X, 7 + i * 2, 9, 1, on ? (load >= 1 ? C.y : C.o) : INK); }
      if (load < 1 && lit < N && Math.floor(t * 8) % 2) at(X, 6 + lit * 2, 9, 1, C.o);
    }
    if (load >= 1 && gun > 1) p.round(x + (X + 4) * u, y + 11 * u, 22, { tint: FIRE, add: 1, a: 0.28 }, true);
  }
}
