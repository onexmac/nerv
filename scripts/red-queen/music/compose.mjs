// The composer: node scripts/red-queen/music/compose.mjs [song|index]
// Marcos, 25 Dec: "Music engine is heavy in creation, light on implementation (you are throwing everything in the app to
// resolve, that wasn't the idea)". Everything that needs thinking is thought here, once: for each song (songs.mjs) every
// player's part over its 32 bars, and, for every beat of it, the phrases a move, a reply, a piece taken, a loss, a block
// and a crowning may play from there. It all goes to public/kit/red-queen/songs/<id>.js as finished notes; the phone reads
// the one it needs and plays it. The rules it writes by:
//   1. Everything starts on a beat of the song (Marcos, 25 Dec: "the event tune has to go with the beat of the song, not
//      arrive in between"). It is the only one that is never bent.
//   2. The tune is in front: every note is weighed against the tune and the chords sounding with it, and never rubs a half
//      step against either if there is any other way.
//   3. An event is a phrase, never a note: it goes somewhere and lands.
//   4. Every part is a tune of its own, worth singing alone; what the tune does, it doesn't.
import fs from 'node:fs';import {SONGS,SETS,FANFARES} from './songs.mjs';
const OUT=new URL('../../../public/kit/red-queen/songs/',import.meta.url).pathname;
let seed=1;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const PC={c:0,'c#':1,'g#':8,'d#':3,eb:3,d:2,e:4,f:5,'f#':6,g:7,a:9,bb:10,b:11},midi=s=>s==='-'?0:12*(+s.at(-1)+1)+PC[s.slice(0,-1)];
export const CH={G:[7,11,2],Em:[4,7,11],C:[0,4,7],D:[2,6,9],D7:[2,6,9,0],Am:[9,0,4],Am7:[9,0,4,7],Cj7:[0,4,7,11],Bm:[11,2,6],F:[5,9,0],Cm:[0,3,7],B7:[11,3,6,9],E7:[4,8,11,2],A7:[9,1,4,7]};
const scale=c=>c==='F'?[7,9,11,0,2,4,5]:c==='Cm'?[7,9,10,0,2,3,6]:c==='B7'?[4,6,7,9,11,0,3]:c==='E7'?[4,6,8,9,11,0,2]:c==='A7'?[9,11,1,2,4,6,7]:[7,9,11,0,2,4,6];
const read=s=>s.split('|').map(b=>{const [c,r]=b.split(':'),t=r.trim().split(/\s+/),n=[];for(let i=0;i<t.length;i+=2)n.push([midi(t[i]),+t[i+1]]);return{c:c.trim(),n}});
const wrap=(m)=>((m%12)+12)%12;
const tint=m=>m;
// the last time round is dressed with a few more notes, but a bar the dressing sets rocking keeps its own
const rocks=(...bs)=>{const m=bs.flatMap(b=>b.n).map(n=>n[0]).filter(Boolean);return m.reduce((c,x,i)=>c+(i>1&&x===m[i-2]&&x!==m[i-1]?1:0),0)};
const plain=(home,dressed)=>dressed.map((b,i)=>rocks(home[i-1]??home[i],b,home[i+1]??b)>rocks(home[i-1]??home[i],home[i],home[i+1]??home[i])?home[i]:b);
export function compose(S){
 seed=[...S.id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7);const BAR=S.beats*4,A=read(S.a),Z=read(S.z),B=read(S.b);
 // the last time round, the tune dresses up a little: a long note steps up and back, a pair is dotted
 const dress=bars=>bars.map((b,i)=>({c:b.c,n:i===bars.length-1?b.n:b.n.flatMap(([m,l],j)=>{if(!m||l<8||i%2===0)return[[m,l]];const up=step(m,1,b.c);return[[m,l-4],[up,2],[m,2]]})}));
 function step(m,n,c){const sc=scale(c),d=Math.sign(n);for(let k=0;k<Math.abs(n);){m+=d;if(sc.includes(wrap(m)))k++}return m}
 const home=[...A.slice(0,6),...Z],bars=[...A,...home,...B,...(S.set?home:plain(home,dress(home)))],T=bars.length*BAR,cAt=x=>bars[Math.floor((((x%T)+T)%T)/BAR)].c;
 const sung=[];   // everything written so far: {x,m,l,w}: w how much it matters to what comes after
 const at=Array.from({length:T},()=>[]);const put=(part,notes,w)=>{for(const n of notes)for(let y=0;y<Math.max(1,Math.ceil(n.l));y++)at[(Math.floor(n.x)+y)%T].push({m:n.m,x:n.x,w,on:y===0});return part};
 const tune=[];bars.forEach((b,i)=>{let s=0;for(const [m,l] of b.n){if(m)tune.push({x:i*BAR+s,m,l});s+=l}});put('tune',tune,1);
 const minor=!!S.minor,modes=[[0,1]];
 // what a note costs where it falls
 function price(m,e,c){
  const pcs=CH[c],d=e.l;let p=0,s=Math.floor(e.x)%4;
  if(!pcs.includes(wrap(m)))p+=e.end?14:e.x%BAR===0?6:s===0?(d<=2?1.6:4):s===2?.35:.1,p+=d>3?5:d>2?1.5:0,p+=pcs.some(x=>wrap(m-x)===1)?.7:0;
  else if(wrap(m)===pcs[0])p-=e.end?1.5:.1;if(e.root&&wrap(m)!==pcs[0])p+=5;
  const seen=new Set();
  for(let y=0;y<Math.max(1,Math.ceil(d));y++)for(const o of at[(Math.floor(e.x)+y)%T]){const k=o.x+'/'+o.m;if(seen.has(k))continue;seen.add(k);
   for(const [md,w] of modes){const iv=Math.abs(tint(m,md)-tint(o.m,md)),ic=iv%12;p+=o.w*w*(ic===1||ic===11?(iv<14?16:8):ic===2||ic===10?(iv<13?1.6:.5)*(d<=2?.12:1):ic===0&&iv<13&&o.w>=1?1.1:o.w>=1&&(ic===3||ic===4||ic===8||ic===9)?-.3:0)}}
  return p}
 // the best way through a phrase: every note of the scale it may use, at every place it has, the cheapest path of all
 // (a note outside the chord is a passing one: come to by step, left by step)
 const r0=(m,c)=>CH[c].includes(wrap(m));
 // never two notes back and forth, twice over (Marcos, 25 Dec, on 001: "The neenooneenoo it has is too dark forest like"):
 // where a line does it, the note that closes it is struck off and the line found again
 function solve(es,lo,hi,o){const ban=new Set();let q=walk(es,lo,hi,o,ban);for(let k=0;k<60;k++){const n=q.n,i=n.findIndex((e,i)=>i>2&&e.m===n[i-2].m&&n[i-1].m===n[i-3].m&&e.m!==n[i-1].m);if(i<0)break;ban.add(i+':'+n[i].m);const w=walk(es,lo,hi,o,ban);if(!(w.p<1e6))break;q=w}return q}
 function walk(es,lo,hi,{from=null,pull=.32,leap=1,rock=2.2,same=1.6}={},ban){   // rock: what it costs to go back at once to the note before

  let row=null;const rows=[];
  es.forEach((e,i)=>{const c=cAt(e.x),sc=S.set?[...new Set([7,9,11,2,4,...CH[c]])]:scale(c),r=[];for(let m=lo;m<=hi;m++){if(!sc.includes(wrap(m))||ban.has(i+':'+m))continue;let p=price(m,e,c)+Math.abs(m-e.g)*pull,b=null;
    if(row){let bp=1e9;for(const q of row){const j=Math.abs(m-q.m),t=q.p+(q.b&&q.b.m===m&&q.m!==m?rock:0)+leap*(j===0?same:j<=2?0:j<=4?.7:j<=5?1.1:j<=7?1.7:j<=9?3:j===12?2.6:7)+(j>2&&(!r0(m,c)||!q.in)?3.2:0);if(t<bp){bp=t;b=q}}p+=bp}else if(from!=null)p+=Math.abs(m-from)>9?2:0;r.push({m,p,b,in:r0(m,c)})}rows.push(row=r)});
  let q=row.reduce((a,b)=>b.p<a.p?b:a);const p=q.p,out=[];for(let i=es.length-1;i>=0;i--){out[i]={x:es[i].x,m:q.m,l:es[i].l};q=q.b}return{p:p/es.length,n:out}}
 // is it a tune? it moves, it turns, its leaps come back, it doesn't sit on one note
 const ms0=n=>n.map(x=>x.m);
 function song(n){let p=0,turns=0,same=0;for(let i=1;i<n.length;i++){const d=n[i].m-n[i-1].m,b=i>1?n[i-1].m-n[i-2].m:0;if(!d)same++;if(d*b<0)turns++;if(Math.abs(b)>=5&&d*b>0&&Math.abs(d)>2)p+=1.2}
  const ms=n.map(x=>x.m),r=Math.max(...ms)-Math.min(...ms);if(n.length>3&&!turns)p+=1.4;p+=same*.8;for(let i=3;i<n.length;i++)if(n[i].m===n[i-2].m&&n[i-1].m===n[i-3].m)p+=1.1;if(new Set(ms0(n)).size<Math.min(4,n.length-1))p+=1.6;if(turns>n.length*.7)p+=1;if(n.length>3&&r<4)p+=1.6;let st=0;for(let i=1;i<n.length;i++){const d=Math.abs(n[i].m-n[i-1].m);if(d===1||d===2)st++}const sh=st/(n.length-1);if(sh<.6)p+=(.6-sh)*8;if(sh===1&&n.length>4)p+=.6;if(r>14)p+=1;return p}
 const parts={tune};
 // ---- the answer, in a song that has one: written right after the tune, so all the rest makes room for it. It holds while
 // the tune moves, moves while the tune holds, and breathes with every second bar's end
 if(S.answer){const es=[];for(let i=0;i<bars.length;i++)for(let s=0;s<BAR;s+=4){const x=i*BAR+s,n=[0,1,2,3].filter(y=>tune.some(t=>t.x===x+y)).length,on=tune.filter(t=>t.x<=x).at(-1),g=Math.max(67,Math.min(76,on?step(on.m,-2,cAt(x)):71));
   if(i%2&&s>=BAR-4||i%4===0&&s===0)continue;if(n===0)es.push({x,l:4,g:g+(i%4<2?2:-2)});else if(n===1&&s%8===4)es.push({x,l:4,g});else if(s%8===0)es.push({x,l:s+8<=BAR&&!(i%2&&s+8>BAR-4)&&[4,5,6,7].some(y=>tune.some(t=>t.x===x+y))?8:4,g})}
  const free=[];let e=0;for(const n of es){if(n.x<e)continue;free.push(n);e=n.x+n.l}parts.a=solve(free,64,79,{pull:.34,leap:1.1,same:3}).n;put('a',parts.a,.7)}
 // ---- the hands: a voicing for each bar, the fingers moving as little as they can
 const lo=52,hi=70,voic=[];let was=[55,59,62];
 bars.forEach((b,i)=>{const pcs=CH[b.c],cand=[];for(let m=lo;m<=hi;m++)if(pcs.includes(wrap(m)))cand.push(m);let best=null;for(let a=0;a<cand.length;a++)for(let c=a+1;c<cand.length;c++)for(let d=c+1;d<cand.length;d++){const v=[cand[a],cand[c],cand[d]];if(v[2]-v[0]>13||v[1]-v[0]<3||v[2]-v[1]<3)continue;
   let p=v.reduce((s,m,k)=>s+Math.abs(m-was[k]),0)+(new Set(v.map(wrap)).size<3?3:0)+(b.c.endsWith('7')&&!v.some(m=>wrap(m)===pcs[3])?2:0)+Math.abs(v[1]-60)*.15;if(!best||p<best.p)best={p,v}}voic.push(was=best.v)});
 const root=(c,l,h)=>{let m=l;while(wrap(m)!==CH[c][0])m++;return m>h?m-12:m},fifth=(c,r)=>{const q=CH[c][2];let m=r;while(wrap(m)!==q)m++;return m-r>7?m-12:m};
 // the hand climbs and holds: it never comes back down through the chord it has just gone up
 const GAIT={pick:[[0,'R',12],[4,0,8],[6,1,6],[8,2,6]],roll:S.beats===3?[[0,'R',11],[2,0,6],[4,1,6],[6,2,5]]:[[0,'R',15],[2,0,8],[4,1,8],[6,2,8]],
  // over a breeze, off the beat; short steps, one foot and the other; and one that only falls
  sync:[[0,'R',6],[3,0,3],[6,1,3],[6,2,3],[8,'R',6],[11,0,3],[14,1,2],[14,2,2]],stac:[[0,'R',2],[4,1,1.5],[4,2,1.5],[8,'F',2],[12,0,1.5],[12,2,1.5]],drop:[[0,'R',11],[2,'H',6],[4,2,6],[6,1,6]],
  hop:[[0,'R',5],[4,0,2],[4,1,2],[6,2,3],[10,0,2],[10,1,2],[12,2,3]],lilt:[[0,'R',11],[3,1,6],[6,2,6]],toll:[[0,'R',15],[2,0,10],[4,1,9],[8,2,8]],
  waltz:[[0,'R',10],[4,0,3],[4,2,3],[8,1,3],[8,2,3]]};
 const CALM=S.beats===3?[[0,'R',11],[0,0,10],[2,1,9],[4,2,8]]:[[0,'R',15],[0,0,14],[2,1,12],[4,2,11]];
 const hands=g=>{const out=[];bars.forEach((b,i)=>{for(const [s,k,l] of g){const x=i*BAR+s,r=root(b.c,40,51);let m=k==='R'?r:k==='F'?fifth(b.c,r):k==='H'?voic[i][0]+12:voic[i][k];
   const bad=m=>[...Array(Math.min(3,Math.ceil(l)))].some((_,y)=>at[(x+y)%T].some(o=>o.w>=1&&modes.some(([md])=>[1,11].includes(Math.abs(tint(o.m,md)-tint(m,md))%12))));
   if(bad(m)){const alt=[...voic[i],...voic[i].map(v=>v-12),...voic[i].map(v=>v+12)].filter(v=>v>=43&&v<=74&&!bad(v)).sort((a,c)=>Math.abs(a-m)-Math.abs(c-m))[0];if(alt==null)continue;m=alt}
   if(out.some(n=>n.x===x&&n.m===m))continue;let ln=l;for(let y=1;y<l;y++)if(at[(x+y)%T].some(o=>o.w>=1&&o.on&&modes.some(([md])=>[1,11].includes(Math.abs(tint(o.m,md)-tint(m,md))%12)))){ln=y;break}out.push({x,m,l:ln})}});return out};
 parts.calm=hands(S.set?GAIT[S.gait]:CALM);parts.hands=hands(GAIT[S.gait]);put('hands',parts.hands,.45);
 // ---- the bass: the root, and a step that leads into the next one
 parts.bass=[];bars.forEach((b,i)=>{const r=root(b.c,31,42),nx=root(cAt((i+1)*BAR),31,42),x=i*BAR;if(S.beats===3){parts.bass.push({x,m:r,l:7});if(i%2)parts.bass.push({x:x+8,m:lead(r,nx,b.c),l:3})}
  else{parts.bass.push({x,m:r,l:nx!==r?10:14});if(nx!==r)parts.bass.push({x:x+(i%2?12:14),m:lead(r,nx,b.c),l:i%2?3:2})}});
 put('bass',parts.bass,.55);put('calm',parts.calm,.25);
 function lead(r,nx,c){if(nx===r)return fifth(c,r);const m=nx>r?step(nx,-1,c):step(nx,1,c);return m}
 // ---- black's players. r, the low string: long notes that walk against the tune
 const phrase=(lo,hi,mid,plan,opt)=>{const es=[];for(let x=0;x<T;)for(const [l,g,o] of plan(x)){if(g!=null)es.push({x,l,g:mid+g,...o});x+=l}return solve(es,lo,hi,opt).n};
 const arc=(x,p)=>Math.sin(x/(BAR*p)*Math.PI*2);
 const H=S.beats===3?12:8;
 parts.r=phrase(48,67,57,x=>{const b=x/BAR|0;return x%(BAR*8)>=BAR*7&&H===8?[[BAR,arc(x,8)*4]]:S.beats===3?(b%2?[[8,arc(x,4)*5],[4,arc(x+8,4)*5]]:[[12,arc(x,4)*5]]):[[8,arc(x,4)*5],[b%2?4:8,arc(x+8,4)*5],...(b%2?[[4,arc(x+12,4)*5]]:[])]},{pull:.2});put('r',parts.r,.4);
 // k, what holds it together: one long note a bar, close by
 parts.k=phrase(55,69,62,x=>[[BAR,arc(x,16)*3]],{pull:.15,leap:1.6});put('k',parts.k,.4);
 // b, the one that sings back: where the tune holds it moves, where the tune moves it holds, and it breathes every four bars
 const busy=(x,l)=>{let n=0;for(let y=0;y<l;y++)n+=tune.some(t=>t.x===(x+y)%T);return n};
 parts.b=phrase(57,77,67,x=>{const b=(x/BAR|0)%4,out=[];for(let s=0;s<BAR;s+=4){const g=arc(x+s,4)*6,last=b===3&&s>=BAR-4;if(last){out.push([4,null]);continue}const n=busy(x+s,4);if(n===0)out.push([2,g],[2,g+2]);else if(n>1||s%8===4)out.push([4,g]);else out.push(s%8===0&&busy(x+s+4,4)>0?[4,g]:[2,g],...(s%8===0&&busy(x+s+4,4)>0?[]:[[2,g+1]]))}return out},{pull:.28,leap:1.2});put('b',parts.b,.3);
 // n, the hopping one: one little rhythm all song long, up and down the chord
 const HOP=S.beats===3?[[0,2],[4,2],[6,2],[10,2]]:S.gait==='lilt'||S.gait==='sync'?[[0,3],[3,3],[6,2],[11,3],[14,2]]:[[0,3],[3,3],[6,2],[10,2],[12,2]];const hop=[0,2,5,8,10,12];
 {const es=[];bars.forEach((b,i)=>HOP.forEach(([s,l],j)=>{if(i%8===7&&s>=8)return;es.push({x:i*BAR+s,l,g:61+hop[i%2?HOP.length-1-j:j]})}));parts.n=solve(es,59,79,{pull:.3,leap:.5}).n;put('n',parts.n,.25)}
 // q, the second voice: under the tune, a third or a sixth, in its rhythm
 {const es=tune.filter(t=>t.l>=2).map(t=>({x:t.x,l:t.l,g:step(t.m,-2,cAt(t.x))}));parts.q=solve(es,62,81,{pull:.5}).n.filter((n,i)=>n.m<es[i].g+3);}
 // the glints: high, off the beat, one or two a bar; and the bells that ring the tune's beats once she is queen
 {const es=[];bars.forEach((b,i)=>{for(const s of S.beats===3?[i%2?6:10]:i%2?[6,14]:[10])es.push({x:i*BAR+s,l:2,g:84+(i%4)*2-3})});parts.off=solve(es,77,93,{pull:.25,leap:.4}).n}
 parts.bells=tune.filter(t=>t.x%4===0&&t.l>=3).map(t=>({x:t.x,m:t.m+12,l:4}));
 // ---- a set's songs: nobody makes up a line of their own under a real tune. Each player has one plain thing to do, all of it
 // chord notes: a long low note, a long one above it, the tune a chord note below, a pluck off the beat, a glint on the tune
 if(S.set){const near=(c,m)=>{for(let d=0;d<7;d++)for(const y of [m-d,m+d])if(CH[c].slice(0,3).includes(wrap(y)))return y},rt=(c,l)=>{let m=l;while(wrap(m)!==CH[c][0])m++;return m},under=(m,c)=>{let y=m-3;while(!CH[c].slice(0,3).includes(wrap(y)))y--;return y};
  const each=f=>bars.flatMap((b,i)=>f(b.c,i*BAR,i));
  parts.r=each((c,x)=>[{x,m:rt(c,48),l:BAR-1}]);parts.k=each((c,x)=>[{x,m:near(c,62),l:BAR-1}]);
  parts.b=parts.q=tune.filter(t=>t.x%4===0&&t.l>=4).map(t=>({x:t.x,m:under(t.m,cAt(t.x)),l:t.l}));
  parts.n=each((c,x)=>(S.beats===3?[4,8]:[4,12]).flatMap(s=>[...new Set([near(c,60),near(c,66)])].map(m=>({x:x+s,m,l:2})))).filter(n=>!tune.some(t=>t.x<n.x+n.l&&t.x+t.l>n.x&&[1,11].includes(Math.abs(t.m-n.m)%12)));
  parts.off=tune.filter(t=>t.x%BAR===0).map(t=>({x:t.x,m:t.m+12,l:4}))}
 // ---- the percussion, four layers, one for each piece taken (Marcos, 25 Dec: "taking pieces add percussion"): the hand
 // drums, a shaker, a tambourine on the weak beats with a triangle to open each eight bars, and wood off the beat. Which skin: sound.js SKINS
 const D={pick:[[0,0],[6,2],[8,1],[10,0],[14,2]],roll:S.beats===3?[[0,0],[6,2],[8,1]]:[[0,0],[7,2],[8,1],[14,2]],hop:[[0,0],[4,1],[8,0],[12,1],[14,2]],lilt:[[0,0],[3,2],[6,1],[8,0],[11,2],[14,1]],toll:[[0,4],[8,0],[14,2]],waltz:[[0,0],[4,1],[8,2]],sync:[[0,0],[3,2],[6,1],[8,0],[11,2],[14,1]],stac:[[0,0],[4,1],[8,0],[12,1]],drop:[[0,0],[8,2]]}[S.gait];
 const FILL=S.beats===3?[[0,0],[4,1],[6,2],[8,1],[9,2],[10,1],[11,2]]:[[0,0],[4,1],[8,0],[10,2],[12,1],[14,2],[15,2]],WOOD=S.beats===3?[[2,9],[6,10],[10,9]]:[[2,9],[6,10],[10,9],[12,9],[14,10]];
 parts.p1=[];parts.p2=[];parts.p3=[];parts.p4=[];const hit=(k,x,d)=>parts[k].push({x,m:36+d,l:1});
 bars.forEach((b,i)=>{const x=i*BAR;for(const [s,d] of i%8===7?FILL:D)hit('p1',x+s,d);for(let s=0;s<BAR;s+=2)hit('p2',x+s,s%4?6:5);if(i%8===0)hit('p3',x,8);for(let s=4;s<BAR;s+=S.beats===3?4:8)hit('p3',x+s,7);for(const [s,d] of WOOD)if(i%2||s<8)hit('p4',x+s,d)});
 for(const k of ['p1','p2','p3','p4'])parts[k].sort((a,b)=>a.x-b.x);
 // ---- the phrases: for every beat, what an event there plays. Shapes in steps of the scale from where they start and in
 // sixteenths; every shape is tried and the best tune of them wins, never the one the beat before got
 const W=[[[0,2],[2,2],[4,4],[3,2],[2,2],[4,6]],[[0,4],[2,2],[4,2],[5,4],[4,4]],[[0,3],[1,1],[2,4],[4,2],[2,2],[1,4]],[[0,2],[1,2],[2,2],[4,2],[6,4],[4,6]],[[0,4],[4,4],[3,2],[2,2],[0,6]],[[0,2],[-1,2],[0,2],[2,2],[4,4],[2,4]],[[0,6],[2,2],[1,2],[0,2],[2,6]],[[0,2],[2,2],[1,2],[3,2],[2,2],[4,2],[4,6]],[[0,4],[-1,2],[0,2],[2,4],[0,4]],[[0,2],[4,2],[2,2],[5,2],[4,8]],
  [[0,3],[2,3],[4,2],[5,4],[2,4]],[[0,4],[1,2],[2,2],[0,4],[-3,4]]];
 const R=[[[0,2],[2,2],[1,2],[-1,2],[0,6]],[[0,4],[2,2],[1,2],[0,6]],[[0,3],[2,1],[1,4],[0,4]],[[0,2],[-2,2],[-1,2],[1,2],[0,6]],[[0,4],[-1,2],[1,2],[0,4]],[[0,2],[2,2],[4,4],[2,2],[1,2],[0,4]],[[0,3],[-1,3],[1,2],[0,6]]];
 const TK=[[[4,2],[5,2],[4,2],[2,2],[1,2],[-1,2],[0,6]],[[2,3],[4,1],[5,4],[4,2],[2,2],[0,6]],[[4,4],[2,2],[3,2],[1,2],[2,2],[0,6]],[[0,2],[4,2],[7,4],[4,2],[2,2],[1,2],[0,6]],[[5,3],[4,3],[2,2],[1,4],[0,6]],[[2,2],[4,2],[2,2],[1,2],[0,2],[-3,2],[0,6]]];
 const LS=[[[2,4],[1,4],[0,2],[-1,2],[-3,6]],[[4,3],[2,3],[1,2],[0,6]],[[0,4],[1,2],[-1,2],[-3,8]]];
 const UN=[[[1,2],[2,2],[0,4]],[[2,2],[1,2],[0,4]]],RS=[[[0,2],[1,2],[2,2],[4,2],[7,8]],[[0,4],[2,2],[4,2],[7,8]]];
 const beats=T/4;
 function write(set,lo,hi,starts,rootEnd){let last=-1;return Array.from({length:beats},(_,k)=>{const x=k*4;let best=null;set.forEach((f,j)=>{for(const s0 of starts){const g0=s0+(rnd()-.5);let y=x;const es=f.map(([d,l],i)=>{const e={x:y,l,g:step(Math.round(g0)-1,1,cAt(x)),end:i===f.length-1,root:rootEnd&&i===f.length-1};e.g=d?step(e.g,d,cAt(y)):e.g;y+=l;return e});
    const r=solve(es,lo,hi,{pull:.6}),p=r.p+song(r.n)+(j===last?1.5:0)+rnd()*.25;if(!best||p<best.p)best={p,j,n:r.n}}});last=best.j;return best.n.map(n=>({...n,x:n.x-x}))})}
 const lines={w0:write(W,62,81,[66,67,69]),w1:write(W,67,86,[72,74]),w2:write(W,72,91,[79,81]),b0:write(R,50,69,[55,57]),b1:write(R,55,74,[62,64]),t0:write(TK,59,79,[64,66],true),t1:write(TK,62,83,[69,71],true),l:write(LS,45,67,[55,57]),u:write(UN,64,84,[72,74]),r:write(RS,50,79,[55,57])};
 // the crowning: a run up the chord in thirty-seconds that lands on the next beat with the band under it
 lines.c=Array.from({length:beats},(_,k)=>{const x=k*4,pc=CH[cAt(x)],up=[];for(let m=60;m<=92;m++)if(pc.includes(wrap(m)))up.push(m);const n=[];for(let i=0;i<8;i++)n.push({x:i*.5,m:up[Math.round(i*(up.length-3)/8)],l:.5});
   const e={x:x+4,l:8,g:88,end:true},t=solve([e],84,93).n[0];n.push({x:4,m:t.m,l:8});for(const g of [79,74,67]){const v=solve([{x:x+4,l:8,g,end:true}],g-4,g+4).n[0];if(!n.some(q=>q.x===4&&q.m===v.m))n.push({x:4,m:v.m,l:8})}return n});
 return{S,BAR,T,bars,parts,lines,cAt,tint,minor};
}
// a fanfare: its tune, its second voice, and its chords rolled under it
export function cheer(F){const S=SONGS.find(s=>s.id===F.of),out={tune:[],two:[],chord:[]},ch=[];let x=0;for(const b of read(F.tune)){ch.push([x,b.c]);let s=x;for(const [m,l] of b.n){if(m){out.tune.push({x:s,m,l});let t=m-3;while(!CH[b.c].includes(wrap(t)))t--;out.two.push({x:s,m:t,l})}s+=l}
  const pcs=CH[b.c];let r=36;while(wrap(r)!==pcs[0])r++;out.chord.push({x,m:r,l:s-x});let k=0;for(let m=52;m<=72&&k<4;m++)if(pcs.includes(wrap(m)))out.chord.push({x:x+(++k)*.25,m,l:s-x});x=s}
 return{name:F.name,of:F.of,by:F.by,len:x,home:ch.at(-1)[0],ch:ch.map(([x,c])=>[x,CH[c]]),...out}}
