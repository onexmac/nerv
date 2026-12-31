// His guns as they're drawn: how he holds each one, what he does without any, and where the musket and the sniper hang on
// his back in every drawing that has none. The shotgun is part of its own drawings; the other two are laid behind him, whole.
import type { Gun } from "./level";

/** On a drawing's back: the gun's middle from the drawing's own point, facing right, in units, and which way it points in degrees. */
type Worn = [x: number, y: number, at: number];
export const BACK: Record<string, Worn> = {
  // on his feet
  slung0: [-14, 44, 112], slung2: [-12, 44, 112], slung1: [-14, 44, 112], look: [-14, 42, 118], dip: [-10, 36, 125], settle: [-12, 36, 130], rebound: [-10, 42, 112], pancake: [-14, 18, 170], crush: [-18, 26, 160], splat: [-6, 22, 172],
  rise: [-16, 40, 128], spring: [-14, 50, 108], done: [-14, 46, 114], win: [-10, 34, 125], skid: [-12, 28, 125], coilF: [-14, 36, 140], gasp: [-14, 44, 112], fling1: [-14, 42, 112], fling3: [-14, 42, 112],
  back: [-16, 48, 118], back2: [-22, 44, 120], fore: [-8, 54, 75], frozen: [-12, 50, 110], low: [-10, 50, 110], skate: [0, 56, 40], phew: [-14, 48, 100], whirl: [0, 45, 110],
  // in the air
  burst: [-10, 10, 50], leapW: [-8, 8, 65], launch: [-8, 12, 24], leapC: [6, 10, -48], dive: [0, 14, 95], open: [-6, 6, 120], panic0: [0, 12, 20], panic1: [0, 2, 150], fly0: [-10, 8, 30], fly1: [-10, 8, 30], fly2: [-12, 8, 25], brake: [-10, 10, 35], cruise: [0, 6, 35], roll0: [0, 22, 15], hurt: [0, 10, 62],
  // on a wall, under a ceiling, on a chain, up a ledge
  wall0: [18, 4, 112], wall1: [18, 4, 112], slamW: [26, 2, 100], bounce1: [26, 4, 108], bounce0: [46, 0, 60], coilW: [18, 0, 112], coilC: [0, -48, 68], hang0: [0, -46, 68], hang1: [0, -46, 68], hang2: [2, -46, 68], slamC: [0, -12, 6], windC: [2, -30, 50], ceilkick: [2, -46, 62],
  swing0: [-38, -26, 120], swing1: [-32, -44, 104], swing2: [-34, -30, 110], swing3: [-28, -28, 108], catch: [-26, 2, 55], hang: [-30, -30, 105], kickA: [-28, -26, 105], kickB: [-28, -24, 105], pull: [-22, -8, 105], belly: [-8, 24, 10], knee: [-4, 30, 35],
  // slipping down ice, off its end, and burnt
  slip0: [34, 8, 80], slip1: [34, 8, 80], slip2: [34, 6, 72], slip3: [34, 6, 70], slip4: [32, 8, 76], slip5: [34, 6, 72], slip6: [2, 10, 74], slip7: [0, 6, 72],
  burn0: [6, 4, 66], burn2: [-12, 42, 112], burn3: [-12, 40, 112], burn4: [-4, 8, 100], burn5: [-8, 10, 62], burn6: [-6, 10, 70], burn7: [-14, 42, 124],
  // with the sword out
  sword0: [-12, 10, 115], sword2: [-6, 6, 100], sword3: [-6, 4, -25], sword6: [-8, 8, 110], sword7: [-10, 8, 115], slash0: [-8, 6, 112], slash2: [2, 4, 95], slash3: [-4, 6, -20], slash6: [-6, 8, 70],
  show0: [-6, 8, 110], show1: [-6, 6, 105], show2: [-6, 8, 105], show3: [-6, 8, 110], show4: [-6, 8, 110], show6: [-6, 6, 110], show7: [-6, 8, 110],
  cling0: [18, 4, 115], cling1: [16, 4, 110], cling2: [18, 6, 112], cling3: [14, 10, 140], cling4: [30, 10, 60], cling5: [22, 12, 120], cling6: [18, 14, 120], cling7: [16, 4, 110], fan0: [-6, -46, 110], fan1: [-8, -46, 110], fan2: [-6, -48, 110],
};
/** The gun by itself, and how big it is on his back: the sniper would be all anyone saw of him. */
export const ALONE = ["", "SHOTGUN", "RIFLE", "SNIPER"], ON_BACK = [0, 0, 1, 0.68];

