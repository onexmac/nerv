// All there is over the picture is one card. Folded, it's a bar at the head of the screen: his biscuits, the name, his gun and what
// is in it. When a room has something to say it grows a line for it. Pulled down, or tapped, it's the menu, and the end of the tower
// too. And with the whole frame for itself it's the home page. Marcos (31 Dec), over a coffee app's cream card: "let's change the ui,
// more clean, icons are silhouettes very clean, hud in menu above like this, very clean", and "let's do a Home Screen, very white".
// It never changes into another element: the name on the page is the name in the bar.
import { harmonics } from "../harmonics";
import { mark, MARKS } from "./marks";
import { mix3, rgb, UI, type RGB } from "./palette";
import { word } from "./word";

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
/** A setting: what it's called, what it can be, and what it is. */
export type Knob = { label: string; names: [string, string]; on: () => number; pick: (i: number) => void };
export type Menu = { rooms: { name: string; world: string }[]; knobs: Knob[]; go: (room: number) => void; home: () => void; again: () => void; haptic: () => void };

export class Card {
  readonly el = el("div", "td-card");
  /** What it is, or is on its way to. */
  up: "home" | "bar" | "menu" = "home";
  /** The home page is on its way down over a game: he isn't on it yet. */
  coming = false;
  /** The bar's foot, in the page's pixels from the frame's head. */
  foot = 0;
  /** The page itself, for the game to paint under him while he stands on it: where it is, its corners and its colour. */
  sheet: { x: number; y: number; w: number; h: number; r: number; mix: RGB; k: number } | null = null;
  /** Can the game paint it yet? */
  ready = false;
  private high = new Sprung(0, { stiffness: 190, damping: 25 }); private home = new Sprung(1, { stiffness: 190, damping: 25 });
  private W = 0; private H = 0; private safe = 0; private more = 0; private full = 0; private t = 9; private drawn = "";
  private name = el("h1", "td-word"); private line = el("p", "td-line"); private cue = el("p", "td-cue"); private hud = el("div", "td-hud"); private said = el("p", "td-say"); private grip = el("i", "td-grip");
  readonly key = el("button", "td-key") as HTMLButtonElement;
  private inside = el("div", "td-in"); private probe = el("i", "td-safe");
  private bones: HTMLElement[]; private gun = el("div", "td-gun"); private rounds = el("div", "td-rounds"); private has = -1; private was = "";
  private pull = 0; private grab: { id: number; x: number; y: number; far: number } | null = null;
  private menu: Menu | null = null; private look = 0;
  /** The menu is in it. Between the page and the bar it isn't, however tall the card is on the way. */
  private holds = false;
  private title = el("h2"); private world = el("p"); private time = el("b"); private falls = el("b"); private num = el("span", "td-num"); private go = el("button", "td-pill td-go") as HTMLButtonElement; private ticks: HTMLElement[] = []; private shows: (() => void)[] = [];
  readonly ver = el("span", "", "eva01"); readonly kept = el("span", "", "log off");
  private won = false;

