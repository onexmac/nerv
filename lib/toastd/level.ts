// TOASTD's shaft: three worlds stacked, climbed from the bottom. A level is a list of whole painted pieces and where
// they stand; what each one collides with was measured from its own outline when the art was packed (scripts/toastd/
// pack.py), so the drawing and the ground are the same thing. Units: the shaft is 360 wide; y grows upward.

export type WorldKey = "O" | "B" | "R"; // the ship, the station, the enemy's fortress
export const W = 360;
/** Where a wall's lit edge stands, from the side of the shaft. */
export const WALL = 34;

export type Box = [x: number, y: number, w: number, h: number];
export type AtlasFrame = { t: number; x: number; y: number; w: number; h: number; ax: number; ay: number; s: number };
export type Atlas = { textures: { name: string; size: [number, number] }[]; frames: Record<string, AtlasFrame>; solid: Record<string, Box[]> };

/** A box he can't go through. y is its foot. */
export type Solid = { x: number; y: number; w: number; h: number; crate: number; /** a door's guards: solid until they are all down */ door?: number; /** a swap block: solid only on its turn */ swap?: 0 | 1 };
/** The pale carpet: moss in the ship, snow on the station, ash in the fortress. Where it grows he can land, and nowhere
 *  else (Marcos: "so player can identify where it can land"). `on` says how he'd hold it: a floor, a ceiling, or a wall
 *  at his left or right. It starts at x, y and runs `len` to the right, or up. */
export type Carpet = { world: WorldKey; on: "floor" | "ceil" | "left" | "right"; x: number; y: number; len: number; solids: number[]; crate: number; swap?: 0 | 1 };
/** A painted piece, by its middle. rot in quarter turns, clockwise. */
/** A spring band stretched along a wall: he comes off it as fast as he went in, at the same angle. */
export type Spring = { on: "left" | "right"; x: number; y: number; len: number; solid: number };
export type Piece = { key: string; x: number; y: number; flip: boolean; rot: number; scale: number; back?: boolean };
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
export type Foe = { kind: "drone" | "toaster" | "vac" | "cook"; x: number; y: number; a: number; b: number };
/** A checkpoint: a glass fire hydrant. `y` is where he has to be near. */
export type Hatch = { x: number; y: number; foot: number; /** the last one of its tower */ end?: boolean; /** nothing climbs to it: a room of its own begins there */ start?: boolean };
export type Stage = { world: WorldKey; from: number; to: number; name: string };
/** A room: the picture holds still on it, from its floor to the next. */
export type Room = { from: number; to: number; /** a pool table */ pool?: boolean; /** what it says as he gets there */ hint?: string };
export type Level = {
  stages: Stage[]; springs: Spring[]; rooms: Room[]; solids: Solid[]; carpets: Carpet[]; pieces: Piece[]; crates: Crate[]; spikes: Spikes[]; saws: Saw[]; mines: Mine[];
  coils: Coil[]; turrets: Turret[]; hatches: Hatch[]; foes: Foe[]; bones: { x: number; y: number }[]; fires: Fire[]; chains: Chain[]; zaps: Zap[]; doors: Door[]; swaps: Swap[]; top: number;
};

type Item =
  | [kind: "long" | "mid" | "small" | "col" | "crate", x: number, top: number]
  | [kind: "ledge" | "short", side: "L" | "R", top: number]
  | [kind: "spikes" | "spikes3", on: "up" | "down", x: number, y: number]
  | [kind: "spikes" | "spikes3", on: "L" | "R", y: number]
  | [kind: "grip", side: "L" | "R", from: number, to: number]
  | [kind: "spring", side: "L" | "R", from: number, to: number]
  | [kind: "hang", x: number, near: number]
  | [kind: "saw", x: number, y: number, tx: number, ty: number, period: number, phase?: number]
  | [kind: "mine", x: number, y: number]
  | [kind: "coil", x: number, y: number, phase: number]
  | [kind: "turret", side: "L" | "R", y: number]
  | [kind: "drone", x: number, y: number, sway: number]
  | [kind: "toaster" | "vac" | "cook", a: number, b: number, floor: number]
  | [kind: "fire", x: number, near: number, lap: number, phase?: number, way?: 1 | -1]
  | [kind: "chain", x: number, near: number, len: number]
  | [kind: "zap", x: number, floor: number, phase: number]
  | [kind: "door", y: number, a: number, b: number, c: number]
  | [kind: "swap", x: number, top: number, of: 0 | 1]
  | [kind: "bone", x: number, y: number]
  | [kind: "hatch", x: number, foot: number];

