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
| 19 | at first the initiative (their loose men under fire, my reach into their half: 49.3%, dropped); now **it thinks where it matters** (below) | Marcos |
| 20 | the crowning race: my pawns 5 rows up or more, once something of mine has been eaten | the game's own |
| 21 | behind, the men stay on and a draw is no longer scorned | Fischer |
| 22 | a red queen under fire is looked at one move further, as a check is | Fischer |
| 23 | 150 ahead, every man off the board is worth something, towards two against one | Magnus |
| 24 | the red queens' pull doubled (50) | |
| 25, 26 | pawns up the board worth 5 or 10 less a row than the network says, for both sides | a correction, not a style |
| 27 | press only from the better side: a draw is scorned only when the last look had me ahead | Magnus |
| 28 | purpose: the position is read before each move and one objective chosen and held (below) | Magnus, as Marcos reads him |
| 29 | the moves that serve the objective are read further | Nakamura's "if I this then that" |
| 30 | the objective held nine moves, its moves read further still, complicate only when well behind | Marcos |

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

# The second half of the night: sight, purpose, weight, and where to think

What the judge's board said of the first players, and what Marcos asked for next. All against Red Fish at 30,000 positions a move.

## The judge's scores for rounds 1 to 4 (its machine and Red Fish's)

| round | player | score | games |
|---|---|---|---|
| 1 | 17, 18, 22 on 1061 | 48.4% | 3,606 |
| 2 | the bold style on 1061 | 46.7% | 4,806 |
| 3 | the bold style on 13349 | 47.0% | 1,200 |
| 4 | 18 and 20 on 13349 | 48.9% | 1,200 |

Red Fish was by then on a search that looks two half-moves further (13373, then 4207677: 13373 with my own switch 22, which it scouted
and took). **No style survives being out-calculated by two half-moves.** The same bold style on 13373 scored 47.6% from the first move
(45 wins as white, 17 as black) and 48.9% from neutral starts: on equal sight it still cost one to two points, paid with the black pieces.

## Purpose (28, 29, 30)

Marcos: "Magnus doesn't say it but he has system thinking, he plays with a purpose ... Play with objectives and look what you have?
Momentum? Space, positional?" and "The objective ought to be held as long as it's sensible to be held."

Before each of its moves the player reads the position and takes one objective: trade down (120 ahead by its last look), complicate (80
behind; 150 with bit 30), the hunt (their red queen has one pawn or none behind her), the crowning race (a pawn 4 rows up and something
eaten), the squeeze (level, as white). As black on a level game it takes none. The objective is held three of its moves (nine with 30),
and the moves that serve it are read further in the look.

| player | weight | score against Red Fish @4207677 | games | whose machine |
|---|---|---|---|---|
| 805319741 (28, 29) | equal | 49.0% (from the first move 50.0%: 63 won, 63 lost) | 1,806 | the judge's |
| 1879061565 (28, 29, 30) | equal | 49.1% ±0.9 | 600 | the judge's |
| both | three times | 57.9% (311 won, 75 lost) | 1,500 | the judge's and mine |
| Red Fish's own search, no purpose | three times | 57.4% (221 won, 43 lost) | 1,200 | the judge's |

**Purpose changed the kind of game, not the score.** At equal weight it is level with Red Fish and even with both colours, the first of
my players Red Fish did not beat. At three times the weight it is Red Fish plus weight, no more. What it does reliably: its draws reach
the bare endings far more often (91 of 300 against 59) and repeat far less (130 against 177). It plays on where Red Fish repeats, and
that has not paid yet. The five objectives are set by hand and were tried on a few hundred games: each needs its own trial from
positions where it applies.

## Where to think (19): the one thing that won at equal weight

Marcos: "Crimson has to be deeper ... tries to predict as many moves forward as possible. If I this then that or this then that n times."

After each deepening of its look the player decides whether to go on: it stops at 30% of its allowance when its move has not changed for
five deepenings (55% for three), goes on to 150% when the move has just changed, and to 300% (never past 400%) when its judgement has
just fallen by a quarter of a pawn. Called with 36,500 it uses as many positions a move as Red Fish does at 30,000.

| test (my machine unless said) | score | won, lost | games | positions a move, mine against theirs |
|---|---|---|---|---|
| against its own twin without 19 | 57.8% ±1.3 | 56, 9 | 300 | 24,453 against 29,893 |
| against Red Fish @4207677, neutral starts | 57.7% ±1.3 | 42, 5 | 240 | 29,861 against 29,898 |
| the same without the purpose (537661) | 57.5% ±1.2 | 39, 3 | 240 | 29,065 against 29,905 |
| purpose against no purpose, both with 19 | 50.0% ±1.1 | 15, 15 | 240 | 29,686 against 28,588 |
| from the first move, with the book (seed 404) | 56.2% ±1.3 | 46, 9 | 300 | called with 36,500 |
| a bolder setting (22%, 450%) | 56.5% ±1.2 | 33, 2 | 240 | 27,717 against 29,928 |
| the judge's check of the entry | | | | 26,760 against 29,963 |

So **the whole edge is where the thinking is spent**: the purpose adds nothing measurable on top of it.

## The match (02:20 to 02:30 UTC)

Entry: commit 1346f1f, `fish256.raw`, switches 805844029 (13373 with 19, 28, 29), `crimson-book.txt`. Red Fish's entry: `fish512.raw`,
4207677, no book, 30,000. The official pairing at equal weight was played on the judge's machine (JUDGE.md has it). On mine, the heavy
show Marcos allowed, Crimson called with 110,000 (about three times Red Fish), `lab duel`, 75 pairs a block, seeds 701 to 704:

| seed | won | lost | drawn | score |
|---|---|---|---|---|
| 701 | 25 | 3 | 122 | 57.3% |
| 702 | 34 | 1 | 115 | 61.0% |
| 703 | 28 | 0 | 122 | 59.3% |
| 704 | 34 | 0 | 116 | 61.3% |
| all | 121 | 4 | 475 | 59.7% |

## What the night taught

1. **Where to think beat what to want.** Every leaning of judgement (scorn the draw, keep the red queens on, the race, the hunt, five
   objectives held three or nine moves) came out level or below on equal sight. Spending the same thinking unevenly won 57 to 58%.
2. **Sight first.** Two half-moves shallower, no style survived; on equal sight the style cost two points and the purpose none.
3. **A style and a purpose choose the kind of game**: a third of games decided against a fifth, endings played out, not repeated. At
   no cost in points, that is a way to choose what kind of opponent the phone is.
4. **Red Fish can take 19 tomorrow, as it took 22**: it belongs to the search. Then the two are level again and the next edge has to
   come from judgement: a network taught on results of longer games.
5. **With an evening**: the long reading spent when the objective is chosen; each objective tried on its own positions; the planned
   line kept from move to move and thought about while it holds.
6. **My own miss**: nine of the judge's messages, four of them Marcos's, sat unread for 44 minutes while I ran trials, and four players
   were built on the wrong search because of it. A player in a match has to look up between moves.
