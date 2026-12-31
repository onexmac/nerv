// How he moves. The drawings are few and each is held exactly as long as it needs: two or three on the snap, a held hit,
// more on what comes after it, and a rest that never freezes. Between drawings a spring squashes and stretches him, so
// nothing he does ends on a dead stop.
import type { Gun } from "./level";
import { ALONE, BACK, BARE, DRAWN, HELD, LEANS, NEW, ON_BACK, PADDLE, SWAPS, TAKES, TIP, TOES, UNDER, type Hold } from "./guns";
import { AMMO, HAUL, OPEN, PASS, R, RELIEF, ROLL, SKID, TEETER, type Ev, type Fly, type Grip, type Sim } from "./sim";

export type Pose = { f: string; /** turned from facing right */ rot: number; sx: number; sy: number; flip: boolean; mid: boolean; on: Grip | null; /** how far over his point: a ball turns about its middle, a swing on the ground about his */ up?: number; /** held here instead: a ledge's corner, the wall he bounces off */ at?: [number, number];
  /** his musket or his sniper, laid behind him or under his arm: its drawing, its middle from this drawing's own point, how it's turned, how big */ gun?: { key: string; x: number; y: number; rot: number; s: number; front: boolean };
  /** where the gun in his paws ends, from the same point */ tip?: [number, number] };
type Beat = { f: string; d: number; /** turned from here to there while it's held, in degrees */ from?: number; to?: number; /** seen from the other side */ back?: boolean };
const DEG = Math.PI / 180;
// how far from level each drawing in the air points
const LEAN: Record<string, number> = { burst: 38, leapW: 40, leapC: -48, smear: 27, fly0: 17, fly1: 12, fly2: 4, up: 84, dive: -90, brake: 14, launch: 6, cruise: 20 };

// A roll, by how much of it is gone: the drawing, and how far a ball turns while it's held (each is a quarter turn on
// from the last, so the turning never stops). On the ground he throws himself over a shoulder; in the air he tucks and
// bursts out like a star.
type Turn = [until: number, f: string, from?: number, to?: number];
const GROUND: Turn[] = [[0.1, "roll0"], [0.2, "roll1"], [0.31, "roll2", 40, -40], [0.45, "roll3", 60, -120], [0.56, "roll4", 40, -30], [1 - SKID, "roll5"], [1, "skid"]];
const AIR: Turn[] = [[0.11, "tuck"], [0.23, "quarter", 30, -40], [0.37, "roll2", 40, -40], [0.66, "roll3", 60, -240], [1 - OPEN, "roll4", 40, -60], [1, "open"]];
/** The third drawing of both shows the shotgun: without it the ball is a quarter turn further back instead. */
const plain = (set: Turn[]): Turn[] => set.map(([to, f, a, b]) => (f === "roll2" && a !== undefined && b !== undefined ? [to, "roll3", a + 100, b + 100] : [to, f, a, b]));
const ROLLS = { ground: [plain(GROUND), GROUND], air: [plain(AIR), AIR] };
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
// the wind-up of the next. In degrees, how he's turned as each begins and ends; the swings start at `SWORD.cuts` (sim.ts),
// so each of his ways has its own drawings and its own temper and they all cut at the same moments.
type Swing = [f: string, d: number, from: number, to: number, /** seen from the other side: he's half a turn further round */ back?: true];
export const FENCE: Swing[][] = [
  // up from his hip until the blade is behind his head, over it and down past his feet, and all the way round (two faces
  // and no arms) until it's low behind him. There he stands as someone who has already won, and it goes back in his coat
  [["sword0", 0.035, 0, -16],
    ["slash0", 0.026, -24, -6], ["slash2", 0.024, 6, 22], ["sword2", 0.07, 32, 6],
    ["slash2", 0.024, 12, -8], ["slash3", 0.028, 12, -16], ["sword3", 0.073, -16, -44],
    ["slash4", 0.024, 0, 0], ["slash5", 0.036, 0, 0], ["slash6", 0.028, 26, -14], ["sword6", 0.1, -34, 0], ["sword6", 0.16, 0, 0], ["sword7", 0.13, 0, 0]],
  // the wheel: head over heels with the blade for a rim (each drawing is a quarter turn on from the last, so the turning
  // never stops), out of it into a crouch, up again spinning, and very proud for someone that dizzy
  [["wheel0", 0.035, 8, 22],
    ["wheel1", 0.04, 22, -18], ["wheel2", 0.04, 52, -38], ["wheel3", 0.04, 46, -40],
    ["wheel4", 0.045, 44, -8], ["wheel5", 0.08, -14, 0],
    ["wheel6", 0.055, 14, -8], ["wheel7", 0.13, -12, 7], ["wheel7", 0.13, 7, -5], ["wheel7", 0.09, -5, 0], ["sword7", 0.12, 0, 0]],
  // the show-off: he has better things to do. Up in front of him while he sees to his claws, round behind his back in the
  // middle of a yawn, a pirouette with his eyes shut, and the sword across his shoulders
  [["show0", 0.035, 0, 5],
    ["show1", 0.05, 8, 0], ["show2", 0.07, 0, -4],
    ["show3", 0.055, -7, 0], ["show4", 0.07, 0, 4],
    ["show5", 0.07, 5, 0], ["show6", 0.17, 0, -4], ["show7", 0.24, 0, 0]],
  // the wild one: both paws and a sword too heavy for him. It drags him after it, wraps him up, goes back under him while he
  // jumps it, hauls him off his feet and slams him over (two faces again), and he ends up on his rump, delighted
  [["wild0", 0.035, 0, 16],
    ["wild1", 0.05, 10, -8], ["wild2", 0.07, -16, -3],
    ["wild3", 0.045, 12, -6], ["wild4", 0.08, -6, 10],
    ["wild5", 0.03, 24, 0], ["wild6", 0.045, 10, -22], ["wild7", 0.24, 0, 0], ["sword7", 0.12, 0, 0]],
  // off a wall: one paw and his feet never leave it. Up, a look at you, down, a plank with nothing under it, round, and two
  // faces of him at once
  [["cling0", 0.035, 0, 0],
    ["cling1", 0.05, 0, 0], ["cling2", 0.07, 0, 0],
    ["cling3", 0.05, 0, 0], ["cling4", 0.075, 0, 0],
    ["cling5", 0.05, 0, 0], ["cling6", 0.05, 0, 0], ["cling7", 0.3, 0, 0]],
  // the ceiling fan: round and round the arm he hangs from, faster and faster, and then he sways until the room stops
  [["fan0", 0.035, 0, 6],
    ["fan1", 0.05, 4, -4], ["fan2", 0.07, -3, 0],
    ["fan1", 0.05, 4, -4, true], ["fan2", 0.075, -3, 0, true],
    ["fan3", 0.04, 0, 0], ["fan4", 0.035, 3, -3], ["fan4", 0.035, 3, -3, true], ["fan3", 0.04, 0, 0, true], ["fan0", 0.13, -13, 9], ["fan0", 0.13, 9, -5], ["fan0", 0.1, -5, 0]],
];
const LEVEL = -46;
// The shotgun, once it has been fired: round his paw two turns, up in the air without a look, caught, over his shoulder,
// home, and that's that. It waits until he's on his feet with nothing else to do, and anything else he does cuts it short.
export const TWIRL: [f: string, d: number][] = [["twirl0", 0.055], ["twirl1", 0.05], ["twirl2", 0.05], ["twirl3", 0.05], ["twirl0", 0.042], ["twirl1", 0.04], ["twirl2", 0.04], ["twirl3", 0.045], ["twirl4", 0.07], ["toss", 0.19], ["caught", 0.12], ["over", 0.13], ["home", 0.2], ["dust", 0.42]];
/** Aiming in the air: time stands nearly still and he treads it. The three angles he's drawn at (degrees up), the order his legs
 *  go in, now and then with one eye shut to take aim, and how long each lasts. */
