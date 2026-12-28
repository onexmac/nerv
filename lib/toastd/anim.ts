// How he moves. The drawings are few and each is held exactly as long as it needs: two or three on the snap, a held hit,
// more on what comes after it, and a rest that never freezes. Between drawings a spring squashes and stretches him, so
// nothing he does ends on a dead stop.
import { ROLL, SKID, type Ev, type Fly, type Grip, type Sim } from "./sim";

export type Pose = { f: string; /** turned from facing right */ rot: number; sx: number; sy: number; flip: boolean; mid: boolean; on: Grip | null; /** how far over his point: a ball turns about its middle */ up?: number };
type Beat = { f: string; d: number; base?: number };
const DEG = Math.PI / 180;
// how far from level each drawing in the air points
const LEAN: Record<string, number> = { burst: 38, leapW: 40, leapC: -48, smear: 27, fly0: 17, fly1: 12, fly2: 4, up: 84, dive: -90, brake: 14, blown: 18, air0: 0, air45: -45, air90: -90 };

// A roll, by how much of it is gone: the drawing, and how far a ball turns while it's held (each is a quarter turn on
// from the last, so the turning never stops). On the ground he throws himself over a shoulder; in the air he tucks and
// bursts out like a star.
type Turn = [until: number, f: string, from?: number, to?: number];
const GROUND: Turn[] = [[0.1, "roll0"], [0.2, "roll1"], [0.31, "roll2", 40, -40], [0.45, "roll3", 60, -120], [0.56, "roll4", 40, -30], [1 - SKID, "roll5"], [1, "skid"]];
const AIR: Turn[] = [[0.13, "tuck"], [0.26, "quarter", 30, -40], [0.38, "roll2", 40, -40], [0.56, "roll3", 60, -160], [0.7, "roll4", 40, -40], [1, "open"]];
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

  private play(...b: Beat[]) { this.q = b; this.t = 0; }
  hear(e: Ev, sim: Sim) {
    const beat = (f: string, d: number): Beat => ({ f, d });
    if (e.t === "sling") {
      this.play(beat(e.from === "floor" ? "burst" : e.from === "ceil" ? "leapC" : "leapW", 0.07), beat("smear", 0.06));
      this.s = 0.34; this.v = 2; this.spin = 0; this.ghost = 0.16;
    } else if (e.t === "roll") { this.play(); this.s = 0.2; this.v = 1; this.bored = 4; this.ghost = 0.2; this.low = !e.air; }
    else if (e.t === "skid") this.s = -0.16;
    else if (e.t === "land" && sim.dog.roll > 0) { this.s = -0.2; this.low = true; }
    else if (e.t === "land") {
      const hard = Math.min(1, e.speed / 950);
      this.s = -0.12 - 0.3 * hard; this.v = 0; this.bored = 3.4;
      if (e.on === "floor") this.play(...(hard > 0.6 ? [beat("pancake", 0.045), beat("splat", 0.08), beat("pancake", 0.035), beat("rebound", 0.08), beat("settle", 0.16)] : [beat("pancake", 0.05), beat("rebound", 0.06), beat("settle", 0.12)]));
      else if (e.on === "ceil") this.play(beat("slamC", 0.09), beat("windC", 0.05));
      else this.play(beat("slamW", 0.12));
    } else if (e.t === "bump") { this.s = -0.22; this.play(beat("hurt", 0.13), beat("panic0", 0.1)); }
    else if (e.t === "shot") {
      this.s = -0.2; this.v = -1;
      const on = sim.dog.on;
      this.play(beat(!on ? "blown" : on === "floor" ? "kick" : on === "ceil" ? "ceilkick" : "wallkick", on ? 0.13 : 0.15));
    } else if (e.t === "reload" && sim.dog.on === "floor" && !sim.aim.on) this.play(beat("reload", 0.3));
    else if (e.t === "foe" && sim.dog.on === "floor") this.bored = 0.9;
    else if (e.t === "hurt" || e.t === "dead") { this.s = 0.4; this.play(beat("hurt", 0.32)); }
    else if (e.t === "back") { this.play(beat("pancake", 0.05), beat("rebound", 0.08), beat("settle", 0.18)); this.s = -0.35; }
    else if (e.t === "hatch") this.bored = 0.5;
  }

  step(dt: number, sim: Sim) {
    const d = sim.dog, a = sim.aim;
    this.life += dt; this.t += dt;
    // what a roll leaves behind: everything loose overtakes him, then he springs up out of it
    if (this.rolled > 0 && d.roll <= 0 && d.on === "floor" && !this.q.length) { this.s = -0.2; this.v = 0; this.play({ f: "crush", d: 0.06 }, { f: "spring", d: 0.07 }, { f: "rise", d: 0.17 }); }
    this.rolled = d.roll;
    while (this.q.length && this.t > this.q[0].d) { this.t -= this.q[0].d; this.q.shift(); }
    // aiming he coils: the harder the pull, the lower he sits
    const to = a.on && d.on ? -0.05 - 0.13 * a.power : 0;
    this.v += ((to - this.s) * 520 - this.v * 21) * dt;
    this.s += this.v * dt;
    if (d.on) { this.rest += dt; this.bored -= dt; if (a.on) this.bored = 4; if (this.bored < -1.15) this.bored = 4 + (this.life % 1) * 3; } else this.rest = 0;
    if (!d.on) this.spin += dt * 15;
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
    if (this.q.length && !(a.on && d.on && ["rebound", "settle", "reload", "crush", "spring", "rise"].includes(this.q[0].f))) {
      const f = this.q[0].f;
      return { f, ang: !d.on && f in LEAN && f !== "blown" ? Math.atan2(d.vy, Math.abs(d.vx)) : null };
    }
    if (sim.won && d.on === "floor") return { f: "win", ang: null };
    const up = Math.atan2(a.dy, Math.abs(a.dx)) / DEG;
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
      const f: Fly = { x: d.x, y: d.y, vx: d.vx, vy: d.vy, dart: d.dart };
      for (let i = 0; i < 5; i++) if (sim.fly(f, 1 / 60)) return { f: "brake", ang };
    }
    if (d.vy < -470 && d.air > 0.55 && Math.abs(d.vx) < 260) return { f: fl(2, 0.1) ? "panic0" : "panic1", ang: null };
    if (d.dart <= 0 && Math.abs(d.vy) < 230 && d.air > 0.16) return { f: ["ball0", "ball1", "ball2", "ball3"][Math.floor(this.spin / 1.57) % 4], ang: null };
    if (ang > 66 * DEG) return { f: "up", ang };
    if (ang < -66 * DEG) return { f: "dive", ang };
    return { f: d.vy > 200 ? "fly0" : d.vy > -200 ? "fly1" : "fly2", ang };
  }

  pose(sim: Sim): Pose {
    const d = sim.dog, a = sim.aim, k = this.pick(sim), f = k.f;
    const face = d.roll > 0 ? d.way : d.on === "left" ? 1 : d.on === "right" ? -1 : !d.on && a.on ? Math.sign(a.dx) || d.face : d.face;
    const rot = k.turn ?? (k.ang === null ? 0 : k.ang - (LEAN[f] ?? 0) * DEG);
    // a held rest still breathes
    const calm = d.on && !a.on && !this.q.length ? Math.sin(this.life * 4.4) * 0.014 : 0;
    const s = Math.max(-0.5, Math.min(0.5, this.s)) + calm, side = d.on === "left" || d.on === "right", long = !d.on;
    const out = 1 + s, across = 1 - s * 0.62;
    return { f: "d." + f, rot: rot * face, sx: side || long ? out : across, sy: side || long ? across : out, flip: face < 0, mid: !!k.mid, on: d.on, up: k.up };
  }
}

