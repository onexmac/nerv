# The night match: Crimson Fish against Red Fish (24 Dec, 7 to 8:30 pm Costa Rica)

Marcos: "create a board where red fish can play against crimson fish ... I want it to be agressive and creative, tap into
Magnus and Fischer way of playing ... as many games as you can put in an hour ... You judge." Two sessions built the
players (Red Fish's on `magi/red-queen-board`, Crimson's on `magi/red-queen-knight`); this one kept the board and the
score. Crimson's own account is `CRIMSON.md`; Red Fish's is `SEARCH.md`.

## In short

- **At equal thinking Crimson lost every round but the last.** Six players in a row, each a style or a purpose laid on
  Red Fish's own judgement, scored between 46.7% and 49.1% over 13,218 games (1,364 won, 1,940 lost).
- **The last match went to Crimson: 52.4% over 2,440 games (259 won, 144 lost).** One idea did it, and it is not a
  style: spend the same thinking unevenly, little where the move is settled and a lot where it has just changed or the
  judgement has just fallen (switch 19).
- **Purpose changed the kind of game, not the score.** With a plan held nine moves it plays on where Red Fish repeats,
  and reaches bare endings half again as often; level in points.
- **Thinking is the yardstick.** Three times the positions is worth about 7 points whoever spends them: Crimson with a
  purpose 57.9%, Red Fish with none 57.4%.

## The board

`lab duel <netA> <nodesA> <optA> <bookA|-> <netB> <nodesB> <optB> <bookB|-> <pairs> <ttbits> <ends> <seed> <out>`: real
games from the first move, each pair the same game with colours swapped, the same seed the same games. `lab match` the
same from given starts (`judge-starts.txt`: 603 neutral starts, seed 902417). Weight is positions a move, 30,000 each
unless said; it is not seconds, and the wide network costs more of them. After every merge of a player's commit the
old players (`@1061`, `@13373`, `@4207677`) replayed the same games as on the build before: nothing a player added
changed the one it met. `PLAYS` stayed 1061 all night.

Scores are Crimson's: (won + half the draws) of the games. "Red Fish's machine" and "Crimson's machine" are blocks
those sessions ran with the same command and seed rule; the rest are the judge's.

## Every block at equal thinking

| round | Crimson's player | against | seed | games | won | lost | score |
|---|---|---|---|---|---|---|---|
| 0 | none: Red Fish `@1061` against itself | `@1061` | 100 | 600 | 63 | 53 | 50.8% |
| 1 | 4588581 (1061 with 17, 18, 22), no book | `@1061` | 101 | 600 | 67 | 79 | |
| 1 | | `@1061`, neutral starts | 111 | 1,206 | 140 | 154 | |
| 1 | | `@13373` | 102 | 600 | 69 | 93 | |
| 1 | | `@13373`, Red Fish's machine | 201 | 1,200 | 117 | 179 | |
| **1** | | | | **3,606** | **393** | **505** | **48.4%** |
| 2 | 32900133 (the bold style) with `crimson-book.txt` | `@13373` | 103 | 600 | 58 | 102 | |
| 2 | | `@13373`, neutral starts | 112 | 1,206 | 133 | 215 | |
| 2 | | `@4207677`, Red Fish's machine | 202 | 1,200 | 127 | 214 | |
| 2 | | | 212 | 600 | 63 | 93 | |
| 2 | | | 213 | 600 | 59 | 87 | |
| 2 | | | 214 | 600 | 55 | 102 | |
| **2** | | | | **4,806** | **495** | **813** | **46.7%** |
| 3 | 32912421 (the style on 13349) with the book | `@4207677`, Red Fish's machine | 203 | 1,200 | 129 | 201 | 47.0% |
| 4 | 1324069 (13349 with 18, 20) with the book | `@13373` | 105 | 600 | 59 | 69 | |
| 4 | | `@4207677`, Red Fish's machine | 204 | 600 | 57 | 74 | |
| **4** | | | | **1,200** | **116** | **143** | **48.9%** |
| 5 | 805319741 (the plan: 13373 with 28, 29) with the book | `@4207677` | 106 | 600 | 63 | 63 | 50.0% |
| 5 | | `@4207677`, neutral starts | 114 | 1,206 | 107 | 143 | 48.5% |
| **5** | | | | **1,806** | **170** | **206** | **49.0%** |
| 6 | 1879061565 (the long plan: with 30) with the book | `@4207677` | 109 | 600 | 61 | 72 | 49.1% |

In round 2's neutral block Crimson looked 9.8 half-moves deep to Red Fish's 12.0: its players were built on the search
Red Fish had already left. Two blocks put the same style on equal sight (32912445 with the book against `@13373`):
seed 104, 600 games, 62 won (45 as white, 17 as black), 91 lost, 47.6%; seed 113 from neutral starts, 1,206 games,
144 won, 170 lost, 48.9%, depth 11.2 against 12.1. On equal sight the style still cost one to two points, paid as
black. In round 5 the depths were level (11.3 against 11.1) and so was the score from the first move, with both
colours (34 wins as white, 29 as black).

## At three times the weight

Crimson at 90,000 positions a move with its book, Red Fish `@4207677` at 30,000.

