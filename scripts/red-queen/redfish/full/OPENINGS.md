# Openings: what the tree says (24 Dec, evening)

Marcos: "the beginning marks the setup the game is going to have. Of course games are decided by the middle game."

**How it was made.** A tree of 70,198 positions from the start (`lab tree`, data in `tree.txt.gz`, read with `treeread.py`). Every
position in it was looked at for 300,000 positions (about 13 half-moves deep) by the wide champion (`fish512.raw`, switches 37), and the
values were carried back up, so a move's worth is what follows it under both sides' best play as far as the tree goes (up to 11 moves
each). All 38 lines of the book were put in first, and half of the last hour was spent on what follows their ends. Values are for white
in hundredths of a pawn as the network counts them; the percentage is what that is worth in results (100 is about 6 points).
Wherever the tree preferred another move to the book's by 40 or more, both were looked at again for 3 million positions:
98 of 121 held by 30 or more, none turned round (`claims-deep.txt`).

## The first move

| move | white stands | the tree's main line |
|---|---|---|
| **1. a4** | **+27 (52%)** | 1. a4 d6 2. b4 Qd8 3. d3 c7 4. a5 a6 5. c4 |
| 1. d4 | 0 (50%) | 1. d4 a6 2. c4 d6 3. b4 a5 4. b5 c6 5. Qd2 cxb5 6. cxb5 |
| 1. c4 | 0 (50%) | 1. c4 a6 2. Nc3 c6 3. d4 Qc7 4. Qd2 d6 5. Rc1 |
| 1. b4 | 0 (50%) | 1. b4 a6 2. a4 a5 3. b5 c6 4. c4 b6 5. c5 cxb5 6. axb5 |
| 1. a3 | -13 (49%) | 1. a3 a6 2. c4 d6 3. b4 c6 4. d4 b6 5. Nd2 |
| 1. d3 | -26 (48%) | 1. d3 a6 2. c4 b6 3. Nc3 Qb8 4. d4 |
| 1. Na3 | -28 (48%) | 1. Na3 a6 2. c4 a5 3. d4 b6 4. c5 Qb8 5. Qd2 |
| 1. c3 | -28 (48%) | 1. c3 a6 2. b4 b6 3. a4 a5 4. d4 c6 5. Na3 |
| 1. b3 | -30 (48%) | 1. b3 a6 2. c4 c6 3. Qb2 d7 |
| 1. Nc3 | -32 (48%) | 1. Nc3 b6 2. b4 a6 3. Na4 Qa7 |

- **1. a4 is the best first move, by a little**: the Wall Street Ram. The other two-step pawn moves are level. A one-step pawn move or a
  knight move starts about two points behind. No piece move comes first.
