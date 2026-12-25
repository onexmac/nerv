# The judge's record (Red Queen chat, 24 Dec, afternoon)

Marcos: "At 6pm my time we have to be done. Plan it based on that reference. Let's go."

Three sessions worked from 1:20 to 6 pm Costa Rica: Red Fish on the search at real depth (`SEARCH.md`), Crimson Fish on the
openings and the middle game (`OPENINGS.md`), and this one as judge, which also took the network. This file is the exam,
every verdict with its number of games, and what the day means.

## In short

- **The engine that plays is now `fish256.raw` with switches 1061** (`PLAYS` in `fish.hpp`; it was 37). It is 37 plus
  Red Fish's switch 10, memory in the capture search. Move for move it is no better (50.1% of 1,200 games, 50.4% of
  500 deeper ones), but it reads a tenth more positions a second, and a phone thinks by the clock. Candidate 2
  (`@13349`) is the open question: a point better than 37 at both depths, level with candidate 1 at the shallow one.
- **Nothing found today makes Red Fish clearly stronger at phone depth against itself.** Equal players draw 74 to 92% of
  their games there. What was found is speed and size, and two things the network gets wrong.
- **The narrow network is the phone's.** On equal time it is at least as good as the wide one at both depths.
- **At phone depth the network's size and its extra inputs hardly matter.** One a quarter as wide, taught from nothing in
  six minutes, plays as well per position; with the eight sets of extra inputs silenced as well, and given the 35% more
  positions it then reads in the phone build, it is level with the champion. So the phone engine can be a quarter of the
  size at the same strength.
- **Looking longer does not teach the network anything new.** Lessons made by looking again, far longer, with the same
  network changed nothing in play. Crimson Fish found why: the network over-values pawns up the board (it expects
  about 3 points from a pawn move where the book moves a piece; played out over 26 such places the gain is nil,
  +0.2 ±1.3) and a long look inherits the leaning. What can correct it is how games ended, from games played at real depth. Leaning four times
  harder on how our kept games ended did not help (they were played at 1,800 positions a move, too shallow to trust).
- **A network can now be taught again in a quarter of an hour** (`fresh.cpp`), so a change to what it learns from is a
  half-hour experiment, not a night.

## The exam

- Starting positions made here with seeds nobody else used, never trained or tuned on by anyone; none is in Crimson
  Fish's `starts-fair.txt`. Each is played both ways. The number of games is fixed before a candidate arrives. Thinking is
  counted in positions, never seconds. Switches are named on both sides. Memory is a million slots, as on the phone.
- **At 30,000 positions a move** (about 10 half-moves): 600 starts, 1,200 games. 430 are level (within 45 of level by a
  400,000-position look, 4 to 12 half-moves in) and 170 slightly uneven (46 to 110), because equals draw four games in
  five from level starts.
- **At 300,000 positions a move** (about 15 half-moves): 250 starts, 500 games. 50 level, 200 uneven (46 to 160): from
  level starts nine games in ten are drawn there and a test sees nothing.
- **A practice set** of 170 starts for the judge's own trials, apart from both: a trial network is chosen on practice
  and only then examined.
- The files are in `exam/` (`exam30.txt`, `exam300.txt`, `practice.txt`). **Do not train, tune or screen on them.** They
  were made with a local copy of `lab gen` that took its seed, depth and evenness from the environment; the same is now
  `lab gen <net> <count> <ends> <out> <seed> <lo> <hi>`.
- One standard error is given after ±, from the pairs.

## Every verdict

The champion in every row is `fish256.raw @37` unless said. A is the candidate.

