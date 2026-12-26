# The league, the book duo and the puzzle duo

Marcos, 24 Dec: six Red Fishes of two (one plays, one judges), shuffled, to grow openings with a purpose; a duo on the
book we have; a duo on the puzzles, "Red fish white against black red fish, not some easy one. Judges and all".

## Setting up on a fresh machine

From `scripts/red-queen/redfish/full`, with `<work>` any folder outside the repo:

```
F="-Ofast -fno-finite-math-only -march=native -std=c++20 -fopenmp -w"
g++ -DHIDE=512 $F train.cpp -o <work>/train && g++ -DHIDE=512 $F league.cpp -o <work>/league
cd <work> && ./train ends ends.bin          # the endings of four pieces, 155 MB, about half a minute: too big for the repo
ONLY=1 ./train learn 1200 ends.bin <repo>/fish512.raw /dev/null 1800 - base.rec      # games to mix into the teams' lessons
mkdir a && ./league run <repo>/fish512.raw 6000 a ends.bin 3000 base.rec             # stops on time, goes on from the folder when run again
./league report a          ./league merge <out> a b          ./league book a <net> <rival> 1200 1000 ends.bin [b]
./league again <net> <net> <repo>/book-lines.txt <repo>/duo-first-look.txt ends.bin 400 1500 5      # the duo's finds and the book's lines, replayed
./league early <net> <rival> 700 1000 30000 8 ends.bin                                                 # what longer thought is worth, and where
```

It saves after every round, so a run that is cut short loses one round at most (`ROUND`, 3,000 games).

## What we learnt before the big run (24 Dec)

- **The exam must be unseen.** The teams scored 64% against the champion they started from, over some 500 games, and it
  meant little: those games fed the archive too, so it knew what beats that one opponent. Against a network that never
  met it, the archive did no good: 53.5% with it, 55.1% without (1,200 games each, ±1.1). Exam games no longer teach anything.
- **Take the move tried most, not the one that scored best.** The best of many small samples is mostly luck (`settled`).
  It is the sounder rule, but it did not save the first archive: 53.3% the same way. Too few games stand behind it.
- **6,000 games is a start, not a tradition.** A game stayed in the archive 2.3 moves.
- **No wandering on the full board.** In all 338 draws of 600 games Red Fish thought itself level at the end; they end by
  repeating (275), with no move left (50) or after 100 quiet half-moves (13). Nothing to mend there.
- **More of the same lessons stopped helping.** 4.3 million new positions of the wide network's own play, studied twice: 48.6%
  against the version before (1,600 games). What comes next has to come from other rivals and other openings.

## The second stop (24 Dec, noon)

A second league with the exam kept apart: three rounds, 8,250 games. `book` plays 1,000 games each way against a network that
never met the archive, both starting with the same loose moves.

| | with the archive | without |
|---|---|---|
| first league (exam mixed in), best-scoring move | 53.5 | 55.1 |
| first league, most-tried move | 53.3 | 55.1 |
| second league | 53.2 | 54.3 |
| both merged | 53.8 | 54.3 |

- Some two moves a game come from the archive. All four are about a point below, none far enough to be sure of (±1.2 each).
- **Leagues lock on to what won early.** The first scored 1. a4 at 39% (613 games), the second at 51% (3,293): the first had found a4 c6 a5
  a7 for black (66% in 430 games). Played out by two other networks, white keeps 52% there: it was a trick against its own opponents.
- **A test game must begin fairly.** The loose first moves came from a short look, and one trap filled the test: after 1. b4 a6 it walked white
  into 2. a4 a5 in 56 of 200 games, and b4 came out at 36%. With each loose move checked by a proper look (`loose`), 44 to 50%. The book duo
  (`duo-first-look.txt`) was measured the old way: treat its finds as leads until `again` has replayed them.
