// How he moves. The drawings are few and each is held exactly as long as it needs: two or three on the snap, a held hit,
// more on what comes after it, and a rest that never freezes. Between drawings a spring squashes and stretches him, so
// nothing he does ends on a dead stop.
import { HAUL, R, RELIEF, ROLL, SKID, TEETER, type Ev, type Fly, type Grip, type Sim } from "./sim";

export type Pose = { f: string; /** turned from facing right */ rot: number; sx: number; sy: number; flip: boolean; mid: boolean; on: Grip | null; /** how far over his point: a ball turns about its middle, a swing on the ground about his */ up?: number; /** held here instead: a ledge's corner, the wall he bounces off */ at?: [number, number] };
type Beat = { f: string; d: number; /** turned from here to there while it's held, in degrees */ from?: number; to?: number };
const DEG = Math.PI / 180;
// how far from level each drawing in the air points
const LEAN: Record<string, number> = { burst: 38, leapW: 40, leapC: -48, smear: 27, fly0: 17, fly1: 12, fly2: 4, up: 84, dive: -90, brake: 14, air0: 0, air45: -45, air90: -90, launch: 6, cruise: 20 };

// A roll, by how much of it is gone: the drawing, and how far a ball turns while it's held (each is a quarter turn on
// from the last, so the turning never stops). On the ground he throws himself over a shoulder; in the air he tucks and
// bursts out like a star.
type Turn = [until: number, f: string, from?: number, to?: number];
const GROUND: Turn[] = [[0.1, "roll0"], [0.2, "roll1"], [0.31, "roll2", 40, -40], [0.45, "roll3", 60, -120], [0.56, "roll4", 40, -30], [1 - SKID, "roll5"], [1, "skid"]];
const AIR: Turn[] = [[0.13, "tuck"], [0.26, "quarter", 30, -40], [0.38, "roll2", 40, -40], [0.56, "roll3", 60, -160], [0.7, "roll4", 40, -40], [1, "open"]];
// Up a ledge, by how much of the climb is gone: he slaps onto the corner, his weight drops and he hangs there long enough
// to think about it, scrabbles, and goes over on his belly with his coat after him.
const CLIMB: Turn[] = [[0.09, "catch"], [0.29, "hang"], [0.345, "kickA"], [0.4, "kickB"], [0.455, "kickA"], [0.51, "kickB"], [0.65, "pull"], [0.8, "belly"], [0.89, "knee"], [1, "tent"]];
// On the brink, by the second: one foot on the corner, the other leg out, and his arms go round. Back, forward, back
// again, dead still, and out of it.
const FLAIL: [f: string, d: number][] = [["back", 0.2], ["back2", 0.13], ["whirl", 0.06], ["fore", 0.12], ["skate", 0.2], ["whirl", 0.06], ["low", 0.1], ["back", 0.18], ["whirl", 0.06], ["fore", 0.1], ["low", 0.09], ["frozen", TEETER - RELIEF - 1.3], ["phew", RELIEF]];
// A shot in the air is too much gun for so small a dog. Drawn for a shot straight ahead and turned with it: the barrels
// jump off the shot's line, he's thrown back folded in half, over backwards, arms and legs out to brake, and the gun
// snapped shut. How much of the shot's own angle is left at the end of each (the somersault itself brings him upright),
// and how far his barrels still are from where they're drawn, in degrees: at first they lie along the shot.
const RECOIL: [f: string, d: number, left: number, jump: number][] = [["kick0", 0.05, 1, -22], ["thrown0", 0.07, 1, 0], ["thrown1", 0.1, 0.95, 0], ["over0", 0.075, 0.75, 0], ["over1", 0.07, 0.5, 0], ["over2", 0.075, 0.25, 0], ["over3", 0.075, 0.08, 0], ["star", 0.14, 0, 0], ["snap", 0.16, 0, 0]];
// The sword: the draw, then three swings, never a thrust: no drawing in which the blade lies along a straight arm is ever
// held. Each is a frame or two of smear in which the arm is only crescents, all of him turning with it, and it runs on into
// the wind-up of the next: up from his hip until the blade is behind his head, over it and down past his feet, and all the
// way round (two faces and no arms) until it's low behind him. There he stands as someone who has already won, and it goes
// back in his coat. In degrees, how he's turned as each begins and ends; the swings start at `SWORD.cuts` (sim.ts).
const FENCE: [f: string, d: number, from: number, to: number][] = [
  ["sword0", 0.035, 0, -16],
  ["slash0", 0.026, -24, -6], ["slash2", 0.024, 6, 22], ["sword2", 0.07, 32, 6],
  ["slash2", 0.024, 12, -8], ["slash3", 0.028, 12, -16], ["sword3", 0.073, -16, -44],
  ["slash4", 0.024, 0, 0], ["slash5", 0.036, 0, 0], ["slash6", 0.028, 26, -14], ["sword6", 0.1, -34, 0], ["sword6", 0.16, 0, 0], ["sword7", 0.13, 0, 0],
];
const LEVEL = -46;
/** The pose he ends in reaches this much lower than the rest: on the ground its toe stays on top. */
const TOE = 11;
/** Half a ball's height, in units. */
const BALL = 30;

