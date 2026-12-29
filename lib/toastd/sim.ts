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
/** Up a ledge: how high his paws reach, how far onto it he stands, how long it takes, and when his belly is over it. */
export const HAUL = 0.86, OVER = 0.65;
const STEP = 14;
/** How freely he catches one: up a bare side, up one whose carpet would hold him anyway, past a corner he only flies by, and from under it. */
const REACH = { bare: 70, rug: 44, by: 20, under: 14 };
/** On the very edge: how near it is, how long he fights for his balance, and the end of it, when he has it back. */
export const TEETER = 2, RELIEF = 0.42;
const BRINK = 10;
/** Off a spring wall he flies dead straight, this far, for his first few cushions; after them he still bounces, but he drops. */
export const CUSHIONS = 3;
const BANK = 460;
/** How much of the way off it the aim shows. */
const GUIDE = 92;
const SHOT = { reach: 235, spread: 0.3, kick: 560 };

export type Grip = "floor" | "ceil" | "left" | "right";
export type Fly = { x: number; y: number; vx: number; vy: number; dart: number; /** how long he has flown */ air: number; /** spring walls so far */ banks: number };
export type Flight = "arc" | "dart";
/** A ledge's corner: its top, and the way he climbs. */
export type Lip = { x: number; y: number; way: number };
/** How he came by a ledge: up its side, from under its corner, or falling past it. */
export type How = "side" | "under" | "past";
export type Hurt = "spikes" | "saw" | "coil" | "mine" | "turret" | "plasma" | "toast" | "drone" | "toaster";
type Hit = { on: Grip; i: number; soft: boolean; lip: Lip | null; past?: boolean; /** the spring wall it was */ spring?: number };
export type Ev =
  | { t: "sling"; from: Grip; power: number; /** from where and which way, and whether he was still climbing */ x: number; y: number; dx: number; dy: number; hang: boolean } | { t: "land"; on: Grip; speed: number } | { t: "shot"; x: number; y: number; dx: number; dy: number; reach: number; air: boolean; /** what it hit */ hits: number }
  | { t: "catch"; lip: Lip; quick: boolean; how: How } | { t: "up" } | { t: "teeter" }
  | { t: "roll"; dir: number; air: boolean } | { t: "skid" } | { t: "bump"; on: Grip; speed: number } | { t: "spring"; i: number; n: number; x: number; y: number; speed: number } | { t: "dry" } | { t: "reload" } | { t: "crate"; i: number; dx: number; dy: number } | { t: "boom"; x: number; y: number } | { t: "hurt" | "dead"; by: Hurt }
  | { t: "back" } | { t: "hatch"; i: number } | { t: "bolt"; i: number } | { t: "fizz"; x: number; y: number } | { t: "turret"; i: number; dead: boolean }
  | { t: "foe"; i: number; dx: number; dy: number } | { t: "charge"; i: number } | { t: "toast"; i: number } | { t: "bone"; i: number } | { t: "won" };

const over = (s: Solid, x: number, y: number) => x + R > s.x && x - R < s.x + s.w && y + R > s.y && y - R < s.y + s.h;
const NORMAL: Record<Grip, [number, number]> = { floor: [0, 1], ceil: [0, -1], left: [1, 0], right: [-1, 0] };
/** How high his middle hangs from a ledge with that top, caught at that height; with his chest over it he never drops. */
const hangs = (y: number, top: number) => top - y < 10 ? y : Math.max(top - 34, Math.min(top - 24, y));
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

