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
//
// The way up comes first: every room says its own (`route`), a step at a time, and is built round it. scripts/toastd/route.mjs
// plays it with everything moving, and each sling of it forgives ten degrees at least. The last hold is on the side the way
// out is on, or he'd have to cross the room, bounce and come back; and a slab he stands on lies under it.
import type { Section } from "./level";

export const SECTIONS: Section[] = [
  // ---- the ship: his own body first, and nothing in his paws
  // he stands on the left and looks to the right, so that's where it begins (Marcos: "first platform ought to be on the right").
  // The second step is further than he could roll up to: only a sling gets there
  { name: "Sling", world: "O", h: 610, out: "L", needs: ["sling"], hint: "Pull back anywhere, and let go", items: [["ledge", "R", 180], ["ledge", "L", 426]],
    route: [["sling", 290, 180], ["sling", 70, 426], ["sling", 250, 610]] },
  // the walls are bare metal but for the moss: he bounces off once, and knows
  { name: "Moss", world: "O", h: 600, out: "L", needs: ["moss"], items: [["grip", "R", 110, 190], ["grip", "L", 350, 450]],
    route: [["sling", 326, 150], ["sling", 34, 400], ["sling", 250, 600]] },
  { name: "Thorns", world: "O", h: 600, out: "R", needs: ["moss"], items: [["grip", "L", 110, 190], ["spikes", "L", 262], ["spikes", "R", 270], ["grip", "R", 345, 430], ["spikes", "L", 470]],
    route: [["sling", 34, 150], ["sling", 326, 390], ["sling", 100, 600]] },
  // shut in with one that never rests: there's nothing else to do but what the words say. Then the same with the way up behind it.
  // Every beam stands well clear of where he comes to rest, or there's no telling a slide from a sling into it (Marcos: "the
  // elements are too close for it to work"): scripts/toastd/route.mjs measures how clear, and how long he has
  { name: "Roll", world: "O", h: 585, out: "R", needs: ["roll"], hint: "A quick slide to the side: he rolls. Nothing that burns can touch a ball", items: [
    ["beam", "v", 118, 0, 157], ["long", 215, 200], ["beam", "v", 198, 200, 357], ["long", 134, 400]],
    route: [["roll", 70], ["sling", 200, 200], ["roll", 300], ["sling", 140, 400], ["sling", 100, 585]] },
  // straight up from where he stands: no hurry. Then once more, leaning
  { name: "Roll up", world: "O", h: 616, out: "L", needs: ["roll"], hint: "A quick slide up: he rolls up", items: [
    ["beam", "h", 110, 34, 326], ["mid", 240, 212], ["beam", "h", 322, 34, 326], ["mid", 103, 424]],
    route: [["up", 240, 212], ["up", 103, 424], ["sling", 250, 616]] },
  // too high to roll up to: sling, then slide, with time for both. And one more to stand under
  { name: "Roll in the air", world: "O", h: 586, out: "L", needs: ["roll"], hint: "In the air, too: sling, then slide", items: [
    ["beam", "h", 288, 34, 326], ["mid", 112, 378], ["beam", "h", 490, 34, 326]],
    route: [["sling roll", 112, 378], ["up", 250, 586]] },
  // the first two boxes shut him in; the way in stays clear, so there's an edge to climb up to from the room below
  { name: "Slash", world: "O", h: 560, out: "R", needs: ["slash"], hint: "Tap: he draws his sword", items: [
    ["crate", 236, 49], ["crate", 236, 98], ["long", 163, 141], ["long", 98, 345], ["crate", 223, 345], ["crate", 272, 345]],
    route: [["slash"], ["roll", 290], ["sling", 200, 141], ["sling slash", 120, 345], ["sling", 100, 560]] },
  // it stands on the only step there is, and nobody gets up there from hanging under it
  { name: "Company", world: "O", h: 500, out: "L", needs: ["slash"], items: [["small", 64, 230], ["toaster", 75, 79, 230], ["drone", 215, 380, 30]],
    route: [["sling slash", 64, 230], ["sling slash", 250, 500]] },
  { name: "Cells", world: "O", h: 600, out: "R", needs: ["slash"], hint: "While a cell has power, its door stays shut", items: [["cell", 290, 24], ["grip", "L", 110, 190], ["grip", "R", 330, 410], ["cell", 312, 445]],
    route: [["roll", 250], ["slash"], ["sling", 34, 150], ["sling", 326, 390], ["slash"], ["sling", 100, 600]] },
  // the only way on is over it
  { name: "The hydrant", world: "O", h: 460, out: "L", needs: [], items: [["ledge", "L", 190], ["hatch", 75, 190]],
    route: [["sling", 75, 190], ["sling", 250, 460]] },
  // two quiet steps and an open door. Then what the hydrant was for
  { name: "Ambush", world: "O", h: 600, out: "R", needs: ["slash"], items: [
    ["mid", 130, 190], ["mid", 245, 405], ["trap", 405],
    ["wave", 0, 70, 520, "L", 0.5], ["wave", 0, 290, 470, "R", 0.6], ["wave", 0, 200, 540, "R", 0.8], ["wave", 0, 60, 440, "L", 1.3], ["wave", 0, 300, 400, "R", 1.5], ["wave", 0, 150, 545, "L", 1.8], ["wave", 0, 250, 520, "R", 2.4], ["wave", 0, 80, 400, "L", 2.7], ["wave", 0, 220, 450, "R", 3],
    ["wave", 1, 100, 500, "L", 0.6], ["wave", 1, 290, 520, "R", 3], ["wave", 1, 80, 440, "L", 5.4]],
    route: [["sling", 130, 190], ["sling", 245, 405], ["fight"], ["sling", 100, 600]] },
  // ---- the shotgun: what only it can do
  { name: "The shotgun", world: "O", h: 460, out: "L", needs: ["shotgun"], hint: "Hold the sling and tap with another finger", items: [["hatch", 136, 0], ["small", 100, 190], ["gun", 1, 100, 190], ["door", 325, 1, 1, 1]],
    route: [["sling", 100, 190], ["shotgun"], ["sling", 250, 460]] },
  { name: "In order", world: "O", h: 500, out: "R", needs: ["shotgun"], hint: "Count their lamps", items: [["door", 170, 2, 1, 3], ["mid", 250, 250], ["door", 385, 3, 1, 2]],
    route: [["shotgun"], ["sling", 250, 250], ["shotgun"], ["sling", 100, 500]] },
  { name: "The kick", world: "O", h: 580, out: "L", needs: ["recoil"], hint: "A shot in the air throws him the other way", items: [["hatch", 136, 0], ["ledge", "L", 410]],
    route: [["sling kick", 75, 410], ["sling", 250, 580]] },
  { name: "Both barrels", world: "O", h: 640, out: "R", needs: ["recoil2"], items: [["ledge", "R", 490]],
    route: [["sling kick kick", 280, 490], ["sling", 100, 640]] },
  // up through the current as a ball, and a kick over it
  { name: "All of it", world: "O", h: 640, out: "L", needs: ["roll", "recoil", "shotgun"], items: [["hatch", 136, 0], ["beam", "h", 290, 34, 326], ["small", 120, 435], ["door", 540, 2, 3, 1]],
    route: [["sling roll kick", 120, 435], ["shotgun"], ["sling", 250, 640]] },
  // ---- the station: the place itself moves, and the rifle, far and one at a time
  { name: "The rifle", world: "B", h: 600, out: "R", needs: ["rifle"], hint: "One round, and it goes as far as he can see", items: [
    ["hatch", 224, 0], ["gun", 2, 282, 0], ["cell", 312, 250], ["small", 170, 200], ["long", 115, 400], ["long", 115, 464.6], ["cell", 52, 415, true], ["grip", "R", 350, 440]],
    spare: { 5: "the lid: without it he shoots from anywhere, and lining up is what the second one is about", 7: "where he can take his time over it" },
    route: [["roll", 282], ["rifle"], ["sling", 170, 200], ["sling", 326, 400], ["rifle"], ["sling", 100, 600]] },
  // the rifle for what's far down a slit, the shotgun for a way up that's too high to jump
  { name: "One for each", world: "B", h: 500, out: "L", needs: ["rifle", "recoil"], hint: "Hold a finger on him: he changes guns", items: [["long", 72, 64.6], ["cell", 48, 15, true]],
    route: [["rifle"], ["sling", 100, 64.6], ["sling kick", 250, 500]] },
  { name: "Shoot, then run", world: "B", h: 510, out: "L", needs: ["rifle"], hint: "This one wakes up again", items: [["hatch", 224, 0], ["long", 115, 190], ["long", 115, 254.6], ["cell", 52, 205, true, 5], ["small", 283, 189]],
    route: [["sling", 283, 189], ["rifle"], ["sling", 150, 254.6], ["sling", 250, 510]] },
  { name: "The chain", world: "B", h: 620, out: "L", needs: ["chain"], hint: "Fly into the chain: he takes hold, and swings", items: [["chain", 230, 586, 280]],
    route: [["sling", 230, 330], ["sling", 250, 620]] },
  { name: "Over the thorns", world: "B", h: 640, out: "L", needs: ["chain"], items: [["hatch", 224, 0], ["small", 110, 330], ["spikes3", "up", 98, 330], ["spikes3", "up", 122, 330], ["chain", 110, 303, 90], ["chain", 230, 606, 170]],
    route: [["sling", 110, 230], ["sling", 230, 490], ["sling", 250, 640]] },
  { name: "Live floors", world: "B", h: 600, out: "L", needs: [], hint: "It crackles before it bites", items: [["long", 245, 190], ["zap", 285, 190, 0], ["zap", 202, 190, 0.5], ["mid", 90, 410], ["zap", 90, 410, 0.75]],
    route: [["sling", 245, 190], ["sling", 90, 410], ["sling", 250, 600]] },
  { name: "Swap blocks", world: "B", h: 640, out: "R", needs: ["swap"], hint: "Every sling swaps the blocks", items: [["hatch", 224, 0], ["swap", 110, 190, 1], ["swap", 68.5, 190, 1], ["swap", 285, 410, 0], ["swap", 243.5, 410, 0]],
    route: [["sling", 90, 190], ["sling", 264, 410], ["sling", 100, 640]] },
  // there while he stands, gone as he leaps: he has to waste a sling
  { name: "One too few", world: "B", h: 620, out: "L", needs: ["swap"], items: [["swap", 68.5, 335, 0], ["swap", 110, 335, 0]],
    route: [["sling", 280, 0], ["sling", 90, 335], ["sling", 250, 620]] },
  { name: "Rolling fire", world: "B", h: 600, out: "R", needs: [], hint: "It never stops rolling", items: [["hatch", 224, 0], ["mid", 110, 190], ["fire", 110, 190, 3.4, 0], ["mid", 260, 410], ["fire", 260, 410, 3.6, 0], ["fire", 260, 410, 3.6, 0.5]],
    route: [["sling", 110, 190], ["sling", 260, 410], ["sling", 100, 600]] },
  { name: "The cushion", world: "B", h: 620, out: "L", needs: ["spring"], kick: "a shot in the air does it too, here: this one is for meeting it, and two rooms on nothing else will do", hint: "He leaves a cushion as he came in", items: [["mid", 90, 190], ["spring", "L", 295, 540]],
    route: [["sling", 90, 190], ["sling", 250, 620]] },
  // a step whose near side bites: only a bounce comes in over it from behind
  { name: "Round the corner", world: "B", h: 540, out: "L", needs: ["spring"], kick: "two shots in the air get him up there as well, and that's for him to find out", items: [["hatch", 224, 0], ["spikes", "up", 93, 0], ["long", 245, 240], ["spikes3", "up", 181, 240], ["spring", "L", 60, 510]], spare: { 2: "a cushion and then a slide up gets him by without it, and that's for him to find out" },
    route: [["sling", 270, 240], ["sling", 250, 540]] },
  // off one wall and off the other in a single leap. And up here nothing else will do
  { name: "Two cushions", world: "B", h: 595, out: "R", needs: ["spring"], items: [["spring", "L", 45, 250], ["spring", "R", 340, 600]], spare: { 1: "bare metal can do for it, with four degrees to hit instead of fourteen" },
    route: [["roll", 70], ["sling", 100, 595]] },
  // the last of the three can only be seen from a floor that bites
  { name: "Quick on his feet", world: "B", h: 620, out: "R", needs: ["shotgun+rifle"], items: [["hatch", 136, 0], ["long", 115, 190], ["zap", 75, 190, 0], ["zap", 158, 190, 0.5], ["door", 325, 2, 1, 3], ["mid", 270, 430]],
    route: [["roll", 290], ["rifle"], ["sling", 115, 190], ["shotgun"], ["sling", 270, 430], ["sling", 100, 620]] },
  // the block stands in the way of it just as he gets there
  { name: "Thread the needle", world: "B", h: 530, out: "L", needs: ["rifle"], items: [["long", 115, 190], ["long", 115, 254.6], ["swap", 221, 225.6, 1], ["cell", 52, 205, true], ["small", 283, 189]], spare: { 2: "it bars the way only for somebody in a hurry: without it he shoots a sling earlier" },
    route: [["sling", 250, 0], ["sling", 283, 189], ["rifle"], ["sling", 150, 254.6], ["roll", 100], ["sling", 250, 530]] },
  // ---- the fortress: they were waiting for him
  { name: "Vacuums", world: "R", h: 600, out: "R", needs: [], hint: "It charges at what it finds on its floor", items: [["hatch", 224, 0], ["long", 111, 185], ["vac", 62, 160, 185], ["long", 249, 395], ["vac", 200, 296, 395]],
    route: [["sling", 111, 185], ["sling", 249, 395], ["sling", 100, 600]] },
  { name: "Pressure cookers", world: "R", h: 600, out: "L", needs: [], hint: "Its spikes peek out first", items: [["long", 249, 185], ["cook", 200, 292, 185], ["long", 111, 395], ["cook", 66, 158, 395]],
    route: [["sling", 249, 185], ["sling", 111, 395], ["sling", 250, 600]] },
  { name: "Crossfire", world: "R", h: 600, out: "R", needs: [], hint: "They feed the door", items: [["hatch", 224, 0], ["turret", "L", 300, true], ["mid", 150, 190], ["turret", "L", 500, true], ["ledge", "R", 410]],
    route: [["sling", 150, 190], ["rifle"], ["sling", 280, 410], ["sling", 100, 600]] },
  // ---- the sniper: walls are no matter
  { name: "The sniper", world: "R", h: 540, out: "R", needs: ["sniper"], hint: "Hold, tap for the scope, put it on what you want gone, tap again", items: [
    ["hatch", 136, 0], ["gun", 3, 76, 0], ["long", 249, 170], ["col", 183, 247.7], ["long", 249, 278], ["cell", 268, 194]],
    route: [["roll", 76], ["sniper"], ["sling", 249, 278], ["roll", 275], ["sling", 100, 540]] },
  { name: "Both at once", world: "R", h: 620, out: "L", needs: ["sniper"], hint: "Neither stays down for long", items: [
    ["hatch", 136, 0], ["long", 249, 170], ["col", 183, 247.7], ["long", 249, 278], ["cell", 268, 194, false, 7], ["mid", 90, 370], ["col", 125, 447.7], ["mid", 90, 482.5], ["cell", 72, 394, false, 7]],
    route: [["roll", 76], ["sling", 249, 278], ["sniper"], ["sling", 139.4, 410], ["sling", 250, 620]] },
  // all he has: the sniper for the box, a ball through the current, the shotgun to get up there, and somebody at home. And it won't wait
  { name: "The door at the top", world: "R", h: 625, out: "R", needs: ["roll", "recoil", "sniper"], items: [["hatch", 224, 0], ["beam", "h", 296, 34, 168], ["long", 249, 312], ["col", 183, 389.7], ["long", 249, 420], ["cell", 268, 336, false, 8], ["vac", 200, 312, 420]],
    route: [["sniper"], ["roll", 100], ["sling roll kick", 249, 420], ["sling", 100, 625]] },
];
