# What the engines opened with when no book was in play: the first six moves each of the night match's games
# (25 Dec, 2,384 games; openings-used.txt.gz: file, white's result, half-moves, the board after 4 and after 6 moves each | the moves).
#   python3 usedread.py openings-used.txt.gz
import sys, gzip, math, collections
G = []
for l in gzip.open(sys.argv[1], 'rt'):
    h, mv = l.rstrip('\n').split(' | '); f, w, plies, p8, p12 = h.split(); G.append(dict(white=float(w), plies=int(plies), p8=p8, p12=p12, san=mv.split()))
N = len(G); sq = lambda i: 'abcd'[i % 4] + str(9 - i // 4); P = lambda b, ch: set(sq(i) for i, c in enumerate(b) if c == ch)
w = lambda g: P(g['p12'], 'P'); b = lambda g: P(g['p12'], 'p'); Q = lambda g: [sq(i) for i, c in enumerate(g['p12']) if c == 'Q']
def line(name, gs):
    n = len(gs)
    if not n: return
    s = sum(g['white'] for g in gs) / n; d = sum(1 for g in gs if g['white'] == .5) / n; se = math.sqrt(sum((g['white'] - s) ** 2 for g in gs)) / n
    print(f'  {name:46s} {100 * n / N:5.1f}% of games  white {100 * s:4.1f} ±{100 * se:.1f}  drawn {100 * d:.0f}%  half-moves {sum(g["plies"] for g in gs) / n:.0f}')
line('all games', G)
print('first moves:', collections.Counter(g['san'][0] for g in G).most_common(), collections.Counter(g['san'][1] for g in G).most_common())
for white in (True, False):
    c = collections.Counter(); sc = collections.defaultdict(float)
    for g in G:
        for m in set(g['san'][i] for i in range(4, 12) if (i % 2 == 0) == white): c[m] += 1; sc[m] += g['white']
    print('white' if white else 'black', 'moves 3 to 6, share of games (white\'s score):', ', '.join(f'{m} {100 * n / N:.0f}% ({100 * sc[m] / n:.0f})' for m, n in c.most_common(12)))
print('white')
line('the whole front: a5 b4 c4 d4', [g for g in G if {'a5', 'b4', 'c4', 'd4'} <= w(g)])
line('three up: a5 b4 c4, the d-pawn back', [g for g in G if {'a5', 'b4', 'c4'} <= w(g) and ('d2' in w(g) or 'd3' in w(g))])
line('a5 and c4 with the b-pawn at home', [g for g in G if {'a5', 'c4', 'b2'} <= w(g)])
line('the a-pawn stays on a4', [g for g in G if 'a4' in w(g)])
for q in ('c3', 'c1', 'b2', 'd2'): line('the red queen on ' + q, [g for g in G if Q(g) == [q]])
print('black')
line('a6 b6 d6, the c-pawn back', [g for g in G if {'a6', 'b6', 'd6'} <= b(g) and ('c7' in b(g) or 'c8' in b(g))])
line('c6 and d6', [g for g in G if {'c6', 'd6'} <= b(g)])
line('meets a5 with ...a6', [g for g in G if 'a6' in b(g) and 'a5' in w(g)])
for r in ('a7', 'c7', 'b6', 'Na7', 'd6', 'c6'): line('1. a4 ' + r, [g for g in G if g['san'][1] == r])
c = collections.defaultdict(list)
for g in G: c[g['p8']].append(g)
print('the most common positions after four moves each:')
for p, gs in sorted(c.items(), key=lambda x: -len(x[1]))[:8]:
    print(f'  {len(gs):3d} games  white {100 * sum(g["white"] for g in gs) / len(gs):.0f}%  {collections.Counter(" ".join(g["san"][:8]) for g in gs).most_common(1)[0][0]}')
