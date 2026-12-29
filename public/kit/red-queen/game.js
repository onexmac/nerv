import {moves as rqMoves,apply as rqApply,solved as rqSolved,reply,walled,hope,stuck as rqStuck,lost as rqLost,attacked,attackLines as rqLines,square,turn,rise,kingChecked,stalemated} from './engine.js';
import * as C from './chess.js';
import * as log from './log.js';
import {track} from './track.js';
import {puzzles as PZ,chapters as CH,themes} from './levels.js';
import {lessons,sets,kingNo,CASTLE,eats} from './lessons.js';
import {duels,set as duelSet} from './duel-lessons.js';
import {blackAnswers,forced} from './forced.js';
import {teach} from './redfish.js';
import {moved,since,orders} from './moved.js';
import {useMind} from './engine.js';
import {landing,liftFor,squareAt,setTouch} from './drop.js';
import sprite from './sprites.js';
import {t,tt,flap,paint as paintWords,words} from './lang.js';
import {wide as lying,off as offTo,onFlip} from './flip.js';
// How to play (lessons.js), in two sets before the puzzles, How to chess and How to Red Queen (Marcos, 20 Dec: "So it's a
// how to chess and how to red queen"): a chapter each at the top of the box, unnumbered as Red Chess is, so the puzzles'
// chapters still count from 01. They sit at the front of the one list the game walks; what is kept for each is keyed
// apart (sk): a lesson by its own key (C0… for chess; the Red Queen lessons keep the L keys they had), a puzzle by its
// number, so a score stays where it was whatever comes before it
const L=lessons.length,S=sets.length;
const chapters=[...sets.map(s=>({...s,lessons:true})),...(CH||[])];
const puzzles=[...lessons.map((q,k)=>({...q,chapter:q.set,lesson:k})),...PZ.map(q=>({...q,chapter:q.chapter+S}))];
const sk=i=>i<L?lessons[i].key:i-L, ix=k=>{if(typeof k!=='string'||!/^[A-Z]/.test(k))return (+k|0)+L;const j=lessons.findIndex(q=>q.key===k);return j<0?0:j};
const isLesson=i=>i<L;
// How to Red Queen ends with three lessons on the tall tray (duel-lessons.js, played in tall.js): not in this list, they
// follow the set's last 4×5 lesson (lastDS) in its count, its box and its Next
const D=duels.length,DS=Math.max(0,sets.findIndex(s=>s.name===duelSet)),lastDS=D?lessons.reduce((a,q,i)=>q.set===DS?i:a,-1):-1;
// a lesson's number and count are its set's: lesson 03 / 10 of How to chess
const inSet=i=>lessons.slice(0,i).filter(q=>q.set===lessons[i].set).length, setSize=i=>lessons.filter(q=>q.set===lessons[i].set).length+(lessons[i].set===DS?D:0);
const lastOfSet=i=>i<L&&i!==lastDS&&(i===L-1||lessons[i+1].set!==lessons[i].set);
// the chapters', themes' and lessons' names in Spanish, from their own lists
words(Object.fromEntries([...chapters,...Object.values(themes||{}),...lessons,...duels].map(x=>[x.name,x.es])));
words({'Knight under attack':'Caballo amenazado'});
words({'Lesson':'Lección'});
import * as snd from './sound.js';
import {haptic} from './haptic.js';
import {figurine,paper,tabIcon} from './figurines.js';

const $=id=>document.getElementById(id), board=$('board'), rs=$('rs');
// the render's numbers (sprites.js, written by setprep.py): where the squares sit on the tray picture, and how a sprite hangs from its foot
for(const [k,v] of Object.entries(sprite.css))rs.style.setProperty('--'+k,v);
const FOOT=.5;   // a foot stands on its square's centre
// the red queen, and How to chess's hero, the red knight (Marcos, 20 Dec: "let's have a red knight so the player has to
// L his way to the red square"): the white piece's picture in her crimson stain
const asset=(t,red)=>red?'red-'+t.toLowerCase():t.toLowerCase()===t?'black-'+t:t.toLowerCase();
const redHero=t=>t==='@'||t==='*'&&p.hero!=='P';
const art=(key,angle='front')=>'pieces/'+key+'-'+angle+'.webp';
const SIDES=/^(red-)?[bknpr]$|^red-q$/;   // the pieces drawn turned left and right too (no white queen's yet)
for(const k of ['p','r','n','b','red-q','red-n'])for(const f of ['front','left','right'])new Image().src=art(k,f);
new Image().src=art('k');
for(const k of ['black-r','black-n','black-b','black-q'])new Image().src=art(k);

// what a player keeps: the best score per puzzle and where they were
const KEY='red-queen-v5';   // v5: the 200 puzzles (18 Dec); the old nine's scores sat at other numbers
const saved=(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}})();
saved.best??={};saved.stars3??={};saved.marks??={};
// Kinder's twenty changed on 22 Dec (Marcos: "Replace. Specially the first one"; scripts/red-queen/puzzles/kinder.mjs):
// the eight that stayed take their stars and bookmarks to their new places, once; the twelve new ones start with none
if(!saved.kinder){
 const to={1:19,6:3,7:6,10:8,12:9,13:10,14:11,15:12};
 for(const k of ['best','stars3','marks']){const was=saved[k],now={};for(const i in was)if(!(+i<20))now[i]=was[i];else if(to[i]!=null)now[to[i]]=was[i];saved[k]=now}
 if(typeof saved.at==='number'&&saved.at<20)saved.at=to[saved.at]??0;
 saved.kinder=1;
}
// the sets put in order against Red Fish (Marcos, 24 Dec: "Yes reorder"; arrange.mjs): each puzzle's stars and bookmark
// go to its new place, once, and as many puzzles as were open stay open, whichever they are now
// every order after that one is a step of its own (25 Dec: rated again against Red Fish 3.0), and a save walks those it has not
for(let n=saved.order>=2?saved.order:0;n<2+orders.length;n=saved.order){
 const to=n>=2?orders[n-2]:saved.order?since:moved;let open=saved.open||0;while(saved.best[open])open++;if(open)saved.open=open;   // an eva01 save from 24 Dec has had one order already
 // -1: that puzzle left, and another has its place (25 Dec, the twins): its stars go, and what they had opened stays open (kept)
 const next=i=>/^\d+$/.test(i)?to[i]<0?i:to[i]??i:i;
 {const now={};for(const i in saved.kept)now[next(i)]=saved.kept[i];for(const i in saved.stars3)if(to[i]<0)now[i]=saved.stars3[i];saved.kept=now}
 for(const k of ['best','stars3','marks']){const was=saved[k],now={};for(const i in was)if(!(to[i]<0))now[next(i)]=was[i];saved[k]=now}
 for(const k of ['at','last'])if(typeof saved[k]==='number')saved[k]=+next(saved[k]);
 saved.order=n>=2?n+1:2;
}
// the secret chapter (Marcos, 19 Dec: "after a player unlocks all stars they unlock a secret extra 20 Bobby Fischer
// set"): out of the box until every puzzle before it has three stars; always there in the labs
const secretAt=puzzles.findIndex(q=>chapters?.[q.chapter]?.secret);
// a puzzle opens once the one before it is solved (Marcos, 19 Dec: "Puzzles remain locked until the previous one gets
// unlocked"). The labs show the locks and open them all the same, so any puzzle can be tried there
// The lessons are never shut, and puzzle 001 always opens
// eva01's bench (Marcos, 21 Dec: "Unlock grandmaster in eva01"): every set up to the one it names (RQ_OPEN, set only by
// the lab's build) is open and shown, to be played in any order; the app never sets it
const openTo=(()=>{const c=window.RQ_OPEN&&chapters?.findIndex(c=>c.name===window.RQ_OPEN);return c>=0?puzzles.findLastIndex(q=>q.chapter===c):-1})();
const locked=i=>i>L&&i>openTo&&i-L>(saved.open||0)&&!saved.best[sk(i-1)]&&!saved.kept?.[sk(i-1)]&&!saved.best[sk(i)];   // and one already solved never shuts again
const lab=()=>document.documentElement.hasAttribute('data-lab');
// the masters' sets after it open one after another (Marcos, 20 Dec: "Capablanca, Kasparov, Magnus, Bobby. In this
// order, Bobby is last"): each secret chapter shows once every puzzle before it has three stars
const secretStarts=puzzles.map((q,i)=>i).filter(i=>chapters?.[puzzles[i].chapter]?.secret&&puzzles[i-1]?.chapter!==puzzles[i].chapter);
const shown=()=>{if(secretAt<0||lab())return puzzles.length;for(const s of secretStarts)if(!puzzles.slice(0,s).every((_,i)=>i<L||Math.max(saved.stars3[sk(i)]||0,saved.kept?.[sk(i)]||0)>=3))return s;return puzzles.length};
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{}};

// a new player starts on the first lesson; a lab's own start (RQ_START) counts puzzles, as it always has
let index=Math.min(window.RQ_START!=null?L+window.RQ_START:saved.at==null?0:ix(saved.at),shown()-1),p,state,count=0,selected=-1,gest=null,crowned=false,crownAt=-1,view='play',busy=false,eatTimer,taken='',ending=false,took=0,gave=0,history=[];
// black's pieces, the crimson king among them (engine.js isSentry): a tap on him is a look, never a pick (Marcos, 20 Dec:
// "Red queen lesson 5 is broken. Nobody knows what to do": he was taken for one of yours, so the lesson never moved on)
const isBlack=t=>/^[nbrqkp]$/.test(t), movable=t=>t&&t!=='.'&&t!=='#'&&t!=='_'&&!isBlack(t);
// Auto (Marcos, 24 Dec: "Next to the cheat add an auto if I press it in allowed to move the black pieces as well"): on,
// black answers by itself; off, the puzzle stops after your move with black to move (blackTurn) and its pieces are yours
// to pick up, any move the rules give them. Where black may stand still, playing your own next move leaves it standing;
// a crimson king always has to move. hand on a move says its answer was yours, not black's: such a win keeps no stars.
let auto=true,blackTurn=false;
const byHand=()=>history.some(h=>h.hand);
const yours=t=>isBlack(t)?blackTurn:movable(t)&&!(blackTurn&&p.king);
const blackTo=f=>blackAnswers(state,p).flatMap(nb=>nb[f]===state[f]?[]:[[...nb].findIndex((t,i)=>i!==f&&t!==state[i])]);
const legalFrom=f=>blackTurn&&isBlack(state[f])?blackTo(f):moves(state,p,f);
// How to chess plays by chess's own rules (chess.js; Marcos, 21 Dec: "Yes new code for how to chess. No red square");
// everything else by Red Queen's (engine.js). chessWon is the board a chess lesson was won on, once black has answered.
let chessWon='';
const moves=(b,q,f)=>q.chess?chessMoves(b,q,f):rqMoves(b,q,f);
const apply=(b,f,t,q)=>q.chess?C.play(b,q,f,t):rqApply(b,f,t,q);
const solved=(b,q)=>q.chess?C.mated(b,q)||b===chessWon:rqSolved(b,q);
// a board with none of yours left on it is lost, a chess lesson's too (Marcos, 21 Dec: "Fail puzzle if there aren't any
// white pieces, then drop the black ones, so player knows that it failed")
const noneLeft=b=>![...b].some(movable);
const stuck=(b,q)=>q.chess?noneLeft(b):rqStuck(b,q);
const lost=b=>p?.chess?noneLeft(b):rqLost(b);
const attackLines=(b,q)=>q.chess?C.lines(b,q):rqLines(b,q);
// a piece's moves as it can make them, your king's safety aside (a king stepped into check is taken: chessAnswer);
// castling only while neither the king nor his rook has moved in the lesson
function chessMoves(b,q,f){
 const out=C.pseudo(b,q,f);if(b[f]!=='K'||!q.castle)return out;
 const moved=history.some(h=>q.castle.some(c=>h.state[c[0]]!=='K'||h.state[c[2]]!=='R'));
 return moved?out.filter(t=>!q.castle.some(c=>c[0]===f&&c[1]===t)):out;
}
function chessNo(b,q,from,to){
 if(b[from]!=='K')return null;const c=(q.castle||[]).find(c=>c[0]===from&&c[1]===to);if(!c)return null;
 const why=C.castleWhy(b,q,from,to)||(history.some(h=>h.state[c[0]]!=='K'||h.state[c[2]]!=='R')?'moved':null);return why&&CASTLE[why];
}
const rows=()=>p.rows||p.n;
// the files' letters: a to d, or e to h on castling's king's side (lessons.js)
const files=()=>p.files||'abcd';
// efficiency leans on material the way the stars do: seven parts material, three parts moves
// material is in points, as a chess player counts it (Marcos, 17 Dec: "material is how much it could have how much it end
// up having, those pieces aren't worth 2 points"): knight and bishop 3, rook 5, queen 9, a pawn 1, the pawn you are
// crowning left out. What you end with is your pieces still standing and the black ones you took; what you could have,
// the same at the end of the puzzle's best line (levels.js worth, or played out here with black's answers and the blocks).
const VAL={P:1,N:3,B:3,R:5,Q:9,'*':1,'@':1};
// every pawn and red queen is a point, less the one you crown (a puzzle may start with up to three pawns)
const haul=b=>{let v=-1;for(const t of b)if(VAL[t])v+=VAL[t];for(const t of p.start)if(isBlack(t))v+=VAL[t.toUpperCase()]||0;for(const t of b)if(isBlack(t))v-=VAL[t.toUpperCase()]||0;return v};
const could=()=>{if(p.worth!=null)return Math.max(p.worth,haul(state));let b=p.start;(p.line||[]).forEach(([f,t],k)=>{b=turn(b,f,t,p,k+1)});return Math.max(haul(b),haul(state))};
// a puzzle with nothing to keep or win scores its material in full (it read 0 of 0 and capped a perfect run at 30%)
const score=m=>{const c=could(),mat=c>0?haul(state)/c:1,quick=p.par/Math.max(m,p.par);return Math.max(1,Math.round(100*(.7*Math.min(1,mat)+.3*quick)))};
const pad=i=>i<L?String(inSet(i)+1).padStart(2,'0'):String(i-L+1).padStart(PZ.length>99?3:2,'0');
// a master's own moment carries its own name (20 Dec: Be6!!, Rf6!!, the pawn roller, six–nil, the king hunt)
const title=i=>{const q=puzzles[i];return t(i<L?'Lesson':'Puzzle')+' '+pad(i)+(q.title?' · '+tt(q.title.en,q.title.es):q.name?' · '+t(q.name):'')};

