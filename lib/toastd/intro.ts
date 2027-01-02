// The way from the title into the tower, one shot: a tap, and the scene behind the letters goes on, still behind them. A machine falls on his
// chest of guns, and that blow is what takes the page away: it comes at us, letters and all, and we are through it. Marcos (31 Dec): "The new
// video comes from within the toasted mask". It unlocks, opens up and hoards the chest; he gets up and goes for it, over it and under it, and it
// is gone up the shaft with his guns; the picture he falls into is the first room, with him in it, getting up. The film's last picture is the
// game's own first one, so all that happens at its end is that the one gives way to the other. A finger ends it at any moment, and is already his.
import { el, Sprung } from "./card";
import { Dust, type Banks } from "./dust";
import { W } from "./level";

/** What the film's last picture shows of the tower, in its units (scripts/toastd/last.mjs takes it, and mirrored walls fill it out to 9 by 16): how wide and how high, where its foot is, and
 *  how long after he came in it is. `hit`: when the machine lands, in the film's seconds; `dust`: when its last cloud is whole. */
export const SHOT = { w: 378, h: 672, foot: -51.19, after: 61 / 60, hit: 32 / 24, dust: 31.65 };
/** How long the film's last picture takes to be the game. */
const MELT = 0.24, STUCK = 0.9;
/** The page, `t` seconds after the blow: how much bigger it is, and how much of it is left. The picture behind it grows with it till it's all there is. */
export const burst = (t: number) => ({ big: Math.exp(Math.max(0, t) * 7.5), left: Math.max(0, Math.min(1, (0.34 - t) / 0.16)) });
/** `share`: how much of the film has come, nought to one. */
export type Reel = { film: Promise<string | null>; sound: Promise<ArrayBuffer | null>; share?: () => number; /** the film's last cloud, for the game to clear */ dust?: Banks };
type Box = { x: number; y: number; w: number; h: number };
const mix = (a: Box, b: Box, k: number): Box => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, h: a.h + (b.h - a.h) * k });

export class Intro {
  readonly el = el("div", "td-intro");
  private v = document.createElement("video");
  /** What the last blow leaves in the air: it comes with the film's end and goes with the game. */
  readonly dust: Dust;
  /** It's still on its way, and how much of it is here. */
  coming: boolean; get share() { return this.reel?.share?.() ?? 1; }
  /** It's running: the game stands still behind it. */
  on = false;
  /** Nothing of the game is to be seen. */
  covers = false;
  /** Since the tap, and since it gave way. */
  t = 0; private gone = 9; private still = 0; private was = -1;
  /** The game comes in as near as the film left it, and goes back to its own size. */
  private near = new Sprung(1, { stiffness: 60, damping: 15.5 }); private size = 1; private from: Box = { x: 0, y: 0, w: 0, h: 0 };
  constructor(private stage: HTMLElement, private reel: Reel | undefined, private then: () => void, private hush: () => void) {
    const v = this.v; this.dust = new Dust(reel?.dust); this.el.append(v); this.el.hidden = true; this.coming = !!reel;
    v.muted = v.playsInline = true; v.preload = "auto"; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.disablePictureInPicture = true; v.tabIndex = -1; v.setAttribute("aria-hidden", "true");
    void reel?.film.then((url) => { if (url) { v.src = url; v.load(); } else this.coming = false; });
  }
  /** How far it is, in seconds. */
  get at() { return this.v.currentTime; }
  get ready() { return !!this.v.src && this.v.readyState >= 2; }
  /** How long ago the blow was; less than nothing, it's still to come and the letters hold still. By the film's own clock, and by ours between two of its pictures. */
  get since() { return this.on ? this.clock - SHOT.hit : 9; }
  private clock = 0;
  /** The one point of the page that stays where it is as it comes at us. */
  about = { x: 0, y: 0 };
  /** From the letters' picture, `box`, in the page's pixels. */
  play(box: Box) {
    this.on = this.covers = true; this.t = this.still = this.clock = 0; this.gone = 9; this.was = -1; this.from = box; this.el.hidden = false; this.el.style.opacity = "1";
    this.v.currentTime = 0; this.v.play().catch(() => this.end());
  }
  /** Over, wherever it is: what's on the screen gives way to the game. */
  end() { if (!this.on) return; this.on = this.covers = false; this.gone = 0; this.hush(); this.then(); }
  /** No dust where he goes now. */
  calm() { this.dust.stop(); this.gone = Math.max(this.gone, 1e-6); }
  /** `cam`: the game's foot; `unit`: how many of the page's pixels one of its own is. */
  step(real: number, wide: number, high: number, cam: number, unit: number) {
    if (this.dust.on && !this.on) this.dust.step(real, wide, high, cam, unit);
    if (!this.on && this.gone > MELT && this.near.x === 1) return;
    // as near as it has to be for the last picture to fill the screen, and the same for the game behind it
    const s = Math.max(1, high / (SHOT.h * unit), wide / (SHOT.w * unit)), h = SHOT.h * unit * s, w = SHOT.w * unit * s, foot = high + (s > 1 ? 0 : (cam - SHOT.foot) * unit);
    const last: Box = { x: (wide - w) / 2, y: foot - h, w, h }, c = Math.max(wide / SHOT.w, high / SHOT.h), all: Box = { x: (wide - SHOT.w * c) / 2, y: (high - SHOT.h * c) / 2, w: SHOT.w * c, h: SHOT.h * c };
    if (this.on) {
      this.t += real;
      const at = this.v.currentTime, long = this.v.duration || 9;
      if (at === this.was) { if ((this.still += real) > STUCK) return this.end(); if (this.v.paused && !this.v.ended && !document.hidden) this.v.play().catch(() => this.end()); } else this.still = 0;
      this.clock = at === this.was ? Math.min(this.clock + real, at + 0.06) : Math.max(this.clock, at); this.was = at;
      // as much bigger as the page is, about the same point of it, till it fills the screen
      const full = all.w / this.from.w, big = burst(this.since).big, k = full > 1.001 ? Math.min(1, (big - 1) / (full - 1)) : 1, f = Math.max(0.05, full - 1); this.about = { x: this.from.x - (all.x - this.from.x) / f, y: this.from.y - (all.y - this.from.y) / f };
      const b = k < 1 ? mix(this.from, all, k) : mix(all, last, Math.max(0, Math.min(1, (at - SHOT.hit) / Math.max(0.1, long - SHOT.hit))));
      Object.assign(this.el.style, { width: `${b.w}px`, height: `${b.h}px`, transform: `translate(${b.x}px, ${b.y}px)` });
      this.near.x = this.size = s; this.near.v = 0;
      // its cloud goes on as the game's. Ended by a finger, it's as thin as it would be at the end
      const since = this.clock - SHOT.dust; if (since > -0.2) { this.dust.start(since, cam); this.dust.step(real, wide, high, cam, unit, since); }
      if (this.v.ended || at > long - MELT) this.end();
    }
    if (!this.on) {
      if (!this.gone) this.dust.start((this.v.duration || 0) > SHOT.dust ? this.v.duration - MELT - SHOT.dust : 1.8, cam);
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
  stop() { this.v.pause(); this.dust.stop(); }
}