  constructor(private frame: HTMLElement) {
    for (const [k, c] of Object.entries(UI)) frame.style.setProperty(`--td-${k}`, c);
    for (const [k, v] of [["bar", BAR], ["pill", PILL], ["foot", FOOT]] as const) frame.style.setProperty(`--${k}`, `${v}px`);
    this.name.innerHTML = word();
    for (const q of ["Turing", "Orbital", "Ace", "Space", "Trooper", "Dog"]) this.line.append(el("span", "", q));
    this.name.append(this.line);
    const left = el("div", "td-bones"), right = el("div", "td-arm");
    this.bones = [0, 1, 2].map(() => { const b = el("span"); b.innerHTML = mark("bone", 24); left.append(b); return b; });
    right.append(this.gun, this.rounds); this.hud.append(left, right);
    this.key.type = "button"; this.key.setAttribute("aria-label", "Menu"); this.key.setAttribute("aria-expanded", "false");
    this.said.setAttribute("role", "status"); this.inside.inert = true;
    this.el.append(this.hud, this.said, this.inside, this.name, this.cue, this.grip, this.key); frame.append(this.probe, this.el);
    // a tap turns it over; pulled down it opens, pushed up or to the right it folds, and it goes along with the finger
    this.key.onclick = () => { if (this.moved) return; this.turn(this.up !== "menu"); };
    this.el.addEventListener("pointerdown", (e) => { if (this.deaf()) return; e.stopPropagation(); if (this.up !== "home") this.grab = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 }; });
    window.addEventListener("pointermove", this.drag); window.addEventListener("pointerup", this.drop); window.addEventListener("pointercancel", this.drop);
  }
  stop() { window.removeEventListener("pointermove", this.drag); window.removeEventListener("pointerup", this.drop); window.removeEventListener("pointercancel", this.drop); }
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
    const at = (x: number) => { let best = 0, near = 1e9; this.ticks.forEach((q, i) => { const r = q.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - x); if (d < near) { near = d; best = i; } }); if (best !== this.look) { this.where(best); menu.haptic(); } };
    scale.addEventListener("pointerdown", (e) => { e.stopPropagation(); scale.setPointerCapture(e.pointerId); at(e.clientX); });
    scale.addEventListener("pointermove", (e) => { if (scale.hasPointerCapture(e.pointerId)) at(e.clientX); });
    const step = el("div", "td-pill td-step"), n = menu.rooms.length, to = (by: number, name: string, label: string) => { const b = el("button") as HTMLButtonElement; b.type = "button"; b.innerHTML = mark(name, MARKS[name].w * 0.8); b.setAttribute("aria-label", label); this.tap(b, () => this.where((this.look + by + n) % n)); return b; };
    step.append(to(-1, "left", "The room before"), this.num, to(1, "right", "The next room"));
    this.go.type = "button"; this.tap(this.go, () => (this.won ? menu.again() : menu.go(this.look)));
    const set = add("td-set");
    for (const k of menu.knobs) {
      const b = el("button") as HTMLButtonElement, both = el("span", "td-both"), names = k.names.map((q) => el("span", "", q)); b.type = "button"; both.append(...names); b.append(el("em", "", k.label), both);
      const show = () => { b.dataset.on = String(k.on()); b.setAttribute("aria-label", `${k.label}: ${k.names[k.on()]}`); };
      this.tap(b, () => { k.pick(1 - k.on()); show(); }); show(); this.shows.push(show); set.append(b);
    }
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
    this.onTurn(open);
  }
  /** The top of the tower: the menu, with what it took him. */
  end() { this.won = true; this.title.textContent = "Top of the tower"; this.world.textContent = `All ${this.menu!.rooms.length} rooms`; this.go.textContent = "Climb again"; this.turn(true); }
  /** Down over everything: the home page. `then`, once nothing else is to be seen. */
  rise(then?: () => void) { this.won = false; this.up = "home"; this.inside.inert = true; this.key.setAttribute("aria-expanded", "false"); this.said.textContent = ""; this.more = 0; this.coming = !!then; this.then = then; }
  private then?: () => void;
  /** Up into the bar. */
  fold() { this.won = false; if (this.up === "bar") return; this.up = "bar"; this.inside.inert = true; this.key.setAttribute("aria-expanded", "false"); }
  /** What the room has to say, under the bar. Nothing, and the line goes. */
  say(text: string) {
    if (text) { this.said.textContent = text; this.more = this.said.offsetHeight; this.said.dataset.on = "1"; } else { this.more = 0; delete this.said.dataset.on; }
  }
  get says() { return this.said.dataset.on ? this.said.textContent : ""; }
  /** Letters of the name that are in, as the art comes: all of them, and he does. */
  load(k: number) { const all = this.name.querySelectorAll("svg path"); all.forEach((p, i) => { if (k * all.length >= i + 1) (p as SVGElement).dataset.on = "1"; }); }
  invite(text: string) { this.cue.textContent = text; this.cue.dataset.on = "1"; }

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
  /** Where the name's middle is on the home page, and the floor he stands on: both in the page's pixels from the frame's head. */
  spots = { name: 300, floor: 700 };
  size() {
    this.W = this.frame.clientWidth; this.H = this.frame.clientHeight; this.safe = this.probe.offsetHeight;
    this.foot = this.safe + EDGE + BAR;
    this.el.style.setProperty("--wide", `${this.W - EDGE * 2}px`); this.name.style.width = `${this.W - 40}px`;
    this.full = BAR + this.inside.offsetHeight; if (this.more) this.more = this.said.offsetHeight;
    this.high.x = this.high.to = this.tall(); this.high.v = 0; this.drawn = ""; this.step(0);
  }
  private tall() { return this.up === "home" ? this.H : this.up === "menu" ? this.full : BAR + this.more; }
  /** Is it moving? */
  step(real: number) {
    if (!this.W) return;
    this.t += real;
    this.home.to = this.up === "home" ? 1 : 0;
    const give = this.up === "menu" ? this.pull * 0.8 : Math.min(this.pull, 150);
    this.high.to = this.tall() + give;
    this.high.step(real); this.home.step(real); this.high.rest(0.3); this.home.rest(0.0012);
    if (this.coming && this.home.x > 0.995) { this.coming = false; const f = this.then; this.then = undefined; f?.(); }
    // on the home page there is no edge; it gets one as it leaves it
    const { H, W } = this, lift = clamp((H - this.high.x) / 90), h = Math.max(BAR - 4, this.high.x), x = EDGE * lift, y = (this.safe + EDGE) * lift, w = this.home.x, m = clamp(w), r = Math.min(h / 2, ROUND) * lift;
    if (this.up !== "menu" && !this.pull && (this.high.x < BAR + 2 + this.more || m > 0.99)) this.holds = false;
    const open = this.holds ? clamp((h - BAR - this.more) / Math.max(1, this.full - BAR - this.more)) * (1 - m) : 0, sheer = this.ready && !this.coming && w > 0;
    const mix = mix3(rgb(UI.paper), rgb(UI.page), m);
    this.sheet = sheer ? { x, y, w: W - 2 * x, h, r, mix, k: m } : null;
    const now = [h.toFixed(2), x.toFixed(2), y.toFixed(1), w.toFixed(4), sheer, this.holds, this.spots.name].join();
    if (now === this.drawn) return;
    this.drawn = now;
    const s = this.el.style, k = NAME / (W - 40), wide = k + (1 - k) * w, mid = BAR / 2 - 3;
    s.left = s.right = `${x}px`; s.top = `${y}px`; s.height = `${h}px`; s.borderRadius = `${r}px`; s.background = sheer ? "none" : `rgb(${mix.map((v) => Math.round(v * 255)).join()})`;
    this.name.style.transform = `translate(-50%, -50%) translateY(${(mid + (this.spots.name - y - mid) * w).toFixed(2)}px) scale(${wide.toFixed(4)})`;
    s.setProperty("--home", String(clamp(w * 4 - 3))); s.setProperty("--bar", `${BAR}px`); s.setProperty("--hud", String(clamp(1 - w * 1.8))); s.setProperty("--k", String(clamp(open * 1.7 - 0.5)));
    this.cue.style.top = `${this.spots.floor}px`;
    this.frame.style.setProperty("--dim", String(open)); this.el.dataset.up = this.up;
  }
}
