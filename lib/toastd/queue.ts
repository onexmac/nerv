// The title's menu: four dots, as a die shows them, at the right of his name's line. A tap, and they get a round ground that slides out to
// the left with the settings queued in it; another tap, a tap on the page, a pull down or a swipe to the right, and it all goes back in.
// Marcos (31 Dec): "on the same line on the right have four dots like a dice as menu button, on tap it adds a rounded bg button queue";
// and then: "They grow as circles, text flap in. The dots spin close in and become an x". One element: the key is the ground's own right
// end, each dot is an arm of the cross, and how far out the ground is says how big the circles are and, once all three are whole, how
// wide. So nothing ever leaves the ground, and the way back is the same way.
import { Flap } from "../hunny/flap";
import { harmonics } from "../harmonics";
import { el, Sprung, type Knob } from "./card";

/** How high it is, what it keeps from the frame's sides, and what a key keeps from its edge. */
export const KEY = 44, SIDE = 12, PAD = 4;
/** A circle, and one with the gap beside it. */
const ROUND = KEY - PAD * 2, PLACE = ROUND + PAD;
/** The circles stand a moment before they widen; a word starts once its key is this much of its own width. */
const HOLD = 0.17, WORDS = 0.3;
const mix = (a: number, b: number, k: number) => a + (b - a) * k, clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** One of the four, along its own diagonal from the middle, `k` of the way from a dot to an arm: it comes in close, then draws out. */
function arm(k: number) {
  const near = clamp(k / 0.5), out = clamp((k - 0.5) / 0.5), r = mix(mix(2.3, 2, near), 0.95, out), mid = mix(7.07, 2.9, near);
  return { x: mix(mid - r, -0.95, out), w: mix(r * 2, 9.4, out), r, round: mix(r, 0, out) };
}
type Key = { slot: HTMLElement; face: HTMLElement; row: HTMLElement; off: Sprung; words: Flap[]; says: () => string[]; said: boolean; at: number; wide: number };

