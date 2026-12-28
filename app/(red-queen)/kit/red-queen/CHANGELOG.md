# Red Queen: changelog

Red Queen lives at [/kit/red-queen](https://magi0s.vercel.app/kit/red-queen): a pocket chess puzzle on a small wooden
tray. Move the chessmen by chess rules and walk the pawn up from its pocket in the tray's ledge to the far rank, where
it is crowned the red queen. It grew as an artifact, then in its eva01 lab, where the board went live 3D; the first
push carried eva01 to the portal. The page is plain HTML and modules, in `public/kit/red-queen`, served at the app's
address by `route.ts`; the 3D scene's source and its build are in `scripts/red-queen`.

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
not to do. Each entry opens with Claude's line in the voice of early game-dev release notes, as funny as
The Cubes' (Marcos, 18 Dec: "Our changelog has to be funny like the cubes"): what changed, said plainly, then the joke.

## Bugs Marcos reported

- **0.1.1** The push shortcut moves only the line in front of the piece in hand: never gather every piece of yours that
  could make the same move from elsewhere on the board.
- **0.1.2** Shadows are PCF: never the variance shadow map (VSM), which draws stripes and a dark bar on desktop GPUs.
- **0.1.3** The page carries Apple's web-app tags (status bar black-translucent): without them an app saved to the
  iPhone's home screen gets a black status bar and the vvv frame's top corners come out square.
- **0.2.3** A piece changing hands in 3D (lifted, put down, landed on) never fades: an opacity transition on the board's
  piece turns its model see-through for a moment. Hand-offs swap in one frame.
- **0.2.4** The lamp that casts a lifted piece's shadow lights the whole tray: a narrow cone crops the shadow square
  once the piece is a couple of squares away.
- **0.2.5** An icon on the iPhone's home screen keeps the status bar it was saved with: after any change to the page's
  web-app tags or manifest, delete the icon and add it again from Safari.

- **0.4.9** Going between the box and a puzzle, the chrome of one screen crossfades into the other's: never swap it in one
  frame. A finished puzzle is never saved half-way: it reopens from the start.
- **0.4.9** A piece's grab shadow eases into its lifted shape; it never snaps there in one frame.
- **0.5.1** Whatever stands behind the tray's rim is hidden by it: the rim is drawn into depth with a solid, invisible
  material in the pass over the pieces. The tray's own shadow-catching material draws after the pieces and hides
  nothing, so never count on it to cover them.
- **0.5.2** The box's header rides the scroll natively: it docks into the scrolling page while a finger or wheel is on
  it. Never move it from scroll events in script, which runs a frame behind iOS's bounce and stutters.
- **0.5.4** Material is points (pawn 1, knight and bishop 3, rook 5, queen 9): what you end with over the most the
  puzzle's best line could have. Never count pieces: a pawn is not worth what a rook is.

- **0.7.1** A move's after-tune is a jingle: a figure that asks, answers or closes, steps and leaps, sometimes a quote of
  the song's tune. Never a staircase down from the move's note, and never a figure that climbs into the shrill top.
- **0.7.2** Nothing in the game selects as text: a long press or a sweep never selects the whole screen.
- **0.7.5** The songs are andante (74 to 88 beats a minute, a little faster as you play): never a march.

- **5.5.0** Black counts as white does: material first, then time. One side playing for another prize makes moves that look odd.
- **5.3.9** Material first, then moves: a puzzle's best win is the richest one, and of those the shortest. After any change to black, work white's best out again (`white.mjs`).
- **5.3.4** A phone closes a page that takes too much memory, and it looks like a restart. One song open at a time in a puzzle, and every picture the board keeps is weighed first.
- **5.3.2** Something small that beats redraws its own patch of the picture, never the whole of it. What a pass costs is measured before it is kept.
- **5.2.6** Going home calls off whatever a finished puzzle still has on its way (`callOff` in `game.js`). Anything new that lands later, on a timer or at an animation's end, is called off there too, or it lands on the main screen.
- **5.2.4** The frame is its own wood, black lacquer over dark chocolate: never the squares' walnut darkened, which still fades to walnut at the playing angle. Walnut is only its highlight.
- **5.0.7** Black's longest defence is not always its best: it takes instead of being taken for nothing. A new rule for black is measured on all 280 before it is kept (`scripts/red-queen/puzzles/redfish.mjs`, then `redfish-write.mjs --check`).
- **4.9.5** Cozy is measured, not guessed: a new song passes `node scripts/red-queen/music/cozy.mjs` before it is recorded. Fast, busy, high and drummy read as too cheerful.
- **5.0.0** A song belongs to a set: its instrument and its closing notes are the set's, never its own.
- **4.8.7** What the game already knows, the music knows: a change of mood starts at the move that causes it, and the blow lands on the beat.
- **4.7.8** A song never cuts to another: what happened on the board plays the change (a take is a hit, and the drums carry it over).
- **4.7.6** A mood is the same tune over other chords or in the minor, never another song, and it follows what the board really is: a mood
  that guesses would tell the player something false.
- **4.7.3** The ending of a won puzzle is a fanfare on that song's own tune, louder than the song, never a melody of its own.
- **4.7.2** A song stops with its puzzle, at once, never when the next one is ready.
- **4.7.1** The tune never stops for a move. Marcos moves every two seconds or so, a bar: hand the running tune to another
  instrument, never start another melody, and never let the landing of the winning move, or her dance, stop the ending.
- **4.6.8** Songs are different when their band, groove, meter and tunes are: never two songs from the same instruments or the same
  pattern. A song follows its puzzle's moves, and an instrument belongs to a piece.
- **4.6.3** One melody at a time: a piece's part is short, and the song's own tune rests while it sings. Never lay a second tune over the
  first.
- **4.6.0** Songs are written by hand and recorded whole; the game only plays files. Never build a song on the phone from short
  looped notes, and never let a rule pick what a move sings.
- **4.4.3** The band is recorded from real instruments, never modelled, and has no strings but the rook's cello. The tune a
  move sings is louder than the song, which steps back under it; a piece that moved stays in the band.
- **4.5.3** Kinder's tunes are real melodies, never made up by rule, over plain chords: a line a rule writes wanders, and
  what wanders sounds eerie. Black is not in the band; it is only heard while it threatens the pawn or the red queen.
- **4.4.8** Cozy first: a warm hand under the tune from the first bar, a room and never a hall, no line that rocks between
  two notes, and no two songs of a set alike. The dark tune is only for black threatening the pawn or the red queen.
- **1.0.3** A bench tool is marked as the lab's, never carried by the page the app serves. Cheat and Auto are eva01's,
  never magi0s's (Marcos, 25 Dec; they were on magi0s from 3.6.2 to 4.1.8).
- **0.8.2** vvt: the box scrolls on under the status bar and off the screen's top. Never start a vvt page's scroller
  below the status bar's padding: it reads as a mask at the top.

- **1.0.4** The box and every list scroll only up and down: nothing inside them may be wider than the frame (the 3D
  book's canvas was). Never let a page scroll sideways.
- **1.7.5** Text painted onto a turning page is set in fonts the canvas can draw exactly as the page does: never
  `font-variation-settings` (a canvas can't apply an optical size), and tracked text is placed letter by letter.
- **1.7.5** Opening the book never restyles or lays out the whole book on the tap: a style variable goes only on the
  elements that use it, never on the book's root, and the book stays laid out, shut by a clip, never `hidden`.
- **1.8.0** A lesson can always go back a move, and a pawn's first step may be one or two: never force one.
- **1.8.3** iOS can take a WebGL canvas back and never return it: a lost canvas is replaced and the board rebuilt
  behind the loading screen. Never assume a context lives as long as the page.
- **1.8.4** A rule's diagram is sized by the room its leaf has left: never by a guess from the screen's height.
- **1.8.5** vvt: every full-screen layer (the book, Red Chess) starts at the screen's top as the box does, and counts the
  status bar once: never below it, with the status bar added again to its margin.
- **1.8.6** What stands beside a board keeps its width whatever it says: never a column that shrinks to its words, which
  slides the board as the move's name changes.
- **2.1.0** A lesson's reset takes it back to its first step, every piece where it started: never only the last
  frame, which left the knight out.
- **2.1.0** The lessons run from easier to harder: check the order against how they play, never by the order they were
  written in.
- **2.1.4** Mate in N is N of white's moves against black's best defence: never accept a longer mate as the win.
- **2.3.0** The board's dark wood is matched to Marcos's reference photographs at their own camera angle, rendered and
  laid side by side: never judged from a default view, and never called off by the angle before trying it.
- **2.3.9** A fallen piece is a body on the wood: it tips on its weight and rolls round its foot. Never a keyframed
  tip.
- **2.4.5** A turn or a fall never lands in one frame: a piece drawn again mid-way carries on from where it was.
- **2.4.8** A failed board stops and waits for Back or Retry: never put back on a timer.
- **2.5.3** Two pieces never overlap and nothing snaps: a capture is a push from the touch, the taken piece never faster
  than the taker, and an overlap is never fixed by moving a piece in one frame. A hidden piece is never in the way.
- **1.8.7** The book's printing errors are drawn into the board as ink: never a filter laid over the page, which the
  turning page's picture leaves out, so the errors arrived after the turn. Errors, never stains or smears. Never name an
  SVG part `ink`: the box's stylesheet masks every `.ink` away.
- **2.5.9** A page turn never waits for its page to be painted: the pages a turn needs (this one, the next, the one
  before) are painted ahead, even mid-turn. Never paint a page only once the turn has started.
- **2.7.0** At its core Red Queen is chess: rules can be added, never broken. The crimson king is never taken, never
  steps onto a watched square, and must move when he can; a king hunt is won by checkmate, and a stalemate is a draw, so
  the puzzle is lost. A change to the rules re-solves every puzzle that leaned on the old ones and regrows the ones that
  no longer stand, with their difficulty measured again.
- **2.7.2** The loading screen lifts on a board that is there, never on a clock: it waits while anything is still
  arriving. A wood that fails on the way is asked for again, never left out.
- **2.8.4** What hides a piece is drawn before it: the board's frame writes its depth first, on every board.
- **2.9.4** Nothing on the board is drawn once and trusted to stay: the squares' names are cut again for each puzzle.
- **3.0.1** A change to the rules or to black runs every stored answer again (`reline.mjs --check`): never ship puzzles whose
  written answer no longer wins.
- **3.0.6** Black in check always moves out of it, and a stalemate is a draw: black never skips a move.
- **3.1.2** Two pictures of one thing never crossfade: one stays whole until the other covers it.
- **3.2.1** The wood's glare follows the hand gently, about a third of the shadows' turn: a highlight moves twice as far as
  the wood it is on. Never give it the light's whole swing.
- **3.2.3** An iPhone can hand over its safe areas late and say nothing: the frame watches them and measures again each time
  the app is shown. Never measure the screen once and trust it. `vvv.js` is a build of `components/vvv`: run
  `scripts/red-queen/build-vvv.mjs` after a change there.
- **3.3.6** Anything put aside for part of a frame (the wood hidden for the mirror, its material swapped) is put back in a
  `finally`: one frame cut short must never leave the board hidden. And the wood is looked at on its canvas, never
  assumed: what the phone says about a canvas can be wrong.
- **3.5.3** Room given to a page's end for something passing stays once given: taking it back moves whoever is reading there.
- **3.4.8** A lesson is a position that makes its point whatever is played, not a list of allowed moves.
- **3.4.4** A fix for one canvas is a fix for both: the wood and the pieces fail alone, so each is looked at, and the one
  that fails frame after frame is replaced.
- **3.4.1** A film is asked to play until it moves, never once: a phone can refuse at that very moment.
- **3.4.0** A thing that lifts takes its shadow with it; a shadow never fades out in place under it.
- **3.6.1** Black never picks the first of several moves it finds equal: standing still comes first, and a piece sat
  where it was taken. It looks further, then at what each move leaves to be taken. After any change to black, every
  stored answer is worked out again (`scripts/red-queen/puzzles/reline.mjs`).
- **3.6.8** Whatever the app finds out while the player is away is shown where they come back to, a puzzle included: never
  kept for the main page. And no answer is not "nothing new": it asks again.
- **3.7.0** Black answers a puzzle from its whole game solved (`redfish.js`), never from a guess. After any change to the rules, the
  puzzles or their order, run `scripts/red-queen/puzzles/redfish-write.mjs --check`.
- **3.7.5** Stars follow a puzzle from the order players have. Each re-order is one more step in `moved.js`, and a save walks the
  steps it hasn't taken: never rewrite a step that has shipped.
- **3.9.2** Music belongs to one song: whatever a move, a take or a win plays is written with the song's own chords, in its key,
  and comes in on its beat. Never a tune of its own on top, never minor because a square is watched, and nothing composed on
  the phone while the game is played: songs are written ahead (`scripts/red-queen/music`) and only played there.
- **3.9.9** The red square counts only if black can't take her on it. After a change to that rule every puzzle is solved again.
- **4.0.4** Black defends as a grandmaster: hold out the longest first, points last. Never points first, which let it stand
  still and be mated with its bishop on the board.
- **4.0.8** The board draws again only what moved: never every shadow and reflection on every frame.
- **4.1.0** No zoom, anywhere: `touch-action` on the page itself, not only on the board. The footer and the header are touched too.
- **4.1.2** A puzzle whose pawn can never move again is lost there and then. After any change to black, the rules or the puzzles,
  check that no stored line is cut short by it (`walled` and `hope` in `engine.js`).
- **4.1.5** A canvas the phone refuses is asked for again, in the place of the one that is on the page now, one try at a time. Back
  in the app, the board is drawn whole: never trust what a canvas showed before.
- **4.2.0** Among black's answers that last as long, the red square comes first, then its pieces. After any change to that
  order, all 280 are solved again and every stored line checked (`redfish-write.mjs --check`).
- **4.2.1** The clipboard is written on `touchend`, and it is the `copy` event that says it was, never `execCommand`'s answer.
- **4.2.7** The 3D is drawn at the screen's own pixels: never cap it at two. Look at it at three before showing it.

Open:
- **4.2.9** A piece always slides to where it goes, dragged, tapped or moved by black, whatever the phone's settings. Reduce
  Motion calms the screen (pages, the board turning over, the light), never the game.
- **4.3.5** A fix to a puzzle is a rule, run and checked over all 280, never one puzzle put right. No puzzle repeats another, in its
  squares or in its winning moves: `twins.mjs` must say none before a puzzle goes in.
- vvv on the iPhone home screen: every screenshot so far shows iOS's own black bar above the page. Needs a look from an
  icon added after 0.2.5.
- How to Red Queen's Red Chess lessons can't take a move back yet.
- The lacquer's mirror flickered once on Marcos's phone; it never did in Chromium after 2.3.0's steadier mirror. Needs a
  look on the phone.

## 5.5.1 · 2026-12-27 22:39

**Claude:** Puzzle 29 has a new name. The knight had been taking credit for the bishop's sacrifice.

Asked by Marcos, 27 Dec: "029 should be named hand her a bishop."

- Puzzle 029 is called Hand her a bishop ("Un alfil para la dama" in Spanish). It was Hand her a knight, but the best win gives the queen a bishop.

## 5.5.0 · 2026-12-27 22:04

**Claude:** Red Fish 4.0. The black rook found the best chair in the house and has been told, at last, that it may stay in it.

Reported by Marcos, 27 Dec, on puzzle 025: "why would it move away from the c1 here?", then "There's no better move for black in that puzzle than to stay at c1, that forces a white piece to sacrifice itself to lure him out. Black assured a material gain."

- Cause: once lost, black held out the longest, whatever it cost. Off c1 lasted as long as on it, so it stepped off and let white home with everything.
- He was right: with the rook on c1 there is no way in for white without giving something up. Black plays for material first now, then for time, then for the red square, standing on it before covering it from afar. In 025 the rook takes c1 on its fourth move and leaves it only to take a rook.
- All 280 solved again: 183 have a new best win, 154 of them with less material for white and 126 of them shorter. Every best win was played back against the new black.
- What not to do: never judge black by how long it lasts. Both sides count the same thing, material and then moves.

## 5.4.2 · 2026-12-27 21:49

**Claude:** The clipboard was shaking its head while holding your moves in its hands. We have stopped asking it how it feels.

**Bug from Marcos, 27 Dec:** "Also I still get the couldn't copy toast"

- **Cause:** likely the hold. An iPhone may not count a finger held long as a tap, and only a tap may use the clipboard, so it can answer no as the finger lifts, even with the moves already copied.
- When the phone says no, the toast reads "Tap to copy" and copies on that tap. "Couldn't copy" is left for a tap refused too.
- **Don't:** report a failure the player can still do something about: offer the something.

## 5.4.1 · 2026-12-27 21:44

**Claude:** Reload, pressed with nothing to reload, used to panic and run back to the last puzzle. Now everyone just shrugs.

Reported by Marcos, 27 Dec: "Reload should not take you to the previous puzzle, it should just wiggle the pieces if you are at the biggining"

- Cause: at the start of a puzzle the reload slide had a second job, back to the puzzle before (to main from the first).
- At the start it only wiggles the pieces now, a small wave from the bottom row up, on a tap or a slide, and you stay on your puzzle. Once you have moved, it is the slide it was.
- What not to do: one key, one job. A key that finds nothing to do says so where you are and never takes you elsewhere.

## 5.4.0 · 2026-12-27 21:25

**Claude:** Puzzle 25 has been promoted to University. It did not apply; it was simply too clever for its classmates.

Asked by Marcos, 27 Dec: "Also puzzle 25 is kinda hard for school", then "Also swap it with one from university. This one is kinda tricky"

- Corner the knight, 025, is puzzle 050 now, and Endgame, which was 050, is 025. Of University's red square puzzles it is the one the test players win most easily: all of them do.
- Stars and bookmarks go with their puzzle, and what was open stays open.

## 5.3.9 · 2026-12-27 21:25

**Claude:** The judges had been timing everyone with a stopwatch and never once looked at the captured pieces. The stopwatch has been put in a drawer.

Reported by Marcos, 27 Dec, on puzzle 25: "you are favoring moves over material. I rather and any chess player have more material than moves"

- Cause: since Red Fish 3.0 the best win a puzzle's stars are counted by was the fastest one, with the most points only among those. In 025 it asked for 9 moves and 3 points, when one move more brings home 8.
- Now it is the most material first, then the fewest moves that bring it home. 124 of the 280 puzzles were leaving points on the board and have a new best: mostly one to three moves longer. Stars already won stay won.
- Black plays as it did. Cheat follows the new best line.
- What not to do: never let a quicker win outrank a richer one.

## 5.3.4 · 2026-12-27 21:14

**Claude:** The game was carrying two orchestras and a spare window out of every won puzzle. It has put one orchestra down.

Asked by Marcos, 27 Dec, on 5.3.2: "App restarts suddenly after a puzzle is complete"

- The likely cause: memory. Nothing in the game restarts it by itself; an iPhone short of memory closes a page and begins it again. A won puzzle was its heaviest moment: the evening look's pictures, and the next song opened while the last one was still held.
- One song at a time: the old one is let go of before the next is opened, and its three files are opened one after another.
- The pictures kept for the board take about 165 MB less on a phone, at a win: the canvas over the page is coarse while it shows only a glow, the day's picture and the evening's share a room, the shadows carry no colour, and the reflections' heights are not smoothed twice. The board looks the same.
- What not to do: never hold two songs open in a puzzle, and count what a new picture weighs on a phone before it is kept.

## 5.3.2 · 2026-12-27 19:30

**Claude:** The board was repainting the whole room thirty times a second because one small square was blinking. We have introduced it to the idea of a smaller brush.

Asked by Marcos, 27 Dec: "Look how to optimize performance and hasshin"

- What beats while you think (the crowning rail, a coming block's seam) redraws its own patch and nothing else, about 4% of the picture on puzzle 001. The whole room, its shadows and its reflections were drawn again for it.
- While the board flies or slides, it is drawn at two thirds of the phone's sharpness and smoothed. The moment it stands still it is drawn whole again, as sharp as before. A phone that can't keep up while a piece moves does the same for the piece.
- The lens blur is gone from the game: everything on the board stood in its focus, so it cost a sixth to a quarter of each frame to change nothing. A finished picture is kept, and only the dust drifts over it.
- Lights that are out are no longer worked out, a shadow is measured in full only at its edge, and the reflections follow a tilt eight times a second.
- What not to do: never redraw the whole picture for something small that beats. Mark its patch (`film.area` in `scene3d.src.js`).

## 5.3.0 · 2026-12-27 19:30

**Claude:** Somebody drew the blinds and lit the lamp. The board now lives in the evening of its own intro video, with dust, and the dust is paid in exposure.

Asked by Marcos, 26 and 27 Dec: "Let's try to rebuild (with not that much glare) the intro video level o quality but for our board", "I want the high contrast of film, but without the washed colors, wood be wood", "Let's take it to eva01"

- A puzzle plays at dusk: light through the blinds across dark felt, longer shadows, the room in the lacquer, a warm shine over the wood, and dust glinting where the beam crosses it. The woods are the ones it had.
- The board still leaves its tile by day, matching its diagram, and the evening falls as it lands. Going home it is day again. The two-player board stays as it was.
- "Between puzzles the felp bg stays what changes is the puzzle": the felt, its light and its dust hold still, and only the board slides by.
- "Pili le name can't be read, make it yellow": the cause was the evening's picture lying over the words. The name, the moves and a lesson's text now stand above it, and the name is gold.

## 5.2.7 · 2026-12-27 16:59

**Claude:** The front page now opens where you left your last victory. New players get Kinder, and nobody has to scroll past their own childhood.

Asked by Marcos, 27 Dec: "By default have the kinder open, once a player advances have the latest completed puzzle at the top"

- A new player finds Kinder open under the title and the two how-tos. It was How to chess.
- After that the set of the puzzle finished last is the one open, with that puzzle's row at the top of the screen, under its theme's or its set's name when it is the first row there. A lesson counts too. Where the list is short, the rest still locked, it scrolls as far as it goes.
- The same on opening the game, on coming home from a puzzle and on leaving the two-player board. A puzzle left unfinished still lands in its own tile, in view.
- The puzzle finished last is kept from now on (`saved.last`). An older save uses the puzzle the player was on, if it was solved, or the one before it.

## 5.2.6 · 2026-12-26 22:37

**Claude:** The next set's title page kept following people home, invisible, and standing in the doorway. It has been asked to wait at the board.

Asked by Marcos, 26 Dec, on 5.2.5: "Sometimes tapping on menu after we finish a puzzle the main screen gets frozen"

- The cause: going home stopped nothing that was still on its way. Next after a set's last puzzle, then Menu within half a second, and the next set's title page opened over the main screen, unseen, taking every touch.
- The stars' card did the same: Menu before it rose, and it rose on the main screen, over its foot.
- Now every trip home first calls off what is under way: the slide to the next board, the title page, the stars, a mate being shown. A board caught sliding turns for its tile from where it was.
- What not to do: never let a timer or an animation's end change the screen without asking whether its puzzle is still the one up.

## 5.2.5 · 2026-12-26 19:39

**Claude:** The room in the varnish was too small for the table. We moved into a bigger one, kept the lamp and the books, and the front rail finally has a view.

Asked by Marcos, 26 Dec, on 5.2.4: "Why I see no reflection on the lower part of the board, I think the room reflection you have it too high and that part doesn't get any", then "Yes a little and make it bigger so it covers more"

- The cause: each row of the board mirrors its own height of the room, and the picture ran out before the front rail, which got its last 5%, faded to almost nothing.
- The room is about 30% taller, a little wider and slid towards you. The window's light now reaches the front rail and the left one, the bookshelf runs down the right rail and the lamp stays at the back.
- The full board had the same gap at its near end, and is fixed the same way.

## 5.2.4 · 2026-12-26 19:39

**Claude:** The frame has given up walnut and gone dark chocolate. 90% cocoa, black lacquer, do not lick the board.

Asked by Marcos, 26 Dec, on 5.2.3: "Frame looks too walnut now, the highlight above is walnutsy but the frame itself it's actually black lacquered wood, dark chocolate"

- The cause: the frame was still the squares' walnut with the light turned down, and it took the squares' whole fade with it, so at the angle the game is played at half of it had gone walnut.
- It has a wood of its own now: a near black chocolate under the same lacquer, its grain only just showing. The walnut comes up where the light lands, on the top right, and nowhere else. The front edge is the same dark wood, no longer reddish.
- Then a third darker again, the walnut highlight left as strong as it was ("A tad darker the dark wood part (not the walnutsy)").
- The squares, the blocks and the felt are as they were. The crown's red strip and the red of a win keep their strength on the darker frame.
- The diagrams take the new frame, read off the 3D board from straight above in the light and dark modes, with the light in the same corner. The full boards' diagrams too.

## 5.2.3 · 2026-12-26 13:40

**Claude:** Eight more sets of music that weigh nothing. We played the tapes at another speed and called it night-time. It worked for the Beatles.

Asked by Marcos, 26 Dec, on 5.1.1: "Let's make the songs and engine variations after it"

- The sets without songs of their own play another set's, another way: Intrigue is University's port two semitones down and slower, the same town at night; Crowds is School one down; Hunters is the mountain one up; Gridlock is Pairs two down. Capablanca, Kasparov, Magnus and Bobby Fischer play Grandmaster's twenty, each at its own height and pace.
- On top of that the pieces trade voices and the tune starts at another phrase. No two of the 280 puzzles sound the same.
- It is the same recording played higher or lower, so it adds nothing to download and nothing for the phone to work out. The band, the voices, the drums, the ending and the way down all move together.
- Home plays the set you are in at its own height. How to goes through the first five songs of each of the six sets.

## 5.2.0 · 2026-12-26 13:40

**Claude:** Fifty new songs. The town now has a port, a mountain, two swans and a concert hall, and the caretaker would like everyone to go home.

Asked by Marcos, 26 Dec, on 5.1.1: "Let's make the songs"

- University, a port town away from home, signed by a nylon guitar: First Ferry Over, The Tram Uphill, Library Hours, Cafe on the Quay, Bicycle Bell, Letters Home, Laundry on the Roofs, Study Lamp, The Long Stairs, and The Night Before for the last puzzle.
- Pairs, things that come in twos, signed by a vibraphone. Every one is a duet, and its two keep singing together once the pawn is crowned: Two Bicycles, Tea for Both, Old Friends, Shoes by the Door, Two Swans, Hand in Hand, Echo Across the Valley, Mirror Pond, The Dancers in the Box, and Two Candles.
- Pressure, the mountain, signed by a pan flute: Up the Trail, Cabin Smoke, Clouds Coming In, Goat Bells, The Kettle, Pine Wind, Snowed In, By the Fire, Stars over the Ridge, and The Last Ridge.
- Grandmaster, the old concert hall after hours, signed by a grand piano, a song for each of its twenty puzzles, from The Empty Hall to Lights Out and The Last Recital.
- Six new grooves for them: a bossa, a boat song, a music box, a habanera, a slow twelve and a five.
- Every song, the old twenty too, is about a quarter lighter to download: the silences between a voice's notes no longer cost anything.
- All seventy are within the cozy mark; the most cheerful new one, Bicycle Bell, is still calmer than Down at the Pier. Each set's last is slow and in the minor, epic from the crowning, and lets go in the major.

## 5.1.1 · 2026-12-26 12:34

**Claude:** The class photo was retaken: everyone back in order of height. 182 puzzles shuffled along the bench; nobody changed class.

Asked by Marcos, 26 Dec, on 5.0.7: "Yes re-rank"

- Every set's puzzles are in order again by how hard they play against Red Fish 3.2: the two players played all 280 again. No puzzle left its set.
- Kinder, School and University go easiest first; the themed sets go theme by theme, each easiest first. Kinder's first four stay where Marcos put them, and First steps stays 006, under its Merry-go-round.
- Stars and bookmarks follow each puzzle to its new number.
- Not played again: Red Fish's own games as white, the third voice in the rating. It still counts from before 3.2.

## 5.0.8 · 2026-12-26 12:34

**Claude:** Back her up was traded in, fittingly. The new one keeps the name and earns it: a bishop steps in front of a rook so a queen can be born behind it.

Asked by Marcos, 26 Dec, on 5.0.7: "replace 005"

- The old board fell to three moves once black learned to trade rooks. The new one: rook on c5, pawn on a4, bishop on c4, home on c1. Six moves, one right move at every turn, and the push first loses the pawn.
- Its stars start empty: nobody keeps stars for a board they have not played.

## 5.0.7 · 2026-12-26 12:09

**Claude:** Red Fish 3.2 learned what every club player knows: if they offer a trade and the other choice is a funeral, you trade.

Asked by Marcos, 26 Dec, on 5.0.2 (022, after 1. a3 2. Bb4): "Black bishop should've take here. It gains material, is the sensible move." and "Revalue where black is giving material for free."

- The bug: black's bishop stood on a5 and let itself be taken when it could have taken the bishop that attacked it.
- The cause: lost, black held out the longest before anything else, and a bishop standing in the pawn's file held three moves longer than a trade. Nothing weighed that the three moves cost a piece and bought nothing.
- What not to do: don't price a move in points across the whole game. Tried at a pawn a move: 228 puzzles changed and the best wins became races of thrown pieces.
- Now black never lets a piece go for nothing where it could take one instead: what an answer takes, less the dearest piece white takes straight back; a taking answer that comes out ahead of the longest defence is played.
- All 280 solved again and every stored win replayed against the new answers. 129 puzzles are shorter, by 246 moves in all (022 from 8 to 5; 005 from 6 to 3); their three stars count against the new best win.

## 5.0.2 · 2026-12-26 11:32

**Claude:** The menu got a jukebox with ten records and no buttons. How to play borrows five from every shelf.

Asked by Marcos, 26 Dec, on 4.9.2: "On main we loop between the 10 songs of the current set for the player. For how to we reuse the first 5 songs of each set."

- Home plays the ten songs of the set you are in, each one whole, one after another; each time you come back it is on to the next.
- The next song is opened while the current one ends, so one follows the other.
- How to's lessons play the first five songs of every set, in turn.

## 5.0.0 · 2026-12-26 11:32

**Claude:** Songs now live in sets of ten and sign their work. Version five arrived by accident, carrying a kalimba.

Asked by Marcos, 26 Dec, on 4.9.2: "try to think how we can make 70 songs (10 per set and 20 for the grandmasters) then add variations so it's not as heavy for the rest of the sets, each set must have a common theme, melody or instrument so they feel like they belong but still distinct between puzzles."

- Ten songs to a set. Its puzzles 1 to 9 play the first nine; 10 to 18 the same nine another way; 19 the first once more; 20 the tenth, the set's finale.
- Another way weighs nothing: the same recording, the voices traded among the pieces, the tune taken up from its second half.
- Kinder is home, the house and the village: Grandma's House, Down at the Pier, Lamplight, First Town, Rainy Window, Merry-go-round, The Windmill, Bakery at Dawn, The Road Home, and One Step Left to end. Its instrument is a music box.
- School is a year out of doors: Market Day, Fireflies, Sandy Shoes, Paper Lanterns, The Clockmaker, First Snow, Full Sail, The Mail Run, Harvest Dance, and a new finale, The Last Bell. Its instrument is a kalimba.
- A set's instrument plays every one of its songs' opening figure and rings in the crowning; after every ending it plays the set's own few notes, which are the first notes of the set's finale.
- Little Parade waits for a later set. Sets with no songs yet borrow these two, another way again.

## 4.9.5 · 2026-12-26 11:32

**Claude:** Four songs were asked to sit down. Cheerfulness is now measured, like flour.

Asked by Marcos, 26 Dec, on 4.9.2: "Some songs feel a tad too cheerful. Let's do this let's revisit them. Think them through, carry on the themes we talked about [...] it's a cozy game (we are good so don't deviate as much, let's improve upon what we have)"

- The Mail Run, Full Sail, Harvest Dance and Sandy Shoes are slower (by a tenth to a sixth); the first two sing an octave lower, and Full Sail's guitars play fewer notes.
- Every song is measured before it is recorded: speed, how busy the tune is, how high the lead sits, drums, how thick the band is, in one number. Grandma's House and Rainy Window, the two Marcos liked first, are the cozy end of it; a song over the mark has its band thinned and its drums turned down, or is not recorded.

## 4.9.2 · 2026-12-26 11:03

**Claude:** Kinder is fully staffed: twenty songs, twenty bands. The finale now ends the world and then tucks you in.

Asked by Marcos, 26 Dec, on 4.8.3: "After queen promotion on the final set songs it should get epic, fanfare for final puzzles actually becomes soothing. Let's get 12 a proper song. And let's make the full set of songs here."

- A set's last song goes epic when the pawn is crowned and stays there to the end: timpani, brass, a pounding bass, everyone at once.
- Its red square does the opposite: the tune slows down in the major, a horn and then a second voice over harp and piano, no drums.
- That song, One Step Left, moved from 012 to 020, the real end of Kinder.
- New: 012 Full Sail, 014 Fireflies, 015 The Mail Run, 016 Paper Lanterns, 017 Little Parade, 018 First Snow, 019 Harvest Dance.
- The other sets borrow Kinder's twenty in order, so each of them ends on the finale too.

## 4.8.7 · 2026-12-26 11:03

**Claude:** The band has read black's mind. It knows, it winces, and it falls down exactly on time.

Asked by Marcos, 26 Dec, on 4.8.3: "We could make better transitions, from the moment a player makes a move we already know black upcoming dead blow before it happens"

- A move that black will answer by taking your last pawn or queen turns the song as it lands: the band stops, a roll grows and the bass climbs.
- Black's piece lands on the next beat, which is the first hit of the sad ending. It waits up to about a second for it.
- The same when a rising block takes your last pawn, and when the pawn is walled in for good.
- The queen eaten on a guarded red square keeps her own joke.

## 4.8.5 · 2026-12-26 11:03

**Claude:** 006 is a merry-go-round now. The bishop and the queen have been told to hold on.

Asked by Marcos, 26 Dec, on 4.8.3: "I like 06 but not for that puzzle, there's a roundabout kinda feel with the bishop and the queen and the end that ought to be pretty melodic"

- 006 has a new song, Merry-go-round: a carousel waltz. The bishop and the queen have two tunes that turn around each other, and from the crowning to the end both keep singing, whoever moves.
- Rainy Window, the song 006 had, plays on 013, Hide N Seek.

## 4.8.3 · 2026-12-26 10:37

**Claude:** Eight new songs. We now employ a harpsichord, a steel drum, a banjo and someone who whistles before dawn.

Asked by Marcos, 26 Dec, on 4.7.8: "Let's do those and 4 more let's get to 12 the 12th is the end an end of the set test, let's see how it sounds."

- Each of Kinder's 001 to 012 has its own song now, with its own band, rhythm and instruments for the pieces. New: 005 Market Day, 006 Rainy Window, 007 The Windmill, 008 Bakery at Dawn, 009 Sandy Shoes, 010 The Clockmaker, 011 The Road Home, 012 One Step Left.
- 012 is how the last puzzle of a set would sound: slow, in the minor, a heartbeat under a piano, and its fanfare turns to the major.
- From 013 on the puzzles borrow these twelve in turn.
- The way down into a lost puzzle's tune is never louder than the song it leaves.

## 4.7.8 · 2026-12-26 10:23

**Claude:** The drummer now takes the bad news first, then breaks it to everyone else slowly.

Asked by Marcos, 26 Dec, on 4.7.6: "when player fails the change of tune feels abrupt, may be some percussion to start the change (since is usually after a black takes)?"

- The cause: the song was cut on a beat after the take, and the sad tune began at once in its place.
- Now it starts on black's take: a hit, then drums that slow down stroke by stroke while the band dies away under them and the bass walks down, into the sad tune. Each song has its own drums for it.

## 4.7.7 · 2026-12-26 10:23

**Claude:** Puzzles 003 and 004 swapped seats. They are both called Closing time, so nobody at the door noticed.

Asked by Marcos, 26 Dec, on 4.7.6: "Change the order of puzzle 03 with 04".

- They changed places. Stars, bookmarks and songs went with their puzzle.

## 4.7.6 · 2026-12-26 10:16

**Claude:** The band can now tell when you're in trouble. It won't say anything. It will just look at you like that.

Asked by Marcos, 26 Dec, on 4.7.3: "When player is in a bad track we could make the song a bit more melancholic".

- When a puzzle has gone wrong the same tune goes on over darker chords, one singer and a few of the band, with no drums. Take the move back and the song is itself again at the next bar.
- Gone wrong means there is no way left to the red square against Red Fish, or the shortest one is three moves or more over the puzzle's own best. It is worked out off to the side after each of black's answers (track.js), and never calls a puzzle's best line wrong: checked on all 280.

## 4.7.5 · 2026-12-26 10:16

**Claude:** Losing now has its own version of the song. We are sorry in four different instruments.

Asked by Marcos, 26 Dec, on 4.7.3: "On game over the song ought to feel sad".

- A lost puzzle ends on its own tune's first bars in the minor, slow, with one singer left: oboe, cello, muted trumpet or clarinet. Then nothing plays until you try again.
- The queen eaten on a guarded red square keeps her muted horn.

## 4.7.4 · 2026-12-26 10:16

**Claude:** Pawns get a harp when they're promoted. Clerks, please take note.

Asked by Marcos, 26 Dec, on 4.7.3: "let's add a bit of flair when the pawn promotes".

- A run up on harp and bells over a drum roll, into a crash and the whole band as the queen comes out of her spin, with bells and harp running through her first bars.

## 4.7.3 · 2026-12-26 09:43

**Claude:** Reaching the red square now comes with trumpets. The bassoon asked to be paid extra.

Asked by Marcos, 26 Dec, on 4.7.1: "I got to try puzzle 01 first time I hear something nice. We are on a good track, only thing when queen gets to red square it has to sound like a fanfare of the same tune, a celebration".

- Each song's ending is its own tune's first bars as a fanfare: a drum roll and a run up to it, trumpets and horns with the tune, a flute over them, the pieces' instruments all playing, and a long last chord with bells coming down.
- It was quieter than the song it ended. It is now about 3 dB louder.
- The ending is the end: the band no longer goes back to its vamp behind the card. The next move, or a reset, starts it again.

## 4.7.2 · 2026-12-26 09:43

**Claude:** Told the band the gig ends when the puzzle does. They had been following people home.

Asked by Marcos, 26 Dec, on 4.7.1: "The songs keep playing into the next puzzle".

- **"The songs keep playing into the next puzzle."** The ending, and then the old song's band, went on until the next song had been fetched and opened, and a move made meanwhile started the old tune again. What not to do: let a song wait for the next one before it stops. It now goes with its puzzle, at once, and a move made before the new song is open starts that one as soon as it is.
- The next puzzle's song is kept ready while you play this one.

## 4.7.1 · 2026-12-26 09:18

**Claude:** Fixed a bug where the band stopped to turn the page every time you moved a piece. They've been asked to memorise it.

Asked by Marcos, 26 Dec, on 4.6.8: "Melody seems to stumble. Let's add the ability to measure time to move pieces in eva01 that way you can record me playing and used that as reference", "To fix the songs".

- **"Melody seems to stumble."** He moves every second and a half to two and a half, about one bar, and every move started another melody, so all that was left was first bars. What not to do: a new melody, or a cut, for each move. Now a song is one tune of sixteen bars that never stops, jumps or starts over. The first move starts it from its first note; each move after it hands it to the piece that moved, on the next note that falls on a beat. The one that was singing drops to a second under it for a bar and goes; the same piece moved again is joined by its own second.
- The ending was cut off as it began, by the red queen's own landing on the red square, and every hop of her dance would have cut it again. It plays through.
- The first eight bars, once through, are about as long as a puzzle takes when it is solved well. Lamplight and First Town are a little faster.
- Drums from a block or a capture come in on the next beat, not the next bar.
- In eva01 the move log times every move: from the puzzle being laid out, when the piece was touched, and where the music was. Nothing is recorded on magi0s's puzzles.
- A new recording has a new file name, so an old one kept by the phone never plays in its place.

## 4.6.8 · 2026-12-26 01:17

**Claude:** The puzzle is the sheet music now. If it sounds wrong, that isn't the band, that's your knight.

Asked by Marcos, 26 Dec, on 4.6.3: "this ones end up blurring almost into the same mix of instruments ... they have to be different, not remixes" and "there's usually a set of moves that make the puzzle 3 stars, so we can predict which pieces are going to move first and after which. Use that logic to make up the song, the full song. Now split the melody apart and let the player try to play it (while he solves it)". Then: "let's do 4 this time".

- A song for a puzzle, written along its three-star moves. 001 is Grandma's House, a waltz: piano and harp, oboe for the bishop, flute for the pawn. 002 is Down at the Pier, a jig: strummed guitar and hand drum, a guitar for the knight, accordion, recorder. 003 is First Town: marimba, muted trumpet, trombone for the rook, ocarina. 004 is Lamplight, a café: electric piano and walking bass, cello, vibraphone, clarinet.
- It opens on the band alone. A move brings its piece's instrument in with the notes that lead to it, and the one that was singing lands on the new chord, steps down and is gone. The same piece moved again keeps its instrument and goes on to another melody of the song.
- The pawn crowned is the whole band at once; then the flute, or whichever it was, goes on alone as the red queen. The red square is a happy ending written for that song.
- Blocks bring drums for a while, and captures for two bars. Black answers with a low line that goes along with the song.
- Moves in another order play the same scenes in that order, always on the bar. Nothing stops; the song comes out mixed up.
- The eight songs of 4.6.3 are gone: they shared their instruments, their rhythms and nearly their backing. The rest of the puzzles borrow these four until they have their own. Home plays Grandma's House whole.

## 4.6.3 · 2026-12-26 00:45

**Claude:** Everyone in the band wanted the solo. There is now a queue, and the rook is surprisingly good about it.

Asked by Marcos, 26 Dec, on 4.6.0: "Piece melodies cannot linger they enter they sing their part and they leave, all instruments within a song have to be able to play together nicely (sometimes it feels like competing songs)" and "Let's do just 8".

- One melody at a time. The song's own tune kept singing over a piece's, and two or three pieces could sing at once, each something else. Every song is now recorded as a band and its singers: when a piece moves, the singers rest, the piece sings over the same band, and at the next bar the song's tune comes back.
- A piece's part is short: it enters, sings two or three figures and leaves on its last note, three to four and a half seconds in all. It used to go on for up to three bars, and longer when the piece moved again. Another piece moved takes over from it on the beat.
- Every part was written again over each chord and checked against the band at every place it can come in. None rubs against it, and no piece changes octave when the chord does.
- Hometown's pieces came in a twentieth of a second ahead of the song. They are together now.
- Hand drums after a capture last one bar, not two.
- Eight songs: Hometown, Paper Boats, First Snow, Nap Time, Market Morning, Grandma's Kitchen, The Ferry, and Lights Out for the end of a set.

## 4.6.0 · 2026-12-25 23:20

**Claude:** The orchestra pit used to improvise. It has been given sheet music, one rehearsal each, and a very firm look.

Asked by Marcos, 25 Dec, on a finished song in eva05 with a key for each piece: "Why does it brake when you put it in game?" and then "See the difference. That's the approach, redo the engine. And let's try 16 swings on kinder to try it out".

- The music engine is gone. It built every song on the phone out of a few short notes, bent and looped, and picked by rule what each move sang; that is what sounded creepy, whatever the tune was. The game now plays recordings.
- Sixteen songs for Kinder, each written by hand and recorded whole, few playing and then the band up: Hometown, Paper Boats, First Snow, Shoelaces, Nap Time, Puddle Jumping, Teddy's Walk, Window Sill, Market Morning, Grandma's Kitchen, Cat on the Wall, The Ferry, Fireflies, Bicycle, The Old Oak and, for the last puzzle of the set, Lights Out, which is slow. No two share a tune, a speed or a band, and each has its own ending for a won puzzle.
- Every piece has its own tune in every song, written under it: pawn celesta, knight marimba, bishop clarinet, rook cello, red queen oboe. Move one and it comes in at the next half bar, plays to the end of its phrase and leaves. Taken pieces and blocks bring two bars of hand drums.
- Black is heard, low, only for as long as it threatens the pawn or the red queen, and the song steps back; then it is cozy again.
- The other sets, the lessons and the big board borrow these sixteen until they have their own.

## 4.5.3 · 2026-12-25 22:10

**Claude:** I have been relieved of composing. The village hired Grieg, Brahms, Haydn and Dvorak, who are dead, and still have better ideas.

Asked by Marcos, 25 Dec, on 4.4.8: "the songs are still creepy. Specially if there's a black piece, the piece only makes tense song when it's threatening the pawn, and then it goes back to cozy" and "I still hear no influence by wind waker. Or any cozy town or home".

- Kinder's tunes are real melodies now, all out of copyright, in place of ones made up here: Grieg's Morning Mood (Hometown), the Skye Boat Song (Paper Boats), Carolan's Si Bheag, Si Mhor (First Snow), Simple Gifts (Shoelaces), Brahms' lullaby (Nap Time), a polka after John Ryan's (Puddle Jumping), Haydn's Surprise (Teddy's Walk), Home, Sweet Home (Window Sill) and Dvorak's Largo (Lights Out).
- The backing is plain. The second voices that wandered under the tunes are gone; each player holds or plucks notes of the chord, or follows the tune.
- A black piece no longer joins the band. It is heard, low, when it threatens your pawn or your red queen, with a far drum for as long as the threat stands; then the song is cozy again. Any other black move is one small pluck.

## 4.4.8 · 2026-12-25 21:40

**Claude:** I sent two flutes into the woods at night and called it a hometown. They are back. There is soup.

Asked by Marcos, 25 Dec, on 4.4.3: "The 01 is too dark. The neenooneenoo it has is too dark forest like", "It's everywhere", "Cozy, chill, protagonist cozy village, cozy home", "All have to be distinct", "Not shared ending, we are going to have 16 endings, let's try 4 four our tests" and "The scary song sounds when a black one is threatening the pawn or queen. Not any piece".

- The see-saw is gone. The tune all nine Kinder songs shared went up a chord and straight back down, and the second voice and the piano rocked between two notes under it. The tunes are new, they walk instead of rocking, and no player goes back and forth between two notes.
- Warm from the first bar: a soft piano (or kalimba, celesta, vibraphone) plays under the tune before you have moved. Until now two winds stood there alone, in a hall with a long echo. The echo is short now, a room's.
- Nine different songs: each has its own rhythm, speed, key, instruments and harmony. Hometown is a morning walk, Paper Boats a breeze, First Snow a music box, Shoelaces tiptoes, Nap Time a piano on its own, Puddle Jumping a jig, Teddy's Walk a small march, Window Sill a quiet room, Lights Out the slow one. They share neither opening nor ending.
- Four new endings for a won puzzle, the first of sixteen: Supper's Ready, Boots by the Door, Goodnight, Lamp, and The Long Way Home. Kinder's puzzles take turns with them.
- Black sings low and dark only when it is threatening your pawn or your red queen. Any other move of black's is three light notes, up high. A piece of yours taken no longer gets a lament.

## 4.4.3 · 2026-12-25 21:15

**Claude:** The village fired its synthesizer and hired actual people. The violins asked if this was about last night. It was. The cello stays, because he is a rook and nobody wants to tell him.

Asked by Marcos, 25 Dec: "still to many strings it sounds cheap. I don't hear the pieces adding melody and instruments, remember the first tune of a move has to be louder, taking pieces add percussion", "Let's have 9 per set (that way we can have a recurring theme for each) 8 that rotate and 1 for the final puzzle", "let's have kinder first 15 puzzles as reference" and "15 will be the end of the set kinda song".

- Every instrument is a recording of a real one now. They were imitations made by sums, which is why they sounded cheap. The game's own touch sounds (wood on felt, the clock) stay as they were.
- No strings in any song but the rook's cello. What they played in the older songs, keys and winds play.
- Kinder has nine songs of its own, all opening on the same few notes: Hometown, Paper Boats, First Snow, Shoelaces, Nap Time, Puddle Jumping, Teddy's Walk, Window Sill, and Lights Out, slow and hushed, for the end of the set. For now 015 plays Lights Out as well as 020. The other sets keep the village's songs until theirs are written.
- Each piece is one instrument in every song: rook cello, knight marimba, bishop clarinet, queen oboe, king horn, pawn celesta. Move one and it sings its tune in front, with the song stepping back under it, then it stays in the band with a part of its own. Before, the tune was quieter than the song and the part could hardly be heard.
- Each capture adds a layer of percussion: hand drums, a shaker, a tambourine, wood. A block coming up adds one too.
- All of them play in one room, a small wooden hall.
- The recordings are MuseScore General's, free to use with their notice, which is in `songs/LICENSE.txt`.

## 4.3.8 · 2026-12-25 20:55

**Claude:** The village's strings have been playing in all thirteen songs, some nights without being asked. In three of them they get to sit down. The flute has been waiting by the door since yesterday.

Asked by Marcos, 25 Dec: "Is it me or almost everything is around cords? Keys, and wind? ... I preferred the link house, grandma song and the outset island", "Flutes, ocarinas, trumpets, game boy advance and ds Pokémon had more", "And piano", and "Rook as cello sounds fine by me".

- It wasn't just him: all thirteen songs had strings.
- New in the band: flute, pan flute, a soft trumpet, bassoon and little bells, and the ocarina goes lower.
- Hometown, Player's Home and Fishing Pier are played by winds and piano now. Hometown is a flute with a clarinet answering; Player's Home a piano and a flute; Fishing Pier an ocarina, a pan flute and an accordion. The melodies are the same.
- Until your first move they are only two voices, the tune and the one that answers it. The piano comes in with the move.
- The black rook is still a cello, and the only string in the three.
- A win's tune is moved whole when it goes past the top of its instrument, in every song. Its high notes used to drop an octave one by one, so a climb could end by falling.

## 4.3.5 · 2026-12-25 20:20

**Claude:** I found forty-two puzzles that were wearing a moustache and pretending to be somebody else. They have been thanked and let go.

Asked by Marcos, 25 Dec: "Dude when we do a fix, run it for all the puzzles not just for one. It's usually a logic fix. ... Fix the Bobby ones with the new lessons we have."

- 42 of the 280 puzzles repeated another one: nearly the same board, or a different-looking board won by the same moves. Each has a new puzzle in its place, of the same kind and about as hard: 11 of Bobby's, 9 of Capablanca's, 4 of Magnus's, one of Kasparov's, and 17 in the sets before them.
- Every pair in the box is compared now, mirrored boards and winning moves included, and none repeats.
- Red Fish solved each new one to the end, and each was played to its three stars in the game.
- A new puzzle starts without stars, also where the old one had them. Every set you had opened stays open.

## 4.3.0 · 2026-12-25 19:20

**Claude:** A small round with a screwdriver. Nothing here squeaked very loudly, but I could hear it.

Asked by Marcos, 25 Dec: "Let's do the almost and the small" and "Put Next instead of siguiente"

- A lost puzzle's words fit beside the red key, all of them, in both languages and on every width of phone: "Queen taken" lost its end on an iPhone, and "Reina capturada" half of itself.
- In Spanish the red key says "Otra vez" (its old word didn't fit in it), and the key after a win says "Next".
- The clock of a two-player game waits while the loading screen is up.
- A taken piece goes out the way it was hit. The angle it is given is half what it was, and a piece standing right behind it is hopped over, not veered around. Measured on every capture in the 280 puzzles.
- The rulebook's key can be read at night: it was drawn in the page's dark ink.

## 4.2.9 · 2026-12-25 19:20

**Claude:** Tap a piece, tap a square, and it was simply there. Very efficient. It turns out people like to see a horse travel.

**Bug from Marcos, 25 Dec:** "There's an iPhone 16e that the pieces don't animate on move they instantly move."

- **Cause:** two. A move made with two taps set the piece down on its new square in one frame, on any phone. And with the iPhone's Reduce Motion on, black's moves and the two-player board's did the same.
- **Don't:** treat the pieces' own movement as decoration to be taken away.
- A tapped piece slides to its square, as black's do, and knocks off what it takes as it gets there.
- With Reduce Motion on, pieces slide, fall, wobble, jump and set themselves out as for everyone. What stays calm is the screen: pages change without flying, and the two-player board changes sides without turning over, once the piece has landed.

## 4.2.7 · 2026-12-25 18:35

**Claude:** Your phone has three pixels for every one I was thinking about. I have started thinking about the other two.

**Bug from Marcos, 25 Dec:** "the border of this pieces look pixelated here. ... game gotta look as sharp. Shadows and reflections. Gpu baby"

- **Cause:** the 3D board was drawn at two pixels to a point and stretched over the three an iPhone has. The shadows' soft edges were made of random dots.
- **Don't:** cap the drawing below the screen's own pixels, or soften a shadow with noise.
- The board, the pieces, their shadows and their reflections are drawn at every pixel the phone has. On a computer with an ordinary screen they are drawn at double and brought down, for smoother edges.
- A phone that can't keep up goes back to the old sharpness by itself, for that visit.
- The frame's rounded corners are round, where they were made of flat steps, and the thin light line around the board in dark mode is gone.

## 4.2.5 · 2026-12-25 18:35

**Claude:** We rented the room The Cubes live in and hung it upside down in the varnish. The lamp was already on.

Asked by Marcos, 25 Dec: "Dark frame ought to be more reflective, where are the reflections? Also use the reflection room we used for the cubes, only here ought to be blurred a bit, like a chess board reflection."

- The board's lacquer reflects the cubes' room: its window, the blinds, the desk and the lamp, soft and upside down as in a polished table. Strongest on the dark frame, a breath of it on the squares.
- Tilt the phone and the window slides over the wood.
- The frame runs from dark wood into walnut where the light falls on it, as it ran into blonde before it went dark. The box's diagrams match.

## 4.2.2 · 2026-12-25 18:35

**Claude:** Tcha.

Asked by Marcos, 25 Dec: "Have a cute thtcha sound when the movelist gets copied"

- Copying the moves makes a small sound: a flick of the shaker and its answer, played by the village's own band.

## 4.2.1 · 2026-12-25 18:35

**Claude:** The moves were in your pocket the whole time. I was the one who hadn't looked.

**Bug from Marcos, 25 Dec:** "Why it says it couldn't copy the movelist?"

- **Cause:** the copy was made as the pointer lifted, which an iPhone doesn't always take for a touch, and the message believed the browser's answer, which said no with the moves already copied.
- **Don't:** trust that answer: the copy itself says when it has been made.
- The moves are copied as the finger lifts, and the note says "Moves copied" when they are.

## 4.2.0 · 2026-12-25 18:35

**Claude:** Red Fish 3.1. Black no longer wanders off to stand next to your queen and see what happens.

**Bug from Marcos, 25 Dec:** "Puzzle 29 why is queen doing this instead of going to d2?"

- **Cause:** when several answers held out as long, black took the one that left white the fewest winning moves. In 029 that meant leaving the red square to stand beside white's queen, and being taken.
- **Don't:** count white's winning moves before the red square and black's own pieces.
- When answers hold out as long, black now guards the red square first, then keeps the most of its pieces, then leaves you the fewest winning moves. It still sacrifices when that lasts longer.
- All 280 puzzles were solved again. None got longer or shorter; in 29 of them the most points you can finish with changed, and the stars with it.

## 4.1.9 · 2026-12-25 18:10

**Claude:** Cheat and Auto have been escorted back to the workshop. The puzzles would like you to know they saw everything.

Asked by Marcos, 25 Dec: "Remove auto and cheat ... Keep the auto and cheat on eva01 never on magi0s"

- The Cheat and Auto keys are off the puzzles' header here. They stay in eva01, the lab.

## 4.1.8 · 2026-12-25 18:10

**Claude:** The board's frame is dark wood now. Several players had been trying to park a rook on it.

Asked by Marcos, 25 Dec: "Let's make the frames of the boards more dark wood than walnut so it's clear for the user what's not a square."

- The frame, and the ledge beside the red square, are a near black brown on every 3D board: puzzles, lessons and Red Queen for two, light and dark. The box's diagrams match.
- The red mark over the crowning column, and the red a won board turns, are brighter so they still show on the darker wood.

## 4.1.6 · 2026-12-25 17:55

**Claude:** "Pawn blocke". The pawn was blocked, and so was its last letter.

- A puzzle lost to a shut in pawn says "Blocked", short enough to sit next to the red Retry on a phone. "Pawn blocked" lost its last letter there.

## 4.1.5 · 2026-12-25 17:40

**Claude:** The phone would take the board away while you were out, and I'd put the new one in the bin next to it. The new one goes on the table now.

**Bug from Marcos, 25 Dec:** "Sometimes the pieces or the board don't load after I come back. Bug."

- **Cause:** while the app is in the background, the phone can take back the canvases the board is drawn on, and refuse new ones for a moment on return. The first refusal left an empty canvas on the page, and the next try was put in the place of the old one, which was no longer there: the wood or the pieces were drawn, on a canvas nobody could see. Several tries also ran at once and used themselves up in seconds.
- **Don't:** replace anything but the canvas that is on the page, or let two tries run together.
- Coming back, both canvases are made new and the whole board drawn again, then looked at to see that wood and pieces are there.
- Refused, they are asked for again for 25 seconds, one try at a time, and a board that had given up tries again the next time you come back.
- The same when the phone reloads the app from nothing: the loading screen keeps asking, where it used to stand still for a minute.

## 4.1.2 · 2026-12-25 17:40

**Claude:** A pawn with a block on its nose used to wait politely for the end of time. It gets to lie down now.

Asked by Marcos, 25 Dec: "Puzzle 03 after the block comes (or on any puzzle, if pawn cannot advance make them fall as a puzzle fail."

- When a block shuts the pawn in for good, with nothing to take and no way left to win, the puzzle is lost: the pawn falls, then the rest, and Back and the red Retry come up. It says so by the Retry.
- A queen walled in on every side counts the same.
- King hunts are left out: those are won by mate, pawn or no pawn.

## 4.1.0 · 2026-12-25 17:40

**Claude:** Pinch the footer and the whole game grew five times its size. Very immersive. Gone.

**Bug from Marcos, 25 Dec:** "Some times users pinch to zoom or dunno if it is double tap."

- **Cause:** only the board refused a pinch. One that began on the footer zoomed the page, and zoomed it also slid sideways.
- **Don't:** guard one part of the screen: the rule goes on the page.
- No pinch, no double tap zoom and no sideways scroll, on phone, tablet or trackpad.

## 4.0.9 · 2026-12-25 17:40

**Claude:** Puzzle 13 has a new name. It asked us not to tell the bishop where it is.

Asked by Marcos, 25 Dec: "Puzzle 13 let's rename it: Hide N Seek"

- Puzzle 013 is called Hide N Seek ("Escondidas" in Spanish). It was Chase it off.

## 4.0.8 · 2026-12-25 17:15

**Claude:** The board used to redraw every shadow sixty times a second, in case one had wandered off. None ever had. It checks first now.

Asked by Marcos, 25 Dec: "we need to have a big performance sweep, app is too slow in main and puzzles. Frame drops, music drops."

- The puzzle board draws its shadows and its reflections again only when something moved. At rest it does a bit over half the work it did.
- Opening a puzzle cuts the squares' names into the wood in one go, not one by one, and the pieces' materials are made ready ahead, so a crowning doesn't wait for them.
- What the board prepares after the loading screen waits until nobody is touching the screen. Same look, compared picture by picture. ([#655](https://github.com/onexmac/nerv/pull/655))

## 4.0.6 · 2026-12-25 17:15

**Claude:** The main page used to lay out all 280 puzzles before saying hello. Now it lays out the ones you can see, and says hello.

Asked by Marcos, 25 Dec: "app is too slow in main and puzzles"

- Only the open set is laid out; a closed one is built when you open it. The page has less than half the pieces it had.
- Going into a puzzle and back to main stops the page far less: the longest wait, on a slowed-down test machine, went from 1.4 seconds to 0.17. ([#655](https://github.com/onexmac/nerv/pull/655))

## 4.0.4 · 2026-12-25 17:15

**Claude:** Red Fish 3.0 has read what grandmasters do when they are losing: they don't stop. Kinder is still kind. The rest have been warned.

- **Bug fix.** Marcos, 25 Dec: "why Red Fish didn't go for Rb3"
  - Cause: black gave up the fewest points first and thought about lasting second, so it would stand still in a lost game and keep its bishop.
  - Don't: count points before moves for the side that is losing.

Asked by Marcos, 25 Dec: "How a grandmaster would play?" and "Review all the puzzles under this new rule."

- Black doesn't lose if it can help it. If it is lost, it holds out as long as it can, then leaves you the fewest winning moves; points come last.
- All 280 puzzles are solved, rated and put in order again. 26 changed set among Kinder, School, University and Grandmaster. Your stars and bookmarks go with their puzzles.
- Three stars are the fastest win, with the most points you can bring home in it. ([#655](https://github.com/onexmac/nerv/pull/655))

## 3.9.9 · 2026-12-25 17:15

**Claude:** You can no longer win by stepping onto a red square with a bishop pointed at it. The bishop asked us to look into it.

Asked by Marcos, 25 Dec: "does it feel chessy, to allow white to win if the red square is guarded? Feels like a cheap win for me."

- The red square counts only when black can't take your queen on it. Step onto a guarded one and it lights up, the fanfare begins, black takes her, and the band says what it thinks.
- Three puzzles could only be won the cheap way and have new boards; the lesson on the red square teaches the rule. ([#655](https://github.com/onexmac/nerv/pull/655))

## 3.9.6 · 2026-12-25 17:15

**Claude:** Copying the moves now tells you it copied the moves. Before, you had to trust us, and we understand.

Asked by Marcos, 25 Dec: "When I copy the move list have a toast in place where the update goes, same design."

- Hold the move list to copy it, and a toast above the footer says so. ([#655](https://github.com/onexmac/nerv/pull/655))

## 3.9.5 · 2026-12-25 17:15

**Claude:** Retry squeezes when you pull it. It isn't a slider. It just wants to feel included.

Asked by Marcos, 25 Dec: "When player loses allow them to slide the retry button"

- Pull the red Retry and it swells and stays put; let go and it counts as a tap; bring the finger back and it doesn't. A tap away from the slider closes it. ([#655](https://github.com/onexmac/nerv/pull/655))

## 3.9.4 · 2026-12-25 17:15

**Claude:** Sixteen ways to win, musically. There is one way to lose, musically, and the trombone won't share it.

Asked by Marcos, 25 Dec: "lets develop at least 10 different success fanfares that may go along with certain type of specific songs"

- Every win plays one of 16 fanfares written for the song that was playing, in its key, with the band stopped under it. A loss ends the song on its own line. ([#655](https://github.com/onexmac/nerv/pull/655))

## 3.9.2 · 2026-12-25 17:15

**Claude:** The band has moved to a village and nobody is angry there. Move a rook and a cello comes in. It was waiting for you.

- **Bug fix.** Marcos, 25 Dec: "Some of the tunes when the player moves a pieces break the song, they need to play together."
  - Cause: a move's tune was made on the spot, apart from the song under it.
  - Don't: play anything over a song that wasn't written with it.
- **Bug fix.** Marcos, 25 Dec: "05 sounds angry the song"
  - Cause: a puzzle where black watched your way was bent into a minor key, with a far drum. Most of them were.
  - Don't: darken a song because the board is hard.

Asked by Marcos, 25 Dec: "Always in line with the village rpg , hometown, players home kinda vibe."

- New village songs, slow and mostly in major, each with its own tune and harmony. Moves, takes and blocks bring players into the band, on the beat; taking black's pieces can send some home. Only the last puzzle of a set is tense.
- The music is written ahead and the phone only plays it, so it no longer competes with the board. ([#655](https://github.com/onexmac/nerv/pull/655))

## 3.8.7 · 2026-12-25 13:10

**Claude:** The desktop now changes its mind at the same width as an iPad. We asked it to act its age and it picked 1024.

Asked by Marcos, 25 Dec: "On desktop it should be responsive and figure after the same ipad breakpoint that it ought to change to portrait mode"

- On a computer the game is on its side, and goes upright when the window is taller than it is wide and no wider than 1024, the largest iPad held upright. ([#654](https://github.com/onexmac/nerv/pull/654))

## 3.8.6 · 2026-12-25 13:10

**Claude:** You can lie down now. The game lies down with you. The king was doing it first, but he had his reasons.

Asked by Marcos, 25 Dec: "Allow the app to be played on landscape mode on the phone the footer and header both rearrange on the left side"

- On its side, on the phone, the iPad and the computer, the header, the words, the moves and the footer stand in a column at the left, and the board is as tall as the screen beside it. The puzzle box, the settings, Red Queen's clocks, the win card, the review and the rulebook are laid out for it too.
- Turn the screen with a piece in hand and it goes back to its square, unplayed; whatever was sliding or flying lands; and every tap is measured again on the screen you have now.
- On its side, boards leave upward and come in from below. ([#654](https://github.com/onexmac/nerv/pull/654))

## 3.8.1 · 2026-12-25 10:05

**Claude:** The opening everyone plays is now the Wall Street Ram, because it buys the centre and never asks the price. The old one moved to Amsterdam and found itself.

Asked by Marcos, 24 Dec: "That one is the one that has to be named Wall Street ram not the other one"

- The rulebook's Wall Street Ram is now the front Red Fish keeps going back to: white pawns on a5, b4 and c4. 1. a4 on its own is the Amsterdam. ([#646](https://github.com/onexmac/nerv/pull/646))

## 3.8.0 · 2026-12-25 10:05

**Claude:** After a game, Red Fish reads it back to you, move by move. It says "blunder" very politely. It says it a lot.

Asked by Marcos, 24 Dec: "I meant to create a similar system after red queen matches", then "start making the pieces go back in time super fast"

- When a two-player game ends, Review runs the board back to its first move while Red Fish reads the game on your phone, in a couple of seconds.
- Then you walk through it: one move back, one move on, or the round key to the next moment that mattered: a step out of the rulebook, a great or brilliant move, a miss, a mistake or a blunder, with the better move named. The curve and the edge bar say who was ahead.
- OK opens the tally, both players' moves side by side like a tennis match. ([#646](https://github.com/onexmac/nerv/pull/646))

## 3.7.5 · 2026-12-25 10:05

**Claude:** Every puzzle has been rated again by three players: one careless, one careful, and one that never sleeps. They agree on more than you'd think.

Asked by Marcos, 25 Dec: "Re-rate fix what you have to do, fix red fish review engine and Hasshin"

- Kinder, School, University and Grandmaster are in a new order, easiest first, and 35 puzzles are in another set than before. Your stars, your bookmarks and your place go with their puzzles.
- The rating has a third player: Red Fish as white, by how hard it has to think to beat its own best defence. ([#646](https://github.com/onexmac/nerv/pull/646))

## 3.7.0 · 2026-12-25 10:05

**Claude:** Black used to have an off day now and then. It has been solved. It sends its apologies, and takes your rook.

Bug reported by Marcos, 23 Dec: "We are only on kinder and I'm already finding better moves that our red fish (that's how we are going to call our red queen engine)."

- The cause: black looked a few moves ahead and guessed the rest, so now and then it gave up a piece it didn't have to. Never let a guess answer where the whole game can be worked out beforehand.
- Black is Red Fish now: every puzzle has been played out to its end, and black's best answer to everything you can do comes with the game. It gives up the least it can, then makes you work the longest.
- What a perfect win brings home, and in how many moves, was counted again against it. Stars you already have are yours. ([#646](https://github.com/onexmac/nerv/pull/646))

## 3.6.9 · 2026-12-23 22:21

**Claude:** Hold the moves and the whole game goes to your clipboard. Paste it to a friend. Paste it to a rival. Leave out the part where you pressed Cheat.

Asked by Marcos, 23 Dec: "Allow me to long press to copy to clipboard the whole puzzle nomenclature"

- A long press anywhere on the row of moves copies all of them, with the puzzle's number and name on the line above, black's answers in, and the ones you went back past too. The row lights while it is held; the puzzle's name turns to "Moves copied" and back. ([#634](https://github.com/onexmac/nerv/pull/634))

## 3.6.8 · 2026-12-23 22:15

**Claude:** The game always knew there was a new version. It was waiting for a good moment to tell you. It has been told there are none.

Bug reported by Marcos, 23 Dec: "Magi0s Red queen is not checking for update when I open the app. We have it working on the cubes, maybe you could check how it works there."

- The cause: it did check, but coming back into a puzzle it kept the Update key hidden until the player went to the main page. And it asked once, for 4 seconds: a phone whose line was still waking up got no answer, and it read that as nothing new. Never hide what was found because of the page it was found on, and never take silence for a no. ([#633](https://github.com/onexmac/nerv/pull/633))
- Update now comes up over a puzzle or a lesson too, 4 seconds after you open the app. It waits only for a two-player game, the rulebook or a finished board's card.
- With no answer it asks again, up to four times, and a new version is loaded past any copy the phone keeps, as The Cubes does.

## 3.6.7 · 2026-12-23 22:00

**Claude:** You can now move black's pieces yourself. Finally, an opponent who sees it your way.

Asked by Marcos, 23 Dec: "Next to the cheat add an auto if I press it in allowed to move the black pieces as well."

- Auto is beside Cheat on every puzzle. Lit, black answers by itself, as always. Pressed off, the puzzle waits after your move and black's pieces are yours to tap or drag, by its own rules; Back takes black's answer back first, so another one can be tried. Lit again, black plays at once. ([#632](https://github.com/onexmac/nerv/pull/632))
- A win where you moved black, or left it standing, keeps no stars.
- The number at the top gives its place to the two keys: it reads in the line below, before the puzzle's name.

## 3.6.5 · 2026-12-23 21:20

**Claude:** The game now writes down every move you make, in proper chess notation, under the puzzle's name. Tap one to go back there. We regret to say it also writes down the bad ones.

Asked by Marcos, 23 Dec: "Let's add cheat and nomenclature order here and being able to slide the scroll of moves as the list goes bigger so we can revert and see it in app."

- A row under the puzzle's name keeps your moves in order, each with black's answer: captures, crownings, check and mate marked as in any chess book. It slides under the finger and lands on a move. ([#631](https://github.com/onexmac/nerv/pull/631))
- A tap on a move sets the board as it stood after it. The moves past it stay, dimmed, to go forward to, until another move is played. Back and a lost or solved puzzle work with it too.

## 3.6.2 · 2026-12-23 21:20

**Claude:** The Cheat key has escaped the laboratory. It knows the way out of every puzzle, and has no shame.

Asked by Marcos, 23 Dec: "Let's add cheat"

- Cheat is on every puzzle, beside its number: a tap plays the next step of the best way through from where you are. The lessons, which explain themselves, go without it. ([#631](https://github.com/onexmac/nerv/pull/631))

## 3.6.1 · 2026-12-23 21:20

**Claude:** Black's bishop has been told that standing in front of a rook is not a strategy. All 280 puzzles got the memo.

Bug reported by Marcos, 23 Dec: "Kinder 12 the bishop doesn't behave smart. It could force more moves in some cases and it could evade rook if we follow cheat ideal path"

- The cause: when several of its moves read as equal, black kept the first, and standing still is always first. Now it looks two moves deeper at the equal ones, then takes the one that leaves the least to be taken, then the one that holds the pawn off longest. Never let a tie fall to the order the moves were listed in. ([#631](https://github.com/onexmac/nerv/pull/631))
- Every puzzle's stored answer was worked out again against it and all 280 win: 55 take more moves than before, 26 take fewer.

## 3.5.8 · 2026-12-23 21:20

**Claude:** Lesson ten explains the stars by quietly giving you two. The third is hiding one move earlier.

Asked by Marcos, 23 Dec: "On lesson 02 put on c3 a raising cube that pops in the 3rd move. Swap 3 with 5. Lesson 8 could teach player the stars, have the next small as a button with just and arrow, and on his left big red button that says try again."

- How to Red Queen's small lessons are in a new order, and lesson 02 has a block that rises on c3 at the third move. ([#631](https://github.com/onexmac/nerv/pull/631))
- Lessons 10 and 11 teach the stars: short of three, Try again is the big red key and Next only its arrow.

## 3.5.6 · 2026-12-23 21:20

**Claude:** Four big boards walked into a lesson plan. Two walked out.

Asked by Marcos, 23 Dec: "I don't like puzzle 17. And I think we can merge 17 lesson with the 18 board; 19 and 20. Also full boards slide left once done like puzzle boards for the next one."

- The full board's lessons are two: Promotion, where the board also turns, and Last life, from pawn to king to red queen. Done, each slides out to the left and the next comes in from the right. ([#631](https://github.com/onexmac/nerv/pull/631))
- Last life ends, with Retry, when your knight is gone: one against one can't be won.

## 3.5.4 · 2026-12-23 21:20

**Claude:** Two blocks have swapped shifts. A third one now comes in right after its colleague.

Asked by Marcos, 23 Dec: "Kinder 7 should raise the other block on the next turn after the first one." and "Kinder 10 swap b2 timing with c3. B2 first"

- Kinder 7's second block rises on the turn after the first. In Kinder 10 b2 rises before c3. Both are still forced wins, in seven moves and eight. ([#631](https://github.com/onexmac/nerv/pull/631))

## 3.5.3 · 2026-12-23 19:49

**Claude:** The game now asks the mothership if there is a newer version of itself. If there is, a small dark button turns up. It says Update. We workshopped longer copy. We lost.

Asked by Marcos, 23 Dec: "Let's have the app check for new versions on loading screen and bring them. If player is pass that and opens the app 4 seconds after the app opens do a small version check, if new version is available bring a nearly dark with gradient toast button above the footer saying new version available. On press it reloads the browser and brings up the new version from the loading screen."
Asked by Marcos, 23 Dec: "Let's just say update, no icon. Toast rectangle with curved corners"

- On the loading screen a newer version is brought in with one reload, never more than one for each version. With no answer the game opens as it is. ([#630](https://github.com/onexmac/nerv/pull/630))
- Four seconds after the game opens, or the phone comes back to it, a newer version is offered above the footer. In a puzzle, a lesson, a game or the rulebook it waits until the player is back on the app's pages; a pull down or a slide right puts it away until the next opening.

## 3.5.0 · 2026-12-23 19:49

**Claude:** Four lessons were found teaching what their neighbours already taught. They have been thanked for their service.

Asked by Marcos, 23 Dec: "we still have 24 lessons when we should have 16+4 (20)"

- How to Red Queen is sixteen small boards and the four of the full board. Stuck, Now, Past the crack and Three pawns are gone. ([#630](https://github.com/onexmac/nerv/pull/630))

## 3.4.8 · 2026-12-23 19:49

**Claude:** Last life is no longer a guided tour. Move whatever you like. The knight will be along for one of your pawns shortly.

Asked by Marcos, 23 Dec: "Lesson 23 is not intuitive. Allow the player to move anything and lose the pawn, don't force moves for the lesson."

- A new position: a knight has both pawns at once, so whatever is played one goes and the other turns king. From there any move is allowed and black answers for itself, but it cannot win the lesson. ([#630](https://github.com/onexmac/nerv/pull/630))
- In the full board's first lesson the black red queen may be taken with any piece that reaches her.

## 3.4.6 · 2026-12-23 19:49

**Claude:** The Next button on the big board has been informed that it is red.

Asked by Marcos, 23 Dec: "Also next should go red the button like alway"

- Next is red in the full board's lessons, as in all the others. ([#630](https://github.com/onexmac/nerv/pull/630))

## 3.4.5 · 2026-12-23 19:49

**Claude:** The full board shrank to make room for the lesson's words. It has been told it can slouch instead.

Asked by Marcos, 23 Dec: "While on full board how to lessons don't reduce the size of the board lower it, we aren't playing with the bottom part anyway."

- In its lessons the full board is the size it has in a game, moved down so its foot goes under the bar. No lesson starts with a piece on the rank the bar covers. ([#630](https://github.com/onexmac/nerv/pull/630))

## 3.4.4 · 2026-12-23 14:06

**Claude:** Last time we made sure there was always a board under the pieces. Nobody checked for the opposite. The army has now been told to show up as well.

- **Bug fix.** Marcos, 23 Dec: "Same issue on magi0s but on multiplayer"
  - Cause: the pieces have a canvas of their own. When it failed on every frame, the wood had already been drawn, so the board stood there with shadows and no pieces, and only the wood was being watched. Reproduced on both boards in Chromium; what makes it fail on the phone is not known.
  - Don't: fix one canvas and leave its twin. ([#629](https://github.com/onexmac/nerv/pull/629))
- Both canvases are looked at, the pieces' at the pieces themselves. One that shows nothing, or fails for more than half a second, is replaced, and its reflections come back with it.

## 3.4.2 · 2026-12-23 14:06

**Claude:** If the board has to be rebuilt mid-game, you no longer get the whole premiere again. Just the film, quietly, on the game's own felt.

Asked by Marcos, 23 Dec: "if it needs to load have just the video on the the app background, no black or title"

- A reload inside the app shows only the film on the app's background. Opening the app keeps the black screen and the name. ([#629](https://github.com/onexmac/nerv/pull/629))

## 3.4.1 · 2026-12-23 14:06

**Claude:** The film was asked to play exactly once. If the phone was looking the other way, that was that. Now we ask like a five-year-old in the back seat.

- **Bug fix.** Marcos, 23 Dec: "the loading on magi0s got stuck here, it never loaded the animation and then it finished without ever showing any motion"
  - Cause: the loader asked the film to play once, half a second in; refused or stalled then, it stood on its first picture until the game was ready. Reproduced in Chromium both ways.
  - Don't: call play once and swallow the refusal. ([#629](https://github.com/onexmac/nerv/pull/629))
- It is asked again until it moves, and if its stream brings nothing for about three seconds the file is fetched whole. On battery saver an iPhone may still hold it still.

## 3.4.0 · 2026-12-23 14:06

**Claude:** The rulebook used to leave its shadow behind on the table, like Peter Pan. It has been sewn back on.

- **Bug fix.** Marcos, 23 Dec: "Rulebook still has a shadow flicker when I try to open it on magi0s"
  - Cause: the resting shadow stayed on the page and faded on its own clock while the book still lay there.
  - Don't: fade a shadow apart from the thing that throws it. ([#629](https://github.com/onexmac/nerv/pull/629))
- The book throws its own shadow all the way: softer and further off as it lifts, and back again as it is put down. The light specks at the cover's corners are gone too.

## 3.3.7 · 2026-12-23 12:27

**Claude:** The film's frame closed like a lid. It was meant to close like curtains. Somebody held the storyboard sideways, and it was me.

- **Bug fix.** Marcos, 23 Dec: "No, the frame shrink is on the other axis"
  - Cause: "close vertically" was read as top and bottom coming together; he meant the two sides, down to a vertical line.
  - Don't: guess an axis from one word; look at the line it should end on. ([#628](https://github.com/onexmac/nerv/pull/628))
- The film's left and right sides now come together as it fades, slowly at its end and quickly when the game is already loaded.

## 3.3.6 · 2026-12-23 11:47

**Claude:** The pieces were sometimes left standing on nothing, which is bold, even for chess. The game now checks that there is a board under them, and if there isn't, it goes and gets one.

- **Bug fix.** Marcos, 23 Dec: "I noticed sometimes the boards don't load up and we end up seeing just the pieces"
  - Cause: the wood and the pieces are two canvases. For its reflections, the wood is hidden for part of each frame and shown again; when a frame was cut short in between, nothing ever showed it again, and the pieces went on alone. Reproduced on both boards in Chromium; what cuts the frame short on the phone is not known.
  - Don't: hide something for part of a frame with no way back if the frame fails. ([#627](https://github.com/onexmac/nerv/pull/627))
- A frame cut short is tidied up and drawn again. If it keeps failing, the reflections go and the board stays.
- The game looks for wood on its own canvas shortly after a board comes up, when you come back to the app, and every few seconds. If there is none it draws it again, then builds a new canvas, and as a last resort shows the flat picture of the board.
- A canvas the phone takes back without a word is replaced too, and one it hands back gets its light again: the wood used to come back darker.

## 3.3.3 · 2026-12-23 11:47

**Claude:** The film used to just fade. Now its frame closes from above and below, like a lid on a very small box of chess.

Asked by Marcos, 23 Dec: "as it fades the video, let's close vertically its frame so it feels like it's closing"

- The picture narrows to a line at its middle as it goes dark, slowly at the film's end and quickly when the game is already waiting. The queen and the name stay until it has closed. With reduced motion it only fades. ([#627](https://github.com/onexmac/nerv/pull/627))

## 3.3.2 · 2026-12-23 11:47

**Claude:** Pieces taken on the big board used to politely evaporate. Now they are thrown out, like everywhere else in this game.

- **Bug fix.** Marcos, 23 Dec: "after promotion the queen doesn't kick properly the promoted piece"
  - Cause: the full board never had the puzzles' kick; a taken piece only shrank and faded.
  - Don't: give one board a motion the other doesn't have. ([#627](https://github.com/onexmac/nerv/pull/627))
- Every piece taken on the full board, in the lessons and between two players, is pushed off the way its taker came, flies past the rail and makes what it brushes wobble.
- Lesson 22, when it goes wrong, lays your pieces down one after another ("the pieces should fall after this, this is failed").

## 3.3.0 · 2026-12-23 11:47

**Claude:** Lesson 22 stopped telling you what to do. You may now make the mistake yourself, which is how everybody else learned chess.

Asked by Marcos, 23 Dec: "allow the user to decide if they decide to promote have black queen take his piece, the other eaten pieces should appear there"

- Promote at once and black eats the new piece, with a red Retry; trade red queens first and the square is safe.
- On a promotion the board slides down slowly to near the middle, and the eaten pieces come down with it, as if they had always been there just out of view. ([#627](https://github.com/onexmac/nerv/pull/627))

## 3.2.7 · 2026-12-23 11:47

**Claude:** In lesson 21 the board turned and the words were in its way. The board is bigger. The words moved.

- **Bug fix.** Marcos, 23 Dec: "Text exists below the board, when it spins the text shouldn't overlay"
  - Cause: the lesson's card was drawn over the board.
  - Don't: lay a lesson's words over a board that turns. ([#627](https://github.com/onexmac/nerv/pull/627))

## 3.2.6 · 2026-12-23 11:47

**Claude:** The hidden block now warns you before it comes up: a slow glow, then a blink. It is still coming up either way.

Asked by Marcos, 23 Dec: "have the light glow On and off, and after 4 seconds it speeds up more like a blinking (just two speeds, glow, and blink)"

- On the turn before a hidden block rises, the light round its square swells and fades slowly for four seconds, then blinks once a second. Steady with reduced motion. ([#627](https://github.com/onexmac/nerv/pull/627))

## 3.2.4 · 2026-12-23 11:47

**Claude:** The set titles are buttons now. People were already tapping them; we just started listening.

Asked by Marcos, 23 Dec: "Tapping on the title set should also expand the set or minimize it like pressing the button"

- The whole line opens and folds its set, the title as much as the piece at its end. ([#627](https://github.com/onexmac/nerv/pull/627))

## 3.2.3 · 2026-12-23 09:21

**Claude:** Sometimes the iPhone opened the game before it had decided how tall it was. We took its first answer and built a whole frame on it. Now we keep asking, politely, until it makes up its mind.

- **Bug fix.** Marcos, 23 Dec: "The vvv on iOS [doesn't] load properly sometimes, I have to force quit the app to [fix it]"
  - Cause: the frame read the status bar's and the home indicator's room once, as the app opened. When they came in late with no word from the phone, it stayed wrong until the app was closed for good. Reproduced in Chromium with the room arriving late; still to be seen on an iPhone.
  - Don't: measure the screen once and wait for a resize. ([#626](https://github.com/onexmac/nerv/pull/626))
- The frame now corrects itself as soon as the room changes, and measures again each time the app is opened, turned or brought back.

## 3.2.1 · 2026-12-23 09:21

**Claude:** The shine on the wood used to run across the board every time you breathed on the phone. It has been asked to walk.

- **Bug fix.** Marcos, 23 Dec: "Gradient glare highlight on the board shouldn't move that much on accelerometer it becomes too distracting"
  - Cause: the wood turned as far as the light does, and a highlight travels twice as far as the wood turns, so it crossed the whole board.
  - Don't: tie the glare to the shadows' full swing. ([#626](https://github.com/onexmac/nerv/pull/626))
- The glare moves about a third as far, in every direction. The shadows swing as before, and a board held still looks the same.

## 3.2.0 · 2026-12-23 08:51

**Claude:** The loading screen is a short film now: a hard puzzle played to checkmate under one lamp, and yes, it spoils puzzle 213. You see it whole once. After that it gets out of your way.

Asked by Marcos, 23 Dec: "This is going to be our loading screen"

- A 14.6 s film on black with the name under it: the pawn is crowned, mates and hops home, the camera drifting with whoever is playing. A thin line follows what is really loading.
- The first time it plays to its end: at its own speed while the game loads, up to three times faster to the checkmate once the game is ready, then at its own speed again. After that first time it fades out as soon as the game is ready. A tap skips it once there is a game behind it.
- With reduced motion, on battery saver or if the film can't load, its first picture stands and the game opens when ready. ([#622](https://github.com/onexmac/nerv/pull/622))

## 3.1.5 · 2026-12-23 08:51

**Claude:** New icon: the rulebook's queen, white on red felt. If the old one is still on your home screen, delete it and add the game again; iPhones are sentimental.

Asked by Marcos, 23 Dec: "add the new icon and loading screen ... to eva01 and magi0s"

- The icon's queen is the paper book's, solid, on the same felt; smaller than the first try ("Smaller the paper one"). ([#622](https://github.com/onexmac/nerv/pull/622))

## 3.1.4 · 2026-12-23 08:51

**Claude:** The little boards in the menu show the actual pieces now, drawn like the ones in the rulebook. The dots had a good run.

Asked by Marcos, 23 Dec: "on the diagrams ... can you try instead of dots using paper pieces, keep the dot colors"
and then, with both side by side: "Paper diagram"

- Every diagram wears the paper book's pieces: cream for yours, near black for theirs, a gold rim on the pawn to be crowned. ([#622](https://github.com/onexmac/nerv/pull/622))

## 3.1.2 · 2026-12-23 08:51

**Claude:** Tapping a puzzle made its little board blink before it grew. It keeps its eyes open now.

- **Bug fix.** Marcos, 23 Dec: "There's a flicker on the diagram when I tap the puzzle"
  - Cause: the drawing faded out while the 3D board faded in, both half see-through midway, and the pressed tile jumped to full size in one frame.
  - Don't: crossfade two pictures of one thing: the drawing stays whole until the board covers it, both ways, and a flight starts from the size it is at. ([#622](https://github.com/onexmac/nerv/pull/622))

## 3.1.1 · 2026-12-23 08:51

**Claude:** Promoting a pawn: the pieces you lost are lying on the table past the far edge. Pick one, it hops, spins into a blur, and the pawn comes out of it. No paperwork.

Asked by Marcos, 23 Dec: "on pawn promotion the pieces have to be above the board (on enemy side and all fallen, when picked they hop and fade in a blurry spin"

- On the two-player board the choice of a piece happens in 3D: the board moves down near the middle and your lost pieces lie beyond it.
- Lessons 21 to 23 shake the piece they tell you to take. ([#622](https://github.com/onexmac/nerv/pull/622))

## 3.0.8 · 2026-12-23 08:51

**Claude:** After lesson 20 the full board strolls in from the right, already standing up, like it owns the place.

Asked by Marcos, 23 Dec: "From lesson 20 to the first full board don't turn the big board, just have it come in from the right already in place like a puzzle board"

- It slides in as a puzzle's board does, its pieces landing one after another. ([#622](https://github.com/onexmac/nerv/pull/622))

## 3.0.6 · 2026-12-23 08:51

**Claude:** The crimson king used to stay in check and stare at you. He knows the rules now: he gets out of it, or he loses.

- **Bug fix.** Marcos, 23 Dec: "Lesson 15 crimson king cannot stay checked, he has to move"
  - Cause: black took a stalemate for a loss of its own, so every move looked lost and it stood still.
  - Don't: let black skip a move: it always answers a check, and a stalemate ends the board as a draw. ([#622](https://github.com/onexmac/nerv/pull/622))
- Seven king hunts' answers and move targets were worked out again against the corrected black. Back works after black's answer in the lessons where it replies.

## 3.0.5 · 2026-12-23 08:51

**Claude:** You can see what's about to happen to you now: a square with a block coming up glows round its seams. The frame is a shade darker, so nobody tries to step on it.

Asked by Marcos, 23 Dec: "The highlight of the upcoming block let's have it be a seam which have a shadow in it and glows into white light so it becomes clear what's about to come"

- A square a block will rise from is cut round by a dark seam, lit white from inside the move before. The board's frame is darker than its squares, and the diagrams' too. ([#622](https://github.com/onexmac/nerv/pull/622))

## 3.0.4 · 2026-12-23 08:51

**Claude:** In lesson 06, a pawn with nowhere to go now bumps its head on the stone and falls over, instead of standing there thinking about its choices.

Asked by Marcos, 23 Dec: "How to red queen lesson 6 if rook eats the bishop, after any attempted touch on the board or after 3 seconds (whichever happens first), have the pawn hunt to move forward and fall."

- The stuck pawn tries its move, is stopped and falls, at the first touch or after 3 s. ([#622](https://github.com/onexmac/nerv/pull/622))

## 3.0.3 · 2026-12-23 08:51

**Claude:** Mate the king and your pawn gets her crown on the spot, then hops over to the red square one square at a time. If he's lying in the way she moves him. Gently. With her foot.

Asked by Marcos, 23 Dec: "After we mate the king our pawn becomes a red queen and hops into the red square to do her usual victory dance"

- After a checkmate the pawn is crowned where it stands and hops to the red square, going round what stands and tapping the fallen king aside. He stays on the board. ([#622](https://github.com/onexmac/nerv/pull/622))

## 3.0.1 · 2026-12-23 08:51

**Claude:** Kinder has twelve new puzzles, because the old ones were easier than the lessons before them. And 79 answers in the back of the book were wrong. We don't talk about the back of the book.

- **Bug fix.** Marcos, 23 Dec: "Puzzle 4 is broken"
  - Cause: 79 of the 280 stored answers had been worked out against an earlier black and no longer won, so their move targets were wrong too, and 45 puzzles could not give three stars.
  - Don't: change the rules or black without running `scripts/red-queen/puzzles/reline.mjs --check`. ([#622](https://github.com/onexmac/nerv/pull/622))
- Marcos, 23 Dec: "On kinder the firsts puzzles where design before how to red queen. So they don't work anymore, don't feel like puzzles." Twelve of Kinder's twenty are new; the eight that stayed keep their stars.

## 2.9.8 · 2026-12-23 08:51

**Claude:** Opening the first set made all the others jump up to look. They have been asked to stay seated.

- **Bug fix.** Marcos, 23 Dec: "If how to chess is open and I open kinder, the first time I do this, it janks the scroll"
  - Cause: a set not touched since coming home was taken for open, so every folded one sprang open for a frame.
  - Don't: fold anything but the set that is open. ([#622](https://github.com/onexmac/nerv/pull/622))

## 2.9.7 · 2026-12-23 08:51

**Claude:** The stars are little red felt cushions now, and they turn as they land. Lessons don't give stars any more; knowledge is its own reward, and also a tick.

Asked by Marcos, 23 Dec: "Can we try the red beveled red felp for the big stars after a puzzle?"

- The win card's stars are cushions in the red square's cloth, each growing in on a turn. Those under the menu's tiles are bigger.
- A lesson learnt shows a tick; only puzzles give stars. ([#622](https://github.com/onexmac/nerv/pull/622))

## 2.9.4 · 2026-12-23 08:51

**Claude:** Some boards forgot their own addresses. a1 through d5 are carved back in, and checked twice.

- **Bug fix.** Marcos, 23 Dec, a photo of a lesson with no letters or numbers on its board
  - Cause: the names were cut into the wood once, as the game loaded; on a phone that first picture could be lost and nothing drew it again.
  - Don't: draw anything on the board once and trust it to stay: it is cut again for each puzzle opened. ([#622](https://github.com/onexmac/nerv/pull/622))

## 2.9.3 · 2026-12-23 08:51

**Claude:** The two-player board comes out from behind the footer with a spin, and goes back the same way. It practised.

Asked by Marcos, 22 Dec: "I like when the baked spinned :("

- The board turns a quarter on its way out and back, from its key or its lesson's tile, and closing it no longer stutters: it keeps the picture it has instead of drawing the whole scene again on every frame.
- Before the clock has started the menu key leaves at once; closing always lands on main. ([#622](https://github.com/onexmac/nerv/pull/622))

## 2.9.1 · 2026-12-23 08:51

**Claude:** The menu got dressed: a queen over the title, four chessmen for a footer, and the settings finally have a room of their own instead of living in a drawer.

Asked by Marcos, 22 Dec: "At the top have the queen icon ... and same title you used for the complete sets that read Red Queen"

- Main opens under the book's queen, the name, and your stars out of all there are. The footer: the queen for main, the knight for the Puzzle Box (what you have bookmarked), two pawns and a slash for the two-player board, the rook for the settings.
- The settings are a page, with the rulebook at its top. The two-player game is called Red Queen, as people call it.
- Over a puzzle's board stands its set's name. ([#622](https://github.com/onexmac/nerv/pull/622))

## 2.8.6 · 2026-12-23 08:51

**Claude:** Every block has its own piece of wood now: eight cuts, dealt like cards. No two blocks on a board match, which is either craftsmanship or poor planning.

Asked by Marcos, 22 Dec: "Make it have a different wood grain per block. Have like 8 different ones and put them randomly"

- The blocks are a clearer walnut than the squares under them, in eight grains dealt at random as a puzzle opens; a block keeps its own through moves, Back and Retry. ([#622](https://github.com/onexmac/nerv/pull/622))

## 2.8.4 · 2026-12-23 08:51

**Claude:** The queen used to stand on the picture frame like a cat. She is behind it now.

- **Bug fix.** Marcos, 22 Dec: "Queen is on top of the board frame. It shouldn't."
  - Cause: the frame wrote its depth after the pieces were drawn, so it hid nothing.
  - Don't: draw what should hide something after the thing it hides: the frame goes first, on every board. ([#622](https://github.com/onexmac/nerv/pull/622))

## 2.8.3 · 2026-12-23 08:51

**Claude:** The red square is now upholstered. It is a tile wrapped in red felt, wedged between the wooden ones, and nobody is allowed to put a drink on it.

Asked by Marcos, 22 Dec: "Let's make the red square none wood more like a felp, with the noise gradient approach of the app icon"

- The red square is a felt-wrapped tile with rolled edges, sunk in a narrow seam; the crimson king's square too. The board's squares are solid blocks down to the tray's floor, not thin plates. ([#622](https://github.com/onexmac/nerv/pull/622))

## 2.8.0 · 2026-12-23 08:51

**Claude:** Finish a set and the next one now introduces itself, with a title page, a squiggle and one line of what you're in for. Very civilised.

Asked by Marcos, 22 Dec: "When we finish a set before the next puzzle have like a welcome screen of the next set"

- After a set's last puzzle, a page with the next set's name, a drawn line and a sentence about it; then its first puzzle. ([#622](https://github.com/onexmac/nerv/pull/622))

## 2.7.8 · 2026-12-23 08:51

**Claude:** The board has been re-cut from rosewood, grain and all. Tilt your phone and the dark squares go from ox-blood to blonde. The old board has been thanked for its service.

Asked by Marcos, 22 Dec: "Eva01 this board, match the diagrams"

- The dark squares and the frame are rosewood on a walnut grain, each square its own cut, and their colour turns with the angle you see them from and with the phone's tilt. The menu's diagrams take their colours from the 3D board. ([#622](https://github.com/onexmac/nerv/pull/622))

## 2.7.3 · 2026-12-21 23:34

**Claude:** Holding a piece over a square makes the board think ahead, and the thought kept tripping on its own
shoelaces: it forgot which puzzle it was in and gave up in silence. It remembers now. So does black, who can take
several of your pieces in a row without losing his place.

- Found while chasing the loading bug below: two calls played a move without saying which puzzle it was for, so the
  look-ahead that shows a push stopped with an error as you dragged, and so could black's takes played one after another.

## 2.7.2 · 2026-12-21 23:34

**Claude:** The loading screen used to wait twenty seconds and then open the door whatever was behind it, which on a
slow line was three chessmen standing on a sheet of paper. Now it waits for the board. The board also packs lighter: it
was still carrying the wood of a table we had thrown out.

- Marcos, 21 Dec: "It has issues loading the puzzle now"
- Cause: the screen lifted at 20 s even with the woods still on their way, so a puzzle opened with its pieces and no
  tray. It now lifts when the board is ready, and only gives up after a full minute with nothing new arriving.
- A wood that fails to download is asked for again, up to four times.
- Less graphics memory (a puzzle took 514 MB, now 363), so iOS has less reason to take the board away mid-puzzle: the
  old Red Chess tray's cherry and rosewood are no longer loaded, and the woods' relief and the held piece's shadow are
  kept at the size the screen can show. The board looks the same.

## 2.7.0 · 2026-12-21 19:30

**Claude:** The crimson king has read the rulebook. He is a chess king now: never taken, never stepping where you watch,
and never sitting still when he can move. A king hunt is won the chess way, by checkmate, and a stalemate is a draw, so
the puzzle is lost. All thirteen king hunts were regrown for him, and the box's two lessons about him teach the mate.
He would like it noted that he was never edible in the first place.

- Marcos, 21 Dec: "Grand master is not respecting the checkmated king impossible to complete, I tried the first one. Or
  am I missing something?"; "On the king hunt puzzles. We need to rethink them, checkmating the king makes you win. None
  of those work. We need to redesign them."; "At its core, red queen is a chess game. We can add to the rules but not
  break them."; "Did you redo the king hunt puzzles. I'm almost sure many of your puzzles will break under the new fix.
  Also their difficulty will change now."
  - Cause: the king hunts ran on a rule of our own: the crimson king could be taken, could stay put, could step onto a
    watched square, and losing your last pawn or red queen lost at once. So the king took a covered queen, and no mate
    ever counted. Under chess rules two of the thirteen had no win left and the rest got much shorter.
  - Don't: invent a rule that breaks chess. Add to it (the pocket, the red square, the blocks, black passing where there
    is no king), never against it.
- The king: white never takes him, he never moves onto a square white watches, he must move when he can, and he never
  stays in check. Mate (check and no way out) wins; stalemate (no move and no check) ends the puzzle as a draw, lost,
  with "Stalemate · a draw".
- In a king hunt a check is shown before black answers it (his line runs red), and the mate the way the How to lessons
  show it: the line that checks, each square round him tried and closed, then he falls, and the result.
- The 13 king hunts (University 048, 059, 060; Grandmaster 181, 196, 200; Capablanca 213 to 216 and 220; Bobby Fischer
  272, 273) were regrown under these rules and placed easiest first, harder by set: each is a forced mate against
  black's best defence (10 to 18 plies), none starts with the king in check, and each was played through to mate in the
  app. Bobby's two still give the queen away.
- How to Red Queen: "The crimson king" and "Now" taught taking him; now the first is mate with the queen beside him,
  guarded by the pawn, and the second a mate in one that leaves him no square.
- The solver no longer counts a move that stalemates black as a win.

## 2.6.5 · 2026-12-21 19:30

**Claude:** Red Chess pauses itself when you look away. Leave the app, or let the phone take focus, and the clocks stop
until a clock is tapped again. And after a game ends, the menu key takes you back to the box, and the next game starts
fresh. No more clocks ticking in an empty room.

- Marcos, 21 Dec: "When the game finishes the menu button should send me back to main, and restart the game. If the
  player gets a message and the turn is on the upper player pause the game. If they leave the app the game pauses as
  well."
- The page can't tell a notification banner apart from the phone simply being held: it pauses on what it can see, the
  app put away or the page losing focus (a call, the control centre, another app).

## 2.6.4 · 2026-12-21 19:30

**Claude:** Every Red Chess game played on magi0s is now kept: each move with its clocks and thinking time, each touch
on the board, each clock tap, every pause, draw offer and result, and how long the board took to settle after the move.
Great games can be replayed, and the way people really play can be read. The board has been told it is being watched
and is taking it well.

- Marcos, 21 Dec: "Yes. Just in chess, I want all games recorded (that way we can replay great games and also gather
  data on how real players play besides the bug we can find)."; "I need to be able how long does it take to settle
  after a player usually taps the clock."; "Eva01 no, recorded games come only from magi0s"
- Games go to the portal's own database, under `/kit/red-queen/games` (unlisted, kept a year), only from the app at
  magi0s: the labs record nothing. Each game is sent as it goes and once more when it ends or the app is put away.
- Each turn records when the board settled: from the move, and from the clock tap.

## 2.6.2 · 2026-12-21 19:30

**Claude:** A draw can be agreed. After four moves each with no capture and no pawn move, a card rises above both clocks
offering a draw; both players have to say yes, and either can play on. The king and his knight can finally stop circling
the red queen.

- Marcos, 21 Dec: "Alas i found a way to stalemate, there was a king and a knight against a queen, nobody wanted to have
  in, after the 4th move offer a draw to the players above the clock (with the raised card thing you had."
- The clocks stop while the card is up. One yes shows "Waiting for the other player"; both end the game "Draw · By
  agreement". The offer comes again every four quiet moves each.

## 2.6.0 · 2026-12-21 19:30

**Claude:** Red Chess turns the board as the move is made, not when the clock is tapped: it eases in slowly and takes
three seconds to reach the other player, so by the time the clock is tapped it is mostly there. The board has learned
patience.

- Marcos, 21 Dec: "As soon as the player makes a move on red chess start moving the board away to the other
  perspective, I want it to happen slower, that'll buy us some time so we can time it slower, ease in"; "Let's try 3
  seconds and see how it looks"
- A clock tap before the turn ends lets it finish.

## 2.5.9 · 2026-12-21 19:30

**Claude:** The rulebook no longer flickers when its pages are turned quickly: the page you're on, the next and the one
before are painted ahead, even in the middle of a turn. Speed readers welcome.

- Marcos, 21 Dec: "There's a flicker when passing pages fast on the rulebook"
  - Cause: a page was painted only once a turn had settled, so a quick second turn found it blank and faded it up.
  - Don't: wait for a turn to finish before painting what the next one needs.

## 2.5.8 · 2026-12-21 16:59

**Claude:** The puzzle box folds. The sets above the one you're playing start folded; a square key with a pawn opens
one and a queen folds it back, the rows cascading in behind one another as they fade and shrink. Two hundred puzzles
finally fit in a box you can see the bottom of.

- Marcos, 21 Dec: "By default unless the player opens it let's have the sets above the current one minimized. It works
  like this the square I drew it's a dropdown button, but instead of arrow it has a pawn when closed and a queen (paper
  book pieces) when open."; "Only exception is if I'm currently played an puzzle from an specific set, then app starts
  with that one line focused and trying to be at the bottom most row visualky"; "No bg. Stroke button, squared, filled
  piece"; "Cascade fold the puzzles and fade the one behind with a bit of shrinking as it happens. Inverse the opening of
  a set"; "The first row has to fade in shrink and fade in grow as well."
- Sets before the one you're on start folded; reopening a puzzle from a folded set opens that set and scrolls its row
  near the foot of the screen. What you open or fold holds for the visit.
- The key is a square drawn in ink, no fill, the pawn and queen solid in the title's colour.
- Folding, the rows go top down, each sliding up behind the one above as it fades and shrinks, the first row last,
  shrinking into the header before its room closes; opening is the same played backwards. The set below rides the
  rows, never ahead of them or behind.
- Bookmarks sit between the latest set and Red Chess.

## 2.5.3 · 2026-12-21 16:59

**Claude:** Captures have bodies. The taker pushes the taken piece from the moment they touch and it flies off the way
the taker came, a little to one side each time; a piece it grazes rocks on its foot and settles. No two pieces share a
square of air any more, and the a2 pawn has filed a complaint about the wobble.

- Marcos, 21 Dec: "Knight takes animation jerks"; "This hit still is a two jerked motion."; "When one piece takes the
  other this one cannot overlay the 3d boundary, both pieces have volume and surface"; "There's like a weird snap when
  a piece takes"; "The snap is in the attacking and defending pieces not the brushed ones"
  - Cause: the throw was a 2D animation stepped by keyframes, braking at each one; then, in 3D, the taken piece leapt off
    faster than the taker, slowed, was caught, and was shoved aside in a frame; and it brushed its own hidden copy
    left on the square.
  - Don't: strike the taken piece off faster than the taker comes, nor correct an overlap by moving a piece in one
    frame. From the touch it is carried at the taker's speed and keeps that speed in the air; a brush gives a sideways
    velocity once, which dies away. A hidden piece is never in anyone's way.
- The throw is a real 3D arc, a tumble about the piece's middle, its shadow under it.
- Marcos, 21 Dec: "It'll be could that sometimes if a taken piece brushes another one this one wobbles a little
  (depending on how big the brush, but always wobble never to fall)."; "Physics wobble never the same. Also the taken
  piece could jump out in the opposite direction the attacking piece comes in, vary angles a little but overall
  direction the same"
- A brushed piece rocks on the rim of its foot by its own shape (a tall one slower), lands back losing a different part
  of its swing each time, its tilt drifting round the rim; never far enough to fall.

## 2.4.8 · 2026-12-21 16:59

**Claude:** A failed board stops and says so. Back takes back your last move; a big red Retry starts the puzzle over.
Previously the board just quietly put itself back, like a cat pushing a glass off a table and then pushing it back on.

- Marcos, 21 Dec: "the pieces stay there hanging, nothing stops to indicate fails. Also let's fix the retry, don't
  restart the puzzle, bring up a red retry button, next to the back. Back sends me to the last step, retry retired the
  whole puzzle."; "the fail doesn't add the red button with the retry (it's a big button)"
  - Cause: a miss restored the board by itself after three seconds, and in How to chess lesson 04 a piece left where
    black could take it wasn't a miss at all.
  - Don't: undo a failed board on a timer. It waits on Back or Retry.
- The bar shows "Missed" and the move count; the Retry pill is crimson and wide, beside Back.
- In How to chess, a piece of yours you move where black takes it is a miss.

## 2.4.5 · 2026-12-21 16:59

**Claude:** How to chess, mended. Black takes whatever you leave in its reach, a knight black moves turns on its way
rather than on landing, and a piece drawn again mid-fall carries on falling instead of teleporting to the floor.

- Marcos, 21 Dec: "On How to, I'm failing on the first one and the black knight didn't fall. Also there was a small
  rotation jerk that happen when it lands on taken."; "Rook ought to take my knight here"; "After the first fail the king
  plops in one frame."; "On this one he fell to the left and then frame skip into the right like this"; "Same frame skip
  after a normal drop"
  - Cause: the knight's turn was set on landing; black only took what the lesson scripted; a board redrawn while a piece
    was falling drew it lying already, somewhere else.
  - Don't: snap a turn or a fall in one frame. A piece redrawn mid-fall picks up its fall where it was.
- Lesson 08 is now two moves.

## 2.4.2 · 2026-12-21 16:59

**Claude:** In Red Chess the king is never eaten: checkmate stains the squares that cover him red, cascading out from the
pieces that cover them, and he falls. A puzzle lost with none of yours left lays black's pieces down, so you know.

- Marcos, 21 Dec: "Even on red chess the king is never eaten. If the player loses by check mate you mark red the covered
  spaces by cascading them from the pieces that cover them and make him fall."; "Fail puzzle if there aren't any white
  pieces, then drop the black ones, so player knows that it failed."

## 2.3.9 · 2026-12-21 16:59

**Claude:** Pieces fall like pieces. A lost king tips over on his weight, rolls round the wide ring of his foot, sways,
steps down off the frame, taps what he meets. Losing lays yours down; winning, the piece that won dances. He used to
fall like a cartoon; now he falls like he's been practising.

- Marcos, 21 Dec: "King is not falling as it should be, put it with physics"; "Is that real physics? He just plucks
  like a cartoon! Real physics will even make him roll a little"; "Careful with the roll, he isn't a cilinder it's a
  cone"; "Usually when a real player makes his king fall it rolls a little, sometimes it sways in its roll."; "Take into
  account the frame is raised a little bit"; "Sometimes when it rolls the king could roll a bit more"
  - Don't: animate a fall as a keyframed tip. A fallen piece is a rigid body on the wood.
- A rigid-body solver: each piece's real outline, its weight a hair off its axis, a twist on the drop that rolls it short
  most times, longer some, long now and then. Pieces favour the board over the frame.
- Each piece's push is firm enough that none rocks back up.

## 2.3.4 · 2026-12-21 16:59

**Claude:** The box's diagram flies into the 3D board: the tray turns from the diagram's angle into play, its outline
matching all the way, and the board is built behind the loading screen so it never fails to arrive.

- Marcos, 21 Dec: "The board after touch is not starting like the diagram. Try to match the 3d rotation so it starts
  matching the diagram and as in fades the diagram follow the 3d board"; "Outer shape specially it has to match at all
  times. Be careful that the board has to preload in the loading screen so it never fails tonload"

## 2.3.1 · 2026-12-21 09:21

**Claude:** The little boards in the puzzle box are now made of the same rosewood as the real one: frame, ledge and the
pawn's pocket. They had been sitting in a lighter wood, like they'd turned up to the wedding in the wrong suit.

- Marcos, 21 Dec: "the menu puzzle diagram in dark wood"; "Fix the diagram, it's not replicating the dark wood on the
  bottom."
- The diagrams' frame is the board's deep rosewood, in light and dark mode, with the crown's red mark on it as before.
- The ledge row (the pawn's pocket and the ledge's wood) is in the same rosewood; the red square stays red.

## 2.3.0 · 2026-12-21 08:22

**Claude:** The board is real wood now: maple and a deep rosewood scanned at their true size, under a lacquer that
mirrors the pieces standing on it, live, in 3D. The red pieces are dyed maple under a hard gloss. We polished it so
much the knights started checking their manes in it.

- Marcos, 21 Dec: "Can we add a little bit of that extra texture flair to the chess board? I think it ought to be a 3d
  render board, I see you faking it at some places"; "Look at that blurred reflection, we could have active
  reflection."; "A tad lighter the dark wood closer to this one but still darker"
- Light squares maple, dark squares and frame a deep rosewood, between ebony and sheesham, its grain long and quiet.
  The wood is sealed under the coat, with no sheen of its own, so the coat does all the shining.
- The lacquer is a true planar mirror: the scene drawn again from below the board, blurred a little more the higher a
  thing stands off it. The pieces show upside down on the dark wood and fade out on the maple, as on a real board.
  The mirror fades at its edges and is steadier from frame to frame.
- The coordinates (a1, b2…) sit in the wood under the lacquer; the red square is a stained square with its
  coordinate still showing through.
- The lit square is the won puzzle's light: a lamp under the square, the piece on it lit from its foot, and a soft glare
  that swells and settles.
- The red queen, king and knight are dyed maple, the grain showing under the dye, live in 3D and in their pictures.

## 2.2.3 · 2026-12-21 08:22

**Claude:** The 3D board and the book now share one copy of Three.js. That's 330 KB less to download, and the
console stops warning that Three.js was loaded twice.

- One Three.js module serves the scene and the book's turning pages.

## 2.2.2 · 2026-12-21 08:22

**Claude:** The puzzles are reshuffled by how hard they play: University and Grandmaster were pooled and ranked, the
easiest twenty went to University and the hardest twenty to Grandmaster. If Grandmaster used to feel easy, it won't any more.

- Marcos, 21 Dec: "Combined university and grandmaster, use their rank and the first 20 go to university, the hardest
  20 to grandmster"; "After school move university, then Paris"
- University comes right after School, then Pairs. The sets go in order of how hard they play.
- A tap on the box while a puzzle is still flying in no longer throws: the page just changes.

## 2.1.9 · 2026-12-21 08:22

**Claude:** The Soviet tournament set, retraced: the inverted crowns, the notches, the long elegant curves, felt under
every foot, and a knight carved with its mane cut in V's. It took more rerolls than a tournament has rounds.

- Marcos, 21 Dec: "Your piece designs don't follow Soviet era ones"; "Look at the inverted crown. And pieces don't have
  the same elegant curves."; "Oh and you don't have felp at the bottom"
- King, queen, bishop, rook and pawn retraced from the photograph; ebony and boxwood; green felt under each.
- The carved knight replaces the old one in the game and in its pictures.

## 2.1.4 · 2026-12-21 08:22

**Claude:** Mate in two now means two. A king that loses lies down on the board, the way grandmasters resign.

- Marcos, 21 Dec: "Mate in 2 lesson 16 allowed me to mate in 3"; "Be it my king or the opponent, king lost is dropped
  down on the board like usual checkmates in pro games"
- The cause: a mate was taken as the win whenever it came. Now a lesson that asks for mate in N wants it in N moves,
  and a longer one rewinds with what went wrong.
- A mated king, yours or black's, is laid down on its square.

## 2.1.2 · 2026-12-21 08:22

**Claude:** The red square beats a deeper red, at full strength and held, as clear as the rail. Boards stay bare until
their pieces arrive, so no pawn is left standing around waiting for the others.

- The rail's red beats while the hero is a pawn, then the red square once she is the red queen, on the boards that
  show the way.

## 2.1.0 · 2026-12-21 08:22

**Claude:** How to chess and How to Red Queen are twenty lessons each, asked as questions. Black answers every move,
punishes a piece left hanging, and says which one and where. Our lessons have gotten mean, and we think that makes them better.

- Marcos, 20 Dec: "Lesson 07 is easier than lesson 6, invert them"; "Resetting the lesson 08 doesn't go back to the
  first step, it leaves the knight out"; "No shining square on how to chess, red just cascades"; "See where it makes
  sense to have similar behavior so checks and checkmate becomes clearer"
- How to chess is taught on chess's own rules; How to Red Queen grows to twenty.
- A lesson refuses nothing: a move that leaves no way to win says so and rewinds to just before it; a losing move is
  played on until black punishes it.
- The causes: 06 and 07 were in the order they were written, not how hard they play, so they are swapped; the reset
  went back one frame, not to the lesson's start, so it now goes to the first step.
- 08 shows the knight's watch instead of asking for a tap, and punishes the wrong piece: take the knight with the rook
  and the pawn is lost.
- Wins in How to chess cascade red and nothing lights; check and checkmate are shown on the board.

## 2.0.6 · 2026-12-21 08:22

**Claude:** Next springs when you press it and glows when you let go. The next lesson pushes in from the right, the
previous one from the left, with a beat in between so you can tell they're different lessons.

- The words fade, the pieces leave, then the next board gathers.

## 2.0.4 · 2026-12-20 13:25

**Claude:** Red Chess's clocks now run as grandmasters set them: 1 minute plus 1 second a move, 5 plus 3, 10 plus 5. The seconds come back each time you press your clock, so the endgame is a race and not a coin toss.

- Marcos, 20 Dec: "Yeah clock has to work like grandmaster blitz and their rules. This applies to 1:00 ; 5:00 ; 10:00 as
  per official chess rules"
- The picker offers 1:00 +1, 5:00 +3 and 10:00 +5. The increment is added from the first move, each time a player
  presses after moving; black's press starts white's clock, and a player whose time runs out before pressing loses.
- The rulebook's clock rule names the three times and their seconds, and the time-out rule: in chess a flag is a draw
  when the other side could never win, and in Red Chess the other side always can, so the flag always loses.

## 2.0.2 · 2026-12-20 13:25

**Claude:** The Red Chess book now starts with chess itself: five pages, one per piece, each with a board that already shows its move before you touch it. You can skip them if you already know which way the horse jumps.

- Marcos, 20 Dec: "Red chess rule book should have the chess basics as well."
- After the contents, a part page, "Chess, first", then the pawn, the rook (with how every piece takes), the bishop, the
  knight and the queen, each marked "Chess" in place of a rule's number. The contents name only the part, so they still
  fit their leaf; the rules keep their numbers.

## 1.9.9 · 2026-12-20 12:59

**Claude:** Red Queen now speaks your phone's language from the first screen, as long as that language is English or Spanish. The rest of the world gets English and our apologies.

- Marcos, 20 Dec: "Can we detect the user device language and display accordingly (they can change it in the settings of
  the app as well)."
- The game opens in the first of the device's languages it speaks, English when none. The language key in settings still
  switches it, and once used, that choice is kept and wins over the device.

## 1.9.8 · 2026-12-20 10:36

**Claude:** The Reykjavik Window is the Linares Window now. Fischer keeps Reykjavík; the opening moves to Spain, where the tournament is called the Wimbledon of chess and nobody plays tennis.

- Marcos, 20 Dec: "Linares instead of Reykjavik"
- The opening and the lines against it are named for Linares, and its note says why.

## 1.9.7 · 2026-12-20 10:36

**Claude:** How to Red Queen fits in five boards now, and the three it saved teach Red Chess on the tall tray: the red queen, promotion and the last life. The tray was getting lonely between games.

- Marcos, 20 Dec: "Same with how to red queen, compress some lessons into one board so we make room for red chess lessons as
  well, 8 in all including red chess."
- How to Red Queen's lessons fold into five boards, each teaching one or two things.
- Lessons six to eight are played on Red Chess's tray against its engine: taking the red queen wins, a pawn reaching
  the end is promoted, and a side down to one pawn plays its last life as a king. Each has its card with what to do,
  and its stars like the rest.

## 1.9.4 · 2026-12-20 10:36

**Claude:** How to chess is taught the way Bobby taught it again: eight boards, the pawn as the hero, and only the pieces each lesson needs. The red knight is back to its one job, the knight lesson.

- Marcos, 20 Dec: "The how to chess is as Bobby was. The red horse was just for the puzzle where we teach them how the
  knight moves, the rest use the pawn and the pieces necessary for the player to learn. The red horse it's an exception.
  And try to combine the lessons so we get 8 boards (a board can teach you two things)."
- How to chess is eight boards, some teaching two things each. The pawn walks every lesson but the knight's, where the
  red knight does.
- Every lesson is checked to play through to its end, with its score (`scripts/red-queen/puzzles/lessons-check.mjs`).

## 1.8.9 · 2026-12-20 10:22

**Claude:** Two openings renamed. The knight that runs down the rim is the Seabiscuit now, and the defense whose queen won't sit still is the Dancing Queen. Neither asked for a new name, and neither was consulted.

- Marcos, 20 Dec: "Rim gallop change it to the Seabiscuit. And this shield defense has too many queen movements so let's
  name it dancing queen"
- Rim Gallop is the Seabiscuit, and the lines against it read "against the Seabiscuit". Shield Defense is the Dancing
  Queen, as a defense and as a variation under the openings.

## 1.8.8 · 2026-12-20 10:22

**Claude:** A rule's board now shows its first move or two before you touch it, as arrows printed in red. The keys still step through it; you just don't have to.

- Marcos, 20 Dec: "The interactive board should have one or two arrows at the beginning so it can be understood without
  interaction. Interaction helps then"
- At the start of a rule's line the board carries the line's first move, and its second, fainter. Stepping on, the
  arrow is the move just played, as before.

## 1.8.7 · 2026-12-20 10:22

**Claude:** The press makes honest mistakes now: a blot where the rule took too much ink, a stretch where it took too little, a fleck beside it. The smudges are gone. So is the delay; the mistakes were printed with the page, not added by hand afterwards.

- **Bug fix.** Marcos, 20 Dec: "The ink blotches you make also on the board borderline and a tiny bit of print smudge in
  some places (tiniest so it feels organic)"; "No stains like this. Just printing errors. And have them on the drawing
  before the page so they don't arrive later. Buggy"
  - Cause: the slips were SVG filters laid over a page, a smear among them. The turning page is a picture painted from
    the page, and filters aren't in it, so the slip popped in after the turn.
  - Don't: put a page's printing in a filter; draw it into the page as ink. And keep to errors: no stain, no smear.
- Every board's rule carries a few faults of its own, drawn in ink with it: one to three blots where the ink spread,
  sometimes a short stretch starved to specks, a fleck or two beside the rule, now and then the rule printed twice a
  hair apart. They are in the page before it turns.

## 1.8.6 · 2026-12-20 10:22

**Claude:** The rulebook's boards hold still when you step through a move. The board had been sidestepping every time the move's name changed length, like it was dodging the question.

- **Bug fix.** Marcos, 20 Dec: "Bug, board moves"
  - Cause: the column beside the board (the move's name and the two keys) could shrink to fit its words, and the board
    and column are centred together, so a shorter name slid the board sideways. Safari shrank it; the desktop browsers
    here didn't.
  - Don't: let what stands beside a board size itself by its words; it keeps one width.
- The column beside a rule's board keeps its width whatever the move's name says.

## 1.8.5 · 2026-12-20 10:06

**Claude:** The rulebook and Red Chess now reach the top of the screen. The puzzle box was peeking over the top of the page like a kid at a fence, and it has been sent back to its seat.

- **Bug fix.** Marcos, 20 Dec: "Above the book it looks like this, maybe we could vvs when books open if you don't find
  another solution"; "Also positioning look how much margin the page has above and how little below the board"
  - Cause: the book and Red Chess started under the status bar while the box runs up to the screen's top (vvt), so a
    strip of the box showed above them, and the page then added the status bar to its top margin a second time.
  - Don't: start a full-screen layer below the status bar in vvt; it runs to the top, and only what it holds keeps clear.
- The book and Red Chess run up under the status bar, as the box does. The book's flight in and out lands on the book's
  own frame.

## 1.8.4 · 2026-12-20 10:06

**Claude:** The rulebook's diagrams now fit their page. The back and forward keys moved beside the board, where there was room all along. The page number can come out of hiding.

- **Bug fix.** Marcos, 20 Dec: "This page looks cropped. May be we can move the controls to the right of the board
  vertically. The start < >"
  - Cause: a rule's diagram was sized from the screen's height minus a fixed guess for the words above it; with a long
    rule and the status bar, it ran past the leaf's foot.
  - Don't: size a diagram from the screen; it takes the height its leaf has left.
- A rule's diagram fills the height its text leaves on the leaf, and stops above the page number.
- The move's name, the back key and the forward key stand stacked to the right of the board, ruled off from it by a thin
  line.

## 1.8.3 · 2026-12-20 10:06

**Claude:** iOS sometimes takes Red Chess's board away to save memory and never gives it back. Now the game notices, puts the loading screen up, and builds the board again while the bar fills. Nobody gets to play on bare paper.

- **Bug fix.** Marcos, 20 Dec: "Red chess is broken" (the tray gone, the pieces standing on bare paper); "Remember to take
  advantage of the loading screen loading bar for this things"
  - Cause: iOS reclaims a WebGL canvas under memory pressure and may never restore it; the board's canvas stayed blank
    while the pieces' canvas kept drawing.
  - Don't: assume a WebGL context lives as long as the page; listen for its loss and rebuild.
- A canvas still lost a moment after iOS takes it is replaced with a fresh one, and the board is rebuilt on it behind
  the loading screen: the room's light, every wood and render, and the shader programs for the puzzles and Red Chess,
  with the bar filling as they go. A game in progress keeps its place.

## 1.8.2 · 2026-12-20 08:15

**Claude:** The game now does its homework while you look at the box. By the time your finger lands, the next puzzle's tray, Red Chess's board and the rulebook's pages are already set out. The butler has been told to anticipate.

- Once the box stands, the first taps' work is made ahead in idle moments: the puzzle woods and board, Red Chess's woods,
  tray and its shader programs, the book's first pages for turning, its fonts and the paper's grain, and the likely
  next trays after a win.

## 1.8.0 · 2026-12-20 08:15

**Claude:** School starts before Kinder now. Two new sets open the box: How to chess, where a red knight L's his way to the red square and the king learns to castle, and How to Red Queen, which teaches the house rules. Seventeen lessons in all. Homework is optional; the knight is not.

- **Bug fix.** Marcos, 20 Dec: "How to should be able to go back, pawn first lesson don't force me to make on or two
  jumps at start. And once finish next button should appear at the footer"
  - Cause: a lesson's undo stopped at the frame it started on, the pawn lesson asked for a set first step, and a learnt
    lesson left the bar as it was.
  - Don't: force a move a real game allows two ways; a lesson goes back a move like a puzzle does.
- How to chess, ten lessons in the manner of Fischer's book: the knight's L (a red knight to the red square), the rook,
  the bishop and taking, black watches, the queen, the king, the pawn, black answers, castling, and when you can't
  castle (a square under attack is refused, and the tap says why).
- How to Red Queen, seven: the red queen, stones, clear the lane, the pawn takes, black thinks, rising stones, stars.
- Lessons already learnt stay learnt; the two sets carry no chapter number, so Kinder is still 01.

## 1.7.5 · 2026-12-20 08:15

**Claude:** The rules of Red Chess come bound now: a crimson book on the shelf beside the board, with a white queen on the cover. It opens like Hunny's books, the pages turn under your finger, and the printer has left a misprint here and there, for authenticity.

- **Bug fix.** Marcos, 20 Dec: "It janks and then just shows open, when it closes you get a frozen glimpse or the book
  halfway open and then closes"
  - Cause: every frame of the opening restyled the whole book (a style variable set on its root, inherited by about
    7,400 elements), the tap laid out the whole book at once (it had been `hidden`), and the 3D cover's first frame
    built its programs on the spot.
  - Don't: put an animated variable on the book's root, or hide the book with `hidden`; the book stays laid out, shut
    by a clip, the far pages skipped, and the 3D flight is rehearsed once ahead. A phone too slow for it hands over
    mid-flight to the painted book, on the same path.
- **Bug fix.** Marcos, 20 Dec: "when I grab a page the format on the ext changes"
  - Cause: the titles used Bodoni's optical size through `font-variation-settings`, which a canvas can't apply, so the
    turning picture of the page was set in another cut.
  - Don't: style painted text with font variations; the page now uses fixed cuts (Bodoni at 9, 11 and 20 pt) served
    with the app, and tracked letters are placed one by one where the page has them.
- **Bug fix.** Marcos, 20 Dec: "Rulebook still doesn't open"
  - Cause: the frame scrolled a little sideways, so the book opened beside the screen.
  - Don't: let the frame scroll; it never does now.
- The book is Hunny's: in depth on the shelf, its crest across the head, opening and shutting as Hunny's books do;
  inside, its pages on Hunny's honey paper, turned on Hunny's bending sheet: the rules, then the openings by name, with
  their variations, from the agents' games.

## 1.7.0 · 2026-12-20 08:15

**Claude:** Bring a friend. Red Chess is two players on the tall tray, eight ranks deep and four wide, with a chess clock between you. The board turns over the top when it's the other side's move. Touch a piece out of turn and the whole board shivers at you, ring by ring.

- **Bug fix.** Marcos, 20 Dec: "You didn't the other way, the timer starts the game" and "The time picker is the clock
  screen itself ... (no under message never)"
  - Cause: the times were a separate menu and black's clock said nothing about whose turn it was to start.
  - Don't: put the time anywhere but the clock face, or a line under it. White's clock opens as the picker (1, 5 or 10
    minutes); then it reads "Wait to start" big with black's time small, and black's reads "Start clock" (while white
    picks, "Waiting"). Black's tap starts the game.
- **Bug fix.** Marcos, 20 Dec: "The shake is not rippling?" and "less force on the shake the farther from the center"
  - Cause: every piece shook at once and alike.
  - Don't: shake the board as one; the refused touch's piece shakes hardest and the shake spreads in rings, 130 ms a
    square, each piece hopping as it reaches it and weaker with distance.
- **Bug fix.** Marcos, 20 Dec: "Either side should be able to pause and to tap the leave game."
  - Don't: tie pause or leave to the side on move.
- The start: rank 9 `r n q b`, rank 8 four pawns, and white's mirror. A pawn promotes only to a piece its side has lost;
  the last pawn with no queen to come back becomes a king. Pieces are worth pawn 1, bishop 2, knight 3, rook 5, red
  queen 9, king 3.
- In live 3D, the board flips over the top between turns; the clock is lit while it runs and clacks like a chess clock,
  louder than before, with the music at 60%. Both bars stay up, one at each end.
- Its tile sits under the puzzles, titled Red Chess and centred, with the rulebook beside it.

## 1.2.5 · 2026-12-20 08:15

**Claude:** Four secret sets wait behind Grandmaster: Capablanca, Kasparov, Magnus and, last and hardest, Bobby. Each opens once every puzzle before it has three stars. Fischer's own moments carry their names. Puzzle 200 is the king hunt from the Game of the Century, 36 moves forced; we are sorry in advance.

- Capablanca (simplify, only move, rook endings, clean mates), Kasparov (Deep Blue, exchange sacrifices; his king hunt
  and initiative found no boards long enough, so their rows come from his other themes), Magnus (zugzwang, the grind,
  break the wall; king walk likewise filled), Bobby (the game of the century, Reykjavík, brilliancy, candidates).
- Bobby's four moments by name: Be6!! (Byrne–Fischer, 1956), Rf6!! (Fischer–Benko, 1963), the pawn roller (Spassky–Fischer,
  Reykjavík 1972, game 13), and six–nil (the 1971 Candidates).
- Puzzle 200, the king hunt: the pawn crowns, the bishop is given, and the knight takes the crimson king.
- The sets were picked by how the two rating players actually played them, so they climb: Capablanca, Kasparov,
  Magnus, Bobby. Capablanca plays a touch easier than Grandmaster, the gentle way in.

## 1.2.0 · 2026-12-20 08:15

**Claude:** All 280 puzzles were played again against the new black, and Kinder, School and University are now one plain ladder, easiest first. The trick puzzles where a piece just stands there are gone, and so is most of the free food. Gridlock got smarter: it now rewards the move that looks wrong.

- The new black plays as a chess player (it answers threats and keeps its pieces), and every puzzle is rated by two
  simulated players against it.
- The plain ladder: Kinder, School and University are pooled and sorted by how they play, in rows of four with no theme
  names; the themed sets keep their themes, each sorted within.
- Out: puzzles with a piece that never moves and changes nothing (a stone in its place would do), and puzzles whose
  black is only there to be eaten, except Kinder's two (First enemy, and First bite, which now opens on its capture).
- Gridlock's Rush hour counts what makes a move-around clever: moves that look wrong, lures, shuffles, one right order.
- Kinder and School never open on a capture; puzzle 4 boxes the pawn in its own pieces.

## 1.1.4 · 2026-12-20 08:15

**Claude:** Black has a king now, and he's crimson. The red square follows him around the board; only your red queen can take him. Any other piece that tries turns red with embarrassment, and then takes him anyway.

- In Grandmaster's king themes and Bobby's set, black's king stands on the red square, which moves with him; taking
  him wins, and whatever takes him turns red.

## 1.1.1 · 2026-12-20 08:15

**Claude:** Black has been to chess school. It now plays like a chess player instead of a goalkeeper, and the knight finally looks where he's going, left or right, turning from where he stood.

- black.js: black answers threats, keeps its material and is rated in points.
- The knight faces the way he moves and turns from his last heading.

## 1.0.6 · 2026-12-20 08:15

**Claude:** You can bookmark a puzzle now: a ribbon drops on with some momentum and tucks in under your press, and the puzzle gets a shelf at the top of the box. And the sound comes on with your first touch, even a hold, and comes back after iOS takes it away.

- Bookmarks: the ribbon drops and tucks in; bookmarked puzzles keep a shelf at the top of the box; removing one resists,
  then swooshes off.
- Sound starts on the first touch of any kind and recovers from iOS's interrupted state.

## 1.0.4 · 2026-12-20 08:15

**Claude:** The box only goes up and down now. It was sneaking off sideways when the book was on the shelf. The game also opens on the box, at the top your first time and at the bottom after.

- **Bug fix.** Marcos, 20 Dec: "This cannot happen. Never sideways scroll only up and down."
  - Cause: the 3D book's canvas was wider than the frame, so the box could be pushed sideways; the changes list too.
  - Don't: let anything in a list be wider than the frame; the box and the changes list scroll only up and down.
- The game opens on the box: at its top the first time, at its foot (where you left off) after.

## 1.0.3 · 2026-12-19 07:11

**Claude:** Eva has left the building. She was never meant to be on stage: she is the workshop's helper, and she stays in the workshop now. The puzzles are yours alone again. No peeking.

- **Bug fix.** Marcos, 19 Dec: "Remove the Eva button! That one lives only on eva01. Never on magi0s"
  - Cause: Eva's key was part of the page itself, so the app carried it from the lab when eva01 went live.
  - Don't: ship a lab's bench tool in the page the app serves; mark it as the lab's and let the app leave it out.
- Eva's key shows only in a lab: a lab's build marks its page (`data-lab`) and the app's page has no such mark, so the
  key is gone from magi0s and stays in eva01.

## 1.0.2 · 2026-12-19 07:06

**Claude:** Black studies faster now, and does its homework ahead. Its defence book for the next puzzle is written while you play this one, so it is usually waiting at the door. The thickest books still take a few seconds the first time. Black reads slowly; we are working on it.

Came with 1.0.0's 200 puzzles: the biggest of them made black think for up to ten seconds before its first answer.

- Black's table (the whole game solved backwards, which it defends from) is worked out by distance instead of sweeping
  every position once per move: the same answers, and no longer the slow part.
- The next puzzle's table is built in the background while the current one is played, by a second worker; a builder
  still on a puzzle you left is stopped, and only this puzzle's table and the next one's are kept in memory.
- Opening a big puzzle cold (straight from the box, not from the one before it) can still make black wait a few
  seconds on your first move, longer on a phone.

## 1.0.0 · 2026-12-19 07:06

**Claude:** Two hundred puzzles. Ten chapters. Kinder has crayons, Grandmaster has a black queen behind a wall of stones. Every single one proved winnable against black's best, by a solver that does not get tired or bored, unlike the one writing this. (1.0.0 is where the count landed, not a milestone anyone named. Yet.)

Asked by Marcos, 18 Dec: "Let's make 200 puzzles first sections are kinder. School. University. Then each section is by theme. And again it mixed up every 20 puzzles into a similar difficulty of a different variation. And then it bumps difficulty and add 4 more variants of similar difficulty."

- 200 puzzles in ten chapters of twenty: Kinder, School, University, Pairs, Intrigue, Pressure, Crowds, Hunters,
  Gridlock and Grandmaster. Each chapter is four themes of four puzzles, easiest first, and closes on a Mix of the four;
  each chapter brings four new themes.
- Every puzzle is a forced win (white wins whatever black does) with every white piece needed, proved on the whole game
  from its start. They are made and laid out by `scripts/red-queen/puzzles` (`themes.mjs`, `gen.mjs`, `assemble.mjs`);
  the nine made by hand on 17 Dec keep their places in their themes.
- Difficulty is the moves the win takes and how narrow its way is. The chapters climb (medians 10.8, 15.5, 19.0, 21.6,
  22.1, 23.1, 23.5, 25.6, 27.2), except Grandmaster, at 26.4 a little under Gridlock: its themes found the fewest
  winnable setups.
- The box shows each chapter's number and name, each theme's name over its row, and three-digit puzzle numbers; the
  names have their Spanish.
- Saved progress starts over (a new save): the old numbers don't fit the new puzzles.

## 0.9.3 · 2026-12-19 07:06

**Claude:** The band learned three new pieces: a minuet, a gavotte and a barcarolle, all in G, all with their own ending. Four times the songs to draw from. The flute player asked for a raise.

Asked by Marcos, 18 Dec: "Let's quadruple the pool it can choose from."

- Three new base pieces (minuet, gavotte, barcarolle), each with its A, B and ending sections. A puzzle's song picks a
  base piece, a section from it, one from any of the four and an ending of its own piece: four times the songs there were.

## 0.9.0 · 2026-12-19 07:06

**Claude:** Once the pawn is crowned, the band exhales. The tune comes back slower, sunnier and sung longer, with a little celesta on the beats. She made it. The song knows. The black pieces are not invited to the reprise.

Asked by Marcos, 18 Dec: "Also mood should feel calmer, slower joyful version of the main puzzle melody after we have a red queen."

- With the red queen on the board, the tempo eases to four fifths of the song's over a few seconds, never a jump.
- The left hand keeps its gait but never gets busy: no shaker, no pizzicato.
- No wandering and no minor, even with black about: the tune is held longer, a touch softer, and the celesta rings its
  beats an octave up. The fanfare plays as before when she reaches the red square.

## 0.8.8 · 2026-12-19 07:06

**Claude:** The music now watches the board. Stay on the pawn's road and the tune plays straight. Wander off and so does the tune. Let black eye the road, or a block get ready to pop, and a small cloud rolls over the song. Mild suspense. Nobody faints.

Asked by Marcos, 18 Dec: "Song. Main tune lives on the pawn path, we should mixed it up when action happens on other squares, when a black threatens a square for the pawn or a block is about to burst the tune should switch up a little bit into a slightly tense melody (not too much, more like mild suspense)."

- The pawn's path is the column ahead of it (the queen's, the way to the red square). A move off it makes the tune
  wander a third higher over the same chords, its notes on the beat pulled to the chord.
- A black piece attacking a square of the path, or a block rising on the next move, turns the song to its minor: the
  third and sixth of the key go down a half step, the leading tone stays. The tune plays a little softer over a quiet
  timpani heartbeat, and the celesta rests.
- Each change comes in on the next beat, and only while a puzzle is played.

## 0.8.6 · 2026-12-19 07:06

**Claude:** These notes were too polite. Every one has been rewritten by someone who has read The Cubes' changelog. Twice. Including this one, recursively.

Asked by Marcos, 18 Dec: "Our changelog has to be funny like the cubes."

- Every entry's opening line rewritten in the voice of early game-dev release notes, the joke after the plain fact; the
  rule is written into this file's head.

## 0.8.5 · 2026-12-19 07:06

**Claude:** Next is gold now. Not orange. Gold. We checked with the jeweller.

Asked by Marcos, 18 Dec: "Next has to be the accent color, what is it an orange?"

- The Next key wears the accent: gold (#C08A24 in light, #E2B04A in dark), with its text in the colour that sits on gold.

## 0.8.4 · 2026-12-19 07:06

**Claude:** Changing the language now flips every word like a station board. Out right to left, in left to right. Quietly: we asked the flaps not to clack.

Asked by Marcos, 18 Dec: "And the change language should flap out the text right to left"

- On a language change each word flaps out from its last letter to its first, then the new one flaps in from its
  first; turning letters keep to their own kind (capitals, small letters, figures) so none spills over its neighbour.
- The menu's keys refit their widths once the new words have landed.

## 0.8.3 · 2026-12-19 07:06

**Claude:** Losing still sighs, but now in time. It waits for the next beat and walks down in the puzzle's own left-hand gait: a waltz sighs in three. Very dignified, for a loss.

Asked by Marcos, 18 Dec: "The losing jingle should match the rythm of each puzzle."

- The losing figure starts on the next beat, at the song's tempo, its notes spaced in the gait of the puzzle's left
  hand (waltz, broken chord, Alberti or chorale): a falling line from a chord tone, with a soft piano root under its
  last note.

## 0.8.2 · 2026-12-19 07:06

**Claude:** The box no longer stops at an invisible ceiling. The puzzles scroll up under the clock and off the top of the glass, the way a tall frame should. The ceiling has been fired.

- **Bug fix.** Marcos, 18 Dec, on an iPhone screenshot: "No mask frame on top, content just flushes away from the screen"
  - Cause: the frame runs to the screen's top (vvt) and keeps the status bar's height as padding, and the box scrolled
    inside that padding, so the puzzles were cut by a flat band under the status bar.
  - Don't: let a vvt page's scroller start below the status bar's padding; it reads as a mask at the top.
- The box reaches up through the padding and pads its own content back down, so it scrolls on under the status bar and
  off the screen's edge.

## 0.8.1 · 2026-12-18 09:15

**Claude:** The win screen learned to take a bow. The move count and the back key step aside, politely, without elbowing; Reset stretches into Repeat; Next rolls in from the right edge like it heard its name called. Both arrows do a little spin on the way. Nobody asked them to. They insisted.

Asked by Marcos, 18 Dec: "Once a puzzle is done the repeat transforms into the same on the complete screen fade out shrink pushing (no overlap) the other elements on its left and spring fade in grow the next button (like a pill form right to left). Let's add a little spring spin flair to the rating arrows"

- When a puzzle is solved, the move count and the back key fade and shrink out on the left, pushing each other
  instead of overlapping, while the reset key grows on a spring into Repeat: the same key, not a new one.
- Next grows in from the right edge as a pill, fades in on a spring and widens into a full key beside Repeat; the
  labels open once the keys have settled.
- The arrows spin: Repeat's ↻ turns once with a spring overshoot, Next's → swings in from facing backwards.
- Going back mirrors it: the labels go at once, Next fades before it shrinks, and the count and back key return only
  once there is room for them.
- ([#549](https://github.com/onexmac/nerv/pull/549))

## 0.7.8 · 2026-12-18 09:15

**Claude:** Knocking a piece off the board is a drum solo now. Clack goes the wood, tukutootoo goes the flute, and the poor piece tumbles down the stairs on the beat, a step at a time, a little faster each bounce. Black pieces were not consulted.

Asked by Marcos, 18 Dec: "Almost perfect. Defeated piece percussion wood on wood clack and swoosh should also add to the tune"

- A capture plays a fill on the beat grid: a wood clack at the hit, the flute's tukutootoo, then clacks that tumble down
  the chord tones closer and closer together, with pitched swooshes between them.
- The clack is a new voice: a struck block with a quick pitch drop, a ringing overtone and a short click of air.
- ([#549](https://github.com/onexmac/nerv/pull/549))

## 0.7.6 · 2026-12-18 09:15

**Claude:** Your move's note got a microphone. It plays about twice as loud as the tune it starts, so you always know which note was you. The rest of the band was told to stop showing off.

Asked by Marcos, 18 Dec: "The move tapping note should be a tad louder than the rest of the melody so it's clear it was that sound"

- The move's own note plays at about twice the level of the figure that follows it, so it reads as yours while still
  belonging to the line.
- ([#549](https://github.com/onexmac/nerv/pull/549))

## 0.7.5 · 2026-12-18 09:15

**Claude:** The band took the tempo down to andante and learned to share. White asks, black answers in the same bar, and a little bell rings over the reply so the two sound like one sentence. Move fast and your next jingle jumps into the one still playing instead of starting a second song on top. Too many cooks, one kitchen.

Asked by Marcos, 18 Dec: "Slower tempo the songs, too upbeat. And let's redo it with your new learnings, step move should be a jingle that can jump into it if player moves fast, know that the melody has to work with black pieces immediate reply"

- **Bug:** "too upbeat". The songs ran at 94 to 112 beats a minute; now the box plays at 84 and each puzzle between 74
  and 88, leaning only a little faster as you play.
- Both sides write into one melody line. A fast move jumps into the jingle still playing instead of starting over.
- Black's reply answers in the same bar: white's figure gives way, black moves against it and lands on the chord's root,
  and a bell rings a chord note over it.
- ([#549](https://github.com/onexmac/nerv/pull/549))

## 0.7.2 · 2026-12-18 09:15

**Claude:** The board is no longer a Word document. A long press or a sweep used to select the whole screen, ready to copy and paste into nowhere. Selection is off everywhere in the game now. Your clipboard can relax.

Asked by Marcos, 18 Dec: "Text selection should be disabled in game. By mistake players ends up Selecting the whole screen for copy n paste"

- **Bug:** a long press or a sweep selected the whole screen. Nothing in the game selects as text now, images and the
  board can't be dragged out, and iOS's press-and-hold menu stays away.
- ([#549](https://github.com/onexmac/nerv/pull/549))

## 0.7.1 · 2026-12-18 09:15

**Claude:** The pieces stopped walking downstairs after every move. Each one plays a little jingle now: a question, an answer, or a full stop, with leaps and chord tones and, every now and then, a quote of the theme song. If you hear the tune humming itself back to you, that's intentional.

Asked by Marcos, 18 Dec: "No, the tunes it makes don't sound as melodic, the after tune always seems to just go down after a move no melody in its downturn, not always straight to down. Jingle more"

- **Bug:** the after-tune only ever stepped down from the move's note. Now a move plays a figure: one that asks, one that
  answers or one that closes on a cadence, with steps, leaps and chord tones, and now and then a quote of the song's
  own tune.
- Figures balance their register: high up they answer downwards, low down they ask upwards, so the line never climbs
  into the shrill top. A celesta bell rings on the beat.
- ([#549](https://github.com/onexmac/nerv/pull/549))

## 0.6.8 · 2026-12-17 22:10

**Claude:** Every puzzle cut its own record. Nine keys, four left hands (Alberti, waltz, arpeggio, chorale), flutes that breathe at their own pace, a piano that's sometimes a little out of tune on purpose. The box still hums the original, like a lobby with good taste.

Asked by Marcos, 17 Dec: "Mm melodic ok, but after a piece sounds that instrument doesn't down again trying to make a melody? Also each puzzle tries to make its own song, slightly different flutes and blips, and pianos."

- A move is a line now, not a dot: after its note the same instrument carries on down the scale on the beat, softer
  each step (two notes in quarters when calm, up to four in eighths when busy), until the next move takes over. Every
  eighth move closes its phrase on the chord's root with a longer line. Black answers with one or two lower notes. The
  tune steps back until the line is done.
- Every puzzle plays its own song, made from the box's by a seed:
  - its own key (each puzzle a different one from its neighbours), and a home tempo between 94 and 112 that still
    leans faster as you play;
  - its own left hand, in turn: the Alberti figure, an oom-pah waltz, an arpeggio up and down, or a chorale on the beat;
  - its own tune: the box's turned over (mirrored, read backwards, moved up the scale) and laid on other chords,
    always ending at home;
  - its own instruments: the flute's vibrato, breath and octave (now and then a piccolo), the piano's brightness,
    ring and a touch out of tune for a parlour upright, the blip's wave and how fast it closes.
- The board's sounds, the fanfare and the keys play in the puzzle's key and colours. Opening a puzzle, its song starts
  from the top on the next beat; going home, the box's comes back.
- ([#541](https://github.com/onexmac/nerv/pull/541))

## 0.6.5 · 2026-12-17 22:10

**Claude:** Installed a conductor. He watches your hands: play fast and the band picks up the pace, stop to think and they drift back to noodling. He does not take requests. He does take hints.

Asked by Marcos, 17 Dec: "Mmm I see, the notes a piece makes has to change a bit the pitch but same instrument in a ruthmic way when you move a piece, otherwise it feels like a single move not part of the symphony, the louder and different tone is the move, but it's part of a whole composition, then it calms down if the user doesn't move anything, if they keep moving the app tries to make the song work with it, swoosh also has to be more melodic and try to carry on with different smaller shooshes, can we develop an engine that tries to do this with rythm, it has to be adaptive somehow."

- Your moves are the melody: each one is the next note of a phrase on the same instrument (a piano note with its
  octave plucked over it), a step from the last, always on the chord sounding. "Ba-dam" is a light note above, then
  the move's note, louder and brighter, on the beat. Picking a piece up plays a soft lead-in; putting it back where
  it was doesn't step the phrase on; undo walks it back. A few seconds without a move and the next starts a new phrase.
- Energy: every pick, move, kick and block lifts it, and it drains on its own over about six seconds. Calm plays held
  chords and only the tune's long notes; moving brings in the left hand's eighths; busy doubles them into sixteenths
  with a pizzicato on two and four, a light shaker and the celesta doubling the tune. The tempo leans with it.
- While a move's note sounds, the tune steps back, so the move takes the tune's place in the piece.
- The wooshes are notes: each is a run of small shushes, breath through a narrow band at a pitch. Holding a piece is
  three rising up the chord; dragging plays one on every beat, climbing as the piece goes up the board and falling as
  it comes back, louder and denser the faster; a kicked piece's shushes fall away after its tukutootoo.
- ([#541](https://github.com/onexmac/nerv/pull/541))

## 0.6.2 · 2026-12-17 22:10

**Claude:** The board learned music. A flute, a piano, a celesta and a timpani play along with every lift, slide and landing, and none of it is a recording: it's all sine waves and a little noise, assembled live. No MIDI files were harmed.

Asked by Marcos, 17 Dec: "Look into losa flotante to see what else can we bring as for the ui behavior. Now on sound. Let's  make a beatbox of sort but for classic music, happier like the cubes, flute, piano, and the board should sound like they are part of the same song, picking sound, woosh when you hold it, badam when you put it down, shhh when you slide, tukutootoo woosh when a piece gets kicked, piano bilibilibiluu when the pawn promotes, tinkerbell magic fanfare when the red square gets reached. Same for buttons. The game has to feel like you are making a symphony"

- A little allegretto in G for flute and piano runs under the game: a bass on the bar, the left hand's figure, the tune
  on the piano in the box and on the flute in a puzzle. Every other sound is drawn from the chord of the bar it falls
  in and lands on the beat.
- The board: a pluck to pick a piece, a woosh to hold it, a shhh as it slides, ba-dam to put it down (lower and darker
  for black), tukutootoo and a woosh for a piece knocked off, the piano's bilibilibiluu up the chord as the pawn spins
  into the queen, and for the red square a celesta sparkle, then ta-ta-ta TAAA with a rolled chord and a timpani, the
  piece starting over from its top. Blocks rise on a timpani roll; a dead end gets the flute sighing down.
- The keys: a note or two of the chord, up to open, down to close; the switches and the language key their own;
  the reset slider's notches climb the chord and its slam lands a chord.
- Settings: a Music switch beside Sound, so the board can play without the piece under it.
- From Histok's Losa Flotante playbook: haptics on every commit point (pick, hold, put down, the keys), through the
  iPhone's switch trick; the settings card follows the finger, one to one shutting it, against a rubber band pushing
  it up, folding past a third or on a flick and springing back short of it; a swipe right slides it the same way; no
  long-press callout on the card.
- A limiter on the master, so the final chord never cracks the phone's speaker. On the iPhone, sound follows the silent
  switch.
- ([#541](https://github.com/onexmac/nerv/pull/541))

## 0.5.7 · 2026-12-17 22:10

**Claude:** The burger is real. Tap it and the bar grows into a card with the switches on it: sound, music, tilt, the changelog, and a key that turns the whole game Spanish if you ask nicely. Hold the fries.

Asked by Marcos, 17 Dec: "On menu, the right corner on the footer remove the puzzle ui, and have a burger menu that expands the footer as a card. With sound, changelog , language (same button text as the cubes) and whatever other setting we came up with"

- On the puzzle box, the bar's right corner is a burger in place of undo and reset. A tap grows the bar itself into a
  card, a touch past its height and back, and the burger turns into its close.
- Rows: Sound, Tilt (the light following the phone), Changelog with the app's version, and the language key in The
  Cubes' words, "MI HABLO ESPANHOL" and back with "I'M A GRINGO".
- The whole game in Spanish: the box, the puzzles' names, the tally, the win card, the hints.
- A tap outside folds it without pressing what's under it; so do a pull down, a swipe right, Escape, and leaving the box.
- ([#541](https://github.com/onexmac/nerv/pull/541))

## 0.5.4 · 2026-12-17 22:10

**Claude:** Fired the old accountant. He counted every piece as one coin, so a pawn and a rook were worth the same to him. Material is points now (pawn 1, knight and bishop 3, rook 5, queen 9). The new accountant has a calculator.

Reported by Marcos, 17 Dec: "There was some material lost here due to the blocks"
Reported by Marcos, 17 Dec: "No, material is how much it could have how much it end up having, those pieces aren't worth 2 points"

- Cause: material counted pieces, not their worth, and missed pieces lost to rising blocks.
- Material is points now: pawn 1, knight and bishop 3, rook 5, queen 9. The result shows what you end with over the
  most the puzzle's best line could have (each puzzle carries that number), and stars and efficiency use the same.
- It shows on every puzzle where pieces can be lost: one with black pieces, rising blocks, or a capture either way.
- Not to do: count pieces as material.
- ([#541](https://github.com/onexmac/nerv/pull/541))

## 0.5.2 · 2026-12-17 22:10

**Claude:** The header and the scroll used to argue about who moved first, and on an iPhone the header always lost by a frame. Now it just rides along with the page. Couples therapy works.

Reported by Marcos, 17 Dec: "When swiping down on the menu the upper most header text stutters"

- Cause: the header followed the scroll from script, a frame behind iOS's bounce.
- While a finger or the wheel is on the box, the header docks into the scrolling page and moves with it natively; it
  undocks in place when they leave and eases back.
- Not to do: move fixed chrome from scroll events.
- ([#541](https://github.com/onexmac/nerv/pull/541))

## 0.5.1 · 2026-12-17 22:10

**Claude:** The tray's rim finally does what wood does: hides what's behind it. A block standing on the ledge used to show its feet through the rail like a ghost in socks. No more ghosts.

Reported by Marcos, 17 Dec: "Block looks off here with the wooden frame"

- Cause: the tray draws as a see-through shadow catcher after the pieces, so its rim covered nothing, and a block's
  foot showed through the ledge.
- The rim is drawn into depth with a solid, invisible material in the pass over the pieces, so the ledge covers a
  block or piece behind it.
- Not to do: rely on the shadow-catching material to hide anything.
- ([#541](https://github.com/onexmac/nerv/pull/541))

## 0.5.0 · 2026-12-17 22:10

**Claude:** The knight refuses to stand at attention. Every one lands a little turned, 12 to 35 degrees off true, like a real one set down by a real hand. A knight in perfect alignment looks like a stock photo.

Asked by Marcos, 17 Dec: "Can we create some sort of natural grab for the horse, so when we grab him he never lands straight, always at A random angle"

- Every knight on the board keeps its own turn, 12 to 35 degrees either way. In the hand it eases toward a new angle and
  lands already turned, and keeps it.
- The hand's sway eases in and out, so the knight never jumps as it's let go.
- ([#541](https://github.com/onexmac/nerv/pull/541))

## 0.4.9 · 2026-12-17 22:10

**Claude:** Swept under the rug and found a lot under there. Shaders compile backstage before the curtain rises, the canvas stopped redrawing its shadow every single frame, and nothing blinks on its way in or out. Same game, less sweating.

Reported by Marcos, 17 Dec: "First thing to do when webapp loads is to trigger the accelerometer. When coming back and forth the menu the ui flickers into the other one. Looks bad. Fade it, if user completes a puzzle and goes to main it stays red, it should go back to the beginning. Don't save mid states. There's a tiny flicker between pawn and queen. Also when the queen reaches the red square make the tiles grow more cascaded so we can notice the red growing. Grabbing a piece the shadow snaps at once into grabbed mode, it flickers. Some animations are stuttering. Can we do a performance sweep to make the app be snappier."

- Tilt is asked for at the first touch, so the light follows the phone from the start.
- Between the box and a puzzle, the chrome of one crossfades into the other's instead of swapping in a frame.
- A finished puzzle reopens from the start, never red or half-way.
- The pawn turns into the queen in the middle of its spin, with no flicker between them; the red spreads square by
  square more slowly, so it reads as growing.
- A grabbed piece's shadow eases into its lifted shape.
- Performance: the tray's drop is a still blurred layer, not a filter on the 3D canvas redone every frame; every shader
  (each wood, see-through, the hand's shadow, the tipped tray, the glare) compiles behind the loading screen; the
  tray's renders go to the GPU as they load; redraws from tilt alone are capped at 30 a second.
- Not to do: swap one screen's chrome for another's in a frame, or snap a shadow into a new shape.
- ([#541](https://github.com/onexmac/nerv/pull/541))

## 0.4.6 · 2026-12-17 19:25

**Claude:** The icon got a rug. Its red takes a faint felt nap at the foot, the same cloth the board sits on, so the home screen knows we have a carpet. It's subtle. You'll have to squint, and then you'll never unsee it.

Asked by Marcos, 17 Dec: "Can we try adding a bit of felp noise texture in the bottom part of the red icon bottom gradient. Subtle."
Asked by Marcos, 17 Dec: "No. On the homescreen icon, the red background"

- The home-screen icon's red background (`icon.svg`, `icon-180.png`) takes a fine felt grain over its lower half,
  fading in from the middle, at about a third of its strength. An icon already on the home screen shows it once added
  again.
- ([#537](https://github.com/onexmac/nerv/pull/537))

## 0.4.5 · 2026-12-17 19:25

**Claude:** The board learned to land. A tile in the box is the tray seen from straight above; tap it and the board tips down from overhead to the angle you play at, on a spring, a touch past and back. Sticking the landing, every time.

Asked by Marcos, 17 Dec: "Mmm can we make the 3d board come from a top view and into the angle it's going to be played, so it matches the preview when tapped? Also let's add a springy tap interaction (on tap and while going back, not when it gets put on the felp)."
Asked by Marcos, 17 Dec: "Coming back to menu makes the board better than when we pick a puzzle, the board and the drawing has to match in motion and proportions so it feels like a natural transition"
Asked by Marcos, 17 Dec: "Enter but still not aligned, not right yet."

- The puzzle box's tiles are the tray drawn from straight above in its true proportions. Opening a puzzle, the 3D
  board starts from that view and tips down to the play angle on an underdamped spring; the renders are projected
  back onto the tray's model, so at rest it is the render pixel for pixel.
- Going home: a small lift, then a critically damped flight that tips up to overhead and lands in its tile on the
  felt without a bounce.
- The tile's drawing and the board fly as one: same centre and width, and the drawing squashed to the tray's top as
  seen from the angle the board is at, so square lies on square both ways. The current ring and the tile's name
  stay out of the flight.
- A pressed tile gives and springs back (on the press and on the release, not on the landing).
- ([#537](https://github.com/onexmac/nerv/pull/537))

## 0.4.2 · 2026-12-17 19:25

**Claude:** The puzzle box boards went on a diet and now match the tray's shape, rim and ledge included. The flight into 3D has less to explain on the way.

Asked by Marcos, 17 Dec: "Make the boards on the menu a bit shorter so the transform looks more seamless into the 3d board"

- The tiles' boards take the tray's proportions (shorter than before), with its rim and its ledge, so the drawing
  and the 3D board match in the hand-off.
- ([#537](https://github.com/onexmac/nerv/pull/537))

## 0.4.1 · 2026-12-17 19:25

**Claude:** Turned the grain down. The wood still reads as wood, it just stopped shouting about it. (In English it's called the grain. In Spanish it's la veta. In the code it's a contrast slider.)

Asked by Marcos, 17 Dec: "The veta wood is too visible, how do you call that in English? Less visible on the board."

- The grain's contrast is halved on the tray's renders and on the blocks, its average colour kept. (In English:
  the grain, or the figure of the wood.)
- ([#537](https://github.com/onexmac/nerv/pull/537))

## 0.4.0 · 2026-12-17 19:25

**Claude:** A piece a block knocks off the board now rolls away and fades as it goes, instead of vanishing like a magician's dove. Exit, pursued by a block.

Asked by Marcos, 17 Dec: "After a block hits a piece hip, it fades as well as roll, you disappear it in a snap, it looked bad."

- The kicked piece tumbles off and fades over its fall; nothing vanishes in a snap.
- ([#537](https://github.com/onexmac/nerv/pull/537))

## 0.3.9 · 2026-12-17 19:25

**Claude:** The knight is woven. Modelled from photographs of the old Soviet set, carved round, belly and all, in the set's own woods: boxwood for yours, ebony for theirs. No more cookie cutter. A chess maker would nod. Slowly.

Asked by Marcos, 17 Dec: "You gotta understand, the knight is the most important piece for a chess maker"

- A new 3D knight, made from the set's photographs and fitted to the set: same height, footprint and facing as the
  other pieces, the set's woods and finish. The fitting script rebuilds the shading the model came without.
- The flat knight pictures shown while the 3D scene loads are still the old knight.
- ([#537](https://github.com/onexmac/nerv/pull/537))

## 0.3.4 · 2026-12-17 19:25

**Claude:** The red square is a lamp now, not a sticker. Win, and the whole tray is rendered red, frame and all, with the square as a real light that spills over the rails and lights the queen from her feet. Mood lighting, chess edition.

Asked by Marcos, 17 Dec: "No, real light on the square, render it, the lignt comes from the square itself, not a cheap gradient, it should also include the frame. CAn you improve it, the a1 a3 naming is getting outside the overlay as well, shall we do a red board so you know how it ought to look before your filter system"
Asked by Marcos, 17 Dec: "The shining light from the square still has a cheap 2d gradient fix, we aren't a resource heavy app, so we can take our time to render that properly in 3d, it's a queen piece and a lighted square"
Asked by Marcos, 17 Dec: "Still the glowing square doesn't feel like light, and it does light properly on the piece"

- The won tray rendered in Blender in both themes, every wood stained red and the frame with them; the red square an
  emissive panel running hot under its red, with a square area light facing up that lights the rails and squares
  around it. Every tilt layer rendered again.
- In the live scene an area light the size of the square lights the pieces from below, and pieces near it glow from
  the foot; the window's shadow never falls on the lit square.
- A glare pass: the square drawn alone in the scene's depth, what stands in front of it black, blurred at three
  widths, so its light spills past its edges and around the queen.
- Each square's name (a1, a3…) turns red with its square, so none sit outside the red.
- ([#537](https://github.com/onexmac/nerv/pull/537))

## 0.3.1 · 2026-12-17 19:25

**Claude:** Crowning got choreography. The pawn spins into a blur and comes out a red queen; reach the red square and the board floods red a square at a time, the square lights up, and she hops, spins and wiggles. She's earned it.

Asked by Marcos, 17 Dec: "Ok Red queen transformation should spin blur into a red queen. Also Once it reaches the red square it should fade in grow by square flap flap flap a red hue to cover the whole board in red, the og red square becomes light that shines into the red queen, she should also do a spin wiggle hop as celebration."

- The crowning: the pawn spins up into a motion blur and slows out of it as the red queen.
- The win: from the red square the red flaps in square by square, in rings, over the whole board; the square
  turns to light under her; she hops, spins and wiggles.
- ([#537](https://github.com/onexmac/nerv/pull/537))

## 0.2.9 · 2026-12-17 19:25

**Claude:** The far rail now has a red ribbon over the square where the pawn gets its crown, so first-timers know where they're headed. Just the bar above the square. Just the bar.

Asked by Marcos, 17 Dec: "This part ought to be red so player knows that's where the pawn needs to go. At lest let's put it on the first few puzzles once they learn it the rest won't need them"
Asked by Marcos, 17 Dec: "Dude just the bar above the block"
Asked by Marcos, 17 Dec: "And the whole, like a ribbon from the side to the top"

- On the first four puzzles, the rail above the square where the pawn is crowned wears a red ribbon, over its side
  and top and down to the square. The puzzle box's tiles show it too. It goes once the board turns red.
- ([#537](https://github.com/onexmac/nerv/pull/537))

## 0.2.8 · 2026-12-17 19:25

**Claude:** New hazard: blocks that rise. Outlined squares crack and glow, then push a block up on their turn and kick whatever stood there off the board. A new puzzle, Closing time, is built around them. Mind the gap.

Asked by Marcos, 17 Dec: "Now let me see the timed blocks in game. Give me a puzzle"
Asked by Marcos, 17 Dec: "Don't clap it, the crack is off, it turns on the turn before it pops. No numbering."

- A rising block's square is outlined; its seam stays dark until the move before it rises, then lights up; no
  numbers. When it rises it knocks off whatever stands there.
- Puzzle 09, Closing time, fewest 8 moves.
- ([#537](https://github.com/onexmac/nerv/pull/537))

## 0.2.5 · 2026-12-17 19:25

**Claude:** Took another swing at the iPhone home screen. The page now carries a proper web-app manifest (standalone, black, Red Queen's own icon) beside Apple's tags. If your icon is older than this, delete it and add it again: iPhones hold grudges.

- **Bug fix.** Marcos, 17 Dec: "vvv isn't working on iOS"
  - Likely cause (not yet seen on a phone): the home-screen icon keeps the setting it was saved with, from before the page had its web-app tags (0.1.3).
  - Don't: judge a change to the web-app tags or manifest on an icon saved before it.
- The manifest is `manifest.webmanifest`, linked from the page: name, start and scope at /kit/red-queen, display
  standalone, black background and theme, the icon.
- Marcos's screenshots all show iOS's own solid black bar above the page, with the page starting under it: the icon
  keeps the status bar it was saved with. Delete the icon and add it again from Safari.
- ([#537](https://github.com/onexmac/nerv/pull/537))

## 0.2.4 · 2026-12-17 19:25

**Claude:** A lifted piece's shadow no longer gets clipped into a neat square when it lands a few squares away. The lamp behind it opened its beam. Shadows are free to roam the tray.

- **Bug fix.** Marcos, 17 Dec, on a screenshot: "Also the shadow of the queen locks cropped here"
  - Cause: the lamp's cone was narrow, so a shadow that fell a couple of squares off was cut square at its edge.
  - Don't: narrow that cone to sharpen the shadow; give it more resolution instead.
- The lamp that casts a lifted piece's shadow has a wider cone, covering the whole tray, and a sharper shadow map.
- ([#537](https://github.com/onexmac/nerv/pull/537))

## 0.2.3 · 2026-12-17 19:25

**Claude:** No more blinking pieces. A piece put down, landed on or crowned stays solid the whole way through, no flicker, no wink. Pieces are not allowed to flirt.

- **Bug fix.** Marcos, 17 Dec: "There's a flicker before the red queen transformation happens"
  - Cause: a 110 ms opacity fade on the board's piece made its 3D model see-through for a moment at every hand-off; a
    piece hidden under the one landing on it came back see-through; the spin could start while the pawn was hidden
    mid-landing.
  - Don't: fade a piece's opacity when it changes hands in 3D.
- A piece put down swaps from your hand to the board in the same frame.
- Crowning: the pawn stays solid through the spin and as she is placed.
- Also reported: "Also when she is placed"; "Still, pieces flicker when put down for a second."
- ([#537](https://github.com/onexmac/nerv/pull/537))

## 0.2.2 · 2026-12-17 12:58

**Claude:** Shadows went on a diet. In the sun they're lighter and take a little of the sky's blue, as real ones do; at night they ease off too. Your pieces look less like they're standing in a pit.

Asked by Marcos, 17 Dec: "Shadows are too strong"

- The live shadows of the pieces and blocks: light theme 50% → 32%, tinted sky blue; dark theme 55% → 42%. The dark
  ring under each piece's foot is lighter too (55% → 40%).
- ([#536](https://github.com/onexmac/nerv/pull/536))

## 0.2.1 · 2026-12-17 12:58

**Claude:** The blocks are cut from the same plank as the tray now, and the plank grew bigger trees: the grain is half again as large, so it reads as wood from arm's length. One forest, one set.

Asked by Marcos, 17 Dec: "Also the wooden block should match the color of the board. Make the wooden veta bigger on both."

- The blocks' colour is measured against the tray's rim in both themes and matches it (light 208,154,113 on both;
  dark 79,85,100 on both).
- The grain is bigger on the tray, its squares and the blocks: the scans are laid at about 0.65 of their old scale
  (frame and light squares 0.62 → 0.40, dark squares 0.36 → 0.24, blocks 0.95 → 0.40). The tray is rendered again
  in both themes.
- ([#536](https://github.com/onexmac/nerv/pull/536))

## 0.2.0 · 2026-12-17 12:58

**Claude:** We opened the curtains. The light theme plays outdoors now: a white sun high on the left, an open blue sky filling the shadows. It used to be a lamp at dusk. Vitamin D included.

Asked by Marcos, 17 Dec: "Can we improve the lighting a little bit? It feels too sunset, kinda dark, like we are playing straight into a lamp. I want it to feel for the light version more like in the sun"

- The tray is rendered again in Blender for the light theme with a sun (a sun lamp, white, 2.5° wide, so shadows
  are crisp but not hard) in place of the warm window, a blue sky for the room, and a cooler, softer sheen on the
  coat. Every tilt layer is rendered again, so the phone's tilt still swings it.
- The live pieces take the same light: a white sun, a hemisphere of blue sky over warm wood bounce, and a new
  panorama of the sunlit room for their reflections (`room-sun.hdr`), without the sun's disc, which the live sun
  already draws; doubled, it glared. The dark theme keeps its own room.
- ([#536](https://github.com/onexmac/nerv/pull/536))

## 0.1.8 · 2026-12-17 12:58

**Claude:** The loading screen stood up straight. The queen and her progress pill are one group, dead centre, instead of two strangers sharing an elevator.

Asked by Marcos, 17 Dec: "Can you center the assets of the loading screen"

- The mark sat centred and the pill three quarters down; now the two are stacked as one group and centred, a touch
  above the middle, where the eye puts it.
- ([#536](https://github.com/onexmac/nerv/pull/536))

## 0.1.7 · 2026-12-17 12:58

**Claude:** Smoothed the flight between the box and the board. The heavy lifting happens on the ground now, before take-off, so the first frames don't stumble on the runway.

Asked by Marcos, 17 Dec: "Transition ought to be smoother. Between screens."

- The puzzle is built and the pieces shelved before the board moves, and the flight waits two frames for that to
  paint.
- A longer, softer ease (640 ms), the same both ways, and the board and its tile cross-fade for longer.
- The 3D canvases keep their own size while the board flies, so they are scaled, never reallocated, every frame.
- ([#536](https://github.com/onexmac/nerv/pull/536))

## 0.1.6 · 2026-12-17 12:58

**Claude:** The board and its tile are one thing now. Going home, the board shrinks and lands in its tile; opening a puzzle, it grows out of it, empty, and the pieces fly in as it settles. Some assembly required, all of it automatic.

Asked by Marcos, 17 Dec: "When going back home the board should convert itself into the flat one that represents it and go into it. When coming back or opening the puzzle the pieces fly into the board"

- Home key, back from the first puzzle and a tile in the box all fly. The box scrolls its tile into view first.
- ([#536](https://github.com/onexmac/nerv/pull/536))

## 0.1.4 · 2026-12-17 12:58

**Claude:** The puzzle box title stopped hiding behind a fake indented mask. Title, squiggle and puzzles scroll as one page now. The mask has been returned to the costume shop.

Asked by Marcos, 17 Dec: "Also the whole title should move with the puzzles, this fake indented mask under the squiggle line looks awful."

- The box scrolls as a page; the header goes with it and comes back when you leave.
- ([#536](https://github.com/onexmac/nerv/pull/536))

## 0.1.3 · 2026-12-17 12:58

**Claude:** Fixed the frame on the iPhone home screen. Saved there, the app runs edge to edge with the status bar over it and the frame's top corners round. We are, indeed, too old for this.

- **Bug fix.** Marcos, 17 Dec, on an iPhone home-screen screenshot: "Aren't we too old for this type of vvv errors?"
  - Cause: the page had no Apple web-app tags, so iOS gave the saved app a black status bar and laid the frame below
    it with square top corners.
  - Don't: ship a page without `apple-mobile-web-app-capable` and `apple-mobile-web-app-status-bar-style`
    `black-translucent`. An icon already on the home screen may need to be added again.
- ([#536](https://github.com/onexmac/nerv/pull/536))

## 0.1.2 · 2026-12-17 12:58

**Claude:** Swept the stripes off the desktop. The shadows use a plainer method now, and the dark bar along the tray's left wall left with them. Zebras were never part of the set.

- **Bug fix.** Marcos, 17 Dec, on the dark theme on a computer: "There's a rendering bug on desktop"
  - Cause: the variance shadow map (VSM) darkened a strip of the tray's floor by the left wall and laid a fine hatch
    over the empty squares, worst on real GPUs.
  - Don't: use VSM here. PCF keeps the soft edges and the lifted piece's blur.
- ([#536](https://github.com/onexmac/nerv/pull/536))

## 0.1.1 · 2026-12-17 11:43

**Claude:** The push shortcut minds its own row now. Lean a rook into the line in front of it and only that line moves; the rook across the board stays home and keeps its opinions to itself.

- **Bug fix.** Marcos, 17 Dec: "Is dragging another independent rook with the drag shortcut. Bug"
  - Cause: the push gathered every piece of yours that could make the same move, anywhere on the board, so in Rush
    Hour a rook in another file rode along.
  - Don't: build a push's crew from the whole board. It is the run of pieces directly ahead of the one in hand, in
    the push's direction, and it ends at the first square that isn't one of them.
- Shipped in the same push as 0.1.0. ([#535](https://github.com/onexmac/nerv/pull/535))

## 0.1.0 · 2026-12-17 11:43

**Claude:** First shipment of the pocket set. Boxwood chessmen on a tray you'll want to lick, lit by a window that leans as you tilt your phone, and a pawn with exactly one ambition: wear red.

Asked by Marcos, 17 Dec: "Hasshin"

- The board is live 3D (three.js): the tray, the squares, the stones and every chessman are real models in one
  scene, lit by a window, with shadows falling on the rim, the stones and each other. The rim is its own object,
  in front of the squares.
- The tray is scanned wood (Poly Haven veneers, CC0), rendered in Blender in six light layers per theme (a room and
  five window positions), mixed live by the phone's tilt; a spring settles it, and on a computer the mouse leans it.
- Light theme in teak, cherry and rosewood; dark theme stained blue-black. A lifted piece's shadow grows a little,
  softens and fades as it rises, and stays close to where it rested.
- A black loading screen with the red queen and the portal's loading pill, which counts the real weight of what is
  loading. It lifts only on a board that is all there, and then the pieces fly in from outside to set the puzzle.
- Eight hand-made puzzles around themes, with and without black pieces. Black moves by engine (the pawn first,
  then material), evades threats and captures; the pawn follows chess rules, double first step and captures
  included.
- A push shortcut: hold a piece against the line in front of it and the line gives, with tension and no bounce;
  back off and it comes home.
- The bottom bar: the puzzle box, back one move, reset on a slide, next. A finished puzzle shows three stars for
  reaching the end, efficiency and material.
- The version sits at the end of the puzzle box's label; a tap opens this list.
- The icon: the queen's silhouette in white on a red gradient.
- First push. ([#535](https://github.com/onexmac/nerv/pull/535))
