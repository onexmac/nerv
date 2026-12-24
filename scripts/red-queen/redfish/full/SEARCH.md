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

## Results

(filled in as they come)
