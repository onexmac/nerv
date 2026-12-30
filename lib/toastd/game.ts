// TOASTD: Turing Orbital Ace Space Trooper Dog. The game itself: fingers in, the sim's steps, the view, the sounds, and
// the little there is over them (the title, a hint, the bench). Plain DOM and WebGL, so the lab's artifact and the
// app's page run the same code.
import { mountVvv } from "../../components/vvv/plain";
import { harmonics } from "../harmonics";
import { haptic } from "../histok/haptic";
import { Actor } from "./anim";
import { Paint } from "./gl";
import { HUD } from "./hud";
import { icon, logo, pixel, put, sheet, steps, words } from "./pix";
import { PIX } from "./palette";
import { buildLevel, W, type Atlas } from "./level";
import { ON_HIM, REST, Wheel } from "./wheel";
import { Route, type Leg } from "./route";
import { Sfx } from "./sfx";
import { PULL, Sim, type Ev } from "./sim";
import { Telemetry, type Save } from "./telemetry";
import { View } from "./view";

export type Art = { atlas: Atlas; url: (name: string) => string };
/** The build, and where its play log is kept: that may take its time, or never come. */
export type Play = { build: string; save: Promise<Save | null>; /** every room's ideal way up, for the bench to draw */ route?: Leg[][] };
const RADIUS = 28;
/** How fast time goes while a finger is down in the middle of a flight, before it's a sling. */
const TOUCHED = 0.5;
/** A room's hint, for hands on a mouse: its other button, or the space bar, is the second finger. */
const MOUSE: [RegExp, string][] = [[/tap with another finger/, "press space"], [/^Tap:/, "Click:"], [/tap for the scope/, "space for the scope"], [/tap again/, "space again"], [/^A quick slide/, "A quick drag"]];

/** One number on a spring, stepped by the game's own clock. */
class Sprung {
  v = 0; to: number;
  constructor(public x: number, private k: { stiffness: number; damping: number }) { this.to = x; }
  step(dt: number) { for (let i = 0; i < 4; i++) { const h = dt / 4; this.v += ((this.to - this.x) * this.k.stiffness - this.v * this.k.damping) * h; this.x += this.v * h; } }
  get still() { return Math.abs(this.v) < 1 && Math.abs(this.to - this.x) < 0.3; }
}
const el = (tag: string, cls = "") => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };

export async function mountToastd(host: HTMLElement, art: Art, play?: Play) {
  const { frame, stop: unmount } = mountVvv(host, { fit: "tall", radius: RADIUS, className: "td" });
  const canvas = document.createElement("canvas");
  canvas.className = "td-stage";
  const title = el("div", "td-title"), hint = el("p", "td-hint"), done = el("div", "td-done");
  // the interface's colours are one list, ./palette.ts, and the page's rules read it from here
  for (const [k, c] of Object.entries(PIX)) frame.style.setProperty(`--p-${k}`, c);
  const name = el("h1"), whole = el("p");
  name.setAttribute("aria-label", "TOASTD"); name.innerHTML = logo("TOASTD"); put(whole, "Turing Orbital Ace\nSpace Trooper Dog", { bold: true, middle: true });
  title.append(name, whole);
  const said = el("span"); hint.append(said);
  hint.setAttribute("role", "status");
  frame.append(canvas, title, hint, done);

  const L = buildLevel(art.atlas), route = play?.route && new Route(play.route, L.rooms.map((r) => r.from)), sim = new Sim(L), dog = new Actor(art.atlas.frames), sfx = new Sfx();
  const images = await Promise.all(art.atlas.textures.map(async (t) => { const i = new Image(); i.src = art.url(t.name); await i.decode(); return i; }));
  const paint = new Paint(canvas, art.atlas, images, sheet()), view = new View(paint, L);

  if (route) canvas.after(route.el);

  // ---- the size of things
  // `u` is the interface's pixel on the page. The canvas has a whole number of its own to each, or they'd come out uneven
  let unit = 1, sharp = Math.min(3, window.devicePixelRatio || 1), u = 2, resized = () => {};
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    u = pixel(w); sharp = Math.max(2, Math.round(u * sharp)) / u;
    canvas.width = Math.round(w * sharp); canvas.height = Math.round(h * sharp);
    unit = w / W; view.h = h / unit; paint.px = u / unit;
    // every corner is drawn from the one outside it, down from the frame's (harmonics), in steps of that pixel
    const own = Math.round(harmonics(RADIUS / u, HUD.edge, 6)), well = Math.round(harmonics(own, 4, 3)), opt = Math.round(harmonics(well, 2, 2));
    view.box.round = own;
    for (const [k, q] of [["box", own], ["well", well], ["opt", opt], ["say", 4]] as const) { frame.style.setProperty(`--${k}`, steps(q, u)); frame.style.setProperty(`--${k}-in`, steps(Math.max(1, q - 1), u)); }
    frame.style.setProperty("--u", `${u}px`);
    resized();
    // before he moves, the words hang in the first room, between its two ledges
    frame.style.setProperty("--title", `${(376 + 96) * unit}px`);
  };
  const watch = new ResizeObserver(size);
  watch.observe(canvas); size(); view.settle(sim);

  // ---- the words
  let hintFor = 0;
  // on lines as even as they'll go, never wider than the frame leaves
  const say = (text: string, d = 4) => {
    const most = Math.floor(frame.clientWidth / u) - (started ? 28 : 40), high = words(text, { max: most }).h;
    let max = most;
    while (max > 40 && words(text, { max: max - 4 }).h === high) max -= 4;
    put(said, text, { max, middle: true }); hint.dataset.on = "1"; hintFor = d;
  };
  const hush = () => { delete hint.dataset.on; delete hint.dataset.k; hintFor = 0; };
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const told = new Set<string>();
  const once = (k: string, text: string, d?: number) => { if (told.has(k)) return; told.add(k); say(text, d); };
  let started = false, clock = 0, falls = 0, freeze = 0, air = 0, closing = false, next = "";
  /** What the room he's in has to say, as he gets there and each time it has got the better of him. */
  const teach = (i: number, d = 7) => { const q = L.rooms[i].hint; if (q) say(touch ? q : MOUSE.reduce((s, [a, b]) => s.replace(a, b), q), d); };

  // ---- the play log
  const tuned = () => [+push, +(sim.flight === "dart"), +sim.bare, +!!route?.on];
  const log = new Telemetry(sim, play?.build ?? "", () => ({ clock, falls, fingers: most, sharp, set: tuned() }), (state) => { put(kept, `log ${state}`); });
  play?.save.then((save) => log.connect(save), () => log.connect(null));

  // ---- fingers: the first one is the sling, any other is the trigger, wherever it lands. A phone's fingers come as
  // touches, a mouse as a pointer. An iPhone numbers its fingers below zero (Marcos: "The tap other finger to fire
  // doesn't work"), so nobody holding is null, never a number.
  let push = false, finger: number | null = null, from = { x: 0, y: 0 }, at = { x: 0, y: 0 }, showAim = 0, early = -1e9, most = 0, since = 0, fired = false, spent = false;
  const touches = "ontouchstart" in window;
  const place = (e: { clientX: number; clientY: number }) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  // Marcos: "if player taps to fire and release the finger soon after cancel the fling (he was planning to just aim and shoot)".
  // So a shot takes the sling's life away for a moment, unless he turns it somewhere else: in his own play the quick releases
  // came within 440 ms of a shot with the aim where it was, but others got away just past 450 (his words: "The after shot cancel
  // has to be longer, is hard to get it. Still unintended launches happen"). A pull that only grows longer isn't a new aim.
  const SPENT = 900, TURNED = Math.cos(Math.PI / 12);
  let shot = -1e9, was = { x: 0, y: 0, dx: 0, dy: 0 };
  // Going back to where he began lets go of the sling, and "should have a wider threshold": nobody lands a finger on a point.
  // So the way out is a ring that grows with the longest pull of this press, up to a fingertip; a short pull still flings,
  // since there it's no wider than the least a sling takes. It holds on a little past its edge, so it never flickers.
  const HOME = { share: 0.42, most: 44, grip: 5 };
  let far = 0, home = false, near = 0;
  const back = () => Math.max(PULL.min, Math.min(HOME.most, far * HOME.share));
  // Marcos: "Tap and hold on [him] brings a spring spin selector to change the guns. Like path app (Pinterest like of button)."
  // A finger that rests on him, and hasn't pulled, opens the wheel; slide to a gun and let go, or let go first and tap one.
  const wheel = new Wheel();
  let onHim = false;
  const NAMES = ["", "Shotgun", "Rifle", "Sniper"];
  const offer = () => { const p = world(at); onHim = false; sim.drop(); wheel.open(sim, p.x, p.y, view.cam, view.cam + view.h); dog.asks = true; log.note("wheel"); sfx.play("wheel"); haptic.drag(); };
  const choose = (tap = false) => { const p = world(at); if (!wheel.point(sim, p.x, p.y, tap)) return; haptic.select(); if (wheel.pick) { sfx.play("tick"); say(NAMES[wheel.pick], 1.2); } };
  const close = (take: boolean) => {
    if (!wheel.on) return;
    const kind = wheel.pick; wheel.shut(); dog.asks = false; hush();
    if (take && kind && sim.arm(kind)) { told.add("wheel"); haptic.complete(); } else { sfx.play("home"); if (!told.has("wheel") && /changes guns/.test(L.rooms[sim.room].hint ?? "")) teach(sim.room); }
  };
  /** How much of the sling's life is back, 0 to 1. */
  const alive = (now: number) => (Math.hypot(at.x - was.x, at.y - was.y) > 20 && sim.aim.dx * was.dx + sim.aim.dy * was.dy < TURNED ? 1 : Math.max(0, Math.min(1, (now - shot) / SPENT)));
  const fire = (now: number) => {
    if (wheel.on) return;
    // a tap a moment before the pull takes hold still counts
    fired = true;
    if (!sim.dog.have) view.beckon.tap();
    if (!sim.aim.on) { early = now; log.note("early"); return; }
    early = -1e9; shot = now; was = { ...at, dx: sim.aim.dx, dy: sim.aim.dy };
    const n = sim.dog.shells, w = world(at);
    // the sniper's first tap puts the glass over his finger, on what the finger is on; the next one fires, and that finger is done
    sim.shoot(w.x, w.y);
    if (n > sim.dog.shells) { haptic.complete(); if (sim.dog.gun === 3) spent = true; }
  };
  /** Where a finger is in the tower. */
  const world = (p: { x: number; y: number }) => ({ x: p.x / unit, y: view.cam + view.h - p.y / unit });
  /** A tap: the sword, wherever he is but on a chain, which takes both his paws. */
  const cut = () => { if (sim.dog.on === "chain" || sim.dog.down) return; if (sim.slash()) haptic.complete(); else log.note("noslash", sim.dog.on ? { on: sim.dog.on } : {}); };
  /** A quick slide is a roll: to a side, that way; up, up (Marcos: "we don't have a slide up roll yet"). Slower, steeper or held, it's
   *  the sling. Which side (0 is up) and how far it leans, or null. Timed by the finger's own clock, so a dropped frame never turns a
   *  slide into a sling. */
  const slide = (now: number): [side: number, lean: number] | null => {
    const dx = at.x - from.x, dy = at.y - from.y, d = sim.dog;
    if (fired || now - since >= 230 || (d.on ? d.on !== "floor" : d.rolled)) return null;
    if (Math.abs(dx) > 22 && Math.abs(dx) > Math.abs(dy) * 2.2) return [Math.sign(dx), 0];
    return -dy > 22 && -dy > Math.abs(dx) * 1.2 ? [0, dx / Math.hypot(dx, dy)] : null;
  };
  const aim = (now = performance.now()) => {
    if (spent) return;
    if (wheel.on) { if (!wheel.left) choose(); return; }
    if (sim.scope.on) { const w = world(at); sim.look(w.x, w.y); home = false; return; }
    // while it may still be a slide, the sling keeps quiet: no aim line for a blink
    const way = sim.aim.on ? null : slide(now);
    if (way) {
      // up is no way to pull a sling, but beside an edge: so he's off at once, and doesn't wait for the finger to lift
      const l = Math.hypot(from.x - at.x, at.y - from.y);
      if (way[0] === 0 && !push && (!sim.dog.on || !sim.leave((from.x - at.x) / l, (at.y - from.y) / l)) && sim.roll(...way)) { haptic.select(); spent = true; }
      return;
    }
    const dx = (from.x - at.x) * (push ? -1 : 1), dy = (at.y - from.y) * (push ? -1 : 1), l = Math.hypot(dx, dy);
    const had = sim.aim.on, long = l / unit;
    far = Math.max(far, long);
    const in_ = far > PULL.min && long < back() + (home ? HOME.grip : 0);
    if (in_ !== home) { home = in_; haptic.select(); }
    sim.setAim(l ? dx / l : 0, l ? dy / l : 1, home ? 0 : long);
    if (!had && sim.aim.on) { haptic.select(); if (now - early < 300) fire(now); }
  };
  /** A press on the stage: true if it begins a sling. */
  const press = (id: number, e: { clientX: number; clientY: number }, now: number) => {
    if (open.to) { bench(false); return false; }
    if (sim.won) return false;
    finger = id; from = at = place(e); early = shot = -1e9; since = now; fired = spent = false; far = 0; home = false;
    // the wheel was left open: this finger says which, and nothing else
    if (wheel.on) { choose(true); close(true); spent = true; return true; }
    const p = world(at), d = sim.dog;
    onHim = d.have > 0 && !d.down && started && Math.hypot(p.x - d.x, p.y - d.y - (d.on === "ceil" ? -12 : 14)) < ON_HIM;
    return true;
  };
  const let_fly = (now: number) => {
    finger = null; onHim = false;
    if (spent) { spent = false; return; }
    if (wheel.on) { if (wheel.pick) close(true); else wheel.left = true; return; }
    if (sim.scope.on) { log.note("lower"); sim.drop(); return; }
    if (home) { log.note("home", { far: Math.round(far), at: Math.round(Math.hypot(at.x - from.x, at.y - from.y) / unit) }); sim.drop(); return; }
    const way = slide(now);
    if (way && sim.roll(...way)) { haptic.select(); return; }
    if (way) { log.note("noroll", { way: way[0] }); since = -1e9; aim(); }
    else if (!sim.aim.on && !fired && far < PULL.min && now - since < 280) { view.beckon.tap(); cut(); }
    if (sim.aim.on && alive(now) < 1) { log.note("stay", { ms: Math.round(now - shot) }); sim.drop(); return; }
    if (sim.aim.on && sim.dog.on && !sim.leave(sim.aim.dx, sim.aim.dy)) log.note("noway", { a: Math.round(Math.atan2(sim.aim.dy, sim.aim.dx) * 180 / Math.PI), on: sim.dog.on });
    if (sim.aim.on) { log.pull = { far: Math.round(far), shot: shot > 0 ? Math.round(now - shot) : -1 }; haptic.drag(); if (!started) { started = true; title.dataset.off = "1"; hush(); } }
    sim.release();
  };
  const lose = () => { finger = null; spent = onHim = false; close(false); sim.drop(); };

  const touchDown = (e: TouchEvent) => {
    sfx.wake();
    const now = Array.from(e.touches), fresh = Array.from(e.changedTouches);
    if (now.length > most) { most = now.length; put(ver, `${most} at once`); }
    // a finger whose end never came isn't holding anything
    if (finger !== null && !now.some((t) => t.identifier === finger)) lose();
    for (const t of fresh) {
      if (finger !== null) { if (t.identifier !== finger) { if (e.cancelable) e.preventDefault(); fire(e.timeStamp); } }
      else if (t.target === canvas) press(t.identifier, t, e.timeStamp);
    }
  };
  const touchMove = (e: TouchEvent) => { for (const t of Array.from(e.changedTouches)) if (t.identifier === finger) { at = place(t); aim(e.timeStamp); } };
  // iOS lets a page make sound only once a finger has lifted
  const touchUp = (e: TouchEvent) => { sfx.wake(); for (const t of Array.from(e.changedTouches)) if (t.identifier === finger) let_fly(e.timeStamp); };
  const touchLost = (e: TouchEvent) => { for (const t of Array.from(e.changedTouches)) if (t.identifier === finger) lose(); };

  const other = (e: PointerEvent) => touches && e.pointerType !== "mouse";
  const down = (e: PointerEvent) => {
    if (other(e)) return;
    sfx.wake();
    if (finger !== null) { if (e.pointerId !== finger || e.button > 0) fire(e.timeStamp); return; }
    if (e.button > 0 || e.target !== canvas) return;
    if (press(e.pointerId, e, e.timeStamp)) try { canvas.setPointerCapture(e.pointerId); } catch { /* a pointer the page made up */ }
  };
  const move = (e: PointerEvent) => { if (other(e) || e.pointerId !== finger) return; at = place(e); aim(e.timeStamp); };
  const up = (e: PointerEvent) => { if (other(e) || e.pointerId !== finger || (e.pointerType === "mouse" && e.button > 0)) return; let_fly(e.timeStamp); };
  const lost = (e: PointerEvent) => { if (!other(e) && e.pointerId === finger) lose(); };
  // a mouse has one pointer, so its other button (or the space bar) is the second finger
  const second = (e: MouseEvent) => { if (e.button > 0 && finger !== null) fire(e.timeStamp); };
  const key = (e: KeyboardEvent) => { if (e.key === "Escape") { if (open.to) bench(false); close(false); } if ("123".includes(e.key) && e.key && sim.arm(+e.key as 1 | 2 | 3)) { close(false); say(NAMES[+e.key], 1.2); } if ((e.key === " " || e.key === "f") && !e.repeat) { e.preventDefault(); if (finger !== null) fire(e.timeStamp); else if (!open.to) cut(); } };
  const no = (e: Event) => e.preventDefault();
  frame.addEventListener("touchstart", touchDown, { passive: false }); frame.addEventListener("touchmove", touchMove, { passive: true }); frame.addEventListener("touchend", touchUp); frame.addEventListener("touchcancel", touchLost);
  frame.addEventListener("pointerdown", down); frame.addEventListener("pointermove", move); frame.addEventListener("pointerup", up); frame.addEventListener("pointercancel", lost);
  canvas.addEventListener("mousedown", second); window.addEventListener("keydown", key);
  canvas.addEventListener("contextmenu", no); canvas.addEventListener("touchstart", no, { passive: false }); canvas.addEventListener("touchmove", no, { passive: false });
  frame.addEventListener("gesturestart", no);

  // ---- the bench: one key that slides out, then pops up (2xpop)
  const foot = el("div", "td-ver"), ver = el("span"), kept = el("span"), box = el("div", "td-bench"), inside = el("div", "td-in"), knob = el("button", "td-key") as HTMLButtonElement;
  put(ver, "eva01"); put(kept, "log off");
  knob.type = "button"; knob.innerHTML = icon("sliders", true) + icon("close", true); knob.setAttribute("aria-label", "Bench");
  foot.append(ver, kept);
  box.append(inside, knob); frame.append(box);
  const KEY = () => HUD.high * u, wide = new Sprung(KEY(), { stiffness: 280, damping: 30 }), tall = new Sprung(KEY(), { stiffness: 340, damping: 26 });
  const open = { to: false, t: 0, pull: 0, full: [0, 0] as [number, number] };
  resized = () => { if (open.to) open.full = [inside.offsetWidth, inside.offsetHeight]; else { wide.x = wide.to = tall.x = tall.to = KEY(); box.style.width = box.style.height = `${KEY()}px`; } };
  resized();
  const bench = (on: boolean) => { if (open.to === on) return; open.to = on; open.t = 0; open.full = [inside.offsetWidth, inside.offsetHeight]; knob.setAttribute("aria-expanded", String(on)); if (on) { lose(); hush(); } inside.inert = !on; haptic.select(); };
  inside.inert = true;
  const head = el("div", "td-head"), titled = el("span");
  put(titled, "Bench", { face: "big", bold: true }); head.append(titled); inside.append(head);
  // as Sr. Cubo's pop-ups are built: a name with a dotted rule after it, then a dark well with the keys in it
  let well = el("div");
  const part = (label: string) => { const b = el("div", label ? "td-break" : "td-gap"), q = el("span"); if (label) { put(q, label, { bold: true }); b.append(q); } well = el("div", "td-well"); inside.append(b, well); };
  const press_ = (b: HTMLElement, tap: () => void) => { b.onclick = () => { if (open.t < 0.32) return; tap(); haptic.select(); }; };
  const opt = (text: string, set: HTMLElement) => { const b = el("button", "td-opt") as HTMLButtonElement; b.type = "button"; put(b, text, { bold: true }); set.append(b); return b; };
  /** A setting, as his options have them: its name, and a key with what it's on now. A tap, the next. */
  const row = (label: string, names: string[], on: () => number, pick: (i: number) => void) => {
    const line = el("div", "td-row"), q = el("span", "td-label"), b = opt("", line), show = () => { put(b, names[on()], { bold: true }); b.setAttribute("aria-label", `${label}: ${names[on()]}`); };
    put(q, label); line.prepend(q); well.append(line); b.setAttribute("aria-pressed", "true"); show();
    press_(b, () => { pick((on() + 1) % names.length); show(); });
    return show;
  };
  /** Keys that are on or off, each by itself: lit is on. */
  const lamps = (...all: [name: string, on: () => boolean, flip: () => void][]) => {
    const line = el("div", "td-row td-wide"), set = el("div", "td-set");
    for (const [n, on, flip] of all) { const b = opt(n, set), show = () => b.setAttribute("aria-pressed", String(on())); press_(b, () => { flip(); show(); }); show(); }
    line.append(set); well.append(line);
  };
  part("Sling");
  row("Pull", ["Back", "Forward"], () => +push, (i) => { push = !!i; log.note("set", { set: tuned() }); });
  row("Flight", ["Arc", "Straight"], () => (sim.flight === "dart" ? 1 : 0), (i) => { sim.flight = i ? "dart" : "arc"; log.note("set", { set: tuned() }); });
  row("Grip", ["Carpet", "Anywhere"], () => +sim.bare, (i) => { sim.bare = !!i; log.note("set", { set: tuned() }); });
  const go = (room: number) => { close(false); log.note("jump", { i: room }); sim.enter(room); started = true; title.dataset.off = "1"; delete done.dataset.on; clock = 0; falls = 0; view.settle(sim); bench(false); hush(); where(room); teach(room); };
  // a world at a time or a room at a time, its name over the keys; Go goes there
  const first = L.stages.map((s) => L.rooms.findIndex((r) => r.world === s.world));
  part("Rooms");
  let look = 0;
  const worlds = row("World", ["Ship", "Station", "Fortress"], () => first.findLastIndex((i) => i <= look), (i) => where(first[i]));
  const sign = el("div", "td-sign"), rooms = el("div", "td-row td-wide"), set = el("div", "td-set td-walk"), key_ = (text: string, label: string, tap: () => void) => { const b = opt(text, set); if (label) b.setAttribute("aria-label", label); press_(b, tap); return b; };
  const step_ = (by: number) => where((look + by + L.rooms.length) % L.rooms.length);
  key_("", "The room before", () => step_(-1)).innerHTML = icon("left", true); key_("Go", "Go to that room", () => go(look)).setAttribute("aria-pressed", "true"); key_("", "The next room", () => step_(1)).innerHTML = icon("right", true);
  rooms.append(set); well.append(sign, rooms);
  const where = (i: number) => { look = i; put(sign, `${i + 1} ${L.rooms[i].name}`); worlds(); };
  where(0);
  part("");
  const loud = (): [string, () => boolean, () => void] => ["Sound", () => sfx.on, () => { sfx.on = !sfx.on; if (sfx.on) sfx.wake(); }];
  if (route) lamps(["Route", () => route.on, () => { route.on = !route.on; log.note("set", { set: tuned() }); }], loud()); else lamps(loud());
  inside.append(foot);
  knob.onclick = () => bench(!open.to);
  // pull it down, or push it right, and it folds
  let grab: { id: number; x: number; y: number } | null = null;
  box.addEventListener("pointerdown", (e) => { e.stopPropagation(); sfx.wake(); if (open.to) grab = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  const drag = (e: PointerEvent) => { if (grab?.id === e.pointerId) open.pull = Math.max(0, e.clientY - grab.y, e.clientX - grab.x); };
  const let_go = (e: PointerEvent) => { if (grab?.id !== e.pointerId) return; grab = null; if (open.pull > 70) bench(false); open.pull = 0; };
  window.addEventListener("pointermove", drag); window.addEventListener("pointerup", let_go); window.addEventListener("pointercancel", let_go);

  const again = el("button", "td-opt td-again") as HTMLButtonElement;
  again.type = "button"; again.onclick = () => go(0); again.setAttribute("aria-pressed", "true"); put(again, "Climb again", { bold: true });
  const over_ = el("div", "td-head"), top = el("span"), room_ = el("div", "td-well"), sum = el("p", "td-sum"), fell = el("p", "td-fell");
  put(top, "Top of the tower", { face: "big", bold: true }); over_.append(top); room_.append(sum, fell); done.append(over_, room_, again);
  done.addEventListener("pointerdown", (e) => e.stopPropagation());

  // ---- what happens
  const hear = (e: Ev) => {
    dog.hear(e, sim); view.hear(e, sim); log.hear(e);
    const t = e.t;
    // the light he threw waits for him, till he has hold of something or something has hold of him
    if (t === "sling") view.flare.throw(); else if (t === "land" || t === "alight" || t === "catch" || t === "grab" || t === "port" || t === "hurt" || t === "dead" || t === "room") view.flare.out();
    if (t === "sling") { sfx.play("sling", e.power); if (sim.L.swaps.some((q) => Math.abs(q.y - sim.dog.y) < 700)) sfx.play("swap", sim.phase); }
    else if (t === "roll") sfx.play(e.dir === 0 ? "soar" : "roll");
    else if (t === "caught") sfx.play("zap");
    else if (t === "through") { sfx.play("through"); haptic.select(); }
    else if (t === "slash") sfx.play("slash");
    else if (t === "room") {
      const q = L.rooms[e.i], last = L.rooms[e.i - 1];
      where(e.i);
      // a new world says its name first
      if (last && last.world !== q.world) { say(L.stages.find((s) => s.world === q.world)!.name, 1.7); next = q.hint ?? ""; } else if (q.hint) teach(e.i); else hush();
    } else if (t === "back") { if (started) teach(sim.room, 5); }
    else if (t === "port") { sfx.play("suck"); haptic.select(); hush(); }
    // behind him the wheel spins, and bites with its own clank (view.ts); before him it only turns
    else if (t === "shut" && e.i <= sim.at) sfx.play("spins");
    else if (t === "shut" || t === "open") sfx.play(t);
    else if (t === "cell") { if (Math.abs(L.cells[e.i].y - sim.dog.y) < 640) { sfx.play(e.on ? "lit" : "cell"); if (!e.on) { freeze = 0.05; haptic.select(); } } }
    else if (t === "gun") { sfx.play("take", e.kind); haptic.complete(); }
    else if (t === "arm") { sfx.play("arm", e.kind); }
    else if (t === "nothing") sfx.play("dry");
    // nothing lies over the glass; and if he puts it away without a shot, the room says it again
    else if (t === "scope") { sfx.play(e.on ? "scope" : "home"); haptic.select(); if (e.on) hush(); else if (!told.has("ray")) teach(sim.room); }
    else if (t === "ray") { told.add("ray"); hush(); sfx.play("ray"); freeze = 0.07; }
    else if (t === "trap") { sfx.play("alarm"); haptic.error(); hush(); }
    else if (t === "clear") sfx.play("bone");
    else if (t === "live") { if (Math.abs(L.beams[e.i].y - sim.dog.y) < 420) sfx.play("zap"); }
    else if (t === "cut") sfx.play("cut", e.n);
    else if (t === "strike") { if (!e.dull) sfx.play("strike"); freeze = e.dull ? 0.03 : 0.055; haptic.select(); }
    else if (t === "alight") sfx.play("land", 0.12);
    else if (t === "land") sfx.play("land", Math.min(1, e.speed / 950));
    else if (t === "catch") { sfx.play("catch"); haptic.select(); }
    else if (t === "up" || t === "teeter") sfx.play(t);
    else if (t === "bump") { sfx.play("bump"); once("bump", L.rooms[sim.room].world === "O" ? "Bare metal is slippery. Moss isn't" : "He only holds on to the pale carpet", 3.2); }
    else if (t === "spring") { sfx.play("spring", e.n - 1); freeze = 0.045; haptic.select(); }
    else if (t === "shot") { sfx.play(e.gun === 2 ? "rifle" : "shot"); freeze = e.gun === 2 ? 0.02 : 0.035; }
    else if (t === "crate") { sfx.play("crate"); freeze = 0.05; }
    else if (t === "boom") { sfx.play("boom"); freeze = 0.07; }
    else if (t === "foe") { sfx.play("boom", 0.6); freeze = 0.06; }
    else if (t === "turret") { sfx.play(e.dead ? "boom" : "crate"); freeze = 0.05; }
    else if (t === "hurt" || t === "dead") { sfx.play("hurt"); freeze = 0.08; haptic.error(); if (e.by === "beam" && /rolls|slide/.test(L.rooms[sim.room].hint ?? "")) teach(sim.room); if (t === "dead") { falls++; lose(); } }
    else if (t === "hatch") { sfx.play("hatch"); haptic.complete(); }
    else if (t === "won") { sfx.play("won"); const s = Math.round(clock); put(sum, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, { face: "big", bold: true }); put(fell, falls === 0 ? "without a fall" : falls === 1 ? "one fall" : `${falls} falls`); done.dataset.on = "1"; lose(); hush(); }
    else if (t === "grab" || t === "clang") { sfx.play(t); haptic.select(); if (t === "clang") freeze = 0.03; }
    else if (t === "door") { sfx.play(e.what === "laugh" ? "laugh" : "guard", sim.doors[e.i].next - 1); freeze = 0.05; if (e.what === "open") sfx.play("boom", 0.6); }
    else if (t === "zap") { if (Math.abs(L.zaps[e.i].y - sim.dog.y) < 220) sfx.play("zap"); }
    else if (t === "hiss" || t === "spines") { if (Math.abs(sim.foes[e.i].y - sim.dog.y) < 320) sfx.play(t); }
    else if (t === "step") sfx.play("land", 0.4);
    else if (t === "dry" || t === "reload" || t === "bone" || t === "toast" || t === "charge" || t === "bolt") sfx.play(t);
  };

  let raf = 0, last = 0, left = 0, slow = 0, frames = 0, paused = false;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const took = last ? now - last : 0, real = Math.min(0.05, took ? took / 1000 : 0.016);
    last = now;
    if (paused) return;
    // a phone that can't keep up gets fewer pixels, not fewer frames
    if (real > 0.0215) slow++;
    if (++frames === 90) { if (slow > 45 && sharp > 1.3) { sharp *= 0.8; size(); } frames = slow = 0; }
    step(real);
    log.step(real, took);
    render();
  };
  const step = (real: number) => {
    open.t += real;
    if (!open.to) {
      // time thickens while he aims: a lot in the air, but only for so long
      const d = sim.dog;
      air = d.on || d.port >= 0 ? 0 : sim.aim.on ? air + real : air;
      // with his eye to the glass it nearly stops, for longer
      const glass = sim.scope.on, long = glass ? 2.6 : 1.3, thick = glass ? 0.16 : 0.26;
      let rate = d.port >= 0 ? 1 : sim.aim.on ? (d.on ? (glass ? 0.22 : 0.6) : air < long ? thick : Math.min(1, thick + (air - long) * 1.5)) : 1;
      // a finger down in the middle of a flight already slows it a little: his second move is on its way
      if (rate === 1 && !d.on && d.port < 0 && finger !== null && !spent && !d.roll && air < long) { rate = TOUCHED; air += real; }
      if (freeze > 0) { freeze -= real; rate = 0.02; }
      // he has all the time in the world to choose
      if (wheel.on) rate = 0.03;
      const dt = real * rate;
      left += dt;
      while (left >= 1 / 120) { left -= 1 / 120; sim.step(1 / 120); }
      const ev = sim.ev; sim.ev = []; ev.forEach(hear);
      // a shot's kick is quick, however thick the time around it
      dog.hung = air;
      dog.step(freeze > 0 ? dt : Math.max(dt, real * (dog.reels ? 1 : 0.5)), sim);
      if (dog.cue) { sfx.play(dog.cue); dog.cue = ""; }
      if (started && !sim.won) clock += real;
      if (d.down > 0.95) { sim.revive(); view.settle(sim); }
      if (onHim && finger !== null) { if (far > PULL.min || sim.aim.on || fired || sim.dog.down) onHim = false; else if (performance.now() - since > REST) offer(); }
      if (wheel.on && (sim.dog.down || sim.won)) close(false);
      wheel.step(real, sim);
      if (finger !== null && !sim.aim.on && !wheel.on) aim();
      showAim += ((sim.aim.on ? 1 : 0) - showAim) * (1 - Math.exp(-24 * real));
      const pulled = finger !== null ? Math.hypot(at.x - from.x, at.y - from.y) / unit : 0, ring = finger !== null && !sim.scope.on && !spent && far > back() + 14 ? (home ? 1 : Math.max(0, Math.min(1, 1 - (pulled - back()) / 26))) : 0;
      near += (ring - near) * (1 - Math.exp(-26 * real));
      view.hud += ((started ? 1 : 0) - view.hud) * (1 - Math.exp(-7 * real));
      view.step(freeze > 0 ? dt : Math.max(dt, real * 0.35), sim);
      if (view.cue) { if (view.cue === "lock") haptic.select(); sfx.play(view.cue); view.cue = ""; }
      promise = sim.aim.on && !sim.scope.on && !d.down ? sim.path(sim.aim.dx, sim.aim.dy, sim.aim.power) : null;
      view.flare.step(real, promise, promise ? 1 : 0, L); view.beckon.step(real, sim, finger !== null); view.box.step(real, started ? d.gun : 0);
      const w = world(at); view.look(real, sim.scope.on, w.x, w.y, sim.scope);
    }
    if (hintFor > 0 && (hintFor -= real) <= 0) { hush(); if (next) { const i = sim.room; next = ""; teach(i); } }
    // the bench, on its two springs
    const [fw, fh] = open.full;
    wide.to = open.to ? fw : open.t > 0.12 || tall.x < KEY() + 30 ? KEY() : wide.to; tall.to = open.to && open.t > 0.18 ? fh - open.pull * 0.6 : KEY();
    if (!wide.still || !tall.still || closing !== open.to) {
      wide.step(real); tall.step(real); closing = open.to;
      box.style.width = `${Math.round(wide.x / u) * u}px`; box.style.height = `${Math.round(tall.x / u) * u}px`;
      frame.style.setProperty("--k", String(Math.max(0, Math.min(1, (tall.x - KEY()) / Math.max(1, fh - KEY())))));
    }
  };
  let promise: ReturnType<Sim["path"]> = null;
  const render = () => {
    const A = world(from), B = world(at);
    view.draw(sim, dog, finger !== null && !spent && !sim.scope.on && !wheel.on ? { x: A.x, y: A.y, px: B.x, py: B.y, back: back(), near, off: home, power: sim.aim.on ? sim.aim.power : 0 } : null, promise, showAim, alive(performance.now()), wheel);
    route?.draw(sim.room, view.cam, unit, canvas.clientWidth, canvas.clientHeight, u);
  };
  const seen = () => { paused = document.hidden; last = 0; if (paused) { log.flush(); sfx.sleep(); } else if (started) sfx.wake(); };
  const leaving = () => log.flush();
  document.addEventListener("visibilitychange", seen); window.addEventListener("pagehide", leaving);
  raf = requestAnimationFrame(tick);
  say(touch ? "Pull back anywhere, let go to fly" : "Drag back anywhere, let go to fly", 1e9);

  return {
    sim, view, dog, wheel, paint, go, bench, log, PULL,
    /** For the tests: the clock by hand. */
    hold(on: boolean) { paused = on; last = 0; }, step, render,
    stop() {
      cancelAnimationFrame(raf); watch.disconnect(); sfx.sleep(); paint.stop();
      log.flush(); document.removeEventListener("visibilitychange", seen); window.removeEventListener("pagehide", leaving); window.removeEventListener("keydown", key);
      window.removeEventListener("pointermove", drag); window.removeEventListener("pointerup", let_go); window.removeEventListener("pointercancel", let_go);
      unmount();
    },
  };
}
