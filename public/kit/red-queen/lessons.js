// How to play, in two sets before Kinder (Marcos, 20 Dec: "How to play should focus on chess, let's have a red knight so
// the player has to L his way to the red square. Teach how to castle, similar chess lessons as the book, teach the red
// queen lessons later ... So it's a how to chess and how to red queen"). As the book does it (Bobby Fischer Teaches
// Chess): one small idea a frame, you play it, you're told, the next frame. Each lesson is a puzzle's board (the same
// tray, the same rules, engine.js) and a run of frames, each a line of text under the label:
//   say   what the card says, English and Spanish
//   want  (board, {selected, looked}) → true once the frame is done; the last frame ends at the win and needs none
//   only  the moves allowed while the frame is up: a list of [from, to], or (board, from, to) → true; any other is
//         refused with `no`
//   safe  your hero may not land on a square a black piece watches (refused in the card's words)
//   black a scripted answer [from, to], played after your move in this frame (black never moves in a lesson otherwise)
//   set   a board to set up as the frame starts
// line is a winning run through the frames, par long, and also any other runs that must win as well, where a frame
// leaves a choice (scripts/red-queen/puzzles/lessons-check.mjs plays every lesson through them and checks each only
// and black move against the engine). Squares: 0–15 the 4×4, a5 at 0; the ledge 16–19, a1 at 16.
// A lesson may name its tray (tray, the pockets open on the ledge, then the red square's: board/light-<tray>.webp) when
// its ledge holds more than the hero's pocket, and its files (files, 'efgh' for castling on the king's side).
import {apply,attacked,castleWhy,solved} from './engine.js';
import {chessLessons} from './chess-lessons.js';
import {pseudo,attackedBy,isWhite,VAL} from './chess.js';

// what is kept for a lesson is keyed by its own name, never its place (game.js): the chess set's C0…, and the Red Queen
// lessons keep the L keys they had as How to play's ten, so a lesson learnt then is still learnt
export const sets=[
 {name:'How to chess',es:'Cómo se juega al ajedrez',about:{en:'How each piece moves, takes and mates.',es:'Cómo mueve, come y da mate cada pieza.'},
  end:{en:'That’s chess. Now Red Queen: the same board, a new hero.',es:'Eso es ajedrez. Ahora Red Queen: el mismo tablero, otro héroe.'}},
 {name:'How to Red Queen',es:'Cómo se juega Red Queen',about:{en:'Crown your pawn, then bring the red queen home.',es:'Coroná tu peón y llevá la reina roja a casa.'},
  end:{en:'That’s the game. Puzzle 001 is next.',es:'Así se juega. Sigue el problema 001.'}},
];

const crowned=b=>b.includes('@');

// Squares by name, as the rulebook writes them (a5 at 0, the ledge a1 to d1 at 16 to 19; e to h for castling's side)
const ix=s=>(5-+s[1])*4+'abcdefgh'.indexOf(s[0])%4;
const pos=(men,shut='')=>{const b=Array(20).fill('.');for(const [s,t] of Object.entries(men))b[ix(s)]=t;for(const s of shut.split(' ').filter(Boolean))b[ix(s)]='_';return b.join('')};
const mv=s=>s.split(' ').map(m=>m.split('-').map(ix));
const L=(en,es)=>({en,es});
// a wrong answer's words, by the piece that tried it (Bobby's wrong-answer pages: why it fails, never the answer)
const by=(m,d)=>(b,f,t)=>{const v=m[b[f]]??d;return typeof v==='function'?v(b,f,t):v};
const heroAt=b=>Math.max(b.indexOf('*'),b.indexOf('@'));
const base={n:4,rows:5,hero:'P',forward:[0,-1]};
// the move keeps the hero out of every black piece's reach
const keeps=p=>(b,f,t)=>{const a=apply(b,f,t,p),h=heroAt(a);return h>=0&&!attacked(a,p,h)};
const unwatched=(p,s)=>(b,f,t)=>!attacked(apply(b,f,t,p),p,ix(s));
const T01='c1 d1', T02='b1 d1', TK='a1 b1 c1 d1';
const home=L('Crown and home, never onto a watched square.','Coroná y a casa, sin pisar una casilla vigilada.');
const first=(s,es)=>L(`The ${s} still watches your pawn’s way. Deal with it first.`,`${es} sigue vigilando el camino de tu peón. Primero ocupate de eso.`);


