// TOASTD's rules and physics, with nothing drawn: the same step moves the dog, draws the path the sling promises and
// lets a bot climb the shaft (scripts/toastd/climb.mjs), so the three can't disagree.
import { W, WALL, type Level, type Solid } from "./level";

/** Half of his box: what touches the world. His coat and ears are air. */
export const R = 16;
const G = 1650, FALL = -920;
export const PULL = { min: 12, full: 104 };
const SPEED = { min: 430, max: 1020 };
/** Straight flight (Dandara's way): this fast, this far, and then he falls. */
const DART = { speed: 1080, reach: 330 };
export const SHELLS = 2, HEARTS = 3;
/** A roll: a little way to the side, on the ground or in the air, and what it takes. */
export const ROLL = { time: 0.46, ground: 92, air: 72 };
/** The last part of it, on his feet again. */
export const SKID = 0.3;
const SHOT = { reach: 235, spread: 0.3, kick: 560 };

export type Grip = "floor" | "ceil" | "left" | "right";
export type Fly = { x: number; y: number; vx: number; vy: number; dart: number };
export type Flight = "arc" | "dart";
export type Ev =
  | { t: "sling"; from: Grip; power: number } | { t: "land"; on: Grip; speed: number } | { t: "shot"; x: number; y: number; dx: number; dy: number; reach: number }
  | { t: "roll"; dir: number; air: boolean } | { t: "skid" } | { t: "bump"; on: Grip; speed: number } | { t: "dry" } | { t: "reload" } | { t: "crate"; i: number; dx: number; dy: number } | { t: "boom"; x: number; y: number } | { t: "hurt" } | { t: "dead" }
  | { t: "back" } | { t: "hatch"; i: number } | { t: "bolt"; i: number } | { t: "fizz"; x: number; y: number } | { t: "turret"; i: number; dead: boolean }
  | { t: "foe"; i: number; dx: number; dy: number } | { t: "charge"; i: number } | { t: "toast"; i: number } | { t: "bone"; i: number } | { t: "won" };

const over = (s: Solid, x: number, y: number) => x + R > s.x && x - R < s.x + s.w && y + R > s.y && y - R < s.y + s.h;
const NORMAL: Record<Grip, [number, number]> = { floor: [0, 1], ceil: [0, -1], left: [1, 0], right: [-1, 0] };
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

export class Sim {
  t = 0;
  dog = { x: 180, y: R, vx: 0, vy: 0, dart: 0, on: "floor" as Grip | null, hold: 0, face: 1, hearts: HEARTS, shells: SHELLS, safe: 0, stun: 0, down: 0, air: 0, sinceShot: 9,
    /** What's left of a roll, which way, the flight under it, and whether this flight has had its one. */
    roll: 0, way: 1, under: 0, rolled: false };
  aim: { on: boolean; dx: number; dy: number; power: number } = { on: false, dx: 0, dy: 1, power: 0 };
  flight: Flight = "arc";
  /** Only the carpet holds him; the bench can let him hold on anywhere. */
  bare = false;
  crates: boolean[]; mines: boolean[]; turrets: { hp: number; wait: number; hit: number }[];
  bolts: { kind: "plasma" | "toast"; x: number; y: number; vx: number; vy: number; dead: boolean }[] = [];
  /** A guard's mood: about its round, winding up, going at him, or getting over it. */
  foes: { x: number; y: number; vx: number; vy: number; dir: number; mood: "round" | "ready" | "go" | "rest"; t: number; dead: boolean }[];
  bones: boolean[];
  at = -1; // the last hatch reached
  won = false;
  /** Back at a hatch nothing sees him until he slings or shoots: a checkpoint is never an ambush. */
  calm = true;
  ev: Ev[] = [];
  private near: number[] = [];
  private nearY = 1e9;
  private queued: { dx: number; dy: number; power: number; for: number } | null = null;

  constructor(readonly L: Level) {
    this.crates = L.crates.map(() => true);
    this.mines = L.mines.map(() => true);
    this.turrets = L.turrets.map((_, i) => ({ hp: 2, wait: 1.2 + (i % 2) * 0.8, hit: 0 }));
    this.foes = L.foes.map((_, i) => this.foe(i));
    this.bones = L.bones.map(() => true);
    this.dog.hold = this.under();
  }
  private foe(i: number) { const f = this.L.foes[i]; return { x: f.x, y: f.y, vx: 0, vy: 0, dir: i % 2 ? -1 : 1, mood: "round" as "round" | "ready" | "go" | "rest", t: i * 0.7, dead: false }; }

