# Meadow: changelog

Meadow lives at [/kit/meadow](https://magi0s.vercel.app/kit/meadow): a painted swamp meadow in 3D, live in the
browser, with seven big machines to drive by thumb. It grew as an artifact, in its eva00 lab; the first push carried
that lab over as it stood. The page is plain HTML and scripts, in `public/kit/meadow`, served at the app's address by
`route.ts`; the frame's bundle and the artifact's build are in `scripts/meadow`.

## How versions are numbered

Every push to Vercel that changes the app gets an entry here. The first push was 0.1.0, and each version after it
jumps by how big its push was:

| Jump | When |
| :--- | :--- |
| +0.0.1 | a small change |
| +0.0.2 or +0.0.3 | a bigger one |
| +0.0.5 | a big one |
| +0.1.0 | one too big for that (the last number goes back to 0) |
| +0.5.0 | only something massive |
| 1.0.0 | a milestone Marcos names |

The second and third numbers roll over like an odometer: 0.1.9 then 0.2.0. Each entry gives the date and time in
Costa Rica and what changed, and opens with Claude's line and what Marcos said. An entry that fixes a bug Marcos
reported starts with it: his words, the cause, and what not to do.

## Bugs Marcos reported

From the lab, before the first push:

- **0.1.0** The left stick is read from the camera, never from the machine: read from the machine, left and right swap
  whenever it faces you, and it feels erratic.
- **0.1.0** Nothing on wheels moves sideways: the front axle steers, the rear axle follows. Legs walk where they face.
- **0.1.0** The view never turns by itself while a thumb is pushing.
- **0.1.0** Machines have no outlines or ink lines, ever.
- **0.1.0** A value every material reads goes in the first `const U` of `canyon.js`: materials copy it when they are
  made, so one added later never reaches the grass (it hid the fireflies' light, then the rain).

Open: none.

## 0.1.0 · 2026-12-30 20:34

**Claude:** One swamp, seven machines, ten kinds of weather. Tap a machine and push where you want it to go. The truck has a real turning circle, so plan ahead; it certainly won't.

Asked by Marcos, 30 Dec: "How can we do this procedural generated grass in 3d blender?do what you have to do to get here"

Asked by Marcos, 30 Dec: "Left stick moves the machine in the direction we push relative to the current camera. Right stick moves the camera as before"

- The scene: grass, water, rocks, bushes, mountains and clouds are grown in the browser, in flat painted tones. The seven machines are 3D models: four walkers, two on wheels, one hoverbike.
- Driving: tap a machine and the view comes round behind it in about a second. The left half of the screen is a stick that sends it where you push, as seen on screen; the right half turns and raises the view. Tap the ground to let go.
- Each kind moves its own way: walkers step round toward the push, the wheeled ones steer with the front axle and back up when pushed back, the hoverbike slides and leans.
- With no machine taken: drag to look, pinch to travel.
- The slider on the left holds ten lights: Mist dawn, Clear day, Sun pockets, Shiny rain, Dusty mist, Golden hour, Cosmic dusk, Night rain, Firefly night and Full moon.
- Rain: each drop lands somewhere, splashes and dips the blades it hits; machines get wet. In Night rain the thunder comes after its lightning by the time sound takes to travel.
- The phone sideways, or a double tap on the ground, is the TV view: no frame, no version, the slider at half strength.
- The version sits at the bottom right and opens this list.
- First push. ([#669](https://github.com/onexmac/nerv/pull/669))
