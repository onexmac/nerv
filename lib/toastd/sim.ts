// TOASTD's rules and physics, with nothing drawn: the same step moves the dog, draws the path the sling promises and
// lets a bot climb the shaft (scripts/toastd/play.mjs), so the three can't disagree.
import { PORT, W, WALL, type Gun, type Level, type Solid } from "./level";

/** Half of his box: what touches the world. His coat and ears are air. */
export const R = 16;
const G = 1650, FALL = -920;
/** At the top of a flight he hangs: this slow, he weighs only so much. It's when a second move has its time. In his own play a roll
 *  comes 0.3 to 0.55 s after the sling and a swing 0.4 to 0.9, and a full flight was at its top at 0.6 and over at 1.2. */
const HANG = { v: 175, k: 0.5 };
export const PULL = { min: 12, full: 104 };
const SPEED = { min: 430, max: 1020 };
/** His second jump (Marcos, 31 Dec: "Let's allow a small double jump instead of asking the player for a recoil shoot"): the same
 *  pull, in the air, once a flight. Smaller than a sling: this fast, so all of it is worth some 130 of height at the top of a flight.
 *  Let go `soon` before he takes hold of something, it waits, and is a whole sling from there. A kick of the shotgun still throws
 *  him, on top of it all, and nothing ever asks for one ("that'll be a secret 4th jump"). */
export const AGAIN = { min: 400, max: 650, soon: 0.075 };
/** Straight flight (Dandara's way): this fast, this far, and then he falls. */
const DART = { speed: 1080, reach: 330 };
export const HEARTS = 3;
/** What each gun holds (nothing, the shotgun, the musket, the sniper), and how long after a shot it's full again, once he holds on to something. */
export const AMMO = [0, 2, 1, 1], RELOAD = [0, 0.42, 0.7, 1.1];
/** A roll: a little way to the side, on the ground or in the air, and what it takes. And up: this far off the ground, leaning as
 *  fast as the slide leans; in the air this much higher than the flight would have gone by itself, whenever he does it, and as
 *  long as he hasn't dropped more than `late` from its top. */
export const ROLL = { time: 0.46, ground: 110, air: 72, up: 150, lean: 170, again: 60, late: 55 };
/** The last part of it, on his feet again; in the air he has no feet to get to, and opens later. */
export const SKID = 0.3, OPEN = 0.12;
/** A beam has him by the coat this long before it burns him, if this flight still has its roll: a slide that comes a moment late still counts. */
const CAUGHT = 0.12;
/** Up a ledge: how high his paws reach, how far onto it he stands, how long it takes, and when his belly is over it. */
export const HAUL = 0.86, OVER = 0.65;
const STEP = 14;
/** How freely he catches one: up a bare side, up one whose carpet would hold him anyway, past a corner he only flies by, and from under it. */
const REACH = { bare: 70, rug: 44, by: 20, under: 14, /** and on a roll up, which is all about getting hold of one */ soaring: 32 };
/** On the very edge: how near it is, how long he fights for his balance, and the end of it, when he has it back. */
export const TEETER = 2, RELIEF = 0.42;
const BRINK = 10;
/** Up a ledge nothing can hurt him, nor for this long once he's up there: he can't see over it from below (Marcos, 30 Dec: "I player can get
 *  hurt by coming from below"). Till he slings. */
const EASY = 0.6;
/** Aiming down beside an edge he steps up to it and goes off it: from how far away, how far inside the corner he stands, and how
 *  far past it he starts: clear of its side, or he'd take hold of it at once. */
const SILL = { near: 40, toes: 3, clear: R + 8 };
/** Off a spring wall he flies dead straight, this far, for his first few cushions; after them he still bounces, but he drops. */
export const CUSHIONS = 3;
const BANK = 460;
/** How much of the way off it the aim shows. */
const GUIDE = 92;
export const SHOT = { reach: 235, spread: 0.3, kick: 640 };
/** From how near it goes through the glass of a power cell. */
const NEAR = 115;
/** The musket: far, thin, and hardly a kick. */
export const LONG = { reach: 760, spread: 0.03, kick: 40 };
/** The sniper goes through walls and hits what its scope is on: how near to the cross that has to be, and what it does to him in the air. */
export const SCOPE = { near: 25, kick: 330 };
/** How near he has to stand to take a gun, and how long he's busy with it: the old one flies off, the new one goes up. */
const TAKE = 40;
export const SWAP_TIME = 1.15;
/** Half of a beam, and a round of one that comes and goes, with its shares: on, quiet, and crackling before it's on again. */
export const BEAM = { half: 4, round: 2.8, on: 0.5, warn: 0.8, /** after a ball has been through it: he took its current along, so whoever falls back isn't burnt */ quiet: 1.7 };
/** Through a port: how long until it has him in its mouth, until he's out on top, and until he's down beside it; how high he hops
 *  there; and how long after that the hydrant catches. `near` is how far from its frame it takes hold of him. */
export const PASS = { in: 0.15, up: 0.34, down: 0.8, hop: 46, lit: 0.5, near: 13 };
/** How near the blade or a shot has to come to a power cell's middle. */
export const CELL = 14;
/** The sword, in the air: when each of its three cuts begins and when the last one is over (seconds), and how far past his
 *  middle it cuts. It never touches his flight: what the sling promised still holds. */
export const SWORD = { cuts: [0.035, 0.155, 0.28], end: 0.42, reach: 62 };
/** The ways he has of doing it: another drawing and another arc for each cut (anim.ts, view.ts), the same three moments and the same
 *  reach, so which one comes up never decides anything. */
export const STYLES = 4;
/** The ones that don't show the shotgun on his back. */
const PLAIN = [0, 2];
/** And one more for each thing he hangs from: off a wall he leans out over nothing, under a ceiling he goes round his own arm. */
export const HUNG = { wall: 4, ceil: 5 };
/** Hanging, the blade goes round a point this far out from the wall, or down from the ceiling, for that's where he is. */
const OUT = { wall: 16, ceil: 26 };
/** A swing on the ground lifts him this fast, and he comes down as the last cut ends. His point is at his feet there and his
 *  middle this far above it; on the way up he tucks his legs, by this share of the way. */
const HOP = { up: 346, mid: 27, tuck: 0.4 };
/** On a chain: how heavy he swings, how far under the grip's eye his paws are and under them his middle, how wide he keeps
 *  it going and the least he starts with (radians), how near he has to fly, how much of the swing goes with him, and how
 *  long before that chain can have him back. */
export const SWING = { g: 1100, paws: 21, body: 34, wide: 0.82, least: 0.5, reach: 40, gives: 0.85, off: 0.4, /** and how far up it he may fly into it: he slides down to the grip (in his own play he went through it and wondered) */ up: 110 };
/** Half of a rolling fireball. */
export const BLAZE = 13;
/** Electrodes: how long a round takes, and its shares: biting, quiet, and crackling before it bites again. */
const VOLT = { round: 3.6, on: 0.29, warn: 0.77 };
/** An armoured cooker: how long it walks, warns, stands with its spikes out and keeps its lid shut, and how soon a weight on it sets it off. */
export const COOK = { walk: 2.4, warn: 1, out: 0.9, shut: 0.6, fuse: 0.3 };
/** Ice on a wall (Marcos, 31 Dec: "he starts to slip and gotta move before he falls of vertical platform, also land above it, because at the
 *  bottom starts to slip soon after he lands"): his claws hold for a moment, longer the higher up it he landed; then he slides, faster
 *  and faster, till he's off its foot, with his roll and his second jump still to come. */
export const ICE = { foot: 0.14, head: 0.55, pull: 260, most: 230, away: 46 };
/** Lava ("a raising lava, so player has to be fast"): it starts under the floor, and only once he has slung. It never lets him get far
 *  ahead: over `far` it hurries, up to `most` times as fast. Right under him it has mercy. What it touches it throws, `up` this
 *  fast, with his roll and his second jump back: a burn costs him a biscuit, not the way he has come. */
export const LAVA = { under: 26, toes: 6, near: 90, mercy: 0.7, far: 300, more: 150, most: 3, up: 900, /** and there it stops, that far under the next floor's foot */ stop: 24 };
/** A door's guards: how long they laugh at a wrong shot. */
const LAUGH = 1;

export type Grip = "floor" | "ceil" | "left" | "right" | "chain";
/** The rest of a way, and what takes him at its end. */
type Hold = { pts: [number, number][]; on: Grip | null; hurts: boolean; soft: boolean; lip: Lip | null; port?: number };
export type Fly = { x: number; y: number; vx: number; vy: number; dart: number; /** how long he has flown */ air: number; /** spring walls so far */ banks: number; /** the chain he has just let go of, or -1 */ off: number };
export type Flight = "arc" | "dart";
/** A ledge's corner: its top, and the way he climbs. */
export type Lip = { x: number; y: number; way: number };
/** How he came by a ledge: up its side, from under its corner, or falling past it. */
export type How = "side" | "under" | "past";
export type Hurt = "spikes" | "saw" | "coil" | "mine" | "turret" | "plasma" | "toast" | "drone" | "toaster" | "fire" | "zap" | "vac" | "cook" | "spines" | "beam" | "lava";
type Hit = { on: Grip; i: number; soft: boolean; lip: Lip | null; past?: boolean; /** the port that takes him */ port?: number; /** the spring wall it was */ spring?: number; /** the guard he came down on */ ride?: number };
export type Ev =
  | { t: "sling"; from: Grip; power: number; /** from where and which way, and whether he was still climbing */ x: number; y: number; dx: number; dy: number; hang: boolean } | { t: "land"; on: Grip; speed: number } | { t: "shot"; x: number; y: number; dx: number; dy: number; reach: number; air: boolean; gun: Gun; /** what it hit */ hits: number }
  | { t: "leap"; power: number; /** from where and which way */ x: number; y: number; dx: number; dy: number }
  | { t: "catch"; lip: Lip; quick: boolean; how: How } | { t: "up" } | { t: "teeter" }
  | { t: "roll"; /** 0 is up */ dir: number; air: boolean } | { t: "skid" } | { t: "through"; i: number; x: number; y: number } | { t: "caught"; i: number } | { t: "bump"; on: Grip; speed: number } | { t: "spring"; i: number; n: number; x: number; y: number; speed: number } | { t: "dry" } | { t: "reload" } | { t: "crate"; i: number; dx: number; dy: number } | { t: "boom"; x: number; y: number } | { t: "hurt" | "dead"; by: Hurt }
  | { t: "back" } | { t: "hatch"; i: number } | { t: "bolt"; i: number } | { t: "fizz"; x: number; y: number } | { t: "turret"; i: number; dead: boolean }
  | { t: "foe"; i: number; dx: number; dy: number } | { t: "charge"; i: number } | { t: "toast"; i: number } | { t: "bone"; i: number } | { t: "won" }
  | { t: "grab"; i: number } | { t: "swap" } | { t: "zap"; i: number } | { t: "hiss" | "spines" | "clang"; i: number } | { t: "step"; i: number }
  | { t: "slash"; /** what he holds, if anything */ on: Grip | null; /** which of his ways: one of `STYLES`, or of `HUNG` */ style: number } | { t: "alight" } | { t: "cut"; n: number } | { t: "strike"; x: number; y: number; /** a guard's oven only rings */ dull: boolean }
  | { t: "door"; i: number; k: number; what: "hit" | "laugh" | "open"; dx: number; dy: number }
  | { t: "room"; i: number } | { t: "port"; /** it takes him */ i: number } | { t: "shut" | "open"; i: number } | { t: "cell"; i: number; on: boolean; /** by whom: his doing, or it woke up */ dx: number; dy: number }
  | { t: "gun"; i: number; kind: Gun; old: Gun } | { t: "arm"; kind: Gun; old: Gun } | { t: "nothing" } | { t: "scope"; on: boolean } | { t: "ray"; x: number; y: number; tx: number; ty: number; hits: number }
  | { t: "slip" } | { t: "off"; /** the wall he slid off, and where */ on: Grip; x: number; y: number } | { t: "rumble"; i: number } | { t: "burn"; x: number; y: number; /** it cost him a biscuit */ hurt: boolean }
  | { t: "trap"; i: number; first: boolean } | { t: "clear"; i: number } | { t: "live"; i: number };