  /** The boxes near a height: a climb asks this hundreds of times a frame. */
  private around(y: number): number[] {
    if (Math.abs(y - this.nearY) > 60) {
      this.nearY = y;
      this.near = [];
      this.L.solids.forEach((s, i) => { if (s.y < y + 160 && s.y + s.h > y - 160) this.near.push(i); });
    }
    return this.near;
  }
  private live(i: number) { const c = this.L.solids[i].crate; return c < 0 || this.crates[c]; }
  private touch(x: number, y: number): number { for (const i of this.around(y)) if (this.live(i) && over(this.L.solids[i], x, y)) return i; return -1; }
  private under() { const d = this.dog, n = d.on ? NORMAL[d.on] : [0, 1]; return this.touch(d.x - n[0], d.y - n[1]); }

  /** Is there carpet where he touches? A floor always holds: he stands on it. */
  soft(on: Grip, i: number, x: number, y: number): boolean {
    if (this.bare || on === "floor") return true;
    const p = on === "ceil" ? x : y;
    for (const c of this.L.carpets) if (c.on === on && c.solids.includes(i)) { const from = on === "ceil" ? c.x : c.y; if (p > from - 9 && p < from + c.len + 9) return true; }
    return false;
  }
  /** One moment of flight. What it meets, if it meets something, and whether that holds him; bare metal throws him off. */
  fly(f: Fly, dt: number): { on: Grip; i: number; soft: boolean } | null {
    if (f.dart > 0) f.dart -= Math.hypot(f.vx, f.vy) * dt;
    else f.vy = Math.max(FALL, f.vy - G * dt);
    let on: Grip | null = null, hit = -1;
    f.x += f.vx * dt;
    let i = this.touch(f.x, f.y);
    if (i >= 0) {
      const s = this.L.solids[i];
      if (f.vx > 0) { f.x = s.x - R - 0.01; on = "right"; } else { f.x = s.x + s.w + R + 0.01; on = "left"; }
      hit = i;
    }
    f.y += f.vy * dt;
    i = this.touch(f.x, f.y);
    if (i >= 0) {
      const s = this.L.solids[i];
      if (f.vy > 0) { f.y = s.y - R - 0.01; on = "ceil"; } else { f.y = s.y + s.h + R + 0.01; on = "floor"; }
      hit = i;
    }
    // coming down beside a wall he takes hold of it: a sling straight up the wall climbs it
    if (!on && f.dart <= 0 && f.vy < 0) {
      const l = this.touch(f.x - 7, f.y), r = l < 0 ? this.touch(f.x + 7, f.y) : -1;
      if (l >= 0 && this.soft("left", l, f.x, f.y)) { const s = this.L.solids[l]; f.x = s.x + s.w + R + 0.01; on = "left"; hit = l; }
      else if (r >= 0 && this.soft("right", r, f.x, f.y)) { f.x = this.L.solids[r].x - R - 0.01; on = "right"; hit = r; }
    }
    if (!on) return null;
    const soft = this.soft(on, hit, f.x, f.y);
    if (!soft) {
      f.dart = 0;
      if (on === "ceil") f.vy = -f.vy * 0.18;
      else { f.vx = -f.vx * 0.22; f.vy *= 0.86; }
    }
    return { on, i: hit, soft };
  }