export class Actor {
  private q: Beat[] = [];
  private t = 0;
  private rest = 0;
  private life = 0;
  /** The spring: above 0 he's long along the way out of what he holds, below it he's flat. */
  private s = 0; private v = 0;
  private spin = 0;
  private bored = 4;
  ghosts: { p: Pose; x: number; y: number; t: number }[] = [];
  private ghost = 0;
  /** Is this roll on the ground? */
  private low = false;
  private rolled = 0;
  /** The shot he's still reeling from: its angle, and the side he faced. */
  private shot = { dx: 1, dy: 0, face: 1 };
  /** From where he flew in to where the ledge's corner holds him: he's there in a few frames, never in one. */
  private slip: [number, number] = [0, 0];
  /** Where he's flat against a spring wall, for the blink it takes. */
  private flat: [number, number] = [0, 0];

  /** Is a shot in the air still throwing him about? */
  get reels() { return this.q.length > 0 && this.q[0].from !== undefined && !this.fences; }
  /** How far over his point his middle is: a swing on the ground begins on his feet, and he never drops out of it in one frame. */
  private tall = 0; private toe = 0;
  /** Is the sword out? */
  get fences() { return this.q.length > 0 && /^s(word|lash)/.test(this.q[0].f); }
  private play(...b: Beat[]) { this.q = b; this.t = 0; }
  hear(e: Ev, sim: Sim) {
    const beat = (f: string, d: number): Beat => ({ f, d });
    if (e.t === "sling") {
      this.play(beat(e.from === "floor" ? "burst" : e.from === "ceil" ? "leapC" : "leapW", 0.07), beat("smear", 0.06));
      this.s = 0.34; this.v = 2; this.spin = 0; this.ghost = 0.16;
    } else if (e.t === "roll") { this.play(); this.s = 0.2; this.v = 1; this.bored = 4; this.ghost = 0.2; this.low = !e.air; }
    else if (e.t === "slash") { this.play(...FENCE.map(([f, d, from, to]) => ({ f, d, from, to }))); this.s = -0.16; this.v = 3; this.spin = 0; this.ghost = 0; this.toe = 0; this.tall = sim.stood(); this.bored = 4; }
    else if (e.t === "alight") { if (!sim.aim.on) { this.s = -0.15; this.v = 0; } }
    // each swing throws all of him into it: up, down, round
    else if (e.t === "cut") { this.s = [0.14, -0.14, -0.1][e.n - 1]; this.v = 0; }
    else if (e.t === "skid") this.s = -0.16;
    else if (e.t === "land" && sim.dog.roll > 0) { this.s = -0.2; this.low = true; }
    else if (e.t === "land") {
      const hard = Math.min(1, e.speed / 950);
      this.s = -0.12 - 0.3 * hard; this.v = 0; this.bored = 3.4;
      if (e.on === "floor") this.play(...(hard > 0.6 ? [beat("pancake", 0.045), beat("splat", 0.08), beat("pancake", 0.035), beat("rebound", 0.08), beat("settle", 0.16)] : [beat("pancake", 0.05), beat("rebound", 0.06), beat("settle", 0.12)]));
      else if (e.on === "ceil") this.play(beat("slamC", 0.09), beat("windC", 0.05));
      else this.play(beat("slamW", 0.12));
    } else if (e.t === "catch") {
      // the drawing's middle stands off the corner; he keeps the place he flew in at, and slides into it
      const l = e.lip;
      this.play(); this.s = e.quick ? -0.2 : 0.3; this.v = 0; this.bored = 3.4; this.ghost = 0;
      this.slip = [sim.dog.fx - (l.x - l.way * (e.quick ? 6 : 22)), sim.dog.fy - (l.y + (e.quick ? 16 : 0))];
    } else if (e.t === "up") { this.s = 0.16; this.v = 0; if (!sim.aim.on) this.play(beat("done", 0.5)); }
    else if (e.t === "teeter") { this.play(); this.s = -0.14; this.v = 0; this.bored = 4; }
    else if (e.t === "spring" && this.fences) this.s = -0.3;
    else if (e.t === "spring") {
      // flat against it with a grin, thrown off it, and then he lies back and enjoys the ride
      this.flat = [e.x - sim.dog.face * R, e.y];
      this.play(beat("bounce1", 0.06), beat("launch", 0.13));
      this.s = -0.42; this.v = 6; this.spin = 0; this.ghost = 0.3;
    } else if (e.t === "grab") { this.play(beat("swing0", 0.17)); this.s = 0.34; this.v = 0; this.spin = 0; this.bored = 4; this.ghost = 0; }
    else if (e.t === "bump") { this.s = -0.22; this.play(beat("hurt", 0.13), beat("panic0", 0.1)); }
    else if (e.t === "shot") {
      const on = sim.dog.on;
      this.s = on ? -0.2 : -0.3; this.v = on ? -1 : 9;
      if (!on) {
        // straight up or down he keeps the side he had
        const face = Math.abs(e.dx) > 0.12 ? Math.sign(e.dx) : sim.dog.face, turn = Math.atan2(e.dy, e.dx * face) / DEG;
        this.shot = { dx: e.dx, dy: e.dy, face }; sim.dog.face = face; this.ghost = 0.24;
        // coming upright from a shot below him goes with the somersault; from one above it goes against it, so each drawing holds still
        let was = turn, off = LEVEL;
        this.play(...RECOIL.map(([f, d, left, jump]) => { const to = turn * left, b: Beat = { f, d, from: (turn > 0 ? to : was) + off, to: to + jump }; was = to; off = jump; return b; }));
      } else this.play(beat(on === "floor" ? "kick" : on === "ceil" ? "ceilkick" : "wallkick", 0.13));
    } else if (e.t === "reload" && sim.dog.on === "floor" && !sim.aim.on && !sim.dog.teeter && !this.fences) this.play(beat("reload", 0.3));
    else if (e.t === "foe" && sim.dog.on === "floor") this.bored = 0.9;
    else if (e.t === "hurt" || e.t === "dead") { this.s = 0.4; this.play(beat("hurt", 0.32)); }
    else if (e.t === "back") { this.play(beat("pancake", 0.05), beat("rebound", 0.08), beat("settle", 0.18)); this.s = -0.35; }
    else if (e.t === "hatch") this.bored = 0.5;
  }

