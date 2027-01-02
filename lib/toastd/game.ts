// TOASTD: Turbo Orbital Ace Space Trooper Dog. The game itself: fingers in, the sim's steps, the view, the sounds, and
// the one card there is over them (./card.ts: the home page, his biscuits, a hint, the menu). Plain DOM and WebGL, so the lab's artifact and the
// app's page run the same code.
import { mountVvv } from "../../components/vvv/plain";
import { haptic } from "../histok/haptic";
import { Actor } from "./anim";
import { Paint } from "./gl";
import { Card, type Film } from "./card";
import { sheet } from "./marks";
import { buildLevel, W, type Atlas } from "./level";
import { ON_HIM, REST, Wheel } from "./wheel";
import { burst, Intro, SHOT, type Reel } from "./intro";
import { Pips } from "./pips";
import { Route, type Leg } from "./route";
import { Sfx } from "./sfx";
import { ICE, PULL, RELOAD, Sim, type Ev } from "./sim";
import { Telemetry, type Save } from "./telemetry";
import { View } from "./view";

export type Art = { atlas: Atlas; url: (name: string) => string };
/** The build, and where its play log is kept: that may take its time, or never come. */
export type Play = { build: string; save: Promise<Save | null>; /** every room's ideal way up, for the bench to draw */ route?: Leg[][]; /** what plays on the title */ film?: Film; /** and from there into the tower */ intro?: Reel };
const RADIUS = 28;
/** How fast time goes while a finger is down in the middle of a flight, before it's a sling. */
const TOUCHED = 0.5;
/** A room's hint, for hands on a mouse: its other button, or the space bar, is the second finger. */
const MOUSE: [RegExp, string][] = [[/tap with another finger/, "press space"], [/^Tap:/, "Click:"], [/tap again/, "press space again"], [/^A quick slide/, "A quick drag"]];

