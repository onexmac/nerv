// Red Fish's own head: what it plays by where no answer is written down (redfish.js), such as a position you moved black
// into by hand. Built as Stockfish is, a search and a small network that judges where the search stops; it learnt by
// playing the puzzles against itself, knowing only the rules (scripts/red-queen/redfish/learn.cpp, which this reads the
// board exactly as). It plays not to lose; where that can't be helped, to cost you the most points and to last.
import {moves,apply,solved,lost,rise,isSentry} from './engine.js';
import {blackAnswers} from './forced.js';
const LAST=.004,POINTS=.8,PTS={Q:9,R:5,B:3,N:3,'*':1,'@':1,q:9,r:5,b:3,n:3},KIND={'#':0,_:0,'*':1,'@':2,Q:3,R:4,B:5,N:6,q:7,r:8,b:9,n:10,k:11};
const at=[],hop=[];   // the lines out of each square, straight ones first, and a knight's squares
for(let s=0;s<20;s++){const x=s%4,y=s>>2;at.push([[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>{const o=[];for(let c=x+a,d=y+b;c>=0&&c<4&&d>=0&&d<5;c+=a,d+=b)o.push(d*4+c);return o}));
  hop.push(Array.from({length:20},(_,t)=>t).filter(t=>Math.abs(x-t%4)*Math.abs(y-(t>>2))===2))}
// a network from its file: whole numbers, each layer with its own scale
export function read({w,h,s,d}){
  const raw=Uint8Array.from(atob(d),c=>c.charCodeAt(0)),v=new Int16Array(raw.buffer);let k=0;const take=(n,q)=>{const o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=v[k++]*q;return o};
  return {w,h,w1:take(380*w,s[0]),b1:take(w,s[1]),w2:take(h*w,s[2]),b2:take(h,s[3]),w3:take(h,s[4]),b3:s[5],a:new Float32Array(w)};
}
export function judge(N,b,p,c){
  const {w,h,w1,b1,w2,b2,w3,a}=N,hw=new Uint8Array(20),hb=new Uint8Array(20);a.set(b1);let goal=p.king?-1:p.goal;
  const on=f=>{for(let k=0,o=f*w;k<w;k++)a[k]+=w1[o+k]};
  for(let s=0;s<20;s++){const t=b[s];if(t==='.')continue;on(KIND[t]*20+s);if(t==='#'||t==='_')continue;if(t==='k')goal=s;
    if(t==='*'){if(s>=4){if(s%4>0)hw[s-5]=1;if(s%4<3)hw[s-3]=1}continue}
    const to=isSentry(t)?hb:hw,l=t.toLowerCase();if(l==='n'){for(const q of hop[s])to[q]=1;continue}
    for(let k=l==='b'?4:0;k<(l==='r'?4:8);k++)for(const q of at[s][k]){to[q]=1;if(b[q]!=='.'||l==='k')break}}
  if(goal>=0)on(240+goal);
  for(const [q,m] of p.rise||[]){const d=m-c;if(d>0)on(260+q*4+(d===1?0:d===2?1:d<=4?2:3))}
  for(let s=0;s<20;s++){if(hw[s])on(340+s);if(hb[s])on(360+s)}
  let z=N.b3;for(let j=0;j<h;j++){let s=b2[j];for(let k=0,o=j*w;k<w;k++)if(a[k]>0)s+=w2[o+k]*a[k];if(s>0)z+=w3[j]*s}
  return 1/(1+Math.exp(-z));
}
const total=b=>{let v=0;for(const t of b)v+=PTS[t]||0;return v},short=(b,p)=>{let v=total(p.start);for(const t of b){const q=PTS[t]||0;v+=isSentry(t)?q:-q}return v};
const back=v=>(v-LAST)/(1-LAST);   // a bound before the move's own little worth is added
function ours(N,b,p,c,d,lo){   // white to move: the least black can be held to
  if(!d)return judge(N,b,p,c);
  const list=[];for(let f=0;f<20;f++){const t=b[f];if(t==='.'||t==='#'||t==='_'||isSentry(t))continue;for(const to of moves(b,p,f))list.push([-(PTS[b[to]]||0)*10-(t==='*'||t==='@'),f,to])}
  list.sort((x,y)=>x[0]-y[0]);let best=1;
  for(const [,f,to] of list){let a=apply(b,f,to,p),v;if(solved(a,p))v=POINTS*short(a,p)/total(p.start);else{if(p.rise)a=rise(a,p,c+1).b;v=lost(a)?1:theirs(N,a,p,c+1,d-1,back(lo),back(best))[0]}
    v+=LAST*(1-v);if(v<best)best=v;if(best<=lo)break}
  return best;
}
function theirs(N,a,p,c,d,lo,hi){   // black to answer: the most it can get, and the answer
  const as=blackAnswers(a,p);if(!as.length)return [1,null];const k=as.find(lost);if(k)return [1,k];
  const o=d?as.map(r=>[judge(N,r,p,c),r]).sort((x,y)=>y[0]-x[0]):as.map(r=>[0,r]);let best=-1,to=null;
  for(const [,r] of o){const v=ours(N,r,p,c,d,Math.max(lo,best));if(v>best){best=v;to=r}if(best>=hi)break}
  return [best,to];
}
// black's answer after your move number c, looking d of your moves ahead
export const answer=(N,a,p,c,d=2)=>theirs(N,a,p,c,d,0,2);