  step(dt: number, sim: Sim) {
    const d = sim.dog, a = sim.aim;
    this.life += dt; this.t += dt;
    const near = Math.exp(-26 * dt); this.slip[0] *= near; this.slip[1] *= near;
    // what a roll leaves behind: everything loose overtakes him, then he springs up out of it
    if (this.rolled > 0 && d.roll <= 0 && d.on === "floor" && !d.teeter && !this.q.length) { this.s = -0.2; this.v = 0; this.play({ f: "crush", d: 0.06 }, { f: "spring", d: 0.07 }, { f: "rise", d: 0.17 }); }
    this.rolled = d.roll;
    // a new aim while he reels: he comes out of the somersault straight onto the gun, never cut in the middle of it
    if (this.reels && ["star", "snap"].includes(this.q[0].f) && a.on && a.dx * this.shot.dx + a.dy * this.shot.dy < 0.94) this.play();
    // a new sling, already: the sword is away before the gun is up
    if (this.fences && (a.on || d.roll > 0)) this.play();
    while (this.q.length && this.t > this.q[0].d) { this.t -= this.q[0].d; this.q.shift(); }
    // aiming he coils: the harder the pull, the lower he sits
    const to = a.on && d.on ? -0.05 - 0.13 * a.power : 0;
    this.v += ((to - this.s) * 520 - this.v * 21) * dt;
    this.s += this.v * dt;
    if (d.on) { this.rest += dt; this.bored -= dt; if (a.on) this.bored = 4; if (this.bored < -1.15) this.bored = 4 + (this.life % 1) * 3; } else this.rest = 0;
    if (!d.on) this.spin += dt * 15;
    this.toe += ((this.fences && this.q[0].f === "sword6" ? TOE : 0) - this.toe) * (1 - Math.exp(-26 * dt));
    if (this.fences && d.on === "floor") this.tall = sim.over(d.lift) + this.toe; else this.tall *= Math.exp(-16 * dt);
    this.ghosts.forEach((g) => (g.t += dt));
    this.ghosts = this.ghosts.filter((g) => g.t < 0.2);
    if ((this.ghost -= dt) > 0 && (!this.ghosts.length || this.ghosts[this.ghosts.length - 1].t > 0.035)) this.ghosts.push({ p: this.pose(sim), x: d.x, y: d.y, t: 0 });
  }

