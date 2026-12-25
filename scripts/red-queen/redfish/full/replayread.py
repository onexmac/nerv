# The opening lines replayed (lab mid's file, plain or .gz) against the 24 Dec table in OPENINGS.md: each line's score then and now,
# how alike the two replays are, and whether trading the red queens still decides fewer games.
#   python3 replayread.py openings-replay.txt.gz
import re, sys, math, collections, gzip, os
R=os.path.dirname(os.path.abspath(__file__))+'/'
old={}
for l in open(R+'OPENINGS.md'):
    f=[x.strip() for x in l.split('|')]
    if len(f)>9 and re.match(r'^[+-]?\d+$',f[3] or '') and '±' in f[4]:
        old[f[1]]=dict(tree=int(f[3]),w=float(f[4].split()[0]),drawn=int(f[5].rstrip('%')),qq=int(f[6].rstrip('%')),starts=f[2],kind=f[9])
G=collections.defaultdict(list); P=collections.defaultdict(list); names={}
for l in (gzip.open(sys.argv[1],'rt') if sys.argv[1].endswith('.gz') else open(sys.argv[1])):
    if l[0]=='G':
        f=l[2:].rstrip('\n').split(' ',2); name,res,plies,why,last=f[2].split('|'); G[name].append((float(res),int(plies),(int(f[0]),int(f[1])))); 
    elif l[0]=='P':
        _,i,k,ply,b,turn,v,a,to,pr=l.split(); P[(int(i),int(k))].append((int(ply),b))
def qq(key):
    off=[None,None]
    for ply,b in sorted(P[key]):
        for s,q in ((0,'Q'),(1,'q')):
            if q not in b and off[s] is None: off[s]=ply
    return off[0] is not None and off[1] is not None and max(off)<=40
rows=[]
for name,gs in G.items():
    n=len(gs); s=sum(r for r,_,_ in gs)/n; se=math.sqrt(sum((r-s)**2 for r,_,_ in gs)/n/n); d=sum(1 for r,_,_ in gs if r==.5)/n
    rows.append((name,n,100*s,100*se,100*d,100*sum(qq(k) for _,_,k in gs)/n,sum(p for _,p,_ in gs)/n))
tot=sum(r[1] for r in rows); print('games',tot,'lines',len(rows))
def grp(tag,rs):
    n=sum(r[1] for r in rs); 
    if not n: return
    s=sum(r[2]*r[1] for r in rs)/n; d=sum(r[4]*r[1] for r in rs)/n; q=sum(r[5]*r[1] for r in rs)/n
    allg=[x for nm in [r[0] for r in rs] for x in G[nm]]; se=math.sqrt(sum((x[0]-s/100)**2 for x in allg))/len(allg)
    print(f'{tag:32s} lines {len(rs):2d} games {n:4d}  white {s:4.1f} ±{100*se:.1f}  drawn {d:3.0f}%  red queens both off by move 20: {q:3.0f}%')
book=[r for r in rows if r[0] in old]; grp('the 38 named lines',book); grp("Crimson's three",[r for r in rows if r[0].startswith('Crimson')]); grp("the tree's main lines",[r for r in rows if r[0].startswith('Tree')]); grp("the engines' own six",[r for r in rows if r[0].startswith('Engine')])
if book:
    xs=[old[r[0]]['w'] for r in book]; ys=[r[2] for r in book]; mx=sum(xs)/len(xs); my=sum(ys)/len(ys)
    c=sum((x-mx)*(y-my) for x,y in zip(xs,ys))/math.sqrt(sum((x-mx)**2 for x in xs)*sum((y-my)**2 for y in ys)) if len(xs)>2 else 0
    xt=[old[r[0]]['tree'] for r in book]; mt=sum(xt)/len(xt); ct=sum((x-mt)*(y-my) for x,y in zip(xt,ys))/math.sqrt(sum((x-mt)**2 for x in xt)*sum((y-my)**2 for y in ys))
    xq=[old[r[0]]['qq'] for r in book]; yq=[r[5] for r in book]; mq=sum(xq)/len(xq); myq=sum(yq)/len(yq); cq=sum((x-mq)*(y-myq) for x,y in zip(xq,yq))/math.sqrt(sum((x-mq)**2 for x in xq)*sum((y-myq)**2 for y in yq))
    print(f'old score against new score, the 38 lines: r = {c:.2f} ; the tree\'s value against new score: r = {ct:.2f} ; red queens off, old against new: r = {cq:.2f}')
    print(f'spread of the 38 scores: old sd {math.sqrt(sum((x-mx)**2 for x in xs)/len(xs)):.1f} mean {mx:.1f} ; new sd {math.sqrt(sum((y-my)**2 for y in ys)/len(ys)):.1f} mean {my:.1f} ; what chance alone gives with these games: sd {sum(r[3] for r in book)/len(book):.1f}')
print('line | games | white now | then | drawn | queens off')
for r in sorted(rows,key=lambda r:-r[2]): o=old.get(r[0]); print(f'{r[0][:52]:52s} {r[1]:3d}  {r[2]:4.0f} ±{r[3]:.0f}  {(str(int(o["w"])) if o else "  "):>3s}  {r[4]:3.0f}%  {r[5]:3.0f}%  {r[6]:.0f}')
# decided games by whether the queens came off
dq=[(qq(k),r) for gs in G.values() for r,_,k in gs]; a=[r for q,r in dq if q]; b=[r for q,r in dq if not q]
print(f'decided where both red queens fall within 20 moves: {100*sum(1 for r in a if r!=.5)/max(1,len(a)):.0f}% of {len(a)} ; otherwise {100*sum(1 for r in b if r!=.5)/max(1,len(b)):.0f}% of {len(b)}')
