// The three looks eva01 tries (28 Dec, Marcos: "Let's try both eva01 abc"), each a world and HER drawn in it, from
// its style frame: A, concrete and graphic; B, snow and graphic with 0195's flat black shadows; C, the desert painted
// in oil. LOOK switches between them and HER from the Seedance clips (cut by scripts/ninja-tower/paint/looks.py).
//
// Her moves here are keys, not a clip, timed the anime way (Marcos: "fast jump, high framerate but natural movement";
// "Not like an anime action scene"): a short hold on the coil, a snap off the wall, the spin from upright to nearly
// flat, a glide, the swimmer's roll, feet first into the wall and a held impact. Each drawing is moved along the path
// and turned between keys at the screen's frame rate (u → u1, r0 → r1 degrees), so the motion is smooth while the
// drawings change on their own beats. The cross flies in 290 ms (the clip's took 800); the hop springs in 110.
// m: the pose was drawn against the other wall, so it is mirrored within the move.
import lookA from "./look_a.webp";
import lookB from "./look_b.webp";
import lookC from "./look_c.webp";
import metaA from "./look_a.json";
import metaB from "./look_b.json";
import metaC from "./look_c.json";
import plateA from "./look_a.jpg";
import plateB from "./look_b.jpg";
import plateC from "./look_c.jpg";
import wallsA from "./look_a_walls.jpg";
import wallsB from "./look_b_walls.jpg";
import wallsC from "./look_c_walls.jpg";

// which wall each look's poses were drawn against (L or R), where it matters: a pose on a wall must face its wall.
// land: the pose she hits the far wall in (A's own landing is a crouch in the air, with one glove on the wall: it read
// as floating, so A lands in its catch)
const DRAWN = {
  A: { land: "R", settle: "L", crouch: "L", spring: "R", catch: "L", hold: "L", LAND: "catch" },
  B: { land: "R", settle: "R", crouch: "L", spring: "R", catch: "R", hold: "L" },
  C: { land: "R", settle: "R", crouch: "L", spring: "L", catch: "L", hold: "L" },
};

function moves(drawn) {
  const m = (s, w) => (drawn[s] && w && drawn[s] !== w ? { m: true } : {});
  const land = drawn.LAND || "land";
  return {
    cross: {
      frames: [
        { s: "coil", ms: 55, u: 0, w: "L" },
        { s: "push", ms: 45, u: 0, u1: 0.2, r0: 4, r1: 0, fx: "lift" },
        { s: "spin1", ms: 45, u: 0.2, u1: 0.36, r0: 0, r1: -6 },
        { s: "spin2", ms: 45, u: 0.36, u1: 0.5, r0: -4, r1: 6 },
        { s: "flat", ms: 55, u: 0.5, u1: 0.62, r0: -8, r1: 10 },
        { s: "roll", ms: 55, u: 0.62, u1: 0.82, r0: -90, r1: 180 },
        { s: "kick", ms: 45, u: 0.82, u1: 1, r0: -18, r1: 0 },
        { s: land, ms: 70, u: 1, w: "R", fx: "land", land: true, ...m(land, "R") },
        { s: "settle", ms: 90, u: 1, w: "R", tail: "skip", ...m("settle", "R") },
      ],
    },
    hop: {
      frames: [
        { s: "crouch", ms: 50, u: 0, w: "L", ...m("crouch", "L") },
        // the spring slides up her wall, flush on it, as a flight (a tap hurries it)
        { s: "spring", ms: 110, u: 0, u1: 1, w: "L", air: true, fx: "trail", ...m("spring", "L") },
        { s: "catch", ms: 60, u: 1, w: "L", fx: "land", land: true, ...m("catch", "L") },
        { s: "hold", ms: 70, u: 1, w: "L", tail: "skip", ...m("hold", "L") },
      ],
    },
  };
}

const look = (name, url, meta, plate, walls, ink, w) => ({
  name, url, meta, moves: moves(DRAWN[name]), idle: [{ s: "hang", ms: 1000 }],
  zone: { name: `LOOK ${name}`, src: plate, walls, ink, w },
});
export const LOOKS = [
  look("A", lookA, metaA, plateA, wallsA, "#2a2622", { birds: 1 }),
  look("B", lookB, metaB, plateB, wallsB, "#25303f", { snow: 1 }),
  look("C", lookC, metaC, plateC, wallsC, "#3b2a20", { shafts: 1 }),
];
