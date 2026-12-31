// TOASTD's shaft: rooms stacked in three worlds, climbed from the bottom, each a lesson (sections.ts), and in the ceiling of each
// a wheel with a passage through it, the only way on. A level is a list of whole painted pieces and where they stand; what each one collides with was measured from its
// own outline when the art was packed (scripts/toastd/pack.py), so the drawing and the ground are the same thing. Units: the
// shaft is 360 wide; y grows upward.
import { SECTIONS } from "./sections";

export type WorldKey = "O" | "B" | "R"; // the ship, the station, the enemy's fortress
export const W = 360;
/** Where a wall's lit edge stands, from the side of the shaft. */
export const WALL = 34;

export type Box = [x: number, y: number, w: number, h: number];
export type AtlasFrame = { t: number; x: number; y: number; w: number; h: number; ax: number; ay: number; s: number };
export type Atlas = { textures: { name: string; size: [number, number] }[]; frames: Record<string, AtlasFrame>; solid: Record<string, Box[]> };

/** A box he can't go through. y is its foot. */
export type Solid = { x: number; y: number; w: number; h: number; crate: number; /** a door's guards: solid until they are all down */ door?: number; /** a swap block: solid only on its turn */ swap?: 0 | 1; /** the frame of a port */ gate?: number };
/** The pale carpet: moss in the ship, snow on the station, ash in the fortress. Where it grows he can land, and nowhere
 *  else (Marcos: "so player can identify where it can land"). `on` says how he'd hold it: a floor, a ceiling, or a wall
 *  at his left or right. It starts at x, y and runs `len` to the right, or up. */
export type Carpet = { world: WorldKey; on: "floor" | "ceil" | "left" | "right"; x: number; y: number; len: number; solids: number[]; crate: number; swap?: 0 | 1; /** ice: it holds him for a moment, and then he slides off its foot */ ice?: true };
/** A painted piece, by its middle. rot in quarter turns, clockwise. */
/** A spring band stretched along a wall: he comes off it as fast as he went in, at the same angle. */
export type Spring = { on: "left" | "right"; x: number; y: number; len: number; solid: number };
export type Piece = { key: string; x: number; y: number; flip: boolean; rot: number; scale: number; back?: boolean; /** only a slice of it, in shares of its box, and how far it reaches under its point */ part?: [number, number, number, number]; tall?: number };
export type Crate = { key: string; x: number; y: number; scale: number; solids: number[] };
export type Spikes = { x: number; y: number; w: number; h: number; nx: number; ny: number };
export type Saw = { key: string; x: number; y: number; tx: number; ty: number; period: number; phase: number; r: number };
export type Mine = { key: string; x: number; y: number; r: number };
export type Coil = { x: number; y: number; w: number; h: number; phase: number };
export type Turret = { x: number; y: number; dir: 1 | -1 };
/** A fireball that rolls round and round a platform: the box it goes about, how long a lap takes, where it starts, and which way (1 is clockwise). */
export type Fire = { x: number; y: number; w: number; h: number; lap: number; phase: number; way: 1 | -1 };
/** A chain he can swing from: the ring it turns in, and how far down its grip is. */
export type Chain = { x: number; y: number; len: number };
/** Electrodes along a floor, by the middle of its foot. */
export type Zap = { x: number; y: number; w: number; phase: number };
/** Three ovens hand in hand across the shaft; order[i] says when it wants to be shot. */
export type Door = { y: number; order: [number, number, number] };
/** A block that's there on one sling and gone on the next, by its middle. Kind 0 has the round lamp, 1 the diamond. */
export type Swap = { x: number; y: number; kind: 0 | 1; solid: number };
/** A guard: a drone that hovers about its place, or one that keeps to its floor from a to b: a toaster, a vacuum cleaner, an armoured cooker. */
export type Foe = { kind: "drone" | "toaster" | "vac" | "cook"; x: number; y: number; a: number; b: number; /** one of an ambush: the wall it comes out of */ from?: number };
/** A checkpoint: a glass fire hydrant that comes up on a port once it has locked behind him. */
export type Hatch = { x: number; foot: number; /** the last one */ end?: boolean };
/** What he carries, one at a time: nothing, the shotgun, the musket, the sniper. */
export type Gun = 0 | 1 | 2 | 3;
export type Pickup = { x: number; y: number; kind: Gun };
/** Live current from one end to the other. Only a ball gets through it. With a phase it comes and goes; without one it never rests. */
export type Beam = { x: number; y: number; tx: number; ty: number; phase: number | null };
/** A power cell: while it's lit, its room's port stays shut. `back` is how many seconds it stays dead (0 is for good). */
export type Cell = { x: number; y: number; flat: boolean; gate: number; back: number };
/** A room's way out, in its ceiling: a round hole with a wheel in it that has a passage cut through. Touch it anywhere and it takes
 *  him: through as a ball, out on top, and down on his feet beside it. The wheel spins and locks behind him and a hydrant comes up
 *  on it, so he always arrives on a clean floor and nothing he flew at on the way can matter (Marcos, 30 Dec: "a hole that spin locks
 *  itself up, no overflow of the character into a hazard above. Hydrant on top of the hole"). Before that only its cells, its
 *  turrets or an ambush keep it shut. */
