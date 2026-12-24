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

## The puzzle duo

Both sides Red Fish, 4,000 looks a move, neither with anything written down; the judges know each puzzle solved to the end.
White learnt from 2,798 boards made up and solved, never from the puzzles, and from one fact: what is lost stays lost
(`least`). Before that, a won queen wandered for ever, sure of a cheaper win.

- White wins 237 of 280 against Red Fish, 181 against the answers written down in the app.
- Black can make it lose its way in 111; in 92 of them without giving anything up. The app's black already does in 77. 17
  puzzles have a free surprise it doesn't use: 2 40 48 50 71 72 135 199 227 228 244 246 253 254 255 259 267.
- Shown its mistakes by its judge, white ends up with no way past it in 277 (not yet on 23, 44 and 138, within the limits of the run).
- As black, the lessons changed nothing: best answer 90.6% on puzzles new to both (91.0% before), 92.7% on the rest (91.8%).
