# Crimson Fish: a style for Red Fish (24 Dec, night)

Marcos: "have crimson fish research into chess basics and theory, I want it to be agressive and creative, tap into Magnus and Fischer
way of playing." Crimson Fish is Red Fish's engine with a style switched on: bits 17 and up of the search's switches (`fish.hpp`),
every one off unless asked for, so the engine that plays (`PLAYS`, 1061) is untouched: checked move for move after each change.

## Where the style comes from

- **Fischer** (Suetin's study of his games before Spassky): very active; takes the initiative back even from hard positions; "in a worse
  position he seizes any opportunity to cause complications"; never a quiet draw.
- **Magnus** (Karolyi's and Grivas's studies of his endings): plays level positions on, improving a little at a time; his trades have a
  goal, they are not avoided as a rule; technique once ahead.
- **In Red Queen's terms, from today's measurements** (OPENINGS.md): with both red queens on, one game in four is decided, with both off
  one in ten; a crowning comes in 6% of games and decides 71%; near two against one a man is a man.

| bit | what it does | whose |
|---|---|---|
| 17 | a draw (repeating, fifty moves, no move left) is worth 30 less than level to me | Fischer |
| 18 | both red queens on the board is worth 25 to me, unless I am 150 ahead already | Magnus |
| 19 | the initiative: their loose men under fire, my reach into their half | Fischer |
| 20 | the crowning race: my pawns 5 rows up or more, once something of mine has been eaten | the game's own |
| 21 | behind, the men stay on and a draw is no longer scorned | Fischer |
| 22 | a red queen under fire is looked at one move further, as a check is | Fischer |
| 23 | 150 ahead, every man off the board is worth something, towards two against one | Magnus |
| 24 | the red queens' pull doubled (50) | |
| 25, 26 | pawns up the board worth 5 or 10 less a row than the network says, for both sides | a correction, not a style |
| 27 | press only from the better side: a draw is scorned only when the last look had me ahead | Magnus |

## What the trials said (my machine, `starts-fair.txt`, 30,000 positions a move, each start both ways, against `fish256.raw` at 1061)

| switches | what | games | score | drawn |
|---|---|---|---|---|
| 132133 | 17 alone | 300 | 50.5 ±1.2 | 80% |
| 263205 | 18 alone | 300 | 51.8 ±1.2 | 80% |
| 525349 | 19 alone | 300 | 49.3 ±1.3 | 81% |
| 1049637 | 20 alone | 300 | 52.3 ±1.3 | 81% |
| 4195365 | 22 alone | 300 | 50.8 ±1.2 | 81% |
| 33555493, 67109925 | 25 alone, 26 alone | 300 each | 50.5 ±1.1, 50.0 ±1.5 | 84%, 77% |
| 13349 | Red Fish's other search, no style | 300 | 51.0 ±1.3 | 79% |
| 4588581 | round 1: 17, 18, 22 | 100 | 53.0 ±2.2 | 78% |
| 32900133 | round 2: 17, 18, 20, 21, 22, 23, 24 | 240 | 49.8 ±1.6 | 74% |
| 32912421 | round 3: round 2's style on 13349 | 600 | 50.4 ±1.1 | 67% |
| 167130149 | round 3 and 27 | 300 | 49.5 ±1.6 | 68% |
| 1324069 | round 4: 18 and 20 on 13349 | 600 | 51.8 ±1.0 | 77% |

Against 13349 itself: round 3's player 46.5 ±1.9 (200 games), round 4's 48.8 ±1.7 (200).

## What it taught

- **With the same network and the same amount of thinking, no leaning of judgement moved the score by more than a point or two.** Every
  first trial that looked like a gain (52.5, 53.2) came back level on fresh games. The 51.8 of round 4 is the 13349 search under it.
- **The style does change the game.** The bold one (round 3) refuses repetitions and the red-queen trade: its games run 98 half-moves
  against 75 and 67% are drawn against 80%. It wins more and loses more, the same total.
- **A real edge needs different eyes**: a network taught on other lessons (results of longer games, weighed more), or more thinking. A
  style is the place to choose what kind of game the phone's opponent plays, at no cost in strength: that may be its use.
- `crimson-book.txt`: nine sharp lines (the red queens stay on, the most decided in the middle games) for a board from move 1.