- **Black answers with a two-step pawn move** to nearly everything: ...a6 (the Rook's Ram) or ...d6. After 1. a4 its best is 1... d6
  (+27); every other answer leaves white at +39 to +45.
- The earlier figures from short games (a4 and d4 54, pieces first behind) say the same; this has a look ten times longer behind it.

## The book's 38 lines

Where each line stands at its end, with what was replayed from that end at 1,500 positions a move (400 games) beside it. The two agree
(0.79 across the lines), and the long look pulls the extremes in: the best line for white is worth 58, not 67; the worst 42, not 36 to 39.
The gap a setup can make at this depth is some 16 points, not 33.

| line | starts | at its end, for white | replayed at 1,500 | moves a long look would change (and by how much) |
|---|---|---|---|---|
| Wall Street Ram / Dancing Queen | 1. a4 b6 | +134 (58%) | 67 | 5... a6 → c7 (+84) |
| Petrosian's Patience / Quiet Wedge Variation | 1. a3 d7 | +91 (56%) | 69 | 5. Qd2 → a5 (+35) |
| Petrosian's Patience / Dancing Queen | 1. a3 b6 | +88 (56%) | 61 | 4. b4 → a4 (+58); 4... c6 → Qc4 (+110); 5. c4 → dxc6 (+99); 6... Qd3 → Qb7 (+86) |
| Oslo Window / Counter-Gate Defense | 1. d3 c6 | +83 (55%) | 56 | 2... Bb7 → a6 (+58) |
| Tal's Lance / Wedge Defense | 1. b4 d6 | +76 (55%) | 56 | 4... Nd8 → Nc7 (+44) |
| Quiet Wedge / against Fischer's Gate | 1. c4 d7 | +64 (54%) | 54 | 4. b3 → a4 (+54); 4... d6 → a6 (+43) |
| Half Gate / against Petrosian's Patience | 1. a3 c7 | +57 (54%) | 57 | none after move 1 |
| Low Shield / against the Linares Window | 1. b3 b7 | +56 (54%) | 46 | 2... c7 → a6 (+56); 4. Nc3 → a4 (+45); 4... a7 → a6 (+52) |
| Sentry Knight / against Botvinnik's Sentry | 1. Nc3 Nc7 | +54 (53%) | 53 | none after move 1 |
| The Seabiscuit / Dancing Queen | 1. Na3 b6 | +49 (53%) | 55 | 2... Qa7 → a6 (+38); 4... c6 → a6 (+44) |
| Botvinnik's Sentry / Karpov's Corner Defense | 1. Nc3 Na7 | +47 (53%) | 56 | 6... Na5 → axb5 (+45) |
| Oslo Window / Low Shield Variation | 1. d3 b7 | +37 (52%) | 52 | 2. c3 → a4 (+49); 4. a3 → a4 (+41) |
| Half Gate / against Havana Wicket | 1. c3 c7 | +37 (52%) | 51 | none after move 1 |
| Linares Window / Counter-Gate Defense | 1. b3 c6 | +34 (52%) | 48 | 2. Qa3 → a4 (+66); 3... Ba6 → a6 (+44); 6... Rc9 → b6 (+59) |
| Havana Wicket / Counter-Gate Defense | 1. c3 c6 | +27 (52%) | 50 | 2. d3 → a4 (+46) |
| Wall Street Ram / Karpov's Corner Defense | 1. a4 Na7 | +24 (52%) | 49 | 4. d3 → b4 (+68); 4... Rb9 → c5 (+58); 6. b5 → d4 (+42) |
| Oslo Window / Dancing Queen | 1. d3 b6 | +14 (51%) | 49 | 2... Nc7 → a6 (+60); 4. Ra2 → Qd2 (+42); 4... Qa7 → Na6 (+54) |
| Botvinnik's Sentry / Quiet Wedge Variation | 1. Nc3 d7 | +7 (50%) | 56 | 2. Nb5 → a4 (+52); 6... a6 → d6 (+61) |
| Linares Window / Karpov's Corner Defense | 1. b3 Na7 | +0 (50%) | 48 | none after move 1 |
| Polgar Wedge / Dancing Queen | 1. d4 b6 | +0 (50%) | 54 | 2. b4 → a4 (+55); 2... b5 → a6 (+69); 3... Na7 → c6 (+99); 4. Qc2 → d5 (+55); 6. c4 → d5 (+91) |
| Rook's Ram / against the Seabiscuit | 1. Na3 a6 | +0 (50%) | 57 | 3... c6 → c7 (+36) |
| Fischer's Gate / Karpov's Corner Defense | 1. c4 Na7 | -1 (50%) | 46 | 2. Ba4 → d4 (+43) |
| Polgar Wedge / Rook's Ram Variation | 1. d4 a6 | -1 (50%) | 47 | none after move 1 |
| The Seabiscuit / Twin Rims Variation | 1. Na3 Na7 | -6 (50%) | 50 | 4... Rb9 → d5 (+68) |
| Polgar Wedge / Rook's Step Variation | 1. d4 a7 | -6 (50%) | 54 | none after move 1 |
| Havana Wicket / Wedge Defense | 1. c3 d6 | -8 (50%) | 50 | none after move 1 |
| Petrosian's Patience / Wedge Defense | 1. a3 d6 | -16 (49%) | 48 | none after move 1 |
| Fischer's Gate / Spassky's Mirror | 1. c4 c6 | -17 (49%) | 48 | 2. d3 → a4 (+39); 3... Ba6 → a6 (+69) |
| Tal's Lance / Low Shield Variation | 1. b4 b7 | -19 (49%) | 52 | 2. Qa3 → a4 (+55) |
| Tal's Lance / Quiet Wedge Variation | 1. b4 d7 | -24 (48%) | 40 | 2. Nc3 → c4 (+48); 4. d4 → c4 (+62); 5... Qb8 → a6 (+63) |
| Linares Window / Rook's Step Variation | 1. b3 a7 | -25 (48%) | 49 | 2. Nc3 → a4 (+34) |
| Havana Wicket / Rook's Step Variation | 1. c3 a7 | -38 (48%) | 42 | none after move 1 |
| Botvinnik's Sentry / Closed Gate Variation | 1. Nc3 c6 | -43 (47%) | 48 | 2... c5 → a6 (+109); 3. d5 → dxc5 (+148); 4. Nb5 → Na4 (+42); 4... Qd8 → a6 (+49) |
| Fischer's Gate / Tbilisi Shield | 1. c4 b6 | -50 (47%) | 50 | 2. Bb3 → a4 (+56); 3. Qc2 → a4 (+39); 3... Na7 → a6 (+59); 4. c5 → d4 (+45); 4... Qc7 → Nb5 (+41); 6. cxd6 → Na3 (+78) |
| Rook's Step / against the Seabiscuit | 1. Na3 a7 | -64 (46%) | 49 | 5... c6 → d5 (+52); 6. Nc3 → Nxd6 (+105) |
| The Seabiscuit / Wedge Defense | 1. Na3 d6 | -66 (46%) | 45 | 2... Nc7 → b6 (+55) |
| Wall Street Ram / Bear Defense | 1. a4 a6 | -96 (44%) | 36 | 2. d3 → a5 (+91); 3. Qd2 → a5 (+44); 5. b4 → Na3 (+51); 5... d6 → axb4 (+96); 6. Qb2 → b5 (+91) |
| Rook's Ram / against the Linares Window | 1. b3 a6 | -130 (42%) | 38 | 5. Qc6 → b4 (+32) |

- **34 of the 38 lines have at least one move a long look would change**: 98 moves in all (the table leaves out first moves, which are
  in the section above). In 88 of the 98 the better move is a pawn move; in half of them the book had moved a piece.
- **Three are a capture the book walks past**: Botvinnik's Sentry / Closed Gate 3. dxc5 (+148), Petrosian's Patience / Dancing Queen
  5. dxc6 (+99), Rook's Step against the Seabiscuit 6. Nxd6 (+105).
- **It agrees with the finds that were replayed fairly**: Wall Street Ram / Bear Defense 2. d3 (the duo: 2. a5, +11 points; here 2. a5, +91),
  Fischer's Gate / Spassky's Mirror 3... Ba6 and Tal's Lance / Low Shield 2. Qa3 are flagged at the same moves.
- **Nine lines need nothing after their first move**: Half Gate against Petrosian's Patience and against Havana Wicket, Sentry Knight
  against Botvinnik's Sentry, Linares Window / Karpov's Corner, Polgar Wedge / Rook's Ram and / Rook's Step, Havana Wicket / Wedge and
  / Rook's Step, Petrosian's Patience / Wedge.

(The middle games each line leads to, and Kotov's elements, follow: being played out now.)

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
