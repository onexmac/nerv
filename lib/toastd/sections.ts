// The lessons, from the bottom of the tower to its top. Each room asks one thing, and shuts behind him. A thing he can do is
// met where it's safe, then where it costs something, then where nothing else will do, and then with something else on top;
// a chapter closes on a mix. A line of words at most, and never the answer. Every piece is there because nobody gets out as
// easily without it: scripts/toastd/lessons.mjs takes the skill away, then each piece in turn, and looks whether the way is shut.
//
// Heights are over the room's own floor. He rises 315 and catches an edge 70 over his middle, so whatever is over 401 needs
// another foothold; two are all a screen has room for. The way through is 126 wide, at the left or at the right (`out`), and he
// comes into the next room by climbing its edge, so he stands at 180 or so: nothing of that room may be in his way there,
// what he has to get past lies on the far side, and a hydrant stands near enough (224 after a left one, 136 after a right one)
// to light as he comes up. The first one he has to go and find.
import type { Section } from "./level";

export const SECTIONS: Section[] = [
  // ---- the ship: his own body first, and nothing in his paws
  { name: "Sling", world: "O", h: 600, out: "R", needs: ["sling"], hint: "Pull back anywhere, and let go", items: [["ledge", "L", 190], ["ledge", "R", 410]] },
  // the walls are bare metal but for the moss: he bounces off once, and knows
  { name: "Moss", world: "O", h: 600, out: "L", needs: ["moss"], items: [["grip", "R", 110, 190], ["grip", "L", 350, 450]] },
  { name: "Thorns", world: "O", h: 600, out: "R", needs: ["moss"], items: [["grip", "R", 110, 190], ["spikes", "R", 262], ["spikes", "L", 270], ["grip", "L", 345, 420], ["spikes", "R", 470]] },
  // to and fro under low roofs: a beam that rests, one that never does, and one more with the way out behind it
  { name: "Roll", world: "O", h: 480, out: "L", needs: ["roll"], hint: "A quick slide to the side: he rolls. Nothing that burns can touch a ball", items: [
    ["beam", "v", 148, 0, 110, 0], ["long", 238, 153], ["beam", "v", 193, 153, 263], ["long", 100, 306], ["beam", "v", 166, 306, 437]],
    spare: { 3: "the last beam stands on it" } },
  { name: "Roll in the air", world: "O", h: 560, out: "L", needs: ["roll"], hint: "In the air, too", items: [["beam", "h", 190, 34, 326, 0], ["mid", 250, 300], ["beam", "h", 420, 34, 326]] },
  // the first two boxes shut him in; the way in stays clear, so there's an edge to climb up to from the room below
  { name: "Slash", world: "O", h: 560, out: "R", needs: ["slash"], hint: "Tap: he draws his sword", items: [
    ["crate", 236, 49], ["crate", 236, 98], ["long", 163, 141], ["long", 100, 345], ["crate", 225, 345], ["crate", 274, 345]] },
  // it stands on the only step there is, and nobody gets up there from hanging under it
  { name: "Company", world: "O", h: 540, out: "L", needs: ["slash"], items: [["small", 64, 230], ["toaster", 75, 79, 230], ["drone", 215, 410, 30]] },
  { name: "Cells", world: "O", h: 600, out: "R", needs: ["slash"], hint: "While a cell has power, its door stays shut", items: [["cell", 290, 24], ["grip", "R", 110, 190], ["cell", 312, 300], ["grip", "L", 350, 430]] },
  // the only way on is over it
  { name: "The hydrant", world: "O", h: 460, out: "L", needs: [], items: [["ledge", "R", 190], ["hatch", 285, 190]] },
  // two quiet steps and an open door. Then what the hydrant was for
  { name: "Ambush", world: "O", h: 600, out: "R", needs: ["slash"], items: [
    ["mid", 130, 190], ["mid", 245, 405], ["trap", 405],
    ["wave", 0, 70, 520, "L", 0.5], ["wave", 0, 290, 470, "R", 0.6], ["wave", 0, 200, 540, "R", 0.8], ["wave", 0, 60, 440, "L", 1.3], ["wave", 0, 300, 400, "R", 1.5], ["wave", 0, 150, 545, "L", 1.8], ["wave", 0, 250, 520, "R", 2.4], ["wave", 0, 80, 400, "L", 2.7], ["wave", 0, 220, 450, "R", 3],
    ["wave", 1, 100, 500, "L", 0.6], ["wave", 1, 290, 520, "R", 3], ["wave", 1, 80, 440, "L", 5.4]] },
  // ---- the shotgun: what only it can do
  { name: "The shotgun", world: "O", h: 460, out: "L", needs: ["shotgun"], hint: "Hold the sling and tap with another finger", items: [["hatch", 136, 0], ["small", 235, 190], ["gun", 1, 235, 190], ["door", 325, 1, 1, 1]] },
  { name: "In order", world: "O", h: 565, out: "R", needs: ["shotgun"], hint: "Count their lamps", items: [["door", 190, 2, 1, 3], ["mid", 120, 290], ["door", 430, 3, 1, 2]] },
  { name: "The kick", world: "O", h: 600, out: "L", needs: ["recoil"], hint: "A shot in the air throws him the other way", items: [["hatch", 136, 0], ["ledge", "R", 435]] },
  { name: "Both barrels", world: "O", h: 640, out: "R", needs: ["recoil2"], items: [["ledge", "L", 490]] },
  // up through the current as a ball, and a kick over it
  { name: "All of it", world: "O", h: 640, out: "L", needs: ["roll", "recoil", "shotgun"], items: [["hatch", 136, 0], ["beam", "h", 230, 34, 326], ["small", 110, 435], ["door", 530, 2, 3, 1]] },
  // ---- the station: the place itself moves, and the rifle, far and one at a time
  { name: "The rifle", world: "B", h: 600, out: "R", needs: ["rifle"], hint: "One round, and it goes as far as he can see", items: [
    ["hatch", 224, 0], ["gun", 2, 282, 0], ["cell", 312, 250], ["small", 64, 189], ["long", 115, 400], ["long", 115, 464.6], ["cell", 52, 415, true], ["grip", "R", 350, 440]],
    spare: { 5: "the lid: without it he shoots from anywhere, and lining up is what the second one is about", 7: "where he can take his time over it" } },
  // the rifle for what's far down a slit, the shotgun for a way up that's too high to jump
  { name: "One for each", world: "B", h: 520, out: "R", needs: ["rifle", "recoil"], hint: "Hold a finger on him: he changes guns", items: [["long", 72, 64.6], ["cell", 48, 15, true]] },
  { name: "Shoot, then run", world: "B", h: 560, out: "L", needs: ["rifle"], hint: "This one wakes up again", items: [["hatch", 136, 0], ["long", 115, 190], ["long", 115, 254.6], ["cell", 52, 205, true, 5], ["small", 283, 189]] },
  { name: "The chain", world: "B", h: 620, out: "L", needs: ["chain"], hint: "Fly into the chain: he takes hold, and swings", items: [["chain", 186, 586, 240]] },
  { name: "Over the thorns", world: "B", h: 640, out: "R", needs: ["chain"], items: [["hatch", 224, 0], ["small", 130, 330], ["spikes3", "up", 118, 330], ["spikes3", "up", 142, 330], ["chain", 130, 303, 90], ["chain", 145, 606, 130]] },
  { name: "Live floors", world: "B", h: 600, out: "L", needs: [], hint: "It crackles before it bites", items: [["long", 245, 190], ["zap", 285, 190, 0], ["zap", 202, 190, 0.5], ["mid", 90, 410], ["zap", 90, 410, 0.25]] },
  { name: "Swap blocks", world: "B", h: 640, out: "R", needs: ["swap"], hint: "Every sling swaps the blocks", items: [["hatch", 224, 0], ["swap", 110, 190, 1], ["swap", 68.5, 190, 1], ["swap", 285, 410, 0], ["swap", 243.5, 410, 0]] },
  // there while he stands, gone as he leaps: he has to waste a sling
  { name: "One too few", world: "B", h: 620, out: "L", needs: ["swap"], items: [["swap", 285, 335, 0], ["swap", 243.5, 335, 0]] },
  { name: "Rolling fire", world: "B", h: 600, out: "R", needs: [], hint: "It never stops rolling", items: [["hatch", 224, 0], ["mid", 110, 190], ["fire", 110, 190, 3.4, 0], ["mid", 260, 410], ["fire", 260, 410, 3.6, 0], ["fire", 260, 410, 3.6, 0.5]] },
  { name: "The cushion", world: "B", h: 590, out: "L", needs: ["spring"], hint: "He leaves a cushion as he came in", items: [["spring", "R", 130, 470]] },
  // a step whose near side bites: only a bounce comes in over it from behind
  { name: "Round the corner", world: "B", h: 540, out: "L", needs: ["spring"], kick: "two shots in the air get him up there as well, and that's for him to find out", items: [["hatch", 224, 0], ["spikes", "up", 93, 0], ["long", 245, 240], ["spikes3", "up", 181, 240], ["spring", "L", 60, 510]] },
  { name: "Two cushions", world: "B", h: 640, out: "L", needs: ["spring"], items: [["spring", "L", 70, 250], ["ledge", "L", 335], ["spikes", "up", 97, 335], ["spring", "R", 345, 460]] },
  // the last of the three can only be seen from a floor that bites
  { name: "Quick on his feet", world: "B", h: 620, out: "R", needs: ["shotgun+rifle"], items: [["hatch", 224, 0], ["long", 115, 190], ["zap", 75, 190, 0], ["zap", 158, 190, 0.5], ["door", 325, 2, 1, 3], ["mid", 270, 430]] },
  // the block stands in the way of it just as he gets there
  { name: "Thread the needle", world: "B", h: 560, out: "L", needs: ["rifle"], items: [["long", 115, 190], ["long", 115, 254.6], ["swap", 221, 225.6, 1], ["cell", 52, 205, true], ["small", 283, 189]] },
  // ---- the fortress: they were waiting for him
  { name: "Vacuums", world: "R", h: 600, out: "R", needs: [], hint: "It charges at what it finds on its floor", items: [["hatch", 224, 0], ["long", 111, 185], ["vac", 62, 160, 185], ["long", 249, 405], ["vac", 200, 296, 405]] },
  { name: "Pressure cookers", world: "R", h: 600, out: "L", needs: [], hint: "Its spikes peek out first", items: [["long", 249, 185], ["cook", 200, 292, 185], ["long", 111, 405], ["cook", 66, 158, 405]] },
  { name: "Crossfire", world: "R", h: 600, out: "R", needs: [], hint: "They feed the door", items: [["hatch", 224, 0], ["turret", "L", 300, true], ["mid", 240, 190], ["turret", "L", 500, true], ["ledge", "R", 410]] },
  // ---- the sniper: walls are no matter
  { name: "The sniper", world: "R", h: 580, out: "L", needs: ["sniper"], hint: "Hold, tap for the scope, put it on what you want gone, tap again", items: [
    ["hatch", 136, 0], ["gun", 3, 76, 0], ["long", 249, 220], ["col", 183, 297.7], ["long", 249, 328], ["cell", 268, 244]] },
  { name: "Both at once", world: "R", h: 620, out: "L", needs: ["sniper"], hint: "Neither stays down for long", items: [
    ["hatch", 224, 0], ["long", 249, 210], ["col", 183, 287.7], ["long", 249, 318], ["cell", 268, 234, false, 7], ["mid", 90, 410], ["col", 125, 487.7], ["mid", 90, 522.5], ["cell", 72, 434, false, 7]] },
  // all he has: the sniper for the box, a ball through the current, the shotgun to get up there, and somebody at home. And it won't wait
  { name: "The door at the top", world: "R", h: 640, out: "R", needs: ["roll", "recoil", "sniper"], items: [["hatch", 224, 0], ["beam", "h", 298, 34, 149], ["long", 249, 322], ["col", 183, 399.7], ["long", 249, 430], ["cell", 268, 346, false, 8], ["vac", 200, 312, 430]] },
];
