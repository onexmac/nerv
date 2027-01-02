// All there is over the picture is one card. Folded, it's a bar at the head of the screen: his biscuits, the name, his gun and what
// is in it. When a room has something to say it grows a line for it. Pulled down, or tapped, it's the menu, and the end of the tower
// too. And with the whole frame for itself it's the title. Marcos (31 Dec), over a coffee app's cream card: "let's change the ui,
// more clean, icons are silhouettes very clean, hud in menu above like this, very clean", and then "the title very white, the text is
// a mask that shows [him] on an epic scene ... let's put toasted vertically. Clean settings ui at the top": a white sheet, the
// letters cut out of it, and a film behind. "More white", he said over it (31 Dec, with the frame drawn where he wants it): the word
// takes the middle of the page, his whole name stands under it in thin type, and the settings wait behind four dots. Nothing in it moves but the sheet itself: "I don't like that letter
// motion", of the word swinging up into the bar. Its foot comes up over the letters, and what's left is the bar.
import { harmonics } from "../harmonics";
import { mark, MARKS } from "./marks";
import type { Pips } from "./pips";
import { mix3, rgb, UI } from "./palette";
import { Queue } from "./queue";
import { thin } from "./thin";
import { letters, word, WORD } from "./word";

/** One number on a spring, stepped by the game's own clock. */
export class Sprung {
  v = 0; to: number;
  constructor(public x: number, private k: { stiffness: number; damping: number }) { this.to = x; }
  step(dt: number) { for (let i = 0; i < 4; i++) { const h = dt / 4; this.v += ((this.to - this.x) * this.k.stiffness - this.v * this.k.damping) * h; this.x += this.v * h; } }
  rest(near: number) { if (Math.abs(this.v) < near * 4 && Math.abs(this.to - this.x) < near) { this.x = this.to; this.v = 0; } return this.x === this.to && this.v === 0; }
}
export const el = (tag: string, cls = "", text = "") => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

/** In the page's pixels: how far the card keeps from the frame, how high the bar is, how round the card gets, and how wide the name
 *  is in the bar. */
const EDGE = 6, BAR = 52, ROUND = 36, NAME = 62;
/** A pill along the menu's foot fills the card's corner: its own is that one drawn inward (harmonics). */
const FOOT = 8, PILL = harmonics(ROUND, FOOT, 28) * 2;
/** The title, in shares of the page: how wide the word on its side is, how long, and where it starts, as he drew it; and the room
 *  from there to his name, in the page's pixels. */
const FRAME = { wide: 0.57, long: 0.675, top: 0.152 }, UNDER = 30;
const NAMED = "Turbo Orbital Ace Space Trooper Dog";
/** What plays behind the letters: a loop, and the picture it starts from and ends on, which is there at once. */
export type Film = { still: string; loop: Promise<string | null> };
/** A setting: what it's called, what it can be, and what it is. `front`: it's on the title as well. */
export type Knob = { front?: boolean; label: string; names: [string, string]; on: () => number; pick: (i: number) => void };
export type Menu = { rooms: { name: string; world: string }[]; knobs: Knob[]; go: (room: number) => void; home: () => void; again: () => void; haptic: () => void; sound: Pips };

export class Card {
  readonly el = el("div", "td-card");
  /** What it is, or is on its way to. */
  up: "home" | "bar" | "menu" = "home";
  /** The title is on its way down over a game. */
  coming = false;
  /** The bar's foot, in the page's pixels from the frame's head. */
  foot = 0;
  /** Nothing of the game is to be seen. */
  covers = true;
  /** Out over the head of the screen, for as long as the picture is all there is to see (./intro.ts). */
  away = false;
  /** Another film runs behind its letters, and it has nothing to say till that one takes it away. */
  lent = false; private bare = false;
  /** It is back where it belongs. */
  get here() { return !this.away && this.off.x < 0.01; }
  /** Where the letters' picture is, in the page's pixels. */
  box = { x: 0, y: 0, w: 0, h: 0 };
  private high = new Sprung(0, { stiffness: 190, damping: 25 }); private home = new Sprung(1, { stiffness: 190, damping: 25 }); private off = new Sprung(0, { stiffness: 190, damping: 25 });
  private W = 0; private H = 0; private safe = 0; private more = 0; private full = 0; private t = 9; private drawn = "";
  private name = el("h1", "td-word"); private sheet!: SVGPathElement; private ink!: SVGPathElement; private stage = el("div", "td-title"); private pale: SVGPathElement[] = []; private film = el("div", "td-film"); private loop = document.createElement("video");
  private words = el("p", "td-words"); readonly queue = new Queue((open) => { this.menu?.haptic(); if (open) this.menu?.sound.open(); else this.menu?.sound.shut(); }); private hud = el("div", "td-hud"); private said = el("p", "td-say"); private grip = el("i", "td-grip");
  readonly key = el("button", "td-key") as HTMLButtonElement;
  private inside = el("div", "td-in"); private probe = el("i", "td-safe");
  private bones: HTMLElement[]; private gun = el("div", "td-gun"); private rounds = el("div", "td-rounds"); private has = -1; private was = "";
  private pull = 0; private grab: { id: number; x: number; y: number; far: number } | null = null;
  private menu: Menu | null = null; private look = 0;
  /** The menu is in it. Between the page and the bar it isn't, however tall the card is on the way. */
  private holds = false;
  private title = el("h2"); private world = el("p"); private time = el("b"); private falls = el("b"); private num = el("span", "td-num"); private go = el("button", "td-pill td-go") as HTMLButtonElement; private ticks: HTMLElement[] = []; private shows: (() => void)[] = [];
  readonly ver = el("span"); readonly kept = el("span", "", "log off");
  private won = false;

