# Openings: what the tree says, and what play says of the tree (24 Dec, evening)

Marcos: "the beginning marks the setup the game is going to have. Of course games are decided by the middle game."

## In short

- **The first moves are level.** The tree ranks 1. a4 first (52%) and the knight moves last (48%), but played out the difference is not
  there. No first move is a mistake; none is an advantage.
- **Twelve moves in six of the book's lines should be replaced.** They are large and concrete (three are a capture the book walks past),
  and they held when played out: +14 points (±2.8) for the side that changes.
- **The tree's many small preferences for a pawn move over a piece move are the network's taste, not a finding.** The look says each is
  worth about 3 points; played out, all 26 of them together gain nothing (+0.2 ±1.3). Red Fish likes pawns up the board more than play
  rewards, and looking longer does not cure it.
- **A setup is worth about 5 points either way at this depth, not 33.** The gap seen at 1,500 positions a move was mostly the short
  thinking: the same lines played out at 60,000 mostly run from 40 to 60 for white (two stand out, 29 and 68, each good to 7 or 10).
- **Most of our 38 lines lead to the same kind of middle game.** Nine differ in what happens to the red queens (they come off early, or
  stay on); nine more only in tempo (a slow build, or an early clash); twenty look alike. An opening's intention, where it has one, is
  mostly this: does it trade the red queens or keep them.
- **Trading the red queens is how a game is held; keeping them is how it is won.** Where both fall within 20 moves, 10% of games are
  decided; otherwise 26%.

## How it was made, and how far to trust it

- **The tree** (`lab tree`, `tree.txt.gz`, read with `treeread.py`; its full reading is `tree-read.txt`): 70,198 positions from the start.
  Each was looked at for 300,000 positions (about 13 half-moves) by the wide champion (`fish512.raw`, switches 37), and values were carried
  back up, so a move is worth what follows it under both sides' best play as far as the tree goes (up to 11 moves each). The 38 book lines
  went in first; half of the last hour went on what follows their ends. Values are for white, in hundredths of a pawn as the network
  counts them (100 is about 6 points of result).
- **The longer look** (`claims-deep.txt`): wherever the tree preferred another move to the book's by 40 or more, both were looked at for
  3 million positions. 98 of 121 held by 30 or more; none turned round. In 88 of the 98 the tree's move is a pawn move.
- **Played out** (`claims-played.txt.gz`; 20 different games from each side of a choice, 100,000 positions a move, four loose moves first):

| which of the tree's claims | by the long look | played out, for the side that changes |
|---|---|---|
| the five largest (after move 1) | +99 to +148 | **+14.0 ±2.8** |
| all 26 "pawn where the book moved a piece" (12 games a side, `pawn-or-piece-played.txt.gz`) | +30 to +69 | **+0.2 ±1.3** (10 better, 8 worse, 8 the same) |
| five of those 26, first try (20 games a side) | +48 to +63 | -5.5 ±2.9 |
| 1. a4 in place of 1. b3, 1. Nc3, 1. Na3 | +42 to +51 | **-5.0 ±3.1** |

  So a claim of about 100 or more is real. A pawn move the look prefers by 30 to 70 gains nothing in play: not worse, as the first five
  suggested, but not the 3 points the look promises either. Between 80 and 95 nothing was played out, and the first-move figure rests
  on 60 games a side: thin.
- **A long look and play agree on the lines as wholes, loosely**: across the 38 lines, the tree's value at a line's end against its score
  played out at 60,000 positions, 0.47 (with 14 games a line the most it could show is about 0.7).
- **A trap I fell into first**: from one position the engine plays the same game again and again (my first 1,440 middle games had a median
  of 7 different games in 30). Those were thrown away. `lab mid` now gives every game four loose moves and each side a slightly
  different amount of thinking; all 14 games a line below are different.

- **The 98 places by class** (each confirmed by the 3-million look): 34 are a first move (all under 80, the same few moves counted once a
  line); 12 are later moves of 80 or more (2 a pawn for a piece, 7 a pawn for another pawn move, 3 a piece move); 52 are later moves of 30
  to 79 (26 a pawn for a piece, 19 a pawn for another pawn move, 7 a piece move). Played out so far: 5 of the 12, all 26, 3 first moves.