// Stars (Marcos, 17 Dec: "if I can eat all the blacks and don't suffer any losses the better for me"): one for the red
// square; the second for material as good as the best win's, in points; the third for that within
// its moves too. A quick win that loses pieces, or leaves black's standing, stays at one star.
// material counts wherever a piece can be won or lost: black to take, or a rising block that crushes what stands on it
// (Marcos, 17 Dec: "There was some material lost here due to the blocks": the stars and efficiency counted the loss, the
// material line showed a dash)
const stakes=()=>/[nbrq]/.test(p.start)||!!(p.rise||[]).length||took>0||gave>0;
// a lesson has no stars (Marcos, 22 Dec: "Lesson stars don't count. Let's not even have them"): learnt, a tick. Only the
// two of How to Red Queen's that teach them show the card: Her way home and Stars (lessons.js stars)
const TICK='<svg class="tick" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.4 4.8 9.2 10 3.2"/></svg>';
const starsFor=m=>haul(state)<could()?1:m>p.par?2:3;
let resultTimer,spinT=0;
// each star won turns in on a spring as it grows, one arm's turn, a touch past and back. The strip has it from 72 degrees
// back to 12 past, 6 a picture; what is left between two pictures is turned by hand
function spinStars(){
 cancelAnimationFrame(spinT);const el=[...$('stars').children].map(s=>s.lastElementChild),still=reduce.matches,t0=performance.now(),go=under(9.5,.55);
 const at=(e,a)=>{const f=Math.max(0,Math.min(14,Math.round((a+72)/6)));e.style.setProperty('--f',f);e.style.setProperty('--r',(a+72-f*6).toFixed(2)+'deg')};
 const tick=now=>{let on=false;el.forEach((e,k)=>{const t=(now-t0)/1000-.3-k*.15;if(still||t>1.1)at(e,0);else{on=true;at(e,-72*(1-go(Math.max(0,t))))}});if(on)spinT=requestAnimationFrame(tick)};tick(t0);
}
// a lesson learnt (all but the two of the stars, whose card is the run's own) opens the bar on Next alone, no card (Marcos, 20 Dec:
// "once finish next button should appear at the footer")
function showResult(){
 if(view==='home')return;
 if(lz&&!p.stars){rs.style.setProperty('--lift','0px');$('result').style.height='0px';$('bar').classList.add('open');return}
 const st=byHand()?0:starsFor(count);
 [...$('stars').children].forEach((s,k)=>s.classList.toggle('on',k<st));$('stars').setAttribute('aria-label',tt(st+' of 3 stars',st+' de 3 estrellas'));
  $('rEaten').innerHTML=stakes()&&!(lz&&!could())?`${haul(state)}<small> / ${could()}</small>`:'—';$('rMoves').innerHTML=`${count}<small> / ${p.par}</small>`;$('rEff').textContent=score(count)+'%';
 const H=$('result').firstElementChild.offsetHeight;
 makeRoom(H);
 // short of three on a lesson of the stars, trying again is the big red key and Next only its arrow (Marcos, 23 Dec:
 // "have the next small as a button with just and arrow, and on his left big red button that says try again")
 const again=!!(lz&&p.stars&&st<3);$('bar').classList.toggle('again',again);
 if(again){redWord('Try again');$('reset').setAttribute('aria-label',t('Try again'))}
 spinStars();$('bar').classList.add('open');$('result').style.height=H+'px';
}
// the card pushes the board up rather than cover it, as far as the room under the puzzle's label, or a lesson's words,
// allows. On its side the card grows in its own column and never meets the board: it is the moves, or a lesson's words,
// that step aside when it reaches them
function makeRoom(H,open=0){
 const words=document.createRange();words.selectNodeContents($('lesson'));const said=lz?words.getBoundingClientRect().bottom:0,over=Math.max($('label').getBoundingClientRect().bottom,said);
 const top=$('bar').getBoundingClientRect().top-(H-open),row=moveRow.foot();
 if(lying()){$('moves').classList.toggle('tuck',row>top-8);$('lesson').classList.toggle('tuck',said>top-8);rs.style.setProperty('--lift','0px');return}
 $('lesson').classList.remove('tuck');const shell=document.querySelector('.board-shell').getBoundingClientRect();
 const need=shell.bottom-top+10,tuck=row>0&&need>shell.top-row-6;   // no room for the moves too: they step aside while the card is up
 $('moves').classList.toggle('tuck',tuck);const room=shell.top-(tuck?over:Math.max(over,row))-6;
 rs.style.setProperty('--lift',Math.max(0,Math.min(room,need))+'px');
}
// the red key's word: Retry on a failed board, Try again on the stars' lesson. Set while it is folded away
function redWord(w){const e=$('reset').querySelector('.kr');e.dataset.t=w;e.textContent=t(w)}
function hideResult(){$('moves').classList.remove('tuck');$('lesson').classList.remove('tuck');clearTimeout(resultTimer);$('bar').classList.remove('open','again');$('result').style.height='0px';rs.style.setProperty('--lift','0px')}
let holdGather=false;
const CROWN_HINT=4;   // how many puzzles show the red mark on the far rail
// the column the pawn is crowned in, on the puzzle's own line: the rail above that square is the one marked
// (Marcos, 17 Dec: "just the bar above the block")
// the tray a puzzle stands in: its pawns' pockets then the red square's (01, 021, 0231)
// the crimson king's puzzles have no red square on the tray, it stands under him (board/*-k.webp: the ledge closed, its
// plank bookmatched from 01's, the red pocket gone; Marcos, 20 Dec: "Red queen lesson 5 is broken. Nobody knows what to do")
const trayKey=q=>q.tray||(q.king?'k':[...q.start.slice(q.n*(q.rows-1))].map((t,k)=>t==='*'?k:'').join('')+q.goal%q.n);
// every tray a puzzle stands on, for scene3d.js to cut and send up behind the loading screen (Marcos, 21 Dec: "the board has
// to preload in the loading screen so it never fails to load")
document.documentElement.dataset.trays=[...new Set(puzzles.map(trayKey))].join(' ');
function crownCol(q){let h=q.start.indexOf('*');for(const [f,t] of q.line||[]){if(f===h)h=t;if(h<q.n)return h%q.n}return -1}
// How to play: the lesson's card (#lesson) under its label, one element whose words change in place as its frames go by
// (lessons.js). lz is the lesson on the board: its frame (k), the black pieces looked at in it, where the frame began
// (a reset goes back there), and whether it is learnt. Each move keeps the frame it was played in (history), so back
// one move steps back across a frame too, its words and its board (Marcos, 20 Dec: "How to should be able to go back").
let lz=null;
const frame=()=>p.frames[lz.k];
const song=()=>index<L?1000+index:index-L;   // the puzzles keep their tunes
// home plays the songs of the set the player is in: -1 less the set, for sound.js
const homeSong=()=>-1-(index>=L?puzzles[index]?.chapter??0:0);
// the last puzzle of a set has a song of its own (Marcos, 25 Dec: "Only last puzzle of a set gets a more tense high expectation tune")
const lastOne=()=>index>=L&&puzzles[index+1]?.chapter!==puzzles[index]?.chapter;
function sayIt(text,no=false){
 const el=$('lesson');
 if(el.textContent===text&&el.classList.contains('no')===no&&!el.classList.contains('swap'))return;
 const put=()=>{el.textContent=text;el.classList.toggle('no',no);el.classList.remove('swap')};
 clearTimeout(el._t);if(reduce.matches||!el.textContent){put();return}
 el.classList.add('swap');el._t=setTimeout(put,170);
}
function say(){
 if(!lz)return;clearTimeout(lz.noT);
 const s=lz.done?p.done?p.done(count,starsFor(count)):(lastOfSet(index)?sets[p.set].end:{en:'Well played. On to the next lesson.',es:'Bien jugado. A la siguiente lección.'}):p.king&&!p.chess&&count&&frame().no||frame().say;   // the king has moved on: "in one move" no longer holds
 sayIt(tt(s.en,s.es));
}
function refuse(n=frame().no||{en:'Not that move, not yet.',es:'Esa jugada no, todavía no.'}){
 clearTimeout(lz.noT);sayIt(tt(n.en,n.es),true);haptic([8,60,8]);snd.key('nope');lz.noT=setTimeout(say,2600);
}
function enter(k){
 lz.k=k;lz.looked=new Set();const f=frame();if(f.set){state=f.set;render()}
 lz.snap={state,count,took,gave,h:history.length};
}
function advance(){
 if(!lz||lz.done||lz.caught)return;
 tally();   // black has answered and the board is yours again: Back too, which was last drawn while black was moving
 // a frame that only asks for a tap or a look is passed by a move made instead
 const tapOnly=f=>Array.isArray(f.only)&&!f.only.length;
 while(lz.k<p.frames.length-1&&(frame().want?.(state,{selected,looked:lz.looked})||tapOnly(frame())&&count>lz.snap.count))enter(lz.k+1);
 say();
}
// the mistake is punished by the board, not refused (Marcos, 20 Dec: "Review the learning lessons, they have to allow the
// user to mess it up. There's the lesson."): a hero left where a black piece watches is taken by that piece, the card
// says who watched which square, and the frame sets up again from where it began
const MEN={b:['bishop','El alfil'],r:['rook','La torre'],n:['knight','El caballo'],q:['queen','La reina'],k:['king','El rey'],p:['pawn','El peón']};
function punish(){
 const lines=attackLines(state,p);
 for(let h=0;h<state.length;h++){
  const t=state[h];if(t!=='*'&&t!=='@'||!attacked(state,p,h))continue;
  const line=lines.find(l=>l.squares.includes(h));if(!line)continue;
  const f=line.from,b=state.slice(0,h)+state[f]+state.slice(h+1),nb=b.slice(0,f)+'.'+b.slice(f+1);
  return {go:{b:nb,from:f,to:h,hero:true,quiet:false},by:state[f],at:f,on:h,hero:t};
 }
 return null;
}
// a lesson that can no longer be won ends there too (Marcos, 20 Dec, lesson 06, now 07: "What's stopping the Queen from eating
// both pieces, if player does there's no fail, game feels stuck"): after each move the board is searched, your moves
// only, black standing still as it does in a lesson and a hero never left watched; a move that leaves no way is played on,
// and the board goes back to the last position that still had one (lz.good) once black punishes it or three moves on
function winnable(b0,n0){
 if(solved(b0,p))return true;
 if(p.king)return forced(b0,p,1200).forced!==null;   // he moves every turn: only the whole search tells, and one too wide to do in a blink plays on
 const seen=new Set([b0+'|'+(p.rise?n0:'')]);let level=[[b0,n0]];
 for(let depth=0;depth<14&&level.length;depth++){
  const next=[];
  for(const [b,n] of level)for(let f=0;f<b.length;f++){
   const t=b[f];if(t==='.'||isBlack(t)||t==='#'||t==='_')continue;
   for(const to of moves(b,p,f)){
    let nb=apply(b,f,to,p);if(solved(nb,p))return true;
    if(p.rise)nb=rise(nb,p,n+1).b;if(lost(nb))continue;
    let watched=false;for(let h=0;h<nb.length&&!watched;h++)if((nb[h]==='*'||nb[h]==='@')&&attacked(nb,p,h))watched=true;
    if(watched)continue;
    const key=nb+'|'+(p.rise?n+1:'');if(seen.has(key))continue;seen.add(key);
    if(seen.size>40000)return true;   // too wide to judge: let it play on
    next.push([nb,n+1]);
   }
  }
  level=next;
 }
 return false;
}
// How to chess: black answers as the lesson has it (chess.js: 'eat' takes only what is worth taking, 'play' plays), then
// the board is judged. Your king taken, a stalemate, or no way left to the win: the card says why, and the board goes
// back to just before your move (Marcos, 20 Dec: "The board and the enemy pieces has to punish the mistake, not by
// blocking usability"). The lesson's own win is judged here, once black has answered.
const WMEN={K:['king','tu rey'],Q:['queen','tu reina'],R:['rook','tu torre'],B:['bishop','tu alfil'],N:['knight','tu caballo'],P:['pawn','tu peón']};
// The board judges, never a rule (Marcos, 21 Dec: "05 has a hardware stop, let me keep going, bishop will eat me anyway"):
// a move that loses the win is played on, and black punishes it when it can. lz.good is the last position the win could
// still be forced from (an index into history). A miss goes back there: your king taken, a stalemate, a piece taken
// that leaves no win, or three moves on from it with nothing to show.
const BACK={en:'Back undoes it, Retry starts over.',es:'Atrás lo deshace, Reintentar empieza de nuevo.'};
function chessAnswer(){
 if(!C.kingHangs(state,p)&&C.status(state,p,'b')==='stalemate'){miss({en:`Stalemate: black has no move and is not in check. A draw. ${BACK.en}`,es:`Ahogado: las negras no tienen jugada y no están en jaque. Tablas. ${BACK.es}`},lz.good);return}
 const r=C.answer(state,p),by=r&&state[r.from];
 // the piece you just moved, set where black takes it for nothing, is a miss even with a win left on the board
 // (Marcos, 21 Dec, lesson 04: the rook takes the knight you put on a3 and the pawn takes the rook; "the fail doesn't
 // add the red button with the retry"): your move took nothing and black takes on the square it went to. An exchange
 // (What it's worth: the knight takes the rook, the bishop takes the knight) is not one, nor a piece of yours black
 // could already take. Every lesson keeps a par win that never does it.
 const was=history[history.length-1]?.state,moved=was?[...state].findIndex((q,i)=>movable(q)&&q!==was[i]):-1,quiet=moved>=0&&!isBlack(was[moved]);
 const after=()=>{
  const [en,es]=r?MEN[by]||['piece','La pieza']:[],from=r&&square(r.from,p),on=r&&square(r.to,p),w=r?.took&&WMEN[r.took];
  if(C.kingLost(state,p)){miss({en:`The ${en} on ${from} takes your king: a king may never stand where he can be taken. ${BACK.en}`,es:`${es} de ${from} se come a tu rey: un rey nunca puede quedar donde lo coman. ${BACK.es}`},lz.good);return}
  if(C.won(state,p)){chessWon=state;chessFinish();return}
  if(w&&quiet&&r.to===moved){miss({en:`The ${en} on ${from} takes your ${w[0]} on ${on}: a piece left where black can take it is lost. ${BACK.en}`,es:`${es} de ${from} se come ${w[1]} en ${on}: una pieza que dejás donde la pueden comer se pierde. ${BACK.es}`},history.length-1);return}
  // a mate in N is N moves, never one more (Marcos, 21 Dec: "Mate in 2 lesson 16 allowed me to mate in 3"): a mate
  // lesson's win has no slack, and its last move given without mate goes back
  if(p.mate&&count>=p.par){const n=[,'one','two','three'][p.par]||p.par,ne=[,'una','dos','tres'][p.par]||p.par;miss({en:`Mate in ${n} is ${n} moves, and that was the last one with no mate. ${BACK.en}`,es:`Mate en ${ne} son ${ne} jugadas, y esa fue la última sin mate. ${BACK.es}`},lz.good);return}
  const can=C.forcible(state,p,p.mate?p.par-count:Math.max(1,p.par-count+2));
  if(can)lz.good=history.length;
  else if(w){miss({en:`The ${en} on ${from} takes your ${w[0]} on ${on}. ${BACK.en}`,es:`${es} de ${from} se come ${w[1]} en ${on}. ${BACK.es}`},lz.good);return}
  else if(count-(history[lz.good]?.count??0)>=3){miss({en:`No way to win from here. ${BACK.en}`,es:`Desde acá no hay forma de ganar. ${BACK.es}`},lz.good);return}
  busy=false;advance();
  // black took something and the win is still there: the card says what was lost, then goes back to the lesson's words
  if(w&&can){clearTimeout(lz.noT);sayIt(tt(`The ${en} on ${from} takes your ${w[0]}. The win is still there.`,`${es} de ${from} se come ${w[1]}. Todavía se puede ganar.`),true);lz.noT=setTimeout(say,2600)}
 };
 // a king is never taken, he is laid down (Marcos, 21 Dec: "Be it my king or the opponent, king lost is dropped down on
 // the board like usual checkmates in pro games"): the line onto him runs red, the piece leans at him, he tips over.
 // Before any check show: a king walked beside black's watches him, but that is no check of yours to show
 if(r&&r.took==='K'){kingDown(r);return}
 const wait=C.inCheck(state,p,'b')?checkShow(state)+(200):420;
 if(r){busy=true;eatTimer=setTimeout(()=>eat({b:r.b,from:r.from,to:r.to,hero:r.took==='K',quiet:!r.took},after),wait)}else after();
}
function kingDown(r){
 busy=true;const b0=state,K=r.to,[en,es]=MEN[state[r.from]]||['piece','La pieza'],from=square(r.from,p);
 rewarn(b0);let t=120;for(const l of C.checkLines(b0,p,'w'))t=runLine(b0,l,t);
 // your king walked beside black's: the card teaches it as he goes (Marcos, 22 Dec: "Teach the lesson of a king cannot
 // mate a king before failing the puzzle"), black's king drops yours, and only then do the rest of yours go down
 // ("The black king should drop the white king if this happens before the rest fall down")
 const beside=state[r.from]==='k';
 if(beside){clearTimeout(lz.noT);sayIt(tt('A king never stands beside a king: each watches every square round him, so a king can never check or mate a king.','Un rey nunca se pone al lado de otro rey: cada uno vigila todas las casillas a su alrededor, así que un rey nunca le da jaque ni mate a otro rey.'),true)}
 warned.timers.push(setTimeout(()=>{if(state!==b0)return;lean(r.from,K,'hint');fallen={state:b0,i:K,dir:topple(K,r.from)};snd.resign();
  if(beside)downT.push(setTimeout(()=>{if(state===b0)layDown(K)},900))},t+(160)));
 const told=beside?{en:`A king never stands beside a king, so a king can never check or mate a king: black's king takes yours. ${BACK.en}`,es:`Un rey nunca se pone al lado de otro rey, así que un rey nunca le da jaque ni mate a otro rey: el rey negro tumba al tuyo. ${BACK.es}`}
  :{en:`The ${en} on ${from} has your king: a king may never stand where he can be taken. ${BACK.en}`,es:`${es} de ${from} tiene a tu rey: un rey nunca puede quedar donde lo coman. ${BACK.es}`};
 eatTimer=setTimeout(()=>miss(told,lz.good,true),t+(beside?2600:1500));
}
// a move black punishes: the card says why and the board stops there (fail); Back goes to just before it, or to history[to]
function miss(m,to=history.length-1,quiet=false){
 busy=true;lz.caught=true;
 // a lesson failed lays yours down as a puzzle does, and with none of yours left black's go down (Marcos, 21 Dec: "On How
 // to, I'm failing on the first one and the black knight didn't fall"); a king already laid down (kingDown) is the fall
 // and only once a piece black just took has flown and landed (300 ms to reach it, .7 s in the air, a beat): laid down
 // under it, the pieces it would have brushed were already falling and never rocked (Marcos, 21 Dec: "I tried lesson 04
 // several times and not a single time the horse made the other pieces wobble when it was taken")
 if(!quiet)downT.push(setTimeout(()=>layDown(),Math.max(300,thrownT+1250-performance.now())));
 eatTimer=setTimeout(()=>{clearTimeout(lz.noT);sayIt(tt(m.en,m.es),true);haptic([10,50,18]);if(!quiet&&!lured)snd.resign();
  fail(to)},300);
}
// A board gone wrong stops there (Marcos, 21 Dec: "the pieces stay there hanging, nothing stops to indicate fails ...
// don't restart the puzzle, bring up a red retry button, next to the back. Back sends me to the last step, retry retries
// the whole puzzle"): the pieces lie where they fell and the board takes nothing more; the reset key grows into a red
// Retry beside the back key. Back goes to just before it went wrong (failTo, an index into history), Retry sets the whole
// puzzle up again (a lesson from its first step).
let failTo=-1;
function fail(to=history.length-1){if(view==='home')return;failTo=Math.max(0,to);busy=ending=true;redWord('Retry');$('bar').classList.add('fail');tally()}
function unfail(){failTo=-1;shutIn=null;evaText='';jam=null;finale=null;$('bar').classList.remove('fail');fallen={state:null,i:-1,dir:0};for(const t of downT)clearTimeout(t);downT=[]}
// A lesson's pawn left stuck for good while your other pieces can still move (How to Red Queen 06, the rook taking the
// bishop; Marcos, 23 Dec: "after any attempted touch on the board or after 3 seconds (whichever happens first), have the
// pawn hint to move forward and fall"): the board waits, then the pawn steps up, meets the stone and goes down. jam is
// the position it waits in; a touch on the board is spent on it, and Back still takes the move back until then
let jam=null;
function jammed(){jam=state;lz.caught=true;busy=false;tally();clearTimeout(eatTimer);eatTimer=setTimeout(giveUp,3000)}
function giveUp(){
 if(jam===null||jam!==state||view!=='play')return false;
 jam=null;busy=true;clearTimeout(eatTimer);if(gest)cancelDrag(false);if(selected>=0){selected=-1;render()}tally();
 const h=state.indexOf('*'),up=h-p.n,b0=state,slow=true;
 lean(h,up,'bump');if(slow)downT.push(setTimeout(()=>{snd.key('nope');haptic(12)},230));   // as its foot meets the stone
 downT.push(setTimeout(()=>{if(state!==b0)return;fallen={state:b0,i:h,dir:topple(h,up)};snd.resign();
  downT.push(setTimeout(()=>{if(state===b0)layDown(h)},slow?700:0))},slow?560:0));
 eatTimer=setTimeout(()=>miss({en:`${p.jam.say.en} ${BACK.en}`,es:`${p.jam.say.es} ${BACK.es}`},lz.good,true),slow?1000:0);
 return true;
}
function backFromFail(){
 const to=failTo;unfail();clearTimeout(eatTimer);if(lz){lz.caught=false;clearTimeout(lz.noT)}
 const i=Math.max(0,Math.min(to,history.length-1)),h=history[i];if(!h){reload();return}
 if(!lz)trail={list:history.slice(),end:null};
 history=history.slice(0,i);state=h.state;count=h.count;took=h.took;gave=h.gave;
 if(lz){if(h.lz){lz.k=h.lz.k;lz.snap=h.lz.snap;lz.looked=new Set()}lz.good=Math.min(lz.good,history.length);lz.done=false}
 selected=-1;taken='';crowned=false;chessWon='';ending=false;busy=false;snd.undo();log.turn({n:count+1,undo:true,board:state});
 render();say();gather();
}
// a chess lesson won once black has answered (a mate is won as it is given, in attempt)
function chessFinish(){
 saved.best[sk(index)]=100;saved.stars3[sk(index)]=3;saved.last=sk(index);lz.done=true;say();keep();
 if(log.active())log.end('won',{stars:3,moves:count,taken:took,lost:gave,par:p.par});
 render();celebrate();resultTimer=setTimeout(showResult,1900);
}
function caught(pun){
 const [en,es]=MEN[pun.by]||['piece','La pieza'],sq=square(pun.at,p),on=square(pun.on,p);
 const who=pun.hero==='@'?['red queen','tu reina roja']:p.hero==='N'?['knight','tu caballo']:['pawn','tu peón'];
 clearTimeout(lz.noT);sayIt(tt(`The ${en} on ${sq} watched ${on}: it takes your ${who[0]}.`,`${es} de ${sq} vigilaba ${on}: se come ${who[1]}.`),true);
 haptic([10,50,18]);snd.resign();layDown();
 eatTimer=setTimeout(()=>fail(),700);
}
// a frame's scripted answer, as black would play it: only if it is still a move black has
function scripted([f,to]){
 if(!isBlack(state[f]))return null;
 const b=state.slice(0,to)+state[f]+state.slice(to+1),nb=b.slice(0,f)+'.'+b.slice(f+1);if(!blackAnswers(state,p).includes(nb))return null;
 const v=state[to];return {b:nb,from:f,to,hero:v==='*'||v==='@',quiet:!/[RBNQ*@]/.test(v)};
}
function open(i){
 if(gest)cancelDrag(false);unflood();
 clearTimeout(eatTimer);hideResult();unfail();clearTimeout(evaTimer);evaText='';if(log.active())log.end('left');log.seen();busy=false;chessWon='';fallen={state:null,i:-1,dir:0};taken='';ending=false;took=gave=0;history=[];trail=null;blackTurn=false;lastAct=null;index=i;if(p)saved.duelLast=false;board.dataset.p=i;p=puzzles[i];state=p.start;count=0;selected=-1;crowned=false;saved.at=sk(i);keep();lz=isLesson(i)?{k:0,looked:new Set(),done:false,good:0}:null;if(lz)enter(0);rs.classList.toggle('lesson',!!lz);if(!lz)$('lesson').textContent='';
 board.style.gridTemplateColumns=`repeat(${p.n},minmax(0,1fr))`;
 // each puzzle has its own tray: the ledge's two pockets sit under the pawn's and the red square's columns
 const key=trayKey(p);$('trayDark').srcset=`board/dark-${key}.webp`;$('trayLight').src=`board/light-${key}.webp`;
 {const sh=board.parentElement.style;sh.setProperty('--tray-l',`url(board/light-${key}.webp)`);sh.setProperty('--tray-d',`url(board/dark-${key}.webp)`)}
 document.documentElement.dataset.tray=key;document.dispatchEvent(new CustomEvent('tray',{detail:key}));
 // the first puzzles stain the far rail red where the pawn is crowned, until the goal is learnt (Marcos, 17 Dec: "This
 // part ought to be red so player knows that's where the pawn needs to go ... the rest won't need them")
 const cc=(lz?p.crown:i-L<CROWN_HINT)?crownCol(p):-1;board.parentElement.classList.toggle('crown-hint',cc>=0);board.parentElement.style.setProperty('--cc',Math.max(0,cc));
 defend(i);
 setName();$('label').textContent=title(i);$('count').textContent=pad(i)+' / '+(lz?String(setSize(i)).padStart(2,'0'):pad(shown()-1));say();
 render();
 // a board whose pieces gather later is laid out bare until they do: the 3D canvas draws each piece where the page has
 // it, and the board's fade during the flight hides the page's copy but not the canvas's, so a piece at rest for the
 // frame or two before its gathering showed there and then vanished to fly in (Marcos, 20 Dec: "There's a small glitch
 // in the pawn when it starts puzzle 01"). gather lifts it as the pieces set off.
 // (opening on main, the board out of sight has no entrance to play: it kept the game busy for its first second and a
 // half, and a tap on a tile then changed the page by a fade instead of the flight)
 if(holdGather){busy=true;board.parentElement.classList.add('bare')}else if(window.__rqIn)gather();else{busy=true;board.parentElement.classList.add('bare');document.addEventListener('rq-reveal',()=>{if(p!==puzzles[i])return;if(view==='play')gather();else busy=false},{once:true})}
}
// over the board, the name of the set being played (Marcos, 22 Dec: "instead of red queen on top have it read the name of
// the current set"); on to another set while it shows, the old name fades out and the new one in
function setName(){
 const el=document.querySelector('.brand'),s=t(chapters[p.chapter]?.name||'Red Queen');if(el.dataset.n===s)return;
 const put=()=>{el.textContent=s;el.classList.toggle('long',s.length>15)},seen=el.dataset.n&&view==='play'&&!reduce.matches;el.dataset.n=s;
 if(!seen){put();return}
 el.animate([{opacity:1},{opacity:0}],{duration:150,easing:'ease-in'}).onfinish=()=>{put();el.animate([{opacity:0,offset:0}],{duration:260,easing:'ease-out'})};
}
// The moves, in chess notation (Marcos, 24 Dec: "add ... nomenclature order here and being able to slide the scroll of
// moves as the list goes bigger so we can revert and see it in app"). A tap on one sets the board as it stood after it,
// black's answer in; the moves past it stay in the row, dimmed, to go forward to, until another move is played. trail is
// the whole run while you are back in it: its moves, and the board at its end (none when it ended lost or solved)
let trail=null;
function notate(b,from,to){
 const w=b[from],pawn=w==='*'&&p.hero!=='N',own=!isBlack(w),nb=own?apply(b,from,to,p):b.slice(0,to)+w+b.slice(to+1),took=b[to]!=='.',at=square(from,p);
 let who=pawn?'':w==='*'?'N':w==='@'?'Q':w.toUpperCase();
 // two of a kind that reach the same square: the file tells them apart, or the rank
 if(!pawn){const twins=[...b].flatMap((q,i)=>q===w&&i!==from&&(own?moves(b,p,i).includes(to):blackAnswers(b,p).some(x=>x[i]!==w&&x[to]===w&&b[to]!==w))?[square(i,p)]:[]);
  if(twins.length)who+=twins.every(q=>q[0]!==at[0])?at[0]:at.slice(1)}
 const mate=own&&p.king&&kingChecked(nb,p)?solved(nb,p)?'#':'+':'';
 return (pawn&&took?at[0]:who)+(took?'x':'')+square(to,p)+(w==='*'&&nb[to]==='@'?'=Q':'')+mate;
}
function goTo(k){
 const list=trail?trail.list:history,done=solved(state,p),over=failTo>=0||done&&$('bar').classList.contains('open');
 if(view!=='play'||lz||leaving||(busy||ending||done)&&!over||!over&&k===history.length)return;
 const at=k<list.length?list[k]:trail?.end;if(!at)return;
 if(gest)cancelDrag(false);
 if(!trail)trail={list:history.slice(),end:over?null:{state,count,took,gave,blackTurn}};
 clearTimeout(eatTimer);clearTimeout(evaTimer);evaText='';if(over){unfail();unflood();hideResult()}
 history=list.slice(0,k);({state,count,took,gave}=at);blackTurn=!!at.blackTurn&&!auto;
 selected=-1;taken='';crowned=false;chessWon='';lastAct=null;ending=busy=false;
 snd.undo();log.turn({n:count,undo:true,board:state});render();if(over)gather();
}
// Held, the row copies the whole run (Marcos, 23 Dec: "Allow me to long press to copy to clipboard the whole puzzle
// nomenclature"): the puzzle's name, then its moves as a chess book prints them, the dimmed ones past where you are too.
// The toast over the footer says so (update.js; Marcos, 25 Dec)
const movesText=list=>`Red Queen · ${title(index)}\n`+list.map((h,k)=>`${k+1}. ${h.mv}${h.rep?' '+h.rep:''}`).join(' ');
// A finger held long is no tap to an iPhone, and it may refuse the clipboard to it, or say it did: the toast then asks for the
// tap itself, "Tap to copy", and copies on it (Marcos, 27 Dec: "I still get the couldn't copy toast"). Only a tap refused too is a no
const copied=(ok,s,tapped)=>{if(ok)snd.tcha();dispatchEvent(new CustomEvent('rq-note',{detail:ok?'Moves copied':tapped?"Couldn't copy":{text:'Tap to copy',act:()=>copyMoves(s)}}))};
// Copied the old way first, at once, while the finger's own event is still running, and it is the copy itself that says it was
// made (its event, where the text is handed over), not the answer execCommand gives: on the phone that said no with the
// moves already on the clipboard (Marcos, 25 Dec: "Why it says it couldn't copy the movelist?"). The newer way answers
// later and is refused inside another page's frame, so it is the second try
function copyMoves(again){
 const s=again??movesText(trail?trail.list:history),tapped=again!=null,a=document.createElement('textarea');let ok=false;
 const hand=e=>{e.clipboardData?.setData('text/plain',s);e.preventDefault();e.stopImmediatePropagation();ok=!!e.clipboardData};
 a.value=s;a.readOnly=true;a.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px;-webkit-user-select:text;user-select:text';document.body.append(a);
 a.focus({preventScroll:true});a.select();a.setSelectionRange(0,s.length);document.addEventListener('copy',hand,true);
 try{ok=document.execCommand('copy')||ok}catch{}document.removeEventListener('copy',hand,true);a.remove();
 if(ok){copied(true);return}
 try{navigator.clipboard.writeText(s).then(()=>copied(true),()=>copied(false,s,tapped))}catch{copied(false,s,tapped)}
}
// The row itself: one x, held by the finger, pulled past its ends against friction, and on a spring for the rest: let go it
// lands with a move at its edge, and a new move, or one gone back to, brings itself into view
const moveRow=(()=>{
 const rail=$('moves'),row=rail.firstElementChild;let x=0,v=0,to=0,raf=0,last=0,drag=null,seen='',gone=0;
 const PAD=10,room=()=>rail.clientWidth,least=()=>Math.min(0,room()-row.offsetWidth),clamp=q=>Math.max(least(),Math.min(0,q)),put=()=>{row.style.transform=`translate3d(${x}px,0,0)`};
 const run=now=>{const dt=Math.min(.032,(now-last)/1000||.016);last=now;
  for(let i=0;i<4;i++){v+=(-230*(x-to)-27*v)*dt/4;x+=v*dt/4}
  if(Math.abs(x-to)<.3&&Math.abs(v)<6){x=to;v=0;raf=0;put();return}put();raf=requestAnimationFrame(run)};
 const glide=q=>{to=clamp(q);if(reduce.matches){x=to;v=0;put();return}if(!raf){last=performance.now();raf=requestAnimationFrame(run)}};
 const stop=()=>{cancelAnimationFrame(raf);raf=0};
 let holdT=0;const unhold=()=>{clearTimeout(holdT);rail.classList.remove('hold')};
 rail.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;drag={id:e.pointerId,x0:e.clientX,at:x,on:Math.abs(v)>40,t:[[e.timeStamp,e.clientX]]};stop();v=0;
  unhold();holdT=setTimeout(()=>{if(!drag||drag.held)return;drag.copy=true;rail.classList.add('hold');haptic(12)},420)});
 rail.addEventListener('contextmenu',e=>e.preventDefault());
 // a finger's copy is made on its touchend: a pointerup is not a touch to every phone, and the clipboard opens only to one
 let owed=false;rail.addEventListener('touchend',()=>{if(owed){owed=false;copyMoves()}});
 rail.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const d=e.clientX-drag.x0;
  if(!drag.held&&Math.abs(d)<(drag.copy?14:drag.on?1:6))return;if(!drag.held){unhold();drag.copy=false;drag.on=drag.held=true;rail.setPointerCapture(e.pointerId)}
  drag.t.push([e.timeStamp,e.clientX]);if(drag.t.length>6)drag.t.shift();
  const q=drag.at+d,c=clamp(q);x=c+(q-c)*.32;put()});
 const drop=e=>{if(!drag||e.pointerId!==drag.id)return;const g=drag;drag=null;unhold();
  // the copy is made as the finger lifts: a phone lets a page write to the clipboard only then
  if(g.copy){gone=e.timeStamp;if(e.type==='pointerup'){haptic(12);if(e.pointerType==='touch')owed=true;else copyMoves()}if(x!==to)glide(to);return}
  gone=g.on?e.timeStamp:0;if(!g.on&&x===to)return;
  const a=g.t[0],b=g.t[g.t.length-1];v=g.held&&e.timeStamp-b[0]<60&&b[0]>a[0]?(b[1]-a[1])/(b[0]-a[0])*1000:0;
  // where the flick would carry it, then the nearest move's own edge
  const q=clamp(x+v*.22);let best=q;if(q<0&&q>least()){let d=1e9;for(const el of row.children){const s=PAD-el.offsetLeft;if(Math.abs(s-q)<d){d=Math.abs(s-q);best=s}}}glide(best)};
 rail.addEventListener('pointerup',drop);rail.addEventListener('pointercancel',drop);
 // the click that ends a slide, or a touch that stopped one, picks no move
 rail.addEventListener('click',e=>{if(gone&&e.timeStamp-gone<400){gone=0;return}const b=e.target.closest('.mv');if(b&&!b.disabled)goTo(+b.dataset.k)});
 return {
  // the screen turned: its width is another, so it stands at once with the move you are on in the middle
  lay(){if(drag)return;stop();v=0;const el=row.children[history.length];if(!el||!rail.classList.contains('on'))return;x=to=clamp(room()/2-el.offsetLeft-el.offsetWidth/2);put()},
  foot(){return rail.classList.contains('on')?rail.getBoundingClientRect().top+46:0},
  paint(){
   const list=lz||!p?[]:trail?trail.list:history,on=list.length>0;
   if(view==='home')return;
   rail.classList.toggle('on',on);if(!on){seen='';return}   // what it held fades with it, and is written over by the next run's first move
   const here=history.length,fresh=!seen;
   while(row.children.length>list.length+1)row.lastElementChild.remove();
   for(let k=0;k<=list.length;k++){
    let el=row.children[k];if(!el){el=document.createElement('button');el.type='button';el.className='mv';el.dataset.k=k;row.append(el);
     if(!fresh&&!reduce.matches)el.animate([{opacity:0,transform:'translateX(10px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'})}
    const h=list[k-1],s=h?`<b>${k}</b><span>${h.mv}</span>${h.rep?`<em>${h.rep}</em>`:''}`:`<span>${tt('Start','Inicio')}</span>`;
    if(el.dataset.s!==s){el.dataset.s=s;el.innerHTML=s;el.setAttribute('aria-label',h?`${k}. ${h.mv}${h.rep?' '+h.rep:''}`:tt('Back to the start','Volver al inicio'))}
    el.classList.toggle('now',k===here);el.classList.toggle('ahead',k>here);el.disabled=k===list.length&&!!trail&&!trail.end;
    if(k===here)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')}
   const key=here+'/'+list.map(h=>h.mv+(h.rep||'')).join();
   if(key!==seen&&!drag){const el=row.children[here],mid=room()/2-el.offsetLeft-el.offsetWidth/2;if(fresh){stop();x=to=clamp(mid);v=0;put()}else glide(mid)}
   seen=key;
  }};
})();
function tally(){
 moveRow.paint();
 const done=solved(state,p);
 rs.classList.toggle('won',done&&view!=='home');rs.classList.toggle('at-home',view==='home');snd.setScene(view==='home'?'home':'play');snd.setSong(view==='home'?homeSong():song(),lastOne());
 if(view==='home'){
  // under the title, the stars won out of all the box has to give, three a puzzle (Marcos, 22 Dec: "The 280/280 let's do
  // it by amount of stars"). The lessons' are left out, as they are when a masters' set asks for every star (shown)
  const all=(shown()-L)*3,won=puzzles.slice(L,shown()).reduce((a,_,k)=>a+(saved.stars3[sk(L+k)]||0),0),el=$('boxCount');
  marksLine();el.innerHTML=`<span aria-hidden="true">${won}/${all}<svg viewBox="0 0 40 40"><path d="M20 4.5l4.6 9.6 10.5 1.4-7.7 7.3 1.9 10.4L20 28.2l-9.3 5 1.9-10.4-7.7-7.3 10.5-1.4z"/></svg></span><span class="sr">${tt(`${won} of ${all} stars`,`${won} de ${all} estrellas`)}</span>`;
 }else if(done){
  $('big').textContent=t('Solved');$('small').textContent=byHand()?t('You moved black · no stars'):tt(`${count} moves · ${took} taken · ${gave} lost`,`${count} jugadas · ${took} capturadas · ${gave} perdidas`);
 }else{
  const out=ending||(!busy&&!blackTurn&&stuck(state,p)),gone=out&&lost(state);
  $('big').textContent=p.chess&&out?t('Missed'):gone?t((taken[0]==='@'?'Queen':'Pawn')+(taken[1]==='k'?' kicked out':' taken')):out?t(shutIn===state?'Blocked':'No moves'):tt(count===1?'1 move':count+' moves',count===1?'1 jugada':count+' jugadas');const hero=Math.max(state.indexOf('*'),state.indexOf('@')),seen=!out&&!busy&&hero>=0&&attacked(state,p,hero);
  $('small').textContent=blackTurn&&!evaText&&!out?t('Black to move'):evaText&&ending?evaText:failTo>=0?tt(count===1?'1 move':count+' moves',count===1?'1 jugada':count+' jugadas'):evaText&&!out?evaText:out?t('Setting up again'):seen?t((state[hero]==='@'?'Queen':p.hero==='N'?'Knight':'Pawn')+' under attack'):stakes()?tt(`Taken ${took} · lost ${gave}`,`Comidas ${took} · bajas ${gave}`):t('Fewest')+' '+p.par;
 }
 $('reset').disabled=view==='home';
 $('reset').setAttribute('aria-label',t('Reset (slide left)'));
 $('undo').disabled=view==='home'||!history.length||(busy||ending)&&failTo<0||done;
 $('eva').disabled=view==='home'||done||!!lz||failTo>=0;$('auto').disabled=view==='home'||!!lz;
 $('next').hidden=view==='home';$('mark').setAttribute('aria-pressed',!!saved.marks[sk(index)]);
 $('next').classList.toggle('go',done);
 
}
// the music's mood (sound.js mood): the tune lives on the pawn's way, wanders when the play is elsewhere, and darkens a
// little while a black piece eyes a square of that way or a block is cracking to burst (Marcos, 18 Dec)
let lastAct=null,lastMine=-1;
function way(b){
 const h=Math.max(b.indexOf('*'),b.indexOf('@'));if(h<0)return [];
 if(b[h]==='@')return [h,p.goal];
 const out=[h];for(let q=h-p.n;q>=0;q-=p.n)out.push(q);return out;
}
// is black on the pawn, or on the red queen? Only that is a danger to the music: your other pieces, or a square on the way, are not
const scares=b=>[...b].some((t,i)=>(t==='*'||t==='@')&&attacked(b,p,i));
// how the puzzle is going, for the music only: asked once a turn, with black's answer in
let asked='';
function outlook(){
 if(view!=='play'||!p||lz||p.chess||!count||!snd.musicOn()){asked='';snd.track(false);return}
 if(busy||ending||blackTurn||solved(state,p)||lost(state))return;const at=index+state+count;if(at===asked)return;asked=at;
 track(state,p,count,fishIn.get(p.chapter)?.book?.[p.start],bad=>{if(asked===at)snd.track(bad)});
}
function feel(){
 outlook();
 // the black pieces are the band's players, and a block that came up its drums (sound.js table)
 if(view==='play'&&p&&!finale)snd.table(state,(p.rise||[]).some(([sq,at])=>at<=count&&state[sq]==='#'));
 if(view!=='play'||!p||solved(state,p)||lost(state)){snd.mood();return}
 if(state.includes('@')){snd.mood({queen:true});return}
 const path=way(state);
 snd.mood({tense:scares(state),away:!!lastAct&&!lastAct.some(q=>path.includes(q))});
}
function render(){
 feel();
 const done=solved(state,p), options=selected<0||done?[]:legalFrom(selected),blacks=selected>=0&&isBlack(state[selected]);
 // where to go next, on the boards that show the way (crown-hint): the red on the far rail flashes while the hero is a pawn,
 // and once she is the red queen the red square flashes instead (Marcos, 20 Dec: "The first pawn puzzle end of the line
 // flashes redder, once we have a red queen the red square flashes so it becomes clear that's the way to go")
 {const sh=board.parentElement,hint=sh.classList.contains('crown-hint')&&!p.king&&!done,q=state.includes('@');
  sh.classList.toggle('to-crown',hint&&!q&&state.includes('*'));sh.classList.toggle('to-goal',hint&&q)}
 board.innerHTML=[...finale?.b||state].map((t,i)=>{
  if(t==='_')return '<span class="cell off" aria-hidden="true"></span>';
  const goal=p.king?(finale?i===finale.g:t==='k'):i===p.goal, lying=fallen.state===state&&fallen.i===i&&!finale, wall=t==='#', red=redHero(t), hero=t==='*'||t==='@', kind=hero?(t==='@'?'Q':p.hero):t;
  // each square wears its name small in the lower-right corner, as a chess board does (Marcos, 17 Dec: "a small A1 in
  // the lower right corner like a chess board"); under the pieces, in the other square colour, drawn into the tray's tilt
  const cls=['cell'];
  const up=!wall&&(p.rise||[]).find(r=>r[0]===i&&r[1]>=count),left=up?up[1]-count:0;
  if(wall)cls.push('wall');if(goal)cls.push('goal');if(lying)cls.push('fallen');if(goal&&p.king)cls.push('kgoal');if(up)cls.push('riser');if(up&&left<=1)cls.push('due');if(Math.floor(i/p.n)===rows()-1||state[i+p.n]==='_')cls.push('ledge');if(i===selected)cls.push('selected');
  if(finale&&i===finale.at)cls.push('royal');
  if(options.includes(i)){cls.push('legal');if(blacks?movable(t):isBlack(t))cls.push('take');if(!lz&&!blacks){const w=apply(state,selected,i,p),next=p.rise&&!solved(w,p)?rise(w,p,count+1).b:w,r=!solved(next,p)&&!lost(next)&&reply(next,p,false,count+1);if(r&&(r.to===i||r.hero))cls.push('risk')}}
  const promoting=t==='@'&&crowned&&i===crownAt;if(promoting)cls.push('promoting');
  const key=t!=='.'&&!wall?(promoting?'p':asset(kind,red)):'';
  const label=t==='.'?'empty':wall?'block':(t==='*'?(p.hero==='P'?'your pawn':'your red knight'):t==='@'?'red queen':(isBlack(t)?'black ':'')+({P:'pawn',R:'rook',B:'bishop',N:'knight',Q:'queen',K:'king'})[kind.toUpperCase()]);
  return `<button type="button" class="${cls.join(' ')}" data-i="${i}" style="--c:${i%p.n};--r:${Math.floor(i/p.n)}${lying?`;--fall:${fallen.dir}deg`:''}" aria-label="${files().toUpperCase()[i%p.n]}${(p.ranks||rows())-Math.floor(i/p.n)}, ${label}${goal?', red square':''}${up&&left?`, a block rises in ${left} move${left>1?'s':''}`:''}">`
   +(wall?'':`<span class="coord${(i%p.n+Math.floor(i/p.n))%2?' on-dark':''}" aria-hidden="true">${files()[i%p.n]}${(p.ranks||rows())-Math.floor(i/p.n)}</span>`)
   +(up?'<span class="slot" aria-hidden="true"></span>':'')
   +(wall?'<span class="shade block"></span><span class="figure block"><i class="ft"></i><i class="tp"></i></span>':'')
   +(key?`<span class="shade"><img src="shadows/${key}.webp" alt="" draggable="false" onerror="this.parentNode.remove()"></span><span class="figure"><img src="${art(key)}" alt="" draggable="false"><i class="ft"></i><i class="tp"></i></span>`:'')
   +(hero&&!done&&t==='*'?'<span class="hero-dot"></span>':'')+'</button>';
 }).join('')+(finale?`<span class="cell laid fallen${finale.tapped?' tapped':''}" data-i="${finale.g}" style="--c:${finale.g%p.n};--r:${Math.floor(finale.g/p.n)};--fall:${fallen.dir}deg" aria-hidden="true"><span class="shade"><img src="shadows/${asset('k')}.webp" alt=""></span><span class="figure"><img src="${art(asset('k'))}" alt=""><i class="ft"></i><i class="tp"></i></span></span>`:'');
 const at=crowned?crownAt:-1;crowned=false;
 for(const r of [...rides]){bind(r);if(!r.els.length)rides.delete(r)}
 if(warned.state===state)for(const q of warned.lit)board.children[q]?.classList.add('threatened');
 tally();
 if(at>=0)promote(at);
}
// a lesson that warns shows black's watch by itself once its board has settled, never asking for a tap on the black
// piece (Marcos, 20 Dec: "03 don't make me press the opposing rook, is not intuitive; have it marking the red threats at
// the beginning ... but once the puzzle settles fire one growing threat line after the other not at the same time"):
// one line at a time, piece by piece, each growing out of its piece a square at a time. The marks stay on the board
// until it changes: a tap that only picks a piece keeps them.
const warned={state:null,lit:new Set(),timers:[]};
// a fresh set of marks for the board b0; the old ones go
function rewarn(b0){for(const t of warned.timers)clearTimeout(t);warned.timers=[];warned.lit=new Set();warned.state=b0}
// a mark at t ms, kept while the board is still b0: the watcher's square pulses, or a square turns red, growing in
function mark(b0,q,cls,t){
 warned.timers.push(setTimeout(()=>{if(state!==b0)return;const c=board.children[q];if(!c)return;
  if(cls==='watcher'){c.classList.remove('watcher');void c.offsetWidth;c.classList.add('watcher');setTimeout(()=>c.classList.remove('watcher'),700)}
  else{warned.lit.add(q);c.classList.add('threatened','grow')}},t));
}
// one line from its piece, from t: the piece's square pulses, then the line runs out of it a square at a time; the time
// it is down by
function runLine(b0,line,t){
 const step=130,src=260;
 mark(b0,line.from,'watcher',t);line.squares.forEach((q,k)=>mark(b0,q,'grow',t+src+k*step));
 return t+(src+line.squares.length*step+380);
}
function settled(){
 rewarn(null);
 if(!lz||history.length||lz.k)return;
 // How to chess: a king of yours in check as the lesson starts shows the check, its line growing out to him
 if(p.chess){const ls=C.checkLines(state,p,'w');if(ls.length){warned.state=state;let at=260;for(const l of ls)at=runLine(state,l,at)}return}
 if(!p.warn)return;
 // each line on its own, so it reads where it comes from (Marcos, 20 Dec: "the diagonal lines specially the one in
 // black a square is not clear where is coming from, cascade more independently"): its piece's square pulses first,
 // then the line runs out of it a square at a time, and only once it is down does the next one start
 warned.state=state;let at=260;
 for(const line of attackLines(state,p))at=runLine(state,line,at);
}
// Check and checkmate, shown (Marcos, 21 Dec: "when rook goes to back rank it draws the cascade red square line of threat,
// black king tries to go to the squares guarded by our king and they become red threat as our king hints to go forward,
// black king retreats and then falls down as when kings get mated"). A check runs the checking piece's line out to the
// king before black answers; a mate then has the king try each square round him: he leans toward it, it turns red and
// the piece that watches it leans toward it too; back on his square he tips over, as a king laid down. checkShow returns
// the ms its line takes.
// a king hunt's board read as chess.js reads one: the pawn as the piece it moves as, the red queen as a queen
const cv=b=>p.king&&!p.chess?b.replace(/\*/g,p.hero||'P').replace(/@/g,'Q'):b;
function checkShow(b0){rewarn(b0);let t=120;for(const l of C.checkLines(cv(b0),p,'b'))t=runLine(b0,l,t);return t}
let fallen={state:null,i:-1,dir:0};
// A piece laid down falls as a piece does (Marcos, 21 Dec: "King is not falling as it should be, put it with physics the
// bottom part should make the angle different when it lays flat"): scene3d tips it over the edge of its foot and lets it
// come down on whatever is there, the board, the rim or a piece. Here only where it goes: toward the most room on the
// board, away from what took it when there is one, as a hand lays a king down (--fall, degrees on the board: 0 along the
// files to the right, 90 down the ranks toward the player)
function fallDir(i,away=-1){
 const n=p.n,R=rows(),c=i%n,r=Math.floor(i/n),ax=away>=0?c-away%n:0,ay=away>=0?r-Math.floor(away/n):0,al=Math.hypot(ax,ay)||1;
 let best=0,top=-1e9;
 for(let k=0;k<16;k++){const a=k*Math.PI/8,dx=Math.cos(a),dy=Math.sin(a);let room=1.7;
  let edge=false;
  for(let t=.5;t<=1.7;t+=.1){const x=c+.5+dx*t,y=r+.5+dy*t,cx=Math.floor(x),cy=Math.floor(y),q=state[cy*n+cx];
   if(x<0||y<0||x>=n||y>=R||q==='_'){room=t;edge=true;break}
   if(q==='#'||cy*n+cx!==i&&q&&q!=='.'){room=t;break}}
  // it goes down onto the board, not over its edge onto the raised frame (Marcos, 21 Dec: "favor drops into the board not
  // into the frame"): the frame costs more than a piece in the way, which it only taps; away from who beat it is a lean
  const sc=room-(edge?.9:0)+(away>=0?.3*(dx*ax+dy*ay)/al:0)+.12*Math.sin(i*7.3+k*2.1);if(sc>top){top=sc;best=k*22.5}}
 return best;
}
function topple(i,away=-1){const c=board.children[i];if(!c)return 0;const d=fallDir(i,away);c.style.setProperty('--fall',`${d}deg`);c.classList.add('resign');return d}
// a puzzle lost lays all of yours down, one after another (Marcos, 21 Dec: "when it fails make the pieces lay flat")
let downT=[];
// with none of yours left to lay down, black's go down instead, so a loss always reads as one
function layDown(skip=-1){let t=0,n=0;const which=noneLeft(state)?isBlack:movable;[...state].forEach((q,i)=>{if(i!==skip&&which(q)){const j=i;n++;downT.push(setTimeout(()=>topple(j),t));t+=110}});return n?t+1700:0}
function lean(i,to,cls){
 const c=board.children[i],v=board.children[to];if(!c||!v)return;
 c.style.setProperty('--tx',v.offsetLeft-c.offsetLeft+'px');c.style.setProperty('--ty',v.offsetTop-c.offsetTop+'px');
 c.classList.remove(cls);void c.offsetWidth;c.classList.add(cls);setTimeout(()=>c.classList.remove(cls),cls==='try'?620:cls==='bump'?560:520);
}
function mateShow(done){
 const b0=state,K=b0.indexOf('k');if(K<0){done();return}
 let t=checkShow(b0);
 const at=(ms,f)=>warned.timers.push(setTimeout(()=>{if(state===b0)f()},ms));
 for(const e of C.escapes(cv(b0),p,'b')){
  at(t,()=>lean(K,e.to,'try'));
  at(t+200,()=>{mark(b0,e.to,'grow',0);for(const g of e.by)lean(g,e.to,'hint')});
  t+=640;
 }
 at(t+(120),()=>{const by=C.checkLines(cv(b0),p,'b')[0]?.from??-1;fallen={state:b0,i:K,dir:topple(K,by)};snd.resign()});
 at(t+(1250),done);
}
// A king hunt won, once he is laid down (Marcos, 23 Dec: "After we mate the king our pawn becomes a red queen and hops into
// the red square to do her usual victory dance"; "The hop is one square at a time like the Pixar lamp, don't disappear the
// king, if fallen king is in the way the red queen just taps it away a little on touch"): a pawn still on the board turns
// into the red queen where it stands, and she goes to the red square, the one the king fell on, a hop a square, and dances
// there as after any puzzle. The king stays, lying where he fell: a body of his own beside the squares (render, .laid), so
// she can stand on the square he fell on, and scene3d knocks him aside where she touches him. The position itself stays
// the mate it is; only what is drawn changes: finale.b
let finale=null;
// her way from h to g: free squares one at a time, round whatever stands and, if it costs little, round the king; only
// shut in, by what stands or by him wedged there, does she jump further, over what is in her way
function wayTo(b,h,g){
 const n=p.n,at=i=>[i%n+.5,Math.floor(i/n)+.5],free=i=>i===g||b[i]==='.',lain=window.__rqLain?.();
 const near=(u,i)=>{if(!lain||i===g)return 0;const [x,y]=at(i),[ax,ay,bx,by]=lain,dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));const off=Math.hypot(x-ax-dx*t,y-ay-dy*t);if(off>.6)return 0;
  // she knocks him on ahead of her, so there has to be room past him; wedged, he would stay and she would stand in him
  const [X,Y]=at(u),cx=Math.floor(2*x-X),cy=Math.floor(2*y-Y);return cx>=0&&cy>=0&&cx<n&&cy*n+cx<b.length&&free(cy*n+cx)?.5:6};
 const d=Array(b.length).fill(Infinity),from=[],left=new Set([...b].map((_,i)=>i));d[h]=0;
 while(left.size){let u=-1;for(const i of left)if(d[i]<Infinity&&(u<0||d[i]<d[u]))u=i;if(u<0||u===g)break;left.delete(u);
  for(const v of left){if(!free(v))continue;const [x,y]=at(u),[X,Y]=at(v),L=Math.hypot(X-x,Y-y),c=(L<1.5?L:4*L)+near(u,v);if(d[u]+c<d[v]-1e-9){d[v]=d[u]+c;from[v]=u}}}
 const w=[g];while(w[0]!==h&&from[w[0]]!=null)w.unshift(from[w[0]]);return w[0]===h?w:[h,g];
}
// how high she goes from u to v, in squares: over a piece, over a stone, or a plain hop
function hopOver(b,u,v){
 const n=p.n,bx=v%n-u%n,by=Math.floor(v/n)-Math.floor(u/n),L=Math.hypot(bx,by);let up=.5;
 [...b].forEach((q,i)=>{if(q==='.'||q==='_'||i===u||i===v)return;const ax=i%n-u%n,ay=Math.floor(i/n)-Math.floor(u/n),s=(ax*bx+ay*by)/(L*L),off=Math.abs(ax*by-ay*bx)/L;
  if(s>0&&s<1&&off<.8)up=Math.max(up,q==='#'?.85:off<.7||L>1.5?1.75:.5)});
 return up;
}
function crownWin(done){
 const b0=state,g=b0.indexOf('k'),h=b0.includes('@')?b0.indexOf('@'):b0.indexOf('*');if(g<0||h<0){done(false);return}
 const at=(ms,f)=>downT.push(setTimeout(()=>{if(state===b0&&view==='play')f()},ms));
 const queen=[...b0].map((t,i)=>i===h?'@':i===g?'.':t).join(''),home=[...queen].map((t,i)=>i===h?'.':i===g?'@':t).join('');
 const land=()=>{finale={b:home,g,at:g,tapped:true};render();done(true)};
 rewarn(null);
 finale={b:queen,g,at:h};let t=450;if(b0[h]==='*'){crowned=true;crownAt=h;t=PROMOTE+180}
 render();
 at(t,()=>{
  const c=board.children[h],w=wayTo(queen,h,g),set=(k,v)=>c.style.setProperty(k,v);
  const go=k=>{
   const a=board.children[w[k]],v=board.children[w[k+1]],L=Math.hypot(w[k+1]%p.n-w[k]%p.n,Math.floor(w[k+1]/p.n)-Math.floor(w[k]/p.n)),up=hopOver(queen,w[k],w[k+1]);
   const ms=Math.round(470+(L>1.5?70*L:0)+(up>1?170:0));
   set('--ox',a.offsetLeft-c.offsetLeft+'px');set('--oy',a.offsetTop-c.offsetTop+'px');set('--mx',v.offsetLeft-a.offsetLeft+'px');set('--my',v.offsetTop-a.offsetTop+'px');
   set('--hh',up*c.offsetWidth*.684+'px');set('--ht',ms+'ms');set('--dx',Math.sign(v.offsetLeft-a.offsetLeft));   // .684: how much of a height shows at the angle it is played at, in squares
   c.classList.remove('hop');void c.offsetWidth;c.classList.add('hop');
   at(ms*.8,()=>{snd.down();haptic(12)});
   if(k+2===w.length)at(ms*.7,()=>board.querySelector('.laid')?.classList.add('tapped'));
   at(ms,()=>k+2<w.length?go(k+1):land());
  };
  go(0);
 });
}
addEventListener('rq-tap',()=>{if(finale){snd.brush(.35);haptic(6)}});
// the pawn that reaches the far edge floats up, spins faster and faster, tilted like a top, into a blur, and comes out of
// it the red queen: one piece, its picture swapped at the height of the spin (Marcos, 16 Dec: "float shake him into a red
// queen"; 17 Dec: "Red queen transformation should spin blur into a red queen"). The spin and the blur are --spin and
// --blur on the figure (style.css), which scene3d turns into the 3D piece's turn and its trail.
const PROMOTE=1300;
function promote(i){
 const c=board.children[i],fig=c?.querySelector('.figure'),img=fig?.querySelector('img'),sh=c?.querySelector('.shade img');if(!fig)return;
 snd.promote(PROMOTE*.6/1000);

 // it starts once the pawn has landed: until then the square's own pawn is hidden under the one coming down onto it,
 // its spin held at the start (style.css), so it never shows up already in the air (Marcos, 17 Dec: "There's a flicker
 // before the red queen transformation happens")
 // She takes the pawn's place at the height of the spin, read off the spin itself, never off a timer: a late frame used
 // to swap them after the blur had cleared, and the pawn blinked into a queen in plain sight (Marcos, 17 Dec: "There's
 // a tiny flicker between pawn and queen")
 const go=()=>{if(!c.isConnected)return;if(c.classList.contains('landing-piece')){requestAnimationFrame(go);return}
  let swapped=false;
  const swap=()=>{if(swapped||!c.isConnected)return;swapped=true;img.src=art('red-q');if(sh)sh.src='shadows/red-q.webp';fig.classList.add('flash')};
  const watch=()=>{if(swapped||!c.isConnected||!c.classList.contains('promoting'))return;
   if((parseFloat(getComputedStyle(fig).getPropertyValue('--spin'))||0)>=2.4)swap();else requestAnimationFrame(watch)};
  requestAnimationFrame(watch);
  // and the spin ends when its animation does, not on a clock beside it
  const end=()=>{clearTimeout(late);fig.removeEventListener('animationend',onEnd);swap();c.classList.remove('promoting');fig.classList.remove('flash')};
  const onEnd=e=>{if(e.animationName==='promote')end()};
  fig.addEventListener('animationend',onEnd);const late=setTimeout(end,PROMOTE+600)};
 go();
}
// the win (Marcos, 17 Dec: "Once it reaches the red square it should fade in grow by square flap flap flap a red hue to
// cover the whole board in red, the og red square becomes light that shines into the red queen, she should also do a spin
// wiggle hop as celebration"): a red stain flaps in square by square, ring by ring out from the red square; the red
// square turns to light (in scene3d a lamp at its foot lights her from below, by the layer's --glow); she hops, spins
// and wiggles on it. The stain lives in a layer of its own under the board, so a redraw of the board leaves it be.
const CELEBRATE=1400;
function celebrate(mate=false){
 if(view==='home')return;
 snd.fanfare();
 const fl=$('flood'),g=p.chess?(lastAct?lastAct[1]:0):p.king?finale?.g??state.indexOf('k'):p.goal,n=p.n,R=rows(),gr=Math.floor(g/n),gc=g%n;
 fl.style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;fl.style.gridTemplateRows=`repeat(${R},minmax(0,1fr))`;
 fl.innerHTML=Array.from({length:n*R},(_,i)=>{const d=Math.max(Math.abs(Math.floor(i/n)-gr),Math.abs(i%n-gc));
  const dr=Math.floor(i/n)-gr,dc=i%n-gc,sw=((Math.atan2(dr,dc)/(2*Math.PI))%1+1)%1;
  const fd=i===g?0:Math.round(180+(d-1)*240+160*sw);   // scene3d's shader: a ring every 240 ms, its squares around it in 160board.children[i]?.style.setProperty('--fd',`${fd}ms`);
  return `<i class="${i===g&&!p.chess?'g':''}" style="--fd:${fd}ms"></i>`}).join('');
 // the 3D tray's own red renders flap in from this moment, ring by ring out from the red square
 Object.assign(fl.dataset,{t0:performance.now()-(reduce.matches?5e3:0),gc,gr});
 // How to chess has no red square: the red only cascades out from the last move, no square lights up and nothing hops
 // (Marcos, 21 Dec: "No shining square on how to chess, red just cascades")
 fl.classList.toggle('plain',!!p.chess);
 fl.classList.add('on');board.parentElement.classList.add('flooded');
 // the one that won it dances as the red queen does, How to chess's piece too, unless it was a mate: there the king laid
 // down is the end of it (Marcos, 21 Dec: "When it succeds do the queen celebration dance for the main piece we where
 // using (except on the checkmate wins)")
 const at=p.chess?lastMine:g;
 if(mate||at<0)return;
 const go=()=>{const c=board.children[at];if(!c||c.classList.contains('landing-piece')){requestAnimationFrame(go);return}
  c.classList.add('celebrate');setTimeout(()=>c.classList.remove('celebrate'),CELEBRATE)};
 setTimeout(go,220);
}
function unflood(){for(const t of downT)clearTimeout(t);downT=[];const fl=$('flood');fl.classList.remove('on','leave','plain','lure');lured=false;fl.innerHTML='';board.parentElement.classList.remove('flooded');board.querySelector('.celebrate')?.classList.remove('celebrate')}
// black's move made by you, Auto off: dragged, it is already there; tapped, it slides as black's own does
function blackMove(from,to,slid){
 const w=state[from],v=state[to],hero=v==='*'||v==='@',quiet=v==='.',nb=[...state];nb[to]=w;nb[from]='.';
 const go={b:nb.join(''),from,to,hero,quiet},h=history[history.length-1];
 selected=-1;blackTurn=false;h.hand=true;clearTimeout(evaTimer);evaText='';
 log.turn({n:count,black:{move:`${w}${square(from,p)}-${square(to,p)}${quiet?'':' takes '+v}`,why:'moved by hand'},board:go.b});
 if(!slid){busy=true;render();eat(go);return true}
 const a=board.children[from],c=board.children[to],dx=c.offsetLeft-a.offsetLeft,dy=c.offsetTop-a.offsetTop,ghost=quiet?null:lift(to);
 h.rep=notate(state,from,to);if(hero)taken=v;else if(!quiet)gave++;
 state=go.b;lastAct=[from,to];busy=hero;render();kick(ghost,dx,dy,.06);snd.down(true,0,state[to],scares(state));
 if(quiet)showThreat(to);else{if(hero&&to===p.goal&&!p.king){lured=true;snd.wah(.12)}else snd.kick(.12,v,false,lost(go.b));if(hero)haptic(25)}
 if(hero)eatTimer=setTimeout(()=>{busy=false;tally();deadEnd()},700);else deadEnd();
 return true;
}
// black's own answer to the board as it waits: Auto turned back on, or Cheat pressed on black's turn
function blackPlays(){
 selected=-1;blackTurn=false;const r=reply(state,p,true,count),go=r&&!r.none?r:null;
 log.turn({n:count,black:go?{move:`${state[go.from]}${square(go.from,p)}-${square(go.to,p)}${go.quiet?'':' takes '+state[go.to]}`,why:go.why,weighed:go.options}:{move:'stays',why:r?.why},board:go?go.b:state});
 if(go){busy=true;render();eat(go)}else{render();deadEnd()}
}
// a move made by a tap slides there, as black's do, and is played as it lands; dragged, it is already there (Marcos, 25 Dec:
// "the pieces don't animate on move they instantly move": it was set down on its new square in the one frame)
function slide(from,to){
 busy=true;selected=-1;render();tally();   // Back waits for it to land
 const a=board.children[from],v=board.children[to],dx=v.offsetLeft-a.offsetLeft,dy=v.offsetTop-a.offsetTop,b0=state;
 a.getBoundingClientRect();   // drawn where it stands first, or it has nowhere to slide from
 for(const el of a.querySelectorAll('.figure,.shade')){el.style.setProperty('--mx',dx+'px');el.style.setProperty('--my',dy+'px');el.classList.add('going')}
 if(isBlack(state[to]))kick(lift(to),dx,dy,.2);
 eatTimer=setTimeout(()=>{busy=false;if(state===b0)attempt(from,to,'slid')},310);
}
function attempt(from,to,slid=false){
 if(blackTurn&&!busy&&isBlack(state[from])&&legalFrom(from).includes(to))return blackMove(from,to,slid);
 // a king refused in a lesson says why: a castle the rules don't allow, or a step onto a watched square
 if(busy||solved(state,p)||!moves(state,p,from).includes(to)){const why=lz&&!busy&&(p.chess?chessNo(state,p,from,to):kingNo(state,p,from,to));selected=-1;render();if(why)refuse(why);return false}
 // a lesson turns no legal move down (Marcos, 20 Dec: "allow the user to fail by trying to move the pawn if they
 // decide ... The board and the enemy pieces has to punish the mistake, not by blocking usability"): whatever you play
 // is played, and a hero left on a watched square is taken (punish, below)
 clearTimeout(evaTimer);evaText='';
 if(!slid){slide(from,to);return true}
 if(!log.active())log.begin(index+1,state);
 if(blackTurn){blackTurn=false;history[history.length-1].hand=true}   // black left standing still
 history.push({state,count,took,gave,lz:lz&&{k:lz.k,snap:lz.snap},mv:lz?'':notate(state,from,to)});trail=null;
 const before=state[from],victim=state[to],ghost=isBlack(victim)&&slid!=='slid'?lift(to):null,a=board.children[from],v=board.children[to];
 const dx=v.offsetLeft-a.offsetLeft,dy=v.offsetTop-a.offsetTop;
 if(isBlack(victim))took++;
 let mine=`${before==='*'?'P':before==='@'?'Q':before}${square(from,p)}-${square(to,p)}${isBlack(victim)?' takes '+victim:''}`;
 lastAct=[from,to];lastMine=to;state=apply(state,from,to,p);count++;selected=-1;
 crowned=before==='*'&&state[to]==='@';crownAt=crowned?to:-1;if(crowned)mine+=', promotes';
 if(solved(state,p)){
  const s=score(count),st=starsFor(count);
  // a lesson learnt counts in full; the card's stars, on the two that teach them, are the run's own
  if(lz){saved.best[sk(index)]=100;saved.stars3[sk(index)]=3;saved.last=sk(index);lz.done=true;say()}
  else if(!byHand()){saved.last=sk(index);if(s>(saved.best[sk(index)]||0))saved.best[sk(index)]=s;if(st>(saved.stars3[sk(index)]||0))saved.stars3[sk(index)]=st}keep();
  log.turn({n:count,you:mine,board:state});
  log.end('won',{stars:st,moves:count,taken:took,lost:gave,par:p.par,best:{take:p.take,lose:p.lose}});
  // a mate in How to chess is shown first (mateShow), the card saying what it is; then the red
  // and a king hunt's mate the same way (Marcos, 22 Dec: "checkmating the king makes you win"): his line runs red, he
  // tries each square round him, and he is laid down
  if(p.chess||p.king){busy=true;if(lz){clearTimeout(lz.noT);sayIt(tt('Check, and every square round the king is watched: checkmate.','Jaque, y todas las casillas alrededor del rey están vigiladas: jaque mate.'))}
   const end=danced=>{busy=false;if(lz)say();render();celebrate(!danced);resultTimer=setTimeout(showResult,1900)};
   setTimeout(()=>mateShow(()=>{if(p.king&&!p.chess)crownWin(end);else end(false)}),0)}
  else{
  // the card rises once the queen has settled on the red square
  celebrate();
  resultTimer=setTimeout(showResult,crowned?PROMOTE+250:1900);}
 }else{
  // in a lesson black stays still, unless the frame scripts its answer
  const answer=lz?()=>{if(p.chess){chessAnswer();return}if(p.jam?.when(state)){jammed();return}const pun=punish();if(pun){busy=true;lz.caught=true;eatTimer=setTimeout(()=>eat(pun.go,()=>caught(pun)),crowned?PROMOTE+320:420);return}
   // a move that loses the win is played on, as in How to chess (Marcos, 21 Dec: "2. Yea", to How to Red Queen playing on
   // after a losing move instead of stopping dead): the board goes back to lz.good, the last position the win could still
   // be forced from, once black has punished it (took) or three moves on show nothing
   const dead=took=>{if(winnable(state,count)){lz.good=history.length;return false}
    if(!took&&count-(history[lz.good]?.count??0)<3)return false;
    const why=(typeof p.dead==='function'?p.dead(state):p.dead)||{en:`No way to win from here. ${BACK.en}`,es:`Desde acá no hay forma de ganar. ${BACK.es}`};
    miss(why,lz.good);return true};
   // a reacting lesson (07, the queen): black answers every move as it does in a puzzle, and the board is judged after
   if(p.react){const r=reply(state,p,false,count),go=r&&!r.none?r:null,after=()=>{if(!dead(go&&!go.quiet)){busy=false;advance()}};
    // the crimson king's lessons: a stalemate is a draw, and a check is shown before he gets out of it (he always does,
    // or it is mate; Marcos, 23 Dec: "crimson king cannot stay checked, he has to move")
    if(stalemated(state,p)){miss({en:`Stalemate: he has no move and is not in check. A draw. ${BACK.en}`,es:`Ahogado: no tiene jugada y no está en jaque. Tablas. ${BACK.es}`});return}
    const chk=p.king&&go&&kingChecked(state,p)?checkShow(state)+(200):0;
    if(go){busy=true;eatTimer=setTimeout(()=>eat(go,after),Math.max(chk,crowned?PROMOTE+320:420))}else after();return}
   // on a board where black stands, it still takes a piece of yours left where it wins something (lessons.js eats), and
   // the board judges what is left (Marcos, 21 Dec: "passive blacks that react only if they can eat")
   const ate=!frame().black&&eats(state,p);
   if(ate){const [en,es]=MEN[state[ate.from]]||['piece','La pieza'],w=WMEN[ate.took],from=square(ate.from,p),on=square(ate.to,p);busy=true;lz.caught=true;
    // black takes it and the board judges: the win still there, play on; gone, back to before it went wrong
    eatTimer=setTimeout(()=>eat({b:ate.b,from:ate.from,to:ate.to,hero:false,quiet:false},()=>{
     if(winnable(state,count)){lz.good=history.length;lz.caught=false;busy=false;advance();clearTimeout(lz.noT);sayIt(tt(`The ${en} on ${from} takes your ${w[0]}. The win is still there.`,`${es} de ${from} se come ${w[1]}. Todavía se puede ganar.`),true);lz.noT=setTimeout(say,2600);return}
     miss({en:`The ${en} on ${from} takes your ${w[0]} on ${on}: a piece left where black can take it is lost. ${BACK.en}`,es:`${es} de ${from} se come ${w[1]} en ${on}: una pieza que dejás donde la pueden comer se pierde. ${BACK.es}`},lz.good)}),crowned?PROMOTE+320:420);return}
   // a frame still to answer with black's scripted move is judged only once it has been played: the search keeps black still
   if(!p.frames.slice(lz.k).some(f=>f.black)&&dead(false))return;
   const s=frame().black,go=s&&scripted(s);if(go){busy=true;eatTimer=setTimeout(()=>eat(go),crowned?PROMOTE+320:420)}else{busy=false;advance()}}:()=>{
   // where black stood before its answer: Auto off, Back takes back its move first, then yours
   const h=history[history.length-1];h.mid={state,took,gave};
   if(!auto&&!stalemated(state,p)&&blackAnswers(state,p).some(nb=>nb!==state)){
    log.turn({n:count,you:mine,board:state});if(p.king&&kingChecked(state,p))checkShow(state);
    blackTurn=true;busy=false;tally();return}
   const r=reply(state,p,true,count),go=r&&!r.none?r:null;
   log.turn({n:count,you:mine,black:go?{move:`${state[go.from]}${square(go.from,p)}-${square(go.to,p)}${go.quiet?'':' takes '+state[go.to]}`,why:go.why,weighed:go.options}:{move:'stays',why:r?.why,weighed:r?.options},board:go?go.b:state});
   // a king hunt: a check is shown before black gets out of it; a stalemate is a draw, and the puzzle is lost
   const chk=p.king&&go&&kingChecked(state,p)?checkShow(state)+(200):0;
   // the last blow, known already: the song turns now, and black lands on its beat (Marcos, 26 Dec: "we already know black
   // upcoming dead blow before it happens"). A guarded red square has its own (lure)
   if(go&&go.hero&&lost(go.b)&&(p.king||go.to!==p.goal)){busy=true;doomed(least=>{eatTimer=setTimeout(()=>eat(go),Math.max(chk,least-300))},crowned,wait?420:630)}
   else if(go){busy=true;eatTimer=setTimeout(()=>eat(go),chk||(wait||go.hero&&!p.king&&go.to===p.goal?120:crowned?PROMOTE+320:330))}
   else if(stalemated(state,p)){render();drawn()}
   else if(wait){busy=false;render();deadEnd()}};
  const wait=!ready();
  // the blocks due at this move come up first, kicking what stands on them; then black answers
  const up=rise(state,p,count);
  if(up.b!==state){busy=true;const come=()=>{raise(up);if(lost(state)){busy=false;tally();deadEnd();return}busy=wait;whenReady(answer);if(!busy){tally();deadEnd()}};if(!lz&&lost(up.b))doomed(least=>{eatTimer=setTimeout(come,least)},crowned,300);else eatTimer=setTimeout(come,crowned?PROMOTE+260:300)}
  else{if(wait)busy=true;whenReady(answer)}
 }
 render();kick(ghost,dx,dy,.06);snd.down(false,0,state[to]);if(isBlack(victim))snd.kick(.12,victim);if(!busy&&!blackTurn)deadEnd();return true;
}
// black's answer: the sentry slides onto the piece it takes, or, with nothing to take, to where it does the most harm.
// Whatever is taken, by either side, is knocked off the board the way it was hit, tumbling out past the rail
// (Marcos, 16 Dec, for the pawn; 17 Dec: "let's kick any piece out with a similar animation as with the pawn").
// when black last threw a piece off: a miss lays the others down only once it has landed
let thrownT=-1e9;
// The red queen on a guarded red square (Marcos, 25 Dec: "Basically it gets eaten if queen steps on the guarded square, we
// could start sort of hint of win fanfare and then black takes and wawawauu"): the square lights under her and the
// fanfare begins; two beats in, on the beat, black lands on her, the light goes out and the trombone has the last word.
// lured holds until that is over, so the sigh of a lost puzzle doesn't sound over it
let lured=false;
function lure(then){
 const ms=snd.almost()||1100,fl=$('flood');lured=true;
 if(!reduce.matches){delete fl.dataset.t0;fl.innerHTML='';fl.classList.remove('leave');fl.style.setProperty('--lu',ms+'ms');fl.classList.add('on','lure')}
 eatTimer=setTimeout(then,Math.max(0,ms-300));
}
function unlure(){const fl=$('flood');if(!fl.classList.contains('lure'))return;fl.classList.add('leave');downT.push(setTimeout(()=>fl.classList.remove('on','lure','leave'),200))}
function eat(r,then){
 if(r.hero&&!lured&&!p.king&&!p.chess&&r.to===p.goal&&state[r.to]===(p.hero==='P'?'@':'*')){busy=true;lure(()=>eat(r,then));return}
 const a=board.children[r.from],v=board.children[r.to],ms=300;
 const dx=v.offsetLeft-a.offsetLeft,dy=v.offsetTop-a.offsetTop;
 for(const el of a.querySelectorAll('.figure,.shade')){el.style.setProperty('--mx',dx+'px');el.style.setProperty('--my',dy+'px');el.classList.add('going')}
 if(!r.quiet){if(r.hero)taken=state[r.to];else gave++;kick(lift(r.to),dx,dy,.2);if(r.hero)haptic(25);thrownT=performance.now()}
 snd.brush(ms/1000);if(lured){snd.wah(ms/1000);downT.push(setTimeout(unlure,ms))}else{snd.down(true,ms/1000,state[r.from],scares(r.b));if(!r.quiet)snd.kick(ms/1000+.1,state[r.to],false,!lz&&lost(r.b))}
 // a quiet move is a threat: once it lands, its line to your piece lights up
 eatTimer=setTimeout(()=>{const h=r.h||history[history.length-1];if(!lz&&h)h.rep=notate(state,r.from,r.to);state=r.b;lastAct=[r.from,r.to];if(!then)busy=false;render();if(r.quiet)showThreat(r.to);if(lz&&!then)advance();if(then)eatTimer=setTimeout(then,110);else deadEnd()},r.hero?ms+700:ms+20);
}
// the taken piece leaves its square as a copy in a layer of its own over the board, so the board can redraw under it
function lift(i){
 const c=board.children[i],fig=c?.querySelector('.figure');if(!fig)return null;
 const g=document.createElement('span');g.className='cell ghost';g.dataset.from=i;
 Object.assign(g.style,{left:c.offsetLeft+'px',top:c.offsetTop+'px',width:c.offsetWidth+'px',height:c.offsetHeight+'px'});
 for(const e of c.querySelectorAll('.shade,.figure')){g.append(e.cloneNode(true));e.style.opacity=0}
 $('kicks').append(g);return g;
}
function kick(g,dx,dy,delay){
 if(!g)return;
 const len=Math.hypot(dx,dy)||1,far=board.offsetWidth*.9;
 g.style.setProperty('--kx',dx/len*far+'px');g.style.setProperty('--ky',dy/len*far*.7+'px');
 g.style.setProperty('--kr',(dx>=0?1:-1)*(200+Math.random()*80|0)+'deg');g.style.setProperty('--kd',delay+'s');
 g.classList.add('kicked');setTimeout(()=>g.remove(),(delay+(document.documentElement.classList.contains('three')?1.05:.75))*1000);
}
// a block comes up out of its slot (scene3d grows it from the floor by --up) and tosses whatever stood there up and off
// the board, past the far rail
// a loss already certain: the song turns towards it, and then(ms) is told how long until the beat it falls on. crowned: once the queen is out of her spin
function doomed(then,crowned,least){const go=()=>then(Math.max(crowned?620:least,snd.doom()));if(crowned)eatTimer=setTimeout(go,PROMOTE-60);else go()}
function raise(up){
 let heroes=[...state].filter(t=>t==='*'||t==='@').length;const out=up.kicked.map(i=>{const t=state[i];if(t==='*'||t==='@'){if(heroes-->1)gave++;else taken=t+'k'}else if(/[RBNQ]/.test(t))gave++;else took++;return lift(i)});
 state=up.b;render();
 for(const g of out)kick(g,(Math.random()-.5)*.6,-1,.04);
 haptic(out.length?25:12);snd.rise();if(out.length)snd.kick(.1);
 for(const [sq,at] of p.rise)if(at===count){
  const c=board.children[sq];if(!c)continue;c.classList.add('rising');const t0=performance.now();
  // up past its height and back, as it bursts out of the slot
  const f=now=>{const k=Math.min(1,(now-t0)/520),v=k<.62?1.1*(1-Math.pow(1-k/.62,3)):1.1-.1*Math.sin((k-.62)/.38*Math.PI/2);
   c.style.setProperty('--up',v.toFixed(3));if(k<1&&c.isConnected)requestAnimationFrame(f);else{c.style.removeProperty('--up');c.classList.remove('rising')}};
  c.style.setProperty('--up','0');requestAnimationFrame(f);
 }
}
// A dead end resigns itself (Marcos, 16 Dec): with no move left the pawn tips over on its square, as a king is laid
// down; then the board sets up again, every piece floating in from the edge, swaying, back to where it started.
// A pawn knocked off the board goes straight to the setting up.
// And a pawn shut in for good is one, whatever your other pieces can still do (Marcos, 25 Dec: "after the block comes (or on
// any puzzle, if pawn cannot advance make them fall as a puzzle fail"): a block in front of it and nothing to take, with no
// play left that wins. It waits for the block to have come up, then it all goes down. shutIn: the board it happened on
let shutIn=null;
function deadEnd(){
 if(solved(state,p))return;
 if(!stuck(state,p)){
  if(lz||p.chess||shutIn===state||!walled(state,p))return;
  const b0=state,c0=count;busy=true;
  eatTimer=setTimeout(()=>{if(state!==b0||count!==c0||view!=='play')return;
   // black moved by your hand may still walk into its way, so there it is lost only with none of black's left
   if(auto&&!byHand()?hope(state,p,count):[...state].some(isBlack)){busy=false;tally();return}
   shutIn=state;eatTimer=setTimeout(()=>lieDown('pawn blocked'),Math.max(400,snd.doom()))},160);
  return}
 lieDown(lost(state)?'pawn taken':'no moves');
}
function lieDown(why){
 busy=ending=true;tally();if(!lured)snd.resign();log.end(why);
 const hero=Math.max(state.indexOf('*'),state.indexOf('@')),c=hero>=0?board.children[hero]:null;
 if(c)topple(hero);layDown(hero);
 // then it stops there, the pieces lying, with Back and a red Retry (fail)
 eatTimer=setTimeout(()=>fail(),700);
}
// a stalemate in a king hunt is a draw, and the puzzle is lost: it stops there as any lost one does. deadEnd never took it,
// your pieces still having moves, and the board played on against a black that stood still
function drawn(){busy=ending=true;evaText=tt('Stalemate · a draw','Ahogado · tablas');tally();snd.resign();log.end('stalemate');layDown();eatTimer=setTimeout(()=>fail(),700)}
function reload(frame=false){
 if(gest)cancelDrag(false);unfail();unflood();chessWon='';
 clearTimeout(eatTimer);hideResult();clearTimeout(evaTimer);evaText='';if(log.active())log.end('reset');log.seen();
 // your reset takes a lesson back to its first step (Marcos, 20 Dec: "Resetting the lesson 08 doesn't go back to the
 // first step, it leaves the knight out"); only a piece black took sets up again the frame it was taken on
 const s=frame&&lz&&!lz.done&&lz.snap;
 if(s){state=s.state;count=s.count;took=s.took;gave=s.gave;history=history.slice(0,s.h);lz.looked=new Set();lz.good=Math.min(lz.good,s.h)}
 else{state=p.start;count=0;took=gave=0;history=[];trail=null;blackTurn=false;if(lz){lz.done=false;lz.good=0;enter(0)}}
 if(lz)lz.caught=false;   // or the card would stay on its first words after a Retry
 selected=-1;crowned=false;taken='';ending=false;
 render();say();
 gather();
}
// the pieces come in from beyond the rim and set the puzzle up: on a reset, and as a puzzle starts, the first one
// once the loading screen lifts (Marcos, 17 Dec: "pieces come from outside to form the puzzle once it starts")
function gather(after=0){
 snd.gather();

 busy=true;
 const bw=board.offsetWidth,bh=board.offsetHeight;let k=0;
 for(const c of board.children){
  if(!c.querySelector('.figure')||c.classList.contains('wall'))continue;
  // out from the middle of the tray, past its rim, on the side the piece is nearest
  const x=c.offsetLeft+c.offsetWidth/2-bw/2,y=c.offsetTop+c.offsetHeight/2-bh/2,l=Math.hypot(x,y)||1;
  c.style.setProperty('--ax',x/l*bw*.75+'px');c.style.setProperty('--ay',y/l*bh*.75+'px');
  c.style.setProperty('--ad',after+k++*55+'ms');c.style.setProperty('--as',(k%2?1:-1)*7+'deg');
  c.classList.add('arrive');
 }
 board.parentElement.classList.remove('bare');
 eatTimer=setTimeout(()=>{for(const c of board.querySelectorAll('.arrive'))c.classList.remove('arrive');busy=false;tally();settled()},after+1100+k*55);
}
function tap(i){
 if(busy||solved(state,p)||giveUp())return;
 const t=state[i];
 if(t==='#'||t==='_')return;
 if(selected>=0&&blackTurn&&legalFrom(selected).includes(i)){snd.brush(.22);attempt(selected,i);return}
 if(blackTurn&&t!=='.'&&!yours(t))return;
 if(isBlack(t)&&!blackTurn){if(selected>=0&&moves(state,p,selected).includes(i)){snd.brush(.22);attempt(selected,i)}else{showThreat(i);if(lz){lz.looked.add(i);advance()}}return}
 if(i===selected){selected=-1;render();return}
 if(t!=='.'){selected=i;render();if(lz)advance()}
 else if(selected>=0){if(moves(state,p,selected).includes(i))snd.brush(.22);attempt(selected,i)}
}
let threatTimer;
function showThreat(i){
 board.querySelectorAll('.threatened').forEach(c=>c.classList.remove('threatened'));
 for(const line of attackLines(state,p))if(line.from===i)for(const t of line.squares)board.children[t]?.classList.add('threatened');
 clearTimeout(threatTimer);threatTimer=setTimeout(()=>board.querySelectorAll('.threatened').forEach(c=>c.classList.remove('threatened')),1400);
}

