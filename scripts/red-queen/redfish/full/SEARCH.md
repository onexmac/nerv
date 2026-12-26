# The search at real depth (Red Fish chat, 24 Dec)

**In short (23:00 UTC):**

- **The engine that plays is now `fish256 @1061`** (switch 10 added: memory in the capture search). The judge's exam:
  50.1 ±0.6 at 30,000 (1,200 games), 50.4 ±0.8 at 300,000 (500 games, 200 uneven): level in play, and 10 to 12% faster,
  which a phone thinking for a time turns into depth. Accepted.
- **Candidate 2, `@13349`** (10 + the late-move table 12 + deeper pruning 13): the judge's exam at 30,000 gave 51.1 ±0.6
  (1,200 games, 126 won, 99 lost), better than my own 300,000 runs suggested; 11.1 deep against 10.0, 8% faster. Its 300,000
  exam was still running at the last push: if it holds, `PLAYS` becomes 13349.
- **Switch 3** leans +1.2 at both depths on my starts, unproven: the best lead left.
- **At phone depth equals draw 83 to 92%**: a real gain needs thousands of games or starts further from level.
- **Speed**: what each side hits is a third of a narrow network's time on the phone. A blind 64-wide network (the judge's)
  plays level with today's at equal phone time (49.6 ±0.7, 1,200 games): a quarter of the size, not stronger. Kept as a
  build flag, off by default.

## Where the engine that plays is named

- `fish.hpp`, `constexpr int PLAYS = 1061;` (just above `struct Fish`), and `int opt = PLAYS` in `Fish`. That is the one
  line to change. `wasm.cpp` and every tool's `Player` take it from there; `build.mjs` and the parked patch name no
  switches. `@37` stays reachable: `lab match ... 37 ...` or `train match <net>@37`.

## The blind build

`fish.hpp` under `-DBLIND` sees pieces on squares only (`eyes()` returns nothing): only for a network taught that way. The
phone engine: `WIDE=64 BLIND=1 node build.mjs <folder> <packed fresh64-blind net>`; natively `g++ -DHIDE=64 -DBLIND`
(AVX2, not AVX-512, at 64 wide). Off by default: nothing that plays today changes.

## The yardstick