- **The check, for any network**: `pawn-or-piece.txt` holds all 26 "pawn for a piece" places and the 12 large ones, each as the position
  after the book's move and after the tree's. Build `lab.cpp` for the network's width, then
  `lab mid <net> pawn-or-piece.txt 100000 20 18 <ends> out.txt` (1,520 games, about 50 minutes on four threads) and
  `python3 claimsread.py out.txt`. The measure of a network is whether its long look and its play agree: here the look promises about +3
  for "pawn-for-piece" and play gives +0.2 ±1.3, while "big" keeps +14. A network without the leaning would not prefer those pawn moves
  in the first place, so the sounder test is to build its own tree's claims the same way and play them out.
  The players here were the wide champion on both sides; with another network the games change, not the positions.

## The first move

| move | by the tree, for white | the tree's main line |
|---|---|---|
| 1. a4 | +27 (52%) | 1. a4 d6 2. b4 Qd8 3. d3 c7 4. a5 a6 5. c4 |
| 1. d4 | 0 (50%) | 1. d4 a6 2. c4 d6 3. b4 a5 4. b5 c6 5. Qd2 cxb5 6. cxb5 |
| 1. c4 | 0 (50%) | 1. c4 a6 2. Nc3 c6 3. d4 Qc7 4. Qd2 d6 5. Rc1 |
| 1. b4 | 0 (50%) | 1. b4 a6 2. a4 a5 3. b5 c6 4. c4 b6 5. c5 cxb5 6. axb5 |
| 1. a3 | -13 (49%) | 1. a3 a6 2. c4 d6 3. b4 c6 4. d4 b6 5. Nd2 |
| 1. d3 | -26 (48%) | 1. d3 a6 2. c4 b6 3. Nc3 Qb8 4. d4 |
| 1. Na3 | -28 (48%) | 1. Na3 a6 2. c4 a5 3. d4 b6 4. c5 Qb8 5. Qd2 |
| 1. c3 | -28 (48%) | 1. c3 a6 2. b4 b6 3. a4 a5 4. d4 c6 5. Na3 |
| 1. b3 | -30 (48%) | 1. b3 a6 2. c4 c6 3. Qb2 d7 |
| 1. Nc3 | -32 (48%) | 1. Nc3 b6 2. b4 a6 3. Na4 Qa7 |

- Read this as the network's order of taste: two-step pawn moves, then one-step, then pieces. Played out from after 1. a4, white scored
  43% of 60 games; after 1. b3, 1. Nc3 and 1. Na3, 48% of 60. The whole table is inside four points, and play does not confirm its order.
- Black's answer by the tree is a two-step pawn move to nearly everything (...a6 or ...d6). The same caution applies.
- So every one of the book's ten first moves can stay. What an opening is must come from what follows, not from its first move.

## The book's 38 lines

By the tree at the line's end; then 14 different games played on from there at 60,000 positions a move (`middle-games.txt.gz`, read with
`midread.py`): white's score, how many are drawn, how often both red queens fall within 20 moves, how often a last pawn turns king, and
when the first capture comes. With 14 games a score is good to 5 or 10 points: the kind of game is steadier than the score.