  /** The way he would go from here; it always leaves the surface he holds, never into it. */
  leave(dx: number, dy: number): [number, number] | null {
    const g = this.dog.on;
    if (!g) return [dx, dy];
    const [nx, ny] = NORMAL[g], n = dx * nx + dy * ny;
    if (n < -0.45) return null;
    if (n >= 0.09) return [dx, dy];
    const tx = dx - n * nx, ty = dy - n * ny, l = Math.hypot(tx, ty) || 1, k = Math.sqrt(1 - 0.09 * 0.09);
    return [(tx / l) * k + nx * 0.09, (ty / l) * k + ny * 0.09];
  }
  start(dx: number, dy: number, power: number): Fly {
    const dart = this.flight === "dart";
    const v = dart ? DART.speed : SPEED.min + (SPEED.max - SPEED.min) * power;
    return { x: this.dog.x, y: this.dog.y, vx: dx * v, vy: dy * v, dart: dart ? DART.reach * (0.35 + 0.65 * power) : 0 };
  }
  /** What the sling promises: points along the way, where it ends, and whether something hurts on it. */
  path(dx: number, dy: number, power: number): { pts: [number, number][]; on: Grip | null; hurts: boolean; soft: boolean } | null {
    const d = this.leave(dx, dy);
    if (!d) return null;
    const f = this.start(d[0], d[1], power), pts: [number, number][] = [];
    let run = 0;
    for (let k = 0; k < 420; k++) {
      const px = f.x, py = f.y, hit = this.fly(f, 1 / 240);
      if (this.still(f.x, f.y)) return { pts: [...pts, [f.x, f.y]], on: null, hurts: true, soft: false };
      run += Math.hypot(f.x - px, f.y - py);
      if (run > 15) { run -= 15; pts.push([f.x, f.y]); }
      if (hit) return { pts: [...pts, [f.x, f.y]], on: hit.on, hurts: false, soft: hit.soft };
    }
    return { pts, on: null, hurts: false, soft: false };
  }
  /** Something that never moves and hurts: the path can know it. */
  private still(x: number, y: number): boolean {
    const r = R - 5;
    for (const s of this.L.spikes) if (x + r > s.x && x - r < s.x + s.w && y + r > s.y && y - r < s.y + s.h) return true;
    for (let i = 0; i < this.mines.length; i++) { const m = this.L.mines[i]; if (this.mines[i] && Math.hypot(m.x - x, m.y - y) < m.r + r) return true; }
    return false;
  }
  sawAt(i: number, t = this.t): [number, number] {
    const s = this.L.saws[i], k = 0.5 - 0.5 * Math.cos(((t / s.period + s.phase) % 1) * Math.PI * 2);
    return [s.x + (s.tx - s.x) * k, s.y + (s.ty - s.y) * k];
  }
  /** 0 off, up to 1 on: it crackles a moment before it bites. */
  coilAt(i: number, t = this.t): number {
    const c = (t / 2.7 + this.L.coils[i].phase) % 1;
    return c < 0.5 ? 1 : c > 0.84 ? 0.3 : 0;
  }

  setAim(dx: number, dy: number, len: number) {
    const a = this.aim;
    a.power = clamp((len - PULL.min) / (PULL.full - PULL.min), 0, 1);
    if (len >= PULL.min) { a.on = true; a.dx = dx; a.dy = dy; if (!this.dog.roll && Math.abs(dx) > 0.05 && !(this.dog.on === "left" || this.dog.on === "right")) this.dog.face = dx > 0 ? 1 : -1; }
    else a.on = false;
  }
  release() {
    const a = this.aim, d = this.dog;
    if (a.on && !d.down) {
      if (d.on) this.sling(a.dx, a.dy, a.power);
      else this.queued = { dx: a.dx, dy: a.dy, power: a.power, for: 0.14 };
    }
    a.on = false;
  }
  drop() { this.aim.on = false; }
  /** A slide to the side rolls him that way, a little: as often as he likes on the floor, once a flight in the air. */
  roll(way: number): boolean {
    const d = this.dog;
    if (d.down || d.stun > 0 || this.won || d.roll > ROLL.time * 0.35 || (d.on ? d.on !== "floor" : d.rolled)) return false;
    if (!d.on) {
      // about to take hold of a wall or a ceiling: the slide is the next sling, pulled early
      const f: Fly = { x: d.x, y: d.y, vx: d.vx, vy: d.vy, dart: d.dart };
      for (let i = 0; i < 17; i++) { const hit = this.fly(f, 1 / 120); if (hit?.soft) { if (hit.on !== "floor") return false; break; } }
      d.rolled = true;
      d.under = d.vx * way > 0 ? d.vx : 0;
      d.vy = Math.max(d.vy, -260);
      d.dart = 0;
    }
    Object.assign(d, { roll: ROLL.time, way, face: way });
    this.aim.on = false;
    this.queued = null;
    this.ev.push({ t: "roll", dir: way, air: !d.on });
    return true;
  }
  /** Is there floor under his middle, there? */
  private stands(x: number) {
    const foot = this.dog.y - R;
    return this.around(this.dog.y).some((i) => { const s = this.L.solids[i]; return this.live(i) && x > s.x - 3 && x < s.x + s.w + 3 && Math.abs(s.y + s.h - foot) < 1.5; });
  }
  /** One moment of a roll: quick at first, then it runs out. On the ground a wall or an edge ends it. */
  private rolling(dt: number) {
    const d = this.dog, was = d.roll, k = d.roll / ROLL.time;
    d.roll = Math.max(0, d.roll - dt);
    if (!d.on) { d.vx = clamp(d.under + d.way * ((ROLL.air * 2) / ROLL.time) * k, -SPEED.max, SPEED.max); return; }
    const x = d.x + d.way * ((ROLL.ground * 2) / ROLL.time) * k * dt;
    if (this.touch(x, d.y) >= 0 || !this.stands(x)) d.roll = Math.min(d.roll, ROLL.time * SKID);
    else { d.x = x; d.hold = this.under(); }
    if (was > ROLL.time * SKID && d.roll <= ROLL.time * SKID) this.ev.push({ t: "skid" });
  }
  private sling(dx: number, dy: number, power: number) {
    const d = this.dog, go = this.leave(dx, dy);
    if (!go || !d.on || d.stun > 0) return;
    const f = this.start(go[0], go[1], power);
    this.ev.push({ t: "sling", from: d.on, power });
    this.calm = false;
    Object.assign(d, f, { on: null, hold: -1, air: 0, roll: 0, rolled: false });
    if (Math.abs(d.vx) > 20) d.face = d.vx > 0 ? 1 : -1;
  }