const over = (s: Solid, x: number, y: number) => x + R > s.x && x - R < s.x + s.w && y + R > s.y && y - R < s.y + s.h;
const NORMAL: Record<Grip, [number, number]> = { floor: [0, 1], ceil: [0, -1], left: [1, 0], right: [-1, 0], chain: [0, 0] };
/** How high his middle hangs from a ledge with that top, caught at that height; with his chest over it he never drops. */
const hangs = (y: number, top: number) => top - y < 10 ? y : Math.max(top - 34, Math.min(top - 24, y));
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
/** Where a door's guards stand, left to right. */
export const GUARD = (k: number) => WALL + ((W - WALL * 2) * (k + 0.5)) / 3;

export class Sim {
  t = 0;
  dog = { x: 180, y: R, vx: 0, vy: 0, dart: 0, on: "floor" as Grip | null, hold: 0, face: 1, hearts: HEARTS, /** the gun in his paws, the newest he owns (he keeps them all), what is left in this one and in each of the others, and what is left of taking a new one */ gun: 0 as Gun, have: 0 as Gun, shells: 0, mag: [...AMMO], taking: 0, safe: 0, stun: 0, down: 0, air: 0, banks: 0, sinceShot: 9,
    /** What's left of a roll, which way, the flight under it, and whether this flight has had its one. */
    roll: 0, way: 1, under: 0, rolled: false, /** and its second jump */ second: false,
    /** Is it one up? The highest this flight has been, and the beam he has just gone through. */
    soars: false, peak: 0, past: -1, /** what's left of the moment a beam holds him before it burns; -1 is none */ caught: -1,
    /** How long the sword has been out (-1 is away), the cut it's on, and how often he drew it on this flight. */
    sword: -1, cut: 0, style: -1, drawn: 0,
    /** Drawn on the ground? How high the swing has lifted him off it (`y` has it in), and how fast. He still belongs to the ground. */
    hop: false, lift: 0, rise: 0,
    /** What's left of a climb onto a ledge, its corner, and where he caught it. */
    haul: 0, lip: null as Lip | null, fx: 0, fy: 0,
    /** What's left of a fight for his balance, the side of the drop, and the edge itself. */
    teeter: 0, tilt: 1, brink: null as number | null,
    /** The port he's going through, and for how long. And how much longer nothing can hurt him: on his way up a ledge, and just after. */
    port: -1, pass: 0, easy: 0,
    /** The chain he holds, the one he has just let go of, and the guard he stands on; -1 is none. How far he still is from where it wants him. */
    chain: -1, off: -1, ride: -1, sx: 0, sy: 0,
    /** The ice he hangs on (-1 is none), how much longer his claws hold, and how fast he slides. */
    ice: -1, claws: 0, slide: 0 };
  aim: { on: boolean; dx: number; dy: number; power: number } = { on: false, dx: 0, dy: 1, power: 0 };
  /** The sniper's scope: whether he looks through it, and the point it's on. */
  scope = { on: false, x: 0, y: 0 };
  flight: Flight = "arc";
  /** Only the carpet holds him; the bench can let him hold on anywhere. */
  bare = false;
  crates: boolean[]; mines: boolean[]; turrets: { hp: number; wait: number; hit: number }[];
  bolts: { kind: "plasma" | "toast"; x: number; y: number; vx: number; vy: number; dead: boolean }[] = [];
  /** A guard's mood: about its round, winding up, going at him, or getting over it. */
  foes: { x: number; y: number; vx: number; vy: number; dir: number; mood: "round" | "ready" | "go" | "rest"; t: number; dead: boolean }[];
  bones: boolean[];
  /** Every chain's angle from straight down, to the right, and its speed. */
  chains: { th: number; om: number }[];
  /** A door: which shot it waits for, who has had it, how long they still laugh, and whether it's open. */
  doors: { next: number; hit: boolean[]; laugh: number; open: boolean }[];
  /** Which kind of swap block is there now, and the blocks he was inside of as they came: they let him out first. */
  phase: 0 | 1 = 0;
  private inside: number[] = [];
  /** What this cut has already been through. */
  private slit = new Set<string>();
  /** The room he's in: the highest one he has stood in. What's under it is shut. */
  room = 0;
  /** Which guns still lie there; how long each power cell stays dead (0 is lit); which ports are shut; how long a beam is still quiet
   *  after he went through it; and how long until the hydrant of the port he came through catches. */
  guns: boolean[]; cells: number[]; gates: boolean[]; quiet: number[]; lit = 0;
  /** An ambush: running, how long, over for good, and how often it has caught him. */
  traps: { on: boolean; t: number; over: boolean; times: number }[];
  /** Each room's lava, if it has any: how long since it was woken (-1 is asleep), how high it stands and how fast it comes. */
  tides: ({ t: number; y: number; v: number } | null)[];
  /** The room each guard and each turret belongs to. */
  private readonly foeIn: number[]; private readonly turretIn: number[];
  at = -1; // the last port he came through, and the hydrant on it
  won = false;
  /** Where he comes into a room nothing sees him until he slings or shoots: a checkpoint is never an ambush. */
  calm = true;
  ev: Ev[] = [];
  private near: number[] = [];
  private nearY = 1e9;
  /** A tap in the middle of a roll: the sword comes out of the end of it. */
  private wants = false;
  /** The ways of swinging still to come before they're shuffled again, the next one last. */
  deck: number[] = [];
  private queued: { dx: number; dy: number; power: number; for: number } | null = null;

  constructor(readonly L: Level) {
    this.crates = L.crates.map(() => true);
    this.mines = L.mines.map(() => true);
    this.turrets = L.turrets.map((_, i) => ({ hp: 2, wait: 1.2 + (i % 2) * 0.8, hit: 0 }));
    this.foes = L.foes.map((_, i) => this.foe(i));
    this.bones = L.bones.map(() => true);
    this.chains = L.chains.map(() => ({ th: 0, om: 0 }));
    this.doors = L.doors.map(() => this.door());
    this.guns = L.guns.map(() => true);
    this.cells = L.cells.map(() => 0);
    this.quiet = L.beams.map(() => 0);
    this.traps = L.traps.map(() => ({ on: false, t: 0, over: false, times: 0 }));
    this.tides = L.rooms.map((_, i) => this.tide(i));
    const within = (y: number) => L.rooms.findIndex((q) => y >= q.from - 1 && y < q.to);
    this.foeIn = L.foes.map((f) => within(f.y)); this.turretIn = L.turrets.map((u) => within(u.y));
    this.gates = L.gates.map((_, i) => this.bars(i));
    this.dog.x = L.rooms[0].x;
    this.dog.hold = this.under();
  }
  private foe(i: number) { const f = this.L.foes[i]; return { x: f.x, y: f.y, vx: 0, vy: 0, dir: i % 2 ? -1 : 1, mood: "round" as "round" | "ready" | "go" | "rest", t: (i * 0.7) % 2, /** one of an ambush isn't there yet */ dead: f.from !== undefined }; }

  private tide(i: number) { const q = this.L.rooms[i]; return q.lava ? { t: -1, y: q.from - LAVA.under, v: 0 } : null; }
  /** The lava of the room he's in; and of the one he has just left, for as long as the port takes. */
  private rises(dt: number) {
    const d = this.dog;
    for (let i = Math.max(0, this.room - 1); i <= this.room; i++) {
      const s = this.tides[i], q = this.L.rooms[i];
      if (!s || !q.lava) continue;
      if (s.t < 0) { if (i !== this.room || this.calm || d.port >= 0) continue; s.t = 0; this.ev.push({ t: "rumble", i }); }
      if ((s.t += dt) < q.lava.wait) continue;
      const gap = Math.min(d.y, q.to) - s.y, k = gap > LAVA.far ? Math.min(LAVA.most, 1 + (gap - LAVA.far) / LAVA.more) : gap < LAVA.near ? LAVA.mercy : 1;
      s.v += (q.lava.speed * k - s.v) * Math.min(1, dt * 3);
      s.y = Math.min(q.to - PORT.tall - LAVA.stop, s.y + s.v * dt);
    }
  }
  /** Is that point of him in it? */
  private drowns(y: number) { const s = this.tides[this.room]; return !!s && s.t >= 0 && y - R + LAVA.toes < s.y; }
  /** It has him by the feet: up he goes. */
  private scald() {
    const d = this.dog, y = this.tides[this.room]!.y, was = d.hearts;
    this.hurt("lava", d.x, y, 0, 1);
    this.ev.push({ t: "burn", x: d.x, y, hurt: d.hearts < was });
    if (d.down) { d.vy = LAVA.up * 0.55; return; }
    // while the last one still smarts it costs him nothing, but it throws him all the same
    Object.assign(d, { on: null, hold: -1, chain: -1, ride: -1, dart: 0, y: Math.max(d.y, y + R - LAVA.toes), vy: LAVA.up, air: 0, roll: 0, soars: false, rolled: false, second: false, caught: -1, past: -1, sword: -1, drawn: 0, hop: false, lift: 0, rise: 0, haul: 0, teeter: 0, brink: null, stun: 0.12, ice: -1 });
    if (Math.abs(d.vx) < 60) d.vx = 0;
  }

  private door() { return { next: 0, hit: [false, false, false], laugh: 0, open: false }; }