export class Sim {
  t = 0;
  dog = { x: 180, y: R, vx: 0, vy: 0, dart: 0, on: "floor" as Grip | null, hold: 0, face: 1, hearts: HEARTS, shells: SHELLS, safe: 0, stun: 0, down: 0, air: 0, banks: 0, sinceShot: 9,
    /** What's left of a roll, which way, the flight under it, and whether this flight has had its one. */
    roll: 0, way: 1, under: 0, rolled: false,
    /** What's left of a climb onto a ledge, its corner, and where he caught it. */
    haul: 0, lip: null as Lip | null, fx: 0, fy: 0,
    /** What's left of a fight for his balance, the side of the drop, and the edge itself. */
    teeter: 0, tilt: 1, brink: null as number | null };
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
  /** Is there floor under this point, that high? */
  private stands(x: number, foot: number) {
    return this.around(this.dog.y).some((i) => { const s = this.L.solids[i]; return this.live(i) && x > s.x - 3 && x < s.x + s.w + 3 && Math.abs(s.y + s.h - foot) < 1.5; });
  }
  /** From beside it, this high: is its top within reach of his paws, with room to hang there and to stand up on it? */
  private ledge(i: number, way: number, y: number, reach: number): Lip | null {
    const s = this.L.solids[i], top = s.y + s.h, foot = top + R + 0.01, x = way > 0 ? s.x : s.x + s.w, to = x + way * STEP, side = x - way * (R + 0.5), hang = hangs(y, top);
    if (top - y > reach || top - y < -R || to < WALL + 4 || to > W - WALL - 4) return null;
    if (this.touch(to, foot) >= 0 || this.touch(side, foot) >= 0 || this.touch(side, hang) >= 0 || this.still(to, foot) || this.still(side, hang)) return null;
    return { x, y: top, way };
  }
  /** What he met: its side, or its underside so near the corner that he can reach round it. */
  private meets(on: Grip, i: number, x: number, y: number): Lip | null {
    if (on === "floor") return null;
    if (on !== "ceil") return this.ledge(i, on === "right" ? 1 : -1, y, this.soft(on, i, x, y) ? REACH.rug : REACH.bare);
    const s = this.L.solids[i], way = x < s.x + s.w / 2 ? 1 : -1, inside = way > 0 ? x - s.x : s.x + s.w - x;
    return inside > REACH.under || this.soft(on, i, x, y) ? null : this.ledge(i, way, y, REACH.bare);
  }
  /** Falling past a corner without touching it, and not on his way away from it. */
  private passes(f: Fly): [number, Lip] | null {
    for (const i of this.around(f.y)) {
      const s = this.L.solids[i], way = f.x < s.x ? 1 : -1, gap = (way > 0 ? s.x - f.x : f.x - s.x - s.w) - R, up = s.y + s.h - f.y;
      if (gap < 0 || gap > REACH.by || up < 2 || up > REACH.rug || f.vx * way < -60 || !this.live(i)) continue;
      const lip = this.ledge(i, way, f.y, REACH.rug);
      if (lip) return [i, lip];
    }
    return null;
  }
  /** The spring wall he touches there, or -1. */
  private springs(on: Grip, i: number, y: number) { return this.L.springs.findIndex((s) => s.solid === i && s.on === on && y > s.y - 6 && y < s.y + s.len + 6); }
  /** One moment of flight. What it meets, if it meets something, and whether that holds him; bare metal throws him off. */
  fly(f: Fly, dt: number): Hit | null {
    f.air += dt;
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
    if (!on) {
      // never the ledge he has only just left
      const by = f.dart <= 0 && f.vy < 60 && f.air > 0.22 ? this.passes(f) : null;
      return by && { on: by[1].way > 0 ? "right" : "left", i: by[0], soft: true, lip: by[1], past: true };
    }
    const spring = on === "left" || on === "right" ? this.springs(on, hit, f.y) : -1;
    if (spring >= 0) {
      // in as out: all his speed, the same angle, and a straight line for as long as it's worth measuring
      f.vx = -f.vx;
      f.dart = ++f.banks <= CUSHIONS ? BANK : 0;
      return { on, i: hit, soft: false, lip: null, spring };
    }
    const lip = this.meets(on, hit, f.x, f.y), soft = !!lip || this.soft(on, hit, f.x, f.y);
    if (!soft) {
      f.dart = 0;
      if (on === "ceil") f.vy = -f.vy * 0.18;
      else { f.vx = -f.vx * 0.22; f.vy *= 0.86; }
    }
    return { on, i: hit, soft, lip };
  }