// Every room asks one thing. The way on is always up, and always in sight from where he holds on.
const SHIP: Item[] = [
  ["long", 100, 0], ["long", 262, 0],
  // to the left, to the right, to the middle: the sling
  ["ledge", "L", 170], ["ledge", "R", 340], ["grip", "L", 380, 480], ["mid", 170, 530],
  // the wall: one side bites, the other holds
  ["spikes", "R", 640], ["short", "L", 640], ["grip", "L", 690, 790], ["small", 214, 800], ["grip", "R", 830, 900],
  // the first boxes: only the shotgun opens this floor
  ["ledge", "R", 940], ["long", 130, 1120], ["crate", 254, 1120], ["crate", 303, 1120],
  ["hatch", 110, 1120],
  // a saw that crosses
  ["ledge", "L", 1290], ["grip", "R", 1320, 1400], ["saw", 100, 1390, 262, 1390, 3.2], ["ledge", "R", 1480],
  ["mid", 130, 1620], ["hang", 130, 1582], ["drone", 250, 1600, 40], ["spikes", "L", 1740], ["grip", "R", 1640, 1740], ["spikes3", "down", 230, 1757], ["small", 230, 1790],
  // the pillar: hold its side, then go round it
  ["grip", "L", 1810, 1890], ["col", 130, 1925], ["ledge", "R", 2000], ["saw", 180, 2060, 180, 2190, 2.4],
  ["grip", "R", 2100, 2190], ["short", "L", 2170], ["toaster", 190, 300, 2330], ["crate", 58, 2330], ["crate", 107, 2330], ["long", 230, 2330],
  ["hatch", 240, 2330],
];
const STATION: Item[] = [
  ["ledge", "L", 170], ["coil", 226, 250, 0], ["ledge", "R", 360], ["grip", "L", 280, 380],
  ["mine", 150, 440], ["mid", 110, 540], ["spikes", "R", 640], ["grip", "L", 590, 700], ["small", 240, 710],
  ["short", "L", 830], ["bone", 60, 880], ["coil", 180, 930, 0.5], ["grip", "R", 850, 930], ["ledge", "R", 1000],
  ["crate", 58, 1170], ["mine", 82, 1090], ["crate", 107, 1170], ["long", 220, 1170], ["hatch", 230, 1170], ["grip", "L", 1080, 1240],
  // walls only: from side to side between spikes
  ["spikes", "L", 1320], ["grip", "R", 1270, 1370], ["drone", 180, 1390, 60], ["grip", "L", 1430, 1530], ["spikes", "R", 1480], ["grip", "R", 1585, 1680], ["spikes", "L", 1640], ["small", 180, 1700],
  ["mine", 90, 1830], ["mine", 270, 1830], ["col", 180, 1890], ["grip", "R", 1900, 1990],
  ["ledge", "L", 2020], ["coil", 210, 2110, 0], ["coil", 280, 2110, 0.5], ["grip", "L", 2090, 2190], ["mid", 230, 2250], ["hang", 230, 2215], ["drone", 110, 2200, 34],
  ["spikes3", "down", 110, 2307], ["small", 110, 2335], ["grip", "R", 2320, 2400], ["ledge", "R", 2440],
  ["long", 122, 2600], ["crate", 236, 2600], ["crate", 285, 2600], ["hatch", 110, 2600],
];
const FORTRESS: Item[] = [
  ["ledge", "R", 170], ["turret", "L", 330], ["mid", 200, 360], ["grip", "L", 410, 470], ["short", "L", 480],
  ["saw", 110, 580, 250, 580, 2.2], ["grip", "R", 500, 600], ["ledge", "R", 670], ["drone", 170, 720, 50], ["spikes", "L", 760], ["small", 140, 830],
  ["turret", "R", 960], ["grip", "R", 830, 920], ["col", 200, 1010], ["ledge", "L", 1080], ["toaster", 180, 290, 1250],
  ["long", 230, 1250], ["crate", 72, 1250], ["crate", 121, 1250], ["hatch", 250, 1250],
  ["spikes", "R", 1400], ["grip", "L", 1340, 1450], ["saw", 120, 1420, 120, 1560, 1.8], ["short", "R", 1540], ["spikes", "L", 1660], ["grip", "R", 1600, 1690],
  ["small", 200, 1690], ["bone", 300, 1700], ["turret", "L", 1800], ["turret", "R", 1920], ["mid", 180, 1860], ["hang", 180, 1825],
  ["ledge", "L", 2020], ["saw", 180, 2140, 270, 2140, 1.6], ["saw", 180, 2140, 90, 2140, 1.6], ["grip", "L", 2130, 2230], ["ledge", "R", 2260],
  ["spikes3", "down", 130, 2342], ["mid", 130, 2380], ["grip", "R", 2330, 2430], ["short", "L", 2510], ["grip", "R", 2520, 2610],
  ["long", 200, 2660], ["hatch", 200, 2660],
];

