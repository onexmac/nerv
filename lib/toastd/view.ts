// What the player sees, back to front: the far painting, the mist before it, the walls, what stands on them,
// the carpet, what hurts, the dog, the smoke, and a breath of mist in front of everything.
import { PORT, W, WALL, type Carpet, type Level, type Spring, type Stage, type WorldKey } from "./level";
import { COOK, GUARD, PASS, R, HEARTS, type Ev, type Sim } from "./sim";
import { ALONE, DRAWN, NEW } from "./guns";
import type { Wheel } from "./wheel";
import { Beckon } from "./beckon";
import { Flare } from "./flare";
import { LENS, beam, cell, gift, lamps, lens, port, ray, wire } from "./house";
import { glow, over, under } from "./lava";
import { muzzle, type Actor, type Pose } from "./anim";
import type { Paint, Look } from "./gl";
import { PROUD, beckon, chain, cushion, door, fire, paws, rnd, swap, zap } from "./props";
import { AIR, ARC, BLADE, FIRE, FROST, HOT, INK, LAMP, PAPER, SOOT, SPRING, WARN, mix3, type RGB } from "./palette";

type Fx = { x: number; y: number; vx: number; vy: number; rot: number; vr: number; g: number; t: number; life: number; s0: number; s1: number; keys: string[]; look: Look; fade: boolean; drag: number; /** behind him */ back?: boolean };
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const smooth = (k: number) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

/** One world ends in the middle of a floor, behind a bank of cloud that reaches this far over and under it. */
const CLOUD = 96;
/** The two lines he moves between without the picture moving, as parts of its height from its foot, and how long he has to stand still
 *  before it settles on him. */
const BAND = { lo: 0.36, hi: 0.7, wait: 0.16 };
/** How much of the room under his feet shows at the foot of the picture. */
export const UNDER = 40;
/** How long the sniper's shot hangs in the air. */
const RAY = 0.42;
/** A hydrant lighting up: until when each of its drawings shows, in seconds. It gutters like an old neon sign, catches with its
 *  lid in the air, blinks once and stays lit. */
const LIGHTS: [till: number, n: number][] = [[0.06, 1], [0.1, 0], [0.22, 1], [0.44, 2], [0.5, 3], [0.55, 1], [99, 3]], CATCH = 0.22;
/** Where the blade's tip goes in each swing of each of his ways, facing right, in radians round his middle: `flat` for one that
 *  goes round him like a ring (only the half in front of him is ever drawn), tipped by `tilt`, its centre `up` from his and `out` in front of him. */
type Sweep = { from: number; to: number; late?: number; flat?: number; tilt?: number; up?: number; out?: number };
const REACH = 58, SWEEP: Sweep[][] = [
  // from behind his hip up over his head, down past his feet, and, once he has been all the way round, down in front and behind
  [{ from: -2.45, to: 2.05 }, { from: 2.1, to: -1.55 }, { from: 0.7, to: -2.5, late: 0.052 }],
  // a whole wheel, over and down, and a ring thrown up off his hip
  [{ from: 2.5, to: -3.4 }, { from: 2.6, to: -1.3 }, { from: -3, to: 0.3, flat: 0.36, tilt: 0.36, up: -4 }],
  // up in front of his nose, round behind his back and under him, and level round his hips
  [{ from: -1.5, to: 1.5 }, { from: -3.4, to: -0.2 }, { from: -3.05, to: 0.1, flat: 0.24, tilt: 0.05, up: -8 }],
  // level at his chest, back under his paws, and over it all down to the ground
  [{ from: -3, to: 0.2, flat: 0.36, tilt: 0.24, up: -2 }, { from: -0.1, to: -3.1, flat: 0.62, up: -10 }, { from: 2.4, to: -1.6, late: 0.02 }],
  // off a wall: up in front of him, down again, and nearly all the way round, open where the wall is
  [{ from: -1.5, to: 1.4, out: 20, up: 28 }, { from: 1.6, to: -1.7, out: 4 }, { from: -2.2, to: 2.4, out: 14, up: 10 }],
  // under a ceiling: three rings round the arm he hangs from, one each way and the last one level
  [{ from: -3, to: 0.2, flat: 0.32, tilt: 0.3 }, { from: -0.05, to: -3.2, flat: 0.32, tilt: -0.26, up: -4 }, { from: -3.1, to: 0.15, flat: 0.26, up: -8 }],
];
/** That tip, from his middle: `r` out along it, at `q` of the way round. */
const rim = (w: Sweep, q: number, r: number): [number, number] => {
  const x = Math.cos(q) * r, y = Math.sin(q) * r * (w.flat ?? 1), c = Math.cos(w.tilt ?? 0), n = Math.sin(w.tilt ?? 0);
  return [x * c - y * n + (w.out ?? 0), x * n + y * c + (w.up ?? 0)];
};
/** A blade's three strengths, back to front. */
const LIT: [kind: string, look: Look][] = [["g", { mix: BLADE, a: 0.75 }], ["b", { mix: BLADE }], ["h", { mix: PAPER }]];
/** Where a spot of a drawing is, once it's turned, squashed and flipped: `x`, `y` is where its own point went. */
const spot = (q: Pose, x: number, y: number, u: number, v: number): [number, number] => { const a = u * q.sx * (q.flip ? -1 : 1), b = v * q.sy, c = Math.cos(q.rot), n = Math.sin(q.rot); return [x + a * c - b * n, y + a * n + b * c]; };
export type Drag = { x: number; y: number; px: number; py: number; /** the ring that lets go of it, how much of it shows, and whether the finger is in it */ back: number; near: number; off: boolean; power: number } | null;

export class View {
  h = 740;
  cam = -90;
  shake = 0;
  flash = 0;
  /** Dark over everything: a fall, a start again. */
  dark = 0;
  /** The bar at the head of the picture ends this far under it: nothing he has to see goes behind it. */
  head = 54;
  readonly flare = new Flare();
  readonly beckon = new Beckon();
  private fx: Fx[] = [];
  /** What the sword goes through blows up right in front of him: all of it behind him, so his face is always there. */
  private close = false;
  private t = 0;
  /** Each port: how far its wheel is round from open and how fast it goes there (in turns), its light, how much of him is in it, and
   *  how long ago it locked: that's when its hydrant comes up. */
  private ports: { at: number; to: number; v: number; k: number; busy: number; shut: number }[] = [];
  /** Is the picture on the move after him, and how fast? */
  private glide = 0; private from: number | null = null; private rests = 0;
  /** The gun he has just taken, where it lay; and where the last one went. */
  private taken: { kind: 0 | 1 | 2 | 3; x: number; y: number } | null = null;
  /** One gun into his coat and another out of it. */
  private swap: { kind: 0 | 1 | 2 | 3; old: 0 | 1 | 2 | 3 } | null = null;
  private rays: { x: number; y: number; tx: number; ty: number; t: number }[] = [];
  /** The glass: how open, and where it is on the way to staying over the finger. */
  private eye = { k: 0, v: 0, x: 0, y: 0, cx: 0, cy: 0 };
  /** A sound the tower makes by itself, for the game to play. */
  cue = "";
  /** How loud the alarm of an ambush still is. */
  private alarm = 0;
  /** How long ago the shut port before him asked for what feeds it, and how long until it asks again. */
  private ask = 99;
  private again = 1.1;
  /** Where the gun in his paws ends, as he was last drawn. */
  private tip: [number, number] | null = null;
  /** How much of the picture is being drawn: all of it, or what the glass shows. */
  private win: [number, number] = [0, 0];
  /** How long ago the blocks swapped, and each door's guards were hit. */
  private swapped = 9;
  private struck: number[][];
  /** The bands still ringing: which, where he hit it, how hard, and since when. */
  /** The last frame of smear he was in: what the blade leaves in the air as he goes on. */
  /** The swings still in the air: each goes round with him, and stays where it was if he puts the sword away. */
  private swings: { w: Sweep; t: number; x: number; y: number; face: number }[] = [];
  /** The hydrant that is lighting up, and for how long. */
  private lamp = { i: -1, t: 9 };
  /** What his claws leave on the ice, from where they bit to where he is; and how long he still smokes. */
  private marks: { x: number; top: number; foot: number; n: number; t: number; on: boolean }[] = [];
  private singed = 0; private grit = 0;
  private ring = new Map<number, { y: number; k: number; t: number }>();

  constructor(readonly p: Paint, readonly L: Level) { this.struck = L.doors.map(() => [9, 9, 9]); }

  worldAt(y: number): { a: WorldKey; b: WorldKey; k: number } {
    const st = this.L.stages;
    for (let i = 0; i < st.length - 1; i++) if (y < st[i].to + 70) return y < st[i].to - 70 ? { a: st[i].world, b: st[i].world, k: 0 } : { a: st[i].world, b: st[i + 1].world, k: smooth((y - st[i].to + 70) / 140) };
    const z = st[st.length - 1].world;
    return { a: z, b: z, k: 0 };
  }
  private airAt(y: number) { const w = this.worldAt(y), a = AIR[w.a], b = AIR[w.b]; return { haze: mix3(a.haze, b.haze, w.k), rim: mix3(a.rim, b.rim, w.k), mist: mix3(a.mist, b.mist, w.k), deep: mix3(a.deep, b.deep, w.k) }; }

