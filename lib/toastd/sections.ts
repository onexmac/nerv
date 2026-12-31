// The lessons, from the bottom of the tower to its top. Each stage asks one thing, and shuts behind him. A thing he can do is met
// where it's safe, then where it costs something, then where nothing else will do; a chapter closes on a mix. A line of words at
// most, and never the answer. scripts/toastd/lessons.mjs takes the skill away and looks whether the way is shut, then each danger
// and each lock; what he stands on is there to stand on, and there is plenty of it. scripts/toastd/player.mjs plays every stage as
// he does, late and a few degrees off, and counts how often it hurts him.
//
// They are laid out from how he plays (his own log, 17 visits, 391 slings; Marcos, 30 Dec: "See how a player plays, it needs time to do the double motions"):
//   - he pulls all the way, three times out of four. So a full pull has to be a good one: a hold is on a wall, which stops him over
//     it, or as wide as the shaft lets it be; and nothing that hurts is within a full pull of where he has just landed, unless
//     getting past it is what he's there for.
//   - a second move comes 0.3 to 0.55 s after the sling if it's a roll, 0.4 to 0.9 if it's a swing, 1 if it's a shot. So whatever
//     asks for one waits near the top of a flight, where he hangs, or just past it: a beam he has to roll up through is 352 over
//     his feet, where no sling gets by itself, and any slide from 0.2 s on takes him through. Never a third one in the same flight.
//   - he goes on as soon as he's up. So he comes up over an edge where there's nothing over him, and what he has to do next is
//     across the floor from there.
//   - a fall costs him a beat of the stage, not all of it: a slab across most of the shaft catches him.
//
// Heights are over the stage's own floor. A full pull straight up is 320, 240 at sixty degrees and 160 at forty-five; an edge is
// caught 70 over his middle, a slide up in the air is worth 60 more and a kick 130. His own roll up is 156. The port takes him from 168
// under the next floor, 97 to each side: 390 over his last hold, it's an easy sling. scripts/toastd/route.mjs plays each `route` with
// everything moving: every sling of it forgives ten degrees at least, and every second move has its time.
import type { Section } from "./level";