// dragging: the lifted piece hangs from its foot, drawn lift px above the finger; the square under the foot is the drop
const footAt=(b,i)=>[b.left+(i%p.n+.5)*b.width/p.n,b.top+(Math.floor(i/p.n)+FOOT)*b.height/rows()];
// Reduce Motion calms the screen, not the game (Marcos, 25 Dec: "There's an iPhone 16e that the pieces don't animate on
// move they instantly move"): a piece sliding, being taken, falling, crowned or set out is what happened, and it always plays.
// What asks this is the big movement: pages flying, the board turning over, the light and the loading film
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function place(g,x,y,sway=0){g.el.style.transform=`translate3d(${x}px,${y}px,0)`;g.el.style.setProperty('--sway',sway+'deg')}
function marks(){for(const c of board.children){c.classList.remove('drop-target','drop-blocked','lift-origin','crew');c.style.removeProperty('--nudge-x');c.style.removeProperty('--nudge-y');c.style.removeProperty('--nudge-r')}}
function drag(g,x,y){
 const b=g.bounds,lift=liftFor(b,p.n),res=landing(b,p.n,rows(),state,g.legal,x,y,g.from,g.x,g.y),fy=y-lift;
 const v=Math.max(-14,Math.min(14,(x-(g.lastX??x))*1.2));g.bank=(g.bank||0)*.62+v*.38;g.lastX=x;
 place(g,x,fy,g.bank);{const n=performance.now();if(g.lt)snd.slide(Math.hypot(x-(g.lx??x),y-(g.ly??y))/Math.max(8,n-g.lt),Math.sign((g.ly??y)-y));g.lt=n}g.lx=x;g.ly=y;g.lift=lift;
 const face=g.bank>3.7?'right':g.bank<-3.7?'left':'front';
 if(g.face!==face&&SIDES.test(g.key)){g.face=face;g.el.querySelector('img').src=art(g.key,face)}
 marks();board.children[g.from]?.classList.add('lift-origin');
 // a push that has given rides the finger: back along it and the crew comes back with you; far enough back, off to the
 // side or on to another square, it lets go. One still straining lets go as soon as the finger leaves its square.
 if(g.crew){const [t,off]=along(g,x,y),w=b.width/p.n,away=res.target!==g.armedAt;
  if(g.give){if(t<.3||off>w*.75||(res.target>=0&&away)){g.cool=g.armedAt;disband(g)}else g.ride.goal=t}
  else if(away){g.cool=g.armedAt;disband(g)}
  else if(g.train&&t>=BREAK)give(g)}
 const hr=g.train&&[...rides].find(o=>o.hand===g);if(hr)hand(g,hr);else g.el.classList.remove('sliding');
 if(res.target!==g.shown){clearTimeout(g.hold);g.still=null}
 if(res.target!==g.cool)g.cool=-2;
 g.shown=res.target;
 if(res.target>=0)board.children[res.target].classList.add('drop-target');
 else if(res.aim>=0&&res.aim!==g.from)board.children[res.aim]?.classList.add('drop-blocked');
 // resting on a square for a moment starts the strain; a square only a push can reach starts it at once
 if(res.target>=0&&!g.crew&&g.pushes.includes(res.target)&&g.cool!==res.target)prime(g,true);
 else if(res.target>=0&&!g.crew&&(!g.still||Math.hypot(x-g.still[0],y-g.still[1])>8)){g.still=[x,y];clearTimeout(g.hold);g.hold=setTimeout(()=>prime(g),120)}
 if(g.crew){showCrew(g);if(g.give)return}
 // neighbours lean away from the piece passing over them; a called crew leans into the push instead
 if(g.crew){showCrew(g,g.t??1);return}
 const w=b.width/p.n,[tx,ty]=res.aim>=0?footAt(b,res.aim):[x,fy];
 for(let i=0;i<state.length;i++){
  if(i===g.from||!movable(state[i])||g.crew?.some(([f])=>f===i))continue;
  const [px,py]=footAt(b,i),dx=px-tx,dy=py-ty,d=Math.hypot(dx,dy);if(d>w*1.4)continue;
  const s=(1-d/(w*1.4))*Math.min(w*.08,6),dir=d>5?dx/d:.5,c=board.children[i];
  c.style.setProperty('--nudge-x',s*dir+'px');c.style.setProperty('--nudge-y',(d>5?dy/d*s:s*.3)+'px');c.style.setProperty('--nudge-r',s*dir*.8+'deg');
 }
}
// Push (Marcos, 17 Dec: "if I hold up and keep pushing a piece ... all that can be affected will be affected. Pushing up
// a rook should push with him all other rooks or queens ... Counts as all independent moves but user doesn't have to
// tap tap tap all of them"): hold a drag still on its square for a beat and the line in front of it moves with it:
// each piece of yours standing next in line that can make the same move, rooks and queens on a straight push, bishops
// and queens on a diagonal, knights on the same jump, up to the first square that isn't one. A piece of yours
// elsewhere on the board stays put, even one that could make the move (Marcos, 17 Dec: "Is dragging another
// independent rook with the drag shortcut. Bug"). The pawn moves alone. Each is its own move, black answering each,
// played front first so a piece ahead clears the way for the one behind.
const HOLD=450;
const kinds=(t,dx,dy)=>{const straight=!dx||!dy,diag=Math.abs(dx)===Math.abs(dy),jump=Math.abs(dx*dy)===2;
 return t==='R'||t==='@'||t==='Q'?(straight?'RQ@':diag?'BQ@':''):t==='B'?(diag?'BQ@':''):t==='N'?(jump?'N':''):''};