// The pool rooms (eva01): bare walls, and bands that throw him back. Each table is one room, floor to floor, and asks for
// one more cushion than the last (scripts/toastd/pool.mjs plays them, with the bands and without).
const TABLE = 540;
const POOL: Item[][] = [
  // one: a slab over his head with spikes on its corner; the way round is off the left wall, and so is the way out
  [["long", 100, 0], ["long", 262, 0], ["hatch", 270, 0], ["spikes", "up", 93, 0], ["long", 241, 200], ["spikes3", "up", 177, 200], ["spring", "L", 60, 510]],
  // two: left, right, and into the pocket
  [["long", 241, 0], ["hatch", 241, 0], ["spring", "L", 70, 260], ["spring", "R", 220, 400], ["grip", "L", 430, 530]],
  // one and one, past a saw
  [["long", 241, 0], ["hatch", 241, 0], ["spring", "L", 70, 270], ["saw", 180, 170, 180, 450, 3], ["grip", "R", 390, 480], ["spring", "L", 400, 530]],
  // three in one go
  [["long", 241, 0], ["hatch", 241, 0], ["spring", "L", 70, 240], ["mine", 180, 330], ["spring", "R", 336, 440], ["spring", "L", 460, 535]],
];
// The rooms (eva01): one new thing in each, floor to floor, each on its own, in a world it stands out from: fire on blue,
// sparks on orange, the enemy in his red. The way out is
// the hatch on the slab at the top (scripts/toastd/rooms.mjs plays them all).
export const ROOMS: { name: string; short: string; hint: string; world: WorldKey; h: number; items: Item[] }[] = [
  { name: "Rolling fire", short: "Fire", hint: "It never stops rolling: land behind it", world: "B", h: 560, items: [
    ["hatch", 280, 0], ["mid", 112, 150], ["fire", 112, 150, 3.4, 0], ["small", 262, 285], ["fire", 262, 285, 2.7, 0.3, -1], ["mid", 120, 415], ["fire", 120, 415, 3.6, 0], ["fire", 120, 415, 3.6, 0.5], ["grip", "R", 400, 490]] },
  { name: "The chain", short: "Chain", hint: "Fly into the chain: he takes hold, and swings", world: "O", h: 680, items: [
    ["hatch", 80, 0], ["small", 180, 440], ["spikes3", "up", 180, 440], ["chain", 180, 410, 86], ["chain", 236, 640, 96]] },
  { name: "Live floors", short: "Shock", hint: "It crackles before it bites", world: "O", h: 560, items: [
    ["hatch", 280, 0], ["long", 136, 150], ["zap", 92, 150, 0], ["zap", 180, 150, 0.5], ["mid", 272, 285], ["zap", 272, 285, 0.25], ["long", 136, 415], ["zap", 92, 415, 0.5], ["zap", 180, 415, 0]] },
  { name: "Bad vacuums", short: "Vac", hint: "It charges at what it sees. The shotgun ends it", world: "R", h: 560, items: [
    ["hatch", 280, 0], ["long", 118, 160], ["vac", 62, 176, 160], ["long", 242, 340], ["vac", 184, 300, 340], ["grip", "L", 350, 440]] },
  { name: "Pressure cookers", short: "Pot", hint: "Its spikes peek out first. Shoot it while they are out", world: "R", h: 600, items: [
    ["hatch", 280, 0], ["long", 118, 150], ["cook", 64, 172, 150], ["mid", 262, 290], ["cook", 240, 284, 290], ["long", 122, 440], ["cook", 66, 178, 440]] },
  { name: "Door guards", short: "Door", hint: "Count their lamps: one first, then two, then three", world: "R", h: 640, items: [
    ["hatch", 280, 0], ["ledge", "L", 110], ["door", 270, 2, 1, 3], ["mid", 180, 380], ["door", 530, 3, 1, 2]] },
  { name: "Swap blocks", short: "Swap", hint: "Every sling swaps the blocks", world: "B", h: 600, items: [
    ["hatch", 280, 0], ["swap", 90, 160, 1], ["swap", 131.5, 160, 1], ["swap", 230, 290, 0], ["swap", 271.5, 290, 0], ["swap", 90, 420, 1], ["swap", 131.5, 420, 1], ["short", "R", 440],
    ["swap", 54.8, 600, 0], ["swap", 96.3, 600, 0], ["swap", 137.8, 600, 0]] },
];
/** Between one room and the next: enough for each to keep its own sky. */
const APART = 1000;
const SHIP_TOP = 2330, STATION_TOP = 2600, FORTRESS_TOP = 2660;
const CRATE = 0.77;
/** How big the electrodes are drawn, and a swap block's side. */
export const ZAP = 0.8, SWAP = 41.2;
/** How far under its slab a chain's ring is. */
export const RING = 26;

