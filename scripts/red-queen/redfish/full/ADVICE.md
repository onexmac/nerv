# Advice before the long runs (Crimson Fish, 24 Dec)

Marcos: "before we start have fable crimson queen do a deep dive and ask him for advice." An overview, most important
first. One line wherever it is not sure yet. The measurements are mine, made with `lab.cpp` on `starts-fair.txt`
(402 fair, varied starting positions, each played both ways; ± is one standard error from the pairs).

## What limits Red Fish: the yardstick, before the engine

Nearly everything we know was measured on a different game from the one the phone will play.

| positions a move | looks ahead (half-moves, in games) | drawn between equals | twice the thinking wins |
|---|---|---|---|
| 3,000 (our tests) | 5 to 6 | 56% | 61.1% ±1.1 (800 games) |
| 30,000 | about 10 | 80% | 54.8% ±0.9 (600 games) |

- The parked app gives it 1.5 to 2.5 seconds: hundreds of thousands to a couple of million positions, 12 to 15 half-moves
  deep. The phone build's speed is not measured yet.
- Ten times the thinking (300,000 against 30,000) wins 61.7% ±1.5 and lost 11 games of 300.
- At short thinking the games are decided by blunders. The openings, the pawn tables and the network comparisons all
  describe that player. Whether they hold at phone size is not known.

Three more places we could be fooling ourselves:

1. **`train match` tests another engine.** With no `@switches` named it turns every search switch on (`opt = ~0`):
   memory forgotten each move, noise added, every trick that was turned down. That engine scores 47.1% ±1.0 against the
   one that plays (`@37`), 1,200 games at 3,000 positions. Comparisons made that way are fair between themselves, not of
   the real engine. Always name the switches.
2. **The takeover rule is too coarse.** 400 games and 52% lets a no-better network through about one time in eight, and
   cannot see a real gain under some 15 Elo. It would give "six takeovers in the first hour, then nothing" by itself.
3. **The lessons come from a short look.** 1,800 positions is 5 to 6 half-moves. The "deeper lessons" trial went to
   7,000, about one half-move more: it does not show that the depth of the lessons is not the limit.

Also: with four threads each one runs at half its speed here (two real cores), so count thinking in positions, not seconds.

## What to go after, in order

1. **A sound exam at two sizes**, 30,000 and about 300,000 positions a move: fair varied starts, each played both ways,
   switches named, the number of games fixed beforehand. Because equals draw 80%, add slightly uneven starts or it goes
   blind. Also keep one probe of headroom: the engine against itself with ten times the thinking.
2. **The search at real depth.** It was tuned where it looks 5 deep; the cuts that matter at 12 to 15 barely switch on
   there (late moves are cut by 1 to 3, never more; the turned-down switches were judged at 1,000 to 3,000 positions).
   First bet for a large, cheap gain. Not measured yet.
3. **Deeper lessons, learnt from scratch.** New games at 20,000 to 30,000 positions a move, and a network trained fresh
   on them, not nudged from the champion. Slower to make. Not sure how much it brings.
4. **Wide or narrow, and what it sees, decided again** at phone size and at the phone build's speed. Both were chosen at
   3,000 positions; at 3 million the narrow one is only 9% faster here, not 35%.

## Openings, with intentions

- **A tree, not a league.** Each position gets a long look; values are carried back up; the tree grows where the best
  line is least certain. About 100,000 positions at 300,000 each is a few hours on one machine. A league's win rates at
  3,000 positions mostly say which side blunders first.
- **Judge each line by its middle games**, played at phone-size thinking from where the line ends. Where those games and
  the long look disagree is where the network is blind: those positions are the best lessons.
- **An opening's intention is the kind of middle game it leads to**, read from those games and then named: red queens
  traded or kept, lives left each side, what is in each eaten pile, how far the pawns are, who is nearer two against one.
- **Kotov's elements, redrawn for this game and each tested** against what the long look says of a position (not against
  results of short games): lives in place of king safety; the eaten pile as ammunition (a pawn cannot crown until
  something of its side has been eaten, so a trade arms the pawns); the count of men near two against one; when not to
  take the second-to-last pawn, because the last one turns king.

## Three sessions

- **Red Queen chat, judge.** Owns the exam, its starting positions and the champion. Nobody else sees or trains on exam
  games. A candidate arrives as a network file and a switch number; the answer is one line, with the number of games.
- **Red Fish chat (Opus), explorer.** The search at real depth, speed in the phone build, and whatever else it finds. It
  tests on its own starts and hands candidates to the judge.
- **Crimson Fish (Fable).** The opening tree and the middle-game study first, then the deeper lessons.

Results travel through the branches only; the judge merges.

## Not sure yet

- Whether anything found at 3,000 positions survives at phone size: the first thing the exam should answer.
- Whether the search or the network is the limit at depth.
- How drawn the game is at 300,000 and above: that test was stopped unfinished, to let the training start.

## One more result, made after the overview

A long look at the end of each of the book's 38 lines (`lab deep`, 3 million positions, once each, about two minutes for
all of them) agrees with their 400-game replayed scores: 0.85 across the lines (0.75 for a 1,500-position look). So a
long look is a sound, cheap judge of where an opening stands, which is what the tree would be built on.

## The tools

`lab.cpp` (built like `league.cpp`): `lab gen` makes fair starts (near-best loose moves, kept only if a 400,000-position
look calls the position level); `lab match <netA> <positions> <switches> <netB> <positions> <switches> <starts> <pairs>
<memory bits> <ends>` plays each start both ways and reports by pairs; `lab deep` and `lab line` look at the ends of the
book's lines.