// the moves of a push, in the order they're played. When the dragged piece can make its move now, it goes first and the
// rest follow front first. When one of yours stands in its way (Marcos, 17 Dec: "Rook is not pushing his next rook
// up"), the line moves as a train: the piece in front goes first, and the dragged one steps into the square it left.
function crew(from,to){
 const n=p.n,dx=to%n-from%n,dy=Math.floor(to/n)-Math.floor(from/n),join=kinds(state[from],dx,dy);if(!join)return null;
 const ahead=i=>i%n*dx+Math.floor(i/n)*dy,who=[];
 for(let x=from%n+dx,y=Math.floor(from/n)+dy;x>=0&&x<n&&y>=0&&y<rows();x+=dx,y+=dy){const i=y*n+x;if(!join.includes(state[i]))break;who.push(i)}
 const free=moves(state,p,from).includes(to),order=free?who:[...who,from];
 order.sort((a,b)=>ahead(b)-ahead(a)||(a===from?-1:b===from?1:0));
 let sim=free?apply(state,from,to,p):state;const out=free?[[from,to]]:[];
 for(const f of order){const x=f%n+dx,y=Math.floor(f/n)+dy,t=y*n+x;if(x<0||x>=n||y<0||y>=rows())continue;
  if(moves(sim,p,f).includes(t)){out.push([f,t]);sim=apply(sim,f,t,p)}}
 return out.some(([f])=>f===from)?out:null;
}
// squares the dragged piece can reach only by pushing the piece in front of it along: one step (one jump for a knight)
function pushOnly(from){
 const t=state[from],n=p.n,x=from%n,y=Math.floor(from/n),out=[];
 const steps=t==='N'?[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]]:[[0,-1],[0,1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]];
 for(const [dx,dy] of steps){const a=x+dx,c=y+dy;if(a<0||a>=n||c<0||c>=rows())continue;const to=c*n+a;
  if(!movable(state[to])||!kinds(t,dx,dy).includes(state[to]))continue;if(crew(from,to))out.push(to)}
 return out;
}
// What a push will really do, worked out when it is called: each move in turn with black's answer to it. All of yours
// show at once and black's answers play after, so the push keeps the longest run that ends the same either way; a
// piece whose move black would spoil stays home and doesn't pretend to come along.
function forecast(plan,from){
 let s=state;const seq=[];
 for(const [f,t] of plan){
  if(!movable(s[f])||!moves(s,p,f).includes(t))break;
  const w=apply(s,f,t,p);if(solved(w,p))break;
  const r=reply(w,p,true,count+1+seq.length),go=r&&!r.none?r:null;
  s=go?go.b:w;seq.push({from:f,to:t,r,go,after:s});
  if(go?.hero)break;
 }
 const need=seq.findIndex(m=>m.from===from)+1;if(!need)return null;
 for(let m=seq.length;m>=need;m--){
  let d=state;for(let i=0;i<m;i++)d=apply(d,seq[i].from,seq[i].to,p);
  for(let i=0;i<m;i++){const go=seq[i].go;if(go)d=apply(d,go.from,go.to,p)}
  if(d===seq[m-1].after)return m>1?seq.slice(0,m):null;
 }
 return null;
}
// The crew has weight (Marcos, 17 Dec: "add some friction and tension so it feels like it's starting to give in for the
// push and then it does. Momentum yes. But no spring bounce"). Held on its square, the push first strains: the pieces
// in line creep a few px, harder the longer you hold; then they give and ride the finger. They follow it on a
// critically damped spring, so they carry momentum and catch up, but they never pass where they're headed, and come
// home the same way. Driven frame by frame, not by CSS transitions, so a frame never jumps.
const W_TENSE=16,W_GIVE=19,CREEP=.16,STRAIN=650,BREAK=.85;
const rides=new Set();let rideFrame=0;
function ride(pairs){
 const b=board.getBoundingClientRect(),cells=pairs.map(([f,to])=>{const [fx,fy]=footAt(b,f),[tx,ty]=footAt(b,to);return [f,tx-fx,ty-fy,state[f]]});
 const r={cells,els:[],p:0,v:0,goal:0,w:W_TENSE,tense:null,done:null,last:performance.now()};bind(r);
 const els=r.els;
 for(const o of rides)if(o.els.some(([e])=>els.some(([x])=>x===e))){r.p=o.p;r.v=o.v;rides.delete(o)}
 rides.add(r);if(!rideFrame)rideFrame=requestAnimationFrame(rideTick);return r;
}
// the pieces a ride moves, found again on the board as it is drawn now: a redraw mid-slide carries the slide on
function bind(r){
 r.els=[];for(const [f,dx,dy,t] of r.cells){const c=board.children[f];if(!c||state[f]!==t)continue;
  for(const el of c.querySelectorAll('.figure,.shade')){el.classList.add('pushed');r.els.push([el,dx,dy])}}
 paintRide(r);
}
function paintRide(r){for(const [el,dx,dy] of r.els)el.style.translate=`${dx*r.p}px ${dy*r.p}px`}
function endRide(r){rides.delete(r);for(const [el] of r.els){el.style.translate='';el.classList.remove('pushed')}}
function rideTick(now){
 rideFrame=0;
 for(const r of [...rides]){
  if(!r.els.length||!r.els[0][0].isConnected){rides.delete(r);continue}
  const dt=Math.min(.05,(now-r.last)/1000);r.last=now;
  if(r.tense)r.goal=r.tense(now);

  for(let n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;n--;){
   const x=r.p-r.goal;r.v+=(-r.w*r.w*x-2*r.w*r.v)*h;const np=r.p+r.v*h;
   if((np-r.goal)*x<0){r.p=r.goal;r.v=0}else r.p=np}
  paintRide(r);if(r.hand&&gest===r.hand)hand(r.hand,r);
  if(r.done&&Math.abs(r.p-r.goal)<.004&&Math.abs(r.v)<.08){r.p=r.goal;paintRide(r);const d=r.done;r.done=null;rides.delete(r);d(r)}
 }
 if(rides.size)rideFrame=requestAnimationFrame(rideTick);
}
// what a push will be, worked out once the finger rests on a square; the strain starts
function prime(g,train=false){
 if(lz||!auto)return;
 if(gest!==g||g.shown<0||g.crew)return;
 if(!ready()){clearTimeout(g.hold);g.hold=setTimeout(()=>prime(g,train),120);return}
 const seq=forecast(crew(g.from,g.shown)||[],g.from);if(!seq)return;
 g.armedAt=g.shown;g.seq=seq;g.crew=seq.filter(m=>m.from!==g.from).map(m=>[m.from,m.to]);g.train=train;g.give=false;
 const [ox,oy]=footAt(g.bounds,g.from),[tx,ty]=footAt(g.bounds,g.shown);g.vec=[tx-ox,ty-oy];
 // the strain: the line gives a little, more the longer you hold and, pushing a line, the harder you push; it breaks
 // after STRAIN ms, or once the finger has pushed BREAK of the way
 const r=g.ride=ride(g.crew),t0=performance.now();r.w=W_TENSE;if(train)r.hand=g;
 r.tense=now=>{const k=Math.min(1,(now-t0)/STRAIN);let s=CREEP*k*k;
  if(train&&g.lx!=null)s=Math.max(s,CREEP*Math.min(1,along(g,g.lx,g.ly)[0]/BREAK)**2);return s};
 clearTimeout(g.hold);g.hold=setTimeout(()=>give(g),STRAIN);
}
// the strain breaks: the crew lets go and rides the finger
// Pushing a line, the piece in your hand leans on the one in front: it can't run ahead of the line, only press into it
// a little, so it moves when the line moves. Once the line gives it comes down off your finger onto the board and
// slides with it, right behind the piece it pushes, so letting go sets it down where it already is (Marcos, 17 Dec:
// "The rook glitches when I let it go after a push": it hung a lift above its square and dropped back on release).
function hand(g,r){
 const now=performance.now(),dt=Math.min(.05,(now-(r.hl??now))/1000);r.hl=now;
 const down=g.give&&g.ride===r?1:0;r.hq??=0;r.hv??=0;
 for(let n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;n--;){const x=r.hq-down;r.hv+=(-400*x-40*r.hv)*h;const nq=r.hq+r.hv*h;r.hq=(nq-down)*x<0?down:nq;if(r.hq===down)r.hv=0}
 const [vx,vy]=g.vec,l=vx*vx+vy*vy||1,t=((g.lx-g.x)*vx+(g.ly-g.y)*vy)/l,k=t>r.p?(t-r.p)*-.75:0;
 const ax=g.lx+k*vx,ay=g.ly-g.lift+k*vy,[ox,oy]=footAt(g.bounds,g.from),bx=ox+r.p*vx,by=oy+r.p*vy,q=r.hq;
 place(g,ax+(bx-ax)*q,ay+(by-ay)*q,g.bank*(1-q));g.el.classList.toggle('sliding',q>.5);
}
function give(g){
 if(gest!==g||!g.crew||g.give)return;
 g.give=true;haptic(12);const r=g.ride;r.tense=null;r.w=W_GIVE;r.goal=g.lx==null?1:along(g,g.lx,g.ly)[0];
 showCrew(g);
}
// how far along its push the finger has gone since it took the piece: 0 where it took it, 1 a whole push on
function along(g,x,y){const [vx,vy]=g.vec,l=vx*vx+vy*vy||1,dx=x-g.x,dy=y-g.y;
 const t=(dx*vx+dy*vy)/l,off=Math.abs(dx*vy-dy*vx)/Math.sqrt(l);return [Math.max(0,Math.min(1,t)),off]}
