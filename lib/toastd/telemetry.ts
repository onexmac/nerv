// TOASTD's play log: what his hands do and what the tower does back, to find where a jump, a ledge or a room goes wrong.
//
// Nothing about who plays: a random name for the install and one for the visit, the kind of phone, the build, and the
// records. It starts with the first sling, never holds the game up, and saves one document for every `FULL` records,
// written again as it grows. Where it's saved is the page's business (`Save`): the lab's artifact keeps it in its own
// database (scripts/toastd/artifact/entry.ts); with nowhere to save, nothing is kept.
// Read back by scripts/toastd/report.mjs.
import type { Ev, Sim } from "./sim";

/** One thing that happened. `k` what, `t` when (ms into the visit), `x` `y` where in the tower. A flight (`fly`) is one record from its sling to what ended it:
 *  `g` what he held, `hang` 1 if he left in the middle of a climb, `w` how long he waited there, `a` the angle and `p` the power (0 to 1), `ms` how long
 *  he flew, `to` how it ended (a grip, "ledge", "port", "hurt"), `x2` `y2` where, `how` he caught a ledge and its `way`, `bump` where bare metal first
 *  threw him off, `far` the longest pull of that press (units) and `gun` how long after a shot he let go (ms), `bumps` how often he was thrown off, `banks` how many spring walls and `at` how high on them, `shots`, `rolls`, `leaps` (his second jump) and `cuts` (the sword) on the way. */
export type Rec = { k: string; t: number; x: number; y: number } & Record<string, number | string | number[]>;
export type Log = {
  v: 1; build: string; id: string; sid: string; n: number; at: string;
  os: string; w: number; h: number; dpr: number; touch: boolean; fingers: number; sharp: number;
  /** The bench: push, straight flight, grip anywhere. */ set: number[];
  /** Where the second and the third world begin, and every room of the tower. */ cuts: number[]; rooms: number[];
  clock: number; falls: number; hatch: number; won: boolean;
  /** Frames: how many, their ms in all, over 20 ms, over 34, over 50, the longest. */ f: number[];
  r: Rec[];
};
export type Save = (name: string, log: Log) => Promise<unknown>;
/** What the game knows and the log asks for as it saves. */
export type Now = { clock: number; falls: number; fingers: number; sharp: number; set: number[] };

const FULL = 200, EVERY = 8, LAST = 240;
const name = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (x) => (x % 36).toString(36)).join("");
const install = () => { try { const k = "toastd-log-id", id = localStorage.getItem(k) || name(); localStorage.setItem(k, id); return id; } catch { return ""; } };
const os = () => { const u = navigator.userAgent; return /iPhone|iPad|iPod/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1) ? "ios" : /Android/.test(u) ? "android" : /Mac/.test(u) ? "mac" : /Windows/.test(u) ? "windows" : "other"; };
const R0 = Math.round;

export class Telemetry {
  private save: Save | null = null;
  private readonly sid = name();
  private readonly id = install();
  private readonly at = new Date().toISOString();
  private r: Rec[] = [];
  private f = [0, 0, 0, 0, 0, 0];
  private n = 0;
  private t = 0;
  private since = 0;
  private dirty = false;
  private busy = false;
  private wait = EVERY;
  private on = false;
  /** The flight he's on, and when he last took hold of something. */
  private fly: Rec | null = null;
  private held = 0;
  /** The last time he drew his sword: what it hits is still being counted. */
  private sword: Rec | null = null;

  constructor(private readonly sim: Sim, private readonly build: string, private readonly now: () => Now, private readonly tell: (state: "on" | "saved" | "off") => void) {}

  /** Somewhere to save has answered, or there is none. */
  connect(save: Save | null) { this.save = save; this.tell(save ? "on" : "off"); }

  /** How he let go of the last sling, for its record: the game says it as he does. */
  pull = { far: 0, shot: -1 };
  note(k: string, more: Record<string, number | string | number[]> = {}) {
    // a visit begins with a sling; with nowhere to save, only the last few wait in case there is
    if (!this.on) return;
    const d = this.sim.dog;
    this.push({ k, t: R0(this.t * 1000), x: R0(d.x), y: R0(d.y), ...more });
  }
  private push(r: Rec) {
    this.r.push(r);
    this.dirty = true;
    if (!this.save && this.r.length > LAST) this.r.shift();
  }
  private land(to: string, more: Record<string, number | string | number[]> = {}) {
    const f = this.fly, d = this.sim.dog;
    this.held = this.t;
    if (!f) return;
    this.fly = null;
    this.push({ ...f, to, x2: R0(d.x), y2: R0(d.y), ms: R0(this.t * 1000) - f.t, ...more });
  }

