// HER moves in eva01's PAINT view (27 Dec, Marcos: "your gameplay framerate looks awful… I like how in the video she
// spins and hangs into the wall we could use that same pose for her to hop up when she goes up in the same border";
// "Stutter is because of lack of tweening frames"). The cross and the hop are no longer six held poses: their flights
// play the Seedance leap frame by frame (v<n>, cut by scripts/ninja-tower/paint/cut.py), about one frame per screen
// refresh, and both end the way the video ends, hanging into the wall. Only the wind-up keeps the sheet's coil and
// launch (the cut-out lost her for the push-off). Same shape as ninja.js's MOVES: sprite, ms held, how far along (u),
// the wall it touches, its dust, the landing and the tail.
const spin = [12, 15, 18, 21, 24, 27, 30, 33, 36];
const stretch = [39, 42, 45, 48, 51, 54];
const FR = 17;   // ms a flight frame is held: one refresh at 60 Hz

export const HER_MOVES = {
  cross: [
    { s: "coil", ms: 60, u: 0, w: "L" },
    { s: "coil_sq", ms: 40, u: 0, w: "L", fx: "lift" },
    { s: "launch_s", ms: 30, u: 0.1, fx: "trail" },
    ...spin.map((n, i) => ({ s: `v${n}`, ms: FR, u: 0.16 + (0.5 * i) / (spin.length - 1) })),
    ...stretch.map((n, i) => ({ s: `v${n}`, ms: FR, u: 0.7 + (0.28 * i) / (stretch.length - 1) })),
    { s: "v57", ms: 30, u: 1, w: "R", fx: "land", land: true },
    { s: "v60", ms: 40, u: 1, w: "R", tail: "skip" },
    { s: "v63", ms: 40, u: 1, w: "R", tail: "skip" },
    { s: "v69", ms: 50, u: 1, w: "R", tail: "skip" },
    { s: "v84", ms: 55, u: 1, w: "R", tail: "turn" },
    { s: "v90", ms: 70, u: 1, w: "R", tail: "turn" },
  ],
  // the hop: off her own wall in the leap's spin, and back into the same hang on that wall
  hop: [
    { s: "coil", ms: 40, u: 0, w: "L" },
    { s: "coil_sq", ms: 30, u: 0, w: "L", fx: "lift" },
    ...spin.map((n, i) => ({ s: `v${n}`, ms: FR, u: 0.12 + (0.78 * i) / (spin.length - 1), fx: i % 3 ? undefined : "trail" })),
    { s: "vm57", ms: 40, u: 1, w: "L", fx: "land", land: true },
    { s: "vm60", ms: 40, u: 1, w: "L", tail: "skip" },
    { s: "vm63", ms: 40, u: 1, w: "L", tail: "skip" },
  ],
};
// at rest she hangs as the video ends, breathing through four of its frames
export const HER_IDLE = [84, 90, 96, 102].map((n) => ({ s: `vm${n}`, ms: 260 }));