export const SECTIONS: Section[] = [
  // ---- the ship: his own body first, and nothing in his paws
  // he stands on the left and looks to the right, so that's where it begins (Marcos: "first platform ought to be on the right")
  { name: "Sling", world: "O", h: 1000, out: [180, -1], needs: ["sling"], hint: "Pull back anywhere, and let go", items: [["ledge", "R", 190], ["ledge", "L", 400], ["ledge", "R", 610]],
    route: [["sling", 280, 190], ["sling", 80, 400], ["sling", 280, 610], ["sling", 180, 1000]] },
  // the walls are bare metal but for the moss: he bounces off once, and knows. A slab to get his breath, and then the moss again,
  // with thorns where a hurried one would end
  { name: "Moss", world: "O", h: 1290, out: [130, -1], needs: ["moss"], items: [
    ["grip", "R", 130, 240], ["grip", "L", 330, 440], ["long", 226, 590],
    ["spikes", "L", 700], ["grip", "L", 745, 855], ["spikes", "R", 890], ["grip", "R", 935, 1045]],
    route: [["sling", 326, 190], ["sling", 34, 390], ["sling", 180, 590], ["sling", 34, 800], ["sling", 326, 990], ["sling", 130, 1290]] },
  // shut in with one that never rests: there's nothing else to do but what the words say. Then the same with the way up behind it
  { name: "Roll", world: "O", h: 830, out: [114, 1], needs: ["roll"], hint: "A quick slide to the side: he rolls. Nothing that burns can touch a ball", items: [
    ["long", 134, 215], ["beam", "v", 165, 0, 172], ["long", 226, 430], ["beam", "v", 160, 215, 387]],
    route: [["roll", 270], ["sling", 200, 215], ["roll", 80], ["sling", 180, 430], ["sling", 114, 830]] },
  // straight up from where he comes in: a ledge on either side catches him. Then a way up with a beam for a lid, across the floor from
  // where he climbs up. And then into the port itself
  { name: "Roll up", world: "O", h: 1085, out: [180, 1], needs: ["roll"], hint: "A quick slide up: he rolls up", items: [
    ["beam", "h", 106, 34, 326], ["ledge", "L", 200], ["ledge", "R", 200],
    ["long", 134, 400], ["long", 226, 560], ["beam", "h", 498, 34, 126],
    ["ledge", "L", 790], ["beam", "h", 905, 34, 326]],
    spare: { 2: "the same on the other side: there he comes up off the floor, and either hand will do" },
    route: [["up", 100, 200], ["sling", 200, 400], ["roll", 80], ["up", 150, 560], ["sling", 90, 790], ["up", 180, 1085]] },
  // over his head this time, further up than any sling: he hangs under it, and slides. Then the port behind one
  { name: "Roll in the air", world: "O", h: 1178, out: [115, 1], needs: ["roll"], hint: "In the air, too: sling, then slide up", items: [
    ["beam", "h", 352, 34, 326], ["long", 134, 420], ["long", 226, 645], ["beam", "h", 997, 34, 326]],
    route: [["sling roll", 200, 420], ["sling", 160, 645], ["sling roll", 115, 1178]] },
  // the first boxes shut him in. Then two on the edge he wants to get up on: he hangs beside them, and swings
  { name: "Slash", world: "O", h: 855, out: [180, 1], needs: ["slash"], hint: "Tap: he draws his sword", items: [
    ["long", 134, 215], ["crate", 236, 49], ["crate", 236, 98], ["crate", 236, 147],
    ["long", 226, 465], ["crate", 150, 514], ["crate", 150, 563]],
    route: [["slash"], ["roll", 290], ["sling", 200, 215], ["roll", 80], ["sling slash", 220, 465], ["sling", 180, 855]] },
  // it walks up and down on the only step there is, and then one hangs over the next. The sword is the way; a ball gets by as well,
  // and that's for him to find out
  { name: "Company", world: "O", h: 850, out: [180, -1], needs: [], items: [
    ["mid", 110, 215], ["toaster", 92, 128, 215], ["long", 226, 460], ["drone", 215, 496, 60]],
    route: [["sling slash", 110, 215], ["sling", 226, 460], ["slash"], ["sling", 180, 850]] },
  { name: "Cells", world: "O", h: 1030, out: [180, 1], needs: ["slash"], hint: "While a cell has power, the way out stays shut", items: [
    ["cell", 290, 24], ["ledge", "L", 215], ["ledge", "R", 430], ["cell", 180, 735], ["ledge", "L", 640]],
    route: [["roll", 250], ["slash"], ["sling", 80, 215], ["sling", 280, 430], ["sling slash", 80, 640], ["sling", 180, 1030]] },
  // two quiet steps, and an open way out. Then what the hydrants are for
  { name: "Ambush", world: "O", h: 840, out: [180, -1], needs: ["slash"], items: [
    ["long", 134, 215], ["long", 226, 445], ["trap", 445],
    ["wave", 0, 70, 560, "L", 0.5], ["wave", 0, 290, 510, "R", 0.6], ["wave", 0, 200, 580, "R", 0.8], ["wave", 0, 60, 480, "L", 1.3], ["wave", 0, 300, 480, "R", 1.5], ["wave", 0, 150, 585, "L", 1.8], ["wave", 0, 250, 560, "R", 2.4], ["wave", 0, 80, 480, "L", 2.7], ["wave", 0, 220, 490, "R", 3],
    ["wave", 1, 100, 540, "L", 0.6], ["wave", 1, 290, 560, "R", 3], ["wave", 1, 80, 480, "L", 5.4]],
    route: [["sling", 134, 215], ["sling", 226, 445], ["fight"], ["sling", 180, 840]] },
  // ---- the shotgun: what only it can do
  { name: "The shotgun", world: "O", h: 845, out: [180, 1], needs: ["shotgun"], hint: "Hold the sling and tap with another finger", items: [["long", 226, 215], ["gun", 1, 270, 215], ["door", 370, 1, 1, 1], ["ledge", "L", 455]],
    route: [["sling", 226, 215], ["roll", 270], ["shotgun"], ["sling", 80, 455], ["sling", 180, 845]] },
  { name: "In order", world: "O", h: 870, out: [180, -1], needs: ["shotgun"], hint: "Count their lamps", items: [["door", 160, 2, 1, 3], ["long", 134, 245], ["door", 400, 3, 1, 2], ["long", 226, 480]],
    route: [["shotgun"], ["sling", 134, 245], ["shotgun"], ["sling", 226, 480], ["sling", 180, 870]] },
  // nothing that hurts, and nothing to stand on. Then the port itself, too far for a leap
  { name: "The kick", world: "O", h: 1040, out: [180, 1], needs: ["recoil"], hint: "A shot in the air throws him the other way", items: [["long", 226, 468]],
    route: [["sling kick", 226, 468], ["sling kick", 180, 1040]] },
  // each thing by itself, and a rest between
  { name: "All of it", world: "O", h: 1235, out: [180, -1], needs: ["roll", "recoil", "shotgun"], items: [["beam", "h", 352, 34, 326], ["long", 134, 420], ["door", 575, 2, 3, 1], ["long", 226, 665]],
    route: [["sling roll", 134, 420], ["shotgun"], ["sling", 226, 665], ["sling kick", 180, 1235]] },
  // ---- the station: the place itself moves, and the musket, far and one at a time
  { name: "The musket", world: "B", h: 895, out: [240, 1], needs: ["musket"], hint: "One round, and it goes as far as he can see", items: [
    ["gun", 2, 230, 0], ["cell", 312, 330], ["ledge", "L", 215], ["long", 119.3, 440], ["long", 119.3, 504.6], ["cell", 50, 455, true], ["small", 290, 420]],
    route: [["roll", 230], ["musket"], ["sling", 100, 215], ["sling", 290, 420], ["musket"], ["sling", 119, 504.6], ["sling", 240, 895]] },
  // the musket for what's far down a slit, the shotgun for a way up that's too high to jump
  { name: "One for each", world: "B", h: 920, out: [120, -1], needs: ["musket", "recoil"], hint: "Hold a finger on him: he changes guns", items: [["long", 119.3, 64.6], ["cell", 48, 15, true], ["long", 240.7, 530]],
    route: [["musket"], ["sling", 119, 64.6], ["sling kick", 240, 530], ["sling", 120, 920]] },
  { name: "Shoot, then run", world: "B", h: 900, out: [180, 1], needs: ["musket"], hint: "This one wakes up again", items: [["long", 240.7, 64.6], ["cell", 312, 15, true, 20], ["long", 119.3, 290], ["ledge", "R", 510]],
    route: [["musket"], ["sling", 240, 64.6], ["sling", 119, 290], ["sling", 270, 510], ["sling", 180, 900]] },
  { name: "The chain", world: "B", h: 1010, out: [180, -1], needs: ["chain"], hint: "Fly into the chain: he takes hold, and swings", kick: "two shots in the air get him past it, and that's for him to find out", items: [["long", 240.7, 620], ["chain", 200, 586, 290]],
    route: [["sling", 200, 330], ["sling", 240.7, 620], ["sling", 180, 1010]] },
  { name: "Over the thorns", world: "B", h: 1115, out: [180, 1], needs: ["chain"], items: [["long", 119.3, 400], ["spikes3", "up", 62, 400], ["spikes3", "up", 120, 400], ["spikes3", "up", 178, 400], ["chain", 130, 366, 130], ["long", 240.7, 725], ["chain", 200, 691, 195]],
    route: [["sling", 130, 230], ["sling", 200, 500], ["sling", 240.7, 725], ["sling", 180, 1115]] },
  { name: "Live floors", world: "B", h: 1035, out: [180, -1], needs: [], hint: "It crackles before it bites", items: [["long", 119.3, 215], ["zap", 75, 215, 0], ["long", 240.7, 430], ["zap", 285, 430, 0], ["zap", 200, 430, 0.5], ["ledge", "L", 645], ["zap", 95, 645, 0.25]],
    route: [["sling", 119, 215], ["sling", 240, 430], ["sling", 90, 645], ["sling", 180, 1035]] },
  // the last pair is there while he stands, and gone as he leaps: he has to waste a sling
  { name: "Swap blocks", world: "B", h: 1040, out: [180, 1], needs: ["swap"], hint: "Every sling swaps the blocks", kick: "two shots in the air get him past them, and that's for him to find out", items: [["swap", 305.4, 215, 1], ["swap", 264.2, 215, 1], ["long", 119.3, 430], ["swap", 305.4, 650, 0], ["swap", 264.2, 650, 0]],
    route: [["sling", 280, 215], ["sling", 119, 430], ["sling", 119, 430], ["sling", 280, 650], ["sling", 180, 1040]] },
  { name: "Rolling fire", world: "B", h: 1040, out: [180, -1], needs: [], hint: "It never stops rolling", items: [["mid", 110, 215], ["fire", 110, 215, 4.6, 0], ["long", 240.7, 430], ["fire", 240.7, 430, 5.4, 0], ["mid", 110, 645], ["fire", 110, 645, 4.6, 0]],
    route: [["sling", 110, 215], ["sling", 240, 430], ["sling", 110, 645], ["sling", 180, 1040]] },
  // it throws him back as hard as he came, over what bites on the edge
  { name: "The cushion", world: "B", h: 1015, out: [180, 1], needs: ["spring"], hint: "He leaves a cushion as he came in", kick: "two shots in the air get him over the thorns, and that's for him to find out", items: [["long", 240.7, 215], ["spring", "L", 260, 420], ["long", 240.7, 430], ["spring", "L", 490, 680], ["long", 240.7, 625], ["spikes3", "up", 183, 625]],
    route: [["sling", 240, 215], ["sling", 240, 430], ["sling", 285, 625], ["sling", 180, 1015]] },
  // two guns, three guards in order, and half of the floor under him bites
  { name: "Quick on his feet", world: "B", h: 840, out: [180, -1], needs: ["shotgun+musket"], items: [["long", 119.3, 215], ["zap", 75, 215, 0], ["door", 360, 2, 1, 3], ["long", 240.7, 445]],
    route: [["musket"], ["sling", 119, 215], ["shotgun"], ["sling", 240, 445], ["sling", 180, 840]] },
  // ---- the fortress: they were waiting for him
  { name: "Vacuums", world: "R", h: 1035, out: [180, 1], needs: [], hint: "It charges at what it finds on its floor", items: [["long", 245, 215], ["vac", 215, 300, 215], ["long", 115, 430], ["vac", 60, 145, 430], ["ledge", "R", 645]],
    route: [["sling", 245, 215], ["sling", 115, 430], ["sling", 280, 645], ["sling", 180, 1035]] },
  { name: "Pressure cookers", world: "R", h: 1035, out: [180, 1], needs: [], hint: "Its spikes peek out first", items: [["long", 115, 215], ["cook", 62, 145, 215], ["long", 245, 430], ["cook", 215, 298, 430], ["ledge", "L", 645]],
    route: [["sling", 115, 215], ["sling", 245, 430], ["sling", 80, 645], ["sling", 180, 1035]] },
  { name: "Crossfire", world: "R", h: 1035, out: [180, 1], needs: [], hint: "They feed the port", items: [["long", 115, 215], ["turret", "L", 330, true], ["long", 245, 430], ["turret", "R", 520, true], ["ledge", "L", 645]],
    route: [["sling", 115, 215], ["musket"], ["sling", 245, 430], ["musket"], ["sling", 80, 645], ["sling", 180, 1035]] },
  // ---- the sniper: walls are no matter
  { name: "The sniper", world: "R", h: 875, out: [180, -1], needs: ["sniper"], hint: "Hold, tap for the scope, put it on what you want gone, tap again", items: [
    ["gun", 3, 70, 0], ["mid", 83, 150], ["col", 117, 227.7], ["long", 115, 258], ["cell", 62, 174], ["ledge", "R", 485]],
    route: [["roll", 70], ["sniper"], ["roll", 260], ["sling", 115, 258], ["sling", 280, 485], ["sling", 180, 875]] },
  { name: "Both at once", world: "R", h: 855, out: [180, 1], needs: ["sniper"], hint: "Neither stays down for long", items: [
    ["mid", 277, 150], ["col", 243, 227.7], ["long", 245, 258], ["cell", 298, 174, false, 12], ["mid", 83, 357], ["col", 117, 434.7], ["long", 115, 465], ["cell", 62, 381, false, 12]],
    route: [["sling", 245, 258], ["sniper"], ["sling", 115, 465], ["sling", 180, 855]] },
  // all he has, a thing at a time, and somebody at home. And it won't wait
  { name: "The door at the top", world: "R", h: 1232, out: [180, -1], needs: ["roll", "recoil", "sniper"], items: [["beam", "h", 352, 34, 326], ["long", 115, 437], ["long", 245, 657], ["drone", 262, 707, 40], ["mid", 83, 807], ["col", 117, 884.7], ["mid", 83, 915], ["cell", 62, 831, false, 14]],
    route: [["sling roll", 115, 437], ["sling", 245, 657], ["slash"], ["sniper"], ["sling kick", 180, 1232]] },
];
