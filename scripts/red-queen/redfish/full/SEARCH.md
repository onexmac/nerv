# The search at real depth (Red Fish chat, 24 Dec)

Marcos: "First let's make it scary strong." The search was tuned where it looks 5 to 6 half-moves ahead; a phone looks
14 to 17. This file is what was tried there, what it scored, and what was dropped. Ready by 6 pm Costa Rica.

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
| 10 + 12 + 13 | | | | (running) | | |

- Uneven starts helped a little (87% drawn, not 92%). At this depth the game is very drawn: telling equals apart takes
  thousands of games, or starts further from level.

## Handed to the judge

1. **Switch 10, `@1061`** (21:33 UTC): leans the same way in all three tests (52.6, 50.5, 51.1) and is 10% faster.
