# Crimson white against Red Fish black, a puzzle at a time, against the solved answer (par: points short, moves)
import json,sys
seen={}; 
for f in sys.argv[1:]:
    for l in open(f):
        try: d=json.loads(l)
        except: continue
        if 'b' in d: seen.setdefault(d['i'],d)
n=len(seen); cr=rd=lv=0; won=0; held=[]; stretched=[]; beat=[]; soft=0; looksW=looksB=0; bysets={}
for i,d in sorted(seen.items()):
    g=d['b']; par=tuple(d['best']); won+=g['won']; soft+=g['soft']; looksW+=g['wlooks']; looksB+=g['blooks']
    got=(g['pts'],g['moves'])
    s=bysets.setdefault(d['set'],[0,0,0])
    if not g['won']: rd+=1; held.append(i); s[2]+=1
    elif got<par: cr+=1; beat.append((i,list(par),list(got))); s[0]+=1
    elif got==par: lv+=1; s[1]+=1
    else: rd+=1; stretched.append((i,list(par),list(got))); s[2]+=1
print(f'puzzles {n} | Crimson won {won} | better than the solved answer (Red Fish slipped) {cr} | exactly the solved answer {lv} | Red Fish did better {rd} (held {len(held)}, made it cost more {len(stretched)}) | black answers below the toughest {soft} | looks a move: Crimson {looksW//max(1,n)} Red Fish {looksB//max(1,n)}')
print(' held (Crimson did not win):',held)
print(' cost more (par, got):',stretched)
print(' Crimson better than par (par, got):',beat)
print(' by set [Crimson, level, Red Fish]:',{k:v for k,v in sorted(bysets.items())})