/** `coming`: the art, which may still be on its way. The page is there before it. */
export async function mountToastd(host: HTMLElement, coming: Art | Promise<Art>, play?: Play) {
  const { frame, stop: unmount } = mountVvv(host, { fit: "tall", radius: RADIUS, className: "td" });
  const canvas = document.createElement("canvas");
  canvas.className = "td-stage";
  frame.append(canvas);
  const card = new Card(frame, play?.film);
  card.ver.textContent = (play?.build ?? "").split("-")[0];
  card.size();
  const art = await coming;

  const L = buildLevel(art.atlas), route = play?.route && new Route(play.route, L.rooms.map((r) => r.from)), sim = new Sim(L), dog = new Actor(art.atlas.frames), sfx = new Sfx(), pips = new Pips(() => sfx.desk);
  // the title's letters open one by one, as the paintings come
  let come = 0;
  const images = await Promise.all(art.atlas.textures.map(async (t) => { const i = new Image(); i.src = art.url(t.name); await i.decode(); card.load(++come / art.atlas.textures.length); return i; }));
  const paint = new Paint(canvas, art.atlas, images, sheet()), view = new View(paint, L);

  if (route) canvas.after(route.el);
  /** What there is to say waits till the bar is down again. */
  let untold = false;
  // from the title into the tower: while it runs, the game stands behind it as its last picture has it
  const intro = new Intro(canvas, play?.intro, () => { card.back(); started = untold = true; clock = falls = 0; }, () => sfx.hush());
  card.el.before(intro.el, intro.dust.el); void play?.intro?.sound.then((b) => sfx.keep(b));
  /** He tapped and the film isn't all here: how long ago. The letters fill as the rest of it comes, and it starts by itself; a second tap goes on without it. */
  let asked = -1;
  const LATE = 20;
  const watch = () => {
    sfx.wake(); pips.go();
    if (!intro.ready) { if (intro.coming && asked < 0) { asked = 0; return; } begin(); say(HOW, 5); return; }
    asked = -1; card.load(1);
    sim.enter(0); view.settle(sim); card.where(0); hush(); log.note("intro");
    card.lend(); intro.play(card.box); void sfx.reel(() => (intro.on ? intro.at : -1));
  };

  // ---- the size of things
  let unit = 1, sharp = Math.min(3, window.devicePixelRatio || 1);
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = Math.round(w * sharp); canvas.height = Math.round(h * sharp);
    unit = w / W; view.h = h / unit; card.size(); view.head = card.foot / unit;
  };
  let started = false;
  const sized = new ResizeObserver(size);
  sized.observe(canvas); size(); view.settle(sim);

  // ---- the words
  let hintFor = 0;
  const say = (text: string, d = 4) => { card.say(text); hintFor = d; };
  /** The room whose words are still to be done: they stay up until they are, or come back after whatever else was said. In his own
   *  play they were gone after seven seconds, and he tried everything else for half a minute (30 Dec, "Slash"). */
  let lesson = -1;
  const DONE: Record<string, (e: Ev) => boolean> = {
    sling: (e) => e.t === "land", roll: (e) => e.t === "roll" && e.dir !== 0, "roll up": (e) => e.t === "roll" && e.dir === 0, "roll in the air": (e) => e.t === "roll" && e.air, second: (e) => e.t === "leap", slash: (e) => e.t === "strike",
    cells: (e) => e.t === "cell" && !e.on, shotgun: (e) => e.t === "door" && e.what === "open", musket: (e) => e.t === "cell" && !e.on, arm: (e) => e.t === "arm", sniper: (e) => e.t === "ray" && e.hits > 0, chain: (e) => e.t === "grab", swap: (e) => e.t === "land" && e.on === "floor" && sim.dog.hold >= 0 && L.solids[sim.dog.hold].swap !== undefined, spring: (e) => e.t === "spring",
    ice: (e) => e.t === "sling" && (e.from === "left" || e.from === "right"),
  };
  const hush = () => { card.say(""); hintFor = 0; };
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const told = new Set<string>();
  const once = (k: string, text: string, d?: number) => { if (told.has(k)) return; told.add(k); say(text, d); };
  let clock = 0, falls = 0, freeze = 0, air = 0, grate = 0, mutter = 0, next = "";
  /** What the room he's in has to say, as he gets there and each time it has got the better of him. */
  const teach = (i: number, d = 7) => { const { hint: q, learn } = L.rooms[i]; lesson = q && learn ? i : -1; if (q) say(touch ? q : MOUSE.reduce((s, [a, b]) => s.replace(a, b), q), learn ? Infinity : d); };

  // ---- the play log
  const tuned = () => [+push, +(sim.flight === "dart"), +sim.bare, +!!route?.on];
  const log = new Telemetry(sim, play?.build ?? "", () => ({ clock, falls, fingers: most, sharp, set: tuned() }), (state) => { card.kept.textContent = `log ${state}`; });
  play?.save.then((save) => log.connect(save), () => log.connect(null));

  // ---- fingers: the first one is the sling, any other is the trigger, wherever it lands. A phone's fingers come as
  // touches, a mouse as a pointer. An iPhone numbers its fingers below zero (Marcos: "The tap other finger to fire
  // doesn't work"), so nobody holding is null, never a number.
  /** This finger ended the film. */
  let over = false;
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
  const NAMES = ["", "Shotgun", "Musket", "Sniper"];
  const offer = () => { const p = world(at); onHim = false; sim.drop(); wheel.open(sim, p.x, p.y, view.cam, view.cam + view.h - view.head + 40); dog.asks = true; log.note("wheel"); sfx.play("wheel"); haptic.drag(); };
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
    if (card.up === "menu") { card.turn(false); return false; }
    if (sim.won || card.coming) return false;
    // the title's queue is open: this tap only puts it away
    if (card.queue.on) { card.queue.set(false); return false; }
    // enough of the film: this finger is his already, and its tap no swing of the sword
    over = intro.on; if (over) { log.note("skip", { at: +intro.at.toFixed(1) }); intro.end(); }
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
    // on the home page a tap is as good as a pull: the page goes up, and says how it's done
    else if (!started && !sim.aim.on && far < PULL.min) { watch(); return; }
    else if (!sim.aim.on && !fired && !over && far < PULL.min && now - since < 280) { view.beckon.tap(); cut(); }
    if (sim.aim.on && alive(now) < 1) { log.note("stay", { ms: Math.round(now - shot) }); sim.drop(); return; }
    if (sim.aim.on && !sim.dog.on && sim.dog.second) log.note("spent");
    if (sim.aim.on && sim.dog.on && !sim.leave(sim.aim.dx, sim.aim.dy)) log.note("noway", { a: Math.round(Math.atan2(sim.aim.dy, sim.aim.dx) * 180 / Math.PI), on: sim.dog.on });
    if (sim.aim.on) { log.pull = { far: Math.round(far), shot: shot > 0 ? Math.round(now - shot) : -1 }; haptic.drag(); if (!started) begin(); }
    sim.release();
  };
  const HOW = touch ? "Pull back anywhere, let go to fly" : "Drag back anywhere, let go to fly";
  const begin = () => { started = true; if (asked >= 0) { asked = -1; card.load(1); } card.fold(); hush(); };
  const lose = () => { finger = null; spent = onHim = false; close(false); sim.drop(); };

  const touchDown = (e: TouchEvent) => {
    sfx.wake();
    const now = Array.from(e.touches), fresh = Array.from(e.changedTouches);
    if (now.length > most) { most = now.length; card.ver.textContent = `${most} at once`; }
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
  const key = (e: KeyboardEvent) => { if (e.key === "Escape") { card.queue.set(false); card.turn(false); close(false); } if ("123".includes(e.key) && e.key && sim.arm(+e.key as 1 | 2 | 3)) { close(false); say(NAMES[+e.key], 1.2); } if ((e.key === " " || e.key === "f") && !e.repeat) { e.preventDefault(); if (finger !== null) fire(e.timeStamp); else if (card.up === "home" && !card.coming) begin(); else if (card.up === "bar") cut(); } };
  const no = (e: Event) => e.preventDefault();
  frame.addEventListener("touchstart", touchDown, { passive: false }); frame.addEventListener("touchmove", touchMove, { passive: true }); frame.addEventListener("touchend", touchUp); frame.addEventListener("touchcancel", touchLost);
  frame.addEventListener("pointerdown", down); frame.addEventListener("pointermove", move); frame.addEventListener("pointerup", up); frame.addEventListener("pointercancel", lost);
  canvas.addEventListener("mousedown", second); window.addEventListener("keydown", key);
  canvas.addEventListener("contextmenu", no); canvas.addEventListener("touchstart", no, { passive: false }); canvas.addEventListener("touchmove", no, { passive: false });
  frame.addEventListener("gesturestart", no);

  // ---- the menu
  const set = () => log.note("set", { set: tuned() });
  const go = (room: number) => { intro.end(); intro.calm(); close(false); lesson = -1; log.note("jump", { i: room }); sim.enter(room); clock = falls = 0; begin(); view.settle(sim); card.where(room); teach(room); };
  const leave = () => { intro.end(); intro.calm(); lose(); hush(); pips.arrive(); card.rise(() => { sim.enter(0); started = false; clock = falls = 0; view.settle(sim); card.where(0); }); };
  card.fill({
    rooms: L.rooms.map((q) => ({ name: q.name, world: L.stages.find((z) => z.world === q.world)!.name })), go, home: leave, again: () => go(0), haptic: () => haptic.select(), sound: pips,
    knobs: [
      { front: true, label: "Pull", names: ["Back", "Forward"], on: () => +push, pick: (i) => { push = !!i; set(); } },
      { front: true, label: "Flight", names: ["Arc", "Straight"], on: () => +(sim.flight === "dart"), pick: (i) => { sim.flight = i ? "dart" : "arc"; set(); } },
      { label: "Grip", names: ["Moss", "All"], on: () => +sim.bare, pick: (i) => { sim.bare = !!i; set(); } },
      ...(route ? [{ label: "Route", names: ["Off", "On"] as [string, string], on: () => +route.on, pick: (i: number) => { route.on = !!i; set(); } }] : []),
      { front: true, label: "Sound", names: ["Off", "On"], on: () => +sfx.on, pick: (i) => { sfx.on = !!i; if (i) sfx.wake(); } },
    ],
  });
  card.deaf = () => finger !== null;
  card.onTurn = (open) => { sfx.wake(); haptic.select(); if (open) { lose(); hush(); card.sums(clock, falls); if (!sim.won) card.where(sim.room); } else if (started && lesson === sim.room) teach(lesson); };

  // ---- what happens
  const hear = (e: Ev) => {
    dog.hear(e, sim); view.hear(e, sim); log.hear(e);
    const t = e.t;
    // the light he threw waits for him, till he has hold of something or something has hold of him
    if (lesson >= 0 && lesson === sim.room && DONE[L.rooms[lesson].learn!]?.(e)) { lesson = -1; hintFor = Math.min(hintFor, 1.1); }
    if (t === "sling" || t === "leap") view.flare.throw(); else if (t === "land" || t === "alight" || t === "catch" || t === "grab" || t === "port" || t === "hurt" || t === "dead" || t === "room") view.flare.out();
    if (t === "sling") { sfx.play("sling", e.power); if (sim.L.swaps.some((q) => Math.abs(q.y - sim.dog.y) < 700)) sfx.play("swap", sim.phase); }
    // another flight, and time to think again
    else if (t === "leap") { air = 0; sfx.play("leap", e.power); if (sim.L.swaps.some((q) => Math.abs(q.y - sim.dog.y) < 700)) sfx.play("swap", sim.phase); }
    else if (t === "roll") sfx.play(e.dir === 0 ? "soar" : "roll");
    else if (t === "caught") sfx.play("zap");
    else if (t === "through") { sfx.play("through"); haptic.select(); }
    else if (t === "slash") sfx.play("slash");
    else if (t === "room") {
      const q = L.rooms[e.i], last = L.rooms[e.i - 1];
      card.where(e.i);
      // a new world says its name first
      if (last && last.world !== q.world) { say(L.stages.find((s) => s.world === q.world)!.name, 1.7); next = q.hint ?? ""; } else if (q.hint) teach(e.i); else hush();
    } else if (t === "back") { if (started) teach(sim.room, 5); }
    else if (t === "port") { sfx.play("suck"); haptic.select(); hush(); lesson = -1; }
    // behind him the wheel spins, and bites with its own clank (view.ts); before him it only turns
    else if (t === "shut" && e.i <= sim.at) sfx.play("spins");
    else if (t === "shut" || t === "open") sfx.play(t);
    else if (t === "cell") { if (Math.abs(L.cells[e.i].y - sim.dog.y) < 640) { sfx.play(e.on ? "lit" : "cell"); if (!e.on) { freeze = 0.05; haptic.select(); } } }
    else if (t === "gun") { sfx.play("take", e.kind); haptic.complete(); }
    else if (t === "arm") { sfx.play("arm", e.kind); }
    else if (t === "nothing") sfx.play("dry");
    // the second half of the lesson comes once the glass is up; put it away, or miss, and the first half is back
    else if (t === "scope") { sfx.play(e.on ? "scope" : "home"); haptic.select(); if (lesson !== sim.room) { if (e.on) hush(); } else if (e.on) say(`Slide it onto the cell, then ${touch ? "tap again" : "press space again"}`, Infinity); else teach(sim.room); }
    else if (t === "ray") { sfx.play("ray"); freeze = 0.07; }
    else if (t === "trap") { sfx.play("alarm"); haptic.error(); hush(); }
    else if (t === "clear") sfx.play("bone");
    else if (t === "live") { if (Math.abs(L.beams[e.i].y - sim.dog.y) < 420) sfx.play("zap"); }
    else if (t === "cut") sfx.play("cut", e.n);
    else if (t === "strike") { if (!e.dull) sfx.play("strike"); freeze = e.dull ? 0.03 : 0.055; haptic.select(); }
    else if (t === "alight") sfx.play("land", 0.12);
    else if (t === "land") sfx.play("land", Math.min(1, e.speed / 950));
    else if (t === "catch") { sfx.play("catch"); haptic.select(); }
    else if (t === "up" || t === "teeter") sfx.play(t);
    else if (t === "slip") sfx.play("slip");
    else if (t === "off") { sfx.play("off"); haptic.select(); }
    else if (t === "rumble") { sfx.play("rumble"); haptic.error(); }
    else if (t === "burn") { sfx.play("burn"); freeze = 0.09; haptic.error(); if (e.hurt && sim.dog.on === null && !sim.dog.down) once("burn", "It gives you one more jump. Use it", 2.6); }
    else if (t === "bump") { sfx.play("bump"); once("bump", L.rooms[sim.room].world === "O" ? "Bare metal is slippery. Moss isn't" : "He only holds on to the pale carpet", 3.2); }
    else if (t === "spring") { sfx.play("spring", e.n - 1); freeze = 0.045; haptic.select(); }
    else if (t === "shot") { sfx.play(e.gun === 2 ? "musket" : "shot"); freeze = e.gun === 2 ? 0.02 : 0.035; }
    else if (t === "crate") { sfx.play("crate"); freeze = 0.05; }
    else if (t === "boom") { sfx.play("boom"); freeze = 0.07; }
    else if (t === "foe") { sfx.play("boom", 0.6); freeze = 0.06; }
    else if (t === "turret") { sfx.play(e.dead ? "boom" : "crate"); freeze = 0.05; }
    else if (t === "hurt" || t === "dead") { sfx.play("hurt"); freeze = 0.08; haptic.error(); if (e.by === "beam" && /rolls|slide/.test(L.rooms[sim.room].hint ?? "")) teach(sim.room); if (t === "dead") { falls++; lose(); } }
    else if (t === "hatch") { sfx.play("hatch"); haptic.complete(); }
    else if (t === "won") { sfx.play("won"); lose(); card.end(); }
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
    // behind the title there's nothing to see, and the film has the phone to itself
    if (!card.covers && !intro.covers) render();
  };
  const step = (real: number) => {
    intro.step(real, canvas.clientWidth, canvas.clientHeight, view.cam, unit);
    if (card.lent) { const { big, left } = burst(intro.since); if (intro.since > 0) card.blow(big, left, intro.about); }
    if (untold && card.here) { untold = false; say(HOW, 5); }
    if (card.up !== "menu" && !card.coming && !(intro.on && intro.t > SHOT.after)) {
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
      // his claws on the ice as long as he slides; and the lava, louder the nearer it is
      if (d.ice >= 0 && d.slide > 0) { if ((grate -= dt) <= 0) { sfx.play("scratch", Math.min(1, d.slide / ICE.most)); grate = 0.065; } } else grate = 0;
      const tide = sim.tides[sim.room];
      if (tide && tide.t >= 0 && !d.down && (mutter -= dt) <= 0) { const k = 1 - (d.y - tide.y) / 560; if (k > 0) sfx.play("simmer", Math.min(1, k)); mutter = 0.16 + Math.random() * 0.3; }
      if (started && !sim.won) clock += real;
      if (d.down > 0.95) { sim.revive(); view.settle(sim); }
      if (onHim && finger !== null) { if (far > PULL.min || sim.aim.on || fired || sim.dog.down) onHim = false; else if (performance.now() - since > REST) offer(); }
      if (wheel.on && (sim.dog.down || sim.won)) close(false);
      wheel.step(real, sim);
      if (finger !== null && !sim.aim.on && !wheel.on) aim();
      showAim += ((sim.aim.on ? 1 : 0) - showAim) * (1 - Math.exp(-24 * real));
      const pulled = finger !== null ? Math.hypot(at.x - from.x, at.y - from.y) / unit : 0, ring = finger !== null && !sim.scope.on && !spent && far > back() + 14 ? (home ? 1 : Math.max(0, Math.min(1, 1 - (pulled - back()) / 26))) : 0;
      near += (ring - near) * (1 - Math.exp(-26 * real));
      view.step(freeze > 0 ? dt : Math.max(dt, real * 0.35), sim);
      if (view.cue) { if (view.cue === "lock") haptic.select(); sfx.play(view.cue); view.cue = ""; }
      promise = sim.aim.on && !sim.scope.on && !d.down ? sim.path(sim.aim.dx, sim.aim.dy, sim.aim.power) : null;
      view.flare.step(real, promise, promise ? 1 : 0, L); view.beckon.step(real, sim, finger !== null);
      card.show(d.hearts, d.gun, d.shells, d.shells ? 1 : Math.max(0, Math.min(0.99, d.sinceShot / RELOAD[d.gun])));
      const w = world(at); view.look(real, sim.scope.on, w.x, w.y, sim.scope);
    }
    if (hintFor > 0 && (hintFor -= real) <= 0) { hush(); if (next) { const i = sim.room; next = ""; teach(i); } else if (lesson === sim.room) teach(lesson); }
    // the page goes up as soon as he pulls, and comes back down if he lets go of it
    if (!started && !card.coming && !intro.on) { if (sim.dog.roll > 0) begin(); else if (sim.aim.on) card.fold(); else if (card.up !== "home") card.rise(); }
    if (asked >= 0) { asked += real; card.load(intro.share); if (intro.ready || !intro.coming || asked > LATE) watch(); }
    card.step(real);
  };
  let promise: ReturnType<Sim["path"]> = null;
  const render = () => {
    const A = world(from), B = world(at);
    view.draw(sim, dog, finger !== null && !spent && !sim.scope.on && !wheel.on ? { x: A.x, y: A.y, px: B.x, py: B.y, back: back(), near, off: home, power: sim.aim.on ? sim.aim.power : 0 } : null, promise, showAim, alive(performance.now()), wheel);
    route?.draw(sim.room, view.cam, unit, canvas.clientWidth, canvas.clientHeight, card.foot, sharp);
  };
  const seen = () => { paused = document.hidden; last = 0; if (paused) { log.flush(); sfx.sleep(); } else if (started) sfx.wake(); };
  const leaving = () => log.flush();
  document.addEventListener("visibilitychange", seen); window.addEventListener("pagehide", leaving);
  render();
  raf = requestAnimationFrame(tick);

  return {
    sim, view, dog, wheel, paint, card, intro, go, home: leave, bench: (on: boolean) => card.turn(on), log, PULL,
    /** For the tests: the clock by hand. */
    hold(on: boolean) { paused = on; last = 0; }, step, render,
    stop() {
      cancelAnimationFrame(raf); sized.disconnect(); intro.stop(); sfx.sleep(); paint.stop();
      log.flush(); document.removeEventListener("visibilitychange", seen); window.removeEventListener("pagehide", leaving); window.removeEventListener("keydown", key);
      card.stop();
      unmount();
    },
  };
}
