// The songs, judged without a speaker: node scripts/red-queen/music/judge.mjs [song]
// Every note of every part and every phrase, at every beat of every song, against the tune and the chords sounding with it,
// in the song's own mode and its clouded one: how many rub a half step, whether every phrase starts on a beat, how many
// notes it has. Exits 1 when a phrase is off the beat or a kind of line rubs more than it may.
import {SONGS} from './songs.mjs';import {compose} from './compose.mjs';
const only=process.argv[2],pct=(a,b)=>(b?a/b*100:0).toFixed(1).padStart(5)+'%';let bad=false;const all={};
for(const S of SONGS){if(only&&S.id!==only)continue;const c=compose(S),T=c.T,hits=(ns,vs,md)=>ns.filter(n=>vs.some(o=>{const a=Math.max(n.x,o.x),z=Math.min(n.x+Math.min(n.l,6),o.x+Math.min(o.l,8));return z-a>=1&&[1,11].includes(Math.abs(c.tint(n.m,md)-c.tint(o.m,md))%12)})).length;
 const modes=c.minor?[0]:[0,1],round=ns=>[...ns,...ns.map(n=>({...n,x:n.x+T}))],tune=round(c.parts.tune),band=round([...c.parts.tune,...c.parts.hands]);const row={};
 for(const k of ['calm','hands','r','k','b','n','q','off'])row[k]=pct(modes.reduce((s,m)=>s+hits(c.parts[k],tune,m),0),c.parts[k].length*modes.length);
 for(const [k,ls] of Object.entries(c.lines)){let n=0,h=0,len=0;ls.forEach((l,i)=>{const at=l.map(v=>({...v,x:v.x+i*4}));if(l[0].x%4)bad=true;len+=l.length;for(const m of modes){n+=at.length;h+=hits(at,band,m)}});row[k]=pct(h,n);(all[k]??=[0,0,0,0]);all[k][0]+=h;all[k][1]+=n;all[k][2]+=len;all[k][3]+=ls.length}
 console.log(S.id.padEnd(9),Object.entries(row).map(([k,v])=>k+v).join(' '))}
for(const [k,[h,n,len,c]] of Object.entries(all)){console.log(k.padEnd(3),'rub',pct(h,n),' notes a phrase',(len/c).toFixed(1));if(h/n>.05)bad=true}
process.exit(bad?1:0);