// How to Red Queen, twenty boards on this tray (the four of Red Chess follow on the tall one, duel-lessons.js): only
// what this game adds to chess or changes in it (Marcos, 21 Dec: "How to red queen teaches the things we do that mixed
// up the game like the 01 puzzle of pawn gets there and then the goal of red square"). The pawn is the hero; it crowns
// into the red queen, who wins on the red square. First boards where black stands and takes only what you leave it,
// your pawn on a watched square or a loose piece (eats); then turns (L7, black answers every move); then boards where
// black answers every move as it does in the puzzles (react). Chess itself is How to chess's (chess-lessons.js).
// Keys are the lessons' own, from How to play's first sets, so a lesson learnt then is still learnt.
const redQueen=[
 {...base,key:'H0',name:'The pawn',es:'El peón',crown:true,goal:17,start:'................*.__',par:5,worth:0,
  line:[[16,8],[8,4],[4,0],[0,5],[5,17]],also:[[[16,12],[12,8],[8,4],[4,0],[0,5],[5,17]]],
  frames:[
   {say:{en:'Your hero is a pawn, in its pocket on the ledge. Tap it.',es:'Tu héroe es un peón, en su hueco del borde. Tocalo.'},
    want:(b,c)=>c.selected===16,only:[],no:{en:'Tap the pawn first.',es:'Primero tocá el peón.'}},
   {say:{en:'A pawn steps straight ahead, one square; from where it starts it may step two. Push it up.',es:'El peón avanza derecho, de a una casilla; desde donde arranca puede avanzar dos. Subilo.'},
    want:b=>b[16]!=='*',only:[[16,12],[16,8]],no:{en:'Straight up, one square or two.',es:'Derecho hacia arriba, una casilla o dos.'}},
   {say:{en:'On the far row a pawn promotes: it becomes a queen. Walk it there.',es:'En la última fila el peón corona: se vuelve reina. Llevalo hasta ahí.'},
    want:crowned},
   {say:{en:'Here she is the red queen, and she wins by coming home to the red square. Bring her.',es:'Acá es la reina roja, y gana volviendo a casa, a la casilla roja. Traela.'}},
  ]},
 {...base,key:'L0',name:'The red queen',es:'La reina roja',goal:17,start:'.....#...#...#..*.__',par:5,worth:0,
  line:[[16,8],[8,4],[4,0],[0,12],[12,17]],
  frames:[
   {say:{en:'Here the pawn crowns into the red queen, who wins on the red square. Nothing stands on a stone; a knight jumps it. Crown.',es:'Acá el peón corona en la reina roja, que gana en la casilla roja. En una piedra no se para nada; solo el caballo la salta. Coroná tu peón.'},
    want:crowned},
   {say:{en:'The b-file is shut. Find another way home.',es:'La columna b está cerrada. Buscá otro camino a casa.'}},
  ]},
 // the rook's board (Marcos, 20 Dec: "two bishops so that way the pawn will die regardless of the opening and let's
 // position the rook in a way that he has to move two times to eat either (so the player knows he has to move in an L
 // the rook doesn't do diagonals)"): c5 watches a3, d5 watches a2, so one step or two the pawn is taken; the rook on b2
 // reaches neither in one move, and the bishops' watch shows on its own as the board settles (warn)
 {...base,key:'H1',name:'Watched',es:'Vigiladas',goal:ix('c1'),warn:true,start:pos({b2:'R',c5:'b',d5:'b',a1:'*'},T02),par:8,worth:11,
  line:mv('b2-b5 b5-c5 c5-d5 a1-a3 a3-a4 a4-a5 a5-c3 c3-c1'),
  frames:[
   {say:L('Red squares are watched. Both bishops watch your pawn’s way. Your rook goes straight, never diagonally: how does it reach one?','Las casillas rojas están vigiladas. Los dos alfiles vigilan el camino de tu peón. Tu torre va derecho, nunca en diagonal: ¿cómo llega a uno?'),
    want:b=>(b.match(/b/g)||[]).length<2,only:(b,f)=>b[f]==='R',
    no:L('a2 and a3 are both watched: one step or two, your pawn is taken.','a2 y a3 están vigiladas: avance una o dos, se comen a tu peón.')},
   {say:L('One bishop left. A rook goes as far as its way is clear: take it.','Queda un alfil. La torre llega tan lejos como su camino esté libre: comételo.'),
    want:b=>!b.includes('b'),only:(b,f)=>b[f]==='R',no:first('bishop','El alfil')},
   {say:L('The lane is clear. Crown and bring her home to c1.','El camino quedó libre. Coroná y traela a casa, a c1.'),safe:true},
  ]},
 {...base,key:'H10',name:'One or two',es:'Una o dos',goal:ix('b1'),start:pos({d5:'b',a1:'*'},T01),par:5,worth:0,
  line:mv('a1-a3 a3-a4 a4-a5 a5-b5 b5-b1'),
  frames:[
   {say:L('One square or two? The black bishop watches a square on your pawn’s way.','¿Una casilla o dos? El alfil negro vigila una casilla en el camino de tu peón.'),
    want:b=>b[16]!=='*',safe:true},
   {say:home,safe:true},
  ]},
 {...base,key:'R1',name:'Taken square',es:'Casilla tomada',goal:ix('b1'),start:pos({b1:'r',a1:'*'},T01),par:5,worth:5,
  line:mv('a1-a3 a3-a4 a4-a5 a5-a2 a2-b1'),
  frames:[
   {say:L('A black rook sits on the red square. Win it back, never onto a watched square.','Una torre negra ocupa la casilla roja. Recuperala, sin pisar una casilla vigilada.'),safe:true},
  ]},
 {...base,key:'H9',name:'Stuck',es:'Trabado',goal:ix('b1'),start:pos({a2:'#',b2:'b',d2:'R',a1:'*'},T01),par:5,worth:8,
  line:mv('a1-b2 b2-b3 b3-b4 b4-b5 b5-b1'),
  frames:[
   {say:L('A stone again. Get your pawn moving.','Otra vez una piedra. Poné en marcha a tu peón.'),
    want:b=>!b.includes('b'),only:mv('a1-b2'),
    no:by({R:(b,f,t)=>t===ix('b2')?L('Take it with the rook and your pawn is stuck: a stone ahead and nothing left to take.','Si lo comés con la torre, tu peón queda trabado: piedra adelante y nada para comer.'):L('Your pawn still has nowhere to go.','Tu peón sigue sin adónde ir.')})},
   {say:L('Up the b-file, crown, and home.','Subí por la columna b, coroná, y a casa.')},
  ],
  // the bishop gone and the pawn still home: the rook took it, and nothing will ever move the pawn (game.js jammed)
  jam:{when:b=>!b.includes('b')&&b[ix('a1')]==='*',say:L('The rook took what your pawn needed: a stone ahead, and nothing left for it to take.','La torre se comió lo que tu peón necesitaba: una piedra adelante, y nada más para comer.')}},
 {...base,key:'R0',name:'Over the stones',es:'Sobre las piedras',goal:ix('b1'),start:pos({c3:'#',d4:'r',b2:'B',c2:'N',a1:'*'},T01),par:6,worth:11,
  line:mv('c2-d4 a1-a3 a3-a4 a4-a5 a5-a2 a2-b1'),
  frames:[
   {say:L('The black rook watches a4. Stones stand in every piece’s way but one. Deal with the rook.','La torre negra vigila a4. Las piedras le cierran el paso a todas las piezas menos a una. Ocupate de la torre.'),
    want:b=>!attacked(b,base,ix('a4')),only:(b,f,t)=>b[f]==='N'&&unwatched(base,'a4')(b,f,t),
    no:by({B:L('The stone on c3 stands in the bishop’s way.','La piedra de c3 le cierra el paso al alfil.'),N:L('The rook still watches a4.','La torre sigue vigilando a4.')},first('rook','La torre'))},
   {say:home,safe:true},
  ]},
 {...base,key:'H14',name:'Where to crown',es:'Dónde coronar',goal:ix('c1'),tray:'02',start:pos({b4:'*',c5:'r'},T02),par:2,worth:5,
  line:mv('b4-c5 c5-c1'),
  frames:[
   {say:L('Your pawn can crown two ways. Crown where the red queen gets home in one move.','Tu peón puede coronar de dos maneras. Coroná donde la reina roja llegue a casa en una jugada.'),
    want:crowned,only:(b,f,t)=>t===ix('c5'),no:L('From b5 she needs two moves home. Look down the files.','Desde b5 necesita dos jugadas para volver. Mirá las columnas.')},
   {say:L('Home.','A casa.')},
  ]},
 {...base,key:'H18',name:'Her way home',es:'Su camino a casa',goal:ix('c1'),tray:'02',start:pos({a5:'@',c4:'#',d4:'b'},T02),par:2,worth:0,
  line:mv('a5-a3 a3-c1'),
  frames:[
   {say:L('Your red queen is crowned. Bring her home in two moves, never onto a watched square.','Tu reina roja ya coronó. Traela a casa en dos jugadas, sin pisar una casilla vigilada.'),safe:true},
  ]},
 {...base,key:'L8',name:'Rising stones',es:'Piedras que suben',goal:17,start:'................*.__',rise:[[8,3]],par:5,worth:0,
  line:[[16,8],[8,4],[4,0],[0,5],[5,17]],
  frames:[
   {say:{en:'The cracked square on a3 rises into a stone as your third move lands. Don’t be on it. Crown your pawn.',es:'La casilla rajada de a3 sube como piedra al caer tu tercera jugada. No estés encima. Coroná tu peón.'},
    want:crowned},
   {say:{en:'The stone shut the a-file. Go home by b4 and the b-file.',es:'La piedra cerró la columna a. Volvé por b4 y la columna b.'}},
  ]},
 {...base,key:'R2',name:'Crushed',es:'Aplastada',goal:ix('b1'),start:pos({b4:'r',d2:'N',a1:'*'},T01),rise:[[ix('b4'),2]],par:6,worth:8,
  line:mv('a1-a3 d2-c4 a3-a4 a4-a5 a5-a2 a2-b1'),also:[mv('a1-a2 a2-a3 a3-a4 a4-a5 a5-a2 a2-b1')],
  frames:[
   {say:L('A black rook watches a4. The crack under it rises as your second move lands, and a rising stone throws off whatever stands on it, black too.','Una torre negra vigila a4. La rajadura debajo sube al caer tu segunda jugada, y la piedra que sube tira lo que haya encima, también las negras.'),
    want:b=>b[ix('b4')]==='#',safe:true},
   {say:L('Gone. Crown and home.','Se fue. Coroná y a casa.'),safe:true},
  ]},
 {...base,key:'R3',name:'Wait',es:'Esperá',goal:ix('b1'),start:pos({c4:'b',d3:'r',d2:'N',a1:'*'},T01),rise:[[ix('c3'),1]],par:6,worth:6,
  line:mv('d2-c4 a1-a3 a3-a4 a4-a5 a5-b4 b4-b1'),
  frames:[
   {say:L('Your pawn can’t move safely yet. The crack on c3 rises as your first move lands. Make that move count.','Tu peón todavía no puede moverse seguro. La rajadura de c3 sube al caer tu primera jugada. Que esa jugada valga.'),
    want:b=>b[ix('c3')]==='#',safe:true},
   {say:L('The stone stands between the rook and a3: stones block black’s sight too. Crown and home.','La piedra quedó entre la torre y a3: las piedras también le tapan la vista a las negras. Coroná y a casa.'),safe:true},
  ]},
 {...base,key:'L7',name:'Black thinks',es:'Las negras piensan',goal:17,start:'n......R........*.__',par:6,worth:8,
  line:[[16,8],[7,6],[8,4],[4,0],[0,5],[5,17]],also:[mv('a1-a3 a3-a4 d4-c4 a4-a5 a5-b4 b4-b1')],
  frames:[
   {say:L('In the puzzles black answers every move by itself, as a chess player would, and goes after your pawn. Push it two squares and watch.','En los problemas las negras responden cada jugada solas, como un ajedrecista, y van por tu peón. Subilo dos casillas y mirá.'),
    want:b=>b[6]==='n',only:[[16,8]],no:L('Two squares, straight up.','Dos casillas, derecho.'),black:[0,6]},
   {say:L('The knight jumped in to attack your pawn. What now?','El caballo saltó a atacar a tu peón. ¿Y ahora?'),
    want:b=>heroAt(b)>=0&&!attacked(b,base,heroAt(b)),only:keeps(base),no:L('Then the knight takes your pawn.','Entonces el caballo se come a tu peón.')},
   {say:L('Safe. Now win.','A salvo. Ahora ganá.'),safe:true},
  ]},
 // the crimson king of the Grandmaster puzzles and Bobby's set: black's king with the red square under him. He is a chess
 // king (Marcos, 22 Dec: "checkmating the king makes you win ... At its core, red queen is a chess game"): never taken,
 // only mated; these two once taught taking him
 {...base,key:'K0',react:true,name:'The crimson king',es:'El rey carmesí',goal:-1,king:true,start:'k......Q*.......____',par:1,worth:9,
  line:[[7,5]],
  frames:[
   {say:{en:'Some puzzles have a black king, the crimson king, and the red square stands under him. Tap him.',es:'Algunos problemas tienen un rey negro, el rey carmesí, y la casilla roja está debajo de él. Tocalo.'},
    want:(b,c)=>c.looked.has(0),only:[],no:{en:'Tap the crimson king first.',es:'Primero tocá el rey carmesí.'}},
   {say:{en:'He is a chess king: he is never taken, and he never steps where you watch. Checkmate him: check him with every square round him watched. Your queen does it in one.',es:'Es un rey de ajedrez: nunca se lo comen y nunca pisa donde vigilás. Dale mate: jaque con todas las casillas a su alrededor vigiladas. Tu reina lo hace en una.'},
    only:[[7,5]],no:{en:'Not mate, so he moves on. Look for the check that leaves him no square, or go Back.',es:'No fue mate, y él se mueve. Buscá el jaque que no le deje ninguna casilla, o volvé Atrás.'}},
  ]},
 {...base,key:'R8',react:true,name:'Now',es:'Ya',goal:-1,king:true,start:'k..N..*..R......____',par:1,worth:8,
  line:[[9,8]],
  frames:[
   {say:L('The crimson king again. Checkmate him now: one move does it.','Otra vez el rey carmesí. Dale mate ya: una jugada alcanza.'),
    only:[[9,8]],
    no:L('He got away. Look for the check that leaves him no square, or go Back.','Se escapó. Buscá el jaque que no le deje ninguna casilla, o volvé Atrás.')},
  ]},
 // black answers this one (Marcos, 20 Dec: "If queen takes first the knight eats her, but she has to be in a position that
 // if pawn takes which is what we want, the rook taking the queen will put him diagonal to the pawn, so pawn has to take
 // again"): the queen stands where the rook takes her and lands on the pawn's next capture; she can reach the knight, as
 // any square the pawn could take back on touches the knight's, but then the pawn has nothing to take round the stone
 {...base,key:'H4',name:'The trade',es:'El cambio',react:true,goal:ix('c1'),start:'..........Qr#n..*_._',par:5,worth:8,
  dead:b=>b[ix('d3')]==='n'?L('The knight guarded d3: it took your queen, and left your pawn nothing to take round the stone. Back undoes it, Retry starts over.','El caballo cuidaba d3: se comió tu reina, y tu peón se quedó sin nada que comer para rodear la piedra. Atrás lo deshace, Reintentar empieza de nuevo.')
   :b[ix('a1')]==='*'&&b[ix('b2')]!=='n'?L('Your pawn needed the knight to take, to get round the stone. Back undoes it, Retry starts over.','Tu peón necesitaba comerse el caballo para rodear la piedra. Atrás lo deshace, Reintentar empieza de nuevo.'):null,
  line:mv('a1-b2 b2-c3 c3-c4 c4-c5 c5-c1'),
  frames:[
   {say:L('Black answers every move here. A stone blocks your pawn, yet it has a move. Find it.','Acá el negro responde cada jugada. Una piedra tapa a tu peón, pero tiene una jugada. Encontrala.'),
    want:b=>b[ix('b2')]==='*',only:mv('a1-b2')},
   {say:L('The rook took your queen and stands where your pawn can take it. Take it, or it roams free.','La torre se comió tu reina y quedó donde tu peón la puede comer. Cometela, o queda suelta.'),
    want:b=>!b.includes('r'),only:mv('b2-c3')},
   {say:L('Up the c-file, crown, and home to c1.','Subí por la columna c, coroná, y a casa en c1.'),safe:true},
  ]},
 {...base,key:'R4',react:true,name:'Past the crack',es:'Pasá la rajadura',goal:ix('b1'),start:pos({a1:'*'},T01),rise:[[ix('a2'),1]],par:5,worth:0,
  line:mv('a1-a3 a3-a4 a4-a5 a5-b4 b4-b1'),
  frames:[
   {say:L('The crack on a2 rises as your first move lands. Get past it.','La rajadura de a2 sube al caer tu primera jugada. Pasala.'),want:b=>b[16]!=='*'},
   {say:L('Past. Crown and home.','Pasaste. Coroná y a casa.')},
  ]},
 {...base,key:'R5',react:true,name:'Two pawns',es:'Dos peones',goal:ix('b1'),tray:'021',start:pos({a1:'*',c1:'*',a3:'#'},'d1'),par:5,worth:1,
  line:mv('c1-c3 c3-c4 c4-c5 c5-c2 c2-b1'),
  frames:[
   {say:L('Two pawns, one red square: one red queen home wins.','Dos peones, una casilla roja: con una reina roja en casa ganás.')},
  ]},
 {...base,key:'R6',react:true,name:'Three pawns',es:'Tres peones',goal:ix('b1'),tray:'0231',start:pos({a1:'*',c1:'*',d1:'*',a2:'#',c3:'#'}),par:5,worth:2,
  line:mv('d1-d3 d3-d4 d4-d5 d5-b3 b3-b1'),
  frames:[
   {say:L('Three pawns. Win in five moves.','Tres peones. Ganá en cinco jugadas.')},
  ]},
 {...base,key:'L9',react:true,name:'Stars',es:'Estrellas',goal:17,start:'.......r.......R*.__',par:6,worth:10,
  line:[[15,7],[16,8],[8,4],[4,0],[0,5],[5,17]],
  frames:[
   {say:L('Stars weigh what you take and keep (pawn 1, knight and bishop 3, rook 5, queen 9) and your moves. Three: take all in six.','Las estrellas pesan lo que comés y guardás (peón 1, caballo y alfil 3, torre 5, reina 9) y tus jugadas. Tres: comé todo en seis.')},
  ]},
];