export type Gate = { x: number; /** the floor it's in, which is the next room's */ top: number; world: WorldKey; /** the side he comes down on */ side: 1 | -1; /** its frame */ solid: number; cells: number[]; /** turrets it lives off, as it does off a cell */ turrets: number[] };
/** An ambush: how high he has to stand for it, and who comes: all of `first` the first time, `again` when he's back. `wait` is each one's own. */
export type Trap = { y: number; first: number[]; again: number[]; wait: Map<number, number> };
export type Stage = { world: WorldKey; from: number; to: number; name: string };
/** A room, from its floor to the next. */
export type Room = { from: number; to: number; name: string; world: WorldKey; /** lava comes up through it once he slings: after so many seconds, that fast */ lava?: { wait: number; speed: number }; /** where he stands as it begins */ x: number; /** what he carries as he comes in */ gun: Gun; /** what it says as he gets there */ hint?: string; /** and what he has to do before those words go (./game.ts, `DONE`); without it they go by themselves */ learn?: string; /** in the first ones, the moss on its way up, in order (./beckon.ts) */ stops: Carpet[] };
export type Level = {
  stages: Stage[]; springs: Spring[]; rooms: Room[]; solids: Solid[]; carpets: Carpet[]; pieces: Piece[]; crates: Crate[]; spikes: Spikes[]; saws: Saw[]; mines: Mine[];
  coils: Coil[]; turrets: Turret[]; hatches: Hatch[]; foes: Foe[]; bones: { x: number; y: number }[]; fires: Fire[]; chains: Chain[]; zaps: Zap[]; doors: Door[]; swaps: Swap[]; top: number;
  guns: Pickup[]; beams: Beam[]; cells: Cell[]; gates: Gate[]; traps: (Trap | null)[];
};