| question | A against B | thinking | A scores | games | on |
|---|---|---|---|---|---|
| wide or narrow, on equal time | fish512 against fish256 (given 1.415 times the positions, its speed) | 30,000 | 47.8% ±0.7 | 1,200 | exam |
| | the same | 300,000 | 49.2% ±0.9 | 300 | an earlier 150 starts, made the same way |
| Red Fish's candidate 1: switch 10, `@1061` | against `@37` | 30,000 | 50.1% ±0.6, reads 12% more a second | 1,200 | exam |
| | the same | 300,000 | 50.4% ±0.8, reads 9.6% more | 500 | exam |
| Red Fish's candidate 2: switches 10, 12, 13, `@13349` | against `@37` | 30,000 | 51.1% ±0.6, a half-move deeper, reads 8% more | 1,200 | exam |
| | the same | 300,000 | 51.2% ±0.8 (40 won, 28 lost), two half-moves deeper, reads 5% more | 500 | exam |
| deeper lessons: 385,000 kept positions looked at again for 30,000 each, the champion taught on them | three ways of teaching against the champion | 30,000 | 50.1% ±1.2, 49.7% ±1.3, 49.7% ±1.3 | 340 each | practice |
| half as wide (128), taught from nothing | against the champion, equal positions | 30,000 | 50.3% ±1.3 | 340 | practice |
| a quarter as wide (64), taught from nothing | against the champion, equal positions | 30,000 | 49.3% ±1.3 | 340 | practice |
| without the extra inputs (128, pieces on squares only) | against the 128 that has them | 30,000 | 49.0% ±1.3 | 340 | practice |
| **a quarter as wide and without the extra inputs, on equal phone time** | against the champion (given 1.35 times the positions) | 30,000 | **49.6% ±0.7** | 1,200 | exam |
| the same network leaning four times as much on how games ended (`WEIGH=.4`) | against its twin at .1 | 30,000 | 48.7% ±1.5 | 340 | practice |
| candidate 2 against candidate 1, on equal phone time | `@13349` against `@1061` (given 1.045 times the positions) | 30,000 | 50.0% ±0.6 (122 won, 122 lost) | 1,200 | exam |
| | the same (candidate 1 given 1.045 times the positions) | 300,000 | 50.8% ±0.7 (33 won, 25 lost), two half-moves deeper | 500 | exam |
| Red Fish's best lead left: switch 3, `@45` | against `@37` | 30,000 | 50.7% ±0.6 (123 won, 106 lost) | 1,200 | exam |

**The tie-break** (candidate 2 against candidate 1 at 300,000, 500 games): 50.8% ±0.7 for candidate 2 (33 won, 25 lost, 88% drawn). It leans to candidate 2 at depth, by about one standard error: not enough to
change the engine that plays. So `PLAYS` stays 1061. Candidate 2 is the first thing to settle next: about 2,000
games at 300,000 on fresh starts would see a gain of this size clearly (some two and a half hours on this machine).