- `lab match`, switches named on both sides, against the engine that plays (`@37`, switches 0, 2, 5), fish256.raw on
  both sides (the phone's width), 20-bit memory on both (the phone has a million slots), the endings of four pieces.
- My own starts: `starts-redfish.txt`, 601 fair positions from `lab gen fish256.raw 600 ends.bin starts-redfish.txt 90917`
  (a seed nobody else used). Never `starts-fair.txt` (Crimson Fish's), never the judge's.
- Each start played both ways. ± is one standard error from the pairs. The number of games is fixed before looking.
- Screens at 30,000 positions a move (about 10 half-moves); survivors confirmed at 300,000 (about 13). The judge examines
  what survives on starts I never see.

## Speed

| | positions a second | depth at 30k / 300k / 3M |
|---|---|---|
| native, one core, fish256 | about 2.0 million | 10 / 13 / 16-17 |
| phone build (WebAssembly, run in Node) | 1.0 to 1.7 million | 10 / 12-13 / 15-17 |

So a phone's 1.5 to 2.5 seconds is roughly 1.5 to 4 million positions, 14 to 17 half-moves. Not measured on an iPhone.

## The switches tried

Off in `@37` before today: 1 (history of the last two moves in the order), 3 (one less depth with no remembered move),
4 (pawn-shape correction), 6 (more cutting past depth 9), 10 (memory in the capture search). New today, all off in `@37`:

- 12: late quiet moves cut by log(depth) × log(move number), less on the main line and for killers and moves with a good
  history, more when the position is getting worse. The old cut was at most 3.
- 13: late quiet moves left out up to depth 8 (how many by depth), and quiet moves that cannot reach the bound by a margin
  that grows with depth up to 6. The old ones stopped at depth 3.
- 14: near the leaves (depth 6 or less), a move that loses material on its square by more than the depth can win back.
- 15: a bolder null move: 3 + depth/3, plus up to 3 more the further ahead it already is.
- 16: a first window of 20 from depth 4, doubled when it misses (was 40 from depth 5, times four).

## Screens at 30,000 positions a move (500 games each, 250 starts both ways, 19:45 to 20:13 UTC)

Each switch added to `@37`, against `@37`. Drawn 80 to 83% throughout; games last about 65 half-moves.

| switch | won | drawn | lost | score | depth (it / @37) |
|---|---|---|---|---|---|
| 10 memory in the capture search | 61 | 404 | 35 | **52.6 ±1.0** | 10.1 / 10.0 |
| 3 one less depth with no remembered move | 57 | 398 | 45 | 51.2 ±1.0 | 10.3 / 10.1 |
| 13 pruning scaled to depth | 55 | 399 | 46 | 50.9 ±1.0 | 10.3 / 10.1 |
| 4 pawn-shape correction | 49 | 409 | 42 | 50.7 ±0.9 | 10.3 / 10.2 |
| 12 late-move table | 46 | 414 | 40 | 50.6 ±1.0 | 10.7 / 10.1 |
| 16 narrower first window | 50 | 405 | 45 | 50.5 ±1.0 | 10.0 / 10.0 |
| 6 more cutting past depth 9 | 48 | 404 | 48 | 50.0 ±0.9 | 10.3 / 10.0 |
| 1 history of the last two moves | 49 | 399 | 52 | 49.7 ±1.0 | 10.0 / 10.0 |
| 14 losing moves skipped near the leaves | 51 | 392 | 57 | 49.4 ±1.0 | 10.3 / 10.0 |
| 15 bolder null move | 49 | 387 | 64 | 48.5 ±1.0 | 10.0 / 9.9 |

- Only switch 10 stands clear of the noise (2.6 standard errors). It was turned down when judged at 1,000 to 3,000
  positions; at 30,000 the capture search is a much larger share of the work and remembering it pays.
- 12 and 13 lean positive but are within noise here, as expected: at 30,000 the search is only 10 deep, where the
  late-move table and the deeper pruning barely act. They go to 300,000 with 10.
- 15 (bolder null move) and 14 (losing moves skipped) are dropped: they lean the wrong way.

## At 300,000 positions a move, fair starts (400 games each)

| | won | drawn | lost | score | depth in games (it / @37) | thousand positions a second (it / @37) |
|---|---|---|---|---|---|---|
| 10 + 12 + 13 | 19 | 367 | 14 | 50.6 ±0.7 | 17.3 / 15.2 | 1,583 / 1,521 |
| 10 | 17 | 370 | 13 | 50.5 ±0.7 | 15.3 / 15.2 | 1,607 / 1,464 |

- **Equals at 300,000 draw 92% from fair starts**: 400 games hold some 30 decisive ones, too few to see anything. So
  the next tests start slightly uneven (`starts-redfish-uneven.txt`: 300 starts the long look puts 70 to 160 from level,
  each played both ways), where the side ahead must still convert and the stronger engine converts more.
- **Switch 10 makes it about 10% faster** (fewer positions searched again in the capture search). These matches count
  positions, so they don't show it; on a phone, which thinks for a time, it is that much deeper for free.
- **The late-move table (12) buys two half-moves of depth** at the same count (17.3 against 15.2).

## At 300,000, slightly uneven starts (400 games each)

| | won | drawn | lost | score | depth (it / @37) | thousand positions a second (it / @37) |
|---|---|---|---|---|---|---|
| 10 | 31 | 347 | 22 | 51.1 ±0.9 | 15.4 / 15.2 | 1,821 / 1,657 |
| 10 + 12 + 13 | 23 | 360 | 17 | 50.7 ±0.8 | 17.5 / 15.4 | 1,636 / 1,556 |

- Uneven starts helped a little (87% drawn, not 92%). At this depth the game is very drawn: telling equals apart takes
  thousands of games, or starts further from level.

## Handed to the judge

Both at commit `d7eee0d` or later, on `magi/red-queen-board`. Neither needs a new network.

1. **Switch 10, `@1061`** (21:33 UTC), my recommendation: it leans the same way in all three tests (52.6, 50.5, 51.1),
   about 10 Elo, and it is 10% faster, which a phone turns into depth. The switch was already in the engine, judged at 1,000
   to 3,000 positions and turned down there.
2. **Switches 10 + 12 + 13, `@13349`** (21:58 UTC), weaker: two half-moves deeper for the same thinking, but no better
   than 10 alone on my starts (50.6 and 50.7 at 300,000).

### Switch 10 at equal time

`@1061` at 330,000 against `@37` at 300,000 (its 10% speed given as 10% more positions, as a phone thinking for a time
would), uneven starts, 300 games: **49.7 ±1.0** (17 won, 19 lost, 88% drawn). All my results for it at 300,000 lie between
49.7 and 51.1. My reading: about neutral and a little faster. Worth keeping, not a step in strength.

### The judge's answer so far

- Switch 10 at 30,000 on the judge's own starts: **50.1 ±0.6** over 1,200 games (79% drawn). No gain at equal positions:
  my 52.6 was the best of ten screens, and part of it was luck. The speed held there too: +12% in the same match. The
  judge's verdict so far: harmless and faster, worth keeping. Its 300,000 exam, judged at equal time, is running.

## The phone build's speed

WebAssembly built from `wasm.cpp` as `build.mjs` builds it, run in Node (V8), the same four positions, 1.5 million positions
each, measured while a match ran beside it (so the absolute figures are low; the comparison is fair):

| engine | thousand positions a second | depth at 1.5 million |
|---|---|---|
| `@37` (as it plays) | 857 to 861 | 14.5 |
| `@1061` | 936 to 950 (+10%) | 15.0 |
| `@13349` | 901 to 904 (+5%) | 17.3 |

On a quiet machine the build reads 1.0 to 1.7 million a second in V8, about 60% of native. Where the time goes (callgrind,
native): updating the network's running sums after a move 45% (the sums 25%, working out which rows change 13%, the rest
7%), recounting what each side hits 9%, the network's answer 7%, the search itself 11%, making the moves 8%. The work is
the network's; the search is cheap. Making the sums cheaper without changing a single move is possible (for one, what is
hit could be updated, not recounted), but it was not done today: it is the next speed step.

