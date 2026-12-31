// The lessons, from the bottom of the tower to its top. Each stage asks one thing, and shuts behind him. A thing he can do is met
// where it's safe, then where it costs something, then where nothing else will do; a chapter closes on a mix. A line of words at
// most. scripts/toastd/lessons.mjs takes the skill away and looks whether the way is shut, then each danger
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
// And from the run that got to the snipers and gave up there (Marcos, 31 Dec: "the level design is broken. Counter intuitive"):
//   - what he has to do next is in the picture from where he stands: the thing itself, not the wall it's behind, and nothing in front
//     of it. The first hold is across from where he comes in, with open air over his head.
//   - the pull anybody would try first is a good one, or costs nothing. No room is won by wasting a move, or by a hold that looks
//     like one and isn't.
//   - the words stay till he has done it (`learn`), and say the thumb's part of it.
//
// He can sling, roll, and jump a second time in the air (Marcos: "let's allow a small double jump instead of asking the player for a recoil
// shoot"). The shotgun's kick is his secret fourth: no room asks for it, none says it.
//
// Heights are over the stage's own floor. A full pull straight up is 320, 240 at sixty degrees and 160 at forty-five; an edge is
// caught 70 over his middle, a slide up in the air is worth 60 more and the second jump 128. His own roll up is 156. The port takes him from 168
// under the next floor, 97 to each side: 390 over his last hold it's an easy sling, and at 575 it asks for the second jump. scripts/toastd/route.mjs plays
// each `route` with everything moving: every sling of it forgives ten degrees at least, and every second move has its time.
import type { Item, Section } from "./level";