  private pick(sim: Sim): { f: string; ang: number | null; mid?: boolean; turn?: number; up?: number } {
    const d = sim.dog, a = sim.aim, fl = (n: number, s: number) => Math.floor(this.life / s) % n;
    if (d.down) return { f: d.down < 0.3 ? "hurt" : fl(2, 0.1) ? "panic0" : "panic1", ang: null };
    if (d.roll > 0) {
      const p = 1 - d.roll / ROLL.time, set = this.low ? GROUND : AIR, i = Math.max(0, set.findIndex((z) => p < z[0])), [to, f, a0, a1] = set[i], from = i ? set[i - 1][0] : 0;
      const ball = a0 !== undefined && a1 !== undefined;
      return { f, ang: null, mid: ball, turn: ball ? (a0 + (a1 - a0) * ((p - from) / (to - from))) * DEG : 0, up: ball && d.on ? BALL : 0 };
    }
    if (d.haul > 0) { const p = 1 - d.haul / HAUL; return { f: CLIMB.find((z) => p < z[0])?.[1] ?? "tent", ang: null }; }
    if (d.teeter > 0 && d.on === "floor" && !a.on && !this.q.length) {
      let s = TEETER - d.teeter, i = 0;
      while (i < FLAIL.length - 1 && s >= FLAIL[i][1]) s -= FLAIL[i++][1];
      const f = FLAIL[i][0];
      // he rocks on his foot, held still only while he holds his breath
      return { f, ang: null, turn: f === "phew" ? 0 : Math.sin(this.life * (f === "frozen" ? 46 : 17)) * (f === "frozen" ? 0.7 : 4) * DEG };
    }
    if (d.on === "chain") {
      // laughing at the front of the swing, knees up and pleased at the back of it, all his weight on his paws between them
      const q = sim.chains[d.chain], on = q.th * d.face;
      return { f: this.q.length && this.q[0].f === "swing0" ? "swing0" : on > 0.3 ? "swing2" : on < -0.36 ? "swing3" : "swing1", ang: null, turn: on };
    }
    if (this.q.length && !(a.on && d.on && ["rebound", "settle", "reload", "crush", "spring", "rise", "done"].includes(this.q[0].f))) {
      const { f, d: long, from, to } = this.q[0];
      if (from !== undefined && to !== undefined) return { f, ang: null, turn: (from + (to - from) * Math.min(1, this.t / long)) * DEG };
      return { f, ang: !d.on && f in LEAN ? Math.atan2(d.vy, Math.abs(d.vx)) : null };
    }
    if (sim.won && d.on === "floor") return { f: "win", ang: null };
    const up = Math.atan2(a.dy, Math.abs(a.dx)) / DEG;
    // what he stands on has begun to swell
    if (d.on === "floor" && d.ride >= 0 && sim.foes[d.ride].mood === "ready" && !a.on) return { f: "frozen", ang: null, turn: Math.sin(this.life * 46) * 0.8 * DEG };
    if (d.on === "floor") {
      if (a.on) return { f: up > 74 ? "aim90" : up > 45 ? "aim60" : up > 15 ? "aim30" : "aim0", ang: null };
      if (this.bored < 0) return { f: d.sinceShot < 3 ? "blow" : "look", ang: null };
      return { f: ["idle0", "idle1", "idle2", "idle1"][fl(4, 0.36)], ang: null };
    }
    if (d.on === "ceil") {
      if (a.on) return { f: up > -22 ? "ceil0" : up > -67 ? "ceil45" : "ceil90", ang: null };
      return { f: ["hang0", "hang1", "hang2", "hang1"][fl(4, 0.42)], ang: null };
    }
    if (d.on) {
      if (a.on) return { f: up > 67 ? "wall90" : up > 22 ? "wall45" : up > -23 ? "wall00" : "wall-45", ang: null };
      return { f: fl(2, 0.6) ? "wall1" : "wall0", ang: null };
    }
    // in the air
    if (a.on) return up > 68 ? { f: "aim90", ang: null, mid: true } : up > 34 ? { f: "aim60", ang: null, mid: true } : up > -22 ? { f: "air0", ang: up * DEG } : up > -68 ? { f: "air45", ang: up * DEG } : { f: "air90", ang: null };
    const v = Math.hypot(d.vx, d.vy), ang = Math.atan2(d.vy, Math.abs(d.vx));
    if (v > 330 && d.air > 0.1) {
      const f: Fly = { x: d.x, y: d.y, vx: d.vx, vy: d.vy, dart: d.dart, air: d.air, banks: d.banks, off: d.off };
      for (let i = 0; i < 5; i++) if (sim.fly(f, 1 / 60)) return { f: "brake", ang };
    }
    if (d.banks > 0 && d.dart > 0) return { f: "cruise", ang };
    if (d.vy < -470 && d.air > 0.55 && Math.abs(d.vx) < 260) return { f: fl(2, 0.1) ? "panic0" : "panic1", ang: null };
    if (d.dart <= 0 && Math.abs(d.vy) < 230 && d.air > 0.16) return { f: ["ball0", "ball1", "ball2", "ball3"][Math.floor(this.spin / 1.57) % 4], ang: null };
    if (ang > 66 * DEG) return { f: "up", ang };
    if (ang < -66 * DEG) return { f: "dive", ang };
    return { f: d.vy > 200 ? "fly0" : d.vy > -200 ? "fly1" : "fly2", ang };
  }