function showCrew(g){
 if(!g.give)return;
 for(const [f,to] of g.crew){board.children[to]?.classList.add('drop-target');board.children[f]?.classList.add('crew')}
}
// letting go of a push, or pulling back from it: the crew comes home, carried, without a bounce
function disband(g){
 const r=g.ride;g.crew=null;g.seq=null;g.ride=null;g.give=false;g.armedAt=-1;clearTimeout(g.hold);g.still=null;
 if(r){r.tense=null;r.w=W_GIVE;r.goal=0;r.done=endRide}
}
// a push let go on its square: each piece of it is its own move, with its own turn in the log; the crew finishes its
// slide, then black answers the moves in the order they were played
function commit(g){
 const seq=g.seq,b=g.bounds,r=g.ride;g.crew=null;clearTimeout(evaTimer);evaText='';
 if(!log.active())log.begin(index+1,state);
 const start=state;let given=gave;const kicks=[];
 for(const m of seq){
  const h={state,count,took,gave:given,mv:notate(state,m.from,m.to)};if(m.go)m.go={...m.go,h};history.push(h);trail=null;
  const before=state[m.from],victim=state[m.to];
  if(isBlack(victim)){took++;const [fx,fy]=footAt(b,m.from),[tx,ty]=footAt(b,m.to);kicks.push([m.to,tx-fx,ty-fy])}
  const yours=`${before==='@'?'Q':before}${square(m.from,p)}-${square(m.to,p)}${isBlack(victim)?' takes '+victim:''}`;
  state=apply(state,m.from,m.to,p);count++;
  const go=m.go,rr=m.r;
  log.turn({n:count,you:yours,black:go?{move:`${state[go.from]}${square(go.from,p)}-${square(go.to,p)}${go.quiet?'':' takes '+state[go.to]}`,why:go.why,weighed:go.options}:{move:'stays',why:rr?.why,weighed:rr?.options},board:go?go.b:state});
  if(go&&!go.quiet&&!go.hero)given++;
  state=m.after;
 }
 let shown=start;for(const m of seq)shown=apply(shown,m.from,m.to,p);
 for(const [i,dx,dy] of kicks)kick(lift(i),dx,dy,.04);
 selected=-1;busy=true;board.children[g.from]?.classList.add('lift-origin');
 // the piece in hand goes down on its square as the crew ends its slide; the board is redrawn once both are there
 const el=g.el,[x,y]=footAt(b,g.armedAt);el.querySelector('img').src=art(g.key);el.classList.add('settle');el.style.setProperty('--settle-ms','170ms');place(g,x,y);
 let left=2;const both=()=>{if(--left)return;
  state=shown;render();el.remove();
  const blacks=seq.map(m=>m.go).filter(Boolean);
  const play=k=>{if(k>=blacks.length){busy=false;deadEnd();return}const go=blacks[k];eat({...go,b:apply(state,go.from,go.to,p)},()=>play(k+1))};
  eatTimer=setTimeout(()=>play(0),blacks.length?200:0)};
 setTimeout(both,180);
 if(r){r.tense=null;r.w=W_GIVE;r.goal=1;r.done=rr=>{for(const [e] of rr.els)e.classList.remove('pushed');both()};if(!rides.has(r)){rides.add(r);if(!rideFrame)rideFrame=requestAnimationFrame(rideTick)}}else both();
}
function settle(g,to,back=false){
 const el=g.el,[x,y]=footAt(g.bounds,to),dest=board.children[to];
 dest?.classList.add('landing-piece');el.querySelector('img').src=art(g.key);
 const ms=back?240:160;
 el.classList.add('settle');el.style.setProperty('--settle-ms',ms+'ms');place(g,x,y);
 const done=()=>{el.remove();board.children[to]?.classList.remove('landing-piece')};
 ms?setTimeout(done,ms+24):done();
}
function cancelDrag(animate=true){const g=gest;snd.slideEnd();gest=null;clearTimeout(g?.hold);if(g?.crew)disband(g);marks();if(g?.el){animate?settle(g,g.from,true):g.el.remove()}}
// The drop goes where the highlight was (Marcos, 16 Dec: "the square ... is highlighted but when i let go it doesn't
// go there"): a finger leaving the glass reports a point a few px off its last move, and reading the drop again from
// that point could tip it to another square or none. What you see lit is where it lands, even when the system
// interrupts the gesture.
function drop(g){
 const target=g.shown??-1;clearTimeout(g.hold);
 if(target>=0&&g.crew&&g.give&&g.armedAt===target&&!busy){commit(g);return}
 if(g.crew)disband(g);
 snd.slideEnd();
 if(target>=0&&attempt(g.from,target,true))settle(g,target);
 else{selected=-1;render();settle(g,g.from,true);snd.back()}
}
board.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||gest||busy||view!=='play')return;if(giveUp()){e.preventDefault();return}const c=e.target.closest('.cell');if(!c)return;
 e.preventDefault();setTouch(e.pointerType!=='mouse');if(yours(state[+c.dataset.i])&&!solved(state,p)){snd.pick();log.pick();haptic(4)}gest={id:e.pointerId,from:+c.dataset.i,x:e.clientX,y:e.clientY,dragging:false,bounds:board.getBoundingClientRect()};
 board.setPointerCapture(e.pointerId);
});
board.addEventListener('pointermove',e=>{
 if(!gest||gest.id!==e.pointerId||solved(state,p))return;
 const g=gest,t=state[g.from];
 if(!g.dragging&&yours(t)&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>6){
  g.dragging=true;selected=g.from;g.pushes=t==='*'||lz||!auto?[]:pushOnly(g.from);g.legal=[...legalFrom(g.from),...g.pushes];render();if(lz)advance();
  g.key=asset(t==='@'?'Q':t==='*'?p.hero:t,redHero(t));
  g.el=document.createElement('div');g.el.className='lifted';g.el.setAttribute('aria-hidden','true');
  g.el.style.setProperty('--cell',g.bounds.width/p.n+'px');for(const k of ['sw','sr','fx','fy'])g.el.style.setProperty('--'+k,sprite.css[k]);
  g.el.innerHTML=`<div class="spot"></div><div class="model"><img src="${art(g.key)}" alt="" draggable="false"><i class="ft"></i><i class="tp"></i></div>`;
  document.body.append(g.el);snd.hold();haptic(6);
 }
 if(g.dragging){e.preventDefault();drag(g,e.clientX,e.clientY)}
});
board.addEventListener('pointerup',e=>{
 if(!gest||gest.id!==e.pointerId)return;
 const g=gest;gest=null;marks();
 if(!g.dragging){if(squareAt(g.bounds,p.n,rows(),e.clientX,e.clientY)===g.from)tap(g.from);return}
 drop(g);
});
for(const ev of ['pointercancel','lostpointercapture'])board.addEventListener(ev,e=>{
 if(gest?.id!==e.pointerId)return;
 const g=gest;if(g.dragging&&g.el&&(g.shown??-1)>=0){gest=null;marks();drop(g)}else cancelDrag();
});
board.addEventListener('contextmenu',e=>e.preventDefault());
board.addEventListener('click',e=>{if(e.detail===0){const c=e.target.closest('.cell');if(c)tap(+c.dataset.i)}});

// home: the puzzle box
// 200 puzzles in ten chapters (Marcos, 18 Dec): each chapter opens with its number and name, and each theme is a row of
// four under its own name, the mix last
// a new chapter, a new theme row (its name over it), or the mix after a theme
const newChap=(q,was)=>q.chapter!=null&&(!was||was.chapter!==q.chapter);
// the plain ladder (Marcos, 20 Dec: "1. Plain ladder"): Kinder, School and University are one climb, easiest first
// (arrange.mjs), so they carry no theme names, only rows of four counted from the chapter's first puzzle
const PLAIN=new Set(['Kinder','School','University']),plain=q=>PLAIN.has(chapters[q.chapter]?.name);
const at=puzzles.map((q,i)=>i&&puzzles[i-1].chapter===q.chapter?0:1).map((s,i,a)=>s?0:null);
for(let i=0;i<puzzles.length;i++)if(at[i]==null)at[i]=at[i-1]+1;
// every set in rows of four, counted from its first puzzle (Marcos, 22 Dec: "on grandmaster or any set have them always in
// rows of four"): a theme no longer breaks a row; its name stands over the row it starts in, when it is not the name the
// row above stood under
const newRow=(q,was,i=puzzles.indexOf(q))=>q.chapter!=null&&q.lesson==null&&(!was||newChap(q,was)||at[i]%4===0);
const rowName=q=>q.mix?'Mix':q.name,prevRow=i=>{const k=i-4;return k>=0&&puzzles[k].chapter===puzzles[i].chapter&&puzzles[k].lesson==null?puzzles[k]:null};
// how far the box goes (Marcos, 19 Dec: "Puzzles don't show all at the same time, it shows the unlocked ones and at the
// bottom the next set to be unlocked"): every puzzle open, then the rest of the row the first shut one stands in. The
// labs show the same cut and still open what is shut
function reach(){
 const n=shown(),k=puzzles.slice(0,n).findIndex((_,i)=>locked(i)&&!saved.best[sk(i)]);if(k<0)return n;
 let e=k+1;while(e<n&&!newRow(puzzles[e],puzzles[e-1],e))e++;return e;
}
// eva04's trial (Marcos, 23 Dec: "can we try starting with a single puzzle diagram that opens into our 3d board"): main
// opens on one diagram, the puzzle in hand, alone on the screen, where its 3D board will stand and a little smaller; a
// tap and it is the board. The sets are under it, a scroll away. The lab's page asks for it (RQ_COVER)
const cover=window.RQ_COVER?Object.assign(document.createElement('div'),{className:'cover'}):null;
// every diagram wears the paper book's pieces, in the colours its dots had (figurines.js paper); the pawn to be crowned
// keeps her gold rim (Marcos, 23 Dec: "instead of dots using paper pieces, keep the dot colors"; then, with both side by
// side: "Paper diagram")
const pc=t=>/[a-z*@]/i.test(t)?` data-p="${t==='*'?'h':t==='@'?'wq':(t===t.toUpperCase()?'w':'b')+t.toLowerCase()}"`:'';
{const st=document.createElement('style'),rule=(q,k,...c)=>`.mini-grid i[data-p="${q}"]::after{background-image:${paper(k,...c)}}`;
 st.textContent=[...'prbnqk'].map(k=>rule('w'+k,k,'#f3dfae','#6d4b28','#6d4b28')+rule('b'+k,k,'#2b2420','#f3dab2','#f3dab2',.35)).join('')+rule('h','p','#f3dfae','#6d4b28','#c08a24')+`@media(prefers-color-scheme:dark){${rule('h','p','#f3dfae','#6d4b28','#e2b04a')}}`;   // --gold, by day and by night
 document.head.append(st)}