### Narrower networks, and what seeing costs, in the phone build

Asked by the judge (its narrower networks `fresh128.raw`, `fresh64.raw` at `a5476cc` play about level with the champion at
30,000 positions). Phone build in V8, the machine quiet, `@37`, four positions, a million positions each, two runs:

| network | thousand positions a second | blind (sees pieces only) | gain |
|---|---|---|---|
| 256 wide (fish256) | 1,293 to 1,316 | 1,482 to 1,495 | +14% |
| 128 wide (fresh128) | 968 to 986 | 1,521 to 1,555 | +57% |
| 64 wide (fresh64) | 1,129 to 1,137 | 1,768 to 1,773 | +56% |

- Across networks the comparison is not clean: each leads the search down its own tree (128 coming out slower than 256 is
  that, not its cost). Within one network it is: what each side hits is a third of a narrow network's time on the phone.
- So a blind narrow network would read some 35% more positions a second than today's. Whether it plays as well at equal
  time is the judge's exam. (`blind` was a one-line build flag in a scratch copy, not committed.)

A bug found on the way: the late-move table first used the maths library's logarithm, which the phone build does not have,
and the build failed. It is now worked out when compiled, identical to the library's cell for cell.

## What I learnt, for whoever tests next

- **At phone depth the game is very drawn.** 92% of games between equals from fair starts at 300,000 positions, 87 to 90%
  from slightly uneven ones. A 1% gain needs thousands of games to see. Starts further from level, or decided-in-the-end
  measures (who was winning when it was adjudicated), would see more for the same time.
- **The screens at 30,000 do not see the depth tricks.** There the search is 10 deep and the late-move table barely acts;
  at 300,000 it gave two half-moves. Screen depth tricks at 100,000 or more.
- **Count speed too.** These matches give each side the same number of positions. A change that is faster (switch 10) or
  slower gains or loses depth on a phone that the match does not credit. An equal-time test is running for switch 10.
- **Tables at phone size.** Every test used 20-bit memory (a million slots, as the phone has); smaller tables at 300,000
  would understate what remembering is worth.

## Dropped

- 15 (bolder null move): 48.5 ±1.0 at 30,000. 14 (losing moves skipped near the leaves): 49.4 ±1.0. 1 (history of the last
  two moves): 49.7. 6 (more cutting past depth 9): 50.0. Not tried further.
- 4 (50.7), 16 (50.5) lean positive at 30,000 but within noise; not taken to 300,000 for lack of time.
- 3 (one less depth when nothing is remembered) leans the same way at both depths: 51.2 ±1.0 at 30,000 (500 games) and
  **51.2 ±1.1 at 300,000** on uneven starts (300 games, 29 won, 22 lost, 83% drawn). Not proven, the best lead left.

## Next, if the long run goes on

1. Switch 3 at 300,000 in thousands of games (on top of 10, which is free speed); then 4 and 16.
2. The depth tricks (12, 13) tuned at 300,000, where they act: how much to cut, from which move.
3. Speed: what is hit updated, not recounted; then the network's sums.
4. Time on the phone: more for unclear moves, less when the best move stands alone.

## The night match against Crimson Fish (25 Dec, 00:45 to 01:50 UTC)

Marcos: Red Fish against Crimson Fish for an hour, Crimson with a style after Fischer and Carlsen, the judge counting.
Real games from the first move (`lab duel`), 30,000 positions a move each, both on fish256.raw. No edits to the engine
this hour: these are notes, and what I fielded.

**What I fielded.** Round 1: `@13373` (the pack 10 + 12 + 13, plus 3 and 4). From round 2: `@4207677`, the same plus
Crimson's own switch 22 (a red queen under fire is looked at one move further). No book.