// what black takes on its own in a board where it stands (How to Red Queen's first boards): a piece of yours left where
// one of its pieces takes it for more than it gives back, as a chess player would (Marcos, 21 Dec: "first puzzles have
// passive blacks that react only if they can eat"); your pawn on a watched square is taken by game.js punish. The best
// gain, ties to the bigger piece; null when nothing is worth taking. A red queen takes back as a queen does.
export function eats(b,p){
 let best=null,bv=0;
 for(let f=0;f<b.length;f++){
  const t=b[f];if(!/^[nbrqkp]$/.test(t))continue;
  for(const to of pseudo(b,p,f)){
   const v=b[to];if(!isWhite(v))continue;
   const nb=b.slice(0,to)+t+b.slice(to+1),after=(nb.slice(0,f)+'.'+nb.slice(f+1)).replace('@','Q');
   const g=VAL[v]-(attackedBy(after,p,to,'w')?VAL[t.toUpperCase()]||0:0);
   if(g>bv||g===bv&&best&&VAL[v]>VAL[b[best.to]]){bv=g;best={b:nb.slice(0,f)+'.'+nb.slice(f+1),from:f,to,took:v}}
  }
 }
 return best;
}
export const lessons=[
 ...chessLessons.map(q=>({...q,set:0})),
 ...redQueen.map(q=>({...q,set:1})),
];

