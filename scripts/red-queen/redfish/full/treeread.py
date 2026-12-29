# What the opening tree says (lab tree's file).   python3 treeread.py <tree file> [book-lines.txt] [book-replayed.txt]
# Values are for white, in hundredths of a pawn as the network counts them; (xx%) is what that is worth in results.
import sys, math, re
T = {}
for l in open(sys.argv[1]):
    f = l.split(); k = int(f[0], 16); nk = int(f[9]); kids = []
    for j in range(nk):
        a, b, c, q, i, ck = f[10 + 6 * j:16 + 6 * j]; kids.append((int(a), int(b), int(c), int(q), i == '1', int(ck, 16)))
    T[k] = dict(b=f[1], turn=int(f[2]), ply=int(f[3]), v=int(f[4]), bv=int(f[5]), n=int(f[6]), open=f[7] == '1', dead=f[8] == '1', kids=kids)
START = 'rnqbpppp....................PPPPRNQB'
root = next(k for k, x in T.items() if x['b'] == START and x['turn'] == 0)
sq = lambda i: 'abcd'[i % 4] + str(9 - i // 4)
def san(b, a, to, pr):
    t = b[a].upper(); x = b[to] != '.'
    s = ('' if t == 'P' else t) + (('abcd'[a % 4] if t == 'P' else '') + 'x' if x else '') + sq(to)
    return s + ('=' + '.PNBRQK'[pr] if pr else '')
pct = lambda v: 100 / (1 + math.exp(-v / 400))
white = lambda x: x['bv'] if x['turn'] == 0 else -x['bv']
def kids(x):   # the moves that got a long look, best for the mover first: (move name, child, white's value)
    o = [(san(x['b'], a, b, c), T[ck]) for a, b, c, q, i, ck in x['kids'] if i and ck in T]
    return sorted(o, key=lambda r: r[1]['bv'])
def line(x, most=14):
    s = []; seen = set()
    while x['open'] and len(s) < most and id(x) not in seen:
        seen.add(id(x)); k = kids(x)
        if not k: break
        s.append(k[0][0]); x = k[0][1]
    return ' '.join(s), x
def moves(s):
    o = []; 
    for i, m in enumerate(s.split()): o.append((f'{i // 2 + 1}. ' if i % 2 == 0 else '') + m)
    return ' '.join(o)
print(f'{len(T)} positions, {sum(x["open"] for x in T.values())} opened; the start is worth {white(T[root]):+d} to white ({pct(white(T[root])):.1f}%)\n')
print('FIRST MOVES (white\'s value after best play on both sides, as far as the tree goes)')
for nm, c in kids(T[root]):
    l, end = line(c, 11); print(f'  {nm:5s} {white(c):+4d} ({pct(white(c)):.1f}%)  looked at {c["n"]:5d} times | {moves(nm + " " + l)}')
print('\nBLACK\'S ANSWERS to the best three')
for nm, c in kids(T[root])[:3]:
    print(f'  after 1. {nm}:')
    for n2, c2 in kids(c)[:6]:
        l, end = line(c2, 10); print(f'     {n2:5s} {white(c2):+4d} ({pct(white(c2)):.1f}%)  {c2["n"]:5d} | {moves(nm + " " + n2 + " " + l)}')
CLAIMS = open(sys.argv[4], 'w') if len(sys.argv) > 4 else None   # a fourth name: every move of the book that gave up 40 or more, with the tree's move, as lines for lab deep
if len(sys.argv) > 2:
    rep = {}
    if len(sys.argv) > 3:
        for l in open(sys.argv[3]):
            m = re.match(r'(.{52}) +([\d.]+)  \(', l)
            if m: rep[m.group(1).strip()] = float(m.group(2))
    print('\nTHE BOOK\'S LINES: where each stands at its end, and every move that gave up 25 or more (what the tree would play instead)')
    rows = []
    for l in open(sys.argv[2]):
        name, ms = l.strip().split('|'); x = T[root]; notes = []; ok = True; lost = [0, 0]
        for i, w in enumerate(ms.split()):
            p = [int(t) for t in w.split('-')] + [0]; a, b, c = p[:3]; ch = None
            if not x['open']: ok = False; break
            for ka, kb, kc, q, inn, ck in x['kids']:
                if (ka, kb, kc) == (a, b, c) and ck in T: ch = T[ck]
            if ch is None: ok = False; break
            k = kids(x); best = k[0]; gave = (-ch['bv']) - (-best[1]['bv'])   # for the mover
            if gave <= -40 and CLAIMS is not None:
                pre = ' '.join(ms.split()[:i]); ba, bb, bc = next((ka, kb, kc) for ka, kb, kc, q, inn, ck in x['kids'] if ck in T and T[ck] is best[1])
                CLAIMS.write(f'{name} @ {i // 2 + 1}{"." if i % 2 == 0 else "..."} {san(x["b"], a, b, c)} (book)|{(pre + " " + w).strip()}\n{name} @ {i // 2 + 1}{"." if i % 2 == 0 else "..."} {best[0]} (tree)|{(pre + " " + str(ba) + "-" + str(bb) + ("-" + str(bc) if bc else "")).strip()}\n')
            if gave <= -25: notes.append(f'{i // 2 + 1}{"." if i % 2 == 0 else "..."} {san(x["b"], a, b, c)} gives up {-gave} (better {best[0]})'); 
            lost[i % 2] += max(0, -gave); x = ch
        rows.append((white(x) if ok else None, name, notes, lost, x))
    for v, name, notes, lost, x in sorted(rows, key=lambda r: -(r[0] if r[0] is not None else -9999)):
        l, end = line(x, 6)
        print(f'  {name:48s} {("%+4d (%.1f%%)" % (v, pct(v))) if v is not None else "not all in the tree":14s}' + (f'  replayed {rep[name]:.1f}' if name in rep else '') + f' | goes on: {l}')
        for nt in notes: print(f'        {nt}')
