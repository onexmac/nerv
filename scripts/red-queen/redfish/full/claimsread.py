# The pawn-against-piece check, read: for each place, white's score played out from the book's move and from the tree's, and what the
# change gained for the side that moves.   python3 claimsread.py <lab mid's file>
# The starts are pawn-or-piece.txt: pairs of lines "<class>: <line> <move> book|..." and "... tree <move>|...".
import sys, collections, math
d = collections.defaultdict(list)
for l in open(sys.argv[1]):
    if l[0] == 'G': f = l[2:].rstrip('\n').split(' ', 2); name, res = f[2].split('|')[:2]; d[name].append(float(res))
keys = sorted(set(n.rsplit(' book', 1)[0].rsplit(' tree', 1)[0] for n in d)); out = []
for k in keys:
    b = [n for n in d if n.startswith(k + ' book')]; t = [n for n in d if n.startswith(k + ' tree')]
    if not b or not t: continue
    x, y = d[b[0]], d[t[0]]; sb, st = sum(x) / len(x), sum(y) / len(y); gain = (st - sb) * (-1 if '...' in k else 1)
    se = math.sqrt(sum((v - sb) ** 2 for v in x) / len(x) ** 2 + sum((v - st) ** 2 for v in y) / len(y) ** 2)
    print(f'{k:70s} book {100 * sb:5.1f}  tree {100 * st:5.1f} ({t[0].rsplit(" ", 1)[1]})  gain {100 * gain:+5.1f} ±{100 * se:.1f}'); out.append((k.split(':')[0], gain, se))
for tag in sorted(set(o[0] for o in out)):
    g = [o for o in out if o[0] == tag]; print(f'{tag}: {100 * sum(o[1] for o in g) / len(g):+.1f} ±{100 * math.sqrt(sum(o[2] ** 2 for o in g)) / len(g):.1f} over {len(g)} places')
