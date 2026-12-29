# the puzzles where Red Fish's black comes out ahead of Crimson's white in any of the files given
import json,sys
out=set()
for f in sys.argv[1:]:
    for l in open(f):
        try: d=json.loads(l)
        except: continue
        g=d.get('b'); 
        if not g: continue
        if not g['won'] or (g['pts'],g['moves'])>tuple(d['best']): out.add(d['i'])
print(' '.join(map(str,sorted(out))))