// the frame's word on a move: null when it may be played, else what the card says instead
const watched={en:'Not there: a black piece watches that square.',es:'Ahí no: una pieza negra vigila esa casilla.'};
export function refusal(f,b,p,from,to){
 const ok=!f.only||(typeof f.only==='function'?f.only(b,from,to):f.only.some(([a,c])=>a===from&&c===to));
 if(!ok)return (typeof f.no==='function'?f.no(b,from,to):f.no)||{en:'Not that move, not yet.',es:'Esa jugada no, todavía no.'};
 // a safe frame keeps the hero, pawn or red queen, off every watched square, but for the move that wins
 if(f.safe&&(b[from]==='*'||b[from]==='@')){const a=apply(b,from,to,p);if(!solved(a,p)&&attacked(a,p,to))return watched}
 return null;
}
// why the king can't go there, for the card: a castle the rules refuse, or a step onto a watched square
export const CASTLE={
 moved:{en:'The king and the rook must not have moved.',es:'El rey y la torre no tienen que haberse movido.'},
 between:{en:'Nothing may stand between the king and the rook.',es:'Entre el rey y la torre no puede haber nada.'},
 check:{en:'The king may not castle in check.',es:'El rey no puede enrocar en jaque.'},
 through:{en:'The king may not cross a watched square.',es:'El rey no puede cruzar una casilla vigilada.'},
 onto:{en:'The king may not land on a watched square.',es:'El rey no puede caer en una casilla vigilada.'},
};
export function kingNo(b,p,from,to){
 if(b[from]!=='K')return null;
 const why=castleWhy(b,p,from,to);if(why)return CASTLE[why];
 const n=p.n,dx=Math.abs(from%n-to%n),dy=Math.abs(((from/n)|0)-((to/n)|0));
 if(Math.max(dx,dy)===1&&attacked(b.slice(0,from)+'.'+b.slice(from+1),p,to))return {en:'The king never steps onto a watched square.',es:'El rey nunca pisa una casilla vigilada.'};
 return null;
}
