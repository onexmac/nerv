// The foot of the screen, in pixels: an iron box with his three biscuits in it, and, once he has a gun, that gun in a frame of its
// own and what's in it beside it. The gun's part slides out from behind the biscuits when there is one.
import type { Paint } from "./gl";
import { bend } from "./pix";
import { clear, INK, PAPER, PIX, type RGB } from "./palette";

const C = Object.fromEntries(Object.entries(PIX).map(([k, c]) => [k, clear(c)])) as Record<string, RGB>;
/** From the frame's edges, and as high as the bench's key. */
export const HUD = { edge: 4, high: 18 };
const BONES = 47, FRAME = 32, ROUNDS = 16;

/** An iron plate, its foot's left corner at x, y: lit along its top, dark along its foot, a line of ink round it. */
export function plate(p: Paint, x: number, y: number, w: number, h: number, r: number, face: [top: string, body: string, foot: string] = ["m", "i", "d"]) {
  const u = p.px, b = bend(r), inset = (j: number) => (j < r ? b[j] : j >= h - r ? b[h - 1 - j] : 0);
  // j counts down from the top
  for (let j = 0; j < h; j++) { const i = inset(j); p.block(x + i * u, y + (h - 1 - j) * u, w - 2 * i, 1, { mix: INK }); }
  for (let j = 1; j < h - 1; j++) { const i = inset(j) + 1; p.block(x + i * u, y + (h - 1 - j) * u, w - 2 * i, 1, { mix: C[j === 1 ? face[0] : j >= h - 3 ? face[2] : face[1]] }); }
}

export class Hud {
  /** How far out the gun's part is, and how fast it goes. */
  private out = 0; private v = 0;
  /** Its corner, in pixels: the frame's own, drawn inward (harmonics). */
  round = 5;
  step(real: number, gun: number) { for (let n = 0; n < 4; n++) { const h = real / 4; this.v += (((gun ? 1 : 0) - this.out) * 340 - this.v * 27) * h; this.out += this.v * h; } }

  /** `show`: how much of it is up, 0 to 1. `bones` and `shells` run from 1, there, to 0, gone. `load`: how much of the one round is back. */
  draw(p: Paint, show: number, bones: number[], gun: 0 | 1 | 2 | 3, shells: number[], load: number, t: number) {
    const u = p.px, H = HUD.high, y = p.foot + Math.round(HUD.edge - (1 - show) * (HUD.edge + H + 4)) * u, x = HUD.edge * u, at = (i: number, j: number, w: number, h: number, c: RGB) => p.block(x + i * u, y + j * u, w, h, { mix: c });
    // a well, eleven high, on a foot a pixel deeper than the plate's top
    const well = (i: number, w: number) => { at(i + 1, 4, w - 2, H - 7, C.k); at(i, 5, w, H - 9, C.k); };
    const far = Math.round((FRAME - 2 + ROUNDS) * this.out);
    if (far > 2) {
      const F = BONES + far - ROUNDS - FRAME;
      plate(p, x + (F + FRAME - 8) * u, y, ROUNDS + 8, H, this.round);
      well(F + FRAME - 1, ROUNDS - 2);
      const X = F + FRAME + 1;
      if (gun === 1) shells.forEach((v, i) => { at(X + i * 6, 5, 5, 9, C.d); if (v > 0.5) p.pix("shell", x + (X + 2 + i * 6) * u, y + 9 * u); else if (v > 0.06) p.pix("shell", x + (X + 2 + i * 6) * u, y + (9 + Math.round((1 - v) * 5)) * u, { mix: PAPER }); });
      else if (gun) {
        // the other two have one round, and it comes back a block at a time
        const N = 3, lit = Math.floor(load * N + 0.001);
        for (let i = 0; i < N; i++) { const on = i < lit || (load < 1 && i === lit && Math.floor(t * 8) % 2 > 0), full = load >= 1; at(X, 6 + i * 3, 11, 2, on ? (full ? C.y : C.o) : C.d); if (on) at(X, 7 + i * 3, 11, 1, full ? C.h : C.y); }
      }
      // the gun's own frame, a pixel taller than the rest, its tile lit as its lamp in the wheel is, and out while it's empty
      const lit = shells.some((v) => v > 0.5), [a, b, c] = lit ? [C.w, C.h, C.y] : [C.l, C.m, C.i];
      at(F + 1, -1, FRAME - 2, H + 2, INK); at(F, 0, FRAME, H, INK); at(F + 1, 1, FRAME - 2, H - 2, b); at(F + 2, 0, FRAME - 4, H, b); at(F + 2, H - 1, FRAME - 4, 1, a); at(F + 1, H - 2, FRAME - 2, 1, a); at(F + 1, 1, FRAME - 2, 4, c); at(F + 2, 0, FRAME - 4, 1, c);
      if (gun) p.pix(`gun${gun}`, x + (F + 16) * u, y + 9 * u);
    }
    plate(p, x, y, BONES, H, this.round); well(3, BONES - 6);
    bones.forEach((v, i) => {
      const X = x + (10 + i * 13) * u, Y = y + 9 * u;
      // one gone: white for a blink, and up out of its place
      p.pix("bone", X, Y, v > 0.97 ? {} : { mix: C.d }); if (v <= 0.97 && v > 0.06) p.pix("bone", X, Y + Math.round((1 - v) * 6) * u, { mix: PAPER });
    });
  }
}