| line | starts | by the tree, for white | played out, white | drawn | the red queens both fall within 20 moves | a king appears | first capture (half-move) | the kind of middle game | moves to replace |
|---|---|---|---|---|---|---|---|---|---|
| Wall Street Ram / Dancing Queen | 1. a4 b6 | +134 | 68 ±10 | 36% | 14% | 43% | 18 | the red queens stay on, a slow build | 5... a6 → c7 |
| Petrosian's Patience / Quiet Wedge Variation | 1. a3 d7 | +91 | 54 ±3 | 93% | 93% | 50% | 11 | the red queens come off |  |
| Petrosian's Patience / Dancing Queen | 1. a3 b6 | +88 | 50 ±5 | 86% | 71% | 43% | 14 | the red queens come off | 4... c6 → Qc4; 5. c4 → dxc6; 6... Qd3 → Qb7 |
| Oslo Window / Counter-Gate Defense | 1. d3 c6 | +83 | 43 ±7 | 71% | 29% | 14% | 14 | either way |  |
| Tal's Lance / Wedge Defense | 1. b4 d6 | +76 | 50 ±0 | 100% | 57% | 21% | 20 | either way, a slow build |  |
| Quiet Wedge / against Fischer's Gate | 1. c4 d7 | +64 | 46 ±3 | 93% | 36% | 43% | 14 | either way |  |
| Half Gate / against Petrosian's Patience | 1. a3 c7 | +57 | 50 ±7 | 71% | 21% | 29% | 14 | either way |  |
| Low Shield / against the Linares Window | 1. b3 b7 | +56 | 46 ±6 | 79% | 21% | 36% | 16 | either way |  |
| Sentry Knight / against Botvinnik's Sentry | 1. Nc3 Nc7 | +54 | 54 ±3 | 93% | 29% | 43% | 25 | either way, a slow build |  |
| The Seabiscuit / Dancing Queen | 1. Na3 b6 | +49 | 64 ±6 | 71% | 57% | 86% | 11 | either way |  |
| Botvinnik's Sentry / Karpov's Corner Defense | 1. Nc3 Na7 | +47 | 57 ±5 | 86% | 64% | 29% | 14 | the red queens come off |  |
| Oslo Window / Low Shield Variation | 1. d3 b7 | +37 | 50 ±9 | 57% | 29% | 36% | 16 | either way |  |
| Half Gate / against Havana Wicket | 1. c3 c7 | +37 | 46 ±6 | 79% | 21% | 36% | 15 | either way |  |
| Linares Window / Counter-Gate Defense | 1. b3 c6 | +34 | 57 ±9 | 57% | 57% | 43% | 18 | either way, a slow build |  |
| Havana Wicket / Counter-Gate Defense | 1. c3 c6 | +27 | 50 ±5 | 86% | 43% | 36% | 12 | either way |  |
| Wall Street Ram / Karpov's Corner Defense | 1. a4 Na7 | +24 | 46 ±3 | 93% | 43% | 36% | 8 | either way, an early clash |  |
| Oslo Window / Dancing Queen | 1. d3 b6 | +14 | 54 ±6 | 79% | 43% | 29% | 13 | either way |  |
| Botvinnik's Sentry / Quiet Wedge Variation | 1. Nc3 d7 | +7 | 61 ±5 | 79% | 71% | 57% | 6 | the red queens come off, an early clash |  |
| Linares Window / Karpov's Corner Defense | 1. b3 Na7 | +0 | 54 ±6 | 79% | 43% | 43% | 17 | either way |  |
| Polgar Wedge / Dancing Queen | 1. d4 b6 | +0 | 29 ±7 | 57% | 50% | 71% | 17 | either way | 3... Na7 → c6; 6. c4 → d5 |
| Rook's Ram / against the Seabiscuit | 1. Na3 a6 | +0 | 46 ±3 | 93% | 21% | 21% | 22 | either way, a slow build |  |
| Fischer's Gate / Karpov's Corner Defense | 1. c4 Na7 | -1 | 46 ±3 | 93% | 71% | 29% | 12 | the red queens come off |  |
| Polgar Wedge / Rook's Ram Variation | 1. d4 a6 | -1 | 57 ±5 | 86% | 50% | 43% | 6 | either way, an early clash |  |
| The Seabiscuit / Twin Rims Variation | 1. Na3 Na7 | -6 | 50 ±7 | 71% | 43% | 29% | 12 | either way |  |
| Polgar Wedge / Rook's Step Variation | 1. d4 a7 | -6 | 50 ±5 | 86% | 50% | 57% | 14 | either way |  |
| Havana Wicket / Wedge Defense | 1. c3 d6 | -8 | 43 ±7 | 71% | 29% | 14% | 41 | either way, a slow build |  |
| Petrosian's Patience / Wedge Defense | 1. a3 d6 | -16 | 43 ±5 | 86% | 43% | 29% | 14 | either way |  |
| Fischer's Gate / Spassky's Mirror | 1. c4 c6 | -17 | 57 ±5 | 86% | 14% | 14% | 8 | the red queens stay on, an early clash |  |
| Tal's Lance / Low Shield Variation | 1. b4 b7 | -19 | 46 ±8 | 64% | 50% | 50% | 13 | either way |  |
| Tal's Lance / Quiet Wedge Variation | 1. b4 d7 | -24 | 50 ±5 | 86% | 14% | 36% | 13 | the red queens stay on |  |
| Linares Window / Rook's Step Variation | 1. b3 a7 | -25 | 54 ±3 | 93% | 43% | 43% | 10 | either way |  |
| Havana Wicket / Rook's Step Variation | 1. c3 a7 | -38 | 50 ±5 | 86% | 50% | 43% | 16 | either way |  |
| Botvinnik's Sentry / Closed Gate Variation | 1. Nc3 c6 | -43 | 43 ±7 | 71% | 36% | 36% | 13 | either way | 2... c5 → a6; 3. d5 → dxc5 |
| Fischer's Gate / Tbilisi Shield | 1. c4 b6 | -50 | 50 ±0 | 100% | 57% | 50% | 13 | either way |  |
| Rook's Step / against the Seabiscuit | 1. Na3 a7 | -64 | 43 ±7 | 71% | 21% | 36% | 20 | either way, a slow build | 6. Nc3 → Nxd6 |
| The Seabiscuit / Wedge Defense | 1. Na3 d6 | -66 | 43 ±5 | 86% | 21% | 29% | 14 | either way |  |
| Wall Street Ram / Bear Defense | 1. a4 a6 | -96 | 39 ±5 | 79% | 29% | 50% | 24 | either way, a slow build | 2. d3 → a5; 5... d6 → axb4; 6. Qb2 → b5 |
| Rook's Ram / against the Linares Window | 1. b3 a6 | -130 | 39 ±5 | 79% | 14% | 29% | 16 | the red queens stay on |  |

