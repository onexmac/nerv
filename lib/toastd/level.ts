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
export type Solid = { x: number; y: number; w: number; h: number; crate: number };
/** The pale carpet: moss in the ship, snow on the station, ash in the fortress. Where it grows he can land, and nowhere
 *  else (Marcos: "so player can identify where it can land"). `on` says how he'd hold it: a floor, a ceiling, or a wall
 *  at his left or right. It starts at x, y and runs `len` to the right, or up. */
export type Carpet = { world: WorldKey; on: "floor" | "ceil" | "left" | "right"; x: number; y: number; len: number; solids: number[]; crate: number };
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
/** A guard: a drone that hovers about its place, or a toaster that walks its floor from a to b. */
export type Foe = { kind: "drone" | "toaster"; x: number; y: number; a: number; b: number };
export type Hatch = { key: string; x: number; y: number; foot: number; /** the last one of its tower */ end?: boolean };
export type Stage = { world: WorldKey; from: number; to: number; name: string };
/** A room: the picture holds still on it, from its floor to the next. */
export type Room = { from: number; to: number };
export type Level = {
  stages: Stage[]; springs: Spring[]; rooms: Room[]; solids: Solid[]; carpets: Carpet[]; pieces: Piece[]; crates: Crate[]; spikes: Spikes[]; saws: Saw[]; mines: Mine[];
  coils: Coil[]; turrets: Turret[]; hatches: Hatch[]; foes: Foe[]; bones: { x: number; y: number }[]; top: number;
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
  | [kind: "toaster", a: number, b: number, floor: number]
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
const SHIP_TOP = 2330, STATION_TOP = 2600, FORTRESS_TOP = 2660;
const CRATE = 0.77;

export function buildLevel(atlas: Atlas): Level {
  const L: Level = { stages: [], springs: [], rooms: [], solids: [], carpets: [], pieces: [], crates: [], spikes: [], saws: [], mines: [], coils: [], turrets: [], hatches: [], foes: [], bones: [], top: 0 };
  const size = (key: string) => { const f = atlas.frames[key]; return { w: f.w / f.s, h: f.h / f.s }; };
  const solid = (x: number, y: number, w: number, h: number, crate = -1) => L.solids.push({ x, y, w, h, crate }) - 1;

  // the walls first: 0 is the left one, 1 the right one
  const top = SHIP_TOP + STATION_TOP + FORTRESS_TOP, pool = top + 1800, end = pool + POOL.length * TABLE;
  solid(-200, -600, 200 + WALL, end + 2200);
  solid(W - WALL, -600, 200 + WALL, end + 2200);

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
        const x = it[1], y = base + it[2], under = L.solids.map((s, i) => ({ s, i })).filter(({ s }) => x > s.x && x < s.x + s.w).sort((a, b) => Math.abs(a.s.y - y) - Math.abs(b.s.y - y))[0];
        L.carpets.push({ world: w, on: "ceil", x: under.s.x, y: under.s.y, len: under.s.w, solids: [under.i], crate: -1 });
      } else if (k === "saw") {
        const [, x, y, tx, ty, period, phase = 0] = it;
        L.saws.push({ key: w === "B" ? "O.saw" : key, x, y: base + y, tx, ty: base + ty, period, phase, r: 27 });
      } else if (k === "mine") L.mines.push({ key: w === "R" ? "O.mine" : key, x: it[1], y: base + it[2], r: 19 });
      else if (k === "coil") { const s = size("B.coil"); L.coils.push({ x: it[1], y: base + it[2], w: s.w * 0.62, h: s.h * 0.8, phase: it[3] }); }
      else if (k === "turret") L.turrets.push({ x: it[1] === "L" ? WALL + 12 : W - WALL - 12, y: base + it[2], dir: it[1] === "L" ? 1 : -1 });
      else if (k === "drone") L.foes.push({ kind: k, x: it[1], y: base + it[2], a: it[1] - it[3], b: it[1] + it[3] });
      else if (k === "toaster") L.foes.push({ kind: k, x: (it[1] + it[2]) / 2, y: base + it[3], a: it[1], b: it[2] });
      else if (k === "bone") L.bones.push({ x: it[1], y: base + it[2] });
      else if (k === "hatch") L.hatches.push({ key, x: it[1], y: base + it[2] + size(key).h / 2 - 5, foot: base + it[2] });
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
  for (let i = 1; i < 6; i++) for (const x of i % 2 ? [40, 200, 340] : [100, 262]) L.pieces.push({ key: "B.long", x, y: pool - i * 38 - size("B.long").h / 2, flip: i % 2 > 0, rot: 0, scale: 1, back: true });
  POOL.forEach((items, i) => { put("B", pool + i * TABLE, items); L.rooms.push({ from: pool + i * TABLE, to: pool + (i + 1) * TABLE }); });
  put("B", end, [["long", 241, 0], ["hatch", 278, 0]]);
  L.hatches[L.hatches.length - 1].end = true;
  L.stages = [
    { world: "O", name: "The ship", from: -400, to: S + 70 }, { world: "B", name: "The station", from: S + 70, to: S + B + 70 }, { world: "R", name: "The fortress", from: S + B + 70, to: top + 1200 },
    { world: "B", name: "Pool", from: top + 1200, to: end + 1200 },
  ];
  L.top = top;
  return L;
}