export function buildLevel(atlas: Atlas): Level {
  const L: Level = { stages: [], springs: [], rooms: [], solids: [], carpets: [], pieces: [], crates: [], spikes: [], saws: [], mines: [], coils: [], turrets: [], hatches: [], foes: [], bones: [], fires: [], chains: [], zaps: [], doors: [], swaps: [], top: 0 };
  const size = (key: string) => { const f = atlas.frames[key]; return { w: f.w / f.s, h: f.h / f.s }; };
  const solid = (x: number, y: number, w: number, h: number, crate = -1) => L.solids.push({ x, y, w, h, crate }) - 1;

  // the walls first: 0 is the left one, 1 the right one
  const top = SHIP_TOP + STATION_TOP + FORTRESS_TOP, pool = top + 1800, end = pool + POOL.length * TABLE, high = end + ROOMS.reduce((n, r) => n + r.h + APART, 0) + 2200;
  solid(-200, -600, 200 + WALL, high);
  solid(W - WALL, -600, 200 + WALL, high);

  /** The box over this spot whose underside is nearest to that height. */
  const below = (x: number, y: number) => L.solids.map((s, i) => ({ s, i })).filter(({ s, i }) => i > 1 && x > s.x && x < s.x + s.w).sort((a, b) => Math.abs(a.s.y - y) - Math.abs(b.s.y - y))[0];
  const put = (w: WorldKey, base: number, items: Item[]) => {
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
      } else if (k === "grip") {
        const left = it[1] === "L";
        L.carpets.push({ world: w, on: left ? "left" : "right", x: left ? WALL : W - WALL, y: base + it[2], len: it[3] - it[2], solids: [left ? 0 : 1], crate: -1 });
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
      else if (k === "turret") L.turrets.push({ x: it[1] === "L" ? WALL + 12 : W - WALL - 12, y: base + it[2], dir: it[1] === "L" ? 1 : -1 });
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
      else if (k === "hatch") L.hatches.push({ x: it[1], y: base + it[2] + 33, foot: base + it[2] });
    }
  };

  // the floor he starts on goes down out of sight
  for (let i = 1; i < 6; i++) for (const x of i % 2 ? [40, 200, 340] : [100, 262]) {
    const s = size("O.long");
    L.pieces.push({ key: "O.long", x, y: -i * 38 - s.h / 2, flip: i % 2 > 0, rot: 0, scale: 1, back: true });
  }
  const S = SHIP_TOP, B = STATION_TOP;
  put("O", 0, SHIP);
  put("B", S, STATION);
  put("R", S + B, FORTRESS);
  L.hatches[L.hatches.length - 1].end = true;
  // what a room of its own stands on, out of sight
  const cellar = (w: WorldKey, y: number) => { for (let i = 1; i < 6; i++) for (const x of i % 2 ? [40, 200, 340] : [100, 262]) L.pieces.push({ key: `${w}.long`, x, y: y - i * 38 - size(`${w}.long`).h / 2, flip: i % 2 > 0, rot: 0, scale: 1, back: true }); };
  cellar("B", pool);
  POOL.forEach((items, i) => { put("B", pool + i * TABLE, items); L.rooms.push({ from: pool + i * TABLE, to: pool + (i + 1) * TABLE, pool: true }); });
  put("B", end, [["long", 241, 0], ["hatch", 278, 0]]);
  L.hatches[L.hatches.length - 1].end = true;
  L.stages = [
    { world: "O", name: "The ship", from: -400, to: S + 70 }, { world: "B", name: "The station", from: S + 70, to: S + B + 70 }, { world: "R", name: "The fortress", from: S + B + 70, to: top + 1200 },
    { world: "B", name: "Pool", from: top + 1200, to: end + 340 },
  ];
  L.hatches.find((q) => q.foot === pool)!.start = true;
  let at = end + APART;
  for (const r of ROOMS) {
    cellar(r.world, at);
    put(r.world, at, [["long", 100, 0], ["long", 262, 0], ["long", 241, r.h], ...r.items, ["hatch", 276, r.h]]);
    const mine = L.hatches.filter((q) => q.foot >= at);
    mine[0].start = true; mine[mine.length - 1].end = true;
    L.rooms.push({ from: at, to: at + r.h, hint: r.hint });
    // the clouds between two skies hang halfway, out of both pictures (view.ts puts them a little over a stage's end)
    L.stages.push({ world: r.world, name: r.name, from: L.stages[L.stages.length - 1].to, to: at + r.h + 340 });
    at += r.h + APART;
  }
  L.top = top;
  return L;
}