/** One way of holding a gun: its drawing, the angle it points at there, and how far he may lean to help it along. */
type Held = [over: number, f: string, at: number];
export type Hold = "floor" | "wall" | "ceil" | "air";
/** From the steepest down: the drawing for whatever is over that many degrees. */
export const HELD: Record<2 | 3, Partial<Record<Hold, Held[]>>> = {
  2: {
    floor: [[66, "rf90", 84], [37, "rf60", 48], [13, "rf30", 27], [-15, "rf0", 0], [-91, "rfdn", -30]],
    wall: [[62, "rw90", 74], [24, "rw45", 49], [-21, "rw0", 0], [-91, "rwdn", -43]],
    ceil: [[-18, "rc0", 0], [-61, "rc45", -35], [-91, "rc90", -88]],
    air: [[20, "rair45", 40], [-91, "rair0", 0]],
  },
  3: {
    floor: [[36, "sf70", 43], [15, "sf35", 29], [-12, "sf0", 0], [-91, "sfdn", -24]],
    ceil: [[-91, "sc45", -46]],
    air: [[-91, "sair", -1]],
  },
};
/** How far he leans to it, in degrees: on his feet hardly, by one paw a lot, in the air all the way. */
export const LEANS: Record<Hold, number> = { floor: 9, wall: 6, ceil: 34, air: 180 };
/** Aiming down past an edge he turns on his toes: where they are in the drawing, and how low the barrel goes without one. The
 *  sniper's is so long that it would go through the floor: there he keeps the drawing before it. */
export const TOES: Record<string, { toes: [number, number]; flat: number | null }> = { rfdn: { toes: [14, 1], flat: -30 }, sfdn: { toes: [12, 1], flat: null } };
/** Where a gun ends in the drawings that hold it, from the drawing's own point. */
export const TIP: Record<string, [number, number]> = {
  rf90: [22, 91], rf60: [40, 81], rf30: [47, 61], rf0: [55, 36], rfdn: [36, 3], rw90: [60, 60], rw45: [80, 60], rw0: [95, 16], rwdn: [85, -41], rc0: [81, -32], rc45: [78, -80], rc90: [41, -103], rair0: [57, -1], rair45: [53, 45],
  sf70: [80, 121], sf35: [102, 105], sf0: [107, 49], sfdn: [111, -12], sc45: [98, -126], sair: [109, 0],
};
/** There's no drawing of the sniper on a wall: it goes under his arm, in front of him, held by its middle. */
export const UNDER = { f: "coilW", x: 30, y: 0, tip: 76 };

/** He takes a new gun: the old one goes over his shoulder, he can't believe his eyes, and then it's his. By the gun, what
 *  he does and for how long; `NEW` is when it's in his paws, and where it is then, from his feet. */
export const TAKES: Record<Gun, [f: string, d: number][]> = {
  0: [],
  1: [["gasp", 0.34], ["hoist1", 0.62]],
  2: [["fling1", 0.13], ["fling3", 0.17], ["gasp", 0.24], ["rf30", 0.16], ["rf60", 0.44]],
  3: [["fling1", 0.13], ["fling3", 0.17], ["gasp", 0.24], ["heavy", 0.2], ["hoist3", 0.4]],
};
/** Another of his own, as quick as he can: the one he has over his shoulder and into his coat, and the next one out of it. */
export const SWAPS: Record<Gun, [f: string, d: number][]> = {
  0: [],
  1: [["fling1", 0.1], ["fling3", 0.13], ["reload", 0.32]],
  2: [["fling1", 0.1], ["fling3", 0.13], ["rf60", 0.4]],
  3: [["fling1", 0.1], ["fling3", 0.13], ["heavy", 0.2], ["yoke", 0.34]],
};
/** When it's in his paws. */
export const DRAWN = 0.23;
export const NEW: Record<Gun, { at: number; x: number; y: number; r: number }> = { 0: { at: 0, x: 0, y: 0, r: 0 }, 1: { at: 0.34, x: 0, y: 84, r: 0.12 }, 2: { at: 0.54, x: 20, y: 60, r: 0.35 }, 3: { at: 0.54, x: 22, y: 58, r: -0.7 } };

/** Without the shotgun, what stands in for a drawing that shows it. */
export const BARE: Record<string, string> = { up: "burst", ball2: "quarter", idle0: "slung0", idle1: "slung2", idle2: "slung1", wild7: "win", blow: "look", home: "look" };
/** In the air with nothing to aim, he paddles. He's a dog. */
export const PADDLE = ["fly0", "fly1", "brake", "fly2"];
