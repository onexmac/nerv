// HER moves in eva01's PAINT view, read off two Seedance clips (28 Dec, Marcos: "animation in game look clumsy, too
// few frames on the character or two fast, you cannot tell"; then "seedance the animations for jumping from one side
// to the other (jump spin roll land hang), and hanging on the wall and jumping up ... cat like no spin there").
// scripts/ninja-tower/paint/cut.py cuts every frame of each clip's action into the atlas and writes the move into
// hero.json's clips: each frame with how far along the move it is (u), the wall it touches, and how long it shows.
// The cross takes about 0.76 s and the hop 0.62 s, so each clip frame holds for one or two screen refreshes: the
// in-betweens are the clip's own, never a pose held while the body slides. Same shape as ninja.js's MOVES.
import HERO from "./hero.json";

const C = HERO.clips || {};
export const HER_MOVES = {};
if (C.cross) HER_MOVES.cross = C.cross;
if (C.hop) HER_MOVES.hop = C.hop;
export const HER_IDLE = C.idle || null;