export type Item =
  | [kind: "long" | "mid" | "small" | "col" | "crate", x: number, top: number]
  | [kind: "ledge" | "short", side: "L" | "R", top: number]
  | [kind: "spikes" | "spikes3", on: "up" | "down", x: number, y: number]
  | [kind: "spikes" | "spikes3", on: "L" | "R", y: number]
  | [kind: "grip", side: "L" | "R", from: number, to: number]
  | [kind: "ice", side: "L" | "R", from: number, to: number]
  | [kind: "spring", side: "L" | "R", from: number, to: number]
  | [kind: "hang", x: number, near: number]
  | [kind: "saw", x: number, y: number, tx: number, ty: number, period: number, phase?: number]
  | [kind: "mine", x: number, y: number]
  | [kind: "coil", x: number, y: number, phase: number]
  | [kind: "turret", side: "L" | "R", y: number, /** its room's port lives off it */ feeds?: boolean]
  | [kind: "drone", x: number, y: number, sway: number]
  | [kind: "toaster" | "vac" | "cook", a: number, b: number, floor: number]
  | [kind: "fire", x: number, near: number, lap: number, phase?: number, way?: 1 | -1]
  | [kind: "chain", x: number, near: number, len: number]
  | [kind: "zap", x: number, floor: number, phase: number]
  | [kind: "door", y: number, a: number, b: number, c: number]
  | [kind: "swap", x: number, top: number, of: 0 | 1]
  | [kind: "bone", x: number, y: number]
  | [kind: "beam", way: "v" | "h", at: number, from: number, to: number, phase?: number]
  | [kind: "cell", x: number, y: number, flat?: boolean, back?: number]
  | [kind: "gun", of: 1 | 2 | 3, x: number, top: number]
  /** a drone of the room's ambush: when it comes (0 the first time, 1 after that), its place, which wall it comes out of, and after how long */
  | [kind: "wave", time: 0 | 1, x: number, y: number, side: "L" | "R", wait: number]
  | [kind: "trap", y: number];
/** One step of a room's ideal way up. */
export type Step = [how: string, x?: number, y?: number];
/** A lesson: what it's called, what it teaches (for the proof, scripts/toastd/lessons.mjs), how high it is, where its port is and which side he comes down on up there, and what's in it. */
export type Section = { name: string; world: WorldKey; h: number; /** lava: how long after his first sling it comes, and how fast */ lava?: [wait: number, speed: number]; out: [x: number, side: 1 | -1]; hint?: string; /** what those words ask for: they stay till he has done it */ learn?: string; items: Item[]; /** the ideal way up, a step at a time: what he does, and the place it leaves him at (scripts/toastd/route.mjs plays it). A sling may
   *  say what he does on the way: "sling roll", "sling slash", "sling again" (his second jump). A step that stays put has no place. */ route?: Step[]; /** taken away one at a time, nobody gets out without it */ needs: string[]; /** pieces that are there for another reason than the way up, and why */ spare?: Record<number, string>; /** more than one second jump, each to the inch, gets past what it teaches: that's his to find */ skip?: true; };

const CRATE = 0.77;
/** How big the electrodes are drawn, and a swap block's side. */
export const ZAP = 0.8, SWAP = 41.2;
/** How far under its slab a chain's ring is. */
export const RING = 26;

/** A port, by the middle of its hole: how wide its frame is, how far down from the floor it goes, and how far beside it he comes down. */
export const PORT = { wide: 137, tall: 123, land: 66 };

