# does Red Fish's black stay ahead of Crimson's white on a puzzle at every weight? files: name=path ...
import json,sys
W={}; par={}
for a in sys.argv[1:]:
    name,path=a.split('=')
    try: f=open(path)
    except: continue
    for l in f:
        try: d=json.loads(l)
        except: continue
        g=d.get('b')
        if not g: continue
        par[d['i']]=(tuple(d['best']),d['set'])
        r='held' if not g['won'] else 'cost' if (g['pts'],g['moves'])>tuple(d['best']) else 'par' if (g['pts'],g['moves'])==tuple(d['best']) else 'crimson'
        W.setdefault(d['i'],{})[name]=(r,g['pts'],g['moves'],g['slip'])
names=[a.split('=')[0] for a in sys.argv[1:]]
for i in sorted(W):
    row=W[i]
    if not any(v[0] in('held','cost') for v in row.values()): continue
    n=sum(v[0] in('held','cost') for v in row.values())
    print(i,'set',par[i][1],'par',list(par[i][0]),'|',' '.join(f"{k}:{row[k][0]}({row[k][1]},{row[k][2]})" if k in row else f"{k}:-" for k in names),'| Red ahead',n,'of',len(row), '<<< every weight' if n==len(row) and len(row)>=3 else '')