if(cover)$('home').prepend(cover);
function coverIn(){
 if(!cover)return;const c=chapters[puzzles[index].chapter];
 cover.innerHTML=`<h2 data-t="${c.name}">${t(c.name)}</h2>${tileFor(puzzles[index],index)}<button class="cov-all" type="button">${tt('All puzzles','Todos los problemas')}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></button>`;
 coverAt();
}
// where the board stands, read off the board's own page, laid out unseen for a moment
function coverAt(){
 const home=$('home'),play=$('play'),was=play.hidden;if(!cover||home.hidden||home.classList.contains('marks'))return;
 play.style.visibility='hidden';play.hidden=false;const A=shell.getBoundingClientRect(),h=home.getBoundingClientRect(),b=$('bar').getBoundingClientRect();
 play.hidden=was;play.style.visibility='';if(!A.width)return;
 const w=A.width*.86,set=(k,v)=>cover.style.setProperty(k,v.toFixed(1)+'px');
 set('--cw',w);set('--cy',A.top+A.height/2-h.top-w/.8263/2);set('--ch',h.height);set('--cb',h.bottom-b.top);
}
// the finger off a tile: the size it left it at is kept, for the flight to start from (fly, tall.js)
function unpress(el,ev){for(const t of el.querySelectorAll('.tile.press')){const m=t.querySelector('.mini');
 window.__rqPress={s:m&&ev==='pointerup'?+getComputedStyle(m).scale||1:1,t:performance.now()};t.classList.remove('press')}}
if(cover){
 cover.addEventListener('click',e=>{
  if(e.target.closest('.cov-all')){snd.key('open');$('home').scrollTo({top:cover.offsetHeight,behavior:reduce.matches?'auto':'smooth'});return}
  if(!e.target.closest('.tile')||rs.classList.contains('flying')||rs.classList.contains('duel-on'))return;fromBm=false;fromCover=true;fly(false,index)});
 cover.addEventListener('pointerdown',e=>e.target.closest('.tile')?.classList.add('press'));
 for(const ev of ['pointerup','pointercancel','pointerleave'])cover.addEventListener(ev,()=>unpress(cover,ev));
 addEventListener('resize',coverAt);addEventListener('rq-lang',coverIn);
}
// a puzzle in its set: its tile, the row's name over it where it starts one, the two-player lessons after their last
const setTile=(q,i)=>(newRow(q,puzzles[i-1],i)&&!plain(q)&&rowName(prevRow(i)||{})!==rowName(q)?`<div class="th" data-t="${rowName(q)}">${t(rowName(q))}</div>`:'')+tileFor(q,i)+(i===lastDS?duelLessonTiles():'');
// A folded set holds nothing until it opens, and gives it up once folded: every set's tiles laid out unseen, 280 diagrams
// of 20 squares, were nine tenths of the layout as main came up, on every trip home too (Marcos, 25 Dec: "app is too slow in main and
// puzzles"). fill lays a set's tiles where it has none: before it opens, and for anything that needs a tile of it
function fill(ch){
 const el=$('box').querySelector(`.sect[data-ch="${ch}"]>.sect-in`);if(!el||el.firstChild)return;
 el.innerHTML=puzzles.slice(0,reach()).map((q,i)=>q.chapter===ch?setTile(q,i):'').join('')}
function shelf(){
 // bookmarked puzzles keep a shelf of their own at the top of the box (Marcos, 19 Dec: "bookmarked puzzles go into the
 // puzzle box"), the same tiles, carried there by their own copies
 const marks=Object.keys(saved.marks).filter(k=>saved.marks[k]).map(ix).filter(i=>i<shown()).sort((a,b)=>a-b);
 const upTo=reach();
 // the sets, always in their own order, the how-tos on top (Marcos, 22 Dec: "How to have to be on top, don't change the
 // order we had"); then the bookmarked, seen on their own page (pageOf)
 const shelfOf=marks.map(i=>tileFor(puzzles[i],i,true)).join('');
 const html=new Map();puzzles.slice(0,upTo).forEach((q,i)=>{
  const was=puzzles[i-1],c=chapters[q.chapter],shut=shutOf(q.chapter);
  // each set is its header and, under it, a section that folds away (sect), its tiles inside
  const ch=newChap(q,was)?`<div class="chap${c.lessons?' how':''}${shut?' shut':''}">${c.lessons?'':`<span class="cn">${String(q.chapter-S+1).padStart(2,'0')}</span>`}<b data-t="${c.name}">${t(c.name)}</b><i></i>`
   +`<button class="fold" type="button" data-fold="${q.chapter}" aria-expanded="${!shut}" aria-label="${t(c.name)}"><span class="fp">${figurine('p')}</span><span class="fq">${figurine('q')}</span></button></div>`
   +`<div class="sect${shut?' closed shut':''}" data-ch="${q.chapter}"><div class="sect-in">`:'';
  if(ch||!shut)html.set(q.chapter,(html.get(q.chapter)||'')+ch+(shut?'':setTile(q,i)))});
 coverIn();$('box').innerHTML=[...html.keys()].sort((a,b)=>a-b).map(c=>html.get(c)+'</div></div>').join('')+shelfOf;marksLine();
}
// The most recent set is the one played last, a two-player lesson counting for the set it is in. Coming home it is set
// anew (arrive): open, in its own place (land brings it into view), the others folded under their headers (Marcos, 22 Dec: "Have only one set
// open, opening one closes one"), a pawn on a folded one's key and a queen on the open one's. In between, the player's own
// folding stands
const folds=new Map();let newest=null;
const shutOf=ch=>folds.get(ch)??ch!==newest;
function arrive(ch=saved.duelLast?DS:puzzles[index].chapter){
 const same=ch===newest&&!shutOf(ch)&&![...folds].some(([c,shut])=>c!==ch&&!shut);
 newest=ch;folds.clear();return !same}
// the puzzle finished last (Marcos, 27 Dec: "By default have the kinder open, once a player advances have the latest
// completed puzzle at the top"), a lesson too: kept as it is won (saved.last). A save from before that says where the player
// was: that one if it was won, else the one before it, else the furthest won
function lastWon(){
 if(saved.last!=null){const d=duels.findIndex(d=>d.key===saved.last);if(d>=0)return{ch:DS,at:`.tile[data-dl="${d}"]`}}
 const won=i=>i>=0&&i<shown()&&saved.best[sk(i)],at=saved.at==null?-1:ix(saved.at);
 const i=[saved.last==null?-1:ix(saved.last),at,at-1].find(won)??puzzles.slice(0,shown()).findLastIndex((_,i)=>won(i));
 return i<0?null:{ch:puzzles[i].chapter,at:`.tile:not(.bm)[data-l="${i}"]`}}
// how far down a phone's own notch and clock come over the box, which runs up under them
const notch=()=>Math.max(0,-parseFloat(getComputedStyle($('home')).top)||0);
// where main stands: the row of the puzzle finished last at the top of the screen, under its theme's name or its set's when it
// is the first under it. Nothing finished in the open set, main stands at its very top, title and how-tos in view, as
// long as the set's first boards show there; a set too far down for that has its header at the top of the screen, as when
// it is opened by hand
function land(){
 const home=$('home');home.scrollTop=0;if(cover)return;const s=$('box').querySelector('.sect:not(.closed)'),tile=s?.querySelector('.tile');if(!tile?.offsetParent)return;
 const h=home.getBoundingClientRect(),w=lastWon(),won=w&&s.querySelector(w.at),put=(e,gap)=>{home.scrollTop=e.getBoundingClientRect().top-h.top-gap};
 if(won){let e=won;for(let b=e.previousElementSibling;b&&Math.abs(b.offsetTop-won.offsetTop)<4;b=b.previousElementSibling)e=b;
  if(e.previousElementSibling?.classList.contains('th'))e=e.previousElementSibling;
  put(e.previousElementSibling?e:s.previousElementSibling,12+notch());return}   // or as near it as the box goes: with the rest still shut it ends soon after, and room made for it was two thirds of a blank page
 if(tile.getBoundingClientRect().bottom>h.bottom-(lying()?16:120))put(s.previousElementSibling,8)}
// the two-player board put away (tall.js): main again, at its top, whichever page it was opened from (Marcos, 22 Dec:
// "When closing the red queen board it goes back to main")
document.addEventListener('rq-home',()=>{if(arrive(saved.duelLast?DS:lastWon()?.ch??S))shelf();pageOf(null);land()});
// a tap on the pawn opens the set, on the queen folds it, the piece turning into the other (Marcos, 21 Dec: "Cascade fold
// the puzzles and fade the one behind with a bit of shrinking as it happens. Inverse the opening of a set"). Folding, the
// rows go up one after another, from the top down, each sliding behind the row over it as it fades and shrinks a little,
// the first row last into the header, while the section closes under them, slow then fast, so its cut follows them up.
// Opening is the same backwards: the section opens fast then slows, and the rows come out from behind the first, from
// the top down, each growing into its place out of the fade, a touch past and back
// a cubic-bezier as CSS has it, for the section's height to follow its rows exactly
const bez=(x1,y1,x2,y2)=>t=>{if(t<=0)return 0;if(t>=1)return 1;let lo=0,hi=1,u=t;
 for(let i=0;i<22;i++){u=(lo+hi)/2;if(3*(1-u)*(1-u)*u*x1+3*(1-u)*u*u*x2+u*u*u<t)lo=u;else hi=u}return 3*(1-u)*(1-u)*u*y1+3*(1-u)*u*u*y2+u*u*u};
const FOLD={D:360,G:55,go:[.4,0,.2,1],come:[.3,1.25,.5,1]},goE=bez(...FOLD.go),comeE=bez(...FOLD.come);
function foldSet(s,shut){
 for(const a of s._an||[])a.cancel();clearTimeout(s._t);
 const rows=[];for(const el of s.querySelector('.sect-in').children){const y=el.offsetTop,r=rows.find(r=>Math.abs(r.y-y)<4);if(r){r.els.push(el);r.h=Math.max(r.h,el.offsetHeight)}else rows.push({y,h:el.offsetHeight,els:[el]})}
 rows.sort((a,b)=>a.y-b.y);
 const n=rows.length,y0=rows[0]?.y??0;s._full=Math.max(0,...rows.map(r=>r.y-y0+r.h));const {D,G}=FOLD,cb=a=>`cubic-bezier(${a.join(',')})`;
 // each row's own timing: folding, the rows under the first go first, top down, the first last; opening, top down.
 // The first row fades as it shrinks into the header, and fades in as it grows out of it (Marcos, 21 Dec: "The first
 // row has to fade in shrink and fade in grow as well"), so the space it holds is never cut across it: folding, it
 // closes once the row is half gone; opening, it opens first and the row grows into it
 const R0=shut?{delay:Math.max(0,(n-1)*G-40),duration:D*.8}:{delay:D*.22,duration:D};
 const time=k=>k?(shut?{delay:(k-1)*G,duration:D}:{delay:R0.delay+k*G,duration:D+80}):R0;
 const room=shut?{delay:R0.delay+R0.duration*.45,duration:D*.6}:{delay:0,duration:D*.55};
 const T=reduce.matches||!n?0:Math.max(room.delay+room.duration,...rows.map((_,k)=>time(k).delay+time(k).duration));
 s.classList.add('moving');s._an=[];
 if(T){
  rows.forEach((r,k)=>{const far={translate:`0 ${y0-r.y}px`,opacity:0,scale:.86},near={translate:'0 0',opacity:1,scale:1};
   for(const el of r.els){el.style.zIndex=n-k;if(!k)el.style.transformOrigin='50% 0';
    s._an.push(el.animate(shut?[near,far]:[far,near],{...time(k),easing:cb(shut?FOLD.go:FOLD.come),fill:shut?'forwards':'backwards'}))}});
  // the section's height is wherever its lowest row's foot is, frame by frame, so the set under it moves with the rows,
  // never ahead of them nor after
  const E=shut?goE:comeE,at=(k,t)=>{const {delay,duration}=time(k);return E(Math.min(1,Math.max(0,(t-delay)/duration)))};
  const held=t=>goE(Math.min(1,Math.max(0,(t-room.delay)/room.duration)));
  const H=t=>Math.max(0,...rows.map((r,k)=>{const e=at(k,t),off=r.y-y0;return k?(shut?off*(1-e):off*e)+r.h*(shut?1-held(t):held(t)):r.h*(shut?1-held(t):held(t))}));
  const fr=[];for(let i=0;i<=40;i++){const t=T*i/40;fr.push({height:Math.max(0,shut&&i===40?0:H(t))+'px',offset:i/40})}
  s.classList.remove('closed','shut');s._an.push(s.animate(fr,{duration:T,easing:'linear',fill:'forwards'}));
 }else if(!shut)s.classList.remove('closed','shut');
 s._t=setTimeout(()=>{if(shut)s.classList.add('closed','shut');for(const a of s._an)a.cancel();s._an=[];s.classList.remove('moving');
  for(const el of s.querySelector('.sect-in').children){el.style.zIndex='';el.style.transformOrigin=''}
  if(shut&&!rs.classList.contains('flying')&&!rs.classList.contains('duel-on'))s.querySelector('.sect-in').textContent=''},T?T+20:0);
 return T;
}
// the set opened comes to the top of the box, carried there over the fold (Marcos, 22 Dec: "be careful how you anchor
// the view so it doesn't junk the user viewpoint the opening of a set makes the header being open go to the top of the
// screen (measure the minimizing of the other off screen set so it doesn't pull the view)"): every frame its header is
// measured where it stands, a set folding above it having pulled it up, and the scroll puts it where the ease says, from
// where it was on screen to the top; a touch on the box lets go
// While sets fold the box is shorter than it will be, and at its foot the scroll would run out and snap: a spacer holds
// the room they give back until the end, and the header goes only as high as the box, once settled, lets it stay
let anchorRun=0;
function anchorTo(hd,T,closing,opening){
 const home=$('home'),box=$('box'),run=++anchorRun,h0=home.getBoundingClientRect().top,y0=hd.getBoundingClientRect().top-h0,dur=Math.max(420,T);let t0=0;
 const hdDoc=y0+home.scrollTop,above=closing.filter(o=>o.compareDocumentPosition(hd)&Node.DOCUMENT_POSITION_FOLLOWING).reduce((a,o)=>a+o.offsetHeight,0);
 const gone=closing.reduce((a,o)=>a+o.offsetHeight,0),grow=opening._full-opening.offsetHeight;   // measured by foldSet: asked of the section still shut it was one row, and a set far down stopped with its header half way up
 const endMax=home.scrollHeight-gone+grow-home.clientHeight,endDoc=hdDoc-above,y1=endDoc-Math.max(0,Math.min(endDoc-8,endMax));
 const pad=parseFloat(getComputedStyle(box).paddingBottom);box.style.paddingBottom=pad+gone+'px';
 const E=bez(.45,0,.2,1),stop=()=>{anchorRun++;home.removeEventListener('touchstart',stop);home.removeEventListener('wheel',stop);box.style.paddingBottom=''};
 home.addEventListener('touchstart',stop,{passive:true});home.addEventListener('wheel',stop,{passive:true});
 // its clock starts with the folds' own, on the first frame drawn, and it holds the header until they have all come to
 // rest: started at the tap, a late first frame had it done before them, and the header was left short of the top
 const step=now=>{if(run!==anchorRun)return;t0||=now;const p=reduce.matches?1:Math.min(1,(now-t0)/dur);
  const cur=hd.getBoundingClientRect().top-home.getBoundingClientRect().top,want=y0+(y1-y0)*E(p);home.scrollTop+=cur-want;
  if(p<1||now-t0<dur+1500&&[opening,...closing].some(o=>o.classList.contains('moving')))requestAnimationFrame(step);else stop()};
 requestAnimationFrame(step);
}
// a folded set's tiles are laid as the finger comes down on its header, so the opening itself starts on time
$('box').addEventListener('pointerdown',e=>{const b=e.target.closest('.chap')?.querySelector('.fold');if(b&&shutOf(+b.dataset.fold))fill(+b.dataset.fold)},{passive:true});
$('box').addEventListener('click',e=>{
 // the whole header is the key, the title as much as the piece at its end (Marcos, 23 Dec: "Tapping on the title set should
 // also expand the set or minimize it like pressing the button")
 const b=e.target.closest('.chap')?.querySelector('.fold');if(!b)return;const ch=+b.dataset.fold,s=$('box').querySelector(`.sect[data-ch="${ch}"]`);if(!s)return;
 const shut=!s.classList.contains('closed')&&!folds.get(ch);folds.set(ch,shut);
 b.closest('.chap').classList.toggle('shut',shut);b.setAttribute('aria-expanded',String(!shut));
 snd.key(shut?'close':'open',ch);haptic(8);const closing=[];
 // only a set that is open folds: one never touched since coming home has no word of its own in folds, and asked there it
 // was taken for open, so the first tap threw every folded set open for a frame (Marcos, 22 Dec: "the first time I do this,
 // it janks the scroll")
 if(!shut)for(const o of $('box').querySelectorAll('.sect[data-ch]'))if(o!==s&&!shutOf(+o.dataset.ch))closing.push(o);
 if(!shut)fill(ch);let T=foldSet(s,shut);
 if(!shut){
  // the one open before folds, quietly
  for(const o of closing){const c2=+o.dataset.ch;
   folds.set(c2,true);const h2=$('box').querySelector(`.fold[data-fold="${c2}"]`);h2?.closest('.chap').classList.add('shut');h2?.setAttribute('aria-expanded','false');T=Math.max(T,foldSet(o,true))}
  anchorTo(b.closest('.chap'),T,closing,s);
 }
});
// under the cut, the tall tray for two players (Marcos, 19 Dec: "then a line cut and then an 8x4 board as puzzle icon
// (that means horizontal)"): its tile is the tray seen from above lying on its side, white's ranks on the left, the
// same dots as a puzzle's tile; a tap flies it out into the game (tall.js)
const TALL='rnqb'+'pppp'+'....'.repeat(5)+'PPPP'+'RNQB';
const wide=b=>{const cells=[];for(let f=0;f<4;f++)for(let c=0;c<9;c++){const i=(8-c)*4+f,t=b[i];cells.push(`<i class="${(i%4+(i>>2))%2?'d ':''}${t==='.'?'':t===t.toUpperCase()?'p':'s'}"${pc(t)}></i>`)}return cells};
// the Red Chess lessons' tiles: each its own position on the tray lying on its side, numbered in How to Red Queen; a tap
// flies it into tall.js, which reads its number off the tile
function duelLessonTiles(){
 const n0=lessons.filter(q=>q.set===DS).length,of=String(n0+D).padStart(2,'0');
 return duels.map((d,k)=>{const n=String(n0+k+1).padStart(2,'0'),ok=saved.best[d.key];
  return `<button class="tile dl-tile" type="button" data-dl="${k}" data-n="${n}" data-of="${of}" aria-label="${t('Lesson')} ${n} · ${t(d.name)}"><span class="mini wide"><span class="mini-grid">${wide(d.start).join('')}</span></span><b>${n}<small class="${ok?'done':''}">${ok?TICK:'—'}</small></b></button>`}).join('');
}
// a Red Chess lesson learnt (tall.js) is kept by its key, and its tile gets its tick in place
document.addEventListener('rq-learnt',e=>{const k=e.detail;saved.best[k]=100;saved.stars3[k]=3;saved.last=k;keep();
 const s=$('box').querySelector(`.tile[data-dl="${duels.findIndex(d=>d.key===k)}"] small`);if(s){s.innerHTML=TICK;s.classList.add('done')}});
// after the last of them, puzzle 001, out of its tile as from the box
document.addEventListener('rq-first',()=>{if(view==='home')titleFromHome(L)});
const duelLesson=()=>{saved.duelLast=true;keep()};
// Next on the set's last 4×5 lesson: the full board comes in from the right already upright, as the next puzzle's does, no
// trip home and no turn (Marcos, 23 Dec: "don't turn the big board, just have it come in from the right already in place
// like a puzzle board"). It covers this page first; once it stands, the box is laid under it, where closing it goes back
// to (tall.js, rq-duel-in). off puts this page's own board, still off to the left, back in its place
function toDuel(off){
 fill(DS);const tile=$('box').querySelector('.tile[data-dl="0"]');duelLesson();undock();
 document.dispatchEvent(new CustomEvent('rq-duel-in',{detail:{tile,under(){
  const home=$('home');hideResult();unflood();$('play').hidden=true;home.hidden=false;view='home';off();busy=false;
  if(arrive())shelf();pageOf(null);land();const top=document.querySelector('.top');top.style.transition='none';top.style.translate=`0 ${-home.scrollTop}px`;tally();
 }}}));
}
// The board and the book left the box's foot (Marcos, 22 Dec): the board is behind its key in the footer (tall.js), the
// book lies over the settings, under their title and its line (Marcos, 22 Dec: "Settings --- Rulebook"; rulebook.js)
document.querySelector('.hq').innerHTML=tabIcon('box');$('tabBox').innerHTML=tabIcon('box');$('tabMarks').innerHTML=tabIcon('marks');$('tabBoard').innerHTML=tabIcon('board');$('tabSet').innerHTML=tabIcon('set');
document.querySelector('.hm .hk').innerHTML=tabIcon('marks');document.querySelector('#settings .hk').innerHTML=tabIcon('set');
$('bookKey').innerHTML=`<div class="lib-card rq-card" aria-hidden="true" data-book="red-chess" data-cloth="crimson" data-crest="garnet" data-crest-h=".14"><div class="bk"><i class="bk-sh"></i><div class="bk-body"><i class="bk-head"></i><i class="bk-back"></i><i class="bk-back-r"></i><i class="bk-back-b"></i><i class="bk-pg-t"></i><i class="bk-pg-l"></i><i class="bk-pg-r"></i><i class="bk-pg-b"></i></div><div class="bk-leaf"><i class="bk-in"></i><i class="bk-bd-l"></i><i class="bk-bd-r"></i><i class="bk-bd-b"></i><div class="bk-cover"><div class="bk-plate"><div class="lib-art"><span class="ink" data-src="queen.svg" style="aspect-ratio:198/439"></span></div></div></div></div></div></div>`;
// the bookmarked puzzles are a page of their own, the Puzzle Box (Marcos, 22 Dec: "Not bookmarks it's called Puzzle Box"), the box with only them in it (style.css, #home.marks): a flight home
// lands on the page its tile is on (menu.js turns to it, at once)
const pageOf=tile=>document.dispatchEvent(new CustomEvent('rq-page',{detail:tile?.classList.contains('bm')?'marks':'box'}));
function marksLine(){
 const n=Object.keys(saved.marks).filter(k=>saved.marks[k]&&ix(k)<shown()).length;
 const h=document.querySelector('.hm h1');h.style.setProperty('--n',Math.max(9,h.textContent.length));   // a long name is set smaller, on its one line
 $('marksCount').textContent=!n?tt('Hold a puzzle and it is kept here.','Mantené presionado un problema y queda guardado acá.')
  :tt(`${n} puzzle${n>1?'s':''} kept`,`${n} problema${n>1?'s guardados':' guardado'}`);
}
function tileFor(q,i,bm=false){{
  const cells=[...q.start].map((t,j)=>`<i class="${j===q.goal?'g ':''}${t==='_'?'x':t==='#'?'w':(q.rise||[]).some(r=>r[0]===j)?'r'+(q.rise.some(r=>r[0]===j&&r[1]<=1)?' due':'')+(t==='*'?' h':isBlack(t)?' s':t!=='.'?' p':''):t==='*'?'h':isBlack(t)?'s':t!=='.'?'p':''}"${pc(t)}></i>`).join('');
  const b=saved.best[sk(i)],st=saved.stars3[sk(i)]||0;
  const lk=locked(i)&&!b;
  return `<button class="tile${i===index?' current':''}${lk?' locked':''}${saved.marks[sk(i)]?' marked':''}${bm?' bm':''}" type="button" data-l="${i}"><span class="mini${(i<L?q.crown:i-L<CROWN_HINT)&&crownCol(q)>=0?' crown':''}" style="--cc:${Math.max(0,crownCol(q))}"><span class="mini-grid">${cells}</span></span><b>${pad(i)}<small class="${b?'done':''}" aria-label="${lk?'locked':i<L?b?'learnt':'not learnt':st?st+' stars':'not solved'}">${i<L?b?TICK:'—':st?'★'.repeat(st)+'☆'.repeat(3-st):'—'}</small></b></button>`;
}}
function show(v){
 const from=$(view),to=$(v);if(v===view)return;
 from.classList.add('out');
 setTimeout(()=>{from.hidden=true;from.classList.remove('out');to.classList.add('out');to.hidden=false;view=v;tally();requestAnimationFrame(()=>requestAnimationFrame(()=>to.classList.remove('out')))},reduce.matches?0:200);
}
// the puzzle box scrolls as one page (Marcos, 17 Dec: "the whole title should move with the puzzles, this fake indented
// mask under the squiggle line looks awful"): the box runs from the frame's top, and the header rides its scroll, so
// header, title and puzzles go up together and off the top of the frame, with no cut between them.
// Pulled down, the header stuttered (Marcos, 17 Dec: "When swiping down on the menu the upper most header text
// stutters"): it was moved by script from the scroll, a frame behind, and iOS's bounce runs off the main thread. Now, as
// a finger or wheel starts on the box, the header is docked into the box at the very place it shows, so the box carries
// it natively, bounce and all; leaving, it is undocked where it shows and eases home. One header, moved between parents.
let undock=()=>{};
{const top=document.querySelector('.top'),home=$('home');let docked=false;
 const tall=()=>{if(!docked)rs.style.setProperty('--top-h',top.offsetHeight+'px')};tall();
 const dock=()=>{
  if(docked||view!=='home'||rs.classList.contains('flying'))return;
  const hr=top.getBoundingClientRect(),mr=home.getBoundingClientRect();docked=true;
  top.style.transition='none';top.style.translate='0px';top.classList.add('docked');
  Object.assign(top.style,{top:hr.top-mr.top-home.clientTop+home.scrollTop+'px',left:hr.left-mr.left-home.clientLeft+'px',width:hr.width+'px'});
  home.prepend(top);
 };
 undock=()=>{
  if(!docked)return;docked=false;top.classList.remove('docked');for(const k of ['top','left','width'])top.style[k]='';
  top.style.transition='none';top.style.translate=`0 ${-home.scrollTop}px`;rs.insertBefore(top,rs.firstElementChild);top.offsetHeight;
 };
 addEventListener('resize',()=>{undock();tall()});onFlip(undock,tall);
 for(const ev of ['touchstart','pointerdown','wheel'])home.addEventListener(ev,dock,{passive:true,capture:true});
 home.addEventListener('scroll',()=>{if(view==='home'&&!docked){top.style.transition='none';top.style.translate=`0 ${-home.scrollTop}px`}},{passive:true});
 // leaving the box, the header comes home with the fade; coming back, it takes the box's scroll again
 const was=show;show=v=>{if(v===view)return;undock();top.style.transition='';top.style.translate=v==='home'?`0 ${-home.scrollTop}px`:'';was(v)}}