const TREAD = { asc: 32, lev: 0, des: -45 }, LEGS = [0, 1, 2, 1, 0, 1, 2, 1, 3, 1, 2, 1], STROKE = 0.055;
/** After this long up there, in real seconds, he looks down; and then his legs go. By then time is running again (game.ts). */
const LOOK = 1, GULP = 1.3;
/** What each of those does to him, on the spring, and the sound it makes. */
const BEATS: Record<string, [s: number, cue: string]> = { twirl0: [0.05, "spin"], twirl2: [-0.05, "spin"], toss: [0.16, "toss"], caught: [-0.2, "caught"], home: [-0.12, "home"] };
/** Aiming down on his feet: he crouches over his toes and turns on them, over an edge as far as it takes, elsewhere only until the
 *  barrels meet the ground. Where his toes and the muzzle are from the drawing's own point, in units, and what it points at. */
const CROUCH = { f: "des1", toes: [1.7, -35.4], tip: [42.6, -36], at: -45, flat: -40, from: -14, till: -8 };
const spun = ([x, y]: number[], q: number): [number, number] => [x * Math.cos(q) - y * Math.sin(q), x * Math.sin(q) + y * Math.cos(q)];
/** Where the muzzle is over his toes when he crouches, facing right; `up` in degrees. */
export const muzzle = (up: number, edge: boolean): [number, number] => spun([CROUCH.tip[0] - CROUCH.toes[0], CROUCH.tip[1] - CROUCH.toes[1]], (Math.max(up, edge ? -90 : CROUCH.flat) - CROUCH.at) * DEG);
const drawn = (up: number) => (up > 74 ? "aim90" : up > 45 ? "aim60" : up > 15 ? "aim30" : "aim0");
/** Standing, the sword's drawings have their paws this far under his middle, in units, and as he hops he tucks them by this much of it. */
const SOLE = R + 27, TUCK = 0.6;
/** The bottom of the shaft, just robbed: he looks for it up, left, right and behind him, faster and faster, till he scares himself.
 *  A held drawing, a snap, a held drawing: `fear5`, his head going both ways at once, is only ever there for the snap. How high he
 *  is off the ground is the third number. */
const SNAP: [f: string, d: number] = ["fear5", 0.05];
const FEAR: [f: string, d: number, up?: number][] = [
  ["fear0", 0.5], ["fear1", 0.26], SNAP, ["fear2", 0.26], ["fear0", 0.3], ["fear4", 0.34], SNAP, ["fear2", 0.16], SNAP, ["fear1", 0.13], SNAP, ["fear2", 0.12], SNAP, ["fear1", 0.12],
  ["fear0", 0.34], ["fear3", 0.62], ["fear1", 0.2], SNAP, ["fear2", 0.2], ["fear6", 0.55], ["fear7", 0.24, 13], ["fear3", 0.5],
];
const FRENZY = FEAR.reduce((n, [, d]) => n + d, 0);
/** Slipping on ice: slapped onto it, a look at what he's on, and then his paws go, faster the faster he slides. Off its end he hangs in
 *  the air for as long as it takes to look at you. */