  /** Is that port to be shut? Behind him always; before him while something feeds it, or while an ambush runs. */
  private bars(i: number) {
    const g = this.L.gates[i];
    return i <= this.at || this.traps[i].on || g.cells.some((c) => this.cells[c] === 0) || g.turrets.some((u) => this.turrets[u].hp > 0);
  }
  /** What the tower itself does as he goes: the rooms, their ports, their cells and their ambushes. */
  private house(dt: number) {
    const d = this.dog, L = this.L, foot = d.y - d.lift - R;
    this.quiet.forEach((q, i) => { if (q > 0 && (this.quiet[i] = Math.max(0, q - dt)) === 0 && this.beamAt(i) === 1) this.ev.push({ t: "live", i }); });
    if (this.lit > 0 && (this.lit -= dt) <= 0) { this.lit = 0; d.hearts = HEARTS; this.ev.push({ t: "hatch", i: this.at }); if (L.hatches[this.at].end) { this.won = true; this.ev.push({ t: "won" }); } }
    this.cells.forEach((c, i) => { if (c > 0 && c < Infinity && (this.cells[i] = Math.max(0, c - dt)) === 0) this.ev.push({ t: "cell", i, on: true, dx: 0, dy: 0 }); });
    const trap = L.traps[this.room], s = this.traps[this.room];
    if (trap && !s.over) {
      if (!s.on && d.on && !d.haul && foot > trap.y - 1) {
        s.on = true; s.t = 0;
        this.ev.push({ t: "trap", i: this.room, first: !s.times });
        // the first time one touch is enough: what he learns here is where he wakes up
        if (!s.times++) d.hearts = 1;
      }
      if (s.on) {
        const wave = s.times > 1 ? trap.again : trap.first, was = s.t;
        s.t += dt;
        for (const i of wave) { const w = trap.wait.get(i)!; if (was < w && s.t >= w) { const f = L.foes[i]; this.foes[i] = { ...this.foe(i), x: f.from!, dir: f.from! < W / 2 ? 1 : -1, t: 0, dead: false }; } }
        if (wave.every((i) => s.t > trap.wait.get(i)! && this.foes[i].dead)) { s.on = false; s.over = true; this.ev.push({ t: "clear", i: this.room }); }
      }
    }
    for (let i = Math.max(0, this.room - 1); i <= this.room && i < this.gates.length; i++) {
      const shut = this.bars(i);
      if (shut === this.gates[i]) continue;
      this.gates[i] = shut; this.ev.push({ t: shut ? "shut" : "open", i });
    }
    // a gun lies there: he takes it, and what he had goes into his coat
    d.taking = Math.max(0, d.taking - dt);
    L.guns.forEach((g, i) => {
      if (!this.guns[i] || d.on !== "floor" || d.haul > 0 || d.roll > 0 || Math.hypot(g.x - d.x, g.y - d.y) > TAKE) return;
      this.guns[i] = false;
      // in the middle of a swing he comes down first
      d.y -= d.lift;
      this.ev.push({ t: "gun", i, kind: g.kind, old: d.gun });
      d.mag[d.gun] = d.shells;
      Object.assign(d, { gun: g.kind, have: Math.max(d.have, g.kind), shells: AMMO[g.kind], taking: SWAP_TIME, teeter: 0, brink: null, sword: -1, hop: false, lift: 0, rise: 0 });
      this.drop();
    });
  }
  /** A port has him: into its mouth, up through it in a ball, out on top, and down on his feet beside it. */
  private passing(dt: number) {
    const d = this.dog, i = d.port, g = this.L.gates[i], was = d.pass, t = (d.pass += dt), ease = (k: number) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
    const mouth = g.top - PORT.tall - 6, out = g.top + R, x = d.x, y = d.y;
    if (t < PASS.in) { const k = t / PASS.in, u = 1 - (1 - k) ** 2; d.x = d.fx + (g.x - d.fx) * ease(k * 1.15); d.y = d.fy + (mouth - d.fy) * u; }
    else if (t < PASS.up) { const k = (t - PASS.in) / (PASS.up - PASS.in); d.x = g.x; d.y = mouth + (out - mouth) * k; }
    else { const k = Math.min(1, (t - PASS.up) / (PASS.down - PASS.up)); d.x = g.x + g.side * PORT.land * (1 - (1 - k) ** 1.5); d.y = out + 0.01 + PASS.hop * 4 * k * (1 - k); }
    d.vx = (d.x - x) / dt; d.vy = (d.y - y) / dt;
    // once he's out of it, it's shut
    if (was < PASS.up && t >= PASS.up) {
      this.at = i;
      this.phase = 0; this.inside = [];
      if (this.room < this.L.rooms.length - 1) { this.room = i + 1; this.ev.push({ t: "room", i: this.room }); }
    }
    if (t < PASS.down) return;
    Object.assign(d, { port: -1, pass: 0, on: "floor", x: g.x + g.side * PORT.land, y: out + 0.01, vx: 0, vy: 0, air: 0, face: g.side });
    d.hold = this.under(); this.calm = true; this.lit = PASS.lit;
    this.ev.push({ t: "land", on: "floor", speed: 520 });
    if (this.queued) { const q = this.queued; this.queued = null; this.sling(q.dx, q.dy, q.power); }
  }
  /** Is he at the port of his room, and is it open? The floor over him is as thick as its frame, so he comes from below: near is enough. */
  private mouth(x: number, y: number): number {
    const i = this.room, g = this.L.gates[i];
    return g && !this.gates[i] && !this.won && y < g.top - R && y > g.top - PORT.tall - R - PASS.near && Math.abs(x - g.x) < PORT.wide / 2 + R + PASS.near ? i : -1;
  }
  /** A ball: whatever moves or burns goes past him. Thorns and mines don't care. */
  ball() { return this.dog.roll > ROLL.time * (this.dog.on ? SKID : OPEN); }

  /** The boxes near a height: a climb asks this hundreds of times a frame. */
  private around(y: number): number[] {
    if (Math.abs(y - this.nearY) > 60) {
      this.nearY = y;
      this.near = [];
      this.L.solids.forEach((s, i) => { if (s.y < y + 160 && s.y + s.h > y - 160) this.near.push(i); });
    }
    return this.near;
  }
  private live(i: number) {
    const s = this.L.solids[i];
    if (s.door !== undefined) return !this.doors[s.door].open;
    if (s.swap !== undefined) return s.swap === this.phase && !this.inside.includes(i);
    return s.crate < 0 || this.crates[s.crate];
  }
  touch(x: number, y: number): number { for (const i of this.around(y)) if (this.live(i) && over(this.L.solids[i], x, y)) return i; return -1; }
  private under() { const d = this.dog, n = d.on ? NORMAL[d.on] : [0, 1]; return this.touch(d.x - n[0], d.y - n[1]); }