- First moves, fair start, 200 games each (±2.5): d4 54, a4 54, c4 50, d3 49, a3 47, c3 47, b4 47, b3 46, Na3 44. Close to level.
- **Where longer thought pays** (`early`: 700 pairs of games, 30,000 positions a move against 1,000, only in some of one side's moves): moves 3 to 5
  +1.9 (±1.9), 3 to 10 +1.4 (±2.0), 3 to 17 +13.2 (±2.0). It says that this network, looking longer, does not find better opening moves. It does
  not say that openings don't matter: the same eyes judge the position a long look reaches. Marcos: "the beginning marks the setup the game is
  going to have. Of course games are decided by the middle game." What a setup is worth has to be measured by the middle games it leads to.

## The book, replayed fairly (`book-replayed.txt`)

Each of the 38 lines played on from its end, and each of the duo's 34 best finds against the book's move from the same position: 400 games
each, half by the wide champion and half by the narrow one widened, loose moves checked (±1.8 a line).

- **The setup matters, a lot.** White's score at the end of a line runs from 35.6 (Wall Street Ram / Bear Defense) to 68.9 (Petrosian's
  Patience / Quiet Wedge), mean 50.9, spread 6.6. Thirty times the thinking over a whole game is worth 27 points; the gap between the best
  and the worst setup in our own book is 33.
- **Pawns further up go with better scores**: across the 38 lines, rows ahead against score, 0.56. The two networks agree on the lines (0.66).
- **The duo's finds shrank, as the best of many does**: +10.1 on average when found, +2.2 replayed. 11 of 34 held (3 points or more, both
  networks agreeing), 2 turned round. The ones that held best:

| line | the book plays | better | by |
|---|---|---|---|
| Botvinnik's Sentry / Closed Gate, black | 2... c5 | 2... b6 | +20.1 |
| Wall Street Ram / Bear Defense, white | 2. d3 | 2. a5 | +11.0 |
| Fischer's Gate / Spassky's Mirror, black | 3... Ba6 | 3... Qc7 | +8.9 |
| Tal's Lance / Low Shield, white | 2. Qa3 | 2. c4 | +7.4 |
| Botvinnik's Sentry / Quiet Wedge, white | 2. Nb5 | 2. a4 | +6.8 |
| Polgar Wedge / Rook's Step, white | 2. a3 | 2. d5 | +6.8 |
| Havana Wicket / Counter-Gate, black | 3... Bc8 | 3... a6 | +6.0 |

Six of the seven are a pawn move where the book moved a piece or a quieter pawn. Still measured at 1,500 positions a move.

## The puzzle duo

Both sides Red Fish, 4,000 looks a move, neither with anything written down; the judges know each puzzle solved to the end.
White learnt from 2,798 boards made up and solved, never from the puzzles, and from one fact: what is lost stays lost
(`least`). Before that, a won queen wandered for ever, sure of a cheaper win.

- White wins 237 of 280 against Red Fish, 181 against the answers written down in the app.
- Black can make it lose its way in 111; in 92 of them without giving anything up. The app's black already does in 77. 17
  puzzles have a free surprise it doesn't use: 2 40 48 50 71 72 135 199 227 228 244 246 253 254 255 259 267.
- Shown its mistakes by its judge, white ends up with no way past it in 277 (not yet on 23, 44 and 138, within the limits of the run).
- As black, the lessons changed nothing: best answer 90.6% on puzzles new to both (91.0% before), 92.7% on the rest (91.8%).

**It was not short of looks, it stopped looking** (24 Dec, night). A ladder of looks against the answers written down:
4,000 a move 181 won and 97 at par (the best points in the fewest moves), 16,000 180 and 93, 64,000 181 and 94. The
head stopped deepening as soon as a look met no position new to it, which after a move or two was at once, so a
bigger allowance bought nothing. Now it stops only when nothing it stands on is the network's judgement, every line
played to its end (`soft` in `duo.cpp`; `OLD=1` keeps the old rule and replays the old 280 games exactly):

| at 4,000 looks, all 280 | won against the written answers | at par | lets the win slip | wanders, never finishing | won against Red Fish's black | time |
|---|---|---|---|---|---|---|
| the old stop | 181 | 97 | 77 | 22 | 237 | 1 min |
| the new stop | 227 | 201 | 38 | 15 | 256 | 12 min |

48 puzzles gained, 2 lost (67, 199). `LEAGUE.md`'s numbers above are the old stop's. `LEAN=1 duo play ...` plays only
the two games, without the judges' hunt for surprises.