**My blocks** (the judge's blocks are counted apart):

| round | Crimson Fish | games | Crimson won | drawn | Crimson lost | Red Fish scored |
|---|---|---|---|---|---|---|
| 1 (seed 201) | `@4588581` (1061 + 17, 18, 22), no book | 1,200 | 117 | 904 | 179 | 52.6 ±0.7 |
| 2 (seed 202) | `@32900133` (1061 + 17, 18, 20 to 24), crimson-book.txt | 1,200 | 127 | 859 | 214 | 53.6 ±0.8 |
| 2 again (seed 212) | the same | 600 | 63 | 444 | 93 | 52.5 ±1.0 |
| 2 again (seed 213) | the same | 600 | 59 | 454 | 87 | 52.3 ±1.0 |
| 2 again (seed 214) | the same | 600 | 55 | 443 | 102 | 53.9 ±1.0 |
| 3 (seed 203) | `@32912421` (round 2's plus my 12 and 13), crimson-book.txt | 1,200 | 129 | 870 | 201 | 53.0 ±0.8 |

| 4, the last (seed 204) | `@1324069`, crimson-book.txt | 600 | 57 | 469 | 74 | 51.4 ±1.0 |

In all on my machine: 6,000 games, Red Fish won 950 and lost 607 (the rest drawn): 52.9%. Round 2's pairing alone, 3,000
games: 496 won, 304 lost. Crimson's last player came closest. From round 3 on I was given its numbers only, not what
they mean.

**Scouts between rounds** (500 games each unless said, the change added to the left side, against the right):

| | score |
|---|---|
| 13357 (pack + 3) against 13349 (pack), neutral starts | 50.4 ±1.0, and 50.3 ±0.9 over 600 uneven |
| 13373 (+ 4) against 13357, neutral starts | 51.3 ±0.9 |
| 13373 against 13349, neutral starts, 600 games | 50.7 ±0.8 |
| 13373 + Crimson's 22 against 13373, from the first move | 51.8 ±1.1, and 50.4 ±1.0 (111 won, 89 lost in all) |
| + Crimson's 23 (well ahead, it trades down) | 49.3 ±1.0 |
| + Crimson's 20 (the crowning race) | 49.4 ±0.9 |
| + my 16 (narrower first window) | **46.0 ±1.1** (46 won, 86 lost) |

- **The yardstick: three times the thinking is worth about six points.** The judge's control, my own player on both
  sides (`@4207677`), 90,000 positions a move with crimson-book.txt against 30,000 with none, from the first move:
  55.5 ±1.2 and 56.8 ±1.3 (300 games each; 98 won, 24 lost in all, 56.2%).
- **The style costs about three points at this depth.** In round 3 Crimson played my own search (the pack) with its style
  on top and still scored 47.0%: the gap is the style, not the search. A draw counted as a loss and men kept on at a
  price make it turn down level lines for worse ones, and an equal opponent takes the difference. As a way to play
  people it may still be right (it avoids quiet draws); as strength against itself it is not.
- **Switch 16 is bad with the pack.** Alone at 30,000 it screened 50.5; on top of the late-move table it loses four
  points. My guess, not checked: with a narrow window the search fails low more often, and when the count of positions
  runs out in the middle of a second look, the move kept is from a look that had not finished. Worth a look at how
  `think` keeps `best` when it is cut short, whatever the window.
- **Crimson's switch 22 is the one idea of the style that helped the champion too.** Small and not proven (+1.1 over
  1,000 games), but it leans the right way in both tries.
- Each of 3, 4 and 22 leans a little positive on top of the pack; none is proven. All are for the judge's exam before
  `PLAYS` changes.

### The second sitting (02:00 to 02:30 UTC): the wide network at equal positions

The night's matches give each side the same count of positions, not the same time. There the wide network (fish512.raw)
is the stronger player. Scout, code `1c931c2` built at 512 wide, from the first move, 30,000 positions a move each, the
same switches (`@4207677`) on both sides, the narrow network put in the wide shape (`widen.py`: it plays the same moves):

| seed | games | wide won | drawn | wide lost | wide scored |
|---|---|---|---|---|---|
| 401 | 400 | 57 | 311 | 32 | 53.1 ±1.2 |
| 402 | 400 | 32 | 331 | 37 | 49.4 ±1.0 |
| 403 | 400 | 42 | 339 | 19 | 52.9 ±1.0 |
| all | 1,200 | 131 | 981 | 88 | **51.8 ±0.6** |

- One seed alone said three points, the next said none: 400 games is not enough to read a point or two. Three seeds were.
- It is strength at equal positions only. The wide network reads about 40% fewer positions a second, and at equal time the
  judge's exam found the two level. So it is the right entry for tonight's rule and not, by this, the phone's engine.
- My entry for the 02:20 match: fish512.raw, `@4207677`, no book.

### The 02:20 match: Crimson Fish won

Code `73a0b90` at 512 wide. Crimson Fish: fish256.raw (widened), `@805844029`, crimson-book.txt, called with 36,500
positions a move (the judge: about 30,000 used on average). Red Fish: fish512.raw, `@4207677`, no book, 30,000.

| seed | games | Crimson won | drawn | Crimson lost | Crimson scored |
|---|---|---|---|---|---|
| 601 | 200 | 20 | 168 | 12 | 52.0 ±1.3 |
| 602 | 200 | 26 | 162 | 12 | 53.5 ±1.4 |
| 603 | 200 | 14 | 176 | 10 | 51.0 ±1.3 |
| 604 | 200 | 16 | 168 | 16 | 50.0 ±1.5 |
| 605 | 200 | 19 | 169 | 12 | 51.7 ±1.4 |
| all | 1,000 | 95 | 843 | 62 | **51.7 ±0.6** |

Before it, my entry against Crimson's round-4 player (`@1324069`, the same book), as a preview: Red Fish 55.5% of 600
(105 won, 39 lost). Its last player was another matter.

**What I take from the night**

1. Crimson's last player beat mine, and from its number alone I cannot say how. It is called with more positions than it
   uses on average: if that average is right, it spends its thinking better (more on the hard moves, less on the plain
   ones). That is the first thing to take from it: time, or positions, by how unclear the move is. It was already on my
   list (`Next`, 4) and is now the lead with the most behind it.
2. The wide network is a small real edge at equal positions (51.8% of 1,200) and was not enough.
3. The style as first fielded cost about three points. Crimson won only after building on the same search pack I use: the
   pack held up, both players ended on it.
4. Single ideas are worth a point at most at this depth, and 400 games cannot read a point. Everything I fielded beyond
   the pack (3, 4, 22, the wide network) is a small lean, none proven alone.
5. Thinking is still the yardstick: three times the positions is worth six points.

## The redesign: where Red Fish spends its thinking (25 Dec, from 02:45 UTC)

Asked after the 02:20 match ("Let's merge the learnings"): the next entry is Red Fish with what the night taught. The
start is the plain merge: fish512.raw, `@4731965` (my `@4207677` plus Crimson Fish's switch 19), called with 36,500 so
that it uses 30,000 positions a move on average. From there, my own lead on where the positions go.

What switch 19 is worth, now that both sides can have it: at the 02:20 match my `@4207677` scored 48.3% against Crimson's
player; the plain merge, the same engine with 19, scores 54% against that same player (below). About six points, as
much as three times the thinking. It is the strongest single idea of the night, and it is Crimson's.

**Switch 31** (implies 19; the entry is `2151691325` = 4207677 + bit 31, which the bench prints as -2143275971). On
top of 19:

1. The opening is cheap: the game's first 20 half-moves get 40% of the allowance (`TM[0]`, `TM[1]`), the rest 100%.
2. A deeper look is not begun when it would likely end past 150% of what the move is allowed, taking the next look to
   cost twice the last (`TM[3]`, `TM[4]`). Fewer looks cut off half done, so the same average buys a bigger allowance.
3. 19's own numbers are there to be moved (`TQ`): how far a look may run when the value fell, when the move has stood
   for three or five looks, when it just changed, and the most any move may take.
4. The reply it expected: after its move it keeps the position it expects to move from next (its move, then the reply
   it remembered). `TM[5]` and `TM[6]` are the allowance when the other side did and did not answer that way. Both 100
   (off) until measured.

`RQ_TM` and `RQ_TQ` in the bench's environment set these numbers without building again. With none set, the engine at
this commit plays the same games as at `9e0102d` (16 games compared move for move), and `train check` passes (18,891
positions, none differ).

**What it is called with.** The bench prints the positions a move each side really used. 31 stops earlier, so it is
called with more to use the same:

| player | called with | used a move |
|---|---|---|
| plain merge `@4731965` | 36,500 | 30,050 |
| `@2151691325` | 45,000 | 25,842 |
| `@2151691325` | 52,200 | 27,598 |
| `@2151691325` | 56,700 | 30,635 |
| `@2151691325` | 55,500 | 30,095 |

An 80-game calibration was 8% off; 400 games are needed to place the number.

## The puzzle match (25 Dec, 03:19 to 03:40 UTC)

Marcos asked for a match on the puzzles on every session: a fat Red Fish against a fat Crimson Fish, on the small
boards (`../duo.cpp`, `../rules.hpp`, `../puzzle-taught.net`), 16,000 looks a move each. Red Fish thinks evenly (mode
0); Crimson Fish carries its switch 19 over (mode 1). He then fixed the sides: "Crimson is white, red is black. Always
each trying to beat each other." So one game a puzzle counts: Crimson as white trying to solve it, Red Fish as black
trying to stop it.

My three shares (puzzles whose number leaves 1, 3 or 5 when divided by 7), 40 puzzles each, exactly as `duo duel` wrote
them: `../duel/fat1-redfish.json`, `fat3-redfish.json`, `fat5-redfish.json`. Share 1 was played both ways at lab commit
`4484cec`; shares 3 and 5 only the game that counts (`CW=1`, `duo.cpp` from `6b59828`).

| share | puzzles | Crimson (white) won | Red Fish (black) held | puzzles held |
|---|---|---|---|---|
| 1 | 40 | 36 | 4 | 29, 36, 267, 246 |
| 3 | 40 | 35 | 5 | 31, 129, 115, 276, 234 |
| 5 | 40 | 35 | 5 | 89, 131, 40, 271, 215 |
| all | 120 | 106 | 14 (11.7%) | |

Of the 106 it won, Crimson took the solved line's number of moves or fewer in 93 (the file's `best` is the judge's
solved cost of the start, black defending as well as can be).

The other game of share 1 (Red Fish white, even thinking): 37 of 40 solved, against Crimson's 36. The two whites played
34 of the 40 puzzles move for move the same. The one that parted them is puzzle 29: Red Fish solved it in 8 moves
(4,118 looks a move); Crimson's white stopped early (549 looks a move) and shuffled for 40. On puzzles, stopping early
when the move looks settled can miss the win; in the full game it is worth six points. Not the same trade.

**My read for the black side.** Black holds only where white slips: a puzzle is won for white from the start. So among
moves that all lose, black should pick the one that leaves white the fewest winning replies, the hardest to find, not
the one with the best number. That is a change to how black chooses, not to how long it thinks.

## The redesign, measured (25 Dec, 03:40 UTC on)

**Read this section with the next one, "The board repeats": every ± below is too small, and the two gains it
reports (switch 31 over the plain merge, the book over switch 31) are inside the real error.**

**The opponent and the board.** Crimson Fish's match player (fish256.raw widened, `@805844029`, crimson-book.txt, called
with 36,500) against a Red Fish on fish512.raw, no book, on the duel board, seeds 902 to 905, 400 games a seed. Both
sides use 30,000 positions a move, give or take 2%. A block of 400 is ±0.9; two players compared on the same four seeds
are ±0.65 apart. Nothing under a point and a half can be read from this, and a 200-game sample reads nothing at all (two
of them said 58% tonight; the full blocks said 53).

