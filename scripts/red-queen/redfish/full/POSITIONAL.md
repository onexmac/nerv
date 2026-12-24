# What Red Fish found about positional play (24 Dec)

From 37,398 of its own games (1.84 million positions). The worth of one more of each, with everything else level, in points of
result out of 100 (a pawn is worth 5 to 7, a knight 21 to 26), for 13-16, 9-12 and 5-8 men on the board:

| | 13-16 | 9-12 | 5-8 |
|---|---|---|---|
| a pawn one row further | +0.8 | +1.2 | +1.5 |
| two pawns side by side (each) | +0.3 | +1.1 | +0.7 |
| a pawn alone, no friend on the next files | -3.1 | -1.7 | +0.4 |
| a second pawn on a file | +1.7 | +0.1 | -6.1 |
| a pawn with something in front | -0.8 | -0.7 | -3.1 |
| a knight in their half no pawn can hit | +1.4 | +2.5 | +3.4 |
| a pawn guarded by a pawn | 0.0 | 0.0 | -0.7 |

- A passed pawn is worth no more than another until it is far up the board: only its distance adds, and only late.
- Middle pawns (b, c) gain twice what edge pawns do: +1.2 a row against +0.5.
- "The centre is closed, play on the flanks" does not carry over: with both middle files shut, edge pawns are worth nothing (-0.1 ±0.5).
  Half of those games are drawn, against one in five with the pawns free.
- Knight and bishop: 21 to 26 and 19 to 23.
- **Momentum** is not worth anything by itself. 4,000 positions where a pawn move and a piece move looked equal, each played on both
  ways: pawn 50.5, piece 49.9 (±0.8); after two or more pawn moves running, +1.0 ±1.8.

## Why it was weak, and what changed

- It learned games by heart: each position gone over dozens of times, with 30% of the lesson how that game ended. Its error was 0.0134 on
  games it had studied, 0.0153 on others. Now 10% and some 8 times.
- It sees more: what pawns hit, what is hit twice, men under fire with nobody behind them, pawns no pawn can stop, guarded, side
  by side, alone.
- Against the champion before, same games studied, 1,600 games each, 3,000 positions a move: old eyes studied right 59.7%, new eyes 63.7%, new eyes
  studied longer 64.1%. The new eyes cost about 30% of its speed, so at equal time part of that gain goes back.
- Always examine on unseen games (`train exam`): the error on studied ones said the opposite.

## The long run after it (24 Dec, 100 minutes, 235,419 games)

- 1,600 games against the champion it started from, 3,000 positions a move: 55.2% (+37). All six takeovers came in its first hour.
- Studying all 15.2 million kept positions at once added nothing: 48.7% against the long run's own, so it was not kept.
- At equal time (3,000 positions with the new eyes, 4,200 with the old): 59.5% (+67) against the morning's champion, 69.0% (+139)
  against the one behind the opening study. That is the honest gain; the figures above are at equal positions.
- Twice the thinking still wins 62.6% (+90).
- The table above comes from the older network's games and was not measured again.

## What was tried next, none of it kept as the champion

- **Deeper games to learn from**: 3 million positions looked at 7,000 a move instead of 1,800. Studied with big steps 41.7% (it forgot
  what it knew); with small steps (`RATE` .1 to .3), alone or mixed with the older games, 48.4 to 50.2%. Depth of the lessons is not the limit.
- **A network twice as wide** (`fish512.raw`, build with `-DHIDE=512`), on all 15.2 million positions: 56.1% (+43) at equal positions, so
  the narrow one was full. But it thinks at some 60% of the speed: at equal time 44.8% (-37, 2,000 games). It is worth it only if made faster.

## Pawns first and momentum, again with the stronger network

- **Pawns first** against pieces first: 53.9 (4,000 games, first 3 or 5 moves, both colours), up from 52.8. Against a side that plays as it
  likes, pawns first is about level (49.7); pieces first loses ground (46.1). So the mistake is bringing the pieces out first, more than the pawns being a weapon.
- **Momentum**: still nothing. Pawn 49.4, piece 49.9 (4,000 positions, ±0.8); after two or more pawn moves running -1.5 ±1.6.

## Pawns further up the board (Marcos's momentum: "having them higher up the board")

4.5 million positions of 270,352 games, same pieces and as many pawns each, by how many rows ahead a side's pawns are. What it scores:

| rows ahead | 13-16 men | 9-12 | 5-8 |
|---|---|---|---|
| 5 or more behind | 46.4 | 44.7 | 35.2 |
| level | 50.1 | 49.5 | 49.7 |
| 3 or 4 | 52.4 | 52.1 | 56.9 |
| 5 or more | 53.3 | 53.8 | 62.9 |

- So it is an advantage, and it grows as men leave: a row is worth 0.7, 0.8 and 2.3 points of result.
- Red Fish already counts it, by a hair too much (-0.1 to -0.3 a row once its confidence is set right).
- Made to want it more (2,400 games each, ±0.7; control 49.8): 4 hundredths of a pawn a row 49.9, 8 47.8, 16 46.6; only in the first 30 moves 8 50.3,
  16 47.0. Made to hold its pawns back, 48.3. Forcing them up costs more than it brings.

## Faster (24 Dec)

- The board is read with whole rows of bits at a time, the network's changes go in one pass and for both sides together, and what it said
  of a position is remembered. Same moves, same scores: some 1.4 times as fast, here and in the phone's build.
- The double network now costs a quarter of the speed instead of 40%, and is as fast as the single one was before.
- Remembering capture lines as well (`opt` 1024): 50.5% (±0.8), no gain, off.