  hear(e: Ev) {
    const f = this.fly;
    if (e.t === "sling") {
      this.on = true;
      this.fly = { k: "fly", t: R0(this.t * 1000), x: R0(e.x), y: R0(e.y), g: e.from, a: R0((Math.atan2(e.dy, e.dx) * 180) / Math.PI), p: R0(e.power * 100) / 100, w: R0((this.t - this.held) * 1000), ...(e.hang ? { hang: 1 } : {}), far: this.pull.far, ...(this.pull.shot >= 0 ? { gun: this.pull.shot } : {}) };
    } else if (e.t === "land") this.land(e.on);
    else if (e.t === "port") this.land("port");
    else if (e.t === "catch") this.land("ledge", { how: e.how, way: e.lip.way, ...(e.quick ? { quick: 1 } : {}) });
    else if (e.t === "bump") { if (f) { f.bumps = Number(f.bumps ?? 0) + 1; f.bump ??= [R0(this.sim.dog.x), R0(this.sim.dog.y)]; } }
    else if (e.t === "spring") { if (f) { f.banks = e.n; f.at = [...((f.at as number[] | undefined) ?? []), R0(e.y)].slice(0, 4); } }
    else if (e.t === "shot") { if (f) f.shots = Number(f.shots ?? 0) + 1; this.note("shot", { gun: e.gun, a: R0((Math.atan2(e.dy, e.dx) * 180) / Math.PI), air: +e.air, hits: e.hits }); }
    else if (e.t === "ray") { if (f) f.shots = Number(f.shots ?? 0) + 1; this.note("ray", { air: +!this.sim.dog.on, tx: R0(e.tx), ty: R0(e.ty), hits: e.hits }); }
    else if (e.t === "scope") { if (e.on) this.note("scope"); }
    else if (e.t === "room") { this.note("room", { i: e.i, clock: R0(this.now().clock), falls: this.now().falls }); this.soon(); }
    else if (e.t === "gun") this.note("gun", { kind: e.kind });
    else if (e.t === "arm") this.note("arm", { kind: e.kind, old: e.old, air: +!this.sim.dog.on });
    else if (e.t === "trap") this.note("trap", { first: +e.first });
    else if (e.t === "clear") this.note("clear");
    else if (e.t === "cell") { if (!e.on) this.note("cell", { i: e.i }); }
    else if (e.t === "nothing") this.note("nothing");
    else if (e.t === "slash") { if (f) f.cuts = Number(f.cuts ?? 0) + 1; this.note("slash", { hits: 0, ...(e.on === "floor" ? { floor: 1 } : e.on ? { held: e.on } : {}) }); this.sword = this.on ? this.r[this.r.length - 1] : null; }
    else if (e.t === "strike") { if (this.sword && !e.dull) { this.sword.hits = Number(this.sword.hits) + 1; this.dirty = true; } }
    else if (e.t === "roll") { if (f) f.rolls = Number(f.rolls ?? 0) + 1; this.note("roll", { air: +e.air, way: e.dir }); }
    else if (e.t === "leap") { if (f) f.leaps = Number(f.leaps ?? 0) + 1; this.note("leap", { a: R0((Math.atan2(e.dy, e.dx) * 180) / Math.PI), p: R0(e.power * 100) / 100, far: this.pull.far, ms: f ? R0(this.t * 1000) - f.t : 0 }); }
    else if (e.t === "through") this.note("through", { i: e.i });
    else if (e.t === "hurt" || e.t === "dead") { this.land("hurt"); this.note(e.t, { by: e.by }); if (e.t === "dead") this.soon(); }
    else if (e.t === "hatch") { this.note("hatch", { i: e.i, clock: R0(this.now().clock) }); this.soon(); }
    else if (e.t === "won") { this.note("won", { clock: R0(this.now().clock), falls: this.now().falls }); this.soon(); }
    else if (e.t === "back") { this.fly = null; this.held = this.t; }
    else if (e.t === "dry" || e.t === "teeter") this.note(e.t);
  }

  /** A moment gone by, in real time, and how long this frame took. */
  step(dt: number, ms: number) {
    if (!this.on) return;
    this.t += dt;
    if (ms > 0 && ms < 1000) { const f = this.f; f[0]++; f[1] += ms; if (ms > 20) f[2]++; if (ms > 34) f[3]++; if (ms > 50) f[4]++; f[5] = Math.max(f[5], ms); }
    if ((this.since += dt) >= this.wait) this.flush();
  }
  private soon() { this.since = Math.max(this.since, this.wait - 0.5); }

  /** Saves what there is: on the clock, at a hatch or a fall, and as the page is left. One at a time. */
  flush() {
    this.since = 0;
    if (!this.save || !this.dirty || this.busy) return;
    const g = this.now(), s = this.sim, r = this.r.slice(0, FULL), full = r.length === FULL, tag = `${this.sid}-${String(this.n).padStart(3, "0")}`;
    const log: Log = {
      v: 1, build: this.build, id: this.id, sid: this.sid, n: this.n, at: this.at, os: os(), w: innerWidth, h: innerHeight, dpr: R0((devicePixelRatio || 1) * 100) / 100,
      touch: matchMedia("(pointer: coarse)").matches, fingers: g.fingers, sharp: R0(g.sharp * 100) / 100, set: g.set, cuts: s.L.stages.slice(1).map((q) => R0(q.from)), rooms: s.L.rooms.map((q) => R0(q.from)),
      clock: R0(g.clock), falls: g.falls, hatch: s.at, won: s.won, f: this.f.map(R0), r,
    };
    this.busy = true; this.dirty = false;
    // what is saved is a copy: the game goes on while it travels
    this.save(tag, JSON.parse(JSON.stringify(log)) as Log).then(() => {
      if (full) { this.n++; this.r.splice(0, FULL); this.f.fill(0); this.dirty = this.r.length > 0; }
      this.wait = EVERY; this.tell("saved");
    }, (e: { code?: string } | null) => {
      this.dirty = true;
      // a full store or a lost one stays that way; anything else is asked again, less and less often
      if (["quota_exceeded", "invalid_argument", "revoked", "not_granted", "capability_disabled", "capability_removed"].includes(e?.code ?? "")) { this.save = null; this.tell("off"); }
      else this.wait = Math.min(120, this.wait * 2);
    }).finally(() => { this.busy = false; });
  }
}