| Red Fish | called with | 902 | 903 | 904 | 905 | all 1,600 | won | lost |
|---|---|---|---|---|---|---|---|---|
| plain merge `@4731965` | 36,500 | 52.2 | 55.5 | 54.5 | 53.9 | **54.0 ±0.5** | 183 | 54 |
| switch 31 `@2151691325` | 55,500 (56,700 on 902) | 55.5 | 55.0 | 56.2 | 55.0 | **55.4 ±0.5** | 209 | 35 |

Switch 31 is a point and a half over the plain merge against this player, two standard errors: likely real, not proven.
It loses a third fewer games. Against the plain merge itself it is level (seed 901, 600 games, 50.2 ±0.4, with 8% fewer
positions than it should have had).

**Where its positions go** (80 games, a count kept outside the repo): 78% of its moves stop early as settled (the same
move five looks running, or the next look judged too dear) and take 60% of the positions; the moves where the value
fell or the choice just changed are 2% of the moves and 6% of the positions. So 19's numbers for a fall or a change cost
almost nothing on average, and the average is set by how early a settled move stops.

**Tried on top of it, and dropped**

| idea | numbers | result | games |
|---|---|---|---|
| less thinking while the game stands still and level | half, or a third, after 10 quiet half-moves | saves 7% of the positions: 19 already stops those moves early | 400 |
| sharper: more on a fall or a change, less on a settled move | `RQ_TQ=25,400,20,45,200,100,600`, called with 68,000 | 53.1% on 902 and 903 (the candidate: 55.3%) | 800 |
| the game's clock felt: a lead fades as the 100 quiet half-moves run out | `RQ_PR=20,30` | 53.6% on 902 and 903 | 800 |
| more when the reply was not the expected one | `RQ_TM=…,75,140` | 52.8% on a 200-game sample with 5% more positions: nothing to read, not pursued | 200 |