  private ray(x: number, y: number, dx: number, dy: number, reach: number, but = -1): number {
    let best = reach;
    this.L.solids.forEach((s, i) => {
      if (!this.live(i) || (but >= 0 && s.crate === but)) return;
      if (s.y > y + reach || s.y + s.h < y - reach) return;
      let a = 0, b = best;
      for (const [o, v, lo, hi] of [[x, dx, s.x, s.x + s.w], [y, dy, s.y, s.y + s.h]]) {
        if (Math.abs(v) < 1e-6) { if (o < lo || o > hi) return; continue; }
        const p = (lo - o) / v, q = (hi - o) / v;
        a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q));
      }
      if (a < b && a < best) best = a;
    });
    return best;
  }
  /** Fires where he is about to sling. Off the ground it throws him the other way. */
  shoot() {
    const d = this.dog, a = this.aim;
    if (!a.on || d.down || d.stun > 0) return;
    if (!d.shells) { this.ev.push({ t: "dry" }); return; }
    d.shells--;
    d.sinceShot = 0;
    this.calm = false;
    const { dx, dy } = a, x = d.x + dx * 20, y = d.y + dy * 20;
    this.ev.push({ t: "shot", x, y, dx, dy, reach: this.ray(d.x, d.y, dx, dy, SHOT.reach) });
    const sees = (tx: number, ty: number, r: number, but = -1) => {
      const ex = tx - d.x, ey = ty - d.y, l = Math.hypot(ex, ey);
      if (l > SHOT.reach + r) return false;
      if (l > r + 14 && Math.acos(clamp((ex * dx + ey * dy) / l, -1, 1)) > SHOT.spread + Math.atan2(r, l) * 0.8) return false;
      return this.ray(d.x, d.y, ex / l, ey / l, l, but) >= l - r - 6;
    };
    // boxes first by distance: what stands behind one opens with the next shell
    const hit = this.L.crates.map((c, i) => i).filter((i) => this.crates[i] && sees(this.L.crates[i].x, this.L.crates[i].y, 24, i));
    for (const i of hit) this.breakCrate(i, dx, dy);
    this.L.mines.forEach((m, i) => { if (this.mines[i] && sees(m.x, m.y, m.r)) this.boom(i); });
    this.L.turrets.forEach((u, i) => {
      const s = this.turrets[i];
      if (s.hp > 0 && sees(u.x, u.y, 24)) { s.hp--; s.hit = 0.2; s.wait = Math.max(s.wait, 1.1); this.ev.push({ t: "turret", i, dead: s.hp <= 0 }); }
    });
    this.foes.forEach((f, i) => {
      if (f.dead || !sees(f.x, this.middle(i), 22)) return;
      f.dead = true;
      this.ev.push({ t: "foe", i, dx, dy });
    });
    // his shot also clears what flies at him
    for (const b of this.bolts) if (sees(b.x, b.y, 8)) b.dead = true;
    d.roll = 0;
    if (!d.on) {
      d.vx = d.vx * 0.25 - dx * SHOT.kick;
      d.vy = Math.max(d.vy, 0) * 0.25 - dy * SHOT.kick;
      d.dart = 0;
      d.air = 0;
    }
  }
  /** A guard's middle: a toaster is kept by its feet. */
  middle(i: number) { return this.foes[i].y + (this.L.foes[i].kind === "toaster" ? 21 : 0); }
  private breakCrate(i: number, dx: number, dy: number) { this.crates[i] = false; this.ev.push({ t: "crate", i, dx, dy }); }
  private boom(i: number) {
    const m = this.L.mines[i];
    if (!this.mines[i]) return;
    this.mines[i] = false;
    this.ev.push({ t: "boom", x: m.x, y: m.y });
    this.L.crates.forEach((c, k) => { if (this.crates[k] && Math.hypot(c.x - m.x, c.y - m.y) < 92) { const l = Math.hypot(c.x - m.x, c.y - m.y) || 1; this.breakCrate(k, (c.x - m.x) / l, (c.y - m.y) / l); } });
    this.L.mines.forEach((o, k) => { if (this.mines[k] && Math.hypot(o.x - m.x, o.y - m.y) < 80) this.boom(k); });
    this.L.turrets.forEach((u, k) => { if (this.turrets[k].hp > 0 && Math.hypot(u.x - m.x, u.y - m.y) < 80) { this.turrets[k].hp = 0; this.ev.push({ t: "turret", i: k, dead: true }); } });
    this.foes.forEach((f, k) => { const y = this.middle(k), l = Math.hypot(f.x - m.x, y - m.y) || 1; if (!f.dead && l < 92) { f.dead = true; this.ev.push({ t: "foe", i: k, dx: (f.x - m.x) / l, dy: (y - m.y) / l }); } });
    if (Math.hypot(this.dog.x - m.x, this.dog.y - m.y) < 58) this.hurt(m.x, m.y);
  }
  private hurt(fx: number, fy: number, nx = 0, ny = 0) {
    const d = this.dog;
    if (d.safe > 0 || d.down || this.won) return;
    d.hearts--;
    d.safe = 1.3;
    d.stun = 0.3;
    if (!nx && !ny) { const l = Math.hypot(d.x - fx, d.y - fy) || 1; nx = (d.x - fx) / l; ny = (d.y - fy) / l; }
    Object.assign(d, { on: null, hold: -1, dart: 0, vx: nx * 360, vy: ny * 260 + 260, air: 0, roll: 0 });
    this.queued = null;
    if (d.hearts <= 0) { d.down = 0.0001; this.ev.push({ t: "dead" }); } else this.ev.push({ t: "hurt" });
  }
  /** Back at the last hatch, with everything above it as it was. */
  revive() {
    const h = this.at < 0 ? null : this.L.hatches[this.at], y = h ? h.foot : 0;
    Object.assign(this.dog, { x: h ? h.x : 180, y: y + R + 0.01, vx: 0, vy: 0, dart: 0, on: "floor", hearts: HEARTS, shells: SHELLS, safe: 0.8, stun: 0, down: 0, air: 0, roll: 0, rolled: false });
    this.nearY = 1e9;
    this.L.crates.forEach((c, i) => { if (c.y > y) this.crates[i] = true; });
    this.L.mines.forEach((m, i) => { if (m.y > y) this.mines[i] = true; });
    this.L.turrets.forEach((u, i) => { if (u.y > y) this.turrets[i] = { hp: 2, wait: 1.4, hit: 0 }; });
    this.L.foes.forEach((f, i) => { if (f.y >= y - 60) { this.foes[i] = this.foe(i); this.foes[i].dead = !!h && f.y < y + 60; } });
    this.L.bones.forEach((b, i) => { if (b.y > y) this.bones[i] = true; });
    this.bolts = [];
    this.calm = true;
    this.dog.hold = this.under();
    this.queued = null;
    this.ev.push({ t: "back" });
  }
  /** To a hatch, for the bench. */
  jump(i: number) { this.at = i; this.won = false; this.revive(); }

  step(dt: number) {
    const d = this.dog, L = this.L;
    this.t += dt;
    d.safe = Math.max(0, d.safe - dt);
    d.stun = Math.max(0, d.stun - dt);
    d.sinceShot += dt;
    if (this.queued && (this.queued.for -= dt) <= 0) this.queued = null;
    // down: nothing holds him any more, he falls out of the picture
    if (d.down) { d.down += dt; d.vy -= G * dt; d.x += d.vx * dt; d.y += d.vy * dt; return; }

    if (d.roll > 0) this.rolling(dt);
    if (d.on) {
      d.air = 0; d.rolled = false;
      if (d.hold < 0 || !this.live(d.hold)) { d.hold = this.under(); if (d.hold < 0) { d.on = null; d.vx = d.vy = 0; } }
      if (d.shells < SHELLS && d.sinceShot > 0.42) { d.shells = SHELLS; this.ev.push({ t: "reload" }); }
    } else {
      d.air += dt;
      const speed = Math.hypot(d.vx, d.vy), hit = this.fly(d, dt);
      // coming down in the middle of a roll, he rolls on along the ground
      if (hit && hit.on !== "floor") d.roll = 0;
      if (hit && !hit.soft) { if (speed > 160) this.ev.push({ t: "bump", on: hit.on, speed }); }
      else if (hit && !(d.stun > 0.12)) {
        d.on = hit.on; d.hold = hit.i; d.vx = d.vy = d.dart = 0;
        if (hit.on === "left") d.face = 1; else if (hit.on === "right") d.face = -1;
        this.ev.push({ t: "land", on: hit.on, speed });
        if (this.queued) { const q = this.queued; this.queued = null; this.sling(q.dx, q.dy, q.power); }
      } else if (hit) { if (hit.on === "left" || hit.on === "right") d.vx = 0; else d.vy = 0; }
    }

    // what hurts
    const r = R - 5;
    for (const s of L.spikes) if (d.x + r > s.x && d.x - r < s.x + s.w && d.y + r > s.y && d.y - r < s.y + s.h) { this.hurt(0, 0, s.nx, s.ny); break; }
    for (let i = 0; i < L.saws.length; i++) { if (Math.abs(L.saws[i].y - d.y) > 300) continue; const [x, y] = this.sawAt(i); if (Math.hypot(x - d.x, y - d.y) < L.saws[i].r + r) this.hurt(x, y); }
    for (let i = 0; i < L.coils.length; i++) { const c = L.coils[i]; if (this.coilAt(i) === 1 && Math.abs(c.x - d.x) < c.w / 2 + r && Math.abs(c.y - d.y) < c.h / 2 + r) this.hurt(c.x, d.y); }
    L.mines.forEach((m, i) => { if (this.mines[i] && Math.hypot(m.x - d.x, m.y - d.y) < m.r + r) this.boom(i); });
    L.turrets.forEach((u, i) => {
      const s = this.turrets[i];
      s.hit = Math.max(0, s.hit - dt);
      if (s.hp <= 0) return;
      if (Math.hypot(u.x - d.x, u.y - d.y) < 22 + r) this.hurt(u.x, u.y);
      if (Math.abs(u.y - d.y) > 330 || this.calm) return;
      if ((s.wait -= dt) > 0) return;
      s.wait = 2.5;
      const x = u.x + u.dir * 30, l = Math.hypot(d.x - x, d.y - u.y) || 1;
      this.bolts.push({ kind: "plasma", x, y: u.y, vx: ((d.x - x) / l) * 210, vy: ((d.y - u.y) / l) * 210, dead: false });
      this.ev.push({ t: "bolt", i });
    });
    this.foes.forEach((f, i) => { if (!f.dead && Math.abs(f.y - d.y) < 460) this.guard(i, dt); });
    L.bones.forEach((b, i) => { if (this.bones[i] && !d.down && Math.hypot(b.x - d.x, b.y - d.y) < 34) { this.bones[i] = false; d.hearts = Math.min(HEARTS, d.hearts + 1); this.ev.push({ t: "bone", i }); } });
    for (const b of this.bolts) {
      if (b.kind === "toast") b.vy -= 620 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (Math.hypot(b.x - d.x, b.y - d.y) < 9 + r) { this.hurt(b.x, b.y); b.dead = true; }
      else if (L.solids.some((s, i) => this.live(i) && b.x > s.x && b.x < s.x + s.w && b.y > s.y && b.y < s.y + s.h) || Math.abs(b.y - d.y) > 700) b.dead = true;
      if (b.dead) this.ev.push({ t: "fizz", x: b.x, y: b.y });
    }
    if (this.bolts.some((b) => b.dead)) this.bolts = this.bolts.filter((b) => !b.dead);

    // the hatches
    for (let i = this.at + 1; i < L.hatches.length; i++) {
      const h = L.hatches[i];
      if (d.down || !d.on || Math.hypot(h.x - d.x, h.y - d.y) > 62) continue;
      this.at = i;
      d.hearts = HEARTS;
      this.ev.push({ t: "hatch", i });
      if (i === L.hatches.length - 1) { this.won = true; this.ev.push({ t: "won" }); }
      break;
    }
    if (d.x < WALL - 20 || d.x > W - WALL + 20 || d.y < -200) { d.x = clamp(d.x, WALL + R, W - WALL - R); d.y = Math.max(d.y, R); }
  }

  private guard(i: number, dt: number) {
    const f = this.foes[i], at = this.L.foes[i], d = this.dog, dx = d.x - f.x, dy = d.y - this.middle(i), far = Math.hypot(dx, dy) || 1;
    const sees = !this.calm && !d.down && !this.won && far < 250 && this.ray(f.x, this.middle(i), dx / far, dy / far, far) >= far - R - 4;
    f.t += dt;
    const mood = (m: typeof f.mood) => { f.mood = m; f.t = 0; };
    if (at.kind === "drone") {
      if (f.mood === "round") {
        // back to its place without a jump, wherever the charge left it
        const tx = at.x + Math.sin(this.t * 0.9 + i) * (at.b - at.x), ty = at.y + Math.sin(this.t * 1.7 + i) * 7, k = 1 - Math.exp(-2.6 * dt);
        f.dir = Math.abs(dx) < 260 ? Math.sign(dx) || 1 : Math.sign(tx - f.x) || f.dir;
        f.x += (tx - f.x) * k; f.y += (ty - f.y) * k;
        if (sees && f.t > 1.1) { mood("ready"); this.ev.push({ t: "charge", i }); }
      } else if (f.mood === "ready") {
        // it backs off and shakes: the moment to shoot it or to leave
        f.dir = Math.sign(dx) || f.dir;
        f.x -= (dx / far) * 34 * dt; f.y -= (dy / far) * 34 * dt;
        if (f.t > 0.62) { f.vx = (dx / far) * 430; f.vy = (dy / far) * 430; mood("go"); }
      } else if (f.mood === "go") {
        f.x = clamp(f.x + f.vx * dt, WALL + 20, W - WALL - 20); f.y += f.vy * dt;
        if (f.t > 0.55) mood("rest");
      } else { f.x += f.vx * dt * Math.exp(-7 * f.t); f.y += f.vy * dt * Math.exp(-7 * f.t); if (f.t > 0.9) mood("round"); }
      if (far < 19 + R - 5) this.hurt(f.x, f.y);
    } else {
      if (f.mood === "round") {
        f.x += f.dir * 34 * dt;
        if (f.x > at.b) { f.x = at.b; f.dir = -1; } else if (f.x < at.a) { f.x = at.a; f.dir = 1; }
        if (sees && f.t > 1.5 && dy > -30) mood("ready");
      } else if (f.mood === "ready") {
        f.dir = Math.sign(dx) || f.dir;
        if (f.t > 0.55) {
          // the toast flies the way that meets him, if he stays
          const T = 0.72, x = f.x, y = f.y + 46;
          this.bolts.push({ kind: "toast", x, y, vx: clamp((d.x - x) / T, -260, 260), vy: clamp((d.y - y) / T + 310 * T, 260, 640), dead: false });
          this.ev.push({ t: "toast", i });
          mood("rest");
        }
      } else if (f.t > 0.8) mood("round");
      if (Math.abs(dx) < 18 + R - 6 && Math.abs(dy) < 20 + R - 6) this.hurt(f.x, this.middle(i));
    }
  }
}
