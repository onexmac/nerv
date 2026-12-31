// The way from the title into the tower, one shot: a tap, the white page goes up, and the scene behind its letters is the whole picture and
// goes on. A machine falls on his chest of guns, shuts its ribs on it and is gone up the shaft with it, and as the picture flies back it becomes the
// first room, with him in it, getting up. Marcos (31 Dec): "let's make it seamless ... start with the title intro video and zoom
// out into the starting gameplay". The film's last picture is the game's own first one, so all that happens at its end is that the
// one gives way to the other. A finger ends it at any moment, and is already his.
import { el, Sprung } from "./card";
import { W } from "./level";

/** What the film's last picture shows of the tower, in its units (scripts/toastd/last.mjs takes it, and mirrored walls fill it out to 9 by 16): how wide and how high, where its foot is, and
 *  how long after he came in it is. */
export const SHOT = { w: 378, h: 672, foot: -51.19, after: 61 / 60 };
/** How long the letters' picture takes to be all of it, and how long the film's last one takes to be the game. */
const OPEN = 0.09, MELT = 0.24, STUCK = 0.9;
export type Reel = { film: Promise<string | null>; sound: Promise<ArrayBuffer | null> };
type Box = { x: number; y: number; w: number; h: number };
const mix = (a: Box, b: Box, k: number): Box => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, h: a.h + (b.h - a.h) * k });

export class Intro {
  readonly el = el("div", "td-intro");
  private v = document.createElement("video");
  /** It's running: the game stands still behind it. */
  on = false;
  /** Nothing of the game is to be seen. */
  covers = false;
  /** Since the tap, and since it gave way. */
  t = 0; private gone = 9; private still = 0; private was = -1;
  /** The game comes in as near as the film left it, and goes back to its own size. */
  private near = new Sprung(1, { stiffness: 60, damping: 15.5 }); private size = 1; private from: Box = { x: 0, y: 0, w: 0, h: 0 };
  constructor(private stage: HTMLElement, reel: Reel | undefined, private then: () => void, private hush: () => void) {
    const v = this.v; this.el.append(v); this.el.hidden = true;
    v.muted = v.playsInline = true; v.preload = "auto"; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.disablePictureInPicture = true; v.tabIndex = -1; v.setAttribute("aria-hidden", "true");
    void reel?.film.then((url) => { if (url) { v.src = url; v.load(); } });
  }
  /** How far it is, in seconds. */
  get at() { return this.v.currentTime; }
  get ready() { return !!this.v.src && this.v.readyState >= 2; }
  /** From the letters' picture, `box`, in the page's pixels. */
  play(box: Box) {
    this.on = this.covers = true; this.t = this.still = 0; this.gone = 9; this.was = -1; this.from = box; this.el.hidden = false; this.el.style.opacity = "1";
    this.v.currentTime = 0; this.v.play().catch(() => this.end());
  }
  /** Over, wherever it is: what's on the screen gives way to the game. */
  end() { if (!this.on) return; this.on = this.covers = false; this.gone = 0; this.hush(); this.then(); }
  /** `cam`: the game's foot; `unit`: how many of the page's pixels one of its own is. */
  step(real: number, wide: number, high: number, cam: number, unit: number) {
    if (!this.on && this.gone > MELT && this.near.x === 1) return;
    // as near as it has to be for the last picture to fill the screen, and the same for the game behind it
    const s = Math.max(1, high / (SHOT.h * unit), wide / (SHOT.w * unit)), h = SHOT.h * unit * s, w = SHOT.w * unit * s, foot = high + (s > 1 ? 0 : (cam - SHOT.foot) * unit);
    const last: Box = { x: (wide - w) / 2, y: foot - h, w, h }, c = Math.max(wide / SHOT.w, high / SHOT.h), all: Box = { x: (wide - SHOT.w * c) / 2, y: (high - SHOT.h * c) / 2, w: SHOT.w * c, h: SHOT.h * c };
    if (this.on) {
      this.t += real;
      const at = this.v.currentTime, long = this.v.duration || 9;
      if (at === this.was) { if ((this.still += real) > STUCK) return this.end(); if (this.v.paused && !this.v.ended && !document.hidden) this.v.play().catch(() => this.end()); } else this.still = 0;
      this.was = at;
      const k = 1 - (1 - Math.min(1, this.t / OPEN)) ** 3, b = k < 1 ? mix(this.from, all, k) : mix(all, last, Math.max(0, Math.min(1, at / long)));
      Object.assign(this.el.style, { width: `${b.w}px`, height: `${b.h}px`, transform: `translate(${b.x}px, ${b.y}px)` });
      this.near.x = this.size = s; this.near.v = 0;
      if (this.v.ended || at > long - MELT) this.end();
    }
    if (!this.on) {
      this.gone += real; this.near.step(real); this.near.rest(0.0008);
      this.el.style.opacity = String(Math.max(0, 1 - this.gone / MELT));
      if (this.gone > MELT && !this.el.hidden) { this.el.hidden = true; this.v.pause(); }
    }
    // the foot of the film's picture stays at the foot of the screen as the game goes back to its own size
    const n = this.near.x, at = high - (SHOT.foot - cam) * unit, down = n > 1 ? ((n - 1) / Math.max(1e-6, this.size - 1)) * (high - at * this.size) : 0;
    // and as long as the picture is still fading, it goes along
    if (!this.on && !this.el.hidden) { const w = SHOT.w * unit * n, h = SHOT.h * unit * n; Object.assign(this.el.style, { width: `${w}px`, height: `${h}px`, transform: `translate(${(wide - w) / 2}px, ${down + at * n - h}px)` }); }
    this.stage.style.transform = n > 1 ? `translate(${((1 - n) * W * unit) / 2}px, ${down}px) scale(${n})` : "";
  }
  stop() { this.v.pause(); }
}