  /** Is there carpet where he touches? A floor always holds: he stands on it. */
  soft(on: Grip, i: number, x: number, y: number): boolean {
    if (this.bare || on === "floor") return true;
    const p = on === "ceil" ? x : y;
    for (const c of this.L.carpets) if (c.on === on && c.solids.includes(i)) { const from = on === "ceil" ? c.x : c.y; if (p > from - 9 && p < from + c.len + 9) return true; }
    return false;
  }
  /** The ice that has him there, or -1: where there's anything else to hold on to, he holds on to that. */
  private frost(on: Grip, y: number) {
    let ice = -1;
    if (on === "left" || on === "right") for (const [i, c] of this.L.carpets.entries()) if (c.on === on && c.solids.includes(this.dog.hold) && y > c.y - 9 && y < c.y + c.len + 9) { if (!c.ice) return -1; ice = i; }
    return ice;
  }
  /** His claws in the ice: they hold, they slip, and at its foot there's nothing left to hold. */
  private slips(dt: number) {
    const d = this.dog, c = this.L.carpets[d.ice];
    if (d.claws > 0) { if ((d.claws -= dt) <= 0) { d.claws = 0; this.ev.push({ t: "slip" }); } return; }
    d.slide = Math.min(ICE.most, d.slide + ICE.pull * dt);
    d.y -= d.slide * dt;
    const i = this.touch(d.x, d.y);
    if (i >= 0) {
      // down onto a slab: he stands on it
      const s = this.L.solids[i], speed = d.slide;
      Object.assign(d, { on: "floor", hold: i, y: s.y + s.h + R + 0.01, vx: 0, vy: 0, ice: -1, slide: 0, sword: -1 });
      this.settle(); this.ev.push({ t: "land", on: "floor", speed });
    } else if (d.y < c.y - 9) {
      const on = d.on!;
      Object.assign(d, { on: null, hold: -1, vx: NORMAL[on][0] * ICE.away, vy: -d.slide, air: 0, dart: 0, ice: -1, slide: 0, sword: -1, peak: d.y });
      this.ev.push({ t: "off", on, x: d.x, y: d.y });
    }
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
    const soar = f === this.dog && this.dog.soars && this.dog.rolled, by = soar ? REACH.soaring : REACH.by, reach = soar ? REACH.bare : REACH.rug;
    for (const i of this.around(f.y)) {
      const s = this.L.solids[i], way = f.x < s.x ? 1 : -1, gap = (way > 0 ? s.x - f.x : f.x - s.x - s.w) - R, up = s.y + s.h - f.y;
      if (gap < 0 || gap > by || up < 2 || up > reach || f.vx * way < -60 || !this.live(i)) continue;
      const lip = this.ledge(i, way, f.y, reach);
      if (lip) return [i, lip];
    }
    return null;
  }
  /** The spring wall he touches there, or -1. */
  private springs(on: Grip, i: number, y: number) { return this.L.springs.findIndex((s) => s.solid === i && s.on === on && y > s.y - 6 && y < s.y + s.len + 6); }
  /** Where his paws go on a chain: along it, that far under the grip's eye. */
  hook(i: number, more = SWING.paws): [number, number] { const c = this.L.chains[i], q = this.chains[i], l = c.len + more; return [c.x + Math.sin(q.th) * l, c.y - Math.cos(q.th) * l]; }
  /** The chain within his reach there, or -1. */
  private chain(f: Fly) {
    for (let i = 0; i < this.L.chains.length; i++) {
      const c = this.L.chains[i];
      if (Math.abs(c.y - c.len - f.y) > 160 || (f.off === i && f.air < SWING.off)) continue;
      const q = this.chains[i], ux = Math.sin(q.th), uy = -Math.cos(q.th), a = Math.max(30, c.len - SWING.up), b = c.len + SWING.paws + SWING.body, along = clamp((f.x - c.x) * ux + (f.y - c.y) * uy, a, b);
      if (Math.hypot(c.x + ux * along - f.x, c.y + uy * along - f.y) < SWING.reach) return i;
    }
    return -1;
  }
  /** One moment of flight. What it meets, if it meets something, and whether that holds him; bare metal throws him off. */
  fly(f: Fly, dt: number): Hit | null {
    f.air += dt;
    if (f.dart > 0) f.dart -= Math.hypot(f.vx, f.vy) * dt;
    else f.vy = Math.max(FALL, f.vy - G * (Math.abs(f.vy) < HANG.v ? HANG.k : 1) * dt);
    let on: Grip | null = null, hit = -1;
    const link = this.L.chains.length ? this.chain(f) : -1;
    if (link >= 0) return { on: "chain", i: link, soft: true, lip: null };
    const was = f.y - R;
    f.x += f.vx * dt;
    // out of every box he's in, not only the first: two of them side by side are never quite as high
    let i: number;
    const port = this.mouth(f.x, f.y);
    if (port >= 0) return { on: "ceil", i: this.L.gates[port].solid, soft: true, lip: null, port };
    for (let k = 0; k < 4 && (i = this.touch(f.x, f.y)) >= 0; k++) {
      const s = this.L.solids[i];
      if (f.vx > 0) { f.x = s.x - R - 0.01; on = "right"; } else { f.x = s.x + s.w + R + 0.01; on = "left"; }
      hit = i;
    }
    f.y += f.vy * dt;
    const door = this.mouth(f.x, f.y);
    if (door >= 0) return { on: "ceil", i: this.L.gates[door].solid, soft: true, lip: null, port: door };
    for (let k = 0; k < 4 && (i = this.touch(f.x, f.y)) >= 0; k++) {
      const s = this.L.solids[i];
      if (f.vy > 0) { f.y = s.y - R - 0.01; on = "ceil"; } else { f.y = s.y + s.h + R + 0.01; on = "floor"; }
      hit = i;
    }
    // an armoured back is a floor, while its spikes are in
    if (!on && f.vy < 0) for (let k = 0; k < this.foes.length; k++) {
      if (this.L.foes[k].kind !== "cook" || this.foes[k].dead || this.foes[k].mood === "go" || Math.abs(this.foes[k].x - f.x) > 25) continue;
      const top = this.foes[k].y + this.lid(k);
      if (was >= top - 5 && f.y - R <= top) { f.y = top + R + 0.01; return { on: "floor", i: -1, soft: true, lip: null, ride: k }; }
    }
    // coming down beside a wall he takes hold of it: a sling straight up the wall climbs it
    if (!on && f.dart <= 0 && f.vy < 0) {
      const l = this.touch(f.x - 7, f.y), r = l < 0 ? this.touch(f.x + 7, f.y) : -1;
      const to = l >= 0 ? this.L.solids[l].x + this.L.solids[l].w + R + 0.01 : r >= 0 ? this.L.solids[r].x - R - 0.01 : 0, side = l >= 0 ? "left" : "right", at = Math.max(l, r);
      // up against it there has to be room for him
      if (at >= 0 && this.soft(side, at, f.x, f.y) && this.touch(to, f.y) < 0) { f.x = to; on = side; hit = at; }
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

  /** The edge he can aim down past: on that side of him, near enough, with room for him beside it. Straight down, either will do. */
  private sill(dx: number, dy: number): { way: number; edge: number; x: number } | null {
    const d = this.dog, foot = d.y - d.lift - R;
    if (d.on !== "floor" || d.hold < 0 || d.haul > 0 || d.roll > 0 || dy > -0.2) return null;
    const one = dx < 0 ? -1 : 1;
    for (const w of Math.abs(dx) < 0.35 ? [one, -one] : [one]) {
      let x = d.x, slack = R, edge: number | null = null;
      for (let k = 0; k < 6; k++) {
        const i = this.around(d.y).find((q) => { const s = this.L.solids[q]; return (q === d.hold || this.live(q)) && Math.abs(s.y + s.h - foot) < 1.5 && x > s.x - slack && x < s.x + s.w + slack; });
        if (i === undefined) break;
        const s = this.L.solids[i]; edge = w > 0 ? s.x + s.w : s.x; x = edge + w * 3; slack = 0;
      }
      if (edge === null || (edge - d.x) * w > SILL.near) continue;
      for (const far of [SILL.clear, R + 0.5]) { const to = edge + w * far; if (this.touch(to, foot + R) < 0 && this.touch(to, foot - R) < 0) return { way: w, edge, x: to }; }
    }
    return null;
  }
  /** Where a sling starts: halfway up a ledge, one that goes over it starts from its top; aimed down off an edge, beside it. */
  private stance(dx: number, dy: number): { x: number; y: number; on: Grip | null } {
    const d = this.dog, l = d.lip;
    if (d.haul > 0 && l) {
      if (dx * l.way > 0.1) return { x: l.x + l.way * STEP, y: l.y + R + 0.01, on: "floor" };
      // with his belly over it already he goes back off its side, never out through the other end
      if (this.touch(d.x, d.y) >= 0) return { x: l.x - l.way * (R + 0.01), y: d.y, on: d.on };
    }
    const s = this.sill(dx, dy);
    return s ? { x: s.x, y: d.y, on: null } : d;
  }
  /** The way he would go from here; it always leaves the surface he holds, never into it. */
  leave(dx: number, dy: number): [number, number] | null {
    const s = this.sill(dx, dy);
    // steep enough, and a little the wrong way: straight down along the side
    if (s) return dx * s.way >= 0.02 ? [dx, dy] : [s.way * 0.02, -Math.sqrt(1 - 0.0004)];
    const g = this.stance(dx, dy).on;
    if (!g || g === "chain") return [dx, dy];
    const [nx, ny] = NORMAL[g], n = dx * nx + dy * ny;
    if (n < -0.45) return null;
    if (n >= 0.09) return [dx, dy];
    const tx = dx - n * nx, ty = dy - n * ny, l = Math.hypot(tx, ty) || 1, k = Math.sqrt(1 - 0.09 * 0.09);
    return [(tx / l) * k + nx * 0.09, (ty / l) * k + ny * 0.09];
  }
  start(dx: number, dy: number, power: number): Fly {
    // in the air it's his second jump
    if (!this.dog.on && this.stance(dx, dy) === this.dog) { const v = AGAIN.min + (AGAIN.max - AGAIN.min) * power, d = this.dog; return { x: d.x, y: d.y, vx: dx * v, vy: dy * v, air: 0, banks: 0, off: d.off, dart: 0 }; }
    // off a chain he takes the swing along
    const dart = this.flight === "dart", at = this.stance(dx, dy), c = at.on === "chain" ? SWING.gives : 0, d = this.dog;
    const v = dart ? DART.speed : SPEED.min + (SPEED.max - SPEED.min) * power;
    return { x: at.x, y: at.y, vx: dx * v + d.vx * c, vy: dy * v + d.vy * c, air: 0, banks: 0, off: d.on === "chain" ? d.chain : -1, dart: dart ? DART.reach * (0.35 + 0.65 * power) : 0 };
  }
  /** What the sling promises: points along the way, where it ends, and whether something hurts on it. Off a spring wall only a
   *  short way more, as a pool table's guide does (`bank` is where he touches it): the rest is for him to measure. Bare metal
   *  ends it too, but he drops from there: `then` is the way on to whatever takes him. */
  path(dx: number, dy: number, power: number) {
    // a sling swaps the blocks, so what it promises is the way through the others
    const { phase, inside } = this;
    this.turn();
    const p = this.trace(dx, dy, power);
    this.phase = phase; this.inside = inside;
    return p;
  }
  /** The other blocks' turn. */
  private turn() {
    if (!this.L.swaps.length) return;
    this.phase = this.phase ? 0 : 1;
    this.inside = this.L.swaps.filter((q) => q.kind === this.phase && Math.abs(q.y - this.dog.y) < 60 && over(this.L.solids[q.solid], this.dog.x, this.dog.y)).map((q) => q.solid);
  }
  /** On plain ground the blocks go back to how the room had them. So they stand the same way for every try from there, and a jump that
   *  went wrong never leaves them the wrong way round. */
  private settle() {
    const d = this.dog;
    if (!this.phase || (d.hold >= 0 && this.L.solids[d.hold].swap !== undefined)) return;
    this.turn();
    if (this.L.swaps.some((q) => Math.abs(q.y - d.y) < 700)) this.ev.push({ t: "swap" });
  }
  private trace(dx: number, dy: number, power: number): { pts: [number, number][]; on: Grip | null; hurts: boolean; soft: boolean; lip?: Lip | null; bank?: [number, number]; then?: Hold; /** the port that takes him at the end of it */ port?: number } | null {
    const d = this.leave(dx, dy);
    if (!d || (!this.dog.on && this.dog.second)) return null;
    const f = this.start(d[0], d[1], power), pts: [number, number][] = [];
    let run = 0, bank: [number, number] | undefined, more = 0;
    for (let k = 0; k < 420; k++) {
      const px = f.x, py = f.y, hit = this.fly(f, 1 / 240);
      if (this.still(f.x, f.y) || this.L.beams.some((b, i) => b.phase === null && !this.quiet[i] && this.burns(i, f.x, f.y))) return { pts: [...pts, [f.x, f.y]], on: null, hurts: true, soft: false, bank };
      run += Math.hypot(f.x - px, f.y - py);
      if (run > 15) { run -= 15; pts.push([f.x, f.y]); }
      if (bank && (more += Math.hypot(f.x - px, f.y - py)) > GUIDE) return { pts, on: null, hurts: false, soft: false, bank };
      if (hit?.spring !== undefined) { if (bank) return { pts, on: null, hurts: false, soft: false, bank }; bank = [f.x, f.y]; run = 0; pts.push(bank); continue; }
      if (hit?.port !== undefined) return { pts: [...pts, [f.x, f.y]], on: null, hurts: false, soft: true, bank, port: hit.port };
      if (hit) return { pts: [...pts, [f.x, f.y]], on: hit.on, hurts: false, soft: hit.soft, lip: hit.lip, bank, then: hit.soft || bank ? undefined : this.drops(f) };
    }
    return { pts, on: null, hurts: false, soft: false };
  }
  /** From bare metal down to where he stops, if that's soon and he's sure of it: a cushion on the way, and he isn't. */
  private drops(f: Fly): Hold | undefined {
    const pts: [number, number][] = [];
    let run = 0, bumps = 0;
    for (let k = 0; k < 420; k++) {
      const px = f.x, py = f.y, hit = this.fly(f, 1 / 240);
      if (this.still(f.x, f.y) || this.L.beams.some((b, i) => b.phase === null && !this.quiet[i] && this.burns(i, f.x, f.y))) return { pts: [...pts, [f.x, f.y]], on: null, hurts: true, soft: false, lip: null };
      if ((run += Math.hypot(f.x - px, f.y - py)) > 15) { run -= 15; pts.push([f.x, f.y]); }
      if (hit?.spring !== undefined || (hit && !hit.soft && ++bumps > 2)) return undefined;
      if (hit?.soft) return { pts: [...pts, [f.x, f.y]], on: hit.port === undefined ? hit.on : null, hurts: false, soft: true, lip: hit.lip, port: hit.port };
    }
    return undefined;
  }
  /** Something that never moves and hurts: the path can know it. */
  private still(x: number, y: number): boolean {
    const r = R - 5;
    if (this.drowns(y)) return true;
    for (const s of this.L.spikes) if (x + r > s.x && x - r < s.x + s.w && y + r > s.y && y - r < s.y + s.h) return true;
    for (let i = 0; i < this.mines.length; i++) { const m = this.L.mines[i]; if (this.mines[i] && Math.hypot(m.x - x, m.y - y) < m.r + r) return true; }
    return false;
  }
  /** A beam: 0 quiet, 0.3 crackling, 1 live. */
  beamAt(i: number, t = this.t): number { const p = this.L.beams[i].phase, q = this.quiet[i]; if (q > 0) return q < 0.45 ? 0.3 : 0; if (p === null) return 1; const c = (t / BEAM.round + p) % 1; return c < BEAM.on ? 1 : c > BEAM.warn ? 0.3 : 0; }
  /** Is he in the way of it there? */
  private burns(i: number, x: number, y: number) {
    const b = this.L.beams[i], l = Math.hypot(b.tx - b.x, b.ty - b.y) || 1, ux = (b.tx - b.x) / l, uy = (b.ty - b.y) / l, k = clamp((x - b.x) * ux + (y - b.y) * uy, 0, l);
    return Math.hypot(b.x + ux * k - x, b.y + uy * k - y) < BEAM.half + R - 5;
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

  /** Where a rolling fireball is: along the outline of its platform, rounding the corners. Half sunk into the edge it burns on. */
  fireAt(i: number, t = this.t): [number, number] {
    const q = this.L.fires[i], r = BLAZE - 2, bend = (Math.PI / 2) * r, sides = [q.w, q.h, q.w, q.h], all = 2 * (q.w + q.h) + 4 * bend;
    let s = ((((t / q.lap) * q.way + q.phase) % 1) + 1) % 1 * all;
    // clockwise from the top left corner: along the top, down the right side, back along the foot, up the left one
    const at = [[q.x, q.y + q.h], [q.x + q.w, q.y + q.h], [q.x + q.w, q.y], [q.x, q.y]], way = [[1, 0], [0, -1], [-1, 0], [0, 1]], out = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    for (let k = 0; k < 4; k++) {
      if (s < sides[k]) return [at[k][0] + way[k][0] * s + out[k][0] * r, at[k][1] + way[k][1] * s + out[k][1] * r];
      s -= sides[k];
      if (s < bend) { const a = s / r, c = at[(k + 1) % 4]; return [c[0] + (out[k][0] * Math.cos(a) + way[k][0] * Math.sin(a)) * r, c[1] + (out[k][1] * Math.cos(a) + way[k][1] * Math.sin(a)) * r]; }
      s -= bend;
    }
    return [at[0][0], at[0][1] + r];
  }
  /** Electrodes: 0 quiet, 0.3 crackling, 1 on. */
  zapAt(i: number, t = this.t): number { const c = (t / VOLT.round + this.L.zaps[i].phase) % 1; return c < VOLT.on ? 1 : c > VOLT.warn ? 0.3 : 0; }
  /** How a cooker stands: its drawing, and how high its lid is over its feet. */
  pot(i: number): { f: number; top: number } {
    const f = this.foes[i], on = this.dog.on === "floor" && this.dog.ride === i, w = COOK.warn;
    if (f.mood === "ready") return f.t < w * 0.5 ? { f: 2, top: 32 } : { f: 3, top: 39 };
    if (f.mood === "go") return { f: 4, top: 43 };
    // the spikes go back in the way they came
    if (f.mood === "rest") return f.t < 0.07 ? { f: 3, top: 39 } : f.t < 0.14 ? { f: 2, top: 32 } : { f: 5, top: 30 };
    if (on) return { f: 6, top: 28 };
    return Math.floor(this.t / 0.24 + i) % 2 ? { f: 1, top: 35 } : { f: 0, top: 39 };
  }
  private lid(i: number) { return this.pot(i).top; }

  setAim(dx: number, dy: number, len: number) {
    const a = this.aim;
    if (this.scope.on) return;
    a.power = clamp((len - PULL.min) / (PULL.full - PULL.min), 0, 1);
    if (len >= PULL.min) { a.on = true; a.dx = dx; a.dy = dy; this.dog.sword = -1; this.wants = false; if (!this.dog.roll && Math.abs(dx) > 0.05 && !(this.dog.on === "left" || this.dog.on === "right")) this.dog.face = dx > 0 ? 1 : -1; const s = this.sill(dx, dy); if (s) this.dog.face = s.way; }
    else a.on = false;
  }
  release() {
    const a = this.aim, d = this.dog;
    // with the scope up there's nothing to let go of: he only puts it away
    if (this.scope.on) return this.drop();
    if (a.on && !d.down) {
      if (d.on) this.sling(a.dx, a.dy, a.power);
      else if (d.port < 0 && this.leaps(a.dx, a.dy, a.power)) { /* off again, in the air */ }
      // let go on his way through a port, it waits till he's out and on his feet
      else this.queued = { dx: a.dx, dy: a.dy, power: a.power, for: d.port < 0 ? 0.14 : 2 };
    }
    a.on = false;
  }
  drop() { this.aim.on = false; if (this.scope.on) { this.scope.on = false; this.ev.push({ t: "scope", on: false }); } }
  /** The scope on that point: he turns to it. */
  look(x: number, y: number) {
    const s = this.scope, d = this.dog, a = this.aim, l = Math.hypot(x - d.x, y - d.y) || 1;
    if (!s.on) return;
    s.x = clamp(x, WALL, W - WALL); s.y = y; a.dx = (x - d.x) / l; a.dy = (y - d.y) / l;
    if (Math.abs(a.dx) > 0.05 && d.on !== "left" && d.on !== "right") d.face = a.dx > 0 ? 1 : -1;
  }
  /** What the scope would take from here: the nearest thing to its cross. */
  marked() { const s = this.scope; return s.on ? this.nearest(s.x, s.y) : null; }
  /** A slide rolls him that way, a little: as often as he likes on the floor, once a flight in the air. To a side, or up (0), and
   *  then `lean` says how far the slide leaned. Up off the floor is a leap in a ball, and that flight's roll. */
  roll(way: number, lean = 0): boolean {
    const d = this.dog, up = way === 0;
    if (d.down || d.port >= 0 || d.stun > 0 || this.won || d.roll > ROLL.time * 0.35 || (d.on ? d.on !== "floor" || d.ride >= 0 || d.haul > 0 : d.rolled)) return false;
    const air = !d.on;
    if (air && !up) {
      // about to take hold of a wall or a ceiling: the slide is the next sling, pulled early. Not if something burns before that
      const f: Fly = { x: d.x, y: d.y, vx: d.vx, vy: d.vy, dart: d.dart, air: d.air, banks: d.banks, off: d.off };
      for (let i = 0; i < 17; i++) { const hit = this.fly(f, 1 / 120); if (this.L.beams.some((_, q) => this.beamAt(q) === 1 && this.burns(q, f.x, f.y))) break; if (hit?.soft) { if (hit.on !== "floor") return false; break; } }
      d.under = d.vx * way > 0 ? d.vx : 0;
      d.vy = Math.max(d.vy, -260);
    }
    if (up) {
      d.under = clamp(lean, -1, 1) * ROLL.lean;
      d.vy = !air ? Math.sqrt(2 * G * ROLL.up) : d.vy > 0 ? Math.hypot(d.vy, Math.sqrt(2 * G * ROLL.again)) : Math.sqrt(2 * G * clamp(d.peak - d.y + ROLL.again, 0, ROLL.again + ROLL.late));
      if (!air) Object.assign(d, { on: null, hold: -1, off: -1, air: 0, banks: 0, hop: false, lift: 0, rise: 0 });
    }
    if (!d.on) { d.rolled = true; d.dart = 0; }
    const face = up ? (Math.abs(lean) > 0.12 ? Math.sign(lean) : d.face) : way;
    Object.assign(d, { roll: ROLL.time, soars: up, past: -1, caught: -1, way: face, face, teeter: 0, brink: null, sword: -1, taking: 0 });
    this.drop(); this.wants = false;
    this.queued = null;
    this.ev.push({ t: "roll", dir: way, air });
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
    const d = this.dog, peeks = this.aim.on && !!this.sill(this.aim.dx, this.aim.dy);
    // he only took a step towards it: he stays where that got him
    if (!peeks && !d.teeter && (d.brink! - d.x) * d.tilt > 13) { d.brink = null; return; }
    const to = d.brink! - d.tilt * (peeks || d.teeter > RELIEF * 0.8 ? SILL.toes : 13), x = d.x + (to - d.x) * (1 - Math.exp(-(d.teeter > RELIEF ? 24 : peeks ? 18 : 9) * dt));
    d.teeter = this.aim.on ? 0 : Math.max(0, d.teeter - dt);
    if (this.touch(x, d.y) < 0) { d.x = x; const i = this.under(); if (i >= 0) d.hold = i; }
    if (!peeks && !d.teeter && Math.abs(to - d.x) < 0.5) d.brink = null;
  }
  /** One moment of climbing onto a ledge: his weight drops onto his paws, then he goes up and over. */
  private climb(dt: number) {
    const d = this.dog, l = d.lip!, ease = (a: number, b: number, p: number) => { const k = clamp((p - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
    d.haul = Math.max(0, d.haul - dt); d.easy = EASY;
    const p = 1 - d.haul / HAUL, hang = hangs(d.fy, l.y), side = l.x - l.way * (R + 0.01), up = ease(0.51, 0.88, p);
    d.x = d.fx + (side - d.fx) * ease(0, 0.12, p) + (l.x + l.way * STEP - side) * ease(OVER, 0.96, p);
    d.y = (d.fy + (hang - d.fy) * ease(0, 0.2, p)) * (1 - up) + (l.y + R + 0.01) * up;
    if (d.haul) return;
    this.top();
    const q = this.queued;
    if (q) { this.queued = null; this.sling(q.dx, q.dy, q.power); }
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
    // up, he goes where the slide went
    if (d.soars && !d.on) { d.vx = d.under; return; }
    if (!d.on) { d.vx = clamp(d.under + d.way * ((ROLL.air * 2) / ROLL.time) * k, -SPEED.max, SPEED.max); return; }
    const x = d.x + d.way * ((ROLL.ground * 2) / ROLL.time) * k * dt;
    // an edge stops him short, arms out
    if (this.touch(x, d.y) < 0 && !this.stands(x, d.y - R)) { d.roll = 0; this.balance(d.way); return; }
    if (this.touch(x, d.y) >= 0) d.roll = Math.min(d.roll, ROLL.time * SKID);
    else { d.x = x; d.hold = this.under(); }
    if (was > ROLL.time * SKID && d.roll <= ROLL.time * SKID) this.ev.push({ t: "skid" });
  }
  /** One moment on a chain: it swings under his weight, and he keeps it going, so there's always another front of the swing to leave from. */
  private swing(dt: number) {
    const d = this.dog, c = this.L.chains[d.chain], q = this.chains[d.chain], l = c.len + SWING.paws + SWING.body, k = SWING.g / l;
    const high = Math.acos(clamp(Math.cos(q.th) - (q.om * q.om) / (2 * k), -1, 1));
    // as wide as the shaft lets him, so a long one doesn't knock him from wall to wall
    const wide = Math.min(SWING.wide, Math.max(0.24, Math.asin(clamp((Math.min(c.x - WALL, W - WALL - c.x) - R - 6) / l, 0, 1))));
    q.om += (-k * Math.sin(q.th) + q.om * clamp((wide - high) * 2.2, -2, 1.2)) * dt;
    const was = q.th;
    q.th += q.om * dt;
    let [x, y] = this.hook(d.chain, SWING.paws + SWING.body);
    if (this.touch(x, y) >= 0) { q.th = was; q.om *= -0.6; [x, y] = this.hook(d.chain, SWING.paws + SWING.body); }
    // from where he flew in to where it holds him: in a few frames, never in one
    const near = Math.exp(-22 * dt); d.sx *= near; d.sy *= near;
    d.x = x + d.sx; d.y = y + d.sy;
    d.vx = q.om * l * Math.cos(q.th); d.vy = q.om * l * Math.sin(q.th);
  }
  /** On an armoured back: he goes where it goes, up as it swells. */
  private rides(dt: number) {
    const d = this.dog, f = this.foes[d.ride];
    if (f.dead) { Object.assign(d, { on: null, ride: -1, hold: -1, vx: 0, vy: 0, air: 0 }); return; }
    d.y += (f.y + this.lid(d.ride) + R - d.y) * (1 - Math.exp(-30 * dt));
  }
  /** The guard of a door his shot would meet there: only the one nearest to its line. */
  mark(dx: number, dy: number): [door: number, k: number] | null {
    const d = this.dog;
    const reach = d.gun === 2 ? LONG.reach : SHOT.reach;
    let best: [number, number] | null = null, off = d.gun === 2 ? 0.09 : SHOT.spread + 0.12;
    this.L.doors.forEach((o, i) => {
      if (this.doors[i].open || Math.abs(o.y - d.y) > reach + 30) return;
      for (let k = 0; k < 3; k++) {
        const ex = GUARD(k) - d.x, ey = o.y - d.y, l = Math.hypot(ex, ey) || 1, a = Math.acos(clamp((ex * dx + ey * dy) / l, -1, 1));
        if (l < reach + 26 && a < Math.max(off, d.gun === 2 && !best ? Math.atan2(24, l) : 0) && this.ray(d.x, d.y, ex / l, ey / l, l, -2 - i) >= l - 2) { off = a; best = [i, k]; }
      }
    });
    return best;
  }
  private sling(dx: number, dy: number, power: number) {
    // the blocks have their turn first, as in what the aim showed him
    const d = this.dog, { phase, inside } = this, stays = () => { this.phase = phase; this.inside = inside; };
    this.turn();
    const go = this.leave(dx, dy);
    if (!go || !d.on || d.stun > 0) return stays();
    const f = this.start(go[0], go[1], power);
    this.ev.push({ t: "sling", from: d.on, power, x: f.x, y: f.y, dx, dy, hang: d.haul > 0 });
    this.calm = false;
    if (this.L.swaps.length) this.ev.push({ t: "swap" });
    Object.assign(d, f, { on: null, hold: -1, chain: -1, ride: -1, air: 0, roll: 0, caught: -1, past: -1, rolled: false, second: false, sword: -1, drawn: 0, hop: false, lift: 0, rise: 0, haul: 0, easy: 0, teeter: 0, brink: null, taking: 0 });
    if (Math.abs(d.vx) > 20) d.face = d.vx > 0 ? 1 : -1;
  }

  /** Again, in the air. False if this flight has had it, or if he's about to have hold of something: from there it's a whole sling. */
  private leaps(dx: number, dy: number, power: number): boolean {
    const d = this.dog;
    if (d.second || d.stun > 0 || d.caught >= 0) return false;
    const n: Fly = { x: d.x, y: d.y, vx: d.vx, vy: d.vy, dart: d.dart, air: d.air, banks: d.banks, off: d.off };
    for (let t = 0; t < AGAIN.soon; t += 1 / 120) { const hit = this.fly(n, 1 / 120); if (this.still(n.x, n.y)) break; if (hit) { if (hit.soft) return false; break; } }
    this.turn();
    const f = this.start(dx, dy, power);
    this.ev.push({ t: "leap", power, x: d.x, y: d.y, dx, dy });
    if (this.L.swaps.length) this.ev.push({ t: "swap" });
    this.calm = false; this.queued = null;
    Object.assign(d, f, { roll: 0, soars: false, second: true, sword: -1, drawn: 0, taking: 0, peak: d.y });
    if (Math.abs(d.vx) > 20) d.face = d.vx > 0 ? 1 : -1;
    return true;
  }

  private ray(x: number, y: number, dx: number, dy: number, reach: number, but = -1): number {
    let best = reach;
    this.L.solids.forEach((s, i) => {
      if (!this.live(i) || (but >= 0 && s.crate === but) || (but < -1 && s.door === -2 - but)) return;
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
  /** Everything a shot can hit: where, how big, what it's part of (a ray doesn't count that), and what happens then. */
  private *targets(): Generator<{ x: number; y: number; r: number; but: number; hit: (dx: number, dy: number, through: boolean) => boolean }> {
    const L = this.L;
    for (let i = 0; i < L.crates.length; i++) if (this.crates[i]) yield { x: L.crates[i].x, y: L.crates[i].y, r: 24, but: i, hit: (dx, dy) => { this.breakCrate(i, dx, dy); return true; } };
    for (let i = 0; i < L.mines.length; i++) if (this.mines[i]) yield { x: L.mines[i].x, y: L.mines[i].y, r: L.mines[i].r, but: -1, hit: () => { this.boom(i); return true; } };
    for (let i = 0; i < L.turrets.length; i++) {
      const s = this.turrets[i];
      if (s.hp > 0) yield { x: L.turrets[i].x, y: L.turrets[i].y, r: 24, but: -1, hit: () => { s.hp = this.dog.gun > 1 ? 0 : s.hp - 1; s.hit = 0.2; s.wait = Math.max(s.wait, 1.1); this.ev.push({ t: "turret", i, dead: s.hp <= 0 }); return true; } };
    }
    for (let i = 0; i < this.foes.length; i++) {
      const f = this.foes[i];
      if (!f.dead) yield { x: f.x, y: this.middle(i), r: 22, but: -1, hit: (dx, dy, through) => {
        // a shut lid only rings
        if (L.foes[i].kind === "cook" && f.mood !== "go" && !through) { this.ev.push({ t: "clang", i }); if (f.mood === "round") { f.mood = "rest"; f.t = 0.15; } return false; }
        f.dead = true;
        this.ev.push({ t: "foe", i, dx, dy });
        return true;
      } };
    }
    for (let i = 0; i < L.cells.length; i++) if (!this.cells[i]) yield { x: L.cells[i].x, y: L.cells[i].y, r: CELL, but: -1, hit: (dx, dy) => {
      // glass this thick: from across the room a load of shot only rattles on it
      const c = L.cells[i];
      if (this.dog.gun === 1 && Math.hypot(c.x - this.dog.x, c.y - this.dog.y) > NEAR) { this.ev.push({ t: "strike", x: c.x, y: c.y, dull: true }); return false; }
      this.cut(i, dx, dy); return true;
    } };
  }
  /** A power cell goes dark. */
  private cut(i: number, dx: number, dy: number) { this.cells[i] = this.L.cells[i].back || Infinity; this.ev.push({ t: "cell", i, on: false, dx, dy }); }
  /** A door's guard is hit: is it that one's turn? The ones with as many lamps go together. */
  private guards(i: number, k: number, dx: number, dy: number): boolean {
    const o = this.doors[i], right = this.L.doors[i].order[k] - 1 <= o.next;
    if (o.hit[k]) return false;
    if (right) { o.hit[k] = true; o.next++; o.laugh = 0; if (o.next === 3) o.open = true; } else { o.hit.fill(false); o.next = 0; o.laugh = LAUGH; }
    this.ev.push({ t: "door", i, k, what: o.open ? "open" : right ? "hit" : "laugh", dx, dy });
    return true;
  }
  /** What's nearest to that point, walls or not. */
  private nearest(x: number, y: number) {
    let best: { x: number; y: number; hit: (dx: number, dy: number, through: boolean) => boolean } | null = null, near = 1e9;
    const see = (tx: number, ty: number, r: number, hit: (dx: number, dy: number, through: boolean) => boolean) => { const l = Math.hypot(tx - x, ty - y); if (l < SCOPE.near + r * 0.5 && l < near) { near = l; best = { x: tx, y: ty, hit }; } };
    for (const q of this.targets()) see(q.x, q.y, q.r, q.hit);
    this.L.doors.forEach((o, i) => { if (!this.doors[i].open) for (let k = 0; k < 3; k++) if (!this.doors[i].hit[k]) see(GUARD(k), o.y, 26, (dx, dy) => this.guards(i, k, dx, dy)); });
    return best as { x: number; y: number; hit: (dx: number, dy: number, through: boolean) => boolean } | null;
  }
  /** What a shot that way would meet: where it starts, everything it can hit, and for the musket the first of it and how far it goes. */
  private sights(dx: number, dy: number) {
    const d = this.dog, far = d.gun === 2 ? LONG : SHOT, sill = this.sill(dx, dy), ox = sill ? sill.edge + sill.way * 4 : d.x, oy = d.y;
    const sees = (tx: number, ty: number, r: number, but = -1) => {
      const ex = tx - ox, ey = ty - oy, l = Math.hypot(ex, ey);
      if (l > far.reach + r) return false;
      if (l > r + 14 && Math.acos(clamp((ex * dx + ey * dy) / l, -1, 1)) > far.spread + Math.atan2(r, l) * 0.8) return false;
      return this.ray(ox, oy, ex / l, ey / l, l, but) >= l - r - 6;
    };
    const guard = this.mark(dx, dy), hit = [...this.targets()].filter((q) => sees(q.x, q.y, q.r, q.but)), wall = guard ? Math.hypot(GUARD(guard[1]) - ox, this.L.doors[guard[0]].y - oy) : 1e9;
    const near = d.gun === 2 ? hit.map((q) => ({ q, l: Math.hypot(q.x - ox, q.y - oy) })).sort((m, n) => m.l - n.l)[0] : undefined, first = near && near.l < wall ? near.q : null;
    return { far, ox, oy, sees, hit, guard, first, reach: Math.min(this.ray(ox, oy, dx, dy, far.reach), first ? near!.l : 1e9) };
  }
  /** The end of the musket's line, for the light on it, and whether something is there to be hit. */
  sight(): { x: number; y: number; on: boolean } {
    const { dx, dy } = this.aim, s = this.sights(dx, dy), at = s.first ?? (s.guard ? { x: GUARD(s.guard[1]), y: this.L.doors[s.guard[0]].y } : null);
    return at ? { x: at.x, y: at.y, on: true } : { x: s.ox + dx * s.reach, y: s.oy + dy * s.reach, on: false };
  }
  /** Another of his guns into his paws, wherever he is. What was left in the last one stays in it. */
  arm(kind: Gun): boolean {
    const d = this.dog;
    if (!kind || kind === d.gun || kind > d.have || d.down || this.won) return false;
    this.drop();
    this.ev.push({ t: "arm", kind, old: d.gun });
    d.mag[d.gun] = d.shells;
    Object.assign(d, { gun: kind, shells: d.mag[kind], taking: 0 });
    return true;
  }
  /** Fires where he is about to sling. Off the ground it throws him the other way. With the sniper the first tap puts his eye to
   *  the scope (`x`, `y` is where it opens) and the next one fires. */
  shoot(x0 = 0, y0 = 0) {
    const d = this.dog, a = this.aim;
    if (!a.on || d.down || d.port >= 0 || d.stun > 0) return;
    if (!d.gun) { this.ev.push({ t: "nothing" }); return; }
    if (!d.shells) { this.ev.push({ t: "dry" }); return; }
    if (d.gun === 3 && !this.scope.on) { this.scope.on = true; this.look(x0, y0); this.ev.push({ t: "scope", on: true }); return; }
    if (d.haul > 0) this.top();
    // it takes both his paws: he lets go of the chain
    if (d.on === "chain") Object.assign(d, { on: null, off: d.chain, chain: -1, hold: -1, air: 0, rolled: false, second: false });
    d.shells--;
    d.sinceShot = d.taking = 0;
    d.sword = -1;
    this.calm = false;
    if (d.gun === 3) return this.snipe();
    const { dx, dy } = a, { far, ox, oy, sees, hit, guard, first, reach } = this.sights(dx, dy);
    const shot = { t: "shot" as const, x: ox + dx * 20, y: oy + dy * 20, dx, dy, reach, air: !d.on, gun: d.gun, hits: 0 };
    this.ev.push(shot);
    // one round of the musket: the first thing in its way, and it stops there
    if (d.gun === 2 && first) shot.hits += +first.hit(dx, dy, false);
    else {
      if (d.gun !== 2) for (const q of hit) shot.hits += +q.hit(dx, dy, false);
      if (guard) shot.hits += +this.guards(...guard, dx, dy);
    }
    // his shot also clears what flies at him
    for (const b of this.bolts) if (sees(b.x, b.y, 8)) b.dead = true;
    d.roll = 0;
    if (d.on) return;
    if (d.gun === 2) { d.vx -= dx * far.kick; d.vy -= dy * far.kick; return; }
    this.kicks(dx, dy, far.kick);
  }
  /** In the air a shot throws him the other way. */
  private kicks(dx: number, dy: number, by: number) {
    const d = this.dog;
    d.vx = d.vx * 0.25 - dx * by;
    d.vy = Math.max(d.vy, 0) * 0.25 - dy * by;
    d.dart = 0;
    d.air = 0;
  }
  /** Anti-matter: through every wall on the way, and only what the cross is on is gone. */
  private snipe() {
    const d = this.dog, s = this.scope, at = this.nearest(s.x, s.y), tx = at?.x ?? s.x, ty = at?.y ?? s.y, l = Math.hypot(tx - d.x, ty - d.y) || 1, dx = (tx - d.x) / l, dy = (ty - d.y) / l;
    const ray = { t: "ray" as const, x: d.x + dx * 30, y: d.y + dy * 30, tx, ty, hits: 0 };
    this.ev.push(ray);
    if (at) ray.hits += +at.hit(dx, dy, true);
    this.drop();
    d.roll = 0;
    if (!d.on) this.kicks(dx, dy, SCOPE.kick);
  }
  /** A tap: he draws his sword and cuts three times. In the air twice a flight, and again whenever it hit something;
   *  on the ground as often as he likes, and it lifts him a little; from a wall or a ceiling too, holding on with the other paw.
   *  A chain takes both. False if nothing will come of it. */
  slash(): boolean {
    const d = this.dog;
    if (d.on === "chain" || d.haul > 0 || d.port >= 0 || d.down || d.stun > 0 || this.won || d.sword >= 0 || d.drawn > 1) return false;
    if (d.roll > 0) return (this.wants = true);
    Object.assign(d, { sword: 0, cut: 0, hop: !!d.on, drawn: d.on ? 0 : d.drawn + 1, taking: 0 });
    if (d.on === "floor") d.rise = HOP.up;
    this.wants = this.calm = false;
    const hung = !!d.on && d.on !== "floor";
    if (d.gun !== 1) this.deck = this.deck.filter((k) => PLAIN.includes(k));
    if (!hung && !this.deck.length) {
      // all of them in some order, then all of them in another, and never the same one twice in a row
      const last = d.style;
      this.deck = d.gun === 1 ? Array.from({ length: STYLES }, (_, i) => i) : [...PLAIN];
      for (let i = this.deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]]; }
      if (this.deck[this.deck.length - 1] === last) this.deck.unshift(this.deck.pop()!);
    }
    d.style = hung ? (d.on === "ceil" ? HUNG.ceil : HUNG.wall) : this.deck.pop()!;
    this.ev.push({ t: "slash", on: d.on, style: d.style });
    return true;
  }
  /** How far his middle is above his point: with the sword out on the ground he stands on it, and tucks his legs as he goes up. */
  over(lift: number) { return HOP.mid - HOP.tuck * lift; }
  stood() { return this.dog.on === "floor" && this.dog.sword >= 0 ? this.over(this.dog.lift) : 0; }
  /** What the blade goes round: his middle, or, hanging, the middle of him out there, unless something stands in the way. */
  hub(): [number, number] {
    const d = this.dog;
    if (!d.on || d.on === "floor" || d.on === "chain") return [d.x, d.y + this.stood()];
    const [ex, ey, far] = d.on === "ceil" ? [0, -1, OUT.ceil] : [d.on === "left" ? 1 : -1, 0, OUT.wall], l = Math.max(0, Math.min(far, this.ray(d.x, d.y, ex, ey, far + R) - R));
    return [d.x + ex * l, d.y + ey * l];
  }
  /** One moment of that little hop. Under a low ceiling, or spikes, it's lower. */
  private hops(dt: number) {
    const d = this.dog, to = d.lift + d.rise * dt;
    d.rise -= G * dt;
    if (to <= 0) { d.lift = d.rise = 0; this.ev.push({ t: "alight" }); return; }
    if (d.rise > 0 && (this.touch(d.x, d.y + to) >= 0 || this.still(d.x, d.y + to))) d.rise = 0;
    else d.lift = to;
    d.y += d.lift;
  }
  /** One moment with the sword out. */
  private fence(dt: number) {
    const d = this.dog;
    d.sword += dt;
    if (d.cut < SWORD.cuts.length && d.sword >= SWORD.cuts[d.cut]) { d.cut++; this.slit.clear(); this.ev.push({ t: "cut", n: d.cut }); }
    if (d.cut) this.slice();
    if (d.sword > SWORD.end) d.sword = -1;
  }
  /** Everything the blade can get at from here, each thing once a cut: guards, boxes, turrets, mines and what flies at him. */
  private slice() {
    const d = this.dog, [mx, my] = this.hub(), box = d.on && d.hold >= 0 ? this.L.solids[d.hold].crate : -1;
    const meets = (key: string, x: number, y: number, r: number, but = -1): [number, number] | null => {
      const ex = x - mx, ey = y - my, l = Math.hypot(ex, ey) || 1;
      if (l > SWORD.reach + r || this.slit.has(key) || this.ray(mx, my, ex / l, ey / l, l, but) < l - r - 6) return null;
      this.slit.add(key);
      return [ex / l, ey / l];
    };
    const hit = (x: number, y: number) => { d.drawn = 0; this.ev.push({ t: "strike", x, y, dull: false }); };
    // never the box he stands on, or hangs from
    this.L.crates.forEach((c, i) => { const w = i !== box && this.crates[i] && meets(`c${i}`, c.x, c.y, 24, i); if (w) { hit(c.x, c.y); this.breakCrate(i, ...w); } });
    // at the blade's full length a mine goes off too far away to hurt him
    this.L.mines.forEach((m, i) => { if (this.mines[i] && meets(`m${i}`, m.x, m.y, m.r)) { hit(m.x, m.y); this.boom(i); } });
    this.L.turrets.forEach((u, i) => {
      const s = this.turrets[i];
      if (s.hp > 0 && meets(`t${i}`, u.x, u.y, 22)) { hit(u.x, u.y); s.hp--; s.hit = 0.2; s.wait = Math.max(s.wait, 1.1); this.ev.push({ t: "turret", i, dead: s.hp <= 0 }); }
    });
    this.foes.forEach((f, i) => {
      const y = this.middle(i), w = !f.dead && meets(`f${i}`, f.x, y, 22);
      if (!w) return;
      // a shut lid only rings
      if (this.L.foes[i].kind === "cook" && f.mood !== "go") { this.ev.push({ t: "clang", i }, { t: "strike", x: f.x, y: y + 12, dull: true }); if (f.mood === "round") { f.mood = "rest"; f.t = 0.15; } return; }
      f.dead = true;
      hit(f.x, y);
      this.ev.push({ t: "foe", i, dx: w[0], dy: w[1] });
    });
    this.L.cells.forEach((c, i) => { const w = !this.cells[i] && meets(`p${i}`, c.x, c.y, CELL); if (w) { hit(c.x, c.y); this.cut(i, ...w); } });
    // a door's guards wait for the gun, in their order
    this.L.doors.forEach((o, i) => { if (!this.doors[i].open) for (let k = 0; k < 3; k++) if (meets(`d${i}${k}`, GUARD(k), o.y, 26, -2 - i)) this.ev.push({ t: "strike", x: GUARD(k), y: o.y, dull: true }); });
    for (const b of this.bolts) if (!b.dead && meets(`b${b.x}`, b.x, b.y, 8)) { b.dead = true; hit(b.x, b.y); }
  }
  /** A guard's middle: a toaster is kept by its feet. */
  middle(i: number) { return this.foes[i].y + ({ drone: 0, toaster: 21, vac: 16, cook: 20 })[this.L.foes[i].kind]; }
  private breakCrate(i: number, dx: number, dy: number) {
    this.crates[i] = false; this.ev.push({ t: "crate", i, dx, dy });
    // what stood on it comes down with it: no box hangs in the air
    const a = this.L.solids[this.L.crates[i].solids[0]];
    this.L.crates.forEach((c, k) => { const b = this.L.solids[c.solids[0]]; if (this.crates[k] && Math.abs(b.y - a.y - a.h) < 3 && b.x < a.x + a.w && b.x + b.w > a.x) this.breakCrate(k, dx, dy); });
  }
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
    if (d.safe > 0 || d.easy > 0 || d.port >= 0 || d.down || this.won || (this.ball() && by !== "spikes" && by !== "mine" && by !== "lava")) return;
    this.drop();
    d.hearts--;
    d.safe = 1.3;
    d.stun = 0.3;
    // halfway over a ledge he's knocked back off its side, never through it
    if (d.haul > 0 && d.lip && this.touch(d.x, d.y) >= 0) { d.x = d.lip.x - d.lip.way * (R + 0.01); if (nx) nx = -d.lip.way * Math.abs(nx); else fx = d.lip.x + d.lip.way * R; }
    if (!nx && !ny) { const l = Math.hypot(d.x - fx, d.y - fy) || 1; nx = (d.x - fx) / l; ny = (d.y - fy) / l; }
    Object.assign(d, { on: null, hold: -1, off: d.on === "chain" ? d.chain : -1, chain: -1, ride: -1, dart: 0, vx: nx * 360, vy: ny * 260 + 260, air: 0, roll: 0, caught: -1, past: -1, sword: -1, hop: false, lift: 0, rise: 0, haul: 0, easy: 0, teeter: 0, brink: null, taking: 0 });
    this.queued = null; this.wants = false;
    if (d.hearts <= 0) { d.down = 0.0001; this.ev.push({ t: "dead", by }); } else this.ev.push({ t: "hurt", by });
  }
  /** Back where he came into the room, with everything in it as it was. */
  revive() {
    const q = this.L.rooms[this.room];
    this.place(q.x, q.from, q.gun, this.room);
    this.ev.push({ t: "back" });
  }
  /** On his feet there, with everything over it as it was. */
  private place(x: number, y: number, gun: Gun, room: number) {
    const L = this.L;
    // he comes back with the gun he had in his paws, if he owned it by then
    const held = Math.min(this.dog.gun, gun) || gun;
    Object.assign(this.dog, { x, y: y + R + 0.01, vx: 0, vy: 0, dart: 0, on: "floor", hearts: HEARTS, gun: held, have: gun, shells: AMMO[held], mag: [...AMMO], taking: 0, safe: 0.8, stun: 0, down: 0, air: 0, chain: -1, off: -1, ride: -1, roll: 0, caught: -1, past: -1, rolled: false, second: false, sword: -1, drawn: 0, hop: false, lift: 0, rise: 0, haul: 0, port: -1, pass: 0, easy: 0, teeter: 0, brink: null, ice: -1, claws: 0, slide: 0 });
    this.nearY = 1e9; this.wants = false; this.aim.on = this.scope.on = false;
    this.room = room; this.at = room - 1; this.lit = 0; this.quiet.fill(0);
    L.crates.forEach((c, i) => { if (c.y > y) this.crates[i] = true; });
    L.mines.forEach((m, i) => { if (m.y > y) this.mines[i] = true; });
    L.turrets.forEach((u, i) => { if (u.y > y) this.turrets[i] = { hp: 2, wait: 1.4, hit: 0 }; });
    L.foes.forEach((f, i) => { if (f.y >= y - 60) this.foes[i] = this.foe(i); });
    L.bones.forEach((b, i) => { if (b.y > y) this.bones[i] = true; });
    L.chains.forEach((c, i) => { if (c.y > y) this.chains[i] = { th: 0, om: 0 }; });
    L.doors.forEach((o, i) => { if (o.y > y) this.doors[i] = this.door(); });
    L.guns.forEach((g, i) => { if (g.y > y) this.guns[i] = true; });
    L.cells.forEach((c, i) => { if (c.y > y) this.cells[i] = 0; });
    this.traps.forEach((s, i) => { if (i >= room) { s.on = s.over = false; s.t = 0; } });
    this.tides = L.rooms.map((_, i) => this.tide(i));
    this.gates = L.gates.map((_, i) => this.bars(i));
    this.phase = 0; this.inside = [];
    this.bolts = [];
    this.calm = true;
    this.dog.hold = this.under();
    this.queued = null;
  }
  /** Into a room, for the bench: as he'd come into it. */
  enter(i: number) {
    const q = this.L.rooms[i];
    this.won = false; this.dog.gun = 0;
    this.place(q.x, q.from, q.gun, i);
    this.ev.push({ t: "back" });
  }

  step(dt: number) {
    const d = this.dog, L = this.L;
    this.t += dt;
    d.safe = Math.max(0, d.safe - dt);
    d.stun = Math.max(0, d.stun - dt);
    d.sinceShot += dt;
    if (this.queued && d.port < 0 && (this.queued.for -= dt) <= 0) this.queued = null;
    if (this.inside.length) this.inside = this.inside.filter((i) => over(L.solids[i], d.x, d.y));
    this.chains.forEach((q, i) => { if (i !== d.chain && (q.om || q.th)) { q.om += (-(SWING.g / (L.chains[i].len + SWING.paws)) * Math.sin(q.th) - q.om * 1.6) * dt; q.th += q.om * dt; } });
    for (const o of this.doors) o.laugh = Math.max(0, o.laugh - dt);
    // down: nothing holds him any more, he falls out of the picture
    if (d.down) { d.down += dt; d.vy -= G * dt; d.x += d.vx * dt; d.y += d.vy * dt; return; }
    this.house(dt);
    this.rises(dt);
    if (d.port >= 0) return this.passing(dt);
    d.easy = Math.max(0, d.easy - dt);

    // the ground's own business is done where his feet were, then the hop puts him back up
    d.y -= d.lift;
    if (d.caught >= 0) d.caught -= dt;
    if (d.roll > 0) this.rolling(dt);
    if (d.haul > 0) this.climb(dt);
    const sill = this.aim.on ? this.sill(this.aim.dx, this.aim.dy) : null;
    if (sill) { d.brink = sill.edge; d.tilt = sill.way; }
    if (d.brink !== null && d.on === "floor") this.steady(dt);
    d.peak = d.on ? d.y : Math.max(d.peak, d.y);
    if (d.on) {
      d.air = 0; d.rolled = d.second = false; d.drawn = 0;
      if (!d.hop) d.sword = -1;
      if (d.on === "chain") this.swing(dt);
      else if (d.ride >= 0) this.rides(dt);
      else if (d.ice >= 0 && !d.haul && (d.on === "left" || d.on === "right")) this.slips(dt);
      else if (d.hold < 0 || !this.live(d.hold)) { d.hold = this.under(); if (d.hold < 0) { d.on = null; d.vx = d.vy = 0; d.haul = d.teeter = 0; d.brink = null; } }
      if (d.shells < AMMO[d.gun] && d.sinceShot > RELOAD[d.gun]) { d.shells = AMMO[d.gun]; this.ev.push({ t: "reload" }); }
      for (let k = 1; k <= d.have; k++) if (d.sinceShot > RELOAD[k]) d.mag[k] = AMMO[k];
      if (d.on === "floor" && (d.lift || d.rise)) this.hops(dt);
      // what he stood on is gone: he goes on from where he is
      else if (d.lift || d.rise) { d.y += d.lift; Object.assign(d, { vy: d.rise, hop: false, lift: 0, rise: 0 }); }
    } else if (d.caught < 0) {
      const speed = Math.hypot(d.vx, d.vy), hit = this.fly(d, dt);
      if (hit?.port !== undefined) {
        Object.assign(d, { port: hit.port, pass: 0, fx: d.x, fy: d.y, dart: 0, roll: 0, caught: -1, past: -1, sword: -1, hop: false, face: this.L.gates[hit.port].side });
        this.wants = false; this.bolts = []; this.ev.push({ t: "port", i: hit.port });
        return;
      }
      if (hit?.on === "chain" && d.stun > 0.12) { d.off = hit.i; d.air = 0; }
      // coming down in the middle of a roll, he rolls on along the ground
      if (hit && (hit.on !== "floor" || d.soars)) d.roll = 0;
      // a cushion gives him the sword back: it's a new flight
      if (hit?.spring !== undefined) { d.drawn = 0; d.face = hit.on === "left" ? 1 : -1; this.ev.push({ t: "spring", i: hit.spring, n: d.banks, x: d.x, y: d.y, speed }); }
      else if (hit && !hit.soft) { if (speed > 160) this.ev.push({ t: "bump", on: hit.on, speed }); }
      else if (hit?.on === "chain") {
        if (!(d.stun > 0.12)) {
          const q = this.chains[hit.i], l = L.chains[hit.i].len + SWING.paws + SWING.body, k = Math.sqrt(SWING.g / l), om = (d.vx * Math.cos(q.th) + d.vy * Math.sin(q.th)) / l, face = Math.sign(d.vx) || d.face, [x, y] = this.hook(hit.i, SWING.paws + SWING.body);
          // his flight goes into the swing: at least a little, never over the top
          q.om = (Math.sign(om) || face) * clamp(Math.abs(om) * 0.8, SWING.least * k, 1.05 * k);
          Object.assign(d, { on: "chain", chain: hit.i, hold: -1, dart: 0, roll: 0, face, sx: d.x - x, sy: d.y - y });
          this.ev.push({ t: "grab", i: hit.i }); this.settle();
          if (this.queued) { const u = this.queued; this.queued = null; this.sling(u.dx, u.dy, u.power); }
        }
      } else if (hit && !(d.stun > 0.12)) {
        const way = Math.sign(d.vx) || d.face;
        // from under a corner or past it, it's the side he hangs from
        d.on = hit.lip ? (hit.lip.way > 0 ? "right" : "left") : hit.on; d.hold = hit.i; d.vx = d.vy = d.dart = 0;
        d.ride = hit.ride ?? -1; d.ice = -1;
        this.settle();
        if (d.ride >= 0) this.ev.push({ t: "step", i: d.ride });
        if (hit.on === "left") d.face = 1; else if (hit.on === "right") d.face = -1;
        if (hit.lip) {
          // his chest already over it: straight onto his belly, and up
          const quick = hit.lip.y - d.y < 10;
          Object.assign(d, { lip: hit.lip, haul: HAUL * (quick ? 1 - OVER : 1), fx: d.x, fy: d.y, face: hit.lip.way });
          this.ev.push({ t: "catch", lip: hit.lip, quick, how: hit.past ? "past" : hit.on === "ceil" ? "under" : "side" });
        } else {
          if ((d.ice = this.frost(hit.on, d.y)) >= 0) { const c = L.carpets[d.ice]; d.claws = ICE.foot + (ICE.head - ICE.foot) * clamp((d.y - c.y) / c.len, 0, 1); d.slide = 0; }
          this.ev.push({ t: "land", on: hit.on, speed });
          if (hit.on === "floor" && d.ride < 0 && !d.roll) this.balance(way);
        }
        // one he let go of just before: over the edge it waits till he has climbed it, or he'd be up there from one moment to the next
        const q = this.queued;
        if (q && d.haul > 0 && d.lip && q.dx * d.lip.way > 0.1) q.for = d.haul + 0.1;
        else if (q) { this.queued = null; this.sling(q.dx, q.dy, q.power); }
      } else if (hit) { if (hit.on === "left" || hit.on === "right") d.vx = 0; else d.vy = 0; }
    }

    if (this.wants && d.roll <= 0) { this.wants = false; this.slash(); }
    if (d.sword >= 0 && (!d.on || d.hop)) this.fence(dt);
    if (d.sword < 0) d.hop = false;

    // what hurts
    const r = R - 5;
    if (!this.won && !(d.easy > 0) && this.drowns(d.y)) this.scald();
    for (const s of L.spikes) if (d.x + r > s.x && d.x - r < s.x + s.w && d.y + r > s.y && d.y - r < s.y + s.h) {
      // thorns under his feet throw him off them, to the open side: straight up he'd come down on them again
      this.hurt("spikes", 0, 0, s.ny > 0 ? (s.x + s.w / 2 > W / 2 ? -0.7 : 0.7) : s.nx, s.ny); break;
    }
    for (let i = 0; i < L.saws.length; i++) { if (Math.abs(L.saws[i].y - d.y) > 300) continue; const [x, y] = this.sawAt(i); if (Math.hypot(x - d.x, y - d.y) < L.saws[i].r + r) this.hurt("saw", x, y); }
    for (let i = 0; i < L.coils.length; i++) { const c = L.coils[i]; if (this.coilAt(i) === 1 && Math.abs(c.x - d.x) < c.w / 2 + r && Math.abs(c.y - d.y) < c.h / 2 + r) this.hurt("coil", c.x, d.y); }
    for (let i = 0; i < L.fires.length; i++) { if (Math.abs(L.fires[i].y - d.y) > 200) continue; const [x, y] = this.fireAt(i); if (Math.hypot(x - d.x, y - d.y) < BLAZE - 3 + r) this.hurt("fire", x, y); }
    for (let i = 0; i < L.zaps.length; i++) {
      const z = L.zaps[i];
      if (Math.abs(z.y - d.y) > 400) continue;
      const on = this.zapAt(i) === 1;
      if (on && this.zapAt(i, this.t - dt) !== 1) this.ev.push({ t: "zap", i });
      if (on && Math.abs(z.x - d.x) < z.w / 2 + r - 4 && d.y - R < z.y + 11 && d.y > z.y) this.hurt("zap", 0, 0, 0, 1);
    }
    for (let i = 0; i < L.beams.length; i++) {
      const b = L.beams[i];
      if (Math.min(b.y, b.ty) - d.y > 400 || d.y - Math.max(b.y, b.ty) > 400) continue;
      const on = this.beamAt(i) === 1;
      if (on && b.phase !== null && this.beamAt(i, this.t - dt) !== 1) this.ev.push({ t: "live", i });
      // back the way he came, whether it can hurt him just now or not: nobody buys his way through with a biscuit. One that lies
      // flat always throws him down, from above too: thrown up he would come down on it again, and again
      const hot = on && this.burns(i, d.x, d.y);
      if (hot && d.easy > 0) continue;
      if (hot && this.ball()) { if (d.past !== i) { d.past = i; this.quiet[i] = BEAM.quiet; this.ev.push({ t: "through", i, x: d.x, y: d.y }); } }
      else if (hot && !d.on && !d.rolled && d.caught < 0 && d.past !== i && !(d.safe > 0 || d.stun > 0)) { d.caught = CAUGHT; d.past = i; this.ev.push({ t: "caught", i }); }
      else if (hot && d.caught < 0) {
        d.past = -1;
        const flat = b.y === b.ty, nx = flat ? 0 : Math.sign(d.x - b.x) || -d.face, ny = flat ? -1 : 0;
        if (d.safe > 0 && !d.down) Object.assign(d, { on: null, hold: -1, chain: -1, ride: -1, vx: nx * 300, vy: flat ? -160 : 180, dart: 0, haul: 0, hop: false, lift: 0, rise: 0, teeter: 0, brink: null, stun: 0.2 });
        else this.hurt("beam", 0, 0, nx, ny * 1.6);
      }
    }
    L.mines.forEach((m, i) => { if (this.mines[i] && Math.hypot(m.x - d.x, m.y - d.y) < m.r + r) this.boom(i); });
    L.turrets.forEach((u, i) => {
      const s = this.turrets[i];
      s.hit = Math.max(0, s.hit - dt);
      if (s.hp <= 0) return;
      if (Math.hypot(u.x - d.x, u.y - d.y) < 22 + r) this.hurt("turret", u.x, u.y);
      if (this.turretIn[i] !== this.room || Math.abs(u.y - d.y) > 420 || this.calm) return;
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

    if (d.x < WALL - 20 || d.x > W - WALL + 20 || d.y < -200) { d.x = clamp(d.x, WALL + R, W - WALL - R); d.y = Math.max(d.y, R); }
  }

  private guard(i: number, dt: number) {
    const f = this.foes[i], at = this.L.foes[i], d = this.dog, dx = d.x - f.x, dy = d.y - this.middle(i), far = Math.hypot(dx, dy) || 1;
    const sees = !this.calm && !d.down && !this.won && this.foeIn[i] === this.room && far < (at.from === undefined ? 250 : 420) && this.ray(f.x, this.middle(i), dx / far, dy / far, far) >= far - R - 4;
    const r0 = R - 5;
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
    } else if (at.kind === "vac") {
      // it noses along its floor, takes fright at what it finds on it, and goes at it with its mouth open
      const same = sees && Math.abs(d.y - f.y - R) < 34 && far < 190;
      if (f.mood === "round") {
        f.x += f.dir * 30 * dt;
        if (f.x > at.b) { f.x = at.b; f.dir = -1; } else if (f.x < at.a) { f.x = at.a; f.dir = 1; }
        if (same && f.t > 0.5) { f.dir = Math.sign(dx) || f.dir; mood("ready"); this.ev.push({ t: "charge", i }); }
      } else if (f.mood === "ready") {
        f.x = clamp(f.x - f.dir * 22 * dt, at.a, at.b);
        if (f.t > 0.5) mood("go");
      } else if (f.mood === "go") {
        f.x += f.dir * Math.min(1, f.t * 5) * 290 * dt;
        if (f.x > at.b || f.x < at.a || f.t > 0.9) { f.x = clamp(f.x, at.a, at.b); mood("rest"); }
      } else if (f.t > 0.7) { f.dir = f.x > (at.a + at.b) / 2 ? -1 : 1; mood("round"); }
      if (Math.abs(dx - (f.mood === "go" ? f.dir * 8 : 0)) < (f.mood === "go" ? 27 : 20) + R - 6 && Math.abs(dy) < 17 + R - 6) this.hurt("vac", f.x, this.middle(i));
    } else if (at.kind === "cook") {
      const on = d.on === "floor" && d.ride === i;
      if (f.mood === "round") {
        if (on) f.t = Math.max(f.t, COOK.walk - COOK.fuse);
        else f.x += f.dir * 19 * dt;
        if (f.x > at.b) { f.x = at.b; f.dir = -1; } else if (f.x < at.a) { f.x = at.a; f.dir = 1; }
        if (f.t > COOK.walk) { mood("ready"); this.ev.push({ t: "hiss", i }); }
      } else if (f.mood === "ready") { if (f.t > COOK.warn) { mood("go"); this.ev.push({ t: "spines", i }); } }
      else if (f.mood === "go") { if (f.t > COOK.out) mood("rest"); }
      else if (f.t > COOK.shut) mood("round");
      if (f.mood === "go") { if (Math.abs(dx) < 31 + r0 && d.y - r0 < f.y + 64 && d.y + r0 > f.y) this.hurt("spines", f.x, f.y + 10, 0, on ? 1 : 0); }
      else if (!on && Math.abs(dx) < 19 + r0 && d.y - R < f.y + this.lid(i) - 9 && d.y + r0 > f.y) this.hurt("cook", f.x, f.y + 10);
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
