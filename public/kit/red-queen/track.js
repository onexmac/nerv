// Is the puzzle still going well? (Marcos, 26 Dec: "When player is in a bad track we could make the song a bit more melancholic".) From where the
// board stands, the fewest moves to the red square against black as it plays (engine.js turn, Red Fish's answers), looked for off the page's thread,
// or in small bites on it where a worker can't be made. Nothing here is said to the player: only the music hears it (sound.js track).
import {moves,turn,apply,solved,lost,stalemated,isSentry} from './engine.js';
import {teach} from './redfish.js';
// {left} the moves it takes, null when there is no way; {} when it is too wide to tell. Yields every few positions
export function* outlook(start,p,cap){
  if(solved(start,p))return {left:0};
  const last=Math.max(0,...(p.rise||[]).map(r=>r[1])),c0=p.count0|0,K=(b,n)=>p.rise?b+'|'+Math.min(n,last):b,seen=new Set([K(start,c0)]);let level=[start],k=0;
  for(let d=1;level.length;d++){const next=[];
    for(const b of level){if(++k%16===0)yield;
      for(let f=0;f<b.length;f++){const t=b[f];if(t==='.'||t==='#'||t==='_'||isSentry(t))continue;
        for(const to of moves(b,p,f)){const nb=turn(b,f,to,p,c0+d);if(solved(nb,p))return {left:d};
          if(lost(nb)||p.king&&stalemated(apply(b,f,to,p),p))continue;const q=K(nb,c0+d);if(!seen.has(q)){seen.add(q);next.push(nb)}}}
      if(seen.size>cap)return {}}
    level=next}
  return {left:null};
}
const run=g=>{let r;do r=g.next();while(!r.done);return r.value};
if(typeof document==='undefined'&&typeof postMessage==='function')onmessage=e=>{const {id,start,p,fish}=e.data;let r={};try{if(fish)teach(p,fish);r=run(outlook(start,p,60000))}catch{}postMessage({id,...r})};
// the page's side: one question at a time, the newest waiting; what is known is kept
let worker,asking=null,next=null,id=0;const known=new Map();
function done(q,r){asking=null;if(known.size>400)known.clear();known.set(q.key,r);q.then(r);if(next){const n=next;next=null;ask(n)}}
function ask(q){
  const had=known.get(q.key);if(had){q.then(had);return}
  if(asking){next=q;return}asking=q;q.id=++id;
  const here=()=>{worker=null;const g=outlook(q.start,q.p,6000),bite=()=>{const t0=performance.now();let r;do r=g.next();while(!r.done&&performance.now()-t0<3);if(r.done)done(q,r.value);else if(next&&next.key!==q.key)done(q,{});else setTimeout(bite,24)};setTimeout(bite,60)};
  if(worker===null){here();return}
  try{worker??=new Worker(new URL('./track.js',import.meta.url),{type:'module'});worker.onmessage=m=>{if(asking===q&&m.data.id===q.id)done(q,m.data)};worker.onerror=()=>{if(asking===q)here()};worker.postMessage({id:q.id,start:q.start,p:q.p,fish:q.fish})}catch{here()}
}
// then(bad): no way left to the red square, or three moves more than the puzzle asks for
export function track(start,p,count,fish,then){ask({key:p.start+start+count,start,p:{...p,count0:count},fish,then:r=>then(r.left===null||r.left>0&&count+r.left>=p.par+3)})}