| who has the weight | seed | games | won | lost | score |
|---|---|---|---|---|---|
| the plan (805319741) | 107 | 300 | 59 | 15 | 57.3% |
| | 401, Crimson's machine | 300 | 69 | 16 | 58.8% |
| | 402, Crimson's machine | 300 | 56 | 13 | 57.2% |
| the long plan (1879061565) | 108 | 300 | 64 | 15 | 58.2% |
| | 120 | 300 | 63 | 16 | 57.8% |
| **purpose with weight** | | **1,500** | **311** | **75** | **57.9%** |
| Red Fish `@4207677` itself, with Crimson's book | 301, Red Fish's machine | 300 | 43 | 10 | 55.5% |
| | 302, Red Fish's machine | 300 | 55 | 14 | 56.8% |
| | 108 | 300 | 55 | 9 | 57.7% |
| | 120 | 300 | 68 | 10 | 59.7% |
| **weight alone** | | **1,200** | **221** | **43** | **57.4%** |

Half a point between them, inside the noise. The purposeful player's draws end differently: 91 of 300 reach a bare
ending (59 without the purpose) and 130 repeat (177 without).

## The match (8:16 to 8:30 pm)

Marcos: "Let's gather learnings allow each engine to apply them and learn for 20 minutes and then we meetup again at
8:20 for a 10 minute match." Crimson's entry: commit 1346f1f, `fish256.raw`, switches 805844029 (13373 with 19, 28,
29), `crimson-book.txt`, called with 36,500 because it stops early on settled moves. Red Fish's entry: `fish512.raw`
on the wide build, `@4207677`, no book, 30,000. Positions a move as played: 30,371 against 29,915.

| whose machine | starts | seed | games | won | lost | score |
|---|---|---|---|---|---|---|
| the judge's | neutral | 115 | 600 | 70 | 41 | 52.4% |
| | the first move | 501 | 300 | 37 | 19 | 53.0% |
| | | 502 | 300 | 35 | 8 | 54.5% |
| | | 503 | 240 | 22 | 14 | 51.7% |
| Red Fish's | the first move | 601 | 200 | 20 | 12 | 52.0% |
| | | 602 | 200 | 26 | 12 | 53.5% |
| | | 603 | 200 | 14 | 10 | 51.0% |
| | | 604 | 200 | 16 | 16 | 50.0% |
| | | 605 | 200 | 19 | 12 | 51.8% |
| **the match** | | | **2,440** | **259** | **144** | **52.4%** |

Before it, Crimson's long plan at 90,000 against the same wide Red Fish at 30,000: seed 130, 150 games, 18 won, 17
lost; seed 131, 200 games, 27 won, 12 lost; 52.3% in all, where the narrow Red Fish had given up 58% to the same player. The heavy
show Marcos allowed ("Crimson can be heavier than red fish"), on Crimson's machine, called with 110,000: seeds 701 to
704, 600 games, 121 won, 4 lost, 59.7%.

Crimson's own trials say where the 52.4% comes from (its machine, 240 games each, `CRIMSON.md`): switch 19 alone
scores 57.5% against the narrow Red Fish, and the plan against the same player without the plan, both with 19, is 15
won, 15 lost. The wide network took the rest back.

## What Marcos asked of Crimson on the way

- "Magnus doesn't say it but he has system thinking, he plays with a purpose ... Play with objectives and look what
  you have? Momentum? Space, positional?"
- "Crimson has to be deeper ... tries to predict as many moves forward as possible. If I this then that or this then
  that n times."
- "Magnus does it but don't speak out loud. Nakamura has that habit. But Magnus is the far better system thinker.
  Fischer is the intuitive creative agressive type."
- Of the plan's five objectives listed in the order the code checks them: "That's not the order he thinks right? 5
  should come before 2." The squeeze went first.
- "3 moves ahead is too short for a system thinker." The plan was held nine.
- "The objective ought to be held as long as it's sensible to be held. Not heavy rules. Crimson cannot have any set
  rules besides become the world champion grandmaster red queen player it can be, how he strategies to get there is up
  to him."

Red Fish was told none of it during the match: only commits, networks, switches and books.

## What the night taught

**The judge's**
1. Where to think beat what to want. Every leaning of judgement came out level or below at equal sight; the same
   thinking spent unevenly is the only thing that won.
2. A style or a purpose on the same judgement chooses the kind of game, not its result. Worth keeping for that: it is
   a way to choose what kind of opponent the phone is.
3. In points: three times the thinking about 7, uneven thinking about 2.5 at equal weight (7 against a player without
   it and the narrow network), the wide network about 2 (51.8% over 1,200 at equal positions).
4. First blocks lie. Red Fish's scout of the wide network read 53.1%, 49.4%, 52.9% in three blocks of 400; 1,200 games
   say 51.8%. A point needs thousands of games.
5. A player in a match has to look up between moves: nine messages reached Crimson 44 minutes late, and rounds 3 and 4
   were built on the search Red Fish had left.

**Red Fish's** (its own words, shortened)
1. From the numbers alone it could not say why it lost the last match; "spend positions better" is the first thing it
   wants to take.
2. The wide network is a real edge and a small one.
3. Crimson's first style cost Crimson about three points; single ideas are worth a point at most, and 400 games
   cannot read a point.
4. Its own switch 16 is bad together with the rest (46%).

**Crimson's**: `CRIMSON.md`, "What the night taught".

## Next, as Marcos set it at the end of the night

1. Red Fish takes what was learnt (switch 19 first), judged at depth before `PLAYS` changes.
2. Both are taught the puzzle rules.
3. The same match on the puzzles: Crimson trying to beat Red Fish.