The reply is the expected one on 46% of its moves.

**The wins that slip.** In 300 games against that player Red Fish won 37, lost 7 and drew 256, and in 52 of the draws
its own look had it 150 or more ahead at some point (20 of them 250 or more). More games slip than are won. A long look
(a million positions) along the twelve biggest: four were never ahead (the short look was wrong), three or four sat on
a real lead for thirty moves and more with nothing to do with it (a rook against a knight with every pawn blocked, a
knight up with the pawns blocked: the 100-move rule draws them), and two or three lost the lead in one move.

**What a lead is worth, by the games.** 67,000 positions from 3,800 of the night's games, a 1,500-position look at
each, against how the game ended (a tool outside the repo):

| ahead by | games won | with both queens on | with a queen gone |
|---|---|---|---|
| 100 to 200 | 16% | 18% | 7% |
| 200 to 350 | 31% | 36% | 18% |
| 350 to 600 | 63% | 70% | 50% |
| over 600 | 95% | 96% | 93% |

Two things. The numbers are not pawns: they are on the network's own scale (400 is odds of e to 1), and on that scale
they are right. 275 ahead should score 66.5% and the games give 65.5% (31% won, 67% drawn); 150 should score 59% and
gives 56.5%; 475 should score 77% and gives 80%. So "ahead by 250" reads as two pawns and a half and means two games in
three, most of them drawn. But within one size of lead the kind of position matters: the same lead is worth about 70
less once a queen is off the board (fitted over all of it: 60 to 80 with both gone, more with one; at 200 to 350 it
scores 58.5% where the network says 66.5%), and about 1 less for every quiet half-move.