  pose(sim: Sim): Pose {
    const d = sim.dog, a = sim.aim, k = this.pick(sim), f = k.f;
    const lip = d.haul > 0 ? d.lip : null, flat = f === "bounce1" && !d.on, hung = d.on === "chain" ? sim.hook(d.chain) : null;
    const face = d.roll > 0 ? d.way : lip ? lip.way : this.reels && !d.down ? this.shot.face : d.on === "left" ? 1 : d.on === "right" ? -1 : !d.on && a.on ? Math.sign(a.dx) || d.face : d.face;
    const rot = k.turn ?? (k.ang === null ? 0 : k.ang - (LEAN[f] ?? 0) * DEG);
    // a held rest still breathes
    const calm = d.on && !a.on && !this.q.length ? Math.sin(this.life * 4.4) * 0.014 : 0;
    const s = Math.max(-0.5, Math.min(0.5, this.s)) + calm, side = !lip && (d.on === "left" || d.on === "right"), long = !d.on;
    const out = 1 + s, across = 1 - s * 0.62;
    // the sword's drawings are held by his middle, so on the ground his feet are kept where they are as he's squashed
    const stands = this.fences && d.on === "floor", up = this.fences ? this.tall + (stands ? (this.tall + R) * ((side || long ? across : out) - 1) : 0) : k.up;
    return { f: "d." + f, rot: rot * face, sx: side || long ? out : across, sy: side || long ? across : out, flip: face < 0, mid: !!k.mid, on: stands ? null : d.on, up, at: hung ? [hung[0] + d.sx, hung[1] + d.sy] : lip ? [lip.x + this.slip[0], lip.y + this.slip[1]] : flat ? this.flat : undefined };
  }
}

