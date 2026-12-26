// Red Fish, black's engine (Marcos, 23 Dec: "Black should work like a perfect red queen engine. It has to be our stock
// fish"; its name is his). Each puzzle's whole game is solved beforehand (scripts/red-queen/puzzles/redfish.mjs) and black's
// best answer to every position you can reach is kept in fish/<set>.js, one character each, in the order the game walks
// them: so here the same walk is made again and each answer lands on its position. Best is a grandmaster's: not lost while
// it can help it, then the longest defence, then the one that guards the red square, then the one that keeps the most of its
// pieces, then the one that leaves you the fewest winning moves. Nothing is thought out on the phone. A position no walk reaches (black moved by hand, Auto off) is not in it, and black.js answers there.
import {moves,apply,solved,lost,rise,isSentry} from './engine.js';
import {blackAnswers} from './forced.js';
const books=new Map(),keyOf=p=>p.start+p.goal;
export const knows=p=>books.has(keyOf(p));
function* walk(p,text,out){
  const last=out.length-1,lvl=c=>Math.min(c,last),had=out.map(()=>new Set()),nodes=[[p.start,0]];had[0].add(p.start);let at=0;
  for(let k=0;k<nodes.length;k++){const [b,c]=nodes[k];
    for(let f=0;f<b.length;f++){const t=b[f];if(t==='.'||t==='#'||t==='_'||isSentry(t))continue;
      for(const to of moves(b,p,f)){let a=apply(b,f,to,p);if(solved(a,p))continue;if(last)a=rise(a,p,c+1).b;if(lost(a))continue;
        const l=lvl(c+1);if(out[l].has(a))continue;const ans=blackAnswers(a,p);if(!ans.length){out[l].set(a,null);continue}
        const nb=ans[text.charCodeAt(at++)-35];out[l].set(a,nb);
        if(lost(nb)||had[l].has(nb))continue;had[l].add(nb);nodes.push([nb,l])}}
    yield}
  if(at!==text.length)throw new Error('red fish: '+p.start);
}
// a puzzle's answers, laid out a little at a time so nothing on screen waits for them; asked for sooner, on to that position at once (the walk goes by moves, so the early ones come first)
export function teach(p,text){
  if(knows(p))return;const last=Math.max(0,...(p.rise||[]).map(r=>r[1])),out=Array.from({length:last+1},()=>new Map()),it=walk(p,text,out),book={out,last,done:false};
  book.step=()=>{book.done=!!it.next().done};books.set(keyOf(p),book);
  if(typeof document!=='undefined'){const some=()=>{const t=performance.now();while(!book.done&&performance.now()-t<5)book.step();if(!book.done)setTimeout(some,12)};setTimeout(some,60)}
}
// black's best answer after your move number n (undefined where Red Fish has none)
export function best(b,p,n=1){const k=books.get(keyOf(p));if(!k)return;const l=Math.min(n,k.last);const at=k.out[l];while(!at.has(b)&&!k.done)k.step();return at.get(b)??undefined}