  // ---- the smoke, the sparks and the bits
  private add(keys: string[], x: number, y: number, life: number, o: Partial<Fx> = {}) { this.fx.push({ x, y, vx: 0, vy: 0, rot: 0, vr: 0, g: 0, t: 0, life, s0: 1, s1: 1, look: {}, fade: true, drag: 0, back: this.close, keys, ...o }); }
  private bits(key: string, x: number, y: number, dx: number, dy: number, scale: number, nx: number, ny: number, power = 260) {
    // the drawing itself, in pieces: moved, never redrawn
    const f = this.p.atlas.frames[key], w = (f.w / f.s) * scale, h = (f.h / f.s) * scale;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const n = i * 7 + j * 3 + x + y, u = (i + 0.5) / nx - 0.5, v = 0.5 - (j + 0.5) / ny;
      this.add([key], x + u * w, y + v * h, 0.75 + rnd(n) * 0.35, {
        vx: dx * power * (0.5 + rnd(n + 1)) + u * 330, vy: dy * power * (0.5 + rnd(n + 2)) + v * 300 + 90, g: 900, vr: (rnd(n + 4) - 0.5) * 16, s0: scale, s1: scale * 0.8,
        look: { part: [i / nx, j / ny, (i + 1) / nx, (j + 1) / ny], mid: true },
      });
    }
  }
  private boom(x: number, y: number, s = 1, warm: RGB = FIRE) {
    this.add(["x.boom0"], x, y, 0.07, { s0: 0.7 * s, s1: 1.05 * s, look: { mix: PAPER, k: 0.5 }, fade: false, rot: rnd(x) * 6 });
    this.add(["x.boom1", "x.boom1", "x.boom2", "x.boom3"], x, y, 0.5, { s0: 0.62 * s, s1: 1.12 * s, look: { tint: mix3(PAPER, warm, 0.55) }, rot: rnd(y) * 6 });
    this.add(["glow"], x, y, 0.34, { s0: 120 * s, s1: 60 * s, look: { tint: warm, add: 1, a: 0.9 } });
  }

  hear(e: Ev, sim: Sim) {
    if (e.t === "bump" && this.ask > 2 && sim.gates[sim.room] && this.L.gates[sim.room].top - sim.dog.y < PORT.tall + 40) this.again = 0;
    this.close = sim.dog.sword >= 0 && ["foe", "crate", "boom", "turret", "fizz"].includes(e.t);
    const d = sim.dog, air = this.airAt(d.y), dust: RGB = mix3(PAPER, air.mist, 0.5);
    if (e.t === "sling") {
      const n: [number, number] = e.from === "floor" ? [0, 1] : e.from === "ceil" ? [0, -1] : e.from === "left" ? [1, 0] : [-1, 0];
      this.add(["x.puff0", "x.puff0", "x.puff1"], d.x - n[0] * R, d.y - n[1] * R, 0.32, { s0: 0.45, s1: 1, vx: -d.vx * 0.06, vy: -d.vy * 0.06, look: { tint: dust, a: 0.8 }, rot: rnd(d.x) * 6 });
      this.shake = Math.max(this.shake, 1.5 * e.power);
    } else if (e.t === "leap") {
      // a cloud where there was nothing to jump from, pushed the other way, and a few grains out of it to both sides
      const x = e.x - e.dx * 15, y = e.y - e.dy * 15, rot = Math.atan2(e.dy, e.dx) - Math.PI / 2;
      this.add(["glow"], x, y, 0.16, { s0: 26, s1: 66, look: { mix: PAPER, a: 0.75 }, back: true });
      this.add(["x.dust"], x, y, 0.3, { s0: 0.3, s1: 0.8, rot, vx: -e.dx * 90, vy: -e.dy * 90, drag: 5, look: { tint: mix3(PAPER, dust, 0.4), a: 0.95 }, back: true });
      for (const w of [-1, 1]) this.add(["x.puff0", "x.puff0", "x.puff1"], x, y, 0.3, { s0: 0.2, s1: 0.6, vx: -e.dx * 70 - w * e.dy * 95, vy: -e.dy * 70 + w * e.dx * 95, drag: 4, look: { tint: dust, a: 0.8 }, rot: rnd(x + w) * 6, back: true });
      for (let i = 0; i < 6; i++) { const w = i % 2 ? 1 : -1, v = 120 + rnd(x + i) * 170; this.add(["dot"], x, y, 0.2 + rnd(i + y) * 0.14, { vx: (-e.dx * 0.6 - w * e.dy) * v, vy: (-e.dy * 0.6 + w * e.dx) * v, drag: 5, s0: 2.2, s1: 0.6, look: { mix: PAPER }, fade: false }); }
      this.shake = Math.max(this.shake, 1);
    } else if (e.t === "slash") {
      this.add(["glow"], d.x - d.face * 20, d.y - 4 + sim.stood(), 0.16, { s0: 30, s1: 74, look: { mix: PAPER, a: 0.8 }, back: true });
      if (e.on === "floor") this.add(["x.puff0", "x.puff1"], d.x, d.y - R + 4, 0.26, { s0: 0.24, s1: 0.62, vy: 10, drag: 4, look: { tint: dust, a: 0.7 }, rot: rnd(d.x) * 6, back: true });
    } else if (e.t === "alight") {
      this.add(["x.dust"], d.x, d.y - R, 0.28, { s0: 0.36, s1: 0.62, look: { tint: dust, a: 0.5 } });
    } else if (e.t === "cut") {
      // the blade goes round him, and sparks come off its tip the way it goes
      const w = SWEEP[Math.max(0, d.style)][e.n - 1], way = Math.sign(w.to - w.from), [mx, my] = sim.hub();
      this.swings.push({ w, t: 0, x: mx, y: my, face: d.face });
      for (let i = 0; i < 4 + e.n * 2; i++) {
        const q = w.from + (w.to - w.from) * (0.35 + 0.6 * rnd(d.x + i * 3 + e.n)), v = way * (240 + rnd(d.y + i) * 260), [x, y] = rim(w, q, REACH), [ax, ay] = rim({ ...w, up: 0, out: 0 }, q + Math.PI / 2, v);
        this.add(["dot"], mx + d.face * x, my + y, 0.2 + rnd(i + e.n) * 0.16, { vx: d.face * ax + d.vx * 0.4, vy: ay + d.vy * 0.4, drag: 6, s0: 2.4, s1: 0.5, look: { mix: i % 2 ? BLADE : PAPER }, fade: false });
      }
      if (e.n === 3) this.shake = Math.max(this.shake, 2.5);
    } else if (e.t === "strike") {
      // what it went through: one white line across it, the way the swing goes and never along his arm, and a flash
      const [mx, my] = sim.hub(), r = Math.atan2(e.y - my, e.x - mx) + Math.PI / 2 - [0.35, -0.35, -0.55][Math.max(0, d.cut - 1)] * d.face, l = e.dull ? 34 : 104, c = Math.cos(r), n = Math.sin(r);
      if (!e.dull) for (const [k, look] of [[7, { mix: BLADE }], [3.2, { mix: PAPER }]] as const) this.add(["line"], e.x, e.y, 0.13, { s0: k, s1: 0.4, rot: r, look, fade: false, drag: l, back: true });
      this.add(["glow"], e.x, e.y, 0.14, { s0: e.dull ? 34 : 70, s1: 24, look: { mix: PAPER, a: 0.9 } });
      for (let i = 0; i < 6; i++) { const w = i % 2 ? 1 : -1, v = 180 + rnd(e.x + i) * 240, q = (rnd(e.y + i * 5) - 0.5) * 0.9; this.add(["dot"], e.x + c * w * 10, e.y + n * w * 10, 0.22 + rnd(i) * 0.14, { vx: (c + q * n) * w * v, vy: (n - q * c) * w * v + (e.dull ? 80 : 0), drag: 5, s0: 2.8, s1: 0.5, look: { mix: e.dull ? FIRE : PAPER }, fade: false }); }
      this.shake = Math.max(this.shake, e.dull ? 2 : 5);
    } else if (e.t === "roll" || e.t === "skid") {
      // the ground answers twice: where he throws himself, and where he brakes
      const w = d.way, on = !!d.on, go = e.t === "roll";
      if (go && e.dir === 0) {
        // up: off the ground it goes out to both sides, in the air it drops away under him
        for (const q of e.air ? [0] : [-1, 1]) this.add(["x.puff0", "x.puff0", "x.puff1"], d.x + q * 12, d.y - R + (e.air ? 0 : 5), 0.36, { s0: 0.3, s1: e.air ? 0.9 : 0.75, vx: q * 90, vy: e.air ? -90 : 12, drag: 4, look: { tint: dust, a: 0.8 }, rot: rnd(d.x + q) * 6 });
        if (!e.air) this.shake = Math.max(this.shake, 1.5);
      } else if (on) this.add(["x.puff0", "x.puff0", "x.puff1"], d.x + (go ? -w * 14 : w * 24), d.y - R + 6, 0.34, { s0: 0.26, s1: go ? 0.72 : 0.6, vx: go ? -w * 46 : w * 70, vy: 14, drag: 4, look: { tint: dust, a: 0.8 }, rot: rnd(d.x) * 6 });
      else this.add(["x.puff0", "x.puff1"], d.x - w * 18, d.y, 0.26, { s0: 0.3, s1: 0.75, vx: -w * 60, drag: 4, look: { tint: dust, a: 0.6 }, rot: rnd(d.x) * 6 });
    } else if (e.t === "caught") {
      this.add(["glow"], d.x, d.y, 0.14, { s0: 110, s1: 60, look: { tint: ARC, add: 1, a: 1 } });
      this.shake = Math.max(this.shake, 3);
    } else if (e.t === "through") {
      // the ball is what saved him, and it shows: the current jumps off him, away along the beam
      const b = this.L.beams[e.i], l = Math.hypot(b.tx - b.x, b.ty - b.y) || 1, ux = (b.tx - b.x) / l, uy = (b.ty - b.y) / l;
      this.add(["glow"], e.x, e.y, 0.2, { s0: 96, s1: 40, look: { tint: ARC, add: 1, a: 0.9 } });
      for (let i = 0; i < 16; i++) { const w = i % 2 ? 1 : -1, v = 190 + rnd(e.x + i) * 340, q = (rnd(e.y + i * 5) - 0.5) * 0.9; this.add(["dot"], e.x + ux * w * 14, e.y + uy * w * 14, 0.24 + rnd(i) * 0.22, { vx: (ux - q * uy) * w * v, vy: (uy + q * ux) * w * v, drag: 4, s0: 3, s1: 0.5, look: { mix: i % 3 ? PAPER : ARC }, fade: false }); }
      this.shake = Math.max(this.shake, 2.5);
    } else if (e.t === "land") {
      const hard = Math.min(1, e.speed / 950), r = e.on === "floor" ? 0 : e.on === "ceil" ? Math.PI : e.on === "left" ? -Math.PI / 2 : Math.PI / 2;
      const n: [number, number] = e.on === "floor" ? [0, -1] : e.on === "ceil" ? [0, 1] : e.on === "left" ? [-1, 0] : [1, 0];
      this.add(["x.dust"], d.x + n[0] * R, d.y + n[1] * R, 0.34, { s0: 0.42 + 0.2 * hard, s1: 0.75 + 0.35 * hard, rot: r, look: { tint: dust, a: 0.5 + 0.45 * hard } });
      this.shake = Math.max(this.shake, 5 * hard * hard);
    } else if (e.t === "catch" || e.t === "up" || e.t === "teeter") {
      // dust off the corner when he catches on, on the ledge's side and never over his face; when he's up or lands on the brink a few grains fall too
      const l = d.lip, x = e.t === "teeter" ? d.brink ?? d.x : l ? l.x : d.x, y = e.t === "teeter" ? d.y - R : l ? l.y : d.y, out = e.t === "teeter" ? d.tilt : l ? -l.way : 1, big = e.t === "catch";
      this.add(["x.puff0", "x.puff0", "x.puff1"], x + (big ? -out * 26 : out * 3), y + 3, 0.3, { s0: 0.2, s1: big ? 0.46 : 0.5, vx: big ? -out * 60 : out * 40, vy: 8, drag: 4, look: { tint: dust, a: 0.8 }, rot: rnd(x + y) * 6 });
      if (!big) for (let i = 0; i < 3; i++) this.add(["dot"], x + out * 2, y - 2, 0.6 + rnd(x + i) * 0.2, { vx: out * (20 + rnd(y + i) * 60), vy: 30 + rnd(i * 3 + x) * 70, g: 700, s0: 1.7 + rnd(i + y) * 1.2, s1: 0.8, look: { tint: dust } });
      if (big) this.shake = Math.max(this.shake, 2.5);
    } else if (e.t === "spring") {
      const s = this.L.springs[e.i], out = s.on === "left" ? 1 : -1, k = Math.min(1, e.speed / 900);
      this.ring.set(e.i, { y: e.y, k, t: 0 });
      // the light goes into the wall and the sparks fly off above and below him: never over his face
      this.add(["glow"], s.x - out * 26, e.y, 0.3, { s0: 44 + 30 * k, s1: 84, look: { tint: SPRING, add: 1, a: 0.8 } });
      for (let i = 0; i < 9; i++) { const up = i % 2 ? 1 : -1, q = up * (0.75 + rnd(e.y + i) * 0.7), v = 160 + rnd(e.x + i * 3) * 260; this.add(["dot"], s.x + out * 6, e.y + up * (30 + rnd(i) * 10), 0.3 + rnd(i + e.y) * 0.2, { vx: out * Math.cos(q) * v, vy: Math.sin(q) * v, drag: 5, s0: 2.6, s1: 0.6, look: { mix: mix3(SPRING, PAPER, i % 3 ? 0.35 : 0.9) } }); }
      this.shake = Math.max(this.shake, 3.5 * k);
    } else if (e.t === "bump") {
      this.add(["x.puff0", "x.puff1"], d.x + (e.on === "right" ? R : e.on === "left" ? -R : 0), d.y + (e.on === "ceil" ? R : 0), 0.24, { s0: 0.3, s1: 0.6, look: { tint: dust, a: 0.75 } });
      this.shake = Math.max(this.shake, 2);
    } else if (e.t === "slip" || e.t === "off") {
      // the ice gives: slivers off his claws; and where it ends, a few pieces of it go with him
      const on = e.t === "off" ? e.on : d.on, x = e.t === "off" ? e.x : d.x, y = e.t === "off" ? e.y : d.y, out = on === "right" ? -1 : 1, big = e.t === "off";
      for (let i = 0; i < (big ? 7 : 3); i++) this.add([big && i % 3 ? `x.chip${Math.floor(rnd(x + i * 5) * 4)}` : `x.shave${i % 3}`], x - out * (R - 3), y + (big ? 14 : 30) - rnd(i + y) * 26, 0.6 + rnd(i) * 0.3, { vx: out * (30 + rnd(y + i) * 130), vy: 40 + rnd(i * 3 + x) * 130, g: 820, vr: (rnd(i + x) - 0.5) * 18, s0: 0.55 + rnd(i * 7) * 0.5, s1: 0.4, look: { flip: out < 0 }, back: true });
      this.shake = Math.max(this.shake, big ? 1.6 : 0.8);
    } else if (e.t === "rumble") this.shake = Math.max(this.shake, 6);
    else if (e.t === "burn") {
      // it swallows his behind and spits him out: a crown where he went in, and gobs of it after him
      this.add(["x.crown"], d.x, e.y - 4, 0.42, { s0: 0.5, s1: 1.15, look: { rim: 0.4 } });
      this.add(["glow"], d.x, e.y + 10, 0.3, { s0: 90, s1: 150, look: { tint: HOT, add: 1, a: 0.9 } });
      for (let i = 0; i < 9; i++) this.add([`x.drop${i % 4}`], d.x + (rnd(i + d.x) - 0.5) * 40, e.y + 6, 0.8, { vx: (rnd(i * 3 + d.x) - 0.5) * 420, vy: 260 + rnd(i * 5) * 330, g: 1150, vr: (rnd(i) - 0.5) * 9, s0: 0.7 + rnd(i + 2) * 0.7, s1: 0.4, fade: false });
      this.singed = e.hurt ? 1.5 : 0.7;
      this.shake = Math.max(this.shake, 8);
    } else if (e.t === "gun") {
      const g = this.L.guns[e.i];
      this.taken = { kind: e.kind, x: g.x, y: g.y };
      // the one he had goes over his shoulder and into his coat
      this.swap = e.old ? { kind: 0, old: e.old } : null;
      this.add(["glow"], g.x, g.y, 0.3, { s0: 60, s1: 120, look: { tint: FIRE, add: 1, a: 0.6 } });
      for (let i = 0; i < 10; i++) { const q = i * 0.628; this.add(["dot"], g.x, g.y, 0.5, { vx: Math.cos(q) * 190, vy: Math.sin(q) * 190, drag: 5, s0: 3, s1: 0.4, look: { mix: i % 2 ? PAPER : FIRE } }); }
    } else if (e.t === "arm") {
      this.swap = { kind: e.kind, old: e.old };
      for (let i = 0; i < 6; i++) { const q = 0.5 + i * 0.43; this.add(["dot"], d.x - d.face * 10, d.y + 30, 0.35, { vx: Math.cos(q) * 150, vy: Math.sin(q) * 170, g: 500, drag: 3, s0: 2.4, s1: 0.4, look: { mix: i % 2 ? PAPER : FIRE } }); }
    } else if (e.t === "ray") {
      this.rays.push({ x: e.x, y: e.y, tx: e.tx, ty: e.ty, t: 0 });
      this.add(["x.puff0", "x.puff0", "x.puff1"], e.x, e.y, 0.6, { s0: 0.6, s1: 1.5, drag: 4, look: { tint: dust, a: 0.8 }, rot: rnd(d.y) * 6 });
      this.shake = 12; this.flash = 0.16;
    } else if (e.t === "cell") {
      const c = this.L.cells[e.i];
      if (e.on) { this.add(["glow"], c.x, c.y, 0.4, { s0: 90, s1: 30, look: { tint: ARC, add: 1, a: 1 } }); return; }
      // the glass goes, and what was in it
      this.add(["x.boom0"], c.x, c.y, 0.08, { s0: 0.3, s1: 0.55, look: { mix: PAPER, k: 0.6 }, fade: false, back: true });
      for (let i = 0; i < 14; i++) { const q = Math.atan2(e.dy, e.dx) + (rnd(i + c.x) - 0.5) * 3.4, v = 130 + rnd(i * 3 + c.y) * 260; this.add(["dot"], c.x, c.y, 0.35 + rnd(i) * 0.3, { vx: Math.cos(q) * v, vy: Math.sin(q) * v + 60, g: 700, drag: 1.5, s0: 2.8, s1: 0.6, look: { mix: i % 3 ? ARC : PAPER }, fade: false, back: true }); }
      this.shake = Math.max(this.shake, 4);
    } else if (e.t === "port") {
      // it takes him: everything loose goes in with him
      const g = this.L.gates[e.i], y = g.top - PORT.tall;
      this.add(["glow"], g.x, y, 0.3, { s0: 150, s1: 50, look: { tint: air.rim, add: 1, a: 0.9 } });
      for (let i = 0; i < 14; i++) { const q = Math.PI * (1 + rnd(d.x + i)), l = 70 + rnd(i * 3 + d.y) * 60; this.add(["dot"], g.x + Math.cos(q) * l, y + Math.sin(q) * l, 0.22, { vx: -Math.cos(q) * l * 4.4, vy: -Math.sin(q) * l * 4.4, s0: 2.6, s1: 0.8, look: { mix: PAPER }, fade: false }); }
    } else if (e.t === "room") {
      // and out of it on top, like a cork
      const g = this.L.gates[e.i - 1];
      if (!g) return;
      for (const q of [-1, 1]) this.add(["x.puff0", "x.puff0", "x.puff1"], g.x + q * 9, g.top + 4, 0.4, { s0: 0.3, s1: 0.85, vx: q * 100, vy: 60, drag: 4, look: { tint: dust, a: 0.85 }, rot: q });
      for (let i = 0; i < 10; i++) { const q = 0.5 + (i / 9) * 2.14, v = 170 + rnd(i + g.x) * 170; this.add(["dot"], g.x + Math.cos(q) * 6, g.top + 2, 0.4, { vx: Math.cos(q) * v, vy: Math.sin(q) * v, g: 620, s0: 2.6, s1: 0.6, look: { mix: i % 3 ? PAPER : air.rim }, fade: false }); }
      this.shake = Math.max(this.shake, 2.5);
    } else if (e.t === "trap") {
      this.alarm = 1.6; this.shake = 7;
      // two of his three biscuits go to pieces
      if (e.first) for (const i of [1, 2]) for (let j = 0; j < 7; j++) this.add(["dot"], 32 + i * 28, this.cam + this.h - this.head + 14, 0.6 + rnd(j) * 0.3, { vx: (rnd(i * 9 + j) - 0.5) * 220, vy: 90 + rnd(j * 3 + i) * 190, g: 700, s0: 3.4, s1: 1.4, look: { mix: j % 3 ? FIRE : PAPER }, fade: false });
    } else if (e.t === "clear") this.alarm = 0;
    else if (e.t === "live") return;
    else if (e.t === "shot" && e.gun === 2) {
      const r = Math.atan2(e.dy, e.dx), [mx, my] = this.tip ?? [e.x, e.y], ex = d.x + e.dx * e.reach, ey = d.y + e.dy * e.reach;
      this.add(["line"], (mx + ex) / 2, (my + ey) / 2, 0.16, { s0: 5, s1: 0.5, rot: Math.atan2(ey - my, ex - mx), drag: Math.hypot(ex - mx, ey - my), look: { mix: FIRE, a: 0.9 }, fade: false, back: true });
      this.add(["line"], (mx + ex) / 2, (my + ey) / 2, 0.12, { s0: 2.4, s1: 0.5, rot: Math.atan2(ey - my, ex - mx), drag: Math.hypot(ex - mx, ey - my), look: { mix: PAPER }, fade: false, back: true });
      this.add(["x.blast0", "x.blast1", "x.blast2"], mx, my, 0.1, { s0: 0.45, s1: 0.62, rot: r, look: { tint: mix3(PAPER, FIRE, 0.35) }, fade: false });
      this.add(["glow"], mx, my, 0.14, { s0: 80, s1: 40, look: { tint: FIRE, add: 1, a: 0.9 } });
      this.add(["glow"], ex, ey, 0.2, { s0: 26, s1: 60, look: { tint: FIRE, add: 1, a: 0.9 } });
      for (let i = 0; i < 6; i++) { const q = r + Math.PI + (rnd(i + ex) - 0.5) * 2, v = 120 + rnd(i * 5 + ey) * 180; this.add(["dot"], ex, ey, 0.25, { vx: Math.cos(q) * v, vy: Math.sin(q) * v, g: 400, s0: 2.2, s1: 0.5, look: { mix: i % 2 ? PAPER : FIRE }, fade: false }); }
      this.shake = Math.max(this.shake, 2.5); this.flash = 0.05;
    } else if (e.t === "shot") {
      const r = Math.atan2(e.dy, e.dx), warm = mix3(PAPER, FIRE, 0.35), air = !d.on, far = air ? 50 : 34, low = d.on === "floor" && e.dy < -0.14, tip = muzzle(Math.atan2(e.dy, Math.abs(e.dx)) * 180 / Math.PI, d.brink !== null && d.tilt === d.face), mx = low ? d.x + d.face * tip[0] : d.x + e.dx * far, my = low ? d.y - R + tip[1] : d.y + (air ? 0 : 8) + e.dy * far;
      this.add(["x.blast0", "x.blast1", "x.blast1", "x.blast2"], mx, my, 0.17, { s0: 0.95, s1: 1.25, rot: r, look: { tint: warm }, fade: false });
      this.add(["glow"], mx + e.dx * 30, my + e.dy * 30, 0.16, { s0: 150, s1: 90, look: { tint: FIRE, add: 1, a: 0.85 } });
      this.add(["x.puff0", "x.puff0", "x.puff1"], mx + e.dx * 22, my + e.dy * 22, 0.6, { s0: 0.5, s1: 1.15, vx: e.dx * 90, vy: e.dy * 90 + 16, drag: 4, look: { tint: dust, a: 0.75 }, rot: rnd(d.y) * 6 });
      // the pellets, as far as the nearest thing they meet
      for (let i = -3; i <= 3; i++) { const q = r + i * 0.085, v = 1150 + rnd(i + d.x) * 300; this.add(["bar"], mx, my, Math.min(0.17, e.reach / v), { vx: Math.cos(q) * v, vy: Math.sin(q) * v, rot: q, s0: 26, s1: 12, look: { mix: PAPER, a: 0.95 }, fade: false }); }
      // it leaves the gun, never across his face
      this.add(["f.shell"], air ? d.x + e.dx * 30 : d.x, air ? d.y + e.dy * 30 + 6 : d.y + 14, 0.9, { vx: -e.dx * 120 - d.face * 60, vy: 230, g: 800, vr: 13, s0: 0.62, s1: 0.62, look: { mid: true } });
      this.shake = Math.max(this.shake, 6.5); this.flash = 0.13;
    } else if (e.t === "crate") {
      const c = this.L.crates[e.i];
      this.bits(c.key, c.x, c.y, e.dx, e.dy, c.scale, 3, 3, 300);
      this.add(["x.puff0", "x.puff0", "x.puff1"], c.x, c.y, 0.45, { s0: 0.7, s1: 1.5, look: { tint: dust, a: 0.85 }, vx: e.dx * 60, vy: e.dy * 60 });
      this.shake = Math.max(this.shake, 5);
    } else if (e.t === "boom") { this.boom(e.x, e.y, 1.15); this.shake = 11; this.flash = 0.22; }
    else if (e.t === "turret") { const u = this.L.turrets[e.i]; if (e.dead) { this.boom(u.x, u.y, 0.8, HOT); this.bits("R.turret", u.x, u.y, u.dir, 0.3, 1, 3, 2, 200); this.shake = 8; } else this.add(["x.puff0", "x.puff1"], u.x + u.dir * 16, u.y, 0.2, { s0: 0.4, s1: 0.8 }); }
    else if (e.t === "foe") {
      const f = sim.foes[e.i], y = sim.middle(e.i), key = { drone: "f.drone3", toaster: "f.toaster3", vac: "f.vac5", cook: "f.cook7" }[this.L.foes[e.i].kind];
      this.add([key], f.x, y, 1.1, { vx: e.dx * 330, vy: e.dy * 260 + 210, g: 950, vr: -(Math.sign(e.dx) || 1) * 11, look: { mid: true, rim: 0.9, flip: f.dir < 0 }, fade: false });
      this.boom(f.x, y, 0.55, HOT); this.shake = Math.max(this.shake, 7);
    } else if (e.t === "bolt") { const u = this.L.turrets[e.i]; this.add(["x.puff0", "x.puff1"], u.x + u.dir * 32, u.y, 0.22, { s0: 0.3, s1: 0.7, look: { tint: mix3(PAPER, HOT, 0.4) } }); }
    else if (e.t === "toast") { const f = sim.foes[e.i]; this.add(["x.puff0", "x.puff1"], f.x, f.y + 48, 0.4, { s0: 0.3, s1: 0.8, vy: 40, look: { tint: dust, a: 0.85 } }); }
    else if (e.t === "fizz") this.add(["x.boom0"], e.x, e.y, 0.1, { s0: 0.16, s1: 0.3, look: { tint: mix3(PAPER, FIRE, 0.5) } });
    else if (e.t === "bone") { const b = this.L.bones[e.i]; for (let i = 0; i < 6; i++) this.add(["dot"], b.x, b.y, 0.5, { vx: Math.cos(i * 1.05) * 130, vy: Math.sin(i * 1.05) * 130, drag: 5, s0: 3.4, s1: 0.4, look: { mix: PAPER } }); }
    else if (e.t === "hurt" || e.t === "dead") { this.add(["x.boom0"], d.x, d.y, 0.09, { s0: 0.4, s1: 0.75, look: { mix: PAPER, k: 0.6 }, fade: false }); this.shake = 9; this.flash = 0.2; }
    else if (e.t === "grab") { const [x, y] = paws(sim, e.i); this.add(["x.puff0", "x.puff1"], x, y, 0.22, { s0: 0.22, s1: 0.5, look: { tint: dust, a: 0.7 } }); this.shake = Math.max(this.shake, 2.5); }
    else if (e.t === "swap") this.swapped = 0;
    else if (e.t === "step") { const f = sim.foes[e.i]; for (const s of [1, -1]) this.add(["x.puff0", "x.puff0", "x.puff1"], f.x + s * 22, f.y + 4, 0.3, { s0: 0.2, s1: 0.5, vx: s * 50, drag: 4, look: { tint: dust, a: 0.8 } }); this.shake = Math.max(this.shake, 2.5); }
    else if (e.t === "hiss") { const f = sim.foes[e.i]; 
      // with him on its back it blows out sideways: never over his face
      const on = d.on === "floor" && d.ride === e.i, w = -f.dir;
      for (let i = 0; i < 3; i++) this.add(["x.puff0", "x.puff1"], f.x + w * (on ? 30 : 15), f.y + (on ? 30 : 46), 0.7 + i * 0.12, { s0: 0.16, s1: 0.5, vx: w * (on ? 90 + i * 30 : 12 + i * 8), vy: on ? 6 + i * 8 : 70 + i * 26, drag: 2, look: { tint: PAPER, a: 0.7 }, rot: rnd(f.x + i) * 6 }); }
    else if (e.t === "spines") { const f = sim.foes[e.i]; this.add(["glow"], f.x, f.y + 34, 0.25, { s0: 90, s1: 40, look: { tint: HOT, add: 1, a: 0.9 } }); if (Math.abs(f.y - d.y) < 300) this.shake = Math.max(this.shake, 3); }
    else if (e.t === "clang") { const f = sim.foes[e.i], y = sim.middle(e.i) + 8, a = Math.atan2(d.y - y, d.x - f.x); for (let i = 0; i < 8; i++) { const q = a + (rnd(i + f.x) - 0.5) * 2.2, v = 170 + rnd(i * 3 + f.x) * 240; this.add(["dot"], f.x + Math.cos(a) * 20, y + Math.sin(a) * 16, 0.28 + rnd(i) * 0.15, { vx: Math.cos(q) * v, vy: Math.sin(q) * v, drag: 4, g: 500, s0: 2.4, s1: 0.5, look: { mix: i % 2 ? PAPER : FIRE } }); } }
    else if (e.t === "door") {
      const o = this.L.doors[e.i], x = GUARD(e.k);
      if (e.what === "laugh") { this.shake = Math.max(this.shake, 2); return; }
      this.struck[e.i][e.k] = 0;
      this.add(["x.boom0"], x, o.y, 0.09, { s0: 0.4, s1: 0.7, look: { mix: PAPER, k: 0.6 }, fade: false });
      this.shake = Math.max(this.shake, 6);
      // the last one lets go, and all three go down
      if (e.what === "open") { [0, 1, 2].forEach((k) => { this.add(["f.guard5"], GUARD(k), o.y, 1.5, { vx: (k - 1) * 60 + e.dx * 60, vy: 150 + rnd(k) * 90, g: 900, vr: (k - 1 || 0.5) * -4, look: { rim: 0.6 }, fade: false }); this.boom(GUARD(k), o.y, 0.45, HOT); }); this.shake = 9; }
    }
    else if (e.t === "hatch") this.lamp = { i: e.i, t: 0 };
    else if (e.t === "back") { this.fx = []; this.rays = []; this.dark = 1; this.alarm = 0; this.taken = null; }
  }

  step(dt: number, sim: Sim) {
    const d = sim.dog;
    this.t += dt;
    this.shake *= Math.exp(-11 * dt); this.flash = Math.max(0, this.flash - dt * 1.6); this.dark = Math.max(0, this.dark - dt * 3.2);
    for (const f of this.fx) { f.t += dt; f.vy -= f.g * dt; if (f.drag) { const k = Math.exp(-f.drag * dt); f.vx *= k; f.vy *= k; } f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; }
    this.fx = this.fx.filter((f) => f.t < f.life);
    for (const w of this.swings) { w.t += dt; if (d.sword >= 0) { const [x, y] = sim.hub(); Object.assign(w, { x, y, face: d.face }); } }
    this.swings = this.swings.filter((w) => w.t < (w.w.late ?? 0) + 0.2);
    this.swapped += dt; for (const s of this.struck) for (let k = 0; k < 3; k++) s[k] += dt;
    this.rays = this.rays.filter((q) => (q.t += dt) < RAY);
    this.alarm = Math.max(0, this.alarm - dt);
    this.L.gates.forEach((_, i) => {
      if (i < sim.room - 2 || i > sim.room + 1) return;
      const shut = sim.gates[i], s = (this.ports[i] ??= { at: shut ? 0.25 : 0, to: shut ? 0.25 : 0, v: 0, k: +!shut, busy: 0, shut: shut && i <= sim.at ? 9 : -1 });
      // behind him it spins one and a quarter times round and bites; for a cell or an ambush it's only the quarter
      if (shut !== (s.to % 1 !== 0)) s.to = shut ? Math.round(s.at) + (i <= sim.at ? 1.25 : 0.25) : Math.ceil(s.at);
      const was = s.at < s.to - 0.004;
      s.v += ((s.to - s.at) * 210 - s.v * 21) * dt; s.at += s.v * dt;
      if (was && s.at >= s.to - 0.004 && shut) { this.cue = "lock"; this.shake = Math.max(this.shake, 4); const g = this.L.gates[i]; for (const q of [-1, 1]) this.add(["x.puff0", "x.puff1"], g.x + q * 40, g.top + 2, 0.32, { s0: 0.24, s1: 0.6, vx: q * 90, vy: 20, drag: 4, look: { tint: PAPER, a: 0.6 }, rot: q, back: true }); if (i <= sim.at && s.shut < 0) s.shut = 0; }
      if (s.shut >= 0) s.shut += dt;
      s.k += (+!shut - s.k) * (1 - Math.exp(-(shut ? 7 : 9) * dt));
      s.busy += (+(d.port === i && d.pass < PASS.up + 0.12) - s.busy) * (1 - Math.exp(-(d.port === i ? 26 : 8) * dt));
    });
    // on ice his claws draw lines as long as he slides, and they take a while to fog over
    const cold = d.ice >= 0 && d.slide > 0 && (d.on === "left" || d.on === "right"), last = this.marks[this.marks.length - 1];
    if (cold) {
      if (last?.on) last.foot = d.y; else this.marks.push({ x: d.on === "left" ? d.x - R : d.x + R, top: d.y, foot: d.y, n: rnd(d.y) * 9, t: 0, on: true });
      if ((this.grit -= dt * d.slide) < 0) { const out = d.on === "left" ? 1 : -1; this.grit = 9; this.add([`x.shave${Math.floor(rnd(this.t) * 3)}`], d.x - out * (R - 4), d.y + 24 - rnd(this.t * 3) * 44, 0.42, { vx: out * (24 + rnd(this.t * 7) * 90), vy: 60 + rnd(this.t * 5) * 80, g: 760, vr: (rnd(this.t * 9) - 0.5) * 16, s0: 0.42, s1: 0.3, look: { flip: out < 0 } }); }
    } else if (last?.on) last.on = false;
    for (const m of this.marks) if (!m.on) m.t += dt;
    this.marks = this.marks.filter((m) => m.t < 1.6);
    if (this.singed > 0 && !d.down) {
      const was = Math.floor(this.singed / 0.032); this.singed -= dt;
      if (Math.floor(this.singed / 0.032) !== was) this.add(["x.puff0", "x.puff1"], d.x - d.face * (10 + rnd(this.singed * 9) * 7), d.y - 14 - rnd(this.singed * 5) * 9, 0.45, { s0: 0.1 + rnd(this.singed * 3) * 0.08, s1: 0.42, vx: -d.vx * 0.05, vy: 46, drag: 2, look: { tint: SOOT, a: 0.6 }, rot: rnd(this.singed) * 6, back: true });
    }
    this.ring.forEach((q, i) => { if ((q.t += dt) > 0.7) this.ring.delete(i); });
    // the port before him is shut: it says what holds it, as he gets here, when he runs into it, and now and then
    this.ask += dt; this.again -= dt;
    if (!sim.gates[sim.room] || sim.room <= sim.at || sim.traps[sim.room].on || sim.dog.port >= 0) { this.again = 1.1; this.ask = 99; } else if (this.again <= 0) { this.again = 8; this.ask = 0; }
    const was = this.lamp.t; this.lamp.t += dt;
    if (was < CATCH && this.lamp.t >= CATCH) {
      // it catches: sparks, and steam from under the lid
      const h = this.L.hatches[this.lamp.i], y = h.foot + 70;
      for (const k of [-1, 1]) this.add(["x.puff0", "x.puff1"], h.x + k * 9, y, 0.7, { s0: 0.3, s1: 0.75, vx: k * 60, vy: 90, drag: 3, look: { tint: PAPER, a: 0.6 }, rot: k, back: true });
      for (let i = 0; i < 12; i++) { const q = 0.3 + (i / 11) * 2.54, v = 150 + rnd(i + h.x) * 190; this.add(["dot"], h.x + Math.cos(q) * 13, y - 8 + rnd(i + 5) * 16, 0.4 + rnd(i + 3) * 0.3, { vx: Math.cos(q) * v, vy: Math.sin(q) * v, g: 520, drag: 1.5, s0: 2.6, s1: 0.6, look: { mix: i % 3 ? LAMP : PAPER }, fade: false, back: true }); }
    }
    if (!d.down) this.follow(dt, sim);
  }
  /** The glass follows the finger, in real time: it opens past its size and back, and stays inside the picture. */
  look(real: number, on: boolean, fx: number, fy: number, at: { x: number; y: number }) {
    const q = this.eye, r = LENS.r + 9, top = this.cam + this.h - r - this.head - 6, y = Math.min(fy + LENS.over, top), miss = Math.max(0, LENS.over - (y - fy)), side = fx < W / 2 ? 1 : -1;
    // under the top edge it moves aside instead, so the finger never covers it
    const x = clamp(fx + side * Math.sqrt(Math.max(0, LENS.over ** 2 - (LENS.over - miss) ** 2)), r + 6, W - r - 6), near = q.k < 0.05 ? 1 : 1 - Math.exp(-26 * real);
    if (on) { q.x += (x - q.x) * near; q.y += (y - q.y) * near; q.cx = at.x; q.cy = at.y; }
    for (let i = 0; i < 4; i++) { const h = real / 4; q.v += ((+on - q.k) * 620 - q.v * 34) * h; q.k += q.v * h; }
    if (!on && q.k < 0.02) q.k = q.v = 0;
  }
  /** Straight to where he is: a start, a jump to another stage. */
  settle(sim: Sim) { this.ports = []; this.eye.k = this.eye.v = 0; this.cam = this.within(sim.dog.y - this.h * BAND.lo, sim.room); this.from = null; this.glide = this.rests = 0; this.fx = []; this.marks = []; this.singed = 0; this.ring.clear(); }
  /** Between two lines of the picture he moves and it doesn't: a jump never shakes it. Past one it goes with him, just enough to keep
   *  him on it. Once he has stood somewhere for a moment it glides until he's on the lower line, so whatever comes next is in
   *  sight over him. (Marcos, 30 Dec, with the two lines drawn on a screenshot: "camera follows him within this threshold so he doesn't make the camera shake when he jumps".) */
  private follow(dt: number, sim: Sim) {
    const d = sim.dog, h = this.h, y = d.y - d.lift, room = sim.room;
    this.rests = d.on && d.port < 0 ? this.rests + dt : 0;
    let to = this.cam;
    // through a port it's one move, from the moment it has him to the room above
    const into = d.port >= 0 ? Math.min(d.port + 1, this.L.rooms.length - 1) : room;
    if (d.port >= 0) to = this.L.gates[d.port].top + R - h * BAND.lo;
    else if (this.rests > BAND.wait) { if (this.from === null) this.from = y - h * BAND.lo; if (Math.abs(y - h * BAND.lo - this.from) > 24) this.from = y - h * BAND.lo; to = this.from; }
    else { this.from = null; to = clamp(this.cam, y - h * BAND.hi, y - h * BAND.lo); }
    to = this.within(to, into, d.port >= 0);
    // it gets up to speed and slows down again: no start and no stop can be seen
    // a port takes the picture along as it takes him: from how fast it was going, not all at once
    const pull = d.port >= 0 ? 3 + 35 * Math.min(1, d.pass / 0.3) : this.rests > BAND.wait ? 15 : 170, want = to - this.cam;
    this.glide += (want * pull - this.glide * 2 * Math.sqrt(pull)) * dt;
    this.cam += this.glide * dt;
    // but he's never out of it
    const lo = y - h * 0.9, hi = y - h * 0.1;
    if (this.cam < lo || this.cam > hi) { this.cam = clamp(this.cam, lo, hi); this.glide = 0; }
  }
  /** Never under the room's floor, nor past its ceiling: up there he can't see what waits for him, and he doesn't have to. */
  private within(cam: number, i: number, through = false) {
    const room = this.L.rooms[i], lo = room.from - UNDER, last = i === this.L.rooms.length - 1, hi = last || through ? 1e9 : room.to + 44 + this.head - this.h;
    return hi < lo ? lo : clamp(cam, lo, hi);
  }

  // ---- the drawing
  private far(st: Stage, lo = this.cam - 14, hi = this.cam + this.h + 14, down?: [number, number]) {
    lo = Math.max(lo, this.cam - 14); hi = Math.min(hi, this.cam + this.h + 14);
    if (hi <= lo) return;
    const w = st.world, f = this.p.atlas.frames[w + ".far"], fw = f.w / f.s, fh = f.h / f.s;
    const s = Math.max((this.h * 1.18) / fh, (W * 1.06) / fw), room = fh * s - this.h, from = Math.max(0, st.from), k = clamp((this.cam + this.h * 0.3 - from) / (Math.min(st.to, st.from < this.L.top ? this.L.top : st.to) - from), 0, 1);
    const y = this.cam + (fh * s) / 2 - room * k, head = y + (fh * s) / 2, v = (q: number) => clamp((head - q) / (fh * s), 0, 1);
    this.p.put(w + ".far", W / 2, y, { sx: s, sy: s, part: [0, v(hi), 1, v(lo)], down });
  }
  private rug(c: Carpet, look: Look = {}, seed = c.x) {
    const p = this.p, key = c.ice ? `c.I${+(rnd(seed + c.y) > 0.5)}` : "c." + c.world, f = p.atlas.frames[key] as { w: number; h: number; s: number; ay: number; foot?: number }, long = f.w / f.s;
    const over = 7, len = Math.min(c.len + over, long - 8), n = seed * 0.37 + c.y * 0.11, flip = rnd(n) > 0.5;
    // both its real ends, joined somewhere in the middle where one lies over the other
    const cut = len * (0.36 + rnd(n + 2) * 0.28), soft = 7, u = (v: number) => v / long;
    const [ax, ay, rot] = c.on === "floor" ? [c.x + c.len / 2, c.y, 0] : c.on === "ceil" ? [c.x + c.len / 2, c.y, 0] : c.on === "left" ? [c.x, c.y + c.len / 2, -Math.PI / 2] : [c.x, c.y + c.len / 2, Math.PI / 2];
    // under a ceiling it hangs: its body against the slab, its fringe down
    const lift = c.on === "ceil" ? ((f.foot ?? f.ay) - f.ay) / f.s + 1 : 0, cs = Math.cos(rot), sn = Math.sin(rot);
    const piece = (a: number, b: number, at: number, fade?: [number, number]) => {
      // put() holds a strip by its left end, so each part is set back by what is cut before it
      const x = (flip ? 1 : -1) * (len / 2 + a - at), y = lift;
      p.put(key, ax + x * cs - y * sn, ay + x * sn + y * cs, { rot, flip, part: [u(a), 0, u(b), 1], fade, ...look });
    };
    // off the end of an iced wall it hangs in points: that's where he'll drop off
    if (c.ice && !look.add && (c.on === "left" || c.on === "right")) for (const [out, down, s] of [[0, 5, 0.62], [-5, 10, 0.44], [6, 8, 0.34]]) p.put("x.icicle", c.x + (c.on === "left" ? out : -out), c.y + down, { sx: s, sy: s * 1.1, flip: rnd(c.y + s) > 0.5, ...look });
    // one is whole until the other is, then its fringe goes
    const back = long - len;
    piece(0, cut, 0);
    piece(cut, cut + soft, cut, [1, 0]);
    piece(back + cut - soft, back + cut, cut - soft, [0, 1]);
    piece(back + cut, long, cut);
  }

  /** A spring wall: where he hits it, the cushion goes in after him and rings itself still. */
  private band(q: Spring, i: number) {
    const r = this.ring.get(i), hit = r ? r.k * Math.exp(-r.t * 6) : 0;
    const near = (y: number) => (r ? hit * Math.exp(-(((y - r.y) / (28 + r.t * 150)) ** 2)) : 0);
    cushion(this.p, q, (y) => PROUD - (r ? 15 * near(y) * Math.cos(r.t * 46) : 0), near, hit);
  }

  /** One swing: a crescent round him, its head at the blade's tip and its tail catching up until there's nothing left. */
  private sweep(s: { w: Sweep; t: number; x: number; y: number; face: number }) {
    const { from, to, late = 0 } = s.w, k = (t: number, d: number) => 1 - (1 - clamp(t / d, 0, 1)) ** 2, head = k(s.t - late, 0.065), tail = k(s.t - late - 0.045, 0.15);
    if (head <= tail) return;
    const n = Math.ceil((Math.abs(to - from) * (head - tail)) / 0.08) + 4;
    // thin where it began, a belly near its head, and all of it inside the blade's reach
    const at = (u: number, thin: number) => {
      const q = from + (to - from) * (tail + (head - tail) * u), b = 15 * Math.min(1, (head - tail) * 2.2) * u ** 0.8 * Math.min(1, (1 - u) * 4) ** 0.6, r = REACH - b / 2, h = Math.max(0, b - thin) / 2, [x0, y0] = rim(s.w, q, r + h), [x1, y1] = rim(s.w, q, r - h);
      return [s.x + s.face * x0, s.y + y0, s.x + s.face * x1, s.y + y1];
    };
    for (const [thin, look] of [[0, LIT[1][1]], [4.4, LIT[2][1]]] as const) for (let i = 0, a = at(0, thin); i < n; i++) {
      const b = at((i + 1) / n, thin);
      this.p.slab([a[0], a[1], b[0], b[1], a[2], a[3], b[2], b[3]], look);
      a = b;
    }
  }
  private puffs(back: boolean) {
    const p = this.p;
    for (const f of this.fx) {
      if (!!f.back !== back) continue;
      const k = f.t / f.life, sc = f.s0 + (f.s1 - f.s0) * (1 - (1 - k) ** 3), a = (f.look.a ?? 1) * (f.fade ? 1 - smooth((k - 0.45) / 0.55) : 1), key = f.keys[Math.min(f.keys.length - 1, Math.floor(k * f.keys.length))];
      if (key === "glow") p.round(f.x, f.y, sc, { ...f.look, a: (f.look.a ?? 1) * (1 - k) }, true);
      else if (key === "dot") p.round(f.x, f.y, sc, { ...f.look, a });
      else if (key === "line") p.bar(f.x - Math.cos(f.rot) * f.drag * 0.5, f.y - Math.sin(f.rot) * f.drag * 0.5, f.x + Math.cos(f.rot) * f.drag * 0.5, f.y + Math.sin(f.rot) * f.drag * 0.5, sc, { ...f.look, a });
      else if (key === "bar") p.bar(f.x, f.y, f.x - Math.cos(f.rot) * sc, f.y - Math.sin(f.rot) * sc, 2.4, { ...f.look, a });
      else p.put(key, f.x, f.y, { ...f.look, rot: f.rot, sx: sc, sy: sc, a });
    }
  }

  draw(sim: Sim, dog: Actor, drag: Drag, path: ReturnType<Sim["path"]>, showAim: number, live = 1, wheel?: Wheel) {
    const p = this.p, d = sim.dog, h = this.h, y0 = this.cam, air = this.airAt(y0 + h * 0.45), t = this.t;
    const s = this.shake;
    p.begin(h, y0, Math.sin(t * 91) * s * 0.7, Math.cos(t * 77) * s);
    p.setLight(this.airAt(d.y).rim);
    this.win = [this.cam - 12, this.cam + h + 12];
    this.flare.shine(p);
    const look = sim.scope.on, glass = this.eye;
    this.scene(sim, dog, showAim, () => {
      p.lamp(); this.flare.way(p, path, showAim, live); this.flare.shine(p);
    });
    p.lamp();
    for (const q of this.rays) ray(p, q, RAY);
    // an ambush: the whole shaft goes red, and red again
    if (this.alarm > 0 || sim.traps[sim.room]?.on) { const a = 0.34 + 0.24 * Math.sin(t * 13) + this.alarm * 0.2; p.air(this.cam - 12, this.cam + h * 0.42, WARN, a, 0); p.air(this.cam + h * 0.58, this.cam + h + 12, WARN, 0, a); }
    p.air(this.cam - 12, this.cam + 118, air.deep, 0.74, 0);
    p.air(this.cam + h - 70, this.cam + h + 12, air.deep, 0, 0.3);
    if (this.flash > 0) p.air(this.cam - 12, this.cam + h + 12, FIRE, this.flash, this.flash, 1);

    if (glass.k > 0) this.glass(sim, dog, glass, look);
    if (wheel?.seen) { p.air(this.cam - 12, this.cam + h + 12, INK, 0.5 * wheel.dark, 0.5 * wheel.dark); this.him(sim, dog); wheel.draw(p, sim); }
    if (drag && drag.near > 0.01) this.flare.home(p, drag.x, drag.y, drag.back, drag.near, drag.off);
    if (drag && showAim > 0) this.flare.sling(p, drag, drag.power, showAim, live);
    const dark = Math.max(this.dark, d.down ? smooth((d.down - 0.45) / 0.35) : 0);
    if (dark > 0) p.air(this.cam - 12, this.cam + h + 12, INK, dark, dark);
    p.end();
  }
  /** The tower and what's in it, as far as `win` shows it. `between` is drawn over all of it and under him. */
  private scene(sim: Sim, dog: Actor, showAim: number, between: () => void) {
    const p = this.p, L = this.L, d = sim.dog, h = this.h, y0 = this.cam, air = this.airAt(y0 + h * 0.45), t = this.t, seen = (y: number, r: number) => y + r > this.win[0] && y - r < this.win[1];
    // one world ends where the next begins, behind a bright bank of cloud: their colours never mix
    L.stages.forEach((st, i) => {
      const from = i ? st.from : -1e4, to = L.stages[i + 1] ? st.to : 1e5;
      if (from < y0 + h + 20 && to > y0 - 20) this.far(st, from, to);
    });
    // banks of mist, at half his pace: the depth between the painting and the shaft
    for (let i = 0; i < 3; i++) {
      const every = h * 1.1, y = ((((i * every) / 3 - this.cam * 0.42) % every) + every) % every - 60 + this.cam;
      p.put("x.mist", 180 + Math.sin(t * 0.05 + i * 2.1) * 90, y, { mix: air.mist, k: 0.82, a: 0.34, sx: 1.25, sy: 1.1, flip: i % 2 > 0 });
    }
    p.air(this.cam - 10, this.cam + h * 0.55, air.haze, 0.3, 0);
    for (const st of L.stages.slice(1)) {
      const y = st.from;
      if (!seen(y, CLOUD + 60)) continue;
      p.air(y - CLOUD, y, PAPER, 0, 1); p.air(y, y + CLOUD, PAPER, 1, 0);
      for (let i = 0; i < 4; i++) p.put("x.mist", 180 + Math.sin(t * 0.06 + i * 1.9) * 80, y + [-34, 26, -10, 44][i], { mix: PAPER, k: 0.94, a: 0.6, sx: 1.2, sy: 0.5, flip: i % 2 > 0 });
    }

    // the hydrants stand behind him, each on the port he came through: once that has locked it shoots up out of it, dead glass, and
    // then it fills, catches and stays red
    L.hatches.forEach((q, i) => {
      if (i > sim.at || !seen(q.foot + 33, 90)) return;
      const since = this.ports[i]?.shut ?? 9;
      if (since < 0) return;
      const up = since > 1.2 ? 1 : 1 - Math.exp(-13 * since) * Math.cos(19 * since);
      const now = i === this.lamp.i ? this.lamp.t : (sim.lit > 0 || sim.dog.port >= 0) && i === sim.at ? -1 : 9, n = now < 0 ? 0 : (LIGHTS.find((z) => now < z[0]) ?? LIGHTS[LIGHTS.length - 1])[1], hot = n < 2 ? 0 : 0.72 + 0.05 * Math.sin(t * 2) + 0.28 * Math.exp(-5 * Math.max(0, now - CATCH));
      // it swells as it fills and rings like a bell once it has caught
      const s = now < 0 ? up - 1 : now < CATCH ? -0.07 * Math.sin((now / CATCH) * Math.PI) : 0.2 * Math.exp(-6.5 * (now - CATCH)) * Math.cos(27 * (now - CATCH));
      // its light is painted red, not added: red added to a blue sky comes out white
      if (hot) p.round(q.x, q.foot + 46, 200 * hot, { mix: LAMP, a: hot }, true);
      p.put(`p.hyd${n}`, q.x, q.foot - 1, { sx: 1 - s * (now < 0 ? 0.35 : 0.6), sy: Math.max(0.02, 1 + s), rim: 0.7 });
      if (hot) p.round(q.x, q.foot + 46, 30, { tint: LAMP, add: 1, a: 0.3 * hot }, true);
    });

    // the walls
    for (const st of L.stages) for (let n = 0, y = Math.max(-460, st.from); y < (st.from < L.top ? Math.min(st.to, L.top + 1100) : st.to); y += 230, n++) {
      if (!seen(y + 115, 130)) continue;
      const top = Math.min(230, st.to - y) / 230, key = `${st.world}.wall${Math.floor(n / 2) % 2}`, half = n % 2 ? 0 : 0.5;
      const f = p.atlas.frames[key], fh = f.h / f.s, k = 460 / fh;
      for (const right of [false, true]) p.put(key, right ? W - WALL : WALL, y + 230 * (n % 2 ? 0 : 1) + 230, { flip: right, sy: k, part: [0, half + 0.5 * (1 - top), 1, half + 0.5] });
    }
    for (const st of L.stages) for (let y = Math.max(-460, st.from); y <= st.to; y += 460) if (seen(y, 60) && y > -300) for (const right of [false, true]) p.put(`${st.world}.collar`, right ? W - 14 : 14, y, { flip: right });

    for (const q of L.pieces) if (seen(q.y - (q.tall ?? 0) / 2, 80 + (q.tall ?? 0) / 2)) p.put(q.key, q.x, q.y, { part: q.part, flip: q.flip, rot: (-q.rot * Math.PI) / 2, sx: q.scale, sy: q.scale, ...(q.back ? { mix: air.deep, k: 0.5 } : null) });
    L.crates.forEach((c, i) => { if (sim.crates[i] && seen(c.y, 40)) p.put(c.key, c.x, c.y, { sx: c.scale, sy: c.scale }); });
    for (const q of L.swaps) if (seen(q.y, 40)) swap(p, q, q.kind === sim.phase, this.swapped, showAim, t);
    for (const c of L.carpets) if ((c.crate < 0 || sim.crates[c.crate]) && (c.swap === undefined || c.swap === sim.phase) && seen(c.on === "left" || c.on === "right" ? c.y + c.len / 2 : c.y, 30 + (c.on === "left" || c.on === "right" ? c.len / 2 : 0))) this.rug(c);
    p.lamp(); this.beckon.draw(p, (c) => this.flare.over(c), (c, look) => this.rug(c, look)); if (showAim > 0) this.flare.shine(p);

    for (const m of this.marks) for (const k of [-1, 0, 1]) {
      const w = 0.8 * (1 - m.t / 1.6), long = m.top - m.foot - Math.abs(k) * 7 - 4;
      if (long > 3) for (const at of [30, -26]) p.bar(m.x + k * 3.4, m.top + at - Math.abs(k) * 5, m.x + k * 3.4 + Math.sin(m.n + k) * 1.2, m.foot + at, 1.5, { mix: FROST, a: w });
    }

    L.springs.forEach((q, i) => { if (seen(q.y + q.len / 2, q.len / 2 + 20)) this.band(q, i); });

    // the way on: a wheel in the ceiling
    L.gates.forEach((g, i) => { if (!seen(g.top - PORT.tall / 2, 180)) return; const s = this.ports[i] ?? { at: 0.25, k: 0, busy: 0 }; port(p, g, -s.at * Math.PI * 2, s.k, s.busy, t, i >= sim.room); });
    // what a port before him lives off: the cells, the wire from each, and a lamp on it for each
    L.cells.forEach((c, i) => { const g = L.gates[c.gate]; if (sim.gates[c.gate] && (seen(c.y, 60) || seen((c.y + g.top) / 2, Math.abs(g.top - c.y) / 2 + 20))) wire(p, c, g, sim.cells[i] === 0, t, c.gate === sim.room ? this.ask : 99); });
    L.gates.forEach((g, i) => { if (i < sim.room || i <= sim.at || !seen(g.top - PORT.tall / 2, 90)) return; for (const u of g.turrets) if (sim.gates[i]) wire(p, L.turrets[u], g, sim.turrets[u].hp > 0, t, i === sim.room ? this.ask : 99); if (sim.gates[i]) lamps(p, sim, g); });
    L.beams.forEach((b, i) => { if (seen((b.y + b.ty) / 2, Math.abs(b.ty - b.y) / 2 + 30)) beam(p, b, sim.beamAt(i), t, i); });
    L.cells.forEach((c, i) => { if (seen(c.y, 50)) cell(p, c, sim.cells[i], t, i); });
    L.guns.forEach((g, i) => { if (sim.guns[i] && seen(g.y, 90)) gift(p, g.kind, g.x, g.y, t + i); });

    L.zaps.forEach((z, i) => { if (seen(z.y, 60)) zap(p, z, sim.zapAt(i), t, i, false); });
    L.doors.forEach((o, i) => { if (!sim.doors[i].open && seen(o.y, 50)) door(p, sim, i, this.struck[i], t); });
    L.chains.forEach((c, i) => { if (!seen(c.y - 60, 120)) return; if (d.chain !== i) beckon(p, ...paws(sim, i), t); chain(p, c, sim.chains[i].th); });
    L.fires.forEach((q, i) => { if (seen(q.y, 90)) fire(p, sim, q, i, sim.t); });
    L.saws.forEach((q, i) => {
      if (!seen(q.y, 40 + Math.abs(q.ty - q.y)) && !seen(q.ty, 40)) return;
      p.bar(q.x, q.y, q.tx, q.ty, 2.4, { mix: INK, a: 0.55 });
      const [x, y] = sim.sawAt(i);
      p.put(q.key, x, y, { rot: -t * 9, sx: 0.8, sy: 0.8 });
    });
    L.mines.forEach((m, i) => {
      if (!sim.mines[i] || !seen(m.y, 50)) return;
      const y = m.y + Math.sin(t * 2.2 + i) * 2.4, near = smooth(1 - Math.hypot(m.x - d.x, m.y - d.y) / 170);
      p.put(m.key, m.x, y, { sx: 0.7, sy: 0.7, rot: Math.sin(t * 1.3 + i) * 0.1 });
      p.round(m.x, y, 26, { tint: WARN, add: 1, a: 0.25 + near * 0.7 * (0.5 + 0.5 * Math.sin(t * (6 + near * 16))) }, true);
    });
    L.coils.forEach((c, i) => {
      if (!seen(c.y, 70)) return;
      const on = sim.coilAt(i), z = on * (0.75 + 0.25 * Math.sin(t * 63 + i));
      if (on) p.round(c.x, c.y, 74, { tint: ARC, add: 1, a: 0.75 * z }, true);
      p.put("B.coil", c.x, c.y, on ? { mix: ARC, k: 0.42 * z } : {});
      if (on === 1) for (let j = 0; j < 3; j++) { const q = Math.floor(t * 24) + j * 7 + i, yy = c.y + (rnd(q) - 0.5) * c.h, x1 = c.x + (rnd(q + 1) > 0.5 ? 1 : -1) * (c.w * 0.75 + rnd(q + 2) * 12), ym = yy + (rnd(q + 3) - 0.5) * 22; p.bar(c.x, yy, (c.x + x1) / 2, ym, 2, { mix: PAPER }); p.bar((c.x + x1) / 2, ym, x1, yy + (rnd(q + 4) - 0.5) * 30, 1.5, { mix: ARC }); }
    });
    L.turrets.forEach((u, i) => {
      const q = sim.turrets[i];
      if (q.hp <= 0 || !seen(u.y, 50)) return;
      const load = clamp(1 - q.wait / 0.5, 0, 1);
      p.put("R.turret", u.x - u.dir * load * 4, u.y, { flip: u.dir < 0, mix: PAPER, k: q.hit > 0 ? 0.8 : 0, rim: 0.4 });
      if (load > 0) p.round(u.x + u.dir * 28, u.y + 2, 30 * load, { tint: HOT, add: 1, a: 0.9 }, true);
    });
    L.bones.forEach((b, i) => { if (sim.bones[i] && seen(b.y, 40)) { p.round(b.x, b.y, 30, { tint: FIRE, add: 1, a: 0.4 }, true); p.put("f.bone", b.x, b.y + Math.sin(t * 3 + i) * 3, { rot: Math.sin(t * 1.7) * 0.12, rim: 0.6 }); } });
    L.foes.forEach((o, i) => {
      const f = sim.foes[i];
      if (f.dead || !seen(f.y, 60)) return;
      const beat = Math.floor(t / 0.16 + i), flip = f.dir < 0, base: Look = { flip, rim: 0.75 };
      if (o.kind === "drone") {
        const jit = f.mood === "ready" ? Math.sin(t * 90) * 1.6 : 0;
        p.put(f.mood === "round" ? `f.drone${beat % 6 < 3 ? 0 : 1}` : f.mood === "rest" ? "f.drone1" : "f.drone2", f.x + jit, f.y, { ...base, rot: f.mood === "go" ? -0.25 * f.dir : 0, sx: f.mood === "go" ? 1.12 : 1, sy: f.mood === "go" ? 0.92 : 1 });
        if (f.mood === "ready") p.round(f.x + f.dir * 6, f.y, 26, { tint: HOT, add: 1, a: 0.6 * Math.min(1, f.t * 3) }, true);
      } else if (o.kind === "vac") {
        const jit = f.mood === "ready" ? Math.sin(t * 80) * 1.3 : 0, go = f.mood === "go", hop = f.mood === "ready" ? Math.max(0, Math.sin(f.t * 26)) * 7 * Math.exp(-f.t * 9) : 0;
        if (go && f.t < 0.5 && beat % 2) p.round(f.x - f.dir * 24, f.y + 5, 9, { mix: PAPER, a: 0.18 });
        p.put(f.mood === "round" ? `f.vac${Math.floor(t / 0.26 + i) % 2}` : f.mood === "ready" ? "f.vac2" : go ? "f.vac3" : f.t < 0.4 ? "f.vac4" : "f.vac0", f.x + jit, f.y + 1 + hop, { ...base, sx: go ? 1.06 : 1, sy: go ? 0.95 : 1, rot: go ? Math.sin(t * 40) * 0.025 : 0 });
      } else if (o.kind === "cook") {
        const q = sim.pot(i), warn = f.mood === "ready", w = warn ? f.t / COOK.warn : 0, out = f.mood === "go", pop = out ? 0.2 * Math.exp(-f.t * 11) * Math.cos(f.t * 36) : 0;
        if (out) p.round(f.x, f.y + 33, 40, { tint: HOT, add: 1, a: 0.55 + 0.15 * Math.sin(t * 23) }, true);
        else if (warn) p.round(f.x, f.y + 30, 44, { tint: WARN, add: 1, a: 0.45 * w }, true);
        p.put(`f.cook${q.f}`, f.x + (warn ? Math.sin(t * 88) * (0.4 + 1.3 * w) : 0), f.y + 1, { ...base, sx: 1 - pop * 0.5 + 0.05 * w, sy: 1 + pop + 0.03 * w });
      } else if (f.mood === "ready") { const k = Math.min(1, f.t / 0.4); p.put("f.toaster2", f.x + Math.sin(t * 70) * k, f.y + 1, { ...base, sy: 1 - 0.12 * k, sx: 1 + 0.08 * k }); }
      else if (f.mood === "rest" && f.t < 0.3) p.put("f.toaster3", f.x, f.y + 1, { ...base, sy: 1 + 0.16 * Math.exp(-f.t * 12) });
      else p.put(`f.toaster${beat % 2}`, f.x, f.y + 1 + (beat % 2) * 1.2, base);
    });

    // the lava of this room; and of the one he has just left, as long as it's in the picture
    const hot = [sim.room - 1, sim.room].flatMap((i) => { const q = sim.tides[i], foot = L.rooms[i]?.from; return q && q.t >= 0 && q.y > foot - 24 ? [{ y: q.y, foot, here: i === sim.room }] : []; });
    for (const q of hot) if (q.y + 40 > this.win[0]) under(p, q.y, q.foot, t);
    between();
    if (this.swap) this.trade(d, this.swap.kind ? dog.armed : dog.took, false);
    // the dog, and behind him what his sword left in the air
    this.puffs(true);
    for (const w of this.swings) this.sweep(w);
    for (const g of dog.ghosts) p.put(g.p.f, g.x, g.y, { rot: g.p.rot, sx: g.p.sx, sy: g.p.sy, flip: g.p.flip, mid: g.p.mid, mix: air.mist, k: 0.9, a: 0.4 * (1 - g.t / 0.2) });
    if (!(d.safe > 0 && d.hearts < HEARTS && !d.down && d.stun <= 0 && Math.floor(t * 16) % 2)) { if (showAim > 0) p.lamp(); this.him(sim, dog); if (showAim > 0) this.flare.shine(p); }
    // the musket's own light: thin, and to the very end
    if (this.tip && d.gun === 2 && d.shells && sim.aim.on && !d.down) {
      const s = sim.sight();
      p.lamp(); this.flare.sight(p, this.tip, s.x, s.y, s.on); this.flare.shine(p);
    }
    // a gun he has just taken comes to his paws, turning, and then it's in the drawing
    if (this.taken && d.taking > 0 && dog.took < NEW[this.taken.kind].at) {
      const n = NEW[this.taken.kind], u = smooth(dog.took / n.at), g = this.taken, x = g.x + (d.x + d.face * n.x - g.x) * u, y = g.y + (d.y - R + n.y - g.y) * u + Math.sin(u * Math.PI) * 16;
      p.round(x, y, 50, { tint: PAPER, add: 1, a: 0.4 * (1 - u) }, true);
      p.put("d." + ALONE[g.kind], x, y, { rot: d.face * n.r * u, flip: d.face < 0, rim: 0.6 });
    } else if (dog.took > 2) this.taken = null;
    if (this.swap && this.swap.kind) this.trade(d, dog.armed, true);
    L.zaps.forEach((z, i) => { if (seen(z.y, 60)) zap(p, z, sim.zapAt(i), t, i, true); });
    for (const b of sim.bolts) {
      p.round(b.x, b.y, b.kind === "toast" ? 26 : 34, { tint: HOT, add: 1, a: 0.7 }, true);
      p.put(b.kind === "toast" ? "f.toast" : "f.plasma", b.x, b.y, { rot: b.kind === "toast" ? t * 7 : t * 11, sx: b.kind === "toast" ? 1 : 0.85, sy: b.kind === "toast" ? 1 : 0.85 });
    }

    for (const q of hot) { if (q.here || q.y > this.win[0]) glow(p, q.y, q.foot, t, this.cam); if (q.y + 60 > this.win[0]) over(p, q.y, q.foot, t, this.win[0]); }
    this.puffs(false);

    // a breath of mist in front, and sparks in the light
    for (let i = 0; i < 14; i++) {
      const y = ((((i * 97 + t * (9 + (i % 4) * 5) - this.cam * 1.12) % (h + 40)) + h + 40) % (h + 40)) - 20 + this.cam, x = ((i * 83.7 + Math.sin(t * 0.5 + i) * 18) % W + W) % W;
      p.round(x, y, 1 + (i % 3) * 0.6, { mix: air.rim, a: 0.55 * (0.5 + 0.5 * Math.sin(t * 1.4 + i * 1.9)) });
    }
  }
  /** Him, with whatever gun is on his back or under his arm, and his sword. */
  private him(sim: Sim, dog: Actor) {
    const p = this.p, d = sim.dog;
    const q = dog.pose(sim), own = q.f.startsWith("n.") ? "." + q.f : q.f.slice(1), blade = p.atlas.frames["b" + own] ? own : "", dx = q.on === "left" ? -R : q.on === "right" ? R : 0, dy = q.on === "floor" ? -R + (q.up ?? 0) : q.on === "ceil" ? R + Math.min(0, q.up ?? 0) : q.on ? 0 : q.up ?? 0;
    const x = q.at ? q.at[0] : d.x + dx, y = q.at ? q.at[1] : d.y + dy, g = q.gun, put = (front: boolean) => { if (!g || g.front !== front) return; const [gx, gy] = spot(q, x, y, g.x, g.y); p.put(g.key, gx, gy, { rot: q.rot + g.rot * (q.flip ? -1 : 1), sx: g.s, sy: g.s, flip: q.flip, rim: 0.7 }); };
    put(false);
    p.put(q.f, x, y, { rot: q.rot, sx: q.sx, sy: q.sy, flip: q.flip, mid: q.mid, rim: 0.9 });
    put(true);
    this.tip = q.tip ? spot(q, x, y, ...q.tip) : null;
    // his sword: its light around it, its edge, and its white-hot middle, all the one shape as it was drawn
    if (blade) for (const [kind, look] of LIT) p.put(kind + blade, d.x, d.y + dy, { rot: q.rot, sx: q.sx, sy: q.sy, flip: q.flip, ...look });
  }
  /** A gun over his shoulder into his coat, behind him; and the next one out of it, over his head and into his paws. */
  private trade(d: Sim["dog"], t: number, front: boolean) {
    const q = this.swap!, f = d.face, back: [number, number] = [d.x - f * 12, d.y + 26], paws: [number, number] = [d.x + f * 20, d.y + 40], show = (kind: 0 | 1 | 2 | 3, u: number, a: [number, number], b: [number, number], high: number, spin: number, s: number) => this.p.put("d." + ALONE[kind], a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * high, { rot: f * spin, flip: f < 0, sx: s, sy: s, rim: 0.7 });
    if (front) { const u = t / DRAWN; if (u < 1) show(q.kind, smooth(u), back, paws, 62, (1 - u) * -Math.PI * 2 + 0.2, 0.35 + 0.65 * Math.min(1, u * 1.6)); }
    else { const u = t / 0.3; if (u < 1) show(q.old, u, paws, back, 52, u * Math.PI * 1.9, 1 - 0.75 * Math.max(0, u * 1.6 - 0.6)); else if (t > 1) this.swap = null; }
  }
  /** Through the sniper's glass: the same tower, nearer, whatever stands in between. */
  private glass(sim: Sim, dog: Actor, q: { k: number; x: number; y: number; cx: number; cy: number }, on: boolean) {
    const p = this.p, k = Math.min(1.06, q.k), r = LENS.r * k, mark = on ? sim.marked() : null, [mx, my] = this.tip ?? [sim.dog.x, sim.dog.y], l = Math.hypot(q.cx - mx, q.cy - my) || 1;
    p.air(this.cam - 12, this.cam + this.h + 12, INK, 0.42 * Math.min(1, k), 0.42 * Math.min(1, k));
    // the line it will take: through everything
    if (on) p.thread(mx, my, q.cx - ((q.cx - mx) / l) * 10, q.cy - ((q.cy - my) / l) * 10, 1.9, { mix: PAPER, a: 0.85, fade: [0.3, 1] });
    if (r < 4) return;
    p.glass(q.x, q.y, r, q.cx, q.cy, LENS.zoom);
    this.win = [q.cy - LENS.r / LENS.zoom - 4, q.cy + LENS.r / LENS.zoom + 4];
    this.scene(sim, dog, 0, () => {});
    p.clear();
    lens(p, this.flare, q.x, q.y, k, mark, { x: q.cx, y: q.cy });
    // and where that is out there
    if (!on) return;
    this.flare.mark(p, q.cx, q.cy, !!mark);
  }
  /** What a gun is on: four corners round it once there's something there, a light where there isn't. */
}
