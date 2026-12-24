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

## The puzzle duo

Both sides Red Fish, 4,000 looks a move, neither with anything written down; the judges know each puzzle solved to the end.
White learnt from 2,798 boards made up and solved, never from the puzzles, and from one fact: what is lost stays lost
(`least`). Before that, a won queen wandered for ever, sure of a cheaper win.

- White wins 237 of 280 against Red Fish, 181 against the answers written down in the app.
- Black can make it lose its way in 111; in 92 of them without giving anything up. The app's black already does in 77. 17
  puzzles have a free surprise it doesn't use: 2 40 48 50 71 72 135 199 227 228 244 246 253 254 255 259 267.
- Shown its mistakes by its judge, white ends up with no way past it in 277 (not yet on 23, 44 and 138, within the limits of the run).
- As black, the lessons changed nothing: best answer 90.6% on puzzles new to both (91.0% before), 92.7% on the rest (91.8%).
