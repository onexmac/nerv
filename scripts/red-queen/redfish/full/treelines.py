# The tree's own main lines, as starts for lab mid.   python3 treelines.py <tree file> <first moves> <answers> <half-moves>
import sys
T = {}
for l in open(sys.argv[1]):
    f = l.split(); k = int(f[0], 16); nk = int(f[9]); kids = []
    for j in range(nk):
        a, b, c, q, i, ck = f[10 + 6 * j:16 + 6 * j]; kids.append((int(a), int(b), int(c), i == '1', int(ck, 16)))
    T[k] = dict(b=f[1], turn=int(f[2]), bv=int(f[5]), open=f[7] == '1', kids=kids)
root = next(k for k, x in T.items() if x['b'] == 'rnqbpppp....................PPPPRNQB' and x['turn'] == 0)
sq = lambda i: 'abcd'[i % 4] + str(9 - i // 4)
def san(b, a, to, pr): t = b[a].upper(); x = b[to] != '.'; return ('' if t == 'P' else t) + (('abcd'[a % 4] if t == 'P' else '') + 'x' if x else '') + sq(to)
def kids(x): return sorted([((a, b, c), T[ck]) for a, b, c, i, ck in x['kids'] if i and ck in T], key=lambda r: r[1]['bv'])
nf, na, plies = int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
for m1, c1 in kids(T[root])[:nf]:
    for m2, c2 in kids(c1)[:na]:
        ms = [m1, m2]; names = [san(T[root]['b'], *m1), san(c1['b'], *m2)]; x = c2
        while len(ms) < plies and x['open'] and kids(x): m, y = kids(x)[0]; names.append(san(x['b'], *m)); ms.append(m); x = y
        print('Tree: ' + ' '.join((f'{i // 2 + 1}.' if i % 2 == 0 else '') + n for i, n in enumerate(names)) + '|' + ' '.join(f'{a}-{b}' + (f'-{c}' if c else '') for a, b, c in ms))
