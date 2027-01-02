// The dust of the last blow, live. The film ends in a cloud; this is that same cloud going on in the game, over the film's last pictures and then over
// play itself: banks of it, cut out of the film's own painting, part from the top down and thin out while he is already on his feet and anyone's to sling.
// Marcos (1 Jan): "Remember to add the dust in game dissipating after the animation ends". It never takes a touch, and it is gone for good.
import { el } from "./card";
import { DUST, ink, INK } from "./palette";

/** `url`: the banks on one sheet; `at`: where each is on it, x, y, wide, high. */
export type Banks = { url: string; at: Record<string, [number, number, number, number]> };
/** One bank: which, where its top left is (parts of the screen's width and height) and how wide (parts of the width); the way it goes, in screen widths; from when to when it thins, and how much of it is left once the cloud has parted. */
type Bank = { k: string; x: number; y: number; w: number; dx: number; dy: number; from: number; to: number; keep?: number; flip?: boolean };
const BANKS: Bank[] = [
  { k: "c", x: -0.3, y: -0.1, w: 1.5, dx: 0.6, dy: -0.5, from: 0, to: 2 },
  { k: "c", x: -0.25, y: 0.07, w: 1.5, dx: -0.7, dy: -0.34, from: 0.05, to: 2.6, flip: true },
  { k: "a", x: -0.2, y: 0.2, w: 1.55, dx: 0.72, dy: -0.2, from: 0.1, to: 3.6 },
  { k: "a", x: -0.35, y: 0.37, w: 1.6, dx: -0.74, dy: -0.02, from: 0.1, to: 4.4, flip: true },
  { k: "b", x: -0.3, y: 0.56, w: 1.6, dx: 0.66, dy: 0.06, from: 0.15, to: 5.2 },
  { k: "b", x: -0.4, y: 0.7, w: 1.7, dx: -0.8, dy: 0.1, from: 0.15, to: 5.8, flip: true },
  { k: "d", x: -0.25, y: 0.83, w: 1.6, dx: 0.4, dy: 0.16, from: 0.25, to: 6.4 },
  // these stay low, to both sides of him, and roll off while he's already at it
  { k: "b", x: 0.22, y: 0.66, w: 1.15, dx: 0.2, dy: 0.04, from: 0.4, to: 5.6, keep: 0.85 },
  { k: "d", x: 0.3, y: 0.84, w: 0.95, dx: 0.12, dy: 0.04, from: 0.9, to: 6.4, keep: 0.9, flip: true },
  { k: "b", x: -0.72, y: 0.72, w: 1, dx: -0.1, dy: 0.05, from: 0.6, to: 6, keep: 0.85, flip: true },
];
/** All of it gone, this long after it began. */
const LONG = 6.4;
const soft = (v: number) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };

/** Where it comes apart: soft holes, drawn once. */
const holes = () => {
  const n = 160, c = document.createElement("canvas"), x = c.getContext("2d")!, at = (i: number) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  c.width = c.height = n;
  for (let i = 0; i < 46; i++) {
    const r = 9 + at(i) * 26, px = at(i + 50) * n, py = at(i + 100) * n, g = x.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, ink(INK, 0.75)); g.addColorStop(0.5, ink(INK, 0.5)); g.addColorStop(1, ink(INK, 0));
    x.setTransform(1.5, 0, 0, 0.8, px, py); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2);
  }
  return c;
};

export class Dust {
  readonly el = el("canvas", "td-dust") as HTMLCanvasElement;
  private img: HTMLImageElement | null = null; private gaps: HTMLCanvasElement | null = null;
  /** Since the cloud was whole; and how much of it has come, so that it never starts at once. */
  t = 0; private k = 0; on = false; private foot = 0;
  constructor(private banks: Banks | undefined) {
    this.el.hidden = true;
    if (banks) { const i = new Image(); i.onload = () => { this.img = i; }; i.src = banks.url; }
  }
  /** It's up, as it is `t` seconds after the cloud was whole. `cam`: where the game's picture stands. */
  start(t: number, cam: number) { if (!this.img || this.on) return; this.on = true; this.t = t; this.k = 0; this.foot = cam; this.el.hidden = false; this.gaps ??= holes(); }
  stop() { if (!this.on) return; this.on = false; this.el.hidden = true; this.el.width = this.el.height = 1; }
  /** `film`: the film's own time since the cloud was whole, as long as it runs. `unit`: how many of the page's pixels one of the game's is. */
  step(real: number, wide: number, high: number, cam: number, unit: number, film?: number) {
    if (!this.on || !this.img || !this.banks) return;
    this.t = film ?? this.t + real; this.k = Math.min(1, this.k + real / 0.16);
    if (this.t > LONG) return this.stop();
    const s = Math.min(2, window.devicePixelRatio || 1), W = Math.round(wide * s), H = Math.round(high * s), c = this.el, x = c.getContext("2d")!, t = Math.max(0, this.t);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.clearRect(0, 0, W, H);
    // it hangs in the tower: as he climbs, it stays below
    const up = (cam - this.foot) * unit * s;
    // what is between the banks: whole at first, soon only a haze at the foot
    const all = 1 - soft(t / 0.5), low = 1 - soft((t - 0.3) / 5.6), air = x.createLinearGradient(0, up, 0, H + up);
    air.addColorStop(0, ink(DUST[0], all)); air.addColorStop(0.55, ink(DUST[1], Math.max(all, low * 0.14))); air.addColorStop(1, ink(DUST[2], Math.max(all, low * 0.42)));
    x.fillStyle = air; x.fillRect(0, 0, W, H);
    // pushed apart hard, and slower and slower: the blow's own air
    const gone = 1 - Math.exp(-t * 1.15), wide2 = 1 + 0.22 * gone;
    for (const b of BANKS) {
      const a = (1 - (1 - (b.keep ?? 0.58)) * soft((t - b.from) / 0.8)) * (1 - soft((t - b.from - 0.5) / (b.to - b.from - 0.5))); if (a <= 0) continue;
      const [sx, sy, sw, sh] = this.banks.at[b.k], w = b.w * W * wide2, h = (w * sh) / sw, px = (b.x + b.dx * gone) * W - (w - b.w * W) / 2, py = b.y * H + b.dy * gone * W - (h - h / wide2) / 2 + up;
      if (py > H) continue;
      x.globalAlpha = a; x.setTransform(b.flip ? -1 : 1, 0, 0, 1, b.flip ? px + w : px, py); x.drawImage(this.img, sx, sy, sw, sh, 0, 0, w, h);
    }
    // and it doesn't only fade, it comes apart
    const torn = soft((t - 1.5) / 4.6); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "destination-out";
    if (torn > 0) for (const [n, v] of [[1.9, 0.05], [1.2, -0.07]] as const) { x.globalAlpha = torn * 0.8; const w = W * n, off = (((t * v * W) % w) + w) % w; for (let i = -1; i < 2; i++) for (let y = 0; y * w < H + w; y++) x.drawImage(this.gaps!, off + i * w, y * w - w * 0.3 + up * 0.5, w, w); }
    c.style.opacity = String(this.k);
  }
}