// notes as text: the time since the last one, the pitch, the length, one character each, times in thirty-seconds
const chr=v=>{v=Math.round(v);if(v<0||v>91)throw new Error('out of range '+v);return String.fromCharCode(35+v)};
export const pack=ns=>{let x=0,s='';for(const n of [...ns].sort((a,b)=>a.x-b.x||a.m-b.m)){let d=Math.round((n.x-x)*2);while(d>91){s+=chr(91)+chr(0)+chr(0);d-=91}s+=chr(d)+chr(n.m-24)+chr(Math.min(91,n.l*2));x=n.x}return s};
if(process.argv[1]?.endsWith('compose.mjs')){
 const only=process.argv[2],sets={};fs.mkdirSync(OUT,{recursive:true});
 for(const S of SONGS){if(only&&S.id!==only&&S.set!==only)continue;const c=compose(S),names=[...new Set(c.bars.map(b=>b.c))];
  const o={id:S.id,name:S.name,bar:c.BAR,bpm:S.bpm,minor:c.minor,lead:S.lead,hands:S.hands,key:S.key,answer:S.answer,kinds:names.map(n=>CH[n]),chords:c.bars.map(b=>names.indexOf(b.c)),parts:Object.fromEntries(Object.entries(c.parts).map(([k,v])=>[k,pack(v)])),lines:Object.fromEntries(Object.entries(c.lines).map(([k,v])=>[k,v.map(pack).join(' ')]))};
  if(S.set){(sets[S.set]??=[]).push(o);continue}
  fs.writeFileSync(OUT+S.id+'.js','// '+S.name+', written by scripts/red-queen/music/compose.mjs\nexport default '+JSON.stringify(o)+';\n')}
 for(const [k,l] of Object.entries(sets))if(l.length===9)fs.writeFileSync(OUT+k+'.js','// The nine songs of a set, the last for its last puzzle, written by scripts/red-queen/music/compose.mjs\nexport default ['+l.map(o=>JSON.stringify(o)).join(',\n')+'];\n');
 if(!only||only==='index'){const f=FANFARES.map(cheer).map(c=>({...c,tune:pack(c.tune),two:pack(c.two),chord:pack(c.chord)}));
  fs.writeFileSync(OUT+'index.js','// The songs there are and how each is won, written by scripts/red-queen/music/compose.mjs\nexport const SONGS='+JSON.stringify(SONGS.map(s=>[s.id,s.name,s.set??'village']))+';\nexport const FANFARES='+JSON.stringify(f)+';\n')}
}
