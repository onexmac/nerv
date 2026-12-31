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
// It starts on slabs and turns into walls (Marcos, 31 Dec: "start as it is, but gradually we go mostly vertical, walls and some ceilings
// lead, floors are places to rest. Closer to dandara, harder (but because the game is smart, not badly design)"):
//   - the first seven rooms are the ship's floors. From there a wall takes him to the next one, and a slab is where he gets his breath
//     back; thorns sit under a hold or over it, for whoever is in a hurry, never where a good pull ends.
//   - a ceiling is a hold, not a trick: he hangs under it and drops his next sling from there.
//   - harder is one more thing to read before he lets go, never less room to do it in.
// Late in the tower, two rooms of ice and two of lava (Marcos, 31 Dec: "Later sections could have a raising lava, so player has to be fast.
// Other could be iced so he starts to slip and gotta move before he falls of vertical platform, also land above it, because at the bottom
// starts to slip soon after he lands"). First by itself, with nothing else to mind; then with thorns, and with his second jump:
//   - an iced wall is as long as 180: that's half a second of hold near its head and next to none at its foot, and then it lets him down
//     to the end and off it. A miss costs him the climb, never a heart, till there are thorns under it.
//   - the lava waits for his first move, gives him a second, and then comes up at about a quarter of the pace he climbs at. It hangs back
//     when it's on his heels and hurries when he's far ahead: it's always near enough to be felt. It takes a heart and throws him
//     245 up, so being caught is a way on as well. Every hold in it is one he can plan his next sling from in the time he has.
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
  // it walks up and down on the only step there is. Then the first wall since the moss, and one that hangs before it
  { name: "Company", world: "O", h: 850, out: [180, -1], needs: [], items: [
    ["mid", 110, 215], ["toaster", 92, 128, 215], ["grip", "R", 390, 510], ["drone", 266, 522, 18]],
    route: [["sling slash", 110, 215], ["sling", 326, 450], ["slash"], ["sling", 180, 850]] },
  // the second one hangs beside the moss: he cuts it with his free paw
  { name: "Cells", world: "O", h: 1010, out: [180, 1], needs: ["slash"], hint: "While a cell has power, the way out stays shut", learn: "cells", items: [
    ["cell", 290, 24], ["ledge", "L", 215], ["grip", "R", 360, 480], ["cell", 92, 640], ["grip", "L", 560, 690]],
    route: [["roll", 250], ["slash"], ["sling", 80, 215], ["sling", 326, 420], ["sling", 34, 620], ["slash"], ["sling", 180, 1010]] },
  // two quiet steps, and an open way out. Then what the hydrants are for
  { name: "Ambush", world: "O", h: 840, out: [180, -1], needs: ["slash"], items: [
    ["long", 134, 215], ["long", 226, 445], ["trap", 445],
    ["wave", 0, 70, 560, "L", 0.5], ["wave", 0, 290, 510, "R", 0.6], ["wave", 0, 200, 580, "R", 0.8], ["wave", 0, 60, 480, "L", 1.3], ["wave", 0, 300, 480, "R", 1.5], ["wave", 0, 150, 585, "L", 1.8], ["wave", 0, 250, 560, "R", 2.4], ["wave", 0, 80, 480, "L", 2.7], ["wave", 0, 220, 490, "R", 3],
    ["wave", 1, 100, 540, "L", 0.6], ["wave", 1, 290, 560, "R", 3], ["wave", 1, 80, 480, "L", 5.4]],
    route: [["sling", 134, 215], ["sling", 226, 445], ["fight"], ["sling", 180, 840]] },
  // ---- the shotgun: what only it can do
  { name: "The shotgun", world: "O", h: 870, out: [180, 1], needs: ["shotgun"], hint: "Hold the sling and tap with another finger", learn: "shotgun", items: [["long", 226, 215], ["gun", 1, 270, 215], ["door", 370, 1, 1, 1], ["grip", "L", 420, 540]],
    route: [["sling", 226, 215], ["roll", 270], ["shotgun"], ["sling", 34, 480], ["sling", 180, 870]] },
  // the second three wait over a wall: he shoots them as he hangs
  { name: "In order", world: "O", h: 890, out: [180, -1], needs: ["shotgun"], hint: "Count their lamps", learn: "shotgun", items: [["door", 160, 2, 1, 3], ["grip", "L", 230, 350], ["door", 415, 3, 1, 2], ["grip", "R", 450, 570]],
    route: [["shotgun"], ["sling", 34, 290], ["shotgun"], ["sling", 326, 510], ["sling", 180, 890]] },
  // each thing by itself, and a rest between
  { name: "All of it", world: "O", h: 1228, out: [150, -1], needs: ["roll", "second", "shotgun"], items: [["beam", "h", 352, 34, 326], ["long", 226, 420], ["door", 575, 2, 3, 1], ["grip", "L", 590, 682]],
    route: [["sling roll", 226, 420], ["shotgun"], ["sling", 34, 655], ["sling again", 150, 1228]] },
  // ---- the station: the place itself moves, and the musket, far and one at a time. From here on the walls lead, and a floor is where he gets his breath
  // it lies between him and a slit, with a light in it that nothing else can reach. And then one out in the open, as far as he can see
  { name: "The musket", world: "B", h: 930, out: [250, -1], needs: ["musket"], hint: "One round, and it goes as far as he can see", learn: "musket", items: [
    ["gun", 2, 205, 0], ["long", 275, 64.6], ["cell", 305, 15, true], ["grip", "L", 230, 350], ["grip", "R", 470, 590], ["cell", 60, 800]],
    route: [["roll", 205], ["musket"], ["sling", 240, 64.6], ["sling", 34, 290], ["sling", 326, 520], ["musket"], ["sling", 250, 930]] },
  // the musket for what's far down a slit. For those in the way either will do, and the shotgun is quicker
  { name: "One for each", world: "B", h: 960, out: [90, 1], needs: ["musket"], hint: "Hold a finger on him: he changes guns", learn: "arm", items: [["long", 65, 64.6], ["cell", 44, 15, true], ["door", 270, 1, 1, 1], ["grip", "R", 320, 440], ["grip", "L", 520, 640]],
    route: [["musket"], ["sling", 90, 64.6], ["sling", 326, 380], ["sling", 34, 580], ["sling", 90, 960]] },
  // the run is up the walls, with thorns where a hurried one ends
  { name: "Shoot, then run", world: "B", h: 1040, out: [180, 1], needs: ["musket"], hint: "This one wakes up again", items: [["long", 275, 64.6], ["cell", 308, 15, true, 20], ["grip", "L", 230, 350], ["grip", "R", 430, 550], ["spikes", "L", 480], ["grip", "L", 630, 750]],
    route: [["musket"], ["sling", 250, 64.6], ["sling", 34, 290], ["sling", 326, 490], ["sling", 34, 690], ["sling", 180, 1040]] },
  // it hangs in the middle of the way up, and there's nothing else
  { name: "The chain", world: "B", h: 990, out: [90, 1], needs: ["chain"], hint: "Fly into the chain: he takes hold, and swings", learn: "chain", items: [["small", 180, 760], ["chain", 180, 733, 398], ["grip", "L", 570, 730], ["grip", "R", 570, 730]],
    spare: { 0: "the chain hangs from it", 3: "he swings to both sides, and lets go on either" },
    route: [["sling", 180, 290], ["sling", 34, 620], ["sling", 90, 990]] },
  { name: "Over the thorns", world: "B", h: 1130, out: [180, 1], needs: ["chain"], items: [["small", 225, 600], ["chain", 225, 573, 253], ["spikes", "up", 300, 0], ["grip", "L", 490, 600], ["spikes", "L", 640], ["grip", "R", 670, 790]],
    spare: { 0: "the chain hangs from it" },
    route: [["sling", 225, 270], ["sling", 34, 540], ["sling", 326, 730], ["sling", 180, 1130]] },
  // what's flat bites. The wall doesn't, nor does the underside of the next one: he hangs there till it's quiet
  { name: "Live floors", world: "B", h: 1190, out: [180, -1], needs: [], hint: "It crackles before it bites", items: [["long", 119.3, 215], ["zap", 75, 215, 0], ["zap", 160, 215, 0.5], ["grip", "R", 360, 480], ["long", 119.3, 640], ["hang", 119.3, 600], ["zap", 75, 640, 0.25], ["zap", 160, 640, 0.75], ["grip", "R", 530, 680], ["grip", "L", 760, 880]],
    route: [["sling", 119, 215], ["sling", 326, 420], ["sling", 150, 606], ["sling", 326, 560], ["sling", 34, 820], ["sling", 180, 1190]] },
  // from solid ground they always stand the same way: the next one is an outline, and it's there by the time he is
  { name: "Swap blocks", world: "B", h: 1180, out: [180, 1], needs: ["swap"], hint: "Empty blocks fill up when he jumps", learn: "swap", skip: true, items: [["swap", 305.4, 215, 1], ["swap", 264.2, 215, 1], ["grip", "L", 400, 510], ["swap", 305.4, 600, 1], ["swap", 264.2, 600, 1], ["grip", "L", 745, 855], ["spikes", "L", 355], ["spikes", "L", 700]],
    route: [["sling", 285, 215], ["sling", 34, 445], ["sling", 285, 600], ["sling", 34, 800], ["sling", 180, 1180]] },
  // a lid from wall to wall. It goes as he jumps, and his second jump puts it back, under his feet
  { name: "The lid", world: "B", h: 1040, out: [180, 1], needs: ["second", "swap"], hint: "His second jump swaps them again", learn: "second", skip: true, items: [...[0, 1, 2, 3, 4, 5, 6].map((k): Item => ["swap", 54.9 + 41.7 * k, 255, 0]), ["grip", "R", 440, 550], ["spikes", "R", 395], ...[0, 1, 2, 3, 4, 5, 6].map((k): Item => ["swap", 54.9 + 41.7 * k, 650, 0])],
    route: [["sling again", 180, 255], ["sling", 326, 490], ["sling again", 180, 650], ["sling", 180, 1040]] },
  { name: "Rolling fire", world: "B", h: 1130, out: [180, -1], needs: [], hint: "It never stops rolling", items: [["mid", 110, 215], ["fire", 110, 215, 4.6, 0], ["grip", "R", 360, 480], ["mid", 110, 610], ["fire", 110, 610, 4.6, 0], ["grip", "R", 730, 850]],
    route: [["sling", 110, 215], ["sling", 326, 420], ["sling", 110, 610], ["sling", 326, 790], ["sling", 180, 1130]] },
  // cushions on both sides, and nothing else: up between them like a ball
  { name: "The cushion", world: "B", h: 1010, out: [180, 1], needs: ["spring"], hint: "Cushions throw him back as hard as he came", learn: "spring", items: [["spring", "R", 90, 640], ["spring", "L", 90, 540], ["grip", "L", 570, 690]],
    spare: { 0: "with his second jump one side will do", 1: "with his second jump one side will do" },
    route: [["sling", 34, 620], ["sling", 180, 1010]] },
  // the walls are iced from here on: his claws hold a moment, longer the higher he lands, and then he goes down. Here all he falls
  // on is a floor
  { name: "Ice", world: "B", h: 1180, out: [180, 1], needs: [], hint: "Ice: he slips. Land high, and go", learn: "ice", items: [["ice", "R", 140, 320], ["ice", "L", 350, 530], ["long", 226, 640], ["ice", "R", 760, 940]],
    route: [["sling", 326, 250], ["sling", 34, 460], ["sling", 200, 640], ["sling", 326, 860], ["sling", 180, 1180]] },
  // he hangs beside them, and the second of the three is too far for the shotgun
  { name: "Quick on his feet", world: "B", h: 1040, out: [180, -1], needs: ["shotgun+musket"], items: [["grip", "R", 170, 290], ["door", 375, 2, 1, 3], ["grip", "L", 420, 540], ["spikes", "R", 575], ["grip", "R", 620, 740]],
    route: [["sling", 326, 230], ["shotgun"], ["musket"], ["sling", 34, 480], ["sling", 326, 680], ["sling", 180, 1040]] },
  // and here it's thorns
  { name: "Thin ice", world: "B", h: 1420, out: [180, -1], needs: [], items: [["grip", "R", 130, 240], ["spikes", "L", 290], ["ice", "L", 335, 515], ["spikes", "R", 505], ["ice", "R", 550, 730], ["mid", 110, 850], ["spikes", "R", 940], ["ice", "R", 985, 1165]],
    route: [["sling", 326, 190], ["sling", 34, 430], ["sling", 326, 640], ["sling", 110, 850], ["sling", 326, 1080], ["sling", 180, 1420]] },
  // ---- the fortress: they were waiting for him, on every floor there is. So he keeps off them
  { name: "Vacuums", world: "R", h: 1130, out: [180, 1], needs: [], hint: "It charges at what it finds on its floor", items: [["grip", "L", 160, 280], ["long", 245, 420], ["vac", 215, 300, 420], ["grip", "L", 550, 670], ["spikes", "R", 685], ["grip", "R", 730, 850]],
    route: [["sling", 34, 220], ["sling", 245, 420], ["sling", 34, 610], ["sling", 326, 790], ["sling", 180, 1130]] },
  // under a ceiling, and over one of them: there's the time to see its spikes come out
  { name: "Pressure cookers", world: "R", h: 1180, out: [180, 1], needs: [], hint: "Its spikes peek out first", items: [["long", 115, 215], ["cook", 62, 145, 215], ["grip", "R", 340, 460], ["long", 115, 640], ["hang", 115, 600], ["grip", "R", 530, 680], ["grip", "L", 750, 870]],
    route: [["sling", 115, 215], ["sling", 326, 400], ["sling", 150, 610], ["sling", 326, 560], ["sling", 34, 810], ["sling", 180, 1180]] },
  // the first one sweeps the way across; the slab hides the second from everywhere but the wall over there
  { name: "Crossfire", world: "R", h: 950, out: [80, 1], needs: [], hint: "Their power keeps the way out shut", items: [["grip", "R", 160, 280], ["turret", "L", 330, true], ["grip", "L", 390, 510], ["mid", 276, 560], ["turret", "R", 640, true], ["mid", 135, 215]],
    spare: { 5: "the first one can't see him from there till he goes" },
    route: [["sling", 326, 220], ["musket"], ["sling", 34, 450], ["musket"], ["sling", 276, 560], ["sling", 80, 950]] },
  // the floor is no place to rest any more: it comes up once he goes, and it hurries when he does
  { name: "It rises", world: "R", h: 1450, out: [180, -1], lava: [1.2, 46], needs: [], hint: "Lava. Up, and don't stop", items: [["grip", "R", 150, 270], ["grip", "L", 360, 480], ["mid", 250, 640], ["grip", "L", 790, 910], ["grip", "R", 980, 1100]],
    route: [["sling", 326, 210], ["sling", 34, 420], ["sling", 250, 640], ["sling", 34, 850], ["sling", 326, 1050], ["sling", 180, 1450]] },
  // ---- the sniper: walls are no matter
  // the light is beside him, behind a wall with no way in
  { name: "The sniper", world: "R", h: 980, out: [180, -1], needs: ["sniper"], hint: "Hold the sling and tap with another finger: the scope opens", learn: "sniper", items: [
    ["gun", 3, 190, 0], ["col", 230, 77.7], ["long", 300, 108.2], ["cell", 292, 24], ["grip", "L", 190, 310], ["spikes", "R", 345], ["grip", "R", 390, 510], ["spikes", "L", 535], ["grip", "L", 580, 700]],
    route: [["roll", 205], ["sniper"], ["sling", 34, 250], ["sling", 326, 450], ["sling", 34, 640], ["sling", 180, 980]] },
  // from one wall he sees them both, and neither can see him
  { name: "Both at once", world: "R", h: 1010, out: [180, 1], needs: ["sniper"], hint: "Neither stays down for long", items: [
    ["mid", 277, 150], ["col", 243, 227.7], ["long", 245, 258], ["cell", 298, 174, false, 12], ["spikes", "L", 305], ["grip", "L", 350, 460], ["mid", 277, 560], ["col", 243, 637.7], ["long", 245, 668], ["cell", 298, 584, false, 12]],
    route: [["sling", 245, 258], ["sling", 34, 400], ["sniper"], ["sling", 245, 668], ["sling", 180, 1010]] },
  // and now with thorns on the way, and one stretch that asks for his second jump
  { name: "Neck and neck", world: "R", h: 1520, out: [180, 1], lava: [1.4, 48], needs: ["second"], items: [["ledge", "R", 190], ["spikes", "L", 320], ["grip", "L", 375, 495], ["long", 226, 640], ["grip", "L", 985, 1125], ["spikes", "R", 1060], ["grip", "R", 1105, 1225]],
    route: [["sling", 280, 190], ["sling", 34, 430], ["sling", 250, 640], ["sling again", 34, 1035], ["sling", 326, 1160], ["sling", 180, 1520]] },
  // all he has, a thing at a time. And it won't wait
  { name: "The door at the top", world: "R", h: 1385, out: [180, -1], needs: ["roll", "second", "sniper"], items: [["beam", "h", 352, 34, 326], ["long", 115, 420], ["spikes", "R", 515], ["grip", "R", 560, 680], ["mid", 83, 745], ["col", 117, 822.7], ["long", 115, 853], ["cell", 62, 769, false, 14]],
    route: [["sling roll", 115, 420], ["sling", 326, 620], ["sniper"], ["sling", 115, 853], ["sling again", 180, 1385]] },
];