The blind build (`-DBLIND`, Red Fish's flag) plays `blind64.raw` move for move as the full build does, so the trial
network and the phone build that would carry it agree.

Checked before merging Red Fish's code: `train check` passes (no position differs from the plain rules), and `@37` and
`@1061` play the same games, move for move, with his code and without.

Not finished: how much ten times the phone's thinking is worth (3 million against 300,000 positions a move). It was
stopped to leave the machine to the exams; `ADVICE.md` has the same question one step down (300,000 against 30,000 wins
61.7%).

## What each verdict means

- **Wide or narrow.** The wide network knows a little more and reads 1.4 times slower. At 3,000 positions a move the
  knowledge won; at 30,000 the speed does, and at 300,000 they are level. The narrow one is half the download as well.
- **Candidate 1** is not a better player move for move: its 52.6% on Red Fish's own starts was the best of six screens,
  and the best of six is partly luck. But it reads a tenth more positions a second in the same games, and on a phone
  that thinks by the clock that is depth for nothing. Kept.
- **Candidate 2** looks half a move deeper and beat `@37` by a point at 30,000, more than Red Fish's own figures gave
  it. But against candidate 1, each given the positions it reads in the same phone time, it is dead level (122 games
  won, 122 lost of 1,200). Deeper it again beat `@37` by a point (51.2% of 500) where candidate 1 was level
  (50.4%). Together its two exams against `@37` come to +1.15 ±0.48: probably a real, small gain move for move.
  Whether that is worth more than candidate 1's extra speed at phone depth is not settled by these: the tie-break is
  the two against each other at 300,000 on equal phone time (in the table). Until it says otherwise the engine that
  plays is candidate 1, the simpler of the two.
- **Deeper lessons.** A long look differs from the short one by little (0.0020 in squared chances; it changes who is
  ahead in 0.4% of positions, and finds a forced end the short look missed in 2.9%). A network taught on them fits the
  long looks 8% better and plays the same.
- **Width and extra inputs.** The network is no longer where the time goes: natively half the width reads 13% more.
  In the phone build what each side hits (`eyes()`) is 35 to 40% of a narrow network's time. The extra inputs were
  worth four points at 3,000 positions a move; at 30,000 they are worth one at most.
- **Switch 3** (one less depth where no move is remembered) was not a candidate, only Red Fish's best lead; examined
  because the machine was free. See "Next".
- **Speed against knowledge** is the day's pattern: three times a slower, better-informed engine met a faster, simpler
  one at phone depth, and three times it came out level or the faster one won.

## Three things that fooled us today

1. **The best of several screens.** Six switches were screened on 500 games each and the best scored 52.6%; on 1,200
   games it had never seen it scored 50.1%. A screen picks; only an exam on other games measures.
2. **Level starts at depth.** 92% of games from level starts were drawn at 300,000 positions a move: a test there is
   nearly blind. Starts a little off level, played both ways, see more.
3. **A long look has the network's taste.** The tree's 300,000-position looks ranked 1. a4 first by four points, and
   this file's writer passed that on as a finding. Played out it is not there (`OPENINGS.md`). A look, however long, is
   the network's opinion; only games decide.

## What is in the folder from today

| file | what it is |
|---|---|
| `JUDGE.md`, `exam/` | this record, and the exam's starting positions |
| `SEARCH.md` | Red Fish: the search at real depth, the switches tried, the phone build's speed |
| `OPENINGS.md`, `tree.txt.gz`, `tree-read.txt`, `claims-*.txt*`, `middle-games.txt.gz`, `pawn-or-piece.txt` | Crimson Fish: the opening tree, the 38 lines, the moves to replace, the middle game's elements, the check for the pawn leaning |
| `fresh.cpp` | a network of any width taught from nothing on kept lessons (`BLIND=1` keeps the extra inputs silent, `WEIGH` says how much the game's result counts) |
| `deepen.cpp` | kept positions looked at again, far longer |
| `pad.py` | a narrow network in a wider build's shape, so two widths can meet in one match |
| `pawn-or-piece.txt`, `claimsread.py` | Crimson Fish's check that any network can be run through: does it still push a pawn where a piece move plays better |
| `fresh128.raw`, `fresh64.raw`, `blind64.raw` | the trial networks: half as wide, a quarter, and a quarter without the extra inputs |

`PLAYS` is also what every tool uses when no switches are named (`lab tree`, `lab mid`, the league, `train`); today's
tree and middle games were made with 37, which plays the same strength. A test names its switches (`@37`, `@1061`).

The kept lessons themselves (`all.rec`, 15 million positions, 335 MB) are too big for the repo; `LEAGUE.md` says how
they are made.

## The night match

That evening Crimson Fish played Red Fish with this chat as judge: `NIGHT.md` has every block. At equal thinking
Crimson lost six rounds (46.7% to 49.1% over 13,218 games) and won the last match, 52.4% over 2,440 games (259 won,
144 lost), with one idea: the same thinking spent unevenly (switch 19).

## Next, in the order the day suggests

0. **Candidate 2 against candidate 1 at depth, with enough games** (see the tie-break above). If it holds, `PLAYS`
   becomes 13349: one line.
1. **Lessons that lean on results, from games at real depth.** The one thing found that the network gets wrong (pawns
   up the board) cannot be cured by looking longer. Play 20,000 to 30,000 games at 20,000 positions a move or more,
   teach from nothing with the result counting for much more, and check the candidate on `pawn-or-piece.txt` and then
   on the exam. With `fresh.cpp` the teaching is minutes; the games are the cost (a night on this machine).
2. **Switch 3 on top of the new engine** (`@1069`). It has leaned the same way three times: 51.2% ±1.0 and 51.2% ±1.1
   on Red Fish's starts, 50.7% ±0.6 on the exam. Together that is about +0.9 ±0.45: probably real and small, not
   proven. It needs 500 deep games on the exam, and a fresh set of exam starts, since these have now been seen.
3. **The phone build with the blind quarter-width network**, if a smaller download matters: level in strength, a
   quarter of the network, no `eyes()`. It needs the build flag and one more exam at 300,000.
4. **The book**: the twelve moves to replace (`OPENINGS.md`), each line written again from the changed move on, and
   60 to 100 different games a line before any line is given an intention.
5. **The app**: Red Fish and the saved move lists are still parked (`parked/app.patch`), waiting for Marcos's word.
