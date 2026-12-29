// The move log (Marcos, 17 Dec: "log the moves. So we can review and I can understand why you moved or why you
// didn't"). Every attempt, from its first move to how it ended, is one document in the artifact's database, games/<id>:
// your moves, black's answer with the reason it gave and the moves it weighed, the board after each turn. Claude reads
// them from the chat. Nothing is kept when the page runs outside Claude.
// And how long each took (Marcos, 26 Dec: "Let's add the ability to measure time to move pieces in eva01 that way you can record me playing and
// used that as reference"): t, the ms since the puzzle was laid out or reset; pick, when the piece was last touched; song, where the music was; away,
// the ms the app was out of sight.
import {where} from './sound.js';
let t0=performance.now(),picked=null,away=0,hid=0;
const now=()=>Math.round(performance.now()-t0);
export function seen(){t0=performance.now();picked=null;away=0}
export function pick(){picked=now()}
document.addEventListener('rq-reveal',seen,{once:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=performance.now();else if(hid){away+=Math.round(performance.now()-hid);hid=0}});
let db=null,cur=null,chain=Promise.resolve();
(async()=>{try{db=await window.claude?.use?.('db')||null}catch{db=null}})();
export const active=()=>!!cur;
export function begin(puzzle,start){
  cur={id:'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),puzzle,start,at:new Date().toISOString(),v:document.documentElement.dataset.version||'',first:now(),result:'playing',turns:[]};
}
export function turn(entry){if(!cur)return;cur.turns.push({t:now(),...(picked!=null&&(entry.you||entry.black)?{pick:picked}:{}),...(away?{away}:{}),song:where(),...entry});picked=null;save()}
export function end(result,extra={}){if(!cur)return;Object.assign(cur,{result,...extra,ended:new Date().toISOString(),t:now()});save();cur=null}
function save(){
  if(!db||!cur)return;
  const id=cur.id,doc=JSON.parse(JSON.stringify(cur));
  chain=chain.then(()=>db.doc('games/'+id).set(doc)).catch(()=>{});
}