**The moves to replace** (each 80 or more by the 3-million look; the first five were played out, four of them clearly better):

| line | the book plays | better | by the long look | played out |
|---|---|---|---|---|
| Botvinnik's Sentry / Closed Gate | 3. d5 | 3. dxc5 | +148 | +12.5 ±5.2 |
| Botvinnik's Sentry / Closed Gate | 2... c5 | 2... a6 | +109 | +12.5 ±6.3 |
| Rook's Step against the Seabiscuit | 6. Nc3 | 6. Nxd6 | +105 | +25.0 ±6.6 |
| Polgar Wedge / Dancing Queen | 3... Na7 | 3... c6 | +99 | +17.5 ±5.9 |
| Petrosian's Patience / Dancing Queen | 4... c6 | 4... Qc4 | +110 | +2.5 ±7.5 |
| Petrosian's Patience / Dancing Queen | 5. c4 | 5. dxc6 | +99 | not played |
| Wall Street Ram / Bear Defense | 5... d6 | 5... axb4 | +96 | not played |
| Wall Street Ram / Bear Defense | 2. d3 | 2. a5 | +91 | not played (the duo's find, +11 when replayed) |
| Wall Street Ram / Bear Defense | 6. Qb2 | 6. b5 | +91 | not played |
| Polgar Wedge / Dancing Queen | 6. c4 | 6. d5 | +91 | not played |
| Petrosian's Patience / Dancing Queen | 6... Qd3 | 6... Qb7 | +86 | not played |
| Wall Street Ram / Dancing Queen | 5... a6 | 5... c7 | +84 | not played |

- A line changed at move 2 or 3 is a different line after it: its later moves need writing again, not only the one move.
- The other 86 moves the long look would change (30 to 79, nearly all a pawn move) are in `claims-deep.txt`. Do not change the book on
  them: that is the kind that gained nothing when played out.

## Lines the tree plays that the book does not have

The tree's own main lines after the five best first moves and black's two best answers, played out the same way:

| the tree's line | played out, white | drawn | the red queens both fall within 20 moves | a king appears | first capture (half-move) | the kind of middle game |
|---|---|---|---|---|---|---|
| 1.b4 b6 2.c4 a6 3.c5 Qb8 4.a4 Na7 5.Na3 | 57 ±5 | 86% | 21% | 29% | 11 | either way |
| 1.c4 a6 2.Nc3 c6 3.d4 Qc7 4.Qd2 d6 5.Rc1 | 57 ±7 | 71% | 36% | 36% | 18 | either way, a slow build |
| 1.a4 d6 2.b4 Qd8 3.d3 c7 4.a5 a6 5.c4 | 54 ±3 | 93% | 43% | 43% | 17 | either way |
| 1.d4 a6 2.c4 d6 3.b4 a5 4.b5 c6 5.Qd2 cxb5 6.cxb5 | 54 ±3 | 93% | 43% | 14% | 21 | either way, a slow build |
| 1.a3 a6 2.c4 d6 3.b4 c6 4.d4 b6 5.Nd2 | 54 ±6 | 79% | 36% | 36% | 7 | either way, an early clash |
| 1.a4 a6 2.a5 Na7 3.d4 c7 4.c4 b6 5.Qc3 | 50 ±7 | 71% | 29% | 29% | 23 | either way, a slow build |
| 1.a3 d6 2.a4 c6 3.c4 Nc7 4.d4 c5 | 50 ±0 | 100% | 50% | 43% | 9 | either way |
| 1.d4 d6 2.a4 c6 3.a5 Bb7 4.c3 Qd8 5.Qc2 | 43 ±5 | 86% | 21% | 36% | 12 | either way |
| 1.b4 a6 2.a4 a5 3.b5 c6 4.c4 b6 5.c5 cxb5 6.axb5 | 39 ±5 | 79% | 57% | 71% | 7 | either way, an early clash |
| 1.c4 d6 2.b4 a6 3.Qb2 b6 4.d4 Qa7 5.Bb3 | 39 ±7 | 64% | 7% | 29% | 10 | the red queens stay on |

Three have a character and no name yet:

- **1. b4 a6 2. a4 a5 3. b5 c6 4. c4 b6 5. c5 cxb5 6. axb5**: the pawns meet at once and the board empties (6 men left twelve moves
  later, against 11 or 12 elsewhere); a last pawn turns king in 71% of its games. Black did well from it (white 39 ±5).
- **1. c4 d6 2. b4 a6 3. Qb2 b6 4. d4 Qa7 5. Bb3**: both red queens come out early and stay on (both fall in only 7%); the most decided
  of the ten (36% of games won by someone).
- **1. d4 a6 2. c4 d6 3. b4 a5 4. b5 c6 5. Qd2 cxb5 6. cxb5**: a slow build (first capture after the line at half-move 21), a king
  seldom (14%), nearly always drawn (93%).

The names are Marcos's to give.

## The middle game: Kotov's elements, redrawn

From the 672 different games above (80% drawn, 65 half-moves long on average). What is measured says so; the rest is marked as a guess.

**What the games did** (results, not opinions):

| in a game | how often | decided, of those | decided, of the rest |
|---|---|---|---|
| both red queens fall within 20 moves | 39% | 10% | 26% |
| neither red queen ever falls | 40% | 26% | 16% |
| exactly one falls | 5% | 35% | 19% |
| a last pawn turns king | 38% | 18% | 21% |
| a pawn is crowned | 6% | 71% | 16% |
| a red queen is crowned back | 3% | 45% | 19% |

**What a position's parts are worth** (one more of each, everything else level, in points of result out of 100, by the look taken at
that move in those games: the network's judgement at depth, so its liking for pawns is in the pawn rows):

| | 13-16 men | 9-12 | 5-8 |
|---|---|---|---|
| knight | +1.2 ±0.9 | +9.6 ±2.3 | +17.1 ±2.3 |
| bishop | +0.3 ±1.3 | +9.3 ±2.3 | +16.7 ±2.4 |
| rook | +1.8 ±1.4 | +7.4 ±3.1 | +15.8 ±3.4 |
| red queen | +1.7 ±2.4 | +9.5 ±3.3 | +38.1 ±4.2 |
| a pawn one row further | +1.2 ±0.1 | +1.4 ±0.1 | +1.7 ±0.5 |
| a pawn 5 rows up or more, with something to crown into | +0.3 ±1.1 | +0.5 ±2.0 | +13.6 ±2.5 |
| a red queen with one pawn or none behind her | none seen | -7.8 ±2.3 | -23.0 ±4.1 |

(With 13 to 16 men on, material is nearly always level in these games, so the first column says little.)

1. **Lives in place of king safety. Measured.** A red queen is worth less the fewer pawns stand behind her: 8 points less with 9 to 12
   men, 23 less with 5 to 8. Kotov's king safety becomes "how many lives are behind the queen": her pawns are her insurance, and taking
   them is the attack.
2. **The exchange of red queens decides what kind of game it is. Measured.** With both off early, one game in ten is decided; with them
   on, one in four. The side that is worse, or content with a draw, trades them; the side playing to win keeps them. This is the
   element an opening's intention should be built on.
3. **The eaten pile as ammunition. Measured, but late.** A far pawn with something to crown into is worth 14 points more with 5 to 8 men
   left, and nothing before that. A crowning happens in only 6% of games and decides 71% of them. So a trade arms the pawns in the
   ending, not in the middle game.
4. **Late, a man is a man. Measured.** With 5 to 8 men a knight, a bishop and a rook are worth the same (16 to 17 points): near two
   against one the count matters more than the kind. By this measure a rook for a knight costs nothing then.
5. **The last pawn turned king. Measured in part.** It happens in 38% of games, usually around move 20 of the middle game, and those
   games are decided no more often than the others (18% against 21%). Whether to leave the second-to-last pawn alive is not measured:
   a guess that it matters, no more.
6. **Pawns up the board. In doubt.** The network gives a row 1.2 to 1.7 points; play gave less wherever it was tested here. Until the
   network is taught otherwise, treat "space" as worth less than Red Fish says.
7. **Open lines, weak squares, the centre. Not measured.** POSITIONAL.md's "the centre is closed, play on the flanks does not carry
   over" stands as it was, from short games.

## What this says about Red Fish, and what is next

- **The network leans to pawn moves and a long look inherits the leaning** (about 3 points promised where play gives none). Lessons made
  by looking again with the same network will keep it. What can correct it is the result of games played at real depth, weighed more than a tenth (`WEIGH`), and a test made for
  it: a pawn move against a piece move, played out.
- **The tree is worth building again once the network is better**: every position is kept in `tree.txt.gz` (`lab tree` goes on from
  the file), so it can be looked at again. Its large claims are sound now; its small ones wait for a network without the leaning.
- **An opening's intention needs more games than 14 a line** to be told apart: 60 to 100 different games a line, at 60,000 positions or
  more, would show which of the 38 really differ in the middle game they lead to. That is the next step for the book.

---

# Earlier: what Red Fish said about openings from short games (24 Dec, morning)

Red Fish against itself, 3,000 positions a move, white's score. It is young: three rounds of self-teaching.

- **First moves** (1,000 games each, ±1.1): c3 52.6, a4 52.5, c4 51.4, d4 50.0, d3 49.9, a3 49.8, Na3 49.8, b4 48.9, b3 48.7, Nc3 48.2.
- **Black's best answer** is a6 (Rook's Ram) to nine of the ten; c6 to Na3.
- **The book's lines** (38, 456 moves): 15 moves gave up half a pawn or more, none a pawn and a half. Played on from where each ends (250 games
  each, ±2.3), best for white: Wall Street Ram / Dancing Queen 59.6, Oslo Window / Counter-Gate 58.2. Best for black: Rook's
  Ram against the Linares Window 35.0, Wall Street Ram / Bear Defense 41.0.
- **Pawns first** scores 52.8 against pieces first (2,000 games, first 3 or 5 moves).
- **What predicts the result at move 6**: how far the pawns are, more than squares hit or moves to choose from. By move 15, what
  is on the board first, then the pawns, then the middle rows.
- **Plans** against no plan (±1.1; control 49.0): two pawns run 50.8 and one home, two run 50.5 (2,400 games each, ±0.8); keeping the red queen
  back like a king 46.7 when leaned on hard.

A lesson: start test games from varied positions (3 to 7 loose moves). With 1 to 3, the same few games repeat, and a control that
should score 50 scored 56.
