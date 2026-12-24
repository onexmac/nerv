# The middle games each opening leads to (lab mid's file), and what a position's parts are worth by the look taken in those games.
#   python3 midread.py <mid file> [elements]
import sys, math, collections
import numpy as np
G = {}; P = collections.defaultdict(list)
for l in open(sys.argv[1]):
    if l[0] == 'P':
        _, i, k, ply, b, turn, v, a, to, pr = l.split(); P[(int(i), int(k))].append((int(ply), b, int(turn), int(v), int(a), int(to), int(pr)))
    elif l[0] == 'G':
        f = l[2:].rstrip('\n').split(' ', 2); name, res, plies, why, last = f[2].split('|'); G[(int(f[0]), int(f[1]))] = (name, float(res), int(plies), why, last)
def count(b):
    w = collections.Counter(c for c in b if c.isupper()); k = collections.Counter(c.upper() for c in b if c.islower()); return w, k
def rows(b):   # how far each side's pawns have gone, in rows from home
    return sum(7 - i // 4 for i, c in enumerate(b) if c == 'P'), sum(i // 4 - 1 for i, c in enumerate(b) if c == 'p')
by = collections.defaultdict(list)
for key, (name, res, plies, why, last) in G.items():
    ps = sorted(P[key]); d = dict(res=res, plies=plies)
    qoff = [None, None]; back = 0; promo = 0; king = 0; first = None; had = [True, True]; men16 = None; lead = None
    for ply, b, turn, v, a, to, pr in ps:
        if first is None and b[to] != '.': first = ply
        if pr: promo += 1; back += pr == 5
        for s, q in ((0, 'Q'), (1, 'q')):
            on = q in b
            if had[s] and not on and qoff[s] is None: qoff[s] = ply
            had[s] = on
        if 'K' in b or 'k' in b: king = 1
        if ply >= 24 and men16 is None: men16 = sum(c != '.' for c in b); r = rows(b); lead = r[0] - r[1]
    d.update(qtrade=qoff[0] is not None and qoff[1] is not None and max(qoff) <= 40, qlost=(qoff[0] is not None) + (qoff[1] is not None), promo=promo, back=back, king=king, first=first if first is not None else plies, men=men16 if men16 else 0, lead=lead if lead is not None else 0, v12=next((v for ply, b, t, v, a, to, pr in ps if ply >= 12), 0))
    w, k = count(last); d['two'] = (sum(w.values()) == 1) != (sum(k.values()) == 1) and res != .5; d['why'] = why
    by[name].append(d)
if len(sys.argv) < 3:
    print(f'{len(G)} games. For each start: white\'s score, drawn, length; then how its games go: first capture (half-move), men left 12 moves on, pawn rows white is ahead by then,')
    print('games where both red queens fall within 20 moves, crownings a game, games with a red queen crowned back, with a king, ended by two against one\n')
    print(f'{"":50s} score  drawn  len | 1st x  men  rows | queens off  crown  back  king  2v1')
    for name, ds in sorted(by.items(), key=lambda r: -np.mean([d['res'] for d in r[1]])):
        m = lambda k: np.mean([d[k] for d in ds]); n = len(ds); s = m('res'); se = np.std([d['res'] for d in ds]) / math.sqrt(n)
        print(f'{name[:50]:50s} {100 * s:4.0f}±{100 * se:.0f} {100 * np.mean([d["res"] == .5 for d in ds]):4.0f}% {m("plies"):5.0f} | {m("first"):5.1f} {m("men"):5.1f} {m("lead"):+5.1f} | {100 * m("qtrade"):8.0f}% {m("promo"):6.2f} {100 * np.mean([d["back"] > 0 for d in ds]):4.0f}% {100 * m("king"):4.0f}% {100 * m("two"):4.0f}%')
else:   # the elements: what one more of each is worth, in points of result out of 100 by the look taken at that move, everything else level
    X = []; Y = []; M = []; gid = []
    for gi, (key, ps) in enumerate(P.items()):
        for ply, b, turn, v, a, to, pr in ps:
            if abs(v) > 2500 or ply % 2: continue
            w, k = count(b); f = []
            for t in 'PNBRQ': f.append(w[t] - k[t])
            rw, rk = rows(b); ammo = [sum(1 for t in 'NBRQ' if c[t] == 0) for c in (w, k)]
            far = [max([7 - i // 4 for i, c in enumerate(b) if c == 'P'], default=0), max([i // 4 - 1 for i, c in enumerate(b) if c == 'p'], default=0)]
            f.append(rw - rk)                                             # pawn rows
            f.append((ammo[0] > 0) * rw - (ammo[1] > 0) * rk)             # pawn rows of a side that has something to crown into
            f.append((far[0] >= 5 and ammo[0] > 0) - (far[1] >= 5 and ammo[1] > 0))   # a pawn 5 rows up or more with something to crown into
            f.append((far[0] >= 6 and ammo[0] == 0) - (far[1] >= 6 and ammo[1] == 0)) # a pawn at the door with nothing to crown into
            f.append(ammo[0] - ammo[1])                                   # pieces in the eaten pile (kinds off the board)
            lives = [w['Q'] + w['P'] + w['K'], k['Q'] + k['P'] + k['K']]
            f.append((lives[0] <= 2) - (lives[1] <= 2))                   # down to two lives or fewer
            f.append((w['Q'] and w['P'] <= 1) - (k['Q'] and k['P'] <= 1)) # a red queen with one pawn or none behind her
            f.append(sum(w.values()) - sum(k.values()))                   # men (beyond what each is worth)
            X.append(f); Y.append(1 / (1 + math.exp(-v / 400))); M.append(sum(w.values()) + sum(k.values())); gid.append(gi)
    X = np.array(X, float); Y = np.array(Y); M = np.array(M); gid = np.array(gid)
    names = ['pawn', 'knight', 'bishop', 'rook', 'red queen', 'a pawn row', 'a pawn row, with something to crown into', 'a pawn 5+ rows up with something to crown into', 'a pawn at the door with nothing to crown into', 'a kind in the eaten pile', 'two lives or fewer', 'red queen with one pawn or none', 'one more man']
    print(f'{len(Y)} positions of {len(P)} games, by the look taken at each move (white\'s chance), in points out of 100; ± from games\n')
    print(f'{"":48s}' + ''.join(f'{h:>16s}' for h in ('13-16 men', '9-12', '5-8')))
    out = []
    for lo, hi in ((13, 16), (9, 12), (5, 8)):
        m = (M >= lo) & (M <= hi); Z = np.c_[np.ones(m.sum()), X[m]]; y = Y[m]; A = np.linalg.pinv(Z.T @ Z); w = A @ (Z.T @ y); e = (y - Z @ w)[:, None] * Z; u, ix = np.unique(gid[m], return_inverse=True); S = np.zeros((len(u), Z.shape[1])); np.add.at(S, ix, e); se = np.sqrt(np.diag(A @ (S.T @ S) @ A)); out.append((w, se, m.sum()))
    for j, nm in enumerate(names): print(f'{nm:48s}' + ''.join(f'{100 * w[j + 1]:+9.1f} ±{100 * se[j + 1]:<5.1f}' for w, se, n in out))
    print(f'{"positions":48s}' + ''.join(f'{n:>16d}' for w, se, n in out))
