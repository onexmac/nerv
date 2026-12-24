# Red Fish on the full board: where things stand (24 Dec)

The map for anyone picking this up. Red Fish is Red Queen's engine (Marcos's name for it; "It has to be our stock fish").
This folder is the two-player game: a 4 by 9 board, start `rnqbpppp....................PPPPRNQB`, rules in
`public/kit/red-queen/tall-rules.js` (the comment at its top is the whole game). None of it is in the app yet:
"Don't modify the app." What would go in waits in `parked/app.patch`.

## What is here

| | |
|---|---|
| `fish.hpp` | the engine: board, moves, a search with memory, a small network that judges positions (1,008 inputs, one hidden row, 8 outputs by how many men are left) |
| `ends.hpp` | every ending of four pieces, solved (`train ends`, 155 MB, not in the repo) |
| `train.cpp` | learning by self-play, matches, and the studies (`opening`, `middle`, `plans`, `momentum`, `exam`, `study`, `lines`) |
| `league.cpp` | six teams of two growing openings in a shared archive (`run`, `report`, `merge`), and the tests: `duo`, `book`, `again`, `early` |
| `fish256.raw`, `fish512.raw` | the two champions: narrow (256 hidden, `-DHIDE=256`) and wide (512). Even at equal time |
| `widen.py` | the narrow champion in the wide one's shape: a rival that learnt from other games, for tests |
| `book-lines.txt` | the rulebook's 38 opening lines, as the tools read them |
| `duo-first-look.txt` | the book duo's raw results (measured with an unfair start: leads, not findings) |
| `book-replayed.txt` | the book's 38 lines and the duo's 34 best finds, replayed fairly by two networks |
| `OPENINGS.md`, `POSITIONAL.md`, `LEAGUE.md` | what was found, in the order it was found. `LEAGUE.md` has how to set up on a fresh machine |
| `../duo.cpp`, `../rules.hpp` | the puzzles (4 by 5 boards, solved exactly): Red Fish on both sides |

## What we know

- **Thinking is worth a great deal.** Twice the positions wins 62.6%. Thirty times wins 84% (`early`).
- **Every test so far ran at 1,000 to 3,000 positions a move, some 2 to 4 thousandths of a second.** The engine looks at about a million a
  second on one core here. A phone thinking for a second would look tens of times further than anything measured. Nothing says the
  findings hold there.
- **The network stopped learning from its own games.** More games, deeper games (7,000 positions a move), all 15 million positions at once:
  none beat the champion. A network twice as wide wins 56% at equal positions and is even at equal time.
- **What moved it:** seeing more (pawn structure, men under fire: 59.7% to 63.7%), not learning games by heart, and speed (1.4 times).
- **Openings:** the first moves are close to level. Pawns first beats pieces first (53.9%). Pawns further up are worth 0.7 to 2.3 points
  a row and it already counts them; forcing them up costs. Momentum as such: nothing.
- **The setup matters:** white's score at the end of our own book's lines runs from 36 to 69 (400 fair games each), and pawns further up go
  with better scores (0.56 across the 38 lines). 11 of the duo's 34 best finds held when replayed.
- **The league's archive has not helped yet** (a point below playing without it, four times running), and a league locks on to whatever
  won early against its own members.
- **Where longer thought pays:** almost nothing in moves 3 to 10, 13 points by move 17, 27 over the whole game. It measures what this network
  can find by looking longer. It does not measure what a setup is worth: that needs the middle games it leads to.
- **Puzzles:** Red Fish as white wins 237 of 280 against Red Fish as black; black has an answer the app doesn't use in 17.

## Three things that fooled us

1. **An exam the pupils had seen.** 64% against the old champion, from games that also fed the archive.
2. **The best of many.** A move picked because it scored best in 240 games scores worse the next time. Replay with fresh games.
3. **A test that begins the same way.** Loose first moves from a short look fell into one trap in a quarter of the games (`loose`).

So: test against a rival that never met what is tested, with fresh luck, from fair and varied starts, and say how many games.

## Marcos's direction

- "First let's make it scary strong. Later we figure how to shrink it down."
- "The beginning marks the setup the game is going to have. Of course games are decided by the middle game."
- "Kotov ideas here have to evolve. We have a queen with 4 extra lives." Openings should have intentions, as chess's do: what
  middle game each one is for.
- "A simple change of tactics in my end cannot give us a 5% advantage, that means our engine is still weak."