**The puzzle match** (24 Dec, 9:14 to 9:40 pm; Marcos: "a heavier fat red fish against a fat crimson fish on puzzles",
then "Crimson is white, red is black. Always each trying to beat each other"). On every puzzle Crimson plays white
against Red Fish's black, 16,000 looks a move each, on the three machines at once (`duo duel`, `CW=1`; the games are in
`../duel/match/fat16.json`). On the puzzles the two are one network (`puzzle-taught.net`); what differs is how the
looks are spent: Red Fish evenly, Crimson unevenly (`Head::enough`, its switch 19 carried over). Each game is set
against the solved answer (par: the points white must give up, then the moves):

| all 280 | puzzles |
|---|---|
| Crimson won | 257 |
| exactly the solved answer | 194 |
| Crimson better than the solved answer (Red Fish's black slipped) | 25 |
| Red Fish ahead: Crimson did not win | 23 |
| Red Fish ahead: Crimson won, at more points or moves | 38 |

Marcos: "Let me know if fat red fish is able to beat consistently on a puzzle at crimson." Every puzzle where Red Fish
was ahead was played again at 4,000 and 8,000 looks, and at 48,000 where the time allowed (`again*.json`; the table,
a puzzle a line, is `ahead.txt`). Ahead at every weight, 36: 9 (Kinder); 23, 31, 36, 40 (School); 44, 46, 48
(University); 71, 77 (Pairs); 89 (Pressure); 120 (Intrigue); 126, 129, 130, 131, 139 (Hunters); 180 (Gridlock); 191,
194, 195 (Grandmaster); 217, 219 (Capablanca); 226, 233, 234 (Kasparov); 246, 247 (Magnus); 264, 267, 271, 272, 275,
276, 277, 280 (Bobby Fischer). In twelve of them Crimson never wins (23, 31, 44, 89, 126, 129, 131, 233, 234, 246,
267, 271). The other 25 flip with the weight.

What it says, and what it does not:
- The solved answers stand: every puzzle is still won as written. Where Red Fish holds, it is white's head that does
  not find the win. So the match measures how hard the win is to find, which is what a rating should hold.
- Seven of the twelve never won are puzzles whose win costs white 11 to 15 points (23, 44, 126, 131, 233, 246, 267).
  Of the four looked at (23, 44, 126, 233) both heads lose the same way at every weight, in 44 by pushing the pawn
  into the queen on the first move: the head's blind spot, not black's defence. To look into before those are
  re-rated.
- As players the two are level. Both ways round on 80 puzzles at 16,000 (`bothways16.json`): the white that thinks
  evenly won 73, the one that thinks unevenly 71; Crimson's own machine, a third weight included, had them at 70 wins
  of 80 each. Uneven thinking has nothing to buy where a puzzle is solved to its end inside the allowance, which is
  most of them, and it used about a fifth fewer looks for the same allowance.
- From the two sessions, to try: black, among moves that all lose, picks the one that leaves white the fewest winning
  replies; white spends more when its line stops making progress, not when its judgement falls (here the network
  says "won" long before the win is found).

**White's blind spot was a scale** (25 Dec). What a win costs was set against white's points alone (`full`), so one that left black's
pieces standing could score worse than losing (13 lost of a "full" of 6 is 1.73; a loss is 1): 32 of the 280, 9 of the 12 never won
above. It is set against both sides' points now (`all`), and the network sees what is gone and what there was (428 inputs). Taught
again for 15 minutes on 2,803 boards made up, white against the written answers:

| looks a move | played | won | exactly the solved answer |
|---|---|---|---|
| 250 | 280 | 211 | 92 |
| 1,000 | 280 | 245 | 155 |
| 4,000 | the 195 not at par on both | 184 | 142 |
| 16,000 | the 53 still not | 51 | 33 |

At 4,000, 269 of 280 won (227 before) and 227 at par (201); in the end 278, all but 44 and 233 of that night's numbers, 260 at par.
The seventeen "free surprises" went with it: hunted again among all the answers as good as the best (`FREE=1`), black's written
answers are already the tricky ones. `puzzles/heads.json` keeps the ladder; it is the rating's third player (`puzzles/heads.mjs`).
`../duel/puzzles.txt` and the match keep that night's numbers, from before the reorder.