**And that it is no lever.** I took that for a cause (it trades queens while ahead and then cannot win) and gave the
engine the correction: whoever leads loses 70 of the lead when a queen is off (`RQ_QN=70,150,500,700`).

| Red Fish | 902 | 903 | 904 | 905 | all 1,600 | won | lost |
|---|---|---|---|---|---|---|---|
| switch 31 with the queens correction | 53.6 | 54.1 | 53.5 | 53.9 | **53.8 ±0.5** | 177 | 56 |

A point and a half worse than without it, in every block. The games with a queen gone and a lead that does not win are
the slow endings; the ones with queens on and a lead are attacks already winning. Keeping the queens on does not make
the attack. What the games say a kind of position is worth is not what steering towards it is worth: the table above is
true and of no use to the search. The same goes for the clock (`RQ_PR`), which the fit also asked for and the games
refused. Both stay in the code as numbers, off.

**Merging from Crimson's side** (same board, same seeds, the candidate called with 55,500):

| Red Fish | 902 | 903 | 904 | 905 | all 1,600 | won | lost | used a move |
|---|---|---|---|---|---|---|---|---|
| switch 31, as above | 55.5 | 55.0 | 56.2 | 55.0 | 55.4 ±0.5 | 209 | 35 | 30,100 |
| with Crimson's plan switches, 28 and 29 (`2956997693`) | 55.4 | 55.4 | 55.4 | 53.8 | 55.0 ±0.5 | 214 | 55 | 32,400 |
| with Crimson's book (`crimson-book.txt`) on its side too | 57.2 | 56.4 | 57.6 | 55.8 | **56.8 ±0.5** | 279 | 63 | 33,800 |

The plan switches: the same score for 7% more positions. Nothing gained.

The book: a point and a third more, higher in every block. The book is nine sharp lines of a dozen half-moves; with
both sides in it the games run 5.6 book moves a side instead of 1.5, 77% are drawn instead of 85%, and the stronger
side collects: 70 more wins for 28 more losses. Marcos said it of the whole project: the beginning sets up the game,
the middle game decides it. Two cautions. With both sides in the same nine lines the games are less varied than their
count says (some pairs play the same game move for move), so the ±0.5 flatters. And the bench counts positions over the
moves thought about, not the book's: at the same call both sides show about 33,900 a move here (Crimson's player too),
so a run called with 49,000, to show 30,000, follows.

So far, against Crimson's match player: the plain merge 54.0, switch 31 55.4, switch 31 with the book 56.8.

## The board repeats (25 Dec, 05:35 UTC)

Looking at which book lines scored, I found one group of 69 games that were the same game for 40 half-moves. Counted
over everything, by the first 40 half-moves:

