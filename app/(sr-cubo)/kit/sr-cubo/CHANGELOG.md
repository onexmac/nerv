# Sr. Cubo: changelog

Sr. Cubo lives at [/kit/sr-cubo](https://magi0s.vercel.app/kit/sr-cubo): a pixel puzzle on black. A warehouse of little
cubes on conveyor belts turns like a flat Rubik's cube; hold Sr. Cubo, or a cube beside him, and he gathers the biggest
box of one colour round him into a cubo, and a cubo made grows the same way; load the cubos into the truck, flip to see it, and slide Ship to send it off
for points and time before the clock runs out; with the truck flipped to, the cubos in it can be moved about. Every
truck is a level: from truck 6 the colours it wants ride a little belt in a tray at the truck's side, from 21 the bed comes with stencils, each its
colour and size; every truck plays its own chiptune. It grew
in its eva01 lab as a Claude artifact; the first push carried eva01 to the portal. The game is plain DOM in
`lib/sr-cubo`, mounted by `components/sr-cubo/SrCubo.tsx`; the lab's artifact is built by
`scripts/sr-cubo/artifact/build.mjs` and the icon by `scripts/sr-cubo/icon.mjs`.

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
Costa Rica and what changed. An entry that fixes a bug Marcos reported starts with it: his words, the cause, and what
not to do.

## Bugs Marcos reported

From the lab, before the first push:

- **0.1.0** The pixel is fitted fresh on every resize: the most the stage could hold, stepped down until it fits with
  its own bars. Never ask from the size it stood at: the bars grow with the pixel, and on some screens it flipped
  between two sizes every frame ("Artifact is shaking the screen").
- **0.1.0** The frame pads itself under the status bar: the page inside must not pad again, or the top bar drops twice
  as far (Marcos drew the time and score up where they belong).
- **0.1.0** Sr. Cubo is one piece two places wide and wraps whole: never half a Sr. Cubo at either end ("no half sr.
  Cubos").
- **0.1.0** This is our own game: never copy another one's look or rules ("I'm not replicating that other game").

- **0.4.1** A cubo takes in everything round it that squares up: the biggest box of its colour, never the one
  nearest the finger, and a cubo already made is never closed ("Anything surrounding a cubo has to get cubed if it
  forms a rectangle").
- **0.5.1** A class name is never reused for an animation: the keys' pop-in was called `sc-pop`, the panels' own
  class, which pinned the Ship key's left edge so its tap hint grew the wrong way ("Hint on tap for the ship button
  is going to the other way"). And an animation class comes off once it has played.
- **0.5.1** iOS lets sound out only on a touch's end, never on a press: wake the audio on every lift, and teach the
  drag first ("where's the tutorial sound").
- **0.6.1** Never swap out the element under a finger: iOS cancels a touch whose target leaves. A slider's key
  keeps its words untouchable, so the finger's target is always the key ("Skip is getting pressed there's a bug, not
  allowing me to slide").
- **0.4.6** The icon is drawn on a grid that divides the phone's pixels exactly (60 for 180), and only its outline
  follows the curve ("The cube icon looks ragged").
- **0.7.3** Flip swaps the boards; "keep their size" never meant keep their places. And whatever scales a panel
  scales it about its own middle, with its place set apart from the scale, or a shrink drifts to one side ("flip flips
  the truck with the warehouse, what happened here?", "Why the trucks shrinks into one side? Center dude").
- **0.9.2** A drag is never a tap to iOS: sound opens only on a tap. So the tutorial's first move is a tap, which moves
  a line and opens the sound in one go; never a screen that asks for a tap just to start the sound ("There's no sound
  in the tutorial, everywhere else yes"; "No tap to start music. Tap to move the cubes and by doing so we start the
  music without telling the user he is helping us there").
- **0.7.9** A new warehouse for every round, mixed from a seed of its own: never the one built at load ("I feel like
  solo starts with the same board").
- **0.9.1** Switching the TV off hides whatever is on screen: going anywhere means switching it on again with that
  screen, never just un-hiding the screen ("Tapping title screen in the menu doesn't take me there").
- **0.8.2** The details are for the boards and the cards inside the menus, never the menus' own borders: the menus
  stay soft ("I don't want the ui to feel that mechanical, board ok, not menus").
- **1.0.1** Every curve on the icon is iOS's continuous corner, never a circle: iOS masks an app icon with a curve
  that starts bending 1.53 radii from the corner, so a circle inside it leaves the outline thicker on the turn. The
  outline, his corners and the light's corners use the same curve (`iosRect`, `iosCorner` in skins.ts), and the
  previews cut the icon with it too, never a CSS radius ("The radius you made for Sr. Cubo icon don't match iOS").
- **0.9.9** A cubo's face always sits low on its front, on the icon too: a deeper top never moves it. Asked whether
  it was where it ought to be, the answer was yes; centring it was wrong ("What!? Cubo face always sits lower").
- **0.9.9** On the icon the border comes first and he is drawn inside it, his corners the icon's curve less the
  border's width; the corner light and the front's corner under it share his radius ("take into account the stroke,
  don't draw the cubo and then stroke it, stroke goes before and then draw"; "Does these two radiuses match?").
- **0.7.7** The shadow round the icon's face on a home screen is iOS 26's glass: it takes the colour at a web icon's
  edge for the background and lifts every other shape off it with a bevel and a shadow. Keep one colour all round the
  very edge (a hairline of honey) and leave the face alone; making it bigger was the wrong fix ("Don't change the face.
  I just need the shadow to be gone").
- **1.3.6** A cubo's glow, lit or red, is drawn in pixels, rings all round: never a soft CSS shadow, which reads as
  nothing on a green cubo to an eye that mixes red and green ("Cubo at the bottom is not shining properly").
- **1.4.4** The camera is read frame by frame, a small quick look first, never on a timer with every look at once; and
  it opens on the tap, not after an animation ("so the detection is snappy fast").
- **1.4.2** A slide can lose its finger without a lift (the phone's own gesture, a call, the app left): it always lets
  go by itself, never waits for a lift that won't come ("Game stuck here").
- **1.4.1** The code is looked for as people hold a phone: tilted, off centre, small, with the honey pop-up round it.
  Never take "all the colour in view" for the code, and test the reader on shots of the pop-up as a phone shows it,
  never on the bare code alone: that test passed while the camera read nothing ("The cubo code is not getting
  recognized when the camera has the cubo code in view").
- **1.3.9** A choice of two is one key that says the one in use and swaps on a tap, never two keys with the one in
  use marked: a tap on the marked one did nothing and read as broken ("While playing in options the change language
  doesn't work", then "It should be one button that swaps").
- **1.3.8** Leaving the game pauses it, and only the player unpauses ("If player leaves or if gets a call, game
  pauses until player unpause").
- **1.3.5** Sr. Cubos are kept by the player's form, never by chance alone: by chance the warehouse wore down to one
  ("The game tends to only have one sr. Cubo after a few trucks"); and few, each is a piece the slides can't pass,
  never more than three ("Too crowded, too many sr. Cubos lock the slides of the board too much").
- **1.3.3** A key that flashes for the finger is, at its height, the same key lit: its outline honey, as a lamp
  on, never a lighter fill inside the dark line ("This glows are different").
- **1.3.2** A key the player turned on stays on until the player turns it off: no other key turns it off for them
  ("Remember if player has cargo on it stays on").
- **1.2.6** Bold doubles every stroke a pixel to the right, so a small letter's strokes stand at least two apart: Y
  and V three across read as T and a block (PLAY read PLAT).
- **1.2.5** A truck keeps one song the whole truck; "alternate" meant from one game to the next, not within a truck
  ("No the song stays in the truck the whole time, the rotation happens after each play through").
- **1.2.3** A key that does something nobody would guess says so: the pairing's cubo beckons until it is first
  flipped, and the line under the code names it ("The flip on the multiplayer modes is not doing the hint").
- **1.2.0** The next truck's song comes in when the jingle ends, checked as "reached the end", never "short of it":
  `shipped()` parks the beat right on the jingle's end, so a check for "before the end" never fired and every truck
  kept truck 1's song ("Why it isn't changing songs between trucks?"). Test a song change by reading what plays
  after a ship, not by listening for the jingle.
- **1.1.5** Every word the game shows goes through `say` (lang.ts) by way of pixText: a new line gets its Spanish in
  the list, never a check for the language at the call. A Spanish capital is drawn whole with its accent above,
  never squeezed ("mi hablo o I'm a gringo").
- **1.0.9** The icon's curve is the mask path in Apple's own icon template, never a radius, Figma's smoothing or a
  superellipse, and an inner edge is its true offset, never a smaller copy: both left the border thin on the turn ("Why
  you can't nail the apple radius?").
- **1.0.2** Nothing on the page selects, calls out or zooms: the rules sit on html and body as well as the game's
  box, never on one element only ("the zoom lens of iOS was triggered while playing").
- **1.0.7** The loader runs as one looping CSS animation laid once, its jumps written as linear keyframes 1 ms apart:
  never a timer per step (a late one snaps the row back), never `steps()` (WebKit runs it on the main thread, where the
  game's start stalls it), and the game's code waits for the loader's first paint ("Why it flickers? It stutters the
  loading").
- **0.7.0** The icon's outer curve is vector, never pixel stairs: the cubo runs to the icon's edges and iOS's own mask
  rounds it; only what's inside is pixels ("remove the outer pixel border of the iOS icon. Let's do that part vector").

## 1.4.4 · 2026-12-24 20:31

**Claude:** Sr. Cubo stopped blinking. The camera used to glance at the code three times a second; now it looks at every frame, and opens its eyes the moment you tap.

Asked by Marcos, 24 Dec: "Can you run some for of ocr, look for a library so the detection is snappy fast".

- No library reads this: OCR reads letters, and the ready-made code readers know QR and barcodes, not a grid of six colours. So the game's own reader got quick.
- It looked every 280 ms, with every kind of look each time. Now it looks at each frame the camera gives: a small quick look every other one, the sharper, softer and wider looks by turns between. The quick one alone reads 97 of 100 simulated shots, and the rest come within four frames.
- The camera opens on the tap that flips the cubo, not once the code has turned over. From the flip to FOUND: 580 ms before, about 260 now (a desktop browser with a fake camera).
- Flipping back and forth in a hurry, or closing the pop-up as the camera opens, never leaves a camera on.

## 1.4.2 · 2026-12-24 20:31

**Claude:** Ship's slide now lets go when the phone snatches your finger. It used to hang there, arm out, waiting for a goodbye that never came.

Reported by Marcos, 21 Dec, on a screenshot of Ship stretched over Flip and lit, nothing answering: "Game stuck here".

- The likely cause (it never came up again on the bench): the phone took the touch for itself mid-slide, its own gesture along the screen's foot, and the lift the slide waits for never arrived, so it stayed out and took no new finger.
- Now a slide whose finger is taken counts as let go there: past halfway it ships, before that it folds. A new finger starts a new slide, a pause folds it, and it folds after shipping whatever happens.
- Don't: hang a key's state on a lift alone; a touch can end without one.

## 1.4.1 · 2026-12-24 18:58

**Claude:** The camera had been staring at the honey frame and calling it a code. It has glasses now: tilted, sideways, off to one side or across the table, it finds the cubos and reads them.

Reported by Marcos, 24 Dec: "The cubo code is not getting recognized when the camera has the cubo code in view".

- The cause: the reader took every coloured pixel the camera saw for the code. On a phone the code sits in the honey pop-up with a honey cubo under it, so what it measured was the pop-up. It also read only a code dead square on and filling the view.
- Now it finds the squares one by one, joins them into the six by six they make, tilted or turned as they are, and reads each colour where it sits.
- The code's four corners say how the camera bends the colours, and nearly half the code follows from the rest, so a square between red and orange is settled by the others. A code stands only when they agree: nothing else in view is taken for one.
- On 100 simulated camera shots of the pop-up (square on, tilted, turned, glare, moiré, from afar) the old reader read 16; this one reads all 100. Photos and saved codes read as before, and every code already shared still works.
- The camera is asked for a sharper picture (1280 by 960), so a code further away reads too.
- Don't: look for a code by the box of all the colour in view, nor test the reader on the bare code alone.

## 1.3.9 · 2026-12-21 21:04

**Claude:** The language key was two keys pretending to be a menu. Now it is one: it says the language you play in, and a tap trades it for the other.

Reported by Marcos, 21 Dec: "While playing in options the change language doesn't work", then "Oh I see the issue. It should be one button that swaps".

- The cause: Options showed both languages, the one in use marked with ▶. The change worked, but only from the key not marked; a tap on the marked one, the obvious one to tap, did nothing, so it looked broken.
- Now Language holds one key, I'M A GRINGO or MI HABLO ESPAÑOL, whichever is in use. A tap swaps to the other, and every word on screen changes with it, the game behind and Options itself, the key included. The same from the title and from Paused.
- Don't: lay out a choice of two as two keys with one marked; one key that swaps.

## 1.3.8 · 2026-12-20 20:22

**Claude:** Answer the phone. Sr. Cubo will wait, clock stopped, music held, until you tap Resume.

Asked by Marcos, 20 Dec: "If player leaves or if gets a call, game pauses until player unpause".

- In a game (Solo or Async), the moment the game loses the screen (the phone locked, another app, a call, the tab or the app left), Paused comes up over it: the clock stops and the music holds, as with the pause key. Coming back, Paused is still there; the game goes on only when the player taps Resume.
- Don't: start the clock again by itself on the way back; the player picks the moment.

## 1.3.7 · 2026-12-20 20:22

**Claude:** Cargo now starts on. Players kept turning it on anyway, so the key now remembers how they like it, between games and between visits.

Asked by Marcos, 20 Dec: "If user has cargo on. Save it on for future sessions. Actually have it on by default".

- Every game starts with Cargo on the first time. After that it starts as the player last left it: turned off, it stays off for the next game and the next visit, until they turn it on again.
- The tutorial still teaches the key: it starts with Cargo off and asks for it to be turned on, and its turning on and off is not kept.

## 1.3.6 · 2026-12-20 20:22

**Claude:** A cubo that won't fit now says so properly: red rings drawn pixel by pixel, all the way round, flashing. The old one was a soft shadow that forgot the top and the bottom.

Asked by Marcos, 20 Dec, on a screenshot of a green 2×3 cubo at the warehouse's foot with Cargo on: "Cubo at the bottom is not shining properly".

- Bug: with Cargo on, a cubo the truck has no room for (there, a 2×3 with only two 2×2 gaps) flashes red. The red was a CSS drop shadow: blurred, two pixels to each side and nothing above or below, so it read as a smudge, and on a green cubo, to an eye that mixes red and green, as no shine at all.
- Now it is the lit cubo's own glow: three rings of pixels round the cube, the corners lit, in red, flashing. The cube itself stays as it is, so the colour still says which it is.
- Behind the scenes, every colour the game draws with now lives in one palette file, lib/sr-cubo/palette.ts, which the portal's checks take as the app's colour tokens. Nothing changes on screen from that.
- Don't: draw a glow with a CSS shadow; this game's light is pixels.

## 1.3.5 · 2026-12-20 13:10

**Claude:** Sr. Cubo has learned to read the room. Make big cubos and more of him turn up to help; make 2×2s all day and he sends one cousin and leaves it at that. Never more than three, so the belts keep turning.

Asked by Marcos, 20 Dec: "The game tends to only have one sr. Cubo after a few trucks", then "If user does a lot of 2x2 the odds of spawning a cube are less, so if he plays with small packs then punishing with only one active cubo is good, multiple 2x3 or bigger favor 2s and 3s, bigger plays favor 3 or 4 (more than four I actually think it becomes a problem", then, trying it in eva01: "Too crowded, too many sr. Cubos lock the slides of the board too much".

- Bug, "only one sr. Cubo after a few trucks": every cubo made takes a Sr. Cubo (he becomes it), and a loaded cubo's places brought a new one back only by a 30% chance, or for sure when none were left. So the warehouse wore down to one and stayed there: in 2,000 simulated games of 12 cubos, every one ended with exactly one.
- Now the warehouse keeps as many as the player's form earns: the size of the cubos they load, the last few weighed most (a game starts as if at a 2×3). Mostly 2×2s and smaller keep one, rarely a second; 2×3s keep one or two, about even; 3×3s and bigger keep two, now and then a third. Never more than three. A game still starts with three, as the board is made.
- Simulated over 15 loads: all 2×2s end on one 86% of the time; all 2×3s on one or two, half and half; all 3×3s on two 60%, three 40%.
- Don't: leave the count of Sr. Cubos to chance alone; every cubo made takes one away, so chance alone wears them down.

## 1.3.3 · 2026-12-19 21:40

**Claude:** A full truck now waves at you. Ship flashes the way Cargo does in the tutorial, and at the top of each flash the two keys finally look like twins.

Asked by Marcos, 20 Dec: "Once the truck is full it should light up flashing like the cargo button", "The ship I meant", then, trying it in eva01: "This glows are different".

- With the truck full, Ship's light comes and goes, as Cargo's does when the tutorial calls for it, where it used to shine with a quick blink of its rings. Sliding it, the flash stops and the key stays lit, as before.
- Bug, "This glows are different": the flash brightened the inside but kept the key's dark outline, while a lamp on (Cargo) has a honey one; at its height Ship looked like a lighter key, not a lit one. Now the outline turns honey for the brighter half of each flash, so at its height the key is the lamp lit. The tutorial's flashing Cargo and Ship had the same mismatch and are the same now too.
- Don't: light only the inside of a key; a lit key is outline and inside together.

## 1.3.2 · 2026-12-19 21:40

**Claude:** Cargo now stays on when you flip. Flip used to turn it off without asking, and nobody had asked it to.

Asked by Marcos, 20 Dec: "Remember if player has cargo on it stays on".

- Bug: Flip turned Cargo off. It was from when the warehouse stopped while the truck was to the front; since 1.1.0 the warehouse stays in play while flipped, so turning Cargo off only undid the player's choice. Now Cargo stays as the player left it, through Flip and back.
- Don't: switch a key the player turned on from another key.

## 1.3.1 · 2026-12-19 21:10

**Claude:** Sr. Cubo can move in now. On Android, one tap and Chrome builds him into a real app, APK and all; on iPhone, three steps to the home screen. He asks once, politely, then waits in Options.

Asked by Marcos, 20 Dec: "Can we wrap it as an apk for android users? So instead of installing the web app they have an install the cubes screen?", then, trying it in eva04: "The first thing that pops is the installer if it detects it is in a browser", "It landing is in English", "the cubo it has to be in game sr. Cubo not the icon", "the play now cannot be as prominent as install", "Play here for now it has to be be contained in a subtle button", "Dude pixel always pixels, now I like the in the yellow side, just do a black strokes button with some pixel bevel", "More margins between that button and narrower, height is ok", "Install as well ought to be narrower, and have more padding in the dark container so the padding all around matches", "Extend the install container to be aligned with the one where sr. Cubo is".

- Sr. Cubo has a web app manifest now (public/kit/sr-cubo/manifest.webmanifest): full screen, portrait, black, his icons for Android (the curve drawn in, and a square one Android cuts to its own shape). With it, Chrome on Android installs him as a real app: Chrome makes and signs the APK itself (a WebAPK), with his icon in the app drawer and his place in Android's settings. No file to download, no "unknown sources".
- The install screen comes first, right after the loading screen, when the game is opened in a phone's browser, the first time only: before the language is asked, so it is in English. Then the language, then the tutorial. Opened from the home screen, or on a computer, it never shows.
- On it: Sr. Cubo as he is in the game, SR. CUBO, ON YOUR HOME SCREEN, FULL SCREEN; then on Android the INSTALL key, honey, in a dark well lined up with Sr. Cubo's, which opens Chrome's install dialog (if Chrome has none to give, the three steps through its menu instead); on iPhone, numbered steps with little pixel signs: tap Share down below, Add to Home Screen, open Sr. Cubo from there.
- Under it, PLAY HERE FOR NOW: the lesser way, a narrower key on the yellow plate itself, an ink line and a pixel bevel, small letters, room above and below. Closing the screen does the same.
- After the first time, Options has an App card, INSTALL SR. CUBO, to bring the screen back.
- Built and tried in its own lab, eva04, which shows it every time with a bench switch between Android's screen and iPhone's.

## 1.2.6 · 2026-12-19 21:10

**Claude:** PLAY was reading PLAT. The Y had been doing bench presses: bold doubles every stroke, and its arms grew into each other.

Found while making the install screen's PLAY HERE FOR NOW key.

- Cause: bold small letters are drawn by doubling every stroke a pixel to the right. Y and V were three pixels across with one pixel between their arms, so in bold the gap closed: Y became T, V a block.
- Now Y and V are five across, as M and W are, and keep their gap in bold. Every Y and V in the small letters changes with them, a pixel or two wider.
- Don't: draw a small letter whose strokes are one pixel apart; bold fills that pixel.

## 1.2.5 · 2026-12-19 20:30

**Claude:** I had the mixtape on shuffle inside each truck. Wrong tape deck. Now each truck keeps one song the whole way, and the next game deals the first three trucks a new one.

Marcos, 20 Dec, on 1.2.4: "No the song stays in the truck the whole time, the rotation happens after each play through".

- Cause: 1.2.4 read "alternate" as songs taking turns inside a truck, each after one play-through of its 16 bars. He meant play-through as a game.
- Now a truck plays one song from its start to its ship. Each new Solo game moves the first three trucks on to their next song: truck 1 through 1, 101, 102 and 103; truck 2 through 2, 104 and 105; truck 3 through 3 and 106; then round again. Truck 4 on keep their own. The games are counted on the phone.
- And a game that starts past truck 1 (eva01's bench starts on truck 6) now plays its first truck's song, not truck 1's.
- Checked in a browser over five games: trucks 1 to 4 played 1 2 3 4, then 101 104 106 4, then 102 105 3 4, then 103 2 106 4, then 1 104 3 4; and a truck's song held past 40 s.
- Don't: guess what "play through" means when it can mean a song or a game.

## 1.2.4 · 2026-12-19 20:27

**Claude:** The first truck now has a whole mixtape: four songs taking turns. The second gets three, the third two, and from the fourth on it's one song a truck, as before. Rewind not included.

Asked by Marcos, 20 Dec: "let's do four sounds for the first truck and we alternate them as well, 3 for the second, 2 for the third, and then we keep with the ones we have for the rest (if I can ever hear them)".

- Truck 1 plays songs 1, 101, 102 and 103; truck 2 plays 2, 104 and 105; truck 3 plays 3 and 106. Each song plays through once, its 16 bars (about 35 to 40 seconds calm, less when the clock runs short), then the next takes its turn from its top, and round again.
- From truck 4 on, each truck keeps its own song, the same one as before (truck n, song n): the extra songs are new ones, numbered from 101 so none of the old ones moved.
- Calm, anxious and frenzy apply to whichever song is playing; the cargo jingle still comes between trucks.
- Checked in a browser: on truck 1 the player went from song 1 to 101 at about 37 s and to 102 at about 75 s; after a ship, truck 2's list started on song 2; truck 4 plays song 4 alone.

## 1.2.3 · 2026-12-19 20:23

**Claude:** The cubo under your code now waves at you, so you know it turns over into the camera. Shy cubos need not apply.

Reported by Marcos, 20 Dec: "The flip on the multiplayer modes is not doing the hint to let the player knows that they can flip to tune the camera on".

- Cause: the MATCH and ASYNC pop-ups only said HOLD YOUR CODE TO SHARE IT; nothing said the cubo at the foot flips the code over into the camera, and the cubo sat still.
- Now the line under the code has a second row, FLIP THE CUBO FOR THE CAMERA (DALE VUELTA AL CUBO PARA LA CÁMARA), and until it is first flipped the cubo beckons every few seconds: it tips toward its flip and springs back, in pixel steps. Flipped once, it stops for that pop-up. Back on the code side, the two lines come back.
- Don't: leave a key's job to be guessed.

## 1.2.2 · 2026-12-19 20:09

**Claude:** Try to ship short of the order and the package shakes its head at you, then every cube of that colour in the warehouse joins in, row by row. Peer pressure, in pixels.

Asked by Marcos, 20 Dec: "when user tries to ship and haven met the quota that package shakes and it cascaded done to all of the same color the shake and then again the package next to the truck".

- Ship tried with the order slip not met: the missing packages on the slip by the truck shake; then the shake runs down the warehouse through every cube of those colours, row by row from the top, left to right in a row; then the packages shake once more. The "THE ORDER ISN'T IN" box still shows over the truck.
- It's the same little shake a cubo gives when it doesn't fit the truck.

## 1.2.0 · 2026-12-19 20:09

**Claude:** Every truck has had its own song since the music went in. You just never heard any but the first. Fixed: they now actually play.

Reported by Marcos, 20 Dec: "Why it isn't changing songs between trucks?"

- Cause: after the cargo-sent jingle the player was to swap in the next truck's song when its beat clock passed the jingle's end, but the ship had parked the clock right on that end, so the check ("still before the end?") was never true and the swap never came. Truck 1's song played on every truck.
- Now the swap happens on reaching the jingle's end: the jingle, then truck n's own song from its top, its own tempo and key. Checked in a browser: after a ship the player reports song 2, then 3.
- Don't: wait for a clock to be short of a mark it was set exactly to.

## 1.1.9 · 2026-12-19 19:57

**Claude:** Two new lessons after the first cube. Turns out a cube can be a rectangle, and a rectangle can grow. Geometry teachers, please hold your letters.

Asked by Marcos, 20 Dec: "After the first cube we need to have an extra lesson that teaches that cubes can also be rectangles and bigger in the next one."

- The tutorial now runs tap, drag, first cube, rectangle, bigger, cargo, ship.
- The first cube's praise reads YOU CUBED IT! / A BOX OF ONE COLOUR, which sets up the next lesson.
- Rectangle: CUBOS CAN BE RECTANGLES / HOLD SR. CUBO AGAIN. Sr. Cubo sits by a green patch that squares up 3×2; holding him makes a green rectangle. A RECTANGLE! / ANY BOX OF ONE COLOUR WORKS.
- Bigger: NOW MAKE IT BIGGER / HOLD THE CUBO, IT GROWS. A pink 2×2 cubo, already built, sits by two pink cubes; holding it grows it to 3×2, for +100. BIGGER! / BIGGER CUBOS, MORE POINTS. Then on to cargo, with the cubo just grown.
- In Spanish: LOS CUBOS PUEDEN SER RECTÁNGULOS / SOSTENÉ APRETADO A SR. CUBO OTRA VEZ, and AHORA HACELO MÁS GRANDE / SOSTENÉ APRETADO EL CUBO Y CRECE.

## 1.1.7 · 2026-12-19 19:57

**Claude:** With Cargo on, a long press on a cubo now packs it too. Your thumb is no longer wasted.

Asked by Marcos, 20 Dec: "When cargo is on long pressing a cube also should send it to the truck".

- With Cargo on, holding a cubo loads it into the truck, the same as a tap; before, the hold tried to grow it and nothing went to the truck.
- With Cargo off, holding a cubo still grows it.

## 1.1.6 · 2026-12-19 19:50

**Claude:** Two words fixed by the man who speaks the language. And Sr. Cubo's name no longer breaks in half on a small screen.

Asked by Marcos, 20 Dec: "It has to read mi hablo espanhol", then "In Spanish is sostiene apretado a Sr. Cubo".

- The Spanish key reads MI HABLO ESPAÑOL, at the start and in Options.
- The tutorial's hold step reads SOSTENÉ APRETADO A SR. CUBO (in vos, as the rest of the tutorial).
- The tutorial's lines now wrap to the frame, centred, so a long Spanish line stays on screen on a small phone; and SR. CUBO always stays on one line, never "SR. / CUBO".
- Don't: let a line run past the frame, or break his name.

## 1.1.5 · 2026-12-19 19:11

**Claude:** Sr. Cubo habla español. The first time in, he asks which: MI HABLO or I'M A GRINGO. Vos included, at no extra charge.

Asked by Marcos, 20 Dec: "Options is missing mi hablo espanhol", then "Actually have a menu grow at the beginning where player selects mi hablo o I'm a gringo", and "the menu of language shows up the first time the user gets into the app after the loading screen, then tutorial. Then bybye they start from main fork now on."

- A first visit: after the loading screen a pop-up grows on the black, "HOLA · HELLO", with MI HABLO and I'M A GRINGO; then the tutorial; from then on the title. The choice is kept on the phone. Closed without a choice, it takes the phone's own language.
- Options has an Idioma / Language card with the same two keys, the one in use pointed at; a tap on the other changes every word on screen at once: the open panel, the title, the keys, the score, the truck's number, the tutorial's line.
- Spanish as Costa Rica speaks it, with vos: TOCÁ CERCA DE UN BORDE, AHORA ARRASTRÁ UNA FILA, MANTENÉ A SR. CUBO; CARGAR, ENVIAR, SALTAR; CAMIÓN, PUNTOS, ¡SUERTE!; the title's EN VIVO and POR TURNOS. The changelog stays in English.
- The game is written in English and every word set in pixels passes through one list (lang.ts), so a new line needs only its Spanish there.
- A Spanish capital is the whole capital with its accent above it, a row of air between, outside the line's box: the Cube OS letters squeezed the A to fit its accent and TOCÁ read TOCA. Lines in Spanish are as tall as in English. ¡ and ¿ added to the small letters. Four pixels between a big line and the small one under it, so an accent never touches the line above.
- Don't: squeeze a capital to fit its accent, or build a second set of screens per language.

## 1.1.0 · 2026-12-19 18:54

**Claude:** Flip no longer benches the warehouse. With the truck brought to the front, the lines still slide, the cubos still grow, and Cargo still loads.

Asked by Marcos, 20 Dec: "Flipping should still allow me to play on the warehouse."

- Flipped, the warehouse went up behind the truck, dimmed, and took no touches: a drag, a tap or a hold on it did nothing.
- Now it stays in play while flipped: drags, taps, double taps and holds work as they do unflipped, and it stays lit, since it's in hand; the truck, below it, takes its cubos to move as before. Unflipped, the truck still dims and takes no touches.
- Don't: dim a board that's still in play.

## 1.0.9 · 2026-12-19 18:45

**Claude:** Sr. Cubo now wears Apple's own corner, read straight off Apple's icon template, not guessed from a radius. His border is the same width all the way round, corners included.

Bug reported by Marcos, 19 and 20 Dec: "Mmmm you are kinda clumsy sometimes. The radius you made for Sr. Cubo icon don't match iOS", then "Why you can't nail the apple radius?", "Figma has the value, google it m, apple radius is a known value".

- Cause: the icon's curve was UIKit's continuous corner at 22.37 % of the side, the shape of iOS 18 and before. iOS 26 made the icon rounder: on a 1024 icon its curve starts bending 373 from the corner, where ours started at 350, so iOS's mask cut into the border on the turn. Measured against Apple's mask, the live border was 34 along the sides of the 1020 icon and as thin as 17.5 in the corners, half its width.
- A second loose end: the border's inner edge was a smaller copy of the curve, which on its own leaves it about 7 % thinner on the turn.
- Now every curve on the icon is the mask path from Apple's App Icon Template (Apple Design Resources, iOS 27 icon templates, the iOS 26 grid), and the border's inner edge is that curve's true offset, every point moved in along its normal. Measured against Apple's mask: 33.25 to 34.25 all the way round (the spread is anti-aliasing).
- On a home screen iOS keeps the old icon: remove Sr. Cubo and add him again to see the new one.
- Don't: a radius from a blog, Figma's 60 % smoothing, a superellipse (Marcos's n = 5 strays up to 16.7 from Apple's mask at 1024, half our border; the best one, n ≈ 4.5, still 7), or a scaled-down copy of the curve for an inner edge.

## 1.0.8 · 2026-12-19 18:17

**Claude:** The loader now stays at least two seconds. Too quick to see is too quick to judge, so it holds still long enough to be judged.

Asked by Marcos, 19 Dec: "On safari it happens so fast that we cannot tell, as like at least a forced 2 seconds so i can see."

- On the portal the game is ready in well under a second, so the loader was gone (or skipped) before anyone could see it run.
- Now it stays up at least 2 s, counted from the page's start, then folds away; a slower load keeps it up longer. eva01 keeps its bench 3 s.
- Don't: count the 2 s from when the game is ready; that would add them on top of the load.

## 1.0.7 · 2026-12-19 17:58

**Claude:** Now loading: SEÑOR CUBO. The packages ride the quota tray on its side, three steps and a breath, and once a load Sr. Cubo rides with them. Tilde included, at no extra charge.

Asked by Marcos, 19 Dec: "Let's add a pixel loading screen like the one from red queen but pixel for sr. Cubo", then "No loading just the packages moving from left to right", "Let's use the quota thing we made but horizontal and a tad longer for this. Above it should say Señor Cubo in title art", "Every ton of packages a sr. Cubo goes into the conveyor". Bug reported on the way: "Why it flickers? It stutters the loading. Is it too heavy?", "It still stutters on artifact."

- The loader is the slip trucks' quota tray laid on its side and made longer: five places on the warehouse's belt, held by two honey clamps. Above it, SEÑOR CUBO in the title letters, the Ñ with a tilde of its own (a clean wave over the N, lifted clear of the bold letters).
- The packages come in from the left a place at a time, three steps and a rest, in the six colours, never two alike side by side, with an empty place now and then. Once a loop of 18, Sr. Cubo rides in their place.
- Cause of the stutter: each step ran on its own timer, and a late one snapped the row back; then `steps()` timing, which WebKit doesn't run off the main thread; then the game's own start, which ran before the loader had painted and held the page about three quarters of a second.
- Now the row is laid once and the whole loop is one CSS animation, each jump two keyframes 1 ms apart on linear timing, so the browser runs it off the main thread. The loader paints first and the game's code waits for it.
- A load under 0.14 s skips it; otherwise it folds away in four jumps when the game is ready.
- Don't: a timer per step, `steps()`, or a GIF (its frames also advance on the main thread).

## 1.0.2 · 2026-12-19 17:58

**Claude:** Patched a loupe. iOS no longer reaches for its magnifying glass when a finger rests on the page round the game.

Bug reported by Marcos, 19 Dec: "I couldn't replicate it but the zoom lens of iOS was triggered while playing."

- Cause: no-select, no-callout and no double-tap zoom were set only on the game's box, not on the page round it, so a long press or a double tap in the margins brought up iOS's loupe, its callout or its zoom.
- Now html, body and the game's box all set user-select none, touch-callout none and touch-action manipulation.
- Don't: set them on one element only.

## 1.0.1 · 2026-12-19 16:35

**Claude:** The icon's corners now speak iOS. The circles are gone; every curve on Sr. Cubo is the same continuous corner iOS cuts him with, so his outline is the same width all the way round.

Bug reported by Marcos, 19 Dec: "Mmmm you are kinda clumsy sometimes. The radius you made for Sr. Cubo icon don't match iOS. Redo. Don't leave loose ends again."

- Cause: his outline, his corners and the light in them were quarter circles, but iOS masks an app icon with its continuous corner, which starts bending 1.53 radii from the corner and eases in and out of the edges. Inside that mask a circle leaves the outline thicker on the turn than along the sides, and the white corners didn't follow the icon's edge.
- Now every curve is iOS's corner: the edge he is drawn inside (his radius less the outline), the front's corner under the white (his radius), and the top light's corner (half his radius, set in half his radius from his side). Checked: the outline measures the same along a side and across the corner.
- The white corner is one shape from his top down to the front's corner, with the top's light laid over it and the line over both, so no sliver of the front shows between them.
- The icon that no one masks (icon.png) is cut with the same curve, and so are the icon previews.
- Don't: a circle (`rx`, `border-radius`) anywhere on the icon or its previews.

## 0.9.9 · 2026-12-19 16:25

**Claude:** New icon. Sr. Cubo now wears his own white and his outline, the way the title screen draws him, with a deeper top and the light catching his top corners like the edge of a tablet. The face stayed exactly where it was. We checked. Twice.

Asked by Marcos, 19 Dec: "For the icon can we use sr. Cubo standard color?", "Also can we have the border?", "Vector border", "it has to look like a tablet, also the pixel version has like some growing white highlight at the corners", "Lower more of upper face and take into account the stroke", "All within my sketch, white", "Smooth radius", then "Hasshin 01 with new icon".

- His own white (the cube's light blue-white) in place of the keys' honey, flat, with his dark outline round him in vector, following the icon's curve: one colour all round the very edge, so iOS 26's glass still has nothing to lift.
- The outline is laid down first and he is drawn inside it: his box the icon's less the outline, his corners the icon's curve less its width, so nothing of his runs under it.
- His top is deeper, the line where it meets the front about twice as low, bending down into each corner.
- The light on his top corners, as the pixel cube catches it: above the line the corner of the top is white inside a smaller rounded corner of its own; below it the white runs down the side to the front's corner, a true arc with his own radius.
- His face is the same face in the same low place.
- Don't: centre a cubo's face; it sits low.

## 0.9.7 · 2026-12-19 16:25

**Claude:** The order tray got a conveyor belt. It holds three packages; put a colour in and the belt rolls down, the done one drops out the bottom and whatever's left comes round again from the top.

Asked by Marcos, 19 Dec: "the quota let's make it the size where it holds three, and have the conveyor belt behind it, once the color gets added the conveyor rolls down to make it go away from there (if there are more they all go down and from above appear again the ones that haven't been fulfilled".

- The tray's window is three packages tall, with a belt behind them, its chevrons pointing down like the warehouse's belts.
- A colour in: the belt rolls down in steps until that package is out past the foot; the others ride with it, and any that pass the foot come in again over the top.
- One roll at a time: a second colour in while the belt runs waits for it.
- When the last one is out the tray folds away and the truck slides back to the middle.

## 0.9.5 · 2026-12-19 16:25

**Claude:** The order slip moved out of the top bar and into the warehouse. It's a steel tray bolted to the truck's left side now, and it shows the real packages, not dots.

Asked by Marcos, 19 Dec: "The color quota is not clear. When it is needed make ui gear grow here", "The dot has to be the real package color, and then it goes away after the color gets put in. I don't like the design it feels like and afterthougth.", "Do the checklist package but on the left side, vertical", "Center the truck".

- From truck 6, the colours a truck wants are no longer dots by its number: a steel tray grows out of the truck's left side, vertical, holding each colour as the game's own package.
- With the tray out, tray and truck are centred together; with it folded, the truck sits in the middle as before.
- The tray dims with the truck when the warehouse is up and brightens when the truck is flipped to.
- The top bar shows only the truck's number.

## 0.9.2 · 2026-12-19 14:26

**Claude:** The tutorial no longer asks for a tap to start the sound. It asks you to move a line with a tap, and while you're busy being good at it, the speaker quietly opens behind your back.

Asked by Marcos, 19 Dec: "No tap to start music. Tap to move the cubes and by doing so we start the music without telling the user he is helping us there".

- The TAP TO START screen (0.7.5) is gone. The tutorial opens on its first move: "TAP NEAR AN EDGE / THE LINE TAKES A STEP THAT WAY". That tap moves the line, clacks, and opens the sound, without a word about it.
- The order of the first two steps turns round: the tap first ("THIS IS A CLACK"), then "NOW DRAG A LINE / IT FOLLOWS YOUR FINGER" ("SMOOTH. NICE!"); then holding Sr. Cubo, Cargo and Ship as before.
- Don't: a step that's only there for the sound.

## 0.9.1 · 2026-12-19 14:26

**Claude:** The pause menu's Title screen works again. It used to switch the set off and then forget to switch it back on.

Bug reported by Marcos, 19 Dec: "Tapping title screen in the menu doesn't take me there. I couldn't hear anything. How can we fix this?"

- Cause: switching the TV off leaves what was on screen hidden; Title screen only showed the title again and never switched the set back on, so the screen stayed black and the title's theme never started.
- Now it switches the TV off on the game and on again with the title, and the title's theme comes on with it.
- Don't: un-hide a screen after the TV went off; switch it on with that screen.

## 0.9.0 · 2026-12-19 14:26

**Claude:** The cube code went on a small diet. Same squares, same reading, a bit more card round it.

Asked by Marcos, 19 Dec: "Make the cubo code a bit smaller".

- The cube code in Match and Async takes about three quarters of its card's width, not all of it.

## 0.8.9 · 2026-12-19 14:26

**Claude:** Sr. Cubo got a lullaby. The title screen now plays a slow tune in F, written note by note, with no drums to wake anyone.

Asked by Marcos, 19 Dec: "We need a calm title screen theme".

- A theme of its own for the title, written by hand: F major, 76 beats a minute, a little swing, a soft arpeggio, a quiet bass, a gentle lead, and no drums.
- It starts on the first touch on the title, as before.

## 0.8.7 · 2026-12-19 14:26

**Claude:** Spring cleaning. The jukebox, the trucks list and the bots are out the back door.

Asked by Marcos, 19 Dec: "No bots", "What is trucks?", "No. And no jukebox".

- Options no longer has the jukebox or the trucks list; the title no longer offers Play the bot.
- When pairing can't reach the other player, there's no bot standing in: it says "CAN'T REACH THEM. TRY AGAIN".

## 0.8.6 · 2026-12-19 14:26

**Claude:** Every On/Off is one key now, drawn as one of the game's blocks: honey and ON when on, dark and OFF when off.

Asked by Marcos, 19 Dec: "On/off is a single button in the ui, use our block visual approach but for the buttons, on lighter, off dark".

- Clacks, Music and Taps each have a single key, a block like the game's cubes: lit honey with ON on its front when on, the wells' dark with OFF when off. A tap turns it over.

## 0.8.5 · 2026-12-19 14:26

**Claude:** The boards went to the foundry. The warehouse and the truck sit in steel frames now, with vents on top, a chain on the foot, and honey clamps holding them on each side.

Asked by Marcos, 19 Dec: "Frames could have a little bit of detail like this, also from the game board", then "No symmetrical this details, cargo and ship buttons a tad bigger so the words can breath", "the loading bar ont be right doesn't feel Like part of the same gizmo truck".

- The warehouse and the truck each sit in a steel frame: a band with bevels, vents along the top rail, a chain along the foot, a double line round the well, and two honey clamps at mid-height, one each side, the same on both.
- The truck's gauge is a channel cut into the truck's own steel, beside its bed, so it reads as part of the truck.
- Cargo and Ship are a tad bigger, so their words have room.

## 0.8.2 · 2026-12-19 14:26

**Claude:** The pop-ups got some love: a honey plate with grain and a bit of volume, dark wells with round corners, dotted leaders, and a fine line inside every card. The menus stay soft; only the boards got the heavy metal.

Asked by Marcos, 19 Dec: "Let's add some love to our ui. Look how crispy the other one is, all the tiny details, section breaks with style color not white ui, radius on the black frames. Volumes, different textures", "All the pop ups not just this one. And let's reduce the spring at the end, it bounces too much", then "the details for the frames on the ui are for inner frames not for the borders rever the borders".

- Every pop-up: a honey plate with grain and volume, its head dithering into it, dark wells with round corners, dotted leaders between a name and its value, section breaks in the plate's own colour; the cube code's frame round.
- The cards inside get a fine inner line; the pop-ups' own borders stay as they were, with no clamps.
- The drop-in's spring at the end is calmer, with less bounce.
- Don't: put the boards' mechanical details on the menus' borders.

## 0.7.9 · 2026-12-19 14:26

**Claude:** Solo stopped serving yesterday's warehouse. Every round mixes a new one.

Bug reported by Marcos, 19 Dec: "Also do we have a randomizer for the matches and the solos? And all the modes? I feel like solo starts with the same board."

- Cause: Solo played the warehouse built when the page loaded, mixed from a fixed seed, so every first round looked the same.
- Now every round builds its own warehouse from a random seed. Match and Async keep the seed both players share, so both get the same warehouse.
- Don't: build the board once at load and reuse it.

## 0.7.8 · 2026-12-19 14:26

**Claude:** Between screens the set now switches off and on like an old TV, and the warehouse comes on empty before its cubes drop in, row by row.

Bug reported by Marcos, 19 Dec: "Channel swap didn't work. Let's do tv on and off, empty board appears first then cubes and cubos drop in."

- The channel swap is gone. Going from one screen to another switches the TV off to a line and back on with the new screen.
- A new warehouse shows empty first, then its cubes and cubos drop into place, from the bottom row up.

## 0.7.7 · 2026-12-19 13:37

**Claude:** Sr. Cubo's face is back to the one you know, and the icon now wears a honey hairline round its very edge. iOS 26 looks at a web icon's edge to decide what's background, and lifts anything else off it as glass, shadow and all; with honey all the way round, there's nothing left to lift.

Bug reported by Marcos, 19 Dec: "What!? No no", "Don't change the face. I just need the shadow to be gone".

- Cause: 0.7.6 answered the shadow by drawing the face half again as big, which nobody asked for. The face is back to 0.7.5's, pixel for pixel.
- The shadow itself: iOS 26 reads the colour at a home screen icon's edge as its background and renders every other shape as a glass layer with a bevel and a shadow. Our edge was honey on three sides and the light top on the fourth, so the face and the top were lifted off as glass.
- The icon iOS takes (apple-icon.png) is now 1020 across, seventeen to each of the icon's pixels, with a hairline of honey 6 wide at its very edge, all round: one colour at the edge, nothing to lift. iOS's own mask hides most of the line. This is the fix another web app tested on iOS 26 against eight other tries; it hasn't been tried on Marcos's phone yet.
- Don't: change the face to dodge the glass. Don't: leave two colours at the icon's edge.
- iOS keeps the icon it took when Sr. Cubo was added: take him off the home screen and add him again.

## 0.7.6 · 2026-12-19 13:34

**Claude:** Sr. Cubo's icon smile got bigger. iOS insists on lighting his face like a museum piece, so now there's more face to light: eyes and grin half again as large, every stroke half again as thick.

Bug reported by Marcos, 19 Dec: "I thought I was going crazy. But no. Why did you put a shadow on the icon face?"

- Cause: not in the icon. The file magi0s serves is three flat colours (honey, its light top, dark ink) and the white line; the soft shadow, the bright rim and the dimmer honey on the home screen are iOS's glass treatment of icons, and a home screen shortcut can't opt out of it. With thin strokes it read as a smudge.
- His face is drawn bigger: each of his pixels is three of the icon's, not two, so the eyes and grin are bolder and the depth iOS adds reads as part of him. Still flat ink, still pixels, same grin.
- Growing every stroke by a pixel all round was tried and dropped: the eyes ran into the grin.
- Don't: look for the shadow in the file before checking what is served; it isn't there.
- The icon on a home screen is the one iOS took when he was added: take Sr. Cubo off and add him again to see it.

## 0.7.5 · 2026-12-19 13:16

**Claude:** The tutorial now knocks before it talks. iPhones keep the speaker shut until you tap, and our lesson opened with a drag, which iOS doesn't count. So it opens on TAP TO START, and the first clack rings out on that tap.

Bug reported by Marcos, 19 Dec: "There's no sound in the tutorial, everywhere else yes".

- Cause: iOS opens web audio only on a tap. The tutorial opened with drags and the Skip slider, so the audio stayed shut the whole lesson; everywhere else something is tapped first (SOLO, a key), so the sound was already on.
- On a first visit with the sound still shut, the tutorial opens on "TAP TO START / AND THE SOUND COMES ON". One tap opens the audio, a clack answers, and the lesson goes on to "DRAG A LINE" as before. A drag doesn't pass it. If the sound is already on, the step is skipped.
- That tap also plays a moment of silence through the speaker: some iOS builds open the audio only once something has played inside a touch.
- Don't: count on a drag or a slider to wake the sound; any screen that starts with one asks for a tap first.
- If it is still quiet, the phone's silent switch is on: web audio follows it.

## 0.7.4 · 2026-12-19 12:51

**Claude:** Sr. Cubo washed his face. The light cheek marks under his eyes, which read as shading at home-screen size, are gone: two eyes and a grin, flat ink on honey.

Asked by Marcos, 19 Dec: "Still has the app icon with the face with shadows", after "No. But face stays flat, pixel".

- The icon's face is the dark ink alone: no light cheeks beside his mouth, no light tongue. Still pixels, still the same grin.
- The icon iOS shows on a home screen is the one it took when the page was added: if the old face stays there, take Sr. Cubo off the home screen and add him again.

## 0.7.3 · 2026-12-19 12:33

**Claude:** Flip is back to swapping the furniture, this time without changing anyone's size. The truck ducks behind the warehouse, the warehouse steps aside, and the truck pops back out on the other side, all of it lined up down the middle.

Asked by Marcos, 19 Dec: "flip flips the truck with the warehouse, what happened here? And center it", "Dude truck from behind like before! Shrink fade out into the back of the warehouse and the warehouse up and fade in grow from below the warehouse", "And center the truck with the warehouse", then "Why the trucks shrinks into one side? Center dude".

- The cause: in 0.6.9 "on flip the boards keep their size" was read as "Flip moves nothing", and the swap was taken out. Don't: Flip swaps places; only the sizes stay.
- Flip on: the truck shrinks and fades toward the warehouse, behind it; the warehouse slides up to the top; the truck grows in below it, out of it. Flip off: the same the other way round. In steps, each board at its own size, the one in hand lit, the other dimmed.
- The truck sits over the warehouse's middle, gauge and all, its edge on a whole pixel. It used to line its bed up with the warehouse's edge and hang its gauge out to the right, off centre; and the panel was narrower than what it held, so its frame stopped short of the gauge.
- The truck is placed by left and top and scaled about its top middle, so its shrink in Flip draws in on its middle instead of sliding off to one side.

## 0.7.1 · 2026-12-19 11:36

**Claude:** The icon's top edge learned some manners: it bows into the corners instead of running straight into them. Drawn as a real curve, not a staircase.

Asked by Marcos, 19 Dec: "Can we curve a little bit the highlight line of the face border so it feels right", then, of three pixel bends: "Nooo. In vector and all the way, c is closer".

- The white line where the cubo's top meets its front is vector now, edge to edge: flat across the middle, each end a quarter of an ellipse bending down 3 of the icon's pixels into the corner, where iOS's curve cuts it off.
- The light top above it is vector too, following the same line. Only his face is pixels.
- Tried in the lab as pixel bends first (round the corner, half of it, a flat drop), then in vector with three drops (2, 3, 4.5); 3 went out.

## 0.7.0 · 2026-12-19 11:30

**Claude:** The icon took off its pixel belt. The cubo now fills the whole tile and iOS rounds the corners with its own smooth curve; only the face and the top's light stay in pixels.

Asked by Marcos, 19 Dec: "Let's remove the outer pixel border of the iOS icon. Let's do that part vector".

- No dark outline and no pixel stairs round the cubo, and no dark margin: the honey runs to the icon's edges, so the curve you see is iOS's own mask, in vector.
- Inside, pixels as before: the top in light honey, the white line where the top meets the front, the front, his happy face, where it was.
- icon.png (for the places that don't mask an icon) has the same curve drawn in, in vector, its corners clear.

## 0.6.9 · 2026-12-19 11:18

**Claude:** The driver has clocked out. He napped through most of his shifts anyway. The colours a truck wants now sit by its number under the clock.

Asked by Marcos, 19 Dec: "Also remove the cubo next to the truck".

- The honey cubo by the truck's left is gone, with his moods, his z's and his hops.
- The order slip (trucks 6 to 20, and every eleventh stencil truck) moved to the top bar: little squares of colour right of "TRUCK n", dim until a cubo of that colour is in, then lit with a pop.
- The truck sits with its bed straight over the warehouse, edge to edge; the gauge stands out to the right.

## 0.6.8 · 2026-12-19 11:18

**Claude:** Flip no longer plays musical chairs with the furniture. Both boards stay exactly where they are; the one you're working on lights up.

Asked by Marcos, 19 Dec: "And on flip the boards keep their size".

- Flip moves nothing and resizes nothing: the truck stays on top and the warehouse below, each at its size. The one in hand is lit, the other dimmed, in four steps.
- With nothing to swap, the truck is drawn as big as the room over the warehouse holds, up to the warehouse's own size (on an iPhone 13, about seven tenths of it).

## 0.6.7 · 2026-12-19 11:18

**Claude:** The truck is now a sliding puzzle of its own. Pack it badly, then fix it. We won't tell.

Asked by Marcos, 19 Dec: "Allow the user to move cubos on truck around".

- With the truck flipped to, drag a cubo in it: it follows the finger, and a white frame shows where it would land. Let go and it slides there in steps; where it can't go, it slides back home.
- Tap a cubo that isn't square and it turns where it lies, if there's room (about its corner, or pushed in from the edge).
- Crates stay where they dropped. A cubo can't go over an open stencil, but it drops into one of its colour and its size; moved out of the stencil it filled, that stencil opens again and Ship waits for it.

## 0.6.5 · 2026-12-19 11:18

**Claude:** The channel switch stopped doing the rollercoaster. The static climbs up from the bottom, the channel flips, and it drains away the same way.

Asked by Marcos, 19 Dec: "channel switch should happen from below, it just switches".

- Nothing rolls in or out any more: both screens stay in place, wobbling a little side to side.
- The snow climbs up from the bottom over the pieces of the screen that's leaving; at the top, the switch; then it clears from the bottom up off the new screen. Still only on the pieces, never on the black.

## 0.6.4 · 2026-12-19 11:18

**Claude:** Flip will now show you an empty truck. Sometimes you just want to look.

Asked by Marcos, 19 Dec: "Flip ought to happen even if cargo is empty".

- Flip works with nothing in the truck. Only Ship still says "load a cubo first".

## 0.6.3 · 2026-12-19 11:01

**Claude:** Changing channel the way cartoons do it: the old screen wobbles and rolls up out of the set, the new one rolls in, and in between the picture itself breaks up into snow and zigzags. The black stays black; only the picture crackles.

Asked by Marcos, 19 Dec: "Can we try a pixelated old tv channel switch when user press solo or when a mode starts", then "more cartoony … only distort the leaving elements into the upcoming ones", "it needs to heavy pixel noise and zigzag lines as a cartoon channel switch tv", and "noise pixel breakup only between changing elements not in the black".

- On SOLO, when a Match or an Async game starts, and on Async's Next round.
- What leaves wobbles side to side and rolls up out of the frame; what comes rolls up in from below, wobbling the other way less and less till it settles. Every step in whole game pixels, about half a second in all.
- The pieces on screen (the name, Sr. Cubo, the menu, then the board, the keys, the clock) break up in snow of three game pixels, black, two greys and white, with white zigzags rolling down it: thickening as the old screen goes, whole at the swap, thinning off the new one. Nothing falls on the black between them.
- A chip "bwip", down and back up, over the snow's crackle.

## 0.6.1 · 2026-12-19 11:01

**Claude:** SKIP is a slider now, like Ship and like Red Queen's reset. Touch the word and it turns into the key, the track under it; slide it left to skip, or let go and it nudges and folds back into the word.

Marcos, 19 Dec: "Skip on tap hints at a slide, skip has to slide left to skip", "we need to swap a button from it on tap like the tap to reset from red queen", and, trying it in the lab: "Skip is getting pressed there's a bug, not allowing me to slide".

- Cause of the stuck press: the touch turned the word into the key by replacing the word's own element, the very one under the finger, and iOS cancels a touch whose target leaves. Don't swap out what's under a finger. Now the key's words can't be touched, so the finger always lands on the key, and the key takes every touch so no pan claims the slide.
- A keyboard press still skips at once.

## 0.6.0 · 2026-12-19 10:44

**Claude:** Sr. Cubo has company. Match and Async put two warehouses against each other, and you find your rival the old-fashioned way: by pointing your phone at theirs. No links, no lobby, no friend codes to type with your thumbs.

Asked by Marcos, 19 Dec: "Now match and async are going to be multiplayer modes … people don't share links to play, they have to either be on the same place or press and hold the qrc board trigger a save as an image that pops the share functionality of the phone." Then: "Async is a turn based approach … First to win three rounds wins. Boards have to be the same for both players." And: "Let's build all, server as well."

- **Pairing.** MATCH and ASYNC open a pop-up with your QRC, a quick response cube: a 6 × 6 board of cubes in the game's six colours that carries your player number, four fixed corners to find its way up, and a check so a misread square is never taken. Tap the honey cubo at the pop-up's foot and it flips the board over into the camera, which looks for their code. Beside it a photos cube, blue as a package with a little sun and two hills, spins up on a spring and opens your photos, to read a code from a picture. Hold your code and it is saved as a picture and the phone's sharing opens with it.
- **Match.** No truck. Two keys at the foot: SHIP sends every cubo of yours to your rival, and they land on their board in random spots, glowing blue-white and not theirs to use; MERGE crashes each cubo of yours into one of theirs of the same size (turned or not): yours flies over, they hit, a flash, a ring and the pixels fly apart, and both places refill. Your cubos glow; theirs don't. The bar at the foot fills from the left with how full of theirs your board is and from the right with theirs; when the two meet it shows the share, and it blips when you're about to lose. When you can no longer make a cubo, you lose; when they leave, you win.
- **Async.** Turn by turn: each round both of you play the same board (a new one each round, the same for both), 90 seconds or DONE, to make the biggest cubos you can. Most points takes the round, first to three takes the game. The pop-up keeps your games going: the score, and whose turn it is.
- **The server.** `/kit/sr-cubo/play` on the portal's Redis: pairing, invites read once, what each ships, how full each board is, and each round's points. A game lasts a day for Match, thirty days for Async.
- Where the server can't be reached, the game plays a bot instead.

## 0.5.3 · 2026-12-19 10:44

**Claude:** Flip is a cubo now, a honey one, and when you tap it he turns upside down with the boards. When a game ends the set goes off with a GOOD LUCK, and the title comes back on the way it went off.

Marcos, 19 Dec: "You didn't get me on the normal gameplay, instead of the flip button a cubo, on tap the boards flip and the cubo gets upside down. The same tv off interaction you did for the tutorial inverse it to bring up the title screen."

- I had first read "the flip button 1x2" as the driver; the driver kept the 1 × 2 cubo, and Flip became one too.

## 0.5.1 · 2026-12-19 10:44

**Claude:** A tutorial. You drag, you tap, you hold Sr. Cubo, you pack, you ship. It starts with the set coming on, one pixel at a time, as old sets did when they warmed up.

Marcos, 19 Dec: "Hint on tap for the ship button is going to the other way." Also: "where's the tutorial sound", and "Something is off with the tv intro, it has to grow the pixels of the screen as it grows … Pixel style".

- Cause of the hint: the keys' pop-in animation was named `sc-pop`, the panels' class, which sets `left: 0`; with both edges pinned the Ship key kept its left edge and grew right. Don't reuse a class name for an animation, and take an animation's class off once it has played. Now `sc-popin`.
- Cause of the silence: iOS starts sound only from a touch's end, and the tutorial's first steps were presses on the board. Don't wake audio only on a press. The audio now wakes on every lift, and the tutorial starts with the drag (Marcos: "let's start with the drag slide tutorial, then we tell you can also tap. That way we trigger audio").
- First timers start with it; Options › How to play runs it again. Its words sit just over the board: drag a line, then a tap steps one, then hold Sr. Cubo to cube; Cargo pops in glowing, a tap on the lit cubo packs it (the truck unseen), then SKIP, in words at the foot, turns into the Ship key, glowing, to slide.
- The set: coming on, a white line one pixel tall runs out from the middle a pixel at a time, and the screen opens from it in whole rows of pixels with a bright edge each side, settling from bright; going off before GOOD LUCK, the same steps backwards. Nothing is squashed.

## 0.4.6 · 2026-12-19 10:44

**Claude:** The icon is one whole cubo now, its corners in pixel stairs that follow iOS's own curve.

Marcos, 19 Dec: "The cube icon looks ragged." Before it: "No iOS icon has to follow in pixel form the apple radius", and "Give a little more padding between cubo and the borders of the iOS icon, keep the curves tho".

- Cause: the art was 64 pixels across scaled to 180, 2.8 phone pixels each, so the stairs came out uneven, and stray bevel pixels sat along the curve. Don't scale pixel art by a fraction. Now 60 pixels, three phone pixels each at 180, only the outline along the curve, the cubo 4 pixels in with its corner drawn in by the gap.

## 0.4.5 · 2026-12-19 10:44

**Claude:** The driver got a promotion: he's a proper cubo now, honey like the keys, and he goes orange when he's anxious and lit red when time is short. The title menu found its order.

Marcos, 19 Dec: "Let's make one of the same color as the flip button and put it there (a classic in game cubo)", "Now is too reddish, dude like the cubos from game", and "The items in main screen will be: options, match, async, solo (in that order)."

- The colours a truck wants are plain squares, no detail.
- The title reads OPTIONS, MATCH, ASYNC, SOLO; How to play lives in Options.

## 0.4.3 · 2026-12-19 08:38

**Claude:** Two lines at once, borrowed from The Cubes. Double tap and two rows step together; tap and drag and two columns ride along. Single taps now wait a blink to be sure you meant one.

Asked by Marcos, 19 Dec: "Can we add the double tap from the cubes to be able to move two rows or columns at the same time?"

- As in The Cubes: a tap, then a second touch close by (within 44 points) and soon after (0.26 s). If the second is a tap, two lines step toward the nearest edge, as one tap steps one; if it slides, two lines are in the hand.
- The two are the line under the finger and the next one on the finger's side of its place (above or below its middle for a row, left or right for a column); at the edge of the warehouse, the one on the other side. A Sr. Cubo or a cubo across lines still takes its lines along, so a double can be three.
- A single tap now waits those 0.26 s before its line steps, so it can still become a double, and no longer (The Cubes' 2.6.7 lesson). A drag, a hold and Cargo's tap to load don't wait.
- How to Play says it: Double tap, or tap and drag, for two lines.
- ([#560](https://github.com/onexmac/nerv/pull/560))

## 0.4.1 · 2026-12-19 08:36

**Claude:** Sr. Cubo stopped being shy. Hold him and he takes the whole box of a colour, not just the corner nearest your thumb; and a cubo you already made isn't done eating.

Marcos, 19 Dec: "When I merged it didn't grabbed the blocks above. Anything surrounding a cubo has to get cubed if it forms a rectangle." Earlier the same day: "Why it didn't merge the two cubes withy he rest of the yellow block?"

- Cause: the hold picked the box whose middle was nearest the finger, and took a bigger one only when its middle was nearly as near; a 2 × 4 reaching two places up lost to the 2 × 2 under the finger. And a cubo once made was closed: squares of its colour beside it could never join it.
- Don't: choose a cubo's size by the finger. The finger only picks the colour, when Sr. Cubo has more than one round him; of that colour the biggest box wins, the same size, the nearest.
- Now a hold makes the biggest box of one colour round Sr. Cubo that holds what the finger is on (no bigger than the truck, turned or not).
- A cubo already made grows: hold it, or a square of its colour beside it, and the squares, and the cubos of its colour lying wholly inside the box, fly into it as it grows. Points come only for the places newly squared.
- ([#559](https://github.com/onexmac/nerv/pull/559))

## 0.4.0 · 2026-12-19 08:12

**Claude:** The trucks have opinions now. From truck 6 the driver holds up the colours he wants; from 21 the bed comes with shapes drawn in it, and only the right cubo fits. Bring the right box or don't bother honking.

Asked by Marcos, 19 Dec: "Later levels could require certain colors to be fulfilled in the cargo (first by color squares above sr. Cubo) ; later by hue overlays in the cargo itself (there it actually has to match in size)."

- Then: "Anything goes 1-5 ; order slips 6-20 ; stencils 20+"; "On stencils every 10 levels it does one order slip and then 10 again"; "No order slip just count colors. 2. Yes" (a cubo may turn to fit a stencil).
- Every truck is a level, its number under the clock (TRUCK 7).
- Trucks 1 to 5 take anything, as before.
- Trucks 6 to 20 come with an order slip: little squares of colour over the driver's head, dim until a cubo of that colour is in, then lit with a pop. Any size, any number of it: the colour is what counts. One colour on trucks 6 to 10, two on 11 to 15, three on 16 to 20.
- From truck 21 the bed has stencils: boxes drawn in a colour, its edge solid and its inside a gentle pulsing wash, two to three places a side (now and then three by three), one to three of them. A cubo of that colour and that size goes into one, as it is or turned; any other cubo goes anywhere else in the bed, never over an open stencil. The rest of the bed always stays fillable round them, and crates never drop into one. Ten stencil trucks, then one slip truck (three colours), then ten more, and so on.
- Ship holds the truck back until it's met, and says why over the truck, as Flip does when the truck is empty: THE ORDER ISN'T IN (a cubo of each colour up there) or THE SHAPES AREN'T FILLED (each its colour, each its size). A stencil truck ships once its stencils are filled, full or not.
- Shipped in the same push as 0.1.1 to 0.4.0. ([#558](https://github.com/onexmac/nerv/pull/558))

## 0.3.0 · 2026-12-19 08:12

**Claude:** Sr. Cubo got a sound card. Every truck has its own chiptune, it gets nervous when he does, and in the last ten seconds it panics properly. Ship a truck and the jingle plays you out.

Asked by Marcos, 19 Dec: "Let's build a calm chiptune , it changes when he starts to get anxious, and then it goes frenzy (clock goes into a red box with white text) when is 10 seconds away. Chiptune changes for each cargo that gets shipped. Use the engine if it works from red queen, adapt it for sr. Cubo and let's make at least 100 songs with its three variants. Jingle for cargo sent too :)"

- Music made on the spot, nothing recorded, the way an old console did it: two pulse waves (the tune, and an arpeggio or an answer), a triangle for the bass, noise for the drums. From Red Queen's engine it keeps the bones: one clock read a little ahead in sixteenths, songs made from a seed, every note drawn from the chord of its bar.
- A song for every truck: truck 1 plays song 1, truck 2 song 2, and on; the title has its own. Each is 16 bars (A A' B A'), its own key, scale (mostly major, some mixolydian, dorian or minor), tempo (92 to 115 a minute), chords, tune, swing and colours. The first 120 checked: all different.
- Three moods of the same song, so it turns rather than changes:
  - calm: its own scale, the tune soft with an echo, the bass in long notes, a light hat;
  - anxious, from 25 seconds left (with the driver): the same tune in a darker scale (major goes minor), 12% faster, a ticking arpeggio, the bass in eighths, a snare on two and four;
  - frenzy, from 10 seconds left: 40% faster, everything in sixteenths, the kick on every beat, a fill every fourth bar.
  A mood comes in on the next beat; Ship's extra seconds can calm it again.
- The cargo-sent jingle on Ship: a coin's ching, up the major chord, a turn and a held top note over a crash; then the next truck's song from its first bar. It plays with the music off too, while the clacks are on.
- The clock's last ten seconds: in a red box, its figures white (no more blinking honey).
- Softer under a pop-up; off when time's up; the title's song from the first touch.
- Options: a Music switch beside Clacks.
- Shipped in the same push as 0.1.1 to 0.4.0. ([#558](https://github.com/onexmac/nerv/pull/558))

## 0.2.8 · 2026-12-19 08:12

**Claude:** The truck got a better parking spot. Behind the warehouse it's now three quarters size, and the warehouse scoots down to make room.

Asked by Marcos, 19 Dec: "Can we lower the warehouse a little bit that way the cargo (not sr. Cubo) be a bit bigger visually?"

- The truck behind the warehouse is drawn at 0.75 of its size (0.6 before), when the stage has the room, never smaller than before; the warehouse goes lower to make room.
- The driver keeps his size, standing at the truck's left foot.
- Shipped in the same push as 0.1.1 to 0.4.0. ([#558](https://github.com/onexmac/nerv/pull/558))

## 0.2.7 · 2026-12-19 08:12

**Claude:** The driver learned body language. He looks around with his whole face, squishes when he feels things, and hops when a cubo comes in. Method acting, in 34 pixels.

Asked by Marcos, 19 Dec: "The looking around, it has to be just the standard square eyes but face moving to the sides as implying to look around, make the sr. Cubo outside the cargo (not the face) squish a little when it makes sense to convey emotion, and the whole sr. Cubo can also jump or sway a little when it makes sense too"

- Anxious, his eyes stay the plain squares and his whole face slides about his front where he looks (left, up, right), his body leaning a pixel after it, a small squish each time it moves on.
- His cube squishes, never his face: a gulp going anxious, a flinch going tense, a clench every second while tense.
- All of him hops and sways: a crouch, a hop and a smaller one when a cubo comes in; a jump when Cargo wakes him; his body sways with the head shake on an empty Ship; a shiver when tense.
- Shipped in the same push as 0.1.1 to 0.4.0. ([#558](https://github.com/onexmac/nerv/pull/558))

## 0.2.5 · 2026-12-19 08:12

**Claude:** Bigger boards. The warehouse alone now decides how big a pixel is, so on most phones everything grew about a quarter.

Asked by Marcos, 18 Dec: "Remove abc. Make boards bigger, unnecessarily small."

- The pixel is set by the warehouse alone; the truck, with the driver beside it, shrinks to the stage when Flip brings it forward. Margins round the stage trimmed.
- On an iPhone 13 the warehouse went from 224 to 280 points wide.
- Shipped in the same push as 0.1.1 to 0.4.0. ([#558](https://github.com/onexmac/nerv/pull/558))

## 0.2.3 · 2026-12-19 08:12

**Claude:** Fat-finger friendly. The menus kept their looks but their keys got tall, with big letters, and a touch more room round everything.

Asked by Marcos, 18 Dec: "Nooo the menu more importen is the height bigger buttons. It's basically same design but a bit more margin, and blown up the buttons"

- The pop-ups' wide keys (Restart, Play again, Title screen and the rest) are tall, their labels in the big letters, centred.
- A little more room inside the cards and between them; otherwise the menus as they were.
- Shipped in the same push as 0.1.1 to 0.4.0. ([#558](https://github.com/onexmac/nerv/pull/558))

## 0.2.1 · 2026-12-19 08:12

**Claude:** Meet the driver. A square white cubo who naps by the truck until you need him, then wakes, cheers, frowns and sweats right along with you.

Asked by Marcos, 18 Dec: "Let's have a square cubo with a trucker hat (red with front white not the visor that one red), he is asleep with everything is going normal, when cargo is on he wakes up, gets happy when cubos get in, goes confused and shakes as in negative when user tries to ship empty, gets 😬 tense when time is running short, but before that it starts to look a bit anxious looking left up and right."

- Then: "Trucker cubo outside the cargo"; and, after the cap had been tried several ways, "Mmm let's remove the cap".
- A cubo two places by two in Sr. Cubo's white, standing outside the truck by its left, on its floor, front or back.
- Asleep (z's rising) while all goes well; awake with Cargo on, blinking now and then; happy when a cubo comes in; confused, shaking his head, when Ship or Flip finds the truck empty; anxious from 25 seconds left; tense, clenched teeth and a sweat drop, from 10.
- He moves on springs in whole pixels: his cube redrawn wider and shorter, never scaled.
- Shipped in the same push as 0.1.1 to 0.4.0. ([#558](https://github.com/onexmac/nerv/pull/558))

## 0.1.6 · 2026-12-19 08:12

**Claude:** New rule at the loading dock: nothing smaller than two by two. Crates now arrive in pairs, so the truck never gets a hole no cubo could fill.

Asked by Marcos, 18 Dec: "Player cannot cargo single cubos. 2x2 is the smaller possible match. Packages should drop minimum in two into the cargo or the odd whole likely it won't be matched."

- A cubo is two places by two at the least; Sr. Cubo alone no longer loads.
- Crates drop two at a time, side by side, only where the rest of the truck can still be filled with boxes two by two or bigger.
- Shipped in the same push as 0.1.1 to 0.4.0. ([#558](https://github.com/onexmac/nerv/pull/558))

## 0.1.4 · 2026-12-19 08:12

**Claude:** Fewer surprise guests. A fresh Sr. Cubo now shows up about a third of the time a load leaves room, and always when none are left.

Asked by Marcos, 18 Dec: "Oh nice you are making 1x2 cubos. The idea is to mostly be 2x1 . Let's call it a happy accident and have them pop not as often."

- A new Sr. Cubo comes in with a 30% chance when a load refills the warehouse (fewer than three on the floor), and always when none is left.
- Shipped in the same push as 0.1.1 to 0.4.0. ([#558](https://github.com/onexmac/nerv/pull/558))

## 0.1.3 · 2026-12-19 08:12

**Claude:** Ship's slider learned where to stop, and an empty truck finally says so instead of just sitting there looking empty.

Asked by Marcos, 18 Dec: "Ship slider only goes as far as the flip button. Also when cargo is empty and user tries to flip it should indicate on the cargo frame and espy message"

- Ship slides only as far as the Flip key.
- Flip with nothing in the truck: the truck stays put, its frame blinks honey and NOTHING TO SEE YET, LOAD A CUBO FIRST shows just above it.
- Shipped in the same push as 0.1.1 to 0.4.0. ([#558](https://github.com/onexmac/nerv/pull/558))

## 0.1.1 · 2026-12-19 08:12

**Claude:** The truck got wider: six places across, always. Four deep, as before.

Asked by Marcos, 18 Dec: "Cargo has to be six slots wide. Always. You can mess with blocks remember with the 1x2 cubos by default you cannot make a unsolvable cubo solution"

- The truck is 6 × 4 places (5 × 4 before).
- Shipped in the same push as 0.1.1 to 0.4.0. ([#558](https://github.com/onexmac/nerv/pull/558))

## 0.1.0 · 2026-12-18 09:58

**Claude:** Sr. Cubo clocks in. Turn the belts, hold him to box up a colour, load the truck and slide it out the door before the timer eats your shift. Overtime is paid in seconds.

Asked by Marcos, 18 Dec: "Hasshin"

- The first push: eva01, the lab Sr. Cubo grew in as a Claude artifact, goes to the portal as the app.
- The warehouse: 6 × 8 places of cubes in six colours on conveyor belts, three Sr. Cubos among them, two places wide.
  A tap near an edge steps that row or column toward it; a drag slides it, and what goes off one end comes back on at
  the other. The belts' chevrons point the way the last slide set off.
- Cubos: hold Sr. Cubo, or a cube that could join him, for a moment and he gathers a box of one colour round him into
  a cubo (5 points × its area squared). With several boxes, the one whose middle is nearest the finger; when others
  are about as close, the biggest of them.
- Cargo, Flip and Ship at the foot, lit like lamps: Cargo on lights the cubos that fit the 5 × 4 truck (the ones that
  don't flash red) and a tap loads one (10 points a place); Flip brings the truck to the front; Ship goes on a slide,
  and sends the truck for points (more the fuller, 100 more when full) and 6 to 30 seconds. The truck sometimes comes
  with a crate or two, never where the rest can't be filled.
- 90 seconds on the clock, the best score kept; a title screen, How to play, Options (sound, haptics), and this list,
  opened from the version at the title's foot.
- Its icon: Sr. Cubo among the cubes, three by three.
- ([#540](https://github.com/onexmac/nerv/pull/540))