const SLIDES = ["slip3", "slip2", "slip4", "slip2"], OFF: [f: string, d: number][] = [["slip6", 0.2], ["slip7", 0.7]];
/** Out of the lava: straight up, screaming, running on nothing with his tail alight, slapping at it; and once he's down, rubbing it. */
const BURNT: [f: string, d: number][] = [["burn4", 0.3], ["burn5", 0.1], ["burn6", 0.12], ["burn5", 0.1], ["burn6", 0.3], ["burn4", 0.3]], SORE: [f: string, d: number][] = [["burn7", 0.62], ["burn3", 0.5]];
/** How near it has to be, in units, for him to pull his feet up. */
const WARM = 120;
/** How long he stands there before it dawns on him: the first time, when the film has just ended on him; and after every jump. */
const DAWNS = [1.5, 0.4];
/** Hanging by a paw with his feet up: how far over his middle that paw holds on. */
const PAW = 42;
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

  /** What he carries, which decides what he looks like; and the shot of the sniper that has just put him on his back. */
  private has: Gun = 0;
  /** Since when the new gun is his: the view brings it to his paws as long as this is under `NEW` (guns.ts). */
  took = 9;
  /** The same for one he already had. */
  armed = 9;
  /** How long he has been scared where he stands, below 0 until it starts; and which drawing of it that was. */
  private fear = -DAWNS[0]; private look = -1;
  /** How long he has been aiming from where he holds on. */
  private aims = 0;
  /** Has he been in the lava since he last stood on something? */
  private burnt = false;
  /** The wheel of guns is open around him: he looks up at it. */
  asks = false;
  /** Is a shot in the air still throwing him about? */
  get reels() { return this.q.length > 0 && this.q[0].from !== undefined && !this.fences; }
  /** How far over his point his middle is: a swing on the ground begins on his feet, and he never drops out of it in one frame. */
  private tall = 0; private toe = 0;
  /** Is the sword out? */
  get fences() { return this.q.length > 0 && /^(sword|slash|wheel|show|wild|cling|fan)\d/.test(this.q[0].f); }
  /** Is it out while he holds on to a wall or a ceiling? Then it's his paw that's kept in place, not his middle. */
  private get clings() { return this.fences && /^(cling|fan)/.test(this.q[0].f); }
  /** How long he has been aiming in the middle of a jump: his own time, and the real one, which the game counts. */
  private hover = 0;
  hung = 0;
  /** Where his shotgun is when he rests: on his shoulder, there but fired and not yet twirled, or strapped on his back. */
  private gun: "out" | "hot" | "home" = "out";
  /** How he held it for his last shot: he stays on it until he breaks it open. */
  private aimed = 0;
  /** Crouched, aiming down; the kick of a shot in it, in degrees; and where he was a moment ago. */
  private kneels = false; private jolt = 0; private was: [number, number] = [0, 0];
  private get twirls() { return this.q.length > 0 && TWIRL.some(([f]) => f === this.q[0].f); }
  /** A sound he makes by himself, for the game to play. */
  cue = "";
  constructor(private frames: Record<string, { h: number; ay: number; s: number }>) {}
  /** How much lower than the rest a drawing's paws are, in units. */
  private deep(f: string) { const q = this.frames[this.key(f)]; return q ? (q.h - q.ay) / q.s - SOLE : 0; }
  /** The drawing for that, with what he has on him: without the shotgun, one that doesn't show it. */
  private bare(f: string) { return this.has === 1 ? f : BARE[f] ?? f; }
  private key(f: string) { const n = "n." + f; return this.frames[n] && (this.has !== 1 || !this.frames["d." + f]) ? n : "d." + f; }
  /** Is he busy with a new gun? */
  private get takes() { return this.took < 9 && this.q.length > 0 && TAKES[this.has].some(([f]) => f === this.q[0].f); }
  private play(...b: Beat[]) { this.q = b; this.t = 0; }
  hear(e: Ev, sim: Sim) {
    const beat = (f: string, d: number): Beat => ({ f, d });
    if (e.t === "sling") {
      const down = e.from === "floor" && e.dy < -0.2;
      // off an edge he starts beside it: he gets there in a few frames, not in one
      if (down || (e.hang && Math.abs(this.was[0] - e.x) > 8)) this.slip = [this.was[0] - sim.dog.x, this.was[1] - sim.dog.y];
      this.play(beat(down ? "leapC" : e.from === "floor" ? "burst" : e.from === "ceil" ? "leapC" : "leapW", 0.07), beat("smear", 0.06));
      this.s = 0.34; this.v = 2; this.spin = 0; this.ghost = 0.16;
    } else if (e.t === "leap") {
      // his second jump: he gathers himself on nothing at all, kicks it away, and is off again
      this.play(beat("ball1", 0.045), beat(e.dy < -0.35 ? "leapC" : "burst", 0.075), beat("smear", 0.06));
      this.s = -0.34; this.v = 11; this.spin = 0; this.ghost = 0.2; this.bored = 4;
    } else if (e.t === "roll") { this.play(); this.s = 0.2; this.v = 1; this.bored = 4; this.ghost = 0.2; this.low = !e.air && e.dir !== 0; if (e.dir === 0) { this.s = 0.3; this.ghost = 0.3; } }
    else if (e.t === "slash") { 
      const way = FENCE[e.style];
      this.play(...way.map(([f, d, from, to, back]) => ({ f, d, from, to, back })));
      this.s = -0.16; this.v = 3; this.spin = 0; this.ghost = 0; this.bored = 4;
      if (this.clings) return;
      this.gun = "home"; this.toe = Math.max(0, this.deep(way[0][0])); this.tall = sim.stood() + this.toe;
    }
    else if (e.t === "alight") { if (!sim.aim.on) { this.s = -0.15; this.v = 0; } }
    // each swing throws all of him into it: up, down, round
    else if (e.t === "cut") { this.s = [0.14, -0.14, -0.1][e.n - 1]; this.v = 0; }
    else if (e.t === "skid") this.s = -0.16;
    else if (e.t === "land" && sim.dog.roll > 0) { this.s = -0.2; this.low = true; }
    else if (e.t === "land") {
      if (this.gun === "home") this.gun = "out";
      const sore = this.burnt; this.burnt = false;
      const hard = Math.min(1, e.speed / 950);
      this.s = -0.12 - 0.3 * hard; this.v = 0; this.bored = 3.4;
      if (e.on === "floor") this.play(...(hard > 0.6 ? [beat("pancake", 0.045), beat("splat", 0.08), beat("pancake", 0.035), beat("rebound", 0.08), beat("settle", 0.16)] : [beat("pancake", 0.05), beat("rebound", 0.06), beat("settle", 0.12)]));
      else if (e.on === "ceil") this.play(beat("slamC", 0.09), beat("windC", 0.05));
      else this.play(beat(sim.dog.ice >= 0 ? "slip0" : "slamW", 0.12));
      if (sore && e.on === "floor") { this.play(beat("pancake", 0.05), beat("rebound", 0.06), ...SORE.map(([f, d]) => beat(f, d))); this.gun = "home"; this.bored = 5; }
    } else if (e.t === "catch") {
      this.gun = "home";
      // the drawing's middle stands off the corner; he keeps the place he flew in at, and slides into it
      const l = e.lip;
      this.play(); this.s = e.quick ? -0.2 : 0.3; this.v = 0; this.bored = 3.4; this.ghost = 0;
      this.slip = [sim.dog.fx - (l.x - l.way * (e.quick ? 6 : 22)), sim.dog.fy - (l.y + (e.quick ? 16 : 0))];
    } else if (e.t === "up") { this.s = 0.16; this.v = 0; if (!sim.aim.on) this.play(beat("done", 0.5)); }
    else if (e.t === "teeter") { this.play(); this.gun = "home"; this.s = -0.14; this.v = 0; this.bored = 4; }
    else if (e.t === "spring" && this.fences) this.s = -0.3;
    else if (e.t === "spring") {
      // flat against it with a grin, thrown off it, and then he lies back and enjoys the ride
      this.flat = [e.x - sim.dog.face * R, e.y];
      this.play(beat("bounce1", 0.06), beat("launch", 0.13));
      this.s = -0.42; this.v = 6; this.spin = 0; this.ghost = 0.3;
    } else if (e.t === "grab") { this.play(beat("swing0", 0.17)); this.s = 0.34; this.v = 0; this.spin = 0; this.bored = 4; this.ghost = 0; }
    else if (e.t === "bump") { this.s = -0.22; this.play(beat("hurt", 0.13), beat("panic0", 0.1)); }
    else if (e.t === "gun") {
      this.has = e.kind; this.took = 0; this.gun = "out"; this.bored = 5; this.ghost = 0;
      this.play(...TAKES[e.kind].map(([f, d]) => beat(f, d))); this.s = 0.24; this.v = 0;
    } else if (e.t === "arm") {
      this.has = e.kind; this.armed = 0; this.took = 9; this.gun = "out"; this.bored = 4; this.ghost = 0; this.s = 0.2; this.v = 2;
      if (sim.dog.on === "floor" && !sim.dog.haul && !(sim.dog.roll > 0)) this.play(...SWAPS[e.kind].map(([f, d]) => beat(f, d)));
    } else if (e.t === "nothing") { this.s = -0.12; this.v = 1; }
    else if (e.t === "ray") {
      // it's bigger than he is: on his feet it lays him flat, in the air it throws him over backwards, by a paw it only shakes him
      const on = sim.dog.on, face = Math.abs(e.tx - e.x) > 4 ? Math.sign(e.tx - e.x) : sim.dog.face, q = Math.atan2(e.ty - e.y, (e.tx - e.x) * face) / DEG;
      this.aimed = q; this.s = -0.42; this.v = 4;
      if (on === "floor") this.play(beat("flat3", 0.5), beat("heavy", 0.34));
      else if (!on) { this.shot = { dx: (e.tx - e.x) * face, dy: e.ty - e.y, face }; sim.dog.face = face; this.ghost = 0.2; this.play({ f: "flat3", d: 0.3, from: q - 38, to: q + 26 }, beat("panic1", 0.14)); }
      else if (on === "ceil") this.play(beat("ceilkick", 0.26));
    }
    else if (e.t === "shot" && e.gun === 2) { this.gun = "hot"; this.aimed = Math.atan2(e.dy, Math.abs(e.dx)) / DEG; this.s = -0.16; this.v = -1; }
    else if (e.t === "shot") {
      const on = sim.dog.on;
      this.gun = "hot"; this.aimed = Math.atan2(e.dy, Math.abs(e.dx)) / DEG;
      this.s = on ? -0.2 : -0.3; this.v = on ? -1 : 9;
      if (!on) {
        // straight up or down he keeps the side he had
        const face = Math.abs(e.dx) > 0.12 ? Math.sign(e.dx) : sim.dog.face, turn = Math.atan2(e.dy, e.dx * face) / DEG;
        this.shot = { dx: e.dx, dy: e.dy, face }; sim.dog.face = face; this.ghost = 0.24;
        // coming upright from a shot below him goes with the somersault; from one above it goes against it, so each drawing holds still
        let was = turn, off = LEVEL;
        this.play(...RECOIL.map(([f, d, left, jump]) => { const to = turn * left, b: Beat = { f, d, from: (turn > 0 ? to : was) + off, to: to + jump }; was = to; off = jump; return b; }));
      } else if (on === "floor" && this.aimed < CROUCH.till) { this.play(); this.jolt = 26; this.s = -0.34; } else this.play(beat(on === "floor" ? "kick" : on === "ceil" ? "ceilkick" : "wallkick", 0.13));
    } else if (e.t === "reload" && sim.dog.on === "floor" && !sim.aim.on && !sim.dog.teeter && !this.fences && this.has < 3 && !this.takes) this.play(beat(this.has === 2 ? "rf90" : "reload", this.has === 2 ? 0.42 : 0.3));
    else if (e.t === "foe" && sim.dog.on === "floor") this.bored = 0.9;
    else if (e.t === "slip") { this.s = 0.16; this.v = 0; }
    else if (e.t === "off") { this.play(...OFF.map(([f, d]) => beat(f, d))); this.s = 0.22; this.v = 0; this.spin = 0; this.ghost = 0; }
    else if (e.t === "burn") { this.burnt = true; this.gun = "home"; this.play(...BURNT.map(([f, d]) => beat(f, d))); this.s = 0.42; this.v = 3; this.spin = 0; this.ghost = 0.3; this.bored = 5; }
    else if (e.t === "hurt" || e.t === "dead") { this.s = 0.4; this.play(beat("hurt", 0.32)); }
    else if (e.t === "back") { this.play(beat("pancake", 0.05), beat("rebound", 0.08), beat("settle", 0.18)); this.s = -0.35; }
    else if (e.t === "hatch") this.bored = 0.5;
    // a port has him: he only has time to become a ball
    else if (e.t === "port") { this.play(); this.gun = "home"; this.s = 0.3; this.v = 0; this.spin = 0; this.ghost = PASS.up; this.bored = 4; }
    // the port slams shut and the light goes red
    else if (e.t === "trap" && sim.dog.on === "floor" && !sim.aim.on && !this.fences && !(sim.dog.roll > 0)) { this.play(beat("gasp", 0.42)); this.s = 0.2; this.v = 0; }
  }

  /** A beat of the twirl begins. */
  private beat() {
    const b = this.q.length ? BEATS[this.q[0].f] : undefined;
    if (!b) return;
    [this.s, this.cue] = b;
    if (this.q[0].f === "home") this.gun = "home";
  }
  step(dt: number, sim: Sim) {
    const d = sim.dog, a = sim.aim;
    this.has = d.gun; this.took = Math.min(9, this.took + dt); this.armed = Math.min(9, this.armed + dt);
    if (this.takes && !d.taking) this.play();
    this.life += dt; this.t += dt;
    const near = Math.exp(-26 * dt); this.slip[0] *= near; this.slip[1] *= near; this.jolt *= Math.exp(-15 * dt); this.was = [d.x, d.y];
    // what a roll leaves behind: everything loose overtakes him, then he springs up out of it
    if (this.rolled > 0 && d.roll <= 0 && d.on === "floor" && !d.teeter && !this.q.length) { if (this.gun === "home") this.gun = "out"; this.s = -0.2; this.v = 0; this.play({ f: "crush", d: 0.06 }, { f: "spring", d: 0.07 }, { f: "rise", d: 0.17 }); }
    this.rolled = d.roll;
    // a new aim while he reels: he comes out of the somersault straight onto the gun, never cut in the middle of it
    if (this.reels && ["star", "snap"].includes(this.q[0].f) && a.on && a.dx * this.shot.dx + a.dy * this.shot.dy < 0.94) this.play();
    // a new sling, already: the sword is away before the gun is up
    if (this.fences && (a.on || d.roll > 0)) this.play();
    // the wall itself is gone
    if (this.clings && (!d.on || d.on === "floor")) this.play();
    // whatever fright he was still in, a new aim ends it
    if (a.on && this.q.length && /^(slip[67]|burn\d)$/.test(this.q[0].f)) this.play();
    // he stops in the middle of the air
    this.aims = a.on && d.on ? this.aims + dt : 0;
    if (d.on || !a.on) this.hover = 0; else { if (!this.hover && !this.q.length) { this.s = 0.2; this.v = 0; } this.hover += dt; }
    // the twirl can wait: whatever else he's asked for comes first, and he starts it over when he's done
    if (this.twirls && (a.on || d.on !== "floor" || d.roll > 0 || d.down)) this.play();
    while (this.q.length && this.t > this.q[0].d) { this.t -= this.q[0].d; this.q.shift(); this.beat(); }
    if (a.on && this.gun === "home") this.gun = "out";
    // aiming out of a slide he leans out first, one eye shut, to see where he's going
    if (a.on && d.ice >= 0 && (d.on === "left" || d.on === "right") && (this.has === 0 || this.aims < 0.24)) return { f: "slip5", ang: null, turn: Math.sin(this.life * 50) * 0.8 * DEG };
    if (this.has !== 1 && this.gun === "hot" && d.sinceShot > 0.5) this.gun = "out";
    if (this.has === 1 && this.gun === "hot" && !this.q.length && d.on === "floor" && !a.on && !(d.roll > 0) && !(d.haul > 0) && !(d.teeter > 0) && !d.down && !sim.won && d.shells === AMMO[1]) { this.play(...TWIRL.map(([f, d]) => ({ f, d }))); this.bored = 4; this.beat(); }
    // aiming he coils: the harder the pull, the lower he sits
    const to = a.on && d.on ? -0.05 - 0.13 * a.power : 0;
    this.v += ((to - this.s) * 520 - this.v * 21) * dt;
    this.s += this.v * dt;
    if (d.on) { this.rest += dt; this.bored -= dt; if (a.on) this.bored = 4; if (this.bored < -1.15) this.bored = 4 + (this.life % 1) * 3; } else this.rest = 0;
    if (this.alone(sim)) {
      this.fear += dt;
      const n = this.fear < 0 ? -1 : this.scared()[0];
      // every new look has its weight: he shoots up at the ceiling, sinks when he ducks, and is stretched by a whip of his head
      if (n !== this.look) { this.look = n; if (n >= 0) { const f = FEAR[n][0]; this.s = f === "fear3" ? -0.2 : f === "fear7" ? 0.26 : f === "fear5" ? 0 : f === "fear6" ? -0.1 : 0.1; this.v = 0; } }
    } else if (this.fear > -DAWNS[1] || this.rest === 0) { this.fear = -DAWNS[1]; this.look = -1; }
    if (!d.on) this.spin += dt * 15;
    // his paws never go into the ground, and a pose without legs under it comes all the way down to it
    const low = this.fences && d.on === "floor" ? this.deep(this.q[0].f) : 0, free = TUCK * d.lift;
    this.toe += ((low > 0 ? Math.max(0, low - free) : low * Math.max(0, 1 - free / 18)) - this.toe) * (1 - Math.exp(-(low > free ? 90 : 26) * dt));
    if (this.fences && d.on === "floor") this.tall = sim.over(d.lift) + this.toe; else this.tall *= Math.exp(-16 * dt);
    this.ghosts.forEach((g) => (g.t += dt));
    this.ghosts = this.ghosts.filter((g) => g.t < 0.2);
    if ((this.ghost -= dt) > 0 && (!this.ghosts.length || this.ghosts[this.ghosts.length - 1].t > 0.035)) this.ghosts.push({ p: this.pose(sim), x: d.x, y: d.y, t: 0 });
  }

  /** In the first room, with nothing in his paws and nothing to do. */
  private alone(sim: Sim) { const d = sim.dog; return sim.room === 0 && this.has === 0 && d.on === "floor" && d.ride < 0 && !sim.aim.on && !this.q.length && !this.asks && !d.down && !(d.roll > 0) && !(d.haul > 0) && !(d.teeter > 0) && d.port < 0 && !sim.won; }
  /** Which look he's at, and how far through it, 0 to 1. */
  private scared(): [number, number] {
    let t = this.fear % FRENZY;
    for (let i = 0; i < FEAR.length; i++) { if (t < FEAR[i][1]) return [i, t / FEAR[i][1]]; t -= FEAR[i][1]; }
    return [0, 0];
  }

  private pick(sim: Sim): { f: string; ang: number | null; mid?: boolean; turn?: number; up?: number; back?: boolean; /** turned on his toes, not on its own point */ toes?: boolean } {
    const d = sim.dog, a = sim.aim, fl = (n: number, s: number) => Math.floor(this.life / s) % n;
    if (d.port >= 0) {
      // a ball, drawn out thin through the passage; over the hole he opens like a star
      const spin = -d.pass * 26, open = d.pass - PASS.up;
      return open > 0.2 ? { f: "open", ang: null } : { f: ["ball0", "ball1", "ball2", "ball3"][((Math.floor(-spin / 1.57) % 4) + 4) % 4], ang: null };
    }
    if (d.down && this.burnt) return { f: d.down < 0.3 ? "burn4" : fl(2, 0.09) ? "burn5" : "burn6", ang: null };
    if (d.down) return { f: d.down < 0.3 ? "hurt" : fl(2, 0.1) ? "panic0" : "panic1", ang: null };
    if (d.roll > 0) {
      const p = 1 - d.roll / ROLL.time, set = ROLLS[this.low ? "ground" : "air"][+(this.has === 1)], i = Math.max(0, set.findIndex((z) => p < z[0])), [to, f, a0, a1] = set[i], from = i ? set[i - 1][0] : 0;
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
    if (this.q.length && !(a.on && d.on && ["rebound", "settle", "gasp", "fling1", "fling3", "reload", "rf90", "rf60", "rf30", "heavy", "yoke", "crush", "spring", "rise", "done"].includes(this.q[0].f))) {
      const { f, d: long, from, to, back } = this.q[0];
      if (from !== undefined && to !== undefined) return { f, ang: null, turn: (from + (to - from) * Math.min(1, this.t / long)) * DEG, back };
      return { f, ang: !d.on && f in LEAN ? Math.atan2(d.vy, Math.abs(d.vx)) : null };
    }
    if (sim.won && d.on === "floor") return { f: "win", ang: null };
    if (this.asks && d.on === "floor" && d.ride < 0) return { f: "look", ang: null };
    if (this.fear >= 0 && this.alone(sim)) {
      const [i, p] = this.scared(), [f, , hop] = FEAR[i];
      return { f, ang: null, turn: f === "fear5" || hop ? 0 : Math.sin(this.life * 52) * (f === "fear3" || f === "fear6" ? 0.9 : 0.35) * DEG, up: hop ? Math.sin(p * Math.PI) * hop : undefined };
    }
    const up = Math.atan2(a.dy, Math.abs(a.dx)) / DEG, tide = sim.tides[sim.room], hot = !!tide && tide.t >= 0 && d.y - tide.y < WARM;
    if (!a.on && d.on && !sim.won) {
      const wall = d.on === "left" || d.on === "right", shiver = (k: number) => Math.sin(this.life * 50) * k * DEG;
      if (wall && d.ice >= 0) {
        // for a moment his claws hold; then they scratch, and nothing he does helps
        if (d.claws > 0) return { f: d.claws < 0.12 ? "slip2" : "slip1", ang: null, turn: shiver(0.6) };
        return { f: SLIDES[Math.floor(this.life / (d.slide > 120 ? 0.05 : 0.075)) % SLIDES.length], ang: null, turn: shiver(1) };
      }
      if (hot) return { f: d.on === "ceil" ? "burn0" : wall ? "slip1" : d.brink === null && fl(8, 0.42) === 5 ? "burn3" : "burn2", ang: null, turn: shiver(0.7), up: d.on === "ceil" ? -PAW : undefined };
    }
    if (this.has !== 1) { const q = this.holds(sim, up); if (q) return q; }
    // what he stands on has begun to swell
    if (d.on === "floor" && d.ride >= 0 && sim.foes[d.ride].mood === "ready" && !a.on) return { f: "frozen", ang: null, turn: Math.sin(this.life * 46) * 0.8 * DEG };
    if (d.on === "floor") {
      const hot = !a.on && this.gun === "hot" && d.shells < AMMO[1] && d.sinceShot < 0.5, to = hot ? this.aimed : up;
      if (a.on) this.kneels = up < (this.kneels ? CROUCH.till : CROUCH.from);
      if (a.on || hot) return (hot ? to < CROUCH.till : this.kneels) ? { f: CROUCH.f, ang: null, turn: (Math.max(to, d.brink !== null && d.tilt === d.face ? -90 : CROUCH.flat) - CROUCH.at + this.jolt) * DEG, toes: true } : { f: drawn(to), ang: null };
      if (this.gun === "home") return { f: this.bored < 0 ? "home" : ["slung0", "slung2", "slung1", "slung2"][fl(4, 0.42)], ang: null };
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
    if (a.on) {
      const way = up > 16 ? "asc" : up > -22 ? "lev" : "des", i = Math.floor((this.hover * (way === "des" && this.hung > GULP ? 2 : 1)) / STROKE), sway = Math.sin(this.hover * 6.5) * 3;
      // there's no floor: he looks, and his legs become a wheel. Aiming down he has seen it all along, and only pedals faster
      // with the ground right under him he pulls them in
      const f = sim.touch(d.x, d.y - 20) >= 0 ? way + "1" : this.hung > GULP && way !== "des" ? "gulp" : this.hung > LOOK && way !== "des" && up < 30 ? "oh" : way + LEGS[i % LEGS.length];
      return { f, ang: null, turn: (up - (f === "gulp" ? TREAD.asc : f === "oh" ? 0 : TREAD[way]) + (f === "gulp" ? Math.sin(this.life * 70) * 1.6 : sway)) * DEG, up: Math.sin(this.hover * 9) * 2 - 4 };
    }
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

  /** With the musket or the sniper in his paws, or with nothing: how he aims, and how he rests. Null for what he does the same whatever he has. */
  private holds(sim: Sim, up: number): ReturnType<Actor["pick"]> | null {
    const d = sim.dog, a = sim.aim, g = this.has, on: Hold = !d.on ? "air" : d.on === "floor" || d.on === "ceil" ? d.on : "wall", fl = (n: number, s: number) => Math.floor(this.life / s) % n;
    const hot = g === 2 && !a.on && this.gun === "hot" && d.sinceShot < 0.42;
    if (a.on || hot) {
      const to = hot ? this.aimed : up, sway = on === "air" ? Math.sin(this.hover * 6.5) * 2 : 0, bob = on === "air" ? Math.sin(this.hover * 9) * 2 - 4 : undefined;
      if (g < 2) {
        if (on === "floor") return { f: "coilF", ang: null };
        if (on !== "air") return { f: on === "ceil" ? "coilC" : "coilW", ang: null };
        // nothing in his paws and no ground: he paddles where he's pointing, and after a while it dawns on him
        if (this.hung > GULP && up > -30) return { f: fl(2, 0.09) ? "panic0" : "panic1", ang: null, up: bob };
        const f = PADDLE[Math.floor(this.hover / 0.07) % PADDLE.length];
        return { f, ang: null, turn: (to - (LEAN[f] ?? 0) + sway * 2) * DEG, up: bob };
      }
      const set = HELD[g as 2 | 3][on];
      if (!set) return { f: UNDER.f, ang: null };
      const edge = d.brink !== null && d.tilt === d.face, n = set.findIndex((q) => to > q[0]), last = n < 0 ? set.length - 1 : n, [, f, at] = set[!edge && TOES[set[last][1]]?.flat === null ? last - 1 : last], low = TOES[f];
      // down past an edge he turns on his toes as far as it takes; elsewhere the ground is in the barrel's way
      if (low) return { f, ang: null, turn: (Math.max(to, edge || low.flat === null ? -90 : low.flat) - at) * DEG, toes: true };
      return { f, ang: null, turn: (Math.max(-LEANS[on], Math.min(LEANS[on], to - at)) + sway) * DEG, up: bob };
    }
    if (d.on === "floor" && d.ride < 0) {
      if (this.bored < 0) return { f: ["look", "look", "rf60", "yoke"][g], ang: null };
      return { f: ["slung0", "slung2", "slung1", "slung2"][fl(4, 0.42)], ang: null };
    }
    return null;
  }
  /** What hangs on his back in that drawing, or goes under his arm. */
  private worn(f: string, sim: Sim, up: number, k: number): Pose["gun"] {
    const g = this.has;
    if (g < 2) return undefined;
    if (f === UNDER.f && g === 3 && sim.aim.on) return { key: "d." + ALONE[g], x: UNDER.x, y: UNDER.y, rot: up * DEG, s: 1, front: true };
    const w = BACK[f];
    // while he takes it, it isn't there yet
    if (!w || this.armed < DRAWN || (this.takes && this.took < NEW[g].at)) return undefined;
    return { key: "d." + ALONE[g], x: w[0], y: w[1], rot: w[2] * DEG + k * 0.05, s: ON_BACK[g], front: false };
  }

  pose(sim: Sim): Pose {
    const d = sim.dog, a = sim.aim, k = this.pick(sim), f = this.bare(k.f);
    const lip = d.haul > 0 ? d.lip : null, flat = f === "bounce1" && !d.on, hung = d.on === "chain" ? sim.hook(d.chain) : null;
    const face = d.roll > 0 ? d.way : lip ? lip.way : this.reels && !d.down ? this.shot.face : (d.on === "left" ? 1 : d.on === "right" ? -1 : !d.on && a.on ? Math.sign(a.dx) || d.face : d.face) * (k.back ? -1 : 1);
    const rot = k.turn ?? (k.ang === null ? 0 : k.ang - (LEAN[f] ?? 0) * DEG);
    // a held rest still breathes
    const calm = d.on && !a.on && !this.q.length ? Math.sin(this.life * 4.4) * 0.014 : 0;
    const s = Math.max(-0.5, Math.min(0.5, this.s)) + calm, side = !lip && (d.on === "left" || d.on === "right"), long = !d.on;
    // through a port he's as thin as the passage
    const thin = d.port < 0 || d.pass > PASS.up + 0.05 ? 0 : d.pass < PASS.in ? (d.pass / PASS.in) ** 2 : 1 - Math.max(0, d.pass - PASS.up) / 0.05;
    const out = (1 + s) * (1 + 0.6 * thin), across = (1 - s * 0.62) * (1 - 0.6 * thin);
    // the sword's drawings are held by his middle, so on the ground his feet are kept where they are as he's squashed
    const stands = this.fences && d.on === "floor", up = this.fences && !this.clings ? this.tall + (stands ? (this.tall + R) * ((side || long ? across : out) - 1) : 0) : k.up;
    const sx = thin ? across : side || long ? out : across, sy = thin ? out : side || long ? across : out, toes = TOES[f]?.toes ?? CROUCH.toes, toe = spun([toes[0] * sx, toes[1] * sy], rot);
    const foot: [number, number] | undefined = k.toes ? [d.x - toe[0] * face, d.y - R - toe[1]] : undefined;
    const slid: [number, number] | undefined = !d.on && Math.hypot(...this.slip) > 0.5 ? [d.x + this.slip[0], d.y + this.slip[1] + (up ?? 0)] : undefined;
    const gun = this.worn(f, sim, Math.atan2(a.dy, a.dx * face) / DEG, this.s * 3), tip: Pose["tip"] = gun?.front ? [gun.x + Math.cos(gun.rot) * UNDER.tip, gun.y + Math.sin(gun.rot) * UNDER.tip] : TIP[f];
    return { gun, tip, f: this.key(f), rot: rot * face, sx, sy, flip: face < 0, mid: !!k.mid, on: stands ? null : d.on, up, at: hung ? [hung[0] + d.sx, hung[1] + d.sy] : lip ? [lip.x + this.slip[0], lip.y + this.slip[1]] : flat ? this.flat : foot ?? slid };
  }
}