  /** Where a sling starts: halfway up a ledge, one that goes over it starts from its top. */
  private stance(dx: number): { x: number; y: number; on: Grip | null } {
    const d = this.dog, l = d.lip;
    return d.haul > 0 && l && dx * l.way > 0.1 ? { x: l.x + l.way * STEP, y: l.y + R + 0.01, on: "floor" } : d;
  }
  /** The way he would go from here; it always leaves the surface he holds, never into it. */
  leave(dx: number, dy: number): [number, number] | null {
    const g = this.stance(dx).on;
    if (!g) return [dx, dy];
    const [nx, ny] = NORMAL[g], n = dx * nx + dy * ny;
    if (n < -0.45) return null;
    if (n >= 0.09) return [dx, dy];
    const tx = dx - n * nx, ty = dy - n * ny, l = Math.hypot(tx, ty) || 1, k = Math.sqrt(1 - 0.09 * 0.09);
    return [(tx / l) * k + nx * 0.09, (ty / l) * k + ny * 0.09];
  }
  start(dx: number, dy: number, power: number): Fly {
    const dart = this.flight === "dart", at = this.stance(dx);
    const v = dart ? DART.speed : SPEED.min + (SPEED.max - SPEED.min) * power;
    return { x: at.x, y: at.y, vx: dx * v, vy: dy * v, air: 0, banks: 0, dart: dart ? DART.reach * (0.35 + 0.65 * power) : 0 };
  }
  /** What the sling promises: points along the way, where it ends, and whether something hurts on it. Off a spring wall only a
   *  short way more, as a pool table's guide does (`bank` is where he touches it): the rest is for him to measure. */
  path(dx: number, dy: number, power: number): { pts: [number, number][]; on: Grip | null; hurts: boolean; soft: boolean; lip?: Lip | null; bank?: [number, number] } | null {
    const d = this.leave(dx, dy);
    if (!d) return null;
    const f = this.start(d[0], d[1], power), pts: [number, number][] = [];
    let run = 0, bank: [number, number] | undefined, more = 0;
    for (let k = 0; k < 420; k++) {
      const px = f.x, py = f.y, hit = this.fly(f, 1 / 240);
      if (this.still(f.x, f.y)) return { pts: [...pts, [f.x, f.y]], on: null, hurts: true, soft: false, bank };
      run += Math.hypot(f.x - px, f.y - py);
      if (run > 15) { run -= 15; pts.push([f.x, f.y]); }
      if (bank && (more += Math.hypot(f.x - px, f.y - py)) > GUIDE) return { pts, on: null, hurts: false, soft: false, bank };
      if (hit?.spring !== undefined) { if (bank) return { pts, on: null, hurts: false, soft: false, bank }; bank = [f.x, f.y]; run = 0; pts.push(bank); continue; }
      if (hit) return { pts: [...pts, [f.x, f.y]], on: hit.on, hurts: false, soft: hit.soft, lip: hit.lip, bank };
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
      const f: Fly = { x: d.x, y: d.y, vx: d.vx, vy: d.vy, dart: d.dart, air: d.air, banks: d.banks };
      for (let i = 0; i < 17; i++) { const hit = this.fly(f, 1 / 120); if (hit?.soft) { if (hit.on !== "floor") return false; break; } }
      d.rolled = true;
      d.under = d.vx * way > 0 ? d.vx : 0;
      d.vy = Math.max(d.vy, -260);
      d.dart = 0;
    }
    Object.assign(d, { roll: ROLL.time, way, face: way, teeter: 0, brink: null });
    this.aim.on = false;
    this.queued = null;
    this.ev.push({ t: "roll", dir: way, air: !d.on });
    return true;
  }
  /** On the very edge of a floor? Then it's his arms that keep him up there. */
  private balance(way: number): boolean {
    const d = this.dog, foot = d.y - R;
    for (const w of [way, -way]) {
      if (this.stands(d.x + w * (BRINK + 3), foot) || this.touch(d.x + w * 12, d.y) >= 0) continue;
      let edge = -1e9;
      for (const i of this.around(d.y)) { const s = this.L.solids[i]; if (this.live(i) && Math.abs(s.y + s.h - foot) < 1.5 && s.x < d.x + R && s.x + s.w > d.x - R) edge = Math.max(edge, w > 0 ? s.x + s.w : -s.x); }
      if (edge < -1e8) return false;
      Object.assign(d, { teeter: TEETER, tilt: w, brink: edge * w, face: w });
      this.ev.push({ t: "teeter" });
      return true;
    }
    return false;
  }
  /** His feet find the edge, and once he has his balance back, the safe side of it. */
  private steady(dt: number) {
    const d = this.dog, to = d.brink! - d.tilt * (d.teeter > RELIEF * 0.8 ? 3 : 13), x = d.x + (to - d.x) * (1 - Math.exp(-(d.teeter > RELIEF ? 24 : 9) * dt));
    d.teeter = this.aim.on ? 0 : Math.max(0, d.teeter - dt);
    if (this.touch(x, d.y) < 0) d.x = x;
    if (!d.teeter && Math.abs(to - d.x) < 0.5) d.brink = null;
  }
  /** One moment of climbing onto a ledge: his weight drops onto his paws, then he goes up and over. */
  private climb(dt: number) {
    const d = this.dog, l = d.lip!, ease = (a: number, b: number, p: number) => { const k = clamp((p - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
    d.haul = Math.max(0, d.haul - dt);
    const p = 1 - d.haul / HAUL, hang = hangs(d.fy, l.y), side = l.x - l.way * (R + 0.01), up = ease(0.51, 0.88, p);
    d.x = d.fx + (side - d.fx) * ease(0, 0.12, p) + (l.x + l.way * STEP - side) * ease(OVER, 0.96, p);
    d.y = (d.fy + (hang - d.fy) * ease(0, 0.2, p)) * (1 - up) + (l.y + R + 0.01) * up;
    if (!d.haul) this.top();
  }
  /** Up there, on his feet. */
  private top() {
    const d = this.dog, l = d.lip!;
    Object.assign(d, { x: l.x + l.way * STEP, y: l.y + R + 0.01, on: "floor", haul: 0, face: l.way });
    d.hold = this.under();
    this.ev.push({ t: "up" });
  }
  /** One moment of a roll: quick at first, then it runs out. On the ground a wall or an edge ends it. */
  private rolling(dt: number) {
    const d = this.dog, was = d.roll, k = d.roll / ROLL.time;
    d.roll = Math.max(0, d.roll - dt);
    if (!d.on) { d.vx = clamp(d.under + d.way * ((ROLL.air * 2) / ROLL.time) * k, -SPEED.max, SPEED.max); return; }
    const x = d.x + d.way * ((ROLL.ground * 2) / ROLL.time) * k * dt;
    // an edge stops him short, arms out
    if (this.touch(x, d.y) < 0 && !this.stands(x, d.y - R)) { d.roll = 0; this.balance(d.way); return; }
    if (this.touch(x, d.y) >= 0) d.roll = Math.min(d.roll, ROLL.time * SKID);
    else { d.x = x; d.hold = this.under(); }
    if (was > ROLL.time * SKID && d.roll <= ROLL.time * SKID) this.ev.push({ t: "skid" });
  }
  private sling(dx: number, dy: number, power: number) {
    const d = this.dog, go = this.leave(dx, dy);
    if (!go || !d.on || d.stun > 0) return;
    const f = this.start(go[0], go[1], power);
    this.ev.push({ t: "sling", from: d.on, power, x: f.x, y: f.y, dx, dy, hang: d.haul > 0 });
    this.calm = false;
    Object.assign(d, f, { on: null, hold: -1, air: 0, roll: 0, rolled: false, haul: 0, teeter: 0, brink: null });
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
    if (d.haul > 0) this.top();
    d.shells--;
    d.sinceShot = 0;
    this.calm = false;
    const { dx, dy } = a, x = d.x + dx * 20, y = d.y + dy * 20;
    const shot = { t: "shot" as const, x, y, dx, dy, reach: this.ray(d.x, d.y, dx, dy, SHOT.reach), air: !d.on, hits: 0 };
    this.ev.push(shot);
    const sees = (tx: number, ty: number, r: number, but = -1) => {
      const ex = tx - d.x, ey = ty - d.y, l = Math.hypot(ex, ey);
      if (l > SHOT.reach + r) return false;
      if (l > r + 14 && Math.acos(clamp((ex * dx + ey * dy) / l, -1, 1)) > SHOT.spread + Math.atan2(r, l) * 0.8) return false;
      return this.ray(d.x, d.y, ex / l, ey / l, l, but) >= l - r - 6;
    };
    // boxes first by distance: what stands behind one opens with the next shell
    const hit = this.L.crates.map((c, i) => i).filter((i) => this.crates[i] && sees(this.L.crates[i].x, this.L.crates[i].y, 24, i));
    for (const i of hit) this.breakCrate(i, dx, dy);
    shot.hits += hit.length;
    this.L.mines.forEach((m, i) => { if (this.mines[i] && sees(m.x, m.y, m.r)) { shot.hits++; this.boom(i); } });
    this.L.turrets.forEach((u, i) => {
      const s = this.turrets[i];
      if (s.hp > 0 && sees(u.x, u.y, 24)) { shot.hits++; s.hp--; s.hit = 0.2; s.wait = Math.max(s.wait, 1.1); this.ev.push({ t: "turret", i, dead: s.hp <= 0 }); }
    });
    this.foes.forEach((f, i) => {
      if (f.dead || !sees(f.x, this.middle(i), 22)) return;
      f.dead = true;
      shot.hits++;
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
    if (Math.hypot(this.dog.x - m.x, this.dog.y - m.y) < 58) this.hurt("mine", m.x, m.y);
  }
  private hurt(by: Hurt, fx: number, fy: number, nx = 0, ny = 0) {
    const d = this.dog;
    if (d.safe > 0 || d.down || this.won) return;
    d.hearts--;
    d.safe = 1.3;
    d.stun = 0.3;
    // halfway over a ledge he's knocked back off its side, never through it
    if (d.haul > 0 && d.lip && this.touch(d.x, d.y) >= 0) { d.x = d.lip.x - d.lip.way * (R + 0.01); if (nx) nx = -d.lip.way * Math.abs(nx); else fx = d.lip.x + d.lip.way * R; }
    if (!nx && !ny) { const l = Math.hypot(d.x - fx, d.y - fy) || 1; nx = (d.x - fx) / l; ny = (d.y - fy) / l; }
    Object.assign(d, { on: null, hold: -1, dart: 0, vx: nx * 360, vy: ny * 260 + 260, air: 0, roll: 0, haul: 0, teeter: 0, brink: null });
    this.queued = null;
    if (d.hearts <= 0) { d.down = 0.0001; this.ev.push({ t: "dead", by }); } else this.ev.push({ t: "hurt", by });
  }
  /** Back at the last hatch, with everything above it as it was. */
  revive() {
    const h = this.at < 0 ? null : this.L.hatches[this.at], y = h ? h.foot : 0;
    Object.assign(this.dog, { x: h ? h.x : 180, y: y + R + 0.01, vx: 0, vy: 0, dart: 0, on: "floor", hearts: HEARTS, shells: SHELLS, safe: 0.8, stun: 0, down: 0, air: 0, roll: 0, rolled: false, haul: 0, teeter: 0, brink: null });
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
    if (d.haul > 0) this.climb(dt);
    if (d.brink !== null && d.on === "floor") this.steady(dt);
    if (d.on) {
      d.air = 0; d.rolled = false;
      if (d.hold < 0 || !this.live(d.hold)) { d.hold = this.under(); if (d.hold < 0) { d.on = null; d.vx = d.vy = 0; d.haul = d.teeter = 0; d.brink = null; } }
      if (d.shells < SHELLS && d.sinceShot > 0.42) { d.shells = SHELLS; this.ev.push({ t: "reload" }); }
    } else {
      const speed = Math.hypot(d.vx, d.vy), hit = this.fly(d, dt);
      // coming down in the middle of a roll, he rolls on along the ground
      if (hit && hit.on !== "floor") d.roll = 0;
      if (hit?.spring !== undefined) { d.face = hit.on === "left" ? 1 : -1; this.ev.push({ t: "spring", i: hit.spring, n: d.banks, x: d.x, y: d.y, speed }); }
      else if (hit && !hit.soft) { if (speed > 160) this.ev.push({ t: "bump", on: hit.on, speed }); }
      else if (hit && !(d.stun > 0.12)) {
        const way = Math.sign(d.vx) || d.face;
        // from under a corner or past it, it's the side he hangs from
        d.on = hit.lip ? (hit.lip.way > 0 ? "right" : "left") : hit.on; d.hold = hit.i; d.vx = d.vy = d.dart = 0;
        if (hit.on === "left") d.face = 1; else if (hit.on === "right") d.face = -1;
        if (hit.lip) {
          // his chest already over it: straight onto his belly, and up
          const quick = hit.lip.y - d.y < 10;
          Object.assign(d, { lip: hit.lip, haul: HAUL * (quick ? 1 - OVER : 1), fx: d.x, fy: d.y, face: hit.lip.way });
          this.ev.push({ t: "catch", lip: hit.lip, quick, how: hit.past ? "past" : hit.on === "ceil" ? "under" : "side" });
        } else {
          this.ev.push({ t: "land", on: hit.on, speed });
          if (hit.on === "floor" && !d.roll) this.balance(way);
        }
        if (this.queued) { const q = this.queued; this.queued = null; this.sling(q.dx, q.dy, q.power); }
      } else if (hit) { if (hit.on === "left" || hit.on === "right") d.vx = 0; else d.vy = 0; }
    }

    // what hurts
    const r = R - 5;
    for (const s of L.spikes) if (d.x + r > s.x && d.x - r < s.x + s.w && d.y + r > s.y && d.y - r < s.y + s.h) { this.hurt("spikes", 0, 0, s.nx, s.ny); break; }
    for (let i = 0; i < L.saws.length; i++) { if (Math.abs(L.saws[i].y - d.y) > 300) continue; const [x, y] = this.sawAt(i); if (Math.hypot(x - d.x, y - d.y) < L.saws[i].r + r) this.hurt("saw", x, y); }
    for (let i = 0; i < L.coils.length; i++) { const c = L.coils[i]; if (this.coilAt(i) === 1 && Math.abs(c.x - d.x) < c.w / 2 + r && Math.abs(c.y - d.y) < c.h / 2 + r) this.hurt("coil", c.x, d.y); }
    L.mines.forEach((m, i) => { if (this.mines[i] && Math.hypot(m.x - d.x, m.y - d.y) < m.r + r) this.boom(i); });
    L.turrets.forEach((u, i) => {
      const s = this.turrets[i];
      s.hit = Math.max(0, s.hit - dt);
      if (s.hp <= 0) return;
      if (Math.hypot(u.x - d.x, u.y - d.y) < 22 + r) this.hurt("turret", u.x, u.y);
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
      if (Math.hypot(b.x - d.x, b.y - d.y) < 9 + r) { this.hurt(b.kind, b.x, b.y); b.dead = true; }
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
      if (h.end) { this.won = true; this.ev.push({ t: "won" }); }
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
      if (far < 19 + R - 5) this.hurt("drone", f.x, f.y);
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
      if (Math.abs(dx) < 18 + R - 6 && Math.abs(dy) < 20 + R - 6) this.hurt("toaster", f.x, this.middle(i));
    }
  }
}