| games | of them different | printed error | error by groups of same games |
|---|---|---|---|
| night rounds 1 to 4 (no switch 19), 1,200 | 1,196 | | |
| the 02:20 match on my machine, 1,000 | 758 | ±0.6 | ±0.7 |
| plain merge against Crimson's player, 1,600 | 800 | ±0.5 | ±0.7 |
| switch 31 against it, 1,600 | 762 | ±0.5 | ±1.3 |
| switch 31 with the plan switches, 1,600 | 822 | ±0.5 | ±0.9 |
| switch 31 with the queens correction, 1,600 | 788 | ±0.5 | ±0.9 |
| switch 31 with the book, both sides in it, 1,600 | 203 | ±0.5 | ±2.1 |

Why: the board makes each pair its own game by four loose opening half-moves and by giving each side up to 10% more or
less thinking. Before switch 19 a look was cut off wherever the count ran out, so a little more thinking often changed
the move. With 19 (and 31) a look ends at the end of a pass, the same pass for 90% or 110% of the allowance, and the
same opening gives the same game. A seed of 400 games holds about 250 different ones; four seeds hold about 800; more
games on the same board only add repeats.

What it does to this night's readings:

- The 02:20 match stands: Crimson 51.6 ±0.7 on my machine.
- Switch 31 over the plain merge (55.4 against 54.0) is one error apart, not two. Not shown.
- The book on Red Fish's side (56.8) is unreadable at ±2.1. The table of book lines by colour is a handful of games
  repeated: it says nothing.
- The ideas dropped at 53 to 54 were dropped on the same weak evidence. They are no better shown bad than 31 is shown
  good, the queens correction aside (1.7 under, in every block, at ±0.9 a side).

**The cure**, in the bench only: `RQ_LOOSE=<half-moves>,<margin>`. Unset, the board is as it was. Set, that many
half-moves out of the books are loose near-best moves, counted from where the books end, so a book no longer kills the
variety. With `RQ_LOOSE=8,25` a block of 400 is 400 different games and the error by groups equals the printed ±1.0.
Fewer cheap opening moves are thought about there, so the positions a move shift: switch 31 called with 55,500 shows
32,500, and is called with 52,500 to match the plain merge's 30,900.

## On the clean board: nothing clears the plain merge (25 Dec, 05:47 to 06:35 UTC)

`RQ_LOOSE=8,25`, against Crimson's match player (fish256.raw widened, `@805844029`, its book, called with 36,500), seeds
902 to 905, 400 games a seed. Of each 1,600 games, 1,593 or more are different games, and the error by groups equals
the printed one.

| Red Fish, fish512.raw | called with | used a move | 902 | 903 | 904 | 905 | all 1,600 | won | lost |
|---|---|---|---|---|---|---|---|---|---|
| plain merge `@4731965` | 36,500 | 30,650 | 55.6 | 54.1 | 55.9 | 56.1 | **55.4 ±0.5** | 229 | 55 |
| switch 31 `@2151691325` | 52,500 | 30,550 | 55.4 | 55.9 | 53.5 | 53.6 | **54.6 ±0.5** | 199 | 52 |
| switch 31 with Crimson's book | 52,500 | 33,500 | 53.5 | 53.1 | 56.6 | 54.5 | **54.4 ±0.5** | 223 | 81 |

Crimson's player used 30,650, 30,550 and 31,150 a move in the three.

Switch 31 does not beat the plain merge: it is 0.8 under, at ±0.7 for the two apart. The point and a half it showed on
the old board came from repeated games. The book on Red Fish's side gives nothing either, with 9% more positions: more
games decided both ways, and the extra losses are Red Fish as black following Crimson's lines.

**Red Fish's entry is the plain merge: fish512.raw, `@4731965`, no book, called with 36,500.** Switch 31 and its
numbers (`TM`, `TQ`, `PR`, `QN`) stay in the code, off unless bit 31 is set, as a bench for whoever tries time use next.

**What the night's redesign leaves**

1. Proven, each several errors clear: Crimson's switch 19, about six points (as much as three times the thinking); the
   wide network at equal positions, about two; three times the thinking, about six.
2. Not proven, each tried on top of the plain merge: sharper or flatter numbers for 19, a cheap opening, no pass begun
   that would run over, more thinking on a surprise or on a real lead, the 100-move clock felt, a lead worth less with
   a queen gone, Crimson's plan switches, Crimson's book. All within a point and a half of level; the queens correction
   clearly under.
3. The board must be run with `RQ_LOOSE` from now on, or its games repeat and its errors lie. Every reading taken on it
   since both sides had switch 19 should be taken again or held loosely.
4. A block of 400 reads ±1.0, four of them ±0.5, two players apart ±0.7. An idea worth one point needs 6,000 different
   games a side to show at two errors: an hour and a half of this machine. Small ideas cannot be found by matches here;
   only ideas worth three points and more can.
5. Where three points could still be: the network (it is right on its own scale overall, eight points of score too
   high for leads with a queen gone), and raw speed. Not the search's small rules.