// the board and its tile are one thing (Marcos, 17 Dec: "When going back home the board should convert itself into the
// flat one that represents it and go into it. When coming back or opening the puzzle the pieces fly into the board"):
// going home, the board shrinks and flies into its tile in the box, handing over to the flat tile as it lands; coming
// back or opening a puzzle, it grows out of its tile into its place, empty, and the pieces fly in as it settles.
// Smoother (Marcos, 17 Dec: "Transition ought to be smoother. Between screens"): the heavy part (building the puzzle,
// shelving the pieces) is done first and the flight waits two frames for it to paint, so its first frames are never the
// ones that drop; a longer, softer ease, the same both ways; and the two boards cross for longer, one fading into the other.
const FLY=+new URLSearchParams(location.search).get('fly')||640;
// springs (Marcos, 17 Dec: "let's add a springy tap interaction (on tap and while going back, not when it gets put on
// the felt)"): out of its tile the board flies on an underdamped spring, past its place a touch and back, and tips
// down from overhead to the angle it is played at, past it a little and back (scene3d.js turns the camera by
// window.__rqTip, read on the same clock). Going back it is lifted first, a small pop up off the tray's place, then
// flies home and tips up on a critically damped spring: it comes down onto the felt and stays, no bounce.
const under=(w,z)=>{const d=w*Math.sqrt(1-z*z);return t=>1-Math.exp(-z*w*t)*(Math.cos(d*t)+z*w/d*Math.sin(d*t))};
const crit=w=>t=>1-(1+w*t)*Math.exp(-w*t);
const sstep=(a,b,t)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)};
const OUT={move:under(14,.7),tip:under(12,.62),end:.8},HOME={pop:.13,move:crit(13),tip:crit(12),end:.79};
// the box scrolled just enough for a tile to stand clear of the header and the bar
function seat(tile){
 const home=$('home');if(!tile||cover)return;const r=tile.getBoundingClientRect(),h=home.getBoundingClientRect(),foot=h.bottom-(lying()?16:120);
 if(r.bottom>foot)home.scrollTop+=r.bottom-foot;else{const at=h.top+12+notch();if(r.top<at)home.scrollTop-=at-r.top}
}
let flight=null;
function fly(toHome,i){
 // main has nothing of its own to wait for, so a puzzle tapped there always flies out
 const from=toHome?callOff():null;if(!toHome&&view==='home')busy=false;
 snd.fly();snd.setScene(toHome?'home':'play');snd.setSong(toHome?homeSong():song(),lastOne());
 const home=$('home'),play=$('play'),shell=document.querySelector('.board-shell'),top=document.querySelector('.top');
 undock();
 if(reduce.matches||busy&&!toHome){if(toHome){arrive();shelf();show('home');land();if(cover)setTimeout(()=>{coverAt();land()},reduce.matches?0:200)}else{open(i);show('play')}return}
 clearTimeout(eatTimer);for(const c of board.querySelectorAll('.arrive'))c.classList.remove('arrive');
 if(toHome){arrive();shelf()}
 home.hidden=false;play.hidden=false;home.classList.remove('out');play.classList.remove('out');
 if(toHome)coverAt();
 fill(puzzles[i].chapter);
 const tile=(cover&&!fromBm&&(toHome||fromCover)&&cover.querySelector('.tile'))||(fromBm&&$('box').querySelector(`.tile.bm[data-l="${i}"]`))||$('box').querySelector(`.tile:not(.bm)[data-l="${i}"]`),mini=tile?.querySelector('.mini');
 // no tile to fly from or to (the box drawn again under a flight already on its way, a tap on it mid-flight): the page
 // just changes, as with reduced motion
 fromCover=false;
 if(!tile){if(toHome)show('home');else{open(i);show('play')}return}
 if(toHome){pageOf(tile);if(!tile.classList.contains('bm'))land();seat(tile)}
 // out of its tile a puzzle always starts from its beginning: nothing of a game left half way, or won, is kept (Marcos,
 // 17 Dec: "if user completes a puzzle and goes to main it stays red, it should go back to the beginning. Don't save mid
 // states")
 else{holdGather=true;open(i);holdGather=false}
 // a won board takes its red home with it, fading as it flies, so it lands as the tile it is (style.css, .flood.leave)
 if(toHome){$('flood').classList.add('leave');if($('bar').classList.contains('open'))hideResult()}
 busy=true;tile.classList.add('hold');
 // a tile still pressed goes on from the size it is at, and its gold ring fades out: neither jumps (Marcos, 23 Dec:
 // "There's a flicker on the diagram when I tap the puzzle")
 const h=window.__rqPress,p0=!toHome&&h&&performance.now()-h.t<1500?h.s:1;
 shell.style.transition='none';mini.style.transition='outline-color .15s';
 const A=shell.getBoundingClientRect(),B=mini.getBoundingClientRect(),sc=Math.min(B.width/A.width/.9953,B.height/A.height);
 if(from)glide([{transform:from},{transform:'none'}],{duration:300,easing:'cubic-bezier(.3,0,.3,1)'});   // caught sliding, it turns for its tile from where it was
 const dx=B.left+B.width/2-A.left-A.width/2;
 // the 3D board tips only once it stands in 3D; before that the flat render flies as it did
 const tips=document.documentElement.classList.contains('relit');
 const S=toHome?HOME:OUT,T=S.end*1000;
 // where the board is at a time t (s) since the flight began: how far along its way (0 at its place, 1 in its tile), its
 // tip, its pop, and the two boards' share of the picture: the drawing stays whole under the board until the board covers
 // it, and is whole again before the board goes. Fading one out as the other came in, both were half gone midway and the
 // paper showed through, the board washed out for a blink
 const at=t=>{
  if(toHome){const u=Math.max(0,t-S.pop),m=S.move(u),pop=.035*Math.sin(Math.PI*Math.min(1,t/(S.pop*2)))*(1-sstep(0,S.pop*2,u));
   return{p:m,tip:S.tip(u),k:1+pop,op:1-sstep(T/1000-.34,T/1000-.04,t),mop:sstep(T/1000-.46,T/1000-.34,t)}}
  const m=S.move(t);return{p:1-m,tip:1-S.tip(t),k:1-(1-p0)*(1-sstep(0,.25,t)),op:sstep(0,.28,t),mop:1-sstep(.28,.36,t)};
 };
 // the drawing and the board are one thing in flight (Marcos, 17 Dec: "the board and the drawing has to match in motion
 // and proportions so it feels like a natural transition"): the tile's drawing rides on the board, the same width, and
 // it is the tray's top seen from the angle the board is at: in an orthographic view its depth shortens by the sine of
 // the angle, and it sits above the point the board turns about by
 // its height times the cosine. So wherever one hands over to the other, square lies on square. Its size is taken
 // unscaled, so a tile still pressed goes on from where it was
 // The tray is a block, not a card (Marcos, 21 Dec: "Outer shape specially it has to match at all times"): as it tips, its
 // front face shows under its top, the rim's .13 above the squares and its foot .36 below them, so the drawing grows the
 // same face under it (--face) and its squares sink into the well by the rim's height (--well), the far rail's inside
 // showing over them and the near rail hiding their foot, as the wood does
 const Bw=mini.offsetWidth||B.width,E=52*Math.PI/180,TW=4.28,UP=.13,FOOT=.36;   // the tray 4.28 wide; its rim .13 above the squares (the point it turns about), its foot .36 below, rounded in by .035
 // the shell is cut round the tray as played, so the point it turns about sits above the shell's middle by half the
 // foot less the rim, seen at the played angle (OFF); the tray is .9953 of the shell's width, and so is the drawing
 const OFF=(FOOT-UP)/2*Math.cos(E);
 // and in the tile the drawing lies exactly at its own place, the board over it (LOW), so nothing snaps as it lands: a
 // pixel in the box, but four on a diagram as big as the board
 const LOW=OFF*A.width*sc*.9953/TW,dy=B.top+B.height/2-A.top-A.height/2+LOW;
 const put=t=>{const f=at(t),s=(1+(sc-1)*f.p)*f.k,a=E+(tips?f.tip:0)*(Math.PI/2-E),u=A.width*s*.9953/TW,m=u*TW/Bw;
  shell.style.translate=`${dx*f.p}px ${dy*f.p}px`;shell.style.scale=s;
  mini.style.translate=`${-dx*(1-f.p)}px ${-dy*(1-f.p)+LOW-(OFF+UP*Math.cos(a))*u}px`;mini.style.scale=`${m} ${m*Math.sin(a)}`;
  {const k=Math.cos(a)*u/(m*Math.sin(a));mini.style.setProperty('--face',`${((UP+FOOT-.035)*k).toFixed(2)}px`);mini.style.setProperty('--well',`${(UP*k).toFixed(2)}px`)}
  const o=window.__rqFlyOp;shell.style.opacity=o?o[0]:f.op;mini.style.opacity=o?o[1]:f.mop;shell.style.setProperty('--tip',tips?f.tip:0)};   // __rqFlyOp: a test's fixed share
 let t0=null;
 flight=()=>{t0=-1e7};   // the screen turned under it: it is there (flip.js)
 const clock=now=>window.__rqFlyT??(t0===null?0:Math.max(0,(now-t0)/1000));   // __rqFlyT: a test's clock
 window.__rqTip=tips?now=>at(clock(now)).tip:null;
 // the bar and the header's keys swap from one screen's to the other's by a fade, half way, never at once (Marcos, 18
 // Dec: "When coming back and forth the menu the ui flickers into the other one. Looks bad. Fade it")
 put(0);rs.classList.add('flying','swap',toHome?'pre-home':'pre-play');
 const swapAt=setTimeout(()=>{view=toHome?'home':'play';tally();rs.classList.remove('swap')},Math.round(T*.42));
 requestAnimationFrame(()=>requestAnimationFrame(now0=>{
  t0??=now0;rs.classList.add(toHome?'to-home':'to-play');rs.classList.remove('pre-home','pre-play');
  undock();top.style.transition='';top.style.translate=toHome?`0 ${-home.scrollTop}px`:'';
  if(!toHome)gather(FLY*.5);
  const step=now=>{const t=clock(now);put(t);if(t*1000<T||window.__rqFlyT!=null)requestAnimationFrame(step);else done()};
  requestAnimationFrame(step);
  const done=()=>{
   flight=null;window.__rqTip=null;clearTimeout(swapAt);rs.classList.remove('swap');
   (toHome?play:home).hidden=true;rs.classList.remove('flying','to-home','to-play');tile.classList.remove('hold');
   for(const e of [shell,mini]){e.style.transition='';e.style.translate='';e.style.scale='';e.style.opacity=''}mini.style.removeProperty('--face');mini.style.removeProperty('--well');shell.style.removeProperty('--tip');
   view=toHome?'home':'play';if(toHome)busy=false;tally();
  };
 }));
}
// a tile pressed gives under the finger and springs back when let go (Marcos, 17 Dec: "a springy tap interaction")
$('box').addEventListener('pointerdown',e=>{const t=e.target.closest('.tile');if(t)t.classList.add('press')});
for(const ev of ['pointerup','pointercancel','pointerleave'])$('box').addEventListener(ev,()=>unpress($('box'),ev));
$('box').addEventListener('scroll',()=>{for(const t of $('box').querySelectorAll('.tile.press'))t.classList.remove('press')},{passive:true});
// a long press on a tile bookmarks it, or takes the bookmark off (Marcos, 19 Dec: "Long pressing puzzles on main
// bookmarks then and remove bookmark"): the ribbon drops or lifts, and the shelf at the top gains or gives up the tile
// with the pressed one held where it is (zero jerks)
let fromBm=false,fromCover=false,holdT=0,held=false,hx=0,hy=0;
function setMark(i,on){
 if(on)saved.marks[sk(i)]=true;else delete saved.marks[sk(i)];keep();
 if(i===index){$('mark').setAttribute('aria-pressed',on);$('mark').classList.remove('pop');void $('mark').offsetWidth;$('mark').classList.add('pop')}
}
let tucking=null;const untuck=()=>{clearTimeout(holdT);if(tucking){for(const x of $('box').querySelectorAll(`.tile[data-l="${tucking}"]`))x.classList.remove('tuck');tucking=null}};
$('box').addEventListener('pointerdown',e=>{const t=e.target.closest('.tile');if(!t||t.classList.contains('locked')&&!lab()||t.hasAttribute('data-dl'))return;held=false;hx=e.clientX;hy=e.clientY;untuck();
 // a kept one starts to tuck its ribbon in as the press begins
 if(saved.marks[sk(+t.dataset.l)]){tucking=t.dataset.l;t.classList.add('tuck')}
 holdT=setTimeout(()=>{
  for(const x of $('box').querySelectorAll('.tile.tuck'))x.classList.remove('tuck');tucking=null;
  held=true;const i=+t.dataset.l,on=!saved.marks[sk(i)],home=$('home'),y0=t.getBoundingClientRect().top,bm=t.classList.contains('bm');
  setMark(i,on);haptic(on?[10,40,14]:12);snd.key(on?'on':'off');t.classList.remove('press');
  for(const x of $('box').querySelectorAll(`.tile[data-l="${i}"]`)){if(!on){x.classList.add('swoosh');setTimeout(()=>x.classList.remove('swoosh'),260)}x.classList.toggle('marked',on)}
  // the shelf changes once the ribbon has moved, the pressed tile held at its place on the screen; on the bookmarks' page
  // it goes, and the ones after it move up into their new places
  setTimeout(()=>{const at0=new Map(bm?[...$('box').querySelectorAll('.tile.bm')].map(x=>[x.dataset.l,x.getBoundingClientRect()]):[]);shelf();
   if(bm&&!reduce.matches)for(const x of $('box').querySelectorAll('.tile.bm')){const a=at0.get(x.dataset.l),b=x.getBoundingClientRect();if(a&&(Math.abs(a.left-b.left)>1||Math.abs(a.top-b.top)>1))x.animate([{translate:`${a.left-b.left}px ${a.top-b.top}px`},{translate:'0 0'}],{duration:420,easing:'cubic-bezier(.3,1.25,.5,1)'})}
   const n=$('box').querySelector(`.tile:not(.bm)[data-l="${i}"]`);if(n?.offsetParent&&!bm){home.scrollTop+=n.getBoundingClientRect().top-y0;n.classList.add('mark-tick')}},on?380:220);
 },480)});
$('box').addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-hx,e.clientY-hy)>8)untuck()},{passive:true});
for(const ev of ['pointerup','pointercancel'])$('box').addEventListener(ev,untuck);
$('box').addEventListener('scroll',untuck,{passive:true});
$('box').addEventListener('contextmenu',e=>{if(e.target.closest('.tile'))e.preventDefault()});
$('box').addEventListener('click',e=>{const t=e.target.closest('.tile');if(!t||rs.classList.contains('flying')||rs.classList.contains('duel-on'))return;
 if(held){held=false;return}
 if(t.hasAttribute('data-dl')){duelLesson();snd.fly();document.dispatchEvent(new CustomEvent('rq-duel',{detail:t}));return}
 fromBm=t.classList.contains('bm');
 // a locked one shakes no, a small wobble on a spring, and stays shut
 if(t.classList.contains('locked')&&!lab()){t.classList.remove('nope');void t.offsetWidth;t.classList.add('nope');haptic([8,60,8]);snd.key('nope');return}
 fly(false,+t.dataset.l)});
$('homeKey').onclick=()=>{if(rs.classList.contains('flying')||rs.classList.contains('duel-on'))return;if(titled){titleHome();return}if(view==='home')fly(false,index);else fly(true,index)};
// reset (Marcos, 17 Dec): always a slide to confirm ("Reset requires slide always, even when going back to the menu");
// at the start, where there is nothing to reset, the pieces only wiggle, on a tap or a slide, and you stay where you are (Marcos,
// 28 Dec: "Reload should not take you to the previous puzzle, it should just wiggle the pieces"). A keyboard press, or Repeat on the win card, acts straight away.
function atStart(){return !history.length&&!count&&!ending}
// each piece rocks on its foot, a wave from the bottom row up (style.css jig): the 3D board reads the lean off the page
let jigT=0;
function wiggle(){
 if(busy||leaving||gest)return;clearTimeout(jigT);const n=rows(),men=[...board.children].filter(c=>c.dataset.i!=null&&!c.classList.contains('wall')&&c.querySelector('.figure'));
 for(const c of men){c.classList.remove('jig')}void board.offsetWidth;
 men.forEach((c,k)=>{const i=+c.dataset.i;c.style.setProperty('--jd',(n-1-Math.floor(i/p.n))*45+i%p.n*20+'ms');c.style.setProperty('--ja',(k%2?-1:1)*(.85+Math.random()*.3));c.classList.add('jig')});
 haptic([6,50,6]);snd.brush();jigT=setTimeout(()=>men.forEach(c=>c.classList.remove('jig')),1300);
}
$('reset').onclick=e=>{if(view==='play'&&failTo>=0){snd.key('close');reload();return}if(view!=='play'||ending)return;if($('bar').classList.contains('open')){snd.key('close');return reload()}if(e.detail===0)atStart()?wiggle():reload()};
{
 // Adelante's SolicitarSlider, in plain DOM: the key stretches (width = 48 + pull) and never past the well: pulled on,
 // it squishes; ticks at each quarter; red from half way, where letting go resets (Marcos: "around half way is enough")
 const key=$('reset'),slide=$('slide'),g={on:false},K=48,TAP=4,NUDGE=32,ARMED=1600,TAPPED=1100;   // a tap folds back on its own soon (Marcos, 17 Dec: "don't leave it there if the user just tapped")
 // how far it may grow: shorter, and never over the line of text beside it (Marcos, 17 Dec: "when it grows it cannot
 // overlap previous text"): from the slide's right end to 10 px past the end of the longer of the two lines
 let room=110;
 const measure=()=>{const r=document.createRange(),end=Math.max(...['big','small'].map(id=>{const e=$(id);r.selectNodeContents(e);return Math.min(e.getBoundingClientRect().right,r.getBoundingClientRect().right)}));
  room=Math.round(Math.max(56,Math.min(120,slide.getBoundingClientRect().right-54-end-10)))};
 const reach=()=>room;
 const SQ='';
 const EASE={drag:'',back:',width .38s cubic-bezier(.3,1.3,.5,1)'+SQ,pop:',width .26s cubic-bezier(.3,1.8,.5,1)'+SQ,slam:',width .18s cubic-bezier(.4,0,.2,1)'+SQ};
 // squishy (Marcos, 17 Dec, with a drawing: "that's how I expect it to behave"): at the well's end the key keeps its
 // length, pinned at both ends, and pushed on its left end flares, up and down, the way a soft hose spreads against a
 // wall: full height at the wall, easing back into the band along a concave curve. One element: the key grows taller
 // and is cut to that shape (clip-path), so the icon keeps its place and shape. Let go and the flare springs back.
 // the key's own box: 48 in the well, or the whole 54 of the row once it is the red Retry; side −1 flares its right end
 const WELL=[48,3,8],FULL=[54,0,11],boxOf=()=>/\b(fail|open)\b/.test($('bar').className)?FULL:WELL;let box=WELL,side=1;
 const flareShape=(w,F)=>{const [K,,R]=box,H=K+2*F,L=Math.min(w*.5,34+F*2.4),rl=Math.min(R+F*.4,(H)/2),cy=F,X=x=>side>0?x:w-x;
  return `path('M ${X(w-R)} ${cy} Q ${X(w)} ${cy} ${X(w)} ${cy+R} L ${X(w)} ${cy+K-R} Q ${X(w)} ${cy+K} ${X(w-R)} ${cy+K} L ${X(L)} ${cy+K} C ${X(L*.42)} ${cy+K} ${X(L*.34)} ${H} ${X(rl)} ${H} Q ${X(0)} ${H} ${X(0)} ${H-rl} L ${X(0)} ${rl} Q ${X(0)} 0 ${X(rl)} 0 C ${X(L*.34)} 0 ${X(L*.42)} ${cy} ${X(L)} ${cy} Z')`};
 let F=0,flareRaf=0;
 const setFlare=f=>{F=f;const w=key.offsetWidth;
  if(Math.abs(f)<.2){key.style.clipPath='';key.style.height='';key.style.top='';return}
  key.style.height=box[0]+2*f+'px';key.style.top=box[1]-f+'px';key.style.clipPath=flareShape(w,f)};
 const relax=()=>{cancelAnimationFrame(flareRaf);const f0=F,t0=performance.now(),b0=box;if(!f0){box=boxOf();return}
  // the box goes over to the one the bar has now, should letting go have put the red key away
  const tick=t=>{const s=(t-t0)/1000,b1=boxOf(),q=1-(1-Math.min(1,s/.35))**3;box=b0===b1?b1:b0.map((v,i)=>v+(b1[i]-v)*q);const f=f0*Math.exp(-s/.11)*Math.cos(s*2*Math.PI/.3);setFlare(Math.max(-3,f));if(s<.7)flareRaf=requestAnimationFrame(tick);else{setFlare(0);box=boxOf()}};
  flareRaf=requestAnimationFrame(tick)};
 const knob=(s,how)=>{const m=reach(),over=Math.max(0,s-m);
  key.style.transition='background .2s,color .2s,box-shadow .2s'+EASE[how];
  key.style.width=K+Math.min(s,m)+'px';
  if(how==='drag'){cancelAnimationFrame(flareRaf);setFlare(over?20*(1-Math.exp(-over/110)):0)}else relax();
  slide.style.setProperty('--fill',Math.max(0,Math.min(1,s/m)));slide.classList.toggle('ready',s>=m*.5)};
 // the red key on a board that is lost (Marcos, 25 Dec: "allow them to slide the retry button (the tend to slide out of
 // habbit, button shall do the squeeze that the slider has but no slide, on release it counts as a tab"): pulled either
 // way it stays where it is and its end swells, as the slider's does at the end of its well, and letting go anywhere is
 // the tap. The stars' lesson's Try again too. And the way out the slider has ("we need a slide cancel for the button"):
 // brought back most of the way, or slid well off the key, it goes pale, and letting go then does nothing
 const pr={on:false};let tapped=0;const red=()=>view==='play'&&(failTo>=0||$('bar').classList.contains('again'));
 key.addEventListener('pointerdown',e=>{if(!red()||key.disabled||!e.isPrimary||pr.on)return;e.preventDefault();key.setPointerCapture(e.pointerId);Object.assign(pr,{on:true,id:e.pointerId,x:e.clientX,y:e.clientY,n:0,far:0,way:0,out:false});
  cancelAnimationFrame(flareRaf);box=boxOf();key.style.transition='background .2s,color .2s,box-shadow .2s';haptic(4)});
 key.addEventListener('pointermove',e=>{if(!pr.on||e.pointerId!==pr.id)return;const d=pr.x-e.clientX,over=Math.max(0,Math.abs(d)-TAP);if(!pr.way&&over){pr.way=side=d<0?-1:1}const p=Math.max(0,d*pr.way-TAP);pr.far=Math.max(pr.far,p);
  const out=(pr.far>=24&&p<pr.far*.5)||Math.abs(e.clientY-pr.y)>72;if(out!==pr.out){pr.out=out;slide.classList.toggle('let',out);haptic(out?6:4);snd.notch(out?1:3)}
  setFlare(p&&!(Math.abs(e.clientY-pr.y)>72)?20*(1-Math.exp(-p/110)):0);
  const n=Math.min(4,Math.floor(over/28));if(n>pr.n)haptic(3);pr.n=n});
 const let_=e=>{if(!pr.on||e.pointerId!==pr.id)return;pr.on=false;const go=e.type==='pointerup'&&red()&&!pr.out;tapped=performance.now();slide.classList.remove('let');key.style.transition='width .5s cubic-bezier(.3,1.25,.5,1),background .2s,color .2s,box-shadow .2s';
  if(go){haptic(12);snd.key('close');reload()}relax();setTimeout(()=>{if(!pr.on&&!g.on){key.style.transition='';side=1}},720)};
 key.addEventListener('pointerup',let_);key.addEventListener('pointercancel',let_);
 key.addEventListener('click',e=>{if(e.detail&&performance.now()-tapped<500)e.stopImmediatePropagation()},true);   // the release was the tap already
 let foldT=0;
 const fold=(wait=380)=>{clearTimeout(foldT);knob(0,'back');slide.classList.remove('ready');setTimeout(()=>{if(!g.on&&!g.armed){slide.classList.remove('active','done');key.style.width='';setFlare(0)}},wait)};
 const arm=()=>{clearTimeout(foldT);g.armed=true;slide.style.setProperty('--T',reach()+'px');slide.classList.add('active')};
 const disarm=()=>{g.armed=false;fold()};
 document.addEventListener('pointerdown',e=>{if(g.armed&&!slide.contains(e.target))disarm()},true);
 key.addEventListener('pointerdown',e=>{
  if(red()||pr.on||$('bar').classList.contains('open')||view!=='play'||ending||key.disabled||!e.isPrimary||slide.classList.contains('done'))return;
  box=WELL;side=1;
  e.preventDefault();
  measure();slide.querySelector('.track span').textContent=t('‹ Reset');
  key.setPointerCapture(e.pointerId);Object.assign(g,{on:true,id:e.pointerId,x:e.clientX,s:0,tick:0});arm();knob(0,'drag');haptic(4);snd.key('tap');
 });
 key.addEventListener('pointermove',e=>{if(!g.on||e.pointerId!==g.id)return;g.s=Math.max(0,g.x-e.clientX);knob(g.s,'drag');
  const t=Math.floor(Math.min(1,g.s/reach())*4);if(t!==g.tick&&t>0){haptic(t===4?10:3);if(t>g.tick)snd.notch(t);g.tick=t}});
 const up=e=>{
  if(!g.on||e.pointerId!==g.id)return;g.on=false;
  if(g.s<TAP&&atStart()){wiggle();disarm()}   // nothing to confirm: a tap is enough
  else if(g.s<TAP){knob(NUDGE,'pop');setTimeout(()=>{if(!g.on)knob(0,'back')},180);foldT=setTimeout(disarm,TAPPED)}   // a tap arms it, with the hint
  else if(g.s>=reach()*.5){g.armed=false;knob(reach(),'slam');slide.classList.add('ready','done');haptic(12);snd.slam();setTimeout(()=>{atStart()?wiggle():reload();fold(420)},480)}
  else{knob(0,'back');slide.classList.remove('ready');foldT=setTimeout(disarm,ARMED)}
 };
 key.addEventListener('pointerup',up);key.addEventListener('pointercancel',up);
}
// Cheat, eva01's own key (Marcos, 22 Dec: "this button only exists on eva01. Lets change its name to cheat"; it was Eva
// until then; 17 Dec: "shows me the next step in the puzzle from the current one"): the first move of your best line
// from here (the most material, then the fewest moves), worked out off the page's thread and shown on the board.
let evaWorker=null,evaText='',evaTimer;
// Red Fish's answers for the set being played (redfish.js), loaded with it, and the next set's as you near its end. Black
// (numbered as levels.js has them, the lessons' sets left out) waits for them, should you be quicker than the phone; if they never come it plays as it did before (black.js)
const fishIn=new Map();
function fishFor(ch){
 let f=fishIn.get(ch);if(f)return f;f={done:false};
 f.p=import(`./fish/${ch-S}.js`).then(m=>{f.book=m.default},()=>{fishIn.delete(ch)}).then(()=>{f.done=true});
 fishIn.set(ch,f);return f;
}
const fed=(q,f)=>{if(f.book?.[q.start])teach(q,f.book[q.start]);else console.warn('no Red Fish for',q.name)};   // never quietly: the old black answered for it once, the sets here being numbered past the lessons'
// and its own head, for the positions no answer is kept for: brought in the first time you take black's side
let mindIn=null;
const mind=()=>mindIn??=Promise.all([import('./mind.js'),import('./mind-net.js')]).then(([m,n])=>{const N=m.read(n.default);useMind((b,q,c)=>m.answer(N,b,q,c,3)[1])},()=>{mindIn=null});
const ready=()=>lz||!!fishIn.get(p.chapter)?.done;
function whenReady(fn){if(ready()){fn();return}const q=p;fishFor(q.chapter).p.then(()=>{if(p===q){fed(q,fishFor(q.chapter));fn()}})}
function defend(i){if(i<L)return;const q=puzzles[i],f=fishFor(q.chapter);if(f.done)fed(q,f);else f.p.then(()=>fed(q,f));
 const nx=puzzles[i+2];if(nx&&nx.chapter!==q.chapter)fishFor(nx.chapter)}