  constructor(private frame: HTMLElement, film?: Film) {
    for (const [k, c] of Object.entries(UI)) frame.style.setProperty(`--td-${k}`, c);
    for (const [k, v] of [["bar", BAR], ["pill", PILL], ["foot", FOOT]] as const) frame.style.setProperty(`--${k}`, `${v}px`);
    const path = (cls: string) => `<path class="${cls}" fill-rule="evenodd"/>`;
    this.name.setAttribute("aria-label", "TOASTD"); this.name.innerHTML = `<svg aria-hidden="true">${path("td-sheet")}${path("td-pale").repeat(6)}${path("td-ink")}</svg>`;
    this.sheet = this.name.querySelector(".td-sheet")!; this.pale = [...this.name.querySelectorAll<SVGPathElement>(".td-pale")]; this.ink = this.name.querySelector(".td-ink")!;
    this.words.setAttribute("role", "img"); this.words.setAttribute("aria-label", NAMED);
    if (film) this.roll(film);
    const left = el("div", "td-bones"), right = el("div", "td-arm");
    this.bones = [0, 1, 2].map(() => { const b = el("span"); b.innerHTML = mark("bone", 24); left.append(b); return b; });
    right.append(this.gun, this.rounds); this.hud.append(left, right);
    this.key.type = "button"; this.key.setAttribute("aria-label", "Menu"); this.key.setAttribute("aria-expanded", "false");
    this.said.setAttribute("role", "status"); this.inside.inert = true;
    this.stage.append(this.film, this.name, this.words, this.queue.el); this.el.append(this.stage, this.hud, this.said, this.inside, this.grip, this.key); frame.append(this.probe, this.el);
    // a tap turns it over; pulled down it opens, pushed up or to the right it folds, and it goes along with the finger
    this.key.onclick = () => { if (this.moved) return; this.turn(this.up !== "menu"); };
    this.el.addEventListener("pointerdown", (e) => { if (this.deaf()) return; e.stopPropagation(); if (this.up !== "home") this.grab = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 }; });
    window.addEventListener("pointermove", this.drag); window.addEventListener("pointerup", this.drop); window.addEventListener("pointercancel", this.drop);
  }
  stop() { this.queue.stop(); window.removeEventListener("pointermove", this.drag); window.removeEventListener("pointerup", this.drop); window.removeEventListener("pointercancel", this.drop); }
  /** The film, once it's here: till then, and where a phone won't play one (to save its battery), the picture it starts from. */
  private roll(film: Film) {
    const v = this.loop; this.film.style.backgroundImage = `url(${film.still})`; this.film.append(v);
    v.muted = v.loop = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.disablePictureInPicture = true; v.tabIndex = -1; v.setAttribute("aria-hidden", "true");
    v.addEventListener("playing", () => { v.dataset.on = "1"; });
    void film.loop.then((url) => { if (url) { v.src = url; this.play(); } });
  }
  private play() { const v = this.loop; if (!v.src) return; if (this.home.x > 0.02 && !this.bare) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause(); }
  /** A second finger while he aims is his trigger, wherever it lands. */
  deaf: () => boolean = () => false;
  private moved = false;
  private drag = (e: PointerEvent) => {
    const g = this.grab;
    if (g?.id !== e.pointerId) return;
    const dy = e.clientY - g.y, dx = e.clientX - g.x;
    g.far = Math.max(g.far, Math.hypot(dx, dy)); this.moved = g.far > 8;
    if (this.moved) this.holds = true;
    this.pull = this.up === "menu" ? Math.min(0, dy, -dx * (dx > 0 ? 1 : 0)) : Math.max(0, dy);
  };
  private drop = (e: PointerEvent) => {
    if (this.grab?.id !== e.pointerId) return;
    this.grab = null; const p = this.pull; this.pull = 0;
    if (this.up === "menu" ? p < -56 : p > 26) this.turn(this.up !== "menu");
    // the click that ends a drag comes right after it
    setTimeout(() => { this.moved = false; }, 0);
  };

  // ---- what's in the menu
  fill(menu: Menu) {
    this.menu = menu;
    const add = (cls: string, ...q: HTMLElement[]) => { const d = el("div", cls); d.append(...q); this.inside.append(d); return d; };
    add("td-head", this.title, this.world);
    const sum = (label: string, b: HTMLElement) => { const q = el("p"); q.append(b, el("span", "", label)); return q; };
    add("td-sums", sum("Time", this.time), sum("Falls", this.falls));
    // the rooms: a scale to slide along, its lines longer the nearer they are, as the coffee app's dial has them
    const scale = add("td-scale");
    menu.rooms.forEach((r, i) => { const q = el("i"); if (i && menu.rooms[i - 1].world !== r.world) q.dataset.gap = "1"; scale.append(q); this.ticks.push(q); });
    const at = (x: number) => { let best = 0, near = 1e9; this.ticks.forEach((q, i) => { const r = q.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - x); if (d < near) { near = d; best = i; } }); if (best !== this.look) { this.where(best); menu.haptic(); menu.sound.step(best, this.ticks.length); } };
    scale.addEventListener("pointerdown", (e) => { e.stopPropagation(); scale.setPointerCapture(e.pointerId); at(e.clientX); });
    scale.addEventListener("pointermove", (e) => { if (scale.hasPointerCapture(e.pointerId)) at(e.clientX); });
    const step = el("div", "td-pill td-step"), n = menu.rooms.length, to = (by: number, name: string, label: string) => { const b = el("button") as HTMLButtonElement; b.type = "button"; b.innerHTML = mark(name, MARKS[name].w * 0.8); b.setAttribute("aria-label", label); this.tap(b, () => { this.where((this.look + by + n) % n); menu.sound.step(this.look, n); }); return b; };
    step.append(to(-1, "left", "The room before"), this.num, to(1, "right", "The next room"));
    this.go.type = "button"; this.tap(this.go, () => { menu.sound.go(); if (this.won) menu.again(); else menu.go(this.look); });
    const set = add("td-set");
    const knob = (k: Knob) => {
      const b = el("button") as HTMLButtonElement, both = el("span", "td-both"), names = k.names.map((q) => el("span", "", q)); b.type = "button"; both.append(...names); b.append(el("em", "", k.label), both);
      const show = () => { b.dataset.on = String(k.on()); b.setAttribute("aria-label", `${k.label}: ${k.names[k.on()]}`); };
      b.onclick = () => { if (this.moved || this.t < 0.2) return; k.pick(1 - k.on()); this.shows.forEach((f) => f()); menu.haptic(); menu.sound.key(!!k.on()); }; show(); this.shows.push(show); return b;
    };
    set.append(...menu.knobs.map(knob)); this.queue.fill(menu.knobs.filter((k) => k.front), (on) => { menu.haptic(); menu.sound.key(on); });
    const back = el("button") as HTMLButtonElement, pill = el("span", "td-both td-back"); back.type = "button"; pill.innerHTML = word(); back.append(el("em", "", "Home"), pill); back.setAttribute("aria-label", "Home page"); this.tap(back, menu.home); set.append(back);
    add("td-ver", this.ver, this.kept);
    add("td-foot", step, this.go);
    this.where(0); this.sums(0, 0); this.size();
  }
  private tap(b: HTMLButtonElement, f: () => void) { b.onclick = () => { if (this.moved || this.t < 0.2) return; f(); this.menu?.haptic(); }; }
  /** The room the menu is on. */
  where(i: number) {
    const m = this.menu; if (!m) return;
    this.look = i; this.num.textContent = String(i + 1);
    if (!this.won) { this.title.textContent = m.rooms[i].name; this.world.textContent = m.rooms[i].world; this.go.textContent = "Go"; }
    this.ticks.forEach((q, j) => q.style.setProperty("--n", String(Math.max(0, 1 - Math.abs(j - i) / 4) ** 1.6)));
  }
  /** How long he has been at it, in seconds, and how often he fell. */
  sums(s: number, falls: number) { s = Math.round(s); this.time.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; this.falls.textContent = String(falls); }

  // ---- what it is
  onTurn: (open: boolean) => void = () => {};
  turn(open: boolean) {
    if (!this.menu || this.up === "home" || (this.up === "menu") === open || (this.won && !open)) return;
    this.up = open ? "menu" : "bar"; this.t = 0; this.inside.inert = !open; this.key.setAttribute("aria-expanded", String(open));
    if (open) { this.holds = true; this.shows.forEach((f) => f()); }
    if (open) this.menu.sound.open(); else this.menu.sound.shut();
    this.onTurn(open);
  }
  /** The top of the tower: the menu, with what it took him. */
  end() { this.won = true; this.title.textContent = "Top of the tower"; this.world.textContent = `All ${this.menu!.rooms.length} rooms`; this.go.textContent = "Climb again"; this.turn(true); }
  /** Down over everything: the title. `then`, once nothing else is to be seen. */
  rise(then?: () => void) { this.won = this.bare = false; delete this.el.dataset.lent; this.up = "home"; this.queue.look(); this.inside.inert = true; this.key.setAttribute("aria-expanded", "false"); this.said.textContent = ""; this.more = 0; this.coming = !!then; this.then = then; }
  private then?: () => void;
  /** Its letters are another film's now, and what else is on it goes. */
  lend() { this.lent = this.bare = true; this.queue.set(false, true); this.film.dataset.gone = ""; this.el.dataset.lent = ""; this.name.style.willChange = "transform, opacity"; }
  /** The blow: it comes at us, `big` times its size about a point of it, and when nothing of it is `left`, it's the bar, out of sight. */
  blow(big: number, left: number, about: { x: number; y: number }) {
    const s = this.name.style;
    if (left > 0) { s.transformOrigin = `${about.x}px ${about.y}px`; s.transform = `scale(${big})`; s.opacity = String(left); return; }
    this.lent = false; this.away = true; this.up = "bar"; this.inside.inert = true; this.home.x = this.home.to = this.home.v = this.off.v = this.high.v = 0; this.off.x = this.off.to = 1; this.high.x = this.high.to = this.tall(); this.step(0); this.whole();
  }
  private whole() { Object.assign(this.name.style, { transform: "", opacity: "", willChange: "" }); }
  /** The other film is over: down it comes, or, if its letters were still there, up. */
  back() { if (this.lent) { this.lent = false; this.whole(); this.fold(); } this.away = false; }
  /** Up into the bar. */
  fold() { this.won = false; if (this.up === "bar") return; this.queue.set(false, true); this.up = "bar"; this.inside.inert = true; this.key.setAttribute("aria-expanded", "false"); }
  /** What the room has to say, under the bar. Nothing, and the line goes. */
  say(text: string) {
    if (text) { this.said.textContent = text; this.more = this.said.offsetHeight; this.said.dataset.on = "1"; } else { this.more = 0; delete this.said.dataset.on; }
  }
  get says() { return this.said.dataset.on ? this.said.textContent : ""; }
  /** Letters the film shows through, as the art comes: all of them, and the game can start. */
  load(k: number) { this.pale.forEach((p, i, all) => { if (k * all.length >= i + 1) p.dataset.on = "1"; else delete p.dataset.on; }); }

  /** His biscuits, his gun, and what's in it: `load`, how much of the one round is back. */
  show(hearts: number, gun: 0 | 1 | 2 | 3, shells: number, load: number) {
    const key = [hearts, gun, shells, load.toFixed(2)].join();
    if (key === this.was) return;
    this.was = key;
    this.bones.forEach((b, i) => b.toggleAttribute("data-gone", i >= hearts));
    if (gun !== this.has) {
      this.has = gun; this.gun.innerHTML = gun ? mark(`gun${gun}`, MARKS[`gun${gun}`].w * 0.42) : "";
      this.rounds.innerHTML = gun === 1 ? "<i></i><i></i>" : gun ? "<i data-one></i>" : ""; this.hud.toggleAttribute("data-gun", gun > 0);
    }
    [...this.rounds.children].forEach((q, i) => (q as HTMLElement).style.setProperty("--in", String(gun === 1 ? +(i < shells) : load)));
  }

  // ---- where it is
  size() {
    this.W = this.frame.clientWidth; this.H = this.frame.clientHeight; this.safe = this.probe.offsetHeight;
    this.foot = this.safe + EDGE + BAR;
    this.el.style.setProperty("--wide", `${this.W - EDGE * 2}px`);
    // the word on its side, in the middle of a white page, and never so tall that the scene behind it is cut short
    const { W, H } = this, long = H * FRAME.long, tall = Math.min(W * FRAME.wide, (long * 9) / 16), left = (W - tall) / 2, top = Math.max(H * FRAME.top, this.safe + 16);
    const mid = { x: W / 2, y: top + long / 2 }, wide = (long * 9) / 16, d = letters({ ...mid, w: long, h: tall, turn: -Math.PI / 2 });
    this.sheet.setAttribute("d", `M${-W} ${-H}H${W * 2}V${H * 2}H${-W}Z${d.join("")}`); this.pale.forEach((p, i) => p.setAttribute("d", d[i]));
    this.ink.setAttribute("d", letters({ x: W / 2, y: this.safe + EDGE + BAR / 2 - 3, w: NAME, h: (NAME * WORD.h) / WORD.w, turn: 0 }).join(""));
    Object.assign(this.stage.style, { width: `${W}px`, height: `${H}px` }); Object.assign(this.film.style, { left: `${mid.x - wide / 2}px`, top: `${top}px`, width: `${wide}px`, height: `${long}px` });
    this.box = { x: mid.x - wide / 2, y: top, w: wide, h: long };
    // his name, as wide as the word, and the dots in line with it
    const { svg, high } = thin(NAMED, tall), line = top + long + UNDER + high / 2;
    this.words.innerHTML = svg; this.words.style.transform = `translate(${left.toFixed(2)}px, ${(line - high / 2).toFixed(2)}px)`; this.queue.size(W, line);
    this.full = BAR + this.inside.offsetHeight; if (this.more) this.more = this.said.offsetHeight;
    this.high.x = this.high.to = this.tall(); this.high.v = 0; this.drawn = ""; this.step(0);
  }
  private tall() { return this.up === "home" ? this.H : this.up === "menu" ? this.full : BAR + this.more; }
  /** Is it moving? */
  step(real: number) {
    if (!this.W) return;
    this.t += real; if (this.home.x > 0) this.queue.step(real);
    this.home.to = this.up === "home" ? 1 : 0; this.off.to = +this.away; this.off.step(real); this.off.rest(0.0012); this.film.toggleAttribute("data-gone", this.bare);
    const give = this.up === "menu" ? this.pull * 0.8 : Math.min(this.pull, 150);
    this.high.to = this.tall() + give;
    this.high.step(real); this.home.step(real); this.high.rest(0.3); this.home.rest(0.0012);
    if (this.coming && this.home.x > 0.995) { this.coming = false; const f = this.then; this.then = undefined; f?.(); }
    // on the title there is no edge; it gets one as it leaves it
    const { H, W } = this, lift = clamp((H - this.high.x) / 90), h = Math.max(BAR - 4, this.high.x), x = EDGE * lift, y = (this.safe + EDGE) * lift - (this.foot + 24) * this.off.x, w = this.home.x, m = clamp(w), r = Math.min(h / 2, ROUND) * lift;
    if (this.up !== "menu" && !this.pull && (this.high.x < BAR + 2 + this.more || m > 0.99)) this.holds = false;
    const open = this.holds ? clamp((h - BAR - this.more) / Math.max(1, this.full - BAR - this.more)) * (1 - m) : 0, cut = w > 0.001;
    this.covers = w > 0.999 && H - this.high.x < 0.5;
    const now = [h.toFixed(2), x.toFixed(2), y.toFixed(1), w.toFixed(4), this.holds, this.lent, W].join();
    if (now === this.drawn) return;
    this.drawn = now;
    const s = this.el.style, mix = `rgb(${mix3(rgb(UI.paper), rgb(UI.page), m).map((v) => Math.round(v * 255)).join()})`;
    s.left = s.right = `${x}px`; s.top = `${y}px`; s.height = `${h}px`; s.borderRadius = `${r}px`; s.background = cut ? "none" : mix;
    // what's on the page stays where it is on the screen, and the page's foot comes up over it
    this.stage.style.transform = `translate(${-x}px, ${-y}px)`; this.sheet.style.fill = mix; this.ink.style.opacity = String(clamp(1 - w * 1.8));
    for (const q of [this.film, this.sheet, this.words, ...this.pale]) q.style.display = cut ? "" : "none";
    this.play();
    s.setProperty("--home", String(clamp(w * 4 - 3))); s.setProperty("--bar", `${BAR}px`); s.setProperty("--hud", String(clamp(1 - w * 1.8))); s.setProperty("--said", String(clamp(1 - w * 14))); s.setProperty("--k", String(clamp(open * 1.7 - 0.5)));
    this.queue.el.inert = this.up !== "home" || this.coming || this.lent;
    this.frame.style.setProperty("--dim", String(open)); this.el.dataset.up = this.up;
  }
}