export const SECTIONS: Section[] = [
  // ---- the ship: his own body first, and nothing in his paws
  // he stands on the left and looks to the right, so that's where it begins (Marcos: "first platform ought to be on the right")
  { name: "Sling", world: "O", h: 1000, out: [180, -1], needs: ["sling"], hint: "Pull back anywhere, and let go", learn: "sling", items: [["ledge", "R", 190], ["ledge", "L", 400], ["ledge", "R", 610]],
    route: [["sling", 280, 190], ["sling", 80, 400], ["sling", 280, 610], ["sling", 180, 1000]] },
  // the walls are bare metal but for the moss: he bounces off once, and knows. A slab to get his breath, and then the moss again,
  // with thorns where a hurried one would end
  { name: "Moss", world: "O", h: 1290, out: [130, -1], needs: ["moss"], items: [
    ["grip", "R", 130, 240], ["grip", "L", 330, 440], ["long", 226, 590],
    ["spikes", "L", 700], ["grip", "L", 745, 855], ["spikes", "R", 890], ["grip", "R", 935, 1045]],
    route: [["sling", 326, 190], ["sling", 34, 390], ["sling", 180, 590], ["sling", 34, 800], ["sling", 326, 990], ["sling", 130, 1290]] },
  // shut in with one that never rests: there's nothing else to do but what the words say. Then the same with the way up behind it
  { name: "Roll", world: "O", h: 830, out: [114, 1], needs: ["roll"], hint: "A quick slide to the side: he rolls. Nothing that burns can touch a ball", learn: "roll", items: [
    ["long", 134, 215], ["beam", "v", 165, 0, 172], ["long", 226, 430], ["beam", "v", 160, 215, 387]],
    route: [["roll", 270], ["sling", 200, 215], ["roll", 80], ["sling", 180, 430], ["sling", 114, 830]] },
  // straight up from where he comes in: a ledge on either side catches him. Then a way up with a beam for a lid, across the floor from
  // where he climbs up. And then into the port itself
  { name: "Roll up", world: "O", h: 1085, out: [180, 1], needs: ["roll"], hint: "A quick slide up: he rolls up", learn: "roll up", items: [
    ["beam", "h", 106, 34, 326], ["ledge", "L", 200], ["ledge", "R", 200],
    ["long", 134, 400], ["long", 226, 560], ["beam", "h", 498, 34, 126],
    ["ledge", "L", 790], ["beam", "h", 905, 34, 326]],
    spare: { 2: "the same on the other side: there he comes up off the floor, and either hand will do" },
    route: [["up", 100, 200], ["sling", 200, 400], ["roll", 80], ["up", 150, 560], ["sling", 90, 790], ["up", 180, 1085]] },
  // over his head this time, further up than any sling: he hangs under it, and slides. Then the port behind one
  { name: "Roll in the air", world: "O", h: 1178, out: [180, -1], needs: ["roll"], hint: "In the air, too: sling, then slide up", learn: "roll in the air", items: [
    ["beam", "h", 352, 34, 326], ["long", 134, 420], ["long", 226, 645], ["beam", "h", 997, 34, 326]],
    route: [["sling roll", 200, 420], ["sling", 160, 645], ["sling roll", 180, 1178]] },
  // open air over his head, and a slab further up than a sling goes. Then the port itself
  { name: "Second jump", world: "O", h: 1040, out: [114, 1], needs: ["second"], hint: "In the air, pull and let go again: a second jump", learn: "second", items: [["long", 226, 465]],
    route: [["sling again", 226, 465], ["sling again", 114, 1040]] },
  // the first boxes shut him in. Then two on the edge he wants to get up on: he hangs beside them, and swings
  { name: "Slash", world: "O", h: 855, out: [180, 1], needs: ["slash"], hint: "Tap: he draws his sword", learn: "slash", items: [
    ["long", 134, 215], ["crate", 236, 49], ["crate", 236, 98], ["crate", 236, 147],
    ["long", 226, 465], ["crate", 150, 514], ["crate", 150, 563]],
    spare: { 5: "something to cut from where he hangs; with his second jump he gets over it", 6: "it stands on the other" },
    route: [["slash"], ["roll", 290], ["sling", 200, 215], ["roll", 80], ["sling slash", 220, 465], ["sling", 180, 855]] },
  // it walks up and down on the only step there is, and then one hangs over the next. The sword is the way; a ball gets by as well,
  // and that's for him to find out
  { name: "Company", world: "O", h: 850, out: [180, -1], needs: [], items: [
    ["mid", 110, 215], ["toaster", 92, 128, 215], ["long", 226, 460], ["drone", 215, 496, 60]],
    route: [["sling slash", 110, 215], ["sling", 226, 460], ["slash"], ["sling", 180, 850]] },
  { name: "Cells", world: "O", h: 1030, out: [180, 1], needs: ["slash"], hint: "While a cell has power, the way out stays shut", learn: "cells", items: [
    ["cell", 290, 24], ["ledge", "L", 215], ["ledge", "R", 430], ["cell", 180, 735], ["ledge", "L", 640]],
    route: [["roll", 250], ["slash"], ["sling", 80, 215], ["sling", 280, 430], ["sling slash", 80, 640], ["sling", 180, 1030]] },
  // two quiet steps, and an open way out. Then what the hydrants are for
  { name: "Ambush", world: "O", h: 840, out: [180, -1], needs: ["slash"], items: [
    ["long", 134, 215], ["long", 226, 445], ["trap", 445],
    ["wave", 0, 70, 560, "L", 0.5], ["wave", 0, 290, 510, "R", 0.6], ["wave", 0, 200, 580, "R", 0.8], ["wave", 0, 60, 480, "L", 1.3], ["wave", 0, 300, 480, "R", 1.5], ["wave", 0, 150, 585, "L", 1.8], ["wave", 0, 250, 560, "R", 2.4], ["wave", 0, 80, 480, "L", 2.7], ["wave", 0, 220, 490, "R", 3],
    ["wave", 1, 100, 540, "L", 0.6], ["wave", 1, 290, 560, "R", 3], ["wave", 1, 80, 480, "L", 5.4]],
    route: [["sling", 134, 215], ["sling", 226, 445], ["fight"], ["sling", 180, 840]] },
  // ---- the shotgun: what only it can do
  { name: "The shotgun", world: "O", h: 845, out: [180, 1], needs: ["shotgun"], hint: "Hold the sling and tap with another finger", learn: "shotgun", items: [["long", 226, 215], ["gun", 1, 270, 215], ["door", 370, 1, 1, 1], ["ledge", "L", 455]],
    route: [["sling", 226, 215], ["roll", 270], ["shotgun"], ["sling", 80, 455], ["sling", 180, 845]] },
  { name: "In order", world: "O", h: 870, out: [180, -1], needs: ["shotgun"], hint: "Count their lamps", learn: "shotgun", items: [["door", 160, 2, 1, 3], ["long", 134, 245], ["door", 400, 3, 1, 2], ["long", 226, 480]],
    route: [["shotgun"], ["sling", 134, 245], ["shotgun"], ["sling", 226, 480], ["sling", 180, 870]] },
  // each thing by itself, and a rest between
  { name: "All of it", world: "O", h: 1240, out: [150, -1], needs: ["roll", "second", "shotgun"], items: [["beam", "h", 352, 34, 326], ["long", 226, 420], ["door", 575, 2, 3, 1], ["long", 134, 665]],
    route: [["sling roll", 226, 420], ["shotgun"], ["sling", 134, 665], ["sling again", 150, 1240]] },
  // ---- the station: the place itself moves, and the musket, far and one at a time
  // it lies between him and a slit, with a light in it that nothing else can reach. And then one out in the open, as far as he can see
  { name: "The musket", world: "B", h: 890, out: [250, -1], needs: ["musket"], hint: "One round, and it goes as far as he can see", learn: "musket", items: [
    ["gun", 2, 205, 0], ["long", 275, 64.6], ["cell", 305, 15, true], ["ledge", "L", 285], ["long", 240.7, 500], ["cell", 60, 690]],
    route: [["roll", 205], ["musket"], ["sling", 240, 64.6], ["sling", 90, 285], ["musket"], ["sling", 240, 500], ["sling", 250, 890]] },
  // the musket for what's far down a slit. For those in the way either will do, and the shotgun is quicker
  { name: "One for each", world: "B", h: 725, out: [90, 1], needs: ["musket"], hint: "Hold a finger on him: he changes guns", learn: "arm", items: [["long", 65, 64.6], ["cell", 44, 15, true], ["door", 255, 1, 1, 1], ["ledge", "R", 330]],
    route: [["musket"], ["sling", 90, 64.6], ["sling", 270, 330], ["sling", 90, 725]] },
  { name: "Shoot, then run", world: "B", h: 900, out: [180, 1], needs: ["musket"], hint: "This one wakes up again", items: [["long", 275, 64.6], ["cell", 308, 15, true, 20], ["long", 119.3, 290], ["ledge", "R", 510]],
    route: [["musket"], ["sling", 250, 64.6], ["sling", 119, 290], ["sling", 270, 510], ["sling", 180, 900]] },
  // it hangs in the middle of the way up, and there's nothing else
  { name: "The chain", world: "B", h: 1000, out: [180, -1], needs: ["chain"], hint: "Fly into the chain: he takes hold, and swings", learn: "chain", items: [["small", 180, 760], ["chain", 180, 733, 398], ["short", "L", 610], ["short", "R", 610]],
    spare: { 0: "the chain hangs from it", 3: "he swings to both sides, and lets go on either" },
    route: [["sling", 180, 290], ["sling", 60, 610], ["sling", 180, 1000]] },
  { name: "Over the thorns", world: "B", h: 990, out: [180, 1], needs: ["chain"], items: [["small", 225, 600], ["chain", 225, 573, 253], ["spikes", "up", 300, 0], ["small", 95, 760], ["chain", 95, 733, 168]],
    spare: { 1: "with his second jump one of the two will do", 3: "the chain hangs from it", 4: "with his second jump one of the two will do" },
    route: [["sling", 225, 270], ["sling", 95, 510], ["sling", 225, 600], ["sling", 180, 990]] },
  { name: "Live floors", world: "B", h: 1035, out: [180, -1], needs: [], hint: "It crackles before it bites", items: [["long", 119.3, 215], ["zap", 75, 215, 0], ["long", 240.7, 430], ["zap", 285, 430, 0], ["zap", 200, 430, 0.5], ["ledge", "L", 645], ["zap", 95, 645, 0.25]],
    route: [["sling", 119, 215], ["sling", 240, 430], ["sling", 90, 645], ["sling", 180, 1035]] },
  // from solid ground they always stand the same way: the next one is an outline, and it's there by the time he is
  { name: "Swap blocks", world: "B", h: 1035, out: [180, 1], needs: ["swap"], hint: "Empty blocks fill up when he jumps", learn: "swap", items: [["swap", 305.4, 215, 1], ["swap", 264.2, 215, 1], ["swap", 54.6, 430, 0], ["swap", 95.8, 430, 0], ["swap", 305.4, 645, 1], ["swap", 264.2, 645, 1]],
    route: [["sling", 285, 215], ["sling", 75, 430], ["sling", 285, 645], ["sling", 180, 1035]] },
  // a lid from wall to wall. It goes as he jumps, and his second jump puts it back, under his feet
  { name: "The lid", world: "B", h: 900, out: [180, 1], needs: ["second", "swap"], hint: "His second jump swaps them again", learn: "second", items: [255, 510].flatMap((y) => [0, 1, 2, 3, 4, 5, 6].map((k): Item => ["swap", 54.9 + 41.7 * k, y, 0])),
    route: [["sling again", 180, 255], ["sling again", 180, 510], ["sling", 180, 900]] },
  { name: "Rolling fire", world: "B", h: 1040, out: [180, -1], needs: [], hint: "It never stops rolling", items: [["mid", 110, 215], ["fire", 110, 215, 4.6, 0], ["long", 240.7, 430], ["fire", 240.7, 430, 5.4, 0], ["mid", 110, 645], ["fire", 110, 645, 4.6, 0]],
    route: [["sling", 110, 215], ["sling", 240, 430], ["sling", 110, 645], ["sling", 180, 1040]] },
  // cushions on both sides, and nothing else: up between them like a ball
  { name: "The cushion", world: "B", h: 990, out: [180, 1], needs: ["spring"], hint: "Cushions throw him back as hard as he came", learn: "spring", items: [["spring", "R", 90, 640], ["spring", "L", 90, 540], ["ledge", "L", 600]],
    spare: { 0: "with his second jump one side will do", 1: "with his second jump one side will do" },
    route: [["sling", 80, 600], ["sling", 180, 990]] },
  // two guns, three guards in order, and half of the floor under him bites
  { name: "Quick on his feet", world: "B", h: 840, out: [180, -1], needs: ["shotgun+musket"], items: [["long", 119.3, 215], ["zap", 75, 215, 0], ["door", 360, 2, 1, 3], ["long", 240.7, 445]],
    route: [["musket"], ["sling", 119, 215], ["shotgun"], ["sling", 240, 445], ["sling", 180, 840]] },
  // ---- the fortress: they were waiting for him
  { name: "Vacuums", world: "R", h: 1035, out: [180, 1], needs: [], hint: "It charges at what it finds on its floor", items: [["long", 245, 215], ["vac", 215, 300, 215], ["long", 115, 430], ["vac", 60, 145, 430], ["ledge", "R", 645]],
    route: [["sling", 245, 215], ["sling", 115, 430], ["sling", 280, 645], ["sling", 180, 1035]] },
  { name: "Pressure cookers", world: "R", h: 1035, out: [180, 1], needs: [], hint: "Its spikes peek out first", items: [["long", 115, 215], ["cook", 62, 145, 215], ["long", 245, 430], ["cook", 215, 298, 430], ["ledge", "L", 645]],
    route: [["sling", 115, 215], ["sling", 245, 430], ["sling", 80, 645], ["sling", 180, 1035]] },
  { name: "Crossfire", world: "R", h: 1035, out: [80, 1], needs: [], hint: "Their power keeps the way out shut", items: [["long", 115, 215], ["turret", "L", 330, true], ["long", 245, 430], ["turret", "R", 520, true], ["ledge", "L", 645]],
    route: [["sling", 115, 215], ["musket"], ["sling", 245, 430], ["musket"], ["sling", 80, 645], ["sling", 80, 1035]] },
  // ---- the sniper: walls are no matter
  // the light is beside him, behind a wall with no way in
  { name: "The sniper", world: "R", h: 830, out: [180, -1], needs: ["sniper"], hint: "Hold the sling and tap with another finger: the scope opens", learn: "sniper", items: [
    ["gun", 3, 190, 0], ["col", 230, 77.7], ["long", 300, 108.2], ["cell", 292, 24], ["ledge", "L", 245], ["ledge", "R", 440]],
    route: [["roll", 205], ["sniper"], ["sling", 80, 245], ["sling", 280, 440], ["sling", 180, 830]] },
  { name: "Both at once", world: "R", h: 855, out: [180, 1], needs: ["sniper"], hint: "Neither stays down for long", items: [
    ["mid", 277, 150], ["col", 243, 227.7], ["long", 245, 258], ["cell", 298, 174, false, 12], ["mid", 83, 357], ["col", 117, 434.7], ["long", 115, 465], ["cell", 62, 381, false, 12]],
    route: [["sling", 245, 258], ["sniper"], ["sling", 115, 465], ["sling", 180, 855]] },
  // all he has, a thing at a time, and somebody at home. And it won't wait
  { name: "The door at the top", world: "R", h: 1425, out: [180, -1], needs: ["roll", "second", "sniper"], items: [["beam", "h", 352, 34, 326], ["long", 115, 420], ["long", 245, 640], ["drone", 262, 690, 40], ["mid", 83, 745], ["col", 117, 822.7], ["long", 115, 853], ["cell", 62, 769, false, 14]],
    route: [["sling roll", 115, 420], ["sling", 245, 640], ["slash"], ["sniper"], ["sling", 115, 853], ["sling again", 180, 1425]] },
];