// the puzzle's stored answer, trusted only while it wins against black as it plays: an old one walked puzzle 4 into losing
// its pawn (Marcos, 22 Dec: "Puzzle 4 is broken. Even your quick Eva button can't solve it")
let lineOf=null,lineWins=false;
function onLine(at){
 if(!p.line)return null;let b=p.start;
 if(lineOf!==p){lineOf=p;let e=b;lineWins=p.line.every(([f,to],k)=>{if(solved(e,p)||!moves(e,p,f).includes(to))return false;e=turn(e,f,to,p,k+1);return true})&&solved(e,p)}
 if(!lineWins)return null;
 for(let k=0;k<p.line.length;k++){if(b===at&&k===count)return {move:p.line[k],left:p.line.length-k};b=turn(b,p.line[k][0],p.line[k][1],p,k+1)}
 return null;
}
$('auto').onclick=()=>{
 if(view!=='play'||lz)return;
 auto=!auto;$('auto').setAttribute('aria-pressed',auto);if(!auto)mind();snd.key(auto?'open':'close');haptic(6);
 if(auto&&blackTurn&&!busy)blackPlays();else tally();
};
$('eva').onclick=async()=>{
 if(view!=='play'||busy||ending||lz||solved(state,p)||$('eva').classList.contains('busy'))return;snd.eva();if(blackTurn){blackPlays();return}
 const at=state,puzzle=index;$('eva').classList.add('busy');evaText=t('Looking…');tally();
 // on the puzzle's own best line the answer is already known: no waiting
 const known=onLine(at);
 const here=()=>import('./solve.js').then(({material})=>{const r=material(at,{...p,count0:count},900000);return r&&r.path.length?{move:r.path[0],left:r.moves}:{move:null}});
 const answer=known||await new Promise(res=>{
  try{evaWorker??=new Worker(new URL('./hint-worker.js',import.meta.url),{type:'module'});evaWorker.onmessage=m=>res(m.data);evaWorker.onerror=()=>{evaWorker=null;here().then(res,()=>res(null))};   // no worker where the page is framed: worked out here
   evaWorker.postMessage({start:at,p:{...p,count0:count},fish:fishIn.get(p.chapter)?.book?.[p.start]})}
  catch{here().then(res,()=>res(null))}
 });
 $('eva').classList.remove('busy');
 if(state!==at||index!==puzzle){evaText='';tally();return}
 clearTimeout(evaTimer);
 if(!answer||!answer.move){evaText=t('Cheat · no way through · undo');tally();evaTimer=setTimeout(()=>{evaText='';tally()},3200);return}
 const [f,to]=answer.move,pc=state[f]==='*'?'P':state[f]==='@'?'Q':state[f];
 evaText=`${t('Cheat')} · ${pc}${square(f,p)}→${square(to,p)} · `+tt(`${answer.left} left`,`faltan ${answer.left}`);
 if(!log.active())log.begin(index+1,state);log.turn({n:count,eva:`${pc}${square(f,p)}-${square(to,p)}`,left:answer.left});
 // and plays it (Marcos, 17 Dec: "pressing Eva button should do the move"): the two squares light, then the piece goes
 render();board.children[f]?.classList.add('hint-from');board.children[to]?.classList.add('hint-to');busy=true;
 evaTimer=setTimeout(()=>{busy=false;board.querySelectorAll('.hint-from,.hint-to').forEach(c=>c.classList.remove('hint-from','hint-to'));if(state===at&&index===puzzle)attempt(f,to);evaText='';tally()},reduce.matches?0:420);
};
// Next answers the finger (Marcos, 20 Dec: "I like the glare but it doesn't happen on touch, let's spring shrink and back
// to its size on release with the glare"): pressed, the key shrinks on a spring; let go, it springs back past its size
// and a light runs across inside it, on a real element of its own (the glint) driven by the Web Animations API, so no
// class or pseudo-element has to restart on a touch. A key pressed from the keyboard gets the release on its click.
const nextKey=$('next'),glint=document.createElement('i');glint.className='glint';glint.setAttribute('aria-hidden','true');nextKey.append(glint);
let pressAnim=null;
const press=()=>{pressAnim?.cancel();pressAnim=nextKey.animate([{transform:'scale(1)'},{transform:'scale(.9)'}],{duration:140,easing:'cubic-bezier(.3,.7,.4,1)',fill:'forwards'})};
const release=()=>{if(!pressAnim)return;pressAnim.cancel();pressAnim=null;
 nextKey.animate([{transform:'scale(.9)'},{transform:'scale(1.045)',offset:.45},{transform:'scale(.992)',offset:.75},{transform:'scale(1)'}],{duration:480,easing:'ease-out'})};
const glare=()=>{
 nextKey.animate([{boxShadow:'inset 0 0 0 0 rgba(255,255,255,0)'},{boxShadow:'inset 0 0 14px 2px rgba(255,255,255,.28)',offset:.25},{boxShadow:'inset 0 0 0 0 rgba(255,255,255,0)'}],{duration:600,easing:'ease-out'});
 if(!reduce.matches)glint.animate([{transform:'translateX(-120%)',opacity:1},{transform:'translateX(120%)',opacity:1,offset:.85},{transform:'translateX(120%)',opacity:0}],{duration:600,easing:'cubic-bezier(.25,.6,.35,1)'})};
nextKey.addEventListener('pointerdown',press);
for(const ev of ['pointerup','pointercancel','pointerleave'])nextKey.addEventListener(ev,release);
// the next lesson comes in as the next page of a strip (Marcos, 20 Dec: "push the board to the left and bring from the
// right the new board soon after we pop the pieces in"): the glare is seen, the board is pushed off to the left, the new
// one comes in from the right on a spring with its squares bare, and as it lands its pieces pop up into place, row by
// row from the top, right to left in a row (upr). One board, carried round: it leaves by one edge and comes back by the
// other holding the next lesson. A press while it moves does nothing.
const shell=board.parentElement;
// On eva01's felt the board alone slides (Marcos, 27 Dec: "Between puzzles the felp bg stays what changes is the puzzle"):
// the canvases it is drawn on are held where they are by the same slide the other way, off the same clock, and the scene
// moves the board over the cloth. It goes a little further off there, its far side being narrower through the lens. stop()
// is how such a slide is called off, both halves at once
const felt=()=>!!document.getElementById('dusk'),gone=d=>offTo(felt()?d*1.3:d);
const counter=t=>t==='none'?t:new DOMMatrix(t).inverse().toString();
function glide(frames,how){
 const a=shell.animate(frames,how),held=felt()?[...shell.querySelectorAll(':scope>.gl')].map(c=>c.animate(frames.map(f=>({...f,transform:counter(f.transform)})),how)):[];
 if(held.length)for(const x of [a,...held])x.startTime=document.timeline.currentTime;
 a.stop=()=>{for(const x of held)x.cancel();a.cancel()};return a;
}
let leaving=false,slid=null,trip=0;   // slid: the slide under way; trip: which change of board this is, so one called off never lands
// Going home calls off whatever was still on its way (Marcos, 26 Dec: "Sometimes tapping on menu after we finish a puzzle
// the main screen gets frozen"): the slide to the next board, a set's title page, the stars' card, a mate being shown.
// Left to finish, each landed on the main screen. Gives back where the board had slid to, for the flight to start from
function callOff(){
 trip++;clearTimeout(resultTimer);for(const t of [...warned.timers,...downT])clearTimeout(t);warned.timers=[];downT=[];
 const at=getComputedStyle(shell).transform;if(slid){slid.onfinish=null;slid.stop();slid=null}
 if(leaving){leaving=false;$('lesson').classList.remove('out');const el=$('setTitle');if(!el.hidden)setTimeout(()=>{if(!titled)el.hidden=true},300)}
 shell.classList.remove('bare','parked');for(const c of board.querySelectorAll('.pop'))c.classList.remove('pop');
 return at==='none'?null:at;
}
function leave(then,next=true,dir=1,wait=140,titled=false){
 const my=++trip;leaving=true;busy=true;selected=-1;render();$('lesson').classList.add('out');
 const land=()=>{leaving=false;$('lesson').classList.remove('out')};
 if(reduce.matches){setTimeout(()=>{if(my!==trip)return;if(titled){leaving=false;stage(then);titleIn();return}if(!next){then(land);return}land();then()},260);return}
 const out=slid=glide([{transform:'none'},{transform:gone(-dir)}],{duration:330,delay:wait,easing:'cubic-bezier(.5,0,.85,.3)',fill:'forwards'});
 out.onfinish=()=>{if(my!==trip)return;
  if(!next){then(()=>{out.stop();land()});return}
  if(titled){stage(then);out.stop();leaving=false;titleIn();return}
  shell.classList.add('bare');holdGather=true;then();holdGather=false;
  come(dir,land);out.stop();
 };
}
function come(dir,land){
 slid=glide([{transform:gone(dir)},{transform:'none'}],{duration:640,easing:'cubic-bezier(.22,1.12,.4,1)'});
 const my=trip;setTimeout(()=>{if(my!==trip)return;land();pop(dir)},340);
}
// a set's title page (Marcos, 22 Dec: "When we finish a set before the next puzzle have like a welcome screen of the next
// set in Title elegant text with a squiggly line and super brief explanation of what is about"): Next out of a set's last
// puzzle pushes the board off as ever, and before the new one comes in, the next set's number, name, squiggle and one line
// (about: levels.js, lessons.js) rise into the page one after another. The next puzzle is already set up, its board
// waiting bare off the right edge, so Begin (the Next key, its word changed) or a tap anywhere brings it straight in.
let titled=false;
const newSet=(to,from)=>to>from&&puzzles[to].chapter!==puzzles[from].chapter;
function stage(then){
 shell.classList.add('bare');holdGather=true;then();holdGather=false;
 shell.classList.add('parked');titled=true;rs.classList.add('titled');$('lesson').classList.add('out');
}
function titleText(){
 const n=puzzles[index].chapter,c=chapters[n],[no,h,,s]=$('setTitle').children;
 no.textContent=c.lessons?t('Lessons'):t('Set')+' '+String(n-S+1).padStart(2,'0');h.textContent=t(c.name);s.textContent=c.about?tt(c.about.en,c.about.es):'';
 h.style.setProperty('--n',Math.max(...h.textContent.split(' ').map(w=>w.length)));   // the longest word sets the size it fits at
}
function nextWord(w){
 const kl=nextKey.querySelector('.kl');kl.dataset.t=w;nextKey.setAttribute('aria-label',t(w==='Next'?'Next puzzle':w));
 if(reduce.matches){kl.textContent=t(w);return}
 kl.animate([{opacity:1},{opacity:0}],{duration:110}).onfinish=()=>{kl.textContent=t(w);kl.animate([{opacity:0},{opacity:1}],{duration:200})};
}
function titleIn(){
 titleText();const el=$('setTitle');el.hidden=false;el.classList.remove('out');
 $('bar').classList.add('open','title');nextWord('Begin');snd.eva();
}
function titleOff(){titled=false;rs.classList.remove('titled');$('bar').classList.remove('open','title');setTimeout(()=>{if(!titled)nextWord('Next')},reduce.matches?0:340)}
function begin(){
 if(!titled||leaving||rs.classList.contains('flying'))return;
 const el=$('setTitle'),my=++trip;leaving=true;titleOff();el.classList.add('out');
 const land=()=>{leaving=false;$('lesson').classList.remove('out')};
 setTimeout(()=>{if(my!==trip)return;el.hidden=true;
  if(reduce.matches){shell.classList.remove('parked');land();gather();return}
  come(1,land);shell.classList.remove('parked')},reduce.matches?0:300);
}
// home from a title page: there is no board on the screen to fly, so the page fades into the box, at the next puzzle's tile
function titleHome(){
 if(leaving)return;leaving=true;const home=$('home'),play=$('play'),el=$('setTitle'),d=reduce.matches?0:200;
 snd.fly();snd.setScene('home');snd.setSong(homeSong());arrive();shelf();el.classList.add('out');play.classList.add('out');rs.classList.add('swap');
 setTimeout(()=>{
  el.hidden=true;play.hidden=true;play.classList.remove('out');titleOff();shell.classList.remove('parked');$('lesson').classList.remove('out');
  home.classList.add('out');home.hidden=false;view='home';busy=false;leaving=false;
  pageOf(null);land();seat($('box').querySelector(`.tile:not(.bm)[data-l="${index}"]`));document.querySelector('.top').style.translate=`0 ${-home.scrollTop}px`;
  tally();rs.classList.remove('swap');requestAnimationFrame(()=>requestAnimationFrame(()=>home.classList.remove('out')));
 },d);
}
// and after the last of the full board's lessons (tall.js lessonNext), with the box under it, the title page comes up in
// the board's place
function titleFromHome(i){
 undock();snd.setScene('play');stage(()=>open(i));snd.setSong(song(),lastOne());rs.classList.add('swap');show('play');
 setTimeout(()=>{document.querySelector('.top').style.translate='';titleIn();rs.classList.remove('swap')},reduce.matches?0:220);
}
$('setTitle').onclick=()=>{if(!titled)return;snd.key('open');begin()};
// a lab's bench: a tap on the count, top right, goes to the next set's title page without playing the set out
if(lab())$('count').onclick=()=>{
 if(view!=='play'||busy||leaving||titled)return;const to=puzzles.findIndex((q,i)=>i>index&&q.chapter!==p.chapter);if(to>0&&to<shown())leave(()=>open(to),true,1,0,true)};
function pop(dir=1){
 shell.classList.remove('bare');snd.gather();
 const cs=[...board.children].map((c,i)=>[c,i]).filter(([c])=>c.querySelector('.figure')&&!c.classList.contains('wall'))
  .sort((x,y)=>(Math.floor(x[1]/p.n)-Math.floor(y[1]/p.n)||y[1]-x[1])*dir).map(([c])=>c);
 const my=trip;cs.forEach((c,k)=>{c.style.setProperty('--pd',Math.min(k,6)*55+'ms');c.classList.add('pop')});
 setTimeout(()=>{for(const c of cs)c.classList.remove('pop');if(my!==trip)return;busy=false;tally();settled()},Math.min(cs.length,7)*55+520);
}
$('next').onclick=()=>{if(leaving)return;glare();snd.key('open');if(titled){begin();return}if(lz&&index===lastDS){leave(toDuel,false);return}const to=(index+1)%shown();leave(()=>open(to),true,1,140,newSet(to,index))};
$('mark').onclick=()=>{const on=!saved.marks[sk(index)];setMark(index,on);haptic(on?[10,40,14]:12);snd.key(on?'on':'off')};
// back one move: yours and black's answer to it (Marcos, 17 Dec). In a lesson too (Marcos, 20 Dec: "How to should be
// able to go back"): the frame the move was played in comes back with it, its words and where its reset goes, and a
// scripted answer goes back with the move that called it; at a lesson's start, back is the slide's, as in the puzzles
$('undo').onclick=()=>{
 if(view==='play'&&failTo>=0){backFromFail();return}
 if(view!=='play'||busy||ending||!history.length||solved(state,p))return;
 // Auto off: black's answer goes back first, and black is to move again, so another can be tried
 const last=history[history.length-1];if(!auto&&!blackTurn&&!lz&&last.mid&&last.rep){
  if(gest)cancelDrag(false);history=[...history.slice(0,-1),{...last,rep:'',hand:false}];({state,took,gave}=last.mid);
  trail=null;blackTurn=true;selected=-1;taken='';lastAct=null;evaText='';clearTimeout(evaTimer);snd.undo();log.turn({n:count,undo:true,board:state});render();return}
 if(!lz){goTo(history.length-1);return}snd.undo();if(jam!==null){jam=null;lz.caught=false;clearTimeout(eatTimer)}
 const h=history.pop();state=h.state;count=h.count;took=h.took;gave=h.gave;selected=-1;crowned=false;if(lz)lz.good=Math.min(lz.good,history.length);
 if(lz&&h.lz){lz.k=h.lz.k;lz.snap=h.lz.snap;lz.looked=new Set();lz.done=false;say()}
 log.turn({n:count+1,undo:true,board:state});render();
};
// a change of language rewrites what is up now (lang.js)
addEventListener('rq-lang',()=>{if(p)setName();if(p)$('label').textContent=title(index);say();tally();if(titled)titleText();else if($('bar').classList.contains('open'))showResult()});
paintWords();
// the screen turned (flip.js): a piece in hand goes back to its square, unplayed, a slide or a flight on its way is over,
// and what was measured is measured again. The box holds the boards it was showing: the tile nearest the middle of the
// screen stays the nearest (zero jerks), and a box at its top stays there
{const home=$('home');let mid=null,soon=0;
 const mark=()=>{mid=null;if(view!=='home'||home.scrollTop<40)return;const h=home.getBoundingClientRect(),y=h.top+h.height/2;let d=1e9;
  for(const e of $('box').querySelectorAll('.tile,.chap')){if(!e.offsetParent||e.closest('.closed'))continue;const r=e.getBoundingClientRect(),q=Math.abs(r.top+r.height/2-y);if(q<d){d=q;mid=e}}};
 home.addEventListener('scroll',()=>{clearTimeout(soon);soon=setTimeout(mark,90)},{passive:true});
 onFlip(()=>{clearTimeout(soon);if(gest){const held=gest.dragging;cancelDrag(false);if(held){selected=-1;render()}}for(const r of [...rides]){rides.delete(r);endRide(r);r.done?.(r)}flight?.();if(slid?.playState==='running')slid.finish()},
  ()=>{moveRow.lay();
   if($('bar').classList.contains('open')&&parseFloat($('result').style.height)>0){const H=$('result').firstElementChild.offsetHeight;$('result').style.height=H+'px';rs.style.setProperty('--lift','0px');makeRoom(H,$('result').offsetHeight)}
   if(view!=='home'||rs.classList.contains('flying'))return;
   if(mid?.isConnected&&mid.offsetParent){const h=home.getBoundingClientRect(),r=mid.getBoundingClientRect();home.scrollTop+=r.top+r.height/2-h.top-h.height/2;clearTimeout(soon)}});
}
// in a lab, what goes wrong is shown on the screen, a line above the bar, so a phone's failure can be read off it
// (Marcos, 20 Dec, on an iPhone: "Rulebook still doesn't open"): uncaught errors, refused promises and warnings
if(lab()){
 const line=Object.assign(document.createElement('div'),{className:'lab-err'});rs.append(line);let hide=0;
 const say=(...a)=>{line.textContent=a.map(x=>x?.stack?.split('\n').slice(0,2).join(' ')||x?.message||String(x)).join(' ').slice(0,300);line.classList.add('on');clearTimeout(hide);hide=setTimeout(()=>line.classList.remove('on'),12000)};
 addEventListener('error',e=>say(e.error||e.message));addEventListener('unhandledrejection',e=>say(e.reason));
 const w=console.warn.bind(console);console.warn=(...a)=>{w(...a);say(...a)};
}
// on eva04's cover a puzzle already solved gives its place to the next one still to solve
if(cover)while(saved.best[sk(index)]&&index+1<shown())index++;
open(index);
// the game opens on the box, at its top, the most recent set under the title (Marcos, 20 Dec: "Game now starts on main";
// 22 Dec: "Main always have in the top row the most recent one"). A lab opening on its own start (RQ_START) goes straight
// to that puzzle
if(window.RQ_START==null){
 $('play').hidden=true;$('home').hidden=false;view='home';arrive(lastWon()?.ch??S);shelf();land();tally();snd.setScene('home');snd.setSong(homeSong());
}
// ahead of the taps (Marcos, 20 Dec: "Remember loading should preload expected taps, rulebook, red chess, next
// puzzle"): once the box stands, and again after each puzzle opens, the puzzles likeliest to be tapped next (the one
// left open, the one after it, the newest the box reaches) have their trays' pictures and
// the pieces' shadows fetched and decoded in idle moments, and scene3d.js their trays' renders (rq-likely). Only the
// last few are held, so a long session keeps no more pictures than a puzzle needs.
{const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:1500}):setTimeout(f,120);let pics=[],soon=0;
 const likely=()=>{const out=[];for(const i of [index,index+1,reach()-1])if(i>=0&&i<shown()&&!out.includes(i))out.push(i);return out};
 const ahead=()=>idle(()=>{
  const th=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light',trays=[...new Set(likely().map(i=>trayKey(puzzles[i])))];
  document.dispatchEvent(new CustomEvent('rq-likely',{detail:{trays}}));
  const srcs=[...trays.map(k=>`board/${th}-${k}.webp`),`blocks/${th}.webp`,`stars/${th}.webp`,`shadows/block-${th}.webp`,...['p','r','n','b','red-q','black-p','black-r','black-n','black-b','black-q'].map(k=>`shadows/${k}.webp`)];
  pics=srcs.map(s=>{const im=new Image();im.decoding='async';im.src=s;im.decode?.().catch(()=>{});return im});
 });
 const later=()=>{clearTimeout(soon);soon=setTimeout(ahead,1500)};
 document.addEventListener('tray',()=>{if(window.__rqIn)later()});
 if(window.__rqIn)later();else document.addEventListener('rq-reveal',later,{once:true});
 void pics;}