/** The tower, or some of its rooms alone, for the proofs: from a room on, with what he has on him by then. */
export function buildLevel(atlas: Atlas, sections: Section[] = SECTIONS, start: { x: number; gun: Gun } = { x: 120, gun: 0 }): Level {
  const L: Level = { stages: [], springs: [], rooms: [], solids: [], carpets: [], pieces: [], crates: [], spikes: [], saws: [], mines: [], coils: [], turrets: [], hatches: [], foes: [], bones: [], fires: [], chains: [], zaps: [], doors: [], swaps: [], top: 0, guns: [], beams: [], cells: [], gates: [], traps: [] };
  const size = (key: string) => { const f = atlas.frames[key]; return { w: f.w / f.s, h: f.h / f.s }; };
  const solid = (x: number, y: number, w: number, h: number, crate = -1) => L.solids.push({ x, y, w, h, crate }) - 1;

  // the walls first: 0 is the left one, 1 the right one
  const top = sections.reduce((n, r) => n + r.h, 0);
  L.top = top;
  solid(-200, -600, 200 + WALL, top + 2200);
  solid(W - WALL, -600, 200 + WALL, top + 2200);

  /** The box over this spot whose underside is nearest to that height. */
  const below = (x: number, y: number) => L.solids.map((s, i) => ({ s, i })).filter(({ s, i }) => i > 1 && x > s.x && x < s.x + s.w).sort((a, b) => Math.abs(a.s.y - y) - Math.abs(b.s.y - y))[0];
  let gun = start.gun;
  const put = (w: WorldKey, base: number, items: Item[], room = 0) => {
    for (const it of items) {
      const k = it[0], key = `${w}.${k}`;
      if (k === "long" || k === "mid" || k === "small" || k === "col" || k === "crate") {
        const [, x, t] = it, top = base + t, sc = k === "crate" ? CRATE : 1, s = size(key);
        const [bx, by, bw, bh] = atlas.solid[key][0];
        const left = x - (s.w * sc) / 2, head = top + by * sc;
        const id = solid(left + bx * sc, top - bh * sc, bw * sc, bh * sc, k === "crate" ? L.crates.length : -1);
        const x0 = left + bx * sc, bwide = bw * sc;
        L.carpets.push({ world: w, on: "floor", x: x0, y: top, len: bwide, solids: [id], crate: k === "crate" ? L.crates.length : -1 });
        // a pillar is a climbing post: both its sides hold
        if (k === "col") for (const on of ["left", "right"] as const) L.carpets.push({ world: w, on, x: on === "left" ? x0 + bwide : x0, y: top - bh + 4, len: bh - 8, solids: [id], crate: -1 });
        if (k === "crate") L.crates.push({ key, x, y: head - (s.h * sc) / 2, scale: sc, solids: [id] });
        else L.pieces.push({ key, x, y: head - s.h / 2, flip: false, rot: 0, scale: 1 });
      } else if (k === "ledge" || k === "short") {
        const [, side, t] = it, top = base + t, s = size(key), left = side === "L";
        // its cut end stands inside the wall
        const x0 = left ? WALL - 24 : W - WALL + 24 - s.w;
        const by = atlas.solid[key][0][1];
        const ids = atlas.solid[key].map(([bx, , bw, bh]) => solid(left ? x0 + bx : x0 + s.w - bx - bw, top - bh, bw, bh));
        const end = Math.max(...atlas.solid[key].map(([bx, , bw]) => bx + bw)) - 24;
        L.carpets.push({ world: w, on: "floor", x: left ? WALL : W - WALL - end, y: top, len: end, solids: ids, crate: -1 });
        L.pieces.push({ key, x: x0 + s.w / 2, y: top + by - s.h / 2, flip: !left, rot: 0, scale: 1 });
      } else if (k === "spikes" || k === "spikes3") {
        const s = size(key), on = it[1];
        if (on === "up" || on === "down") {
          const x = it[2], y = base + (it[3] as number), up = on === "up";
          L.pieces.push({ key, x, y: y + (up ? s.h / 2 - 3 : 3 - s.h / 2), flip: false, rot: up ? 0 : 2, scale: 1 });
          L.spikes.push({ x: x - s.w / 2 + 5, y: up ? y : y - s.h + 9, w: s.w - 10, h: s.h - 9, nx: 0, ny: up ? 1 : -1 });
        } else {
          const y = base + (it[2] as number), left = on === "L";
          L.pieces.push({ key, x: left ? WALL + s.h / 2 - 6 : W - WALL - s.h / 2 + 6, y, flip: false, rot: left ? 1 : 3, scale: 1 });
          L.spikes.push({ x: left ? WALL - 4 : W - WALL + 4 - (s.h - 11), y: y - s.w / 2 + 5, w: s.h - 11, h: s.w - 10, nx: left ? 1 : -1, ny: 0 });
        }
      } else if (k === "grip" || k === "ice") {
        const left = it[1] === "L";
        L.carpets.push({ world: w, on: left ? "left" : "right", x: left ? WALL : W - WALL, y: base + it[2], len: it[3] - it[2], solids: [left ? 0 : 1], crate: -1, ...(k === "ice" ? { ice: true } : {}) });
      } else if (k === "spring") {
        const left = it[1] === "L";
        L.springs.push({ on: left ? "left" : "right", x: left ? WALL : W - WALL, y: base + it[2], len: it[3] - it[2], solid: left ? 0 : 1 });
      } else if (k === "hang") {
        // the underside nearest to where it was asked for
        const under = below(it[1], base + it[2]);
        L.carpets.push({ world: w, on: "ceil", x: under.s.x, y: under.s.y, len: under.s.w, solids: [under.i], crate: -1 });
      } else if (k === "saw") {
        const [, x, y, tx, ty, period, phase = 0] = it;
        L.saws.push({ key: w === "B" ? "O.saw" : key, x, y: base + y, tx, ty: base + ty, period, phase, r: 27 });
      } else if (k === "mine") L.mines.push({ key: w === "R" ? "O.mine" : key, x: it[1], y: base + it[2], r: 19 });
      else if (k === "coil") { const s = size("B.coil"); L.coils.push({ x: it[1], y: base + it[2], w: s.w * 0.62, h: s.h * 0.8, phase: it[3] }); }
      else if (k === "turret") { if (it[3]) L.gates[room].turrets.push(L.turrets.length); L.turrets.push({ x: it[1] === "L" ? WALL + 12 : W - WALL - 12, y: base + it[2], dir: it[1] === "L" ? 1 : -1 }); }
      else if (k === "drone") L.foes.push({ kind: k, x: it[1], y: base + it[2], a: it[1] - it[3], b: it[1] + it[3] });
      else if (k === "fire") {
        const [, x, near, lap, phase = 0, way = 1] = it, s = L.solids.filter((s) => x > s.x && x < s.x + s.w && s.h < 200).sort((a, b) => Math.abs(a.y + a.h - base - near) - Math.abs(b.y + b.h - base - near))[0];
        L.fires.push({ x: s.x, y: s.y, w: s.w, h: s.h, lap, phase, way });
      } else if (k === "chain") L.chains.push({ x: it[1], y: below(it[1], base + it[2]).s.y - RING, len: it[3] - RING });
      else if (k === "zap") L.zaps.push({ x: it[1], y: base + it[2], w: (size("p.zap0").w - 4) * ZAP, phase: it[3] });
      else if (k === "door") { L.solids[solid(WALL, base + it[1] - 19, W - WALL * 2, 38)].door = L.doors.length; L.doors.push({ y: base + it[1], order: [it[2], it[3], it[4]] }); }
      else if (k === "swap") {
        const [, x, t, kind] = it, id = solid(x - SWAP / 2, base + t - SWAP, SWAP, SWAP);
        L.solids[id].swap = kind;
        L.swaps.push({ x, y: base + t - SWAP / 2, kind, solid: id });
        L.carpets.push({ world: w, on: "floor", x: x - SWAP / 2, y: base + t, len: SWAP, solids: [id], crate: -1, swap: kind });
      } else if (k === "toaster" || k === "vac" || k === "cook") L.foes.push({ kind: k, x: (it[1] + it[2]) / 2, y: base + it[3], a: it[1], b: it[2] });
      else if (k === "bone") L.bones.push({ x: it[1], y: base + it[2] });
      else if (k === "beam") { const [, way, at, from, to, phase = null] = it; L.beams.push(way === "v" ? { x: at, y: base + from, tx: at, ty: base + to, phase } : { x: from, y: base + at, tx: to, ty: base + at, phase }); }
      else if (k === "cell") { const [, x, y, flat = false, back = 0] = it; L.gates[room].cells.push(L.cells.length); L.cells.push({ x, y: base + y, flat, gate: room, back }); }
      else if (k === "gun") { gun = it[1]; L.guns.push({ x: it[2], y: base + it[3] + 34, kind: gun }); }
      else if (k === "trap") L.traps[room] = { y: base + it[1], first: [], again: [], wait: new Map() };
      else if (k === "wave") {
        const [, time, x, y, side, wait] = it, t = L.traps[room]!;
        t[time ? "again" : "first"].push(L.foes.length); t.wait.set(L.foes.length, wait);
        L.foes.push({ kind: "drone", x, y: base + y, a: x - 26, b: x + 26, from: side === "L" ? WALL - 30 : W - WALL + 30 });
      }
    }
  };

  // the floor he starts on goes down out of sight
  for (let i = 1; i < 6; i++) for (const x of i % 2 ? [40, 200, 340] : [100, 262]) {
    const s = size("O.long");
    L.pieces.push({ key: "O.long", x, y: -i * 38 - s.h / 2, flip: i % 2 > 0, rot: 0, scale: 1, back: true });
  }
  put("O", 0, [["long", 100, 0], ["long", 262, 0]]);
  // each room, and over it the floor of the next, with the port in it
  const NAMES: Record<WorldKey, string> = { O: "The ship", B: "The station", R: "The fortress" };
  const sword = sections.findIndex((r) => r.needs.includes("slash"));
  let at = 0, x = start.x;
  sections.forEach((r, i) => {
    const next = sections[i + 1], w = next?.world ?? r.world, key = `${w}.deck`, s = size(key), head = at + r.h, [px, side] = r.out, flip = i % 2 > 0;
    // as thick as the port's frame, and laid from either side up to it: behind the frame there's only its hole
    solid(WALL - 4, head - PORT.tall, W - WALL * 2 + 8, PORT.tall);
    for (const [a, b] of [[W / 2 - s.w / 2, px - PORT.wide * 0.41], [px + PORT.wide * 0.41, W / 2 + s.w / 2]]) {
      const [u, v] = [a, b].map((q) => 0.5 + ((flip ? -1 : 1) * (q - W / 2)) / s.w);
      L.pieces.push({ key, x: W / 2, y: head + 0.6, flip, rot: 0, scale: 1, part: [Math.min(u, v), 0, Math.max(u, v), 1], tall: s.h });
    }
    const frame = solid(px - PORT.wide / 2, head - PORT.tall, PORT.wide, PORT.tall);
    L.solids[frame].gate = i;
    L.gates.push({ x: px, top: head, world: w, side, solid: frame, cells: [], turrets: [] });
    L.hatches.push({ x: px, foot: head, end: !next });
    // the port is bare metal in the middle of it
    for (const [a, b] of [[WALL, px - PORT.wide / 2], [px + PORT.wide / 2, W - WALL]]) if (b - a > 14) L.carpets.push({ world: w, on: "floor", x: a, y: head, len: b - a, solids: [frame - 1], crate: -1 });
    L.traps.push(null);
    L.rooms.push({ from: at, to: head, name: r.name, world: r.world, x, gun, hint: r.hint, learn: r.learn, stops: [], ...(r.lava ? { lava: { wait: r.lava[0], speed: r.lava[1] } } : {}) });
    put(r.world, at, r.items, i);
    // until a tap means the sword, his way up is shown to him: the holds of the room's own route
    if (i < sword) for (const q of r.route ?? []) if (q.length > 2) {
      const [, X, Y] = q as [string, number, number], y = at + Y, c = L.carpets.find((c) => (c.on === "floor" ? Math.abs(c.y - y) < 3 && X > c.x - 12 && X < c.x + c.len + 12 : c.on !== "ceil" && Math.abs(c.x - X) < 3 && y > c.y - 12 && y < c.y + c.len + 12));
      if (c && Y < r.h && !L.rooms[i].stops.includes(c)) L.rooms[i].stops.push(c);
    }
    x = px + side * PORT.land;
    if (!next || next.world !== r.world) L.stages.push({ world: r.world, name: NAMES[r.world], from: L.stages.length ? L.stages[L.stages.length - 1].to : -400, to: next ? head - 16 : head + 1200 });
    at = head;
  });
  return L;
}