export class Queue {
  readonly el = el("div", "td-queue");
  readonly key = el("button", "td-dots") as HTMLButtonElement;
  on = false;
  private list = el("div", "td-list"); private turn = el("span"); private arms: SVGRectElement[]; private spun: SVGGElement;
  private far = new Sprung(0, { stiffness: 280, damping: 27 }); private cross = new Sprung(0, { stiffness: 170, damping: 22 });
  private full = KEY; private since = 9; private still = false; private keys: Key[] = [];
  private grab: { id: number; x: number; y: number } | null = null; private swiped = false;
  constructor(private heard: (open: boolean) => void) {
    this.turn.innerHTML = `<svg viewBox="-10 -10 20 20" width="20" height="20" aria-hidden="true"><g>${[45, 135, 225, 315].map((a) => `<g transform="rotate(${a})"><rect/></g>`).join("")}</g></svg>`;
    this.arms = [...this.turn.querySelectorAll("rect")]; this.spun = this.turn.querySelector("g")!;
    this.key.append(this.turn); this.key.type = "button"; this.key.setAttribute("aria-label", "Settings"); this.key.setAttribute("aria-expanded", "false");
    this.list.inert = true; this.el.append(this.list, this.key);
    this.el.style.setProperty("--key", `${KEY}px`); this.el.style.setProperty("--pad", `${PAD}px`); this.el.style.setProperty("--in", `${harmonics(KEY / 2, PAD, ROUND / 2)}px`);
    this.key.onclick = () => { if (!this.swiped) this.set(!this.on); };
    this.el.addEventListener("pointerdown", (e) => { e.stopPropagation(); this.swiped = false; this.grab = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
    window.addEventListener("pointermove", this.move); window.addEventListener("pointerup", this.lift); window.addEventListener("pointercancel", this.lift);
  }
  stop() { window.removeEventListener("pointermove", this.move); window.removeEventListener("pointerup", this.lift); window.removeEventListener("pointercancel", this.lift); }
  private move = (e: PointerEvent) => { const g = this.grab; if (g?.id !== e.pointerId || !this.on || this.swiped) return; if (e.clientX - g.x > 36 || e.clientY - g.y > 36) { this.swiped = true; this.set(false); } };
  private lift = (e: PointerEvent) => { if (this.grab?.id === e.pointerId) this.grab = null; };
  fill(knobs: Knob[], then: (on: boolean) => void) {
    const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const k of knobs) {
      // the slot is the key at rest, as wide as the longest it can say; the face is what's seen of it on the way there
      const slot = el("button") as HTMLButtonElement, face = el("span", "td-face"), row = el("span", "td-row"), label = el("em"), value = el("b");
      slot.type = "button"; row.append(label, value); face.append(row);
      slot.append(...k.names.map((q) => { const g = el("span", "td-ghost"); g.ariaHidden = "true"; g.append(el("em", "", k.label), el("b", "", q)); return g; }), face);
      const key: Key = { slot, face, row, off: new Sprung(0, { stiffness: 280, damping: 27 }), words: [new Flap(label, still), new Flap(value, still)], says: () => [k.label, k.names[k.on()]], said: false, at: 0, wide: 0 };
      // the tap that opened it chooses nothing, nor does a swipe
      slot.onclick = () => { if (this.swiped || !this.on || this.since < 0.32) return; k.pick(1 - k.on()); this.name(key); if (key.said) this.say(key); then(!!k.on()); };
      this.keys.push(key); this.list.append(slot); this.name(key);
    }
  }
  private name(k: Key) { k.slot.setAttribute("aria-label", k.says().join(": ")); }
  /** Its words turn in, those already in sight first. They stand in the middle, and glide there when they change. */
  private say(k: Key) {
    const was = k.said ? k.row.offsetWidth : 0; k.said = true;
    k.says().forEach((t, i) => k.words[i].set(t, was ? null : (cell) => { const c = cell.getBoundingClientRect(), f = k.face.getBoundingClientRect(); return c.left > f.left && c.right < f.right; }));
    if (was) k.off.x += (k.row.offsetWidth - was) / 2;
  }
  /** And turn to blank, the outermost first, before its sides come in on them. */
  private hush(k: Key) {
    if (!k.said) return; k.said = false;
    const f = k.face.getBoundingClientRect(), half = f.width / 2;
    k.words.forEach((w) => w.clear((cell) => { const c = cell.getBoundingClientRect(); return (1 - Math.abs((c.left + c.right) / 2 - f.left - half) / half) * 60; }));
  }
  /** What they're on may have changed in the other menu. */
  look() { this.keys.forEach((k) => this.name(k)); }
  set(on: boolean, quiet = false) {
    if (this.on === on) return;
    this.on = on; this.since = 0; this.still = false; this.cross.to = +on; this.list.inert = !on; this.key.setAttribute("aria-expanded", String(on)); this.key.setAttribute("aria-label", on ? "Close" : "Settings");
    if (on) this.measure(); else this.keys.forEach((k) => this.hush(k));
    if (!quiet) this.heard(on);
  }
  private measure() { for (const k of this.keys) { k.at = k.slot.offsetLeft; k.wide = k.slot.offsetWidth; } }
  /** How far out the ground is when all of them are whole circles. */
  private get circles() { return (this.keys.length * PLACE) / Math.max(1, this.full - KEY); }
  /** In a frame this wide, about this height of it. */
  size(wide: number, y: number) {
    this.full = wide - SIDE * 2; Object.assign(this.el.style, { right: `${SIDE}px`, top: `${y - KEY / 2}px` });
    this.list.style.width = `${this.full - KEY - PAD}px`; this.measure(); this.still = false; this.step(0);
  }
  step(real: number) {
    this.since += real;
    for (const k of this.keys) if (!k.off.rest(0.05) || k.row.style.translate) { k.off.step(real); k.row.style.translate = k.off.rest(0.05) ? "" : `${k.off.x.toFixed(2)}px 0`; }
    if (this.still) return;
    // out as far as the circles, and then the rest; back the same way
    this.far.to = this.since < HOLD ? this.circles : +this.on;
    this.far.step(real); this.cross.step(real);
    this.still = this.since > HOLD && [this.far.rest(0.0008), this.cross.rest(0.0008)].every(Boolean);
    const w = Math.max(KEY, KEY + (this.full - KEY) * this.far.x), room = w - KEY - PAD, n = this.keys.length, all = this.full - KEY - PAD, first = n * PLACE - PAD, u = Math.max(0, (room - first) / Math.max(1, all - first));
    this.el.style.width = `${w}px`; this.el.style.setProperty("--ground", String(clamp((w - KEY) / 24)));
    for (let i = n - 1, right = all; i >= 0; i--) {
      const k = this.keys[i], d = clamp(room - (n - 1 - i) * PLACE, 0, ROUND), wide = u > 0 ? mix(ROUND, k.wide, u) : d;
      Object.assign(k.face.style, { left: `${(right - wide - k.at).toFixed(2)}px`, width: `${wide.toFixed(2)}px`, top: `${(ROUND - d) / 2}px`, height: `${d}px` });
      right -= (u > 0 ? wide : ROUND) + PAD;
      if (this.on && !k.said && u > WORDS) this.say(k);
    }
    const c = this.cross.x, a = arm(clamp(c));
    this.spun.setAttribute("transform", `rotate(${(c * 180).toFixed(2)})`);
    for (const r of this.arms) for (const [q, v] of Object.entries({ x: a.x, y: -a.r, width: a.w, height: a.r * 2, rx: a.round })) r.setAttribute(q, v.toFixed(3));
  }
}
