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
import {apply,attacked,castleWhy} from './engine.js';

// what is kept for a lesson is keyed by its own name, never its place (game.js): the chess set's C0…, and the Red Queen
// lessons keep the L keys they had as How to play's ten, so a lesson learnt then is still learnt
export const sets=[
 {name:'How to chess',es:'Cómo se juega al ajedrez',
  end:{en:'That’s chess. Now Red Queen: the same board, a new hero.',es:'Eso es ajedrez. Ahora Red Queen: el mismo tablero, otro héroe.'}},
 {name:'How to Red Queen',es:'Cómo se juega Red Queen',
  end:{en:'That’s the game. Puzzle 001 is next.',es:'Así se juega. Sigue el problema 001.'}},
];

const hero=(b,f)=>b[f]==='*', from=sq=>(b,f)=>f===sq;
const crowned=b=>b.includes('@');
const off=(b,t,file)=>![0,1,2,3,4].some(r=>b[r*4+file]===t);
const homeSay={en:'L by L, take it to the red square.',es:'De L en L, llevalo a la casilla roja.'};

// How to chess: your hero is a red knight (hero 'N'), and wins standing on the red square. No crowning in this set.
const knight={n:4,rows:5,hero:'N',forward:[0,-1]};
const chess=[
 {...knight,name:'The knight',es:'El caballo',goal:17,start:'................*.__',par:3,worth:0,
  line:[[16,9],[9,15],[15,17]],also:[[[16,14],[14,8],[8,17]]],
  frames:[
   {say:{en:'This is your red knight. Tap it.',es:'Este es tu caballo rojo. Tocalo.'},
    want:(b,c)=>c.selected===16,only:[],no:{en:'Tap the red knight first.',es:'Primero tocá el caballo rojo.'}},
   {say:{en:'A knight moves in an L: two squares straight, then one to the side. Jump to a lit square.',es:'El caballo se mueve en L: dos casillas derecho y una de costado. Saltá a una casilla marcada.'},
    want:b=>b[16]!=='*'},
   {say:homeSay},
  ]},
 {...knight,name:'The rook',es:'La torre',goal:18,start:'.........R......*_._',par:3,worth:5,
  line:[[9,11],[16,9],[9,18]],
  frames:[
   {say:{en:'Your rook stands on b3, just where the knight wants to land. A rook moves straight, any distance, while the way is clear. Move it.',es:'Tu torre está en b3, justo donde quiere caer el caballo. La torre va derecho, tan lejos como quiera mientras el camino esté libre. Movela.'},
    want:b=>b[9]!=='R',only:from(9),no:{en:'Move the rook first.',es:'Primero mové la torre.'}},
   {say:{en:'Now the knight: b3, then the red square.',es:'Ahora el caballo: b3, y a la casilla roja.'},
    only:hero,no:{en:'Now the knight.',es:'Ahora el caballo.'}},
  ]},
 {...knight,name:'The bishop',es:'El alfil',goal:16,start:'....B.........r..*__',par:4,worth:8,
  line:[[4,14],[17,15],[15,9],[9,16]],
  frames:[
   {say:{en:'A bishop moves on the diagonals. It takes a black piece by landing on its square, and the piece leaves the board. Take the black rook.',es:'El alfil va por las diagonales. Come una pieza negra cayendo en su casilla, y la pieza sale del tablero. Comete la torre negra.'},
    want:b=>!b.includes('r'),only:[[4,14]],no:{en:'Take the rook with the bishop.',es:'Comete la torre con el alfil.'}},
   {say:{en:'Every piece takes that way. Now hop home to a1.',es:'Todas las piezas comen así. Ahora saltá a casa, a a1.'},
    only:hero,no:{en:'Now the knight.',es:'Ahora el caballo.'}},
  ]},
 {...knight,name:'Black watches',es:'Las negras vigilan',goal:17,start:'......b.........*.__',par:3,worth:0,
  line:[[16,14],[14,8],[8,17]],
  frames:[
   {say:{en:'Black pieces watch the squares they could take on. Tap the black bishop to see what it watches.',es:'Las piezas negras vigilan las casillas donde podrían comer. Tocá el alfil negro para ver qué vigila.'},
    want:(b,c)=>c.looked.has(6),only:[],no:{en:'Tap the black bishop first.',es:'Primero tocá el alfil negro.'}},
   {say:{en:'It watches b3: a knight landing there would be taken. Never land on a watched square. Go around.',es:'Vigila b3: un caballo que caiga ahí sería comido. Nunca caigas en una casilla vigilada. Dá la vuelta.'},
    safe:true},
  ]},
 {...knight,name:'The queen',es:'La reina',goal:17,start:'Q.........r.....*.__',par:4,worth:14,
  line:[[0,10],[16,9],[9,15],[15,17]],
  frames:[
   {say:{en:'The queen moves as a rook and a bishop together: straight or diagonal, any distance. The black rook watches your way. Take it.',es:'La reina se mueve como torre y alfil juntos: derecho o en diagonal, tan lejos como quiera. La torre negra vigila tu camino. Cometela.'},
    want:b=>!b.includes('r'),only:[[0,10]],no:{en:'Take the rook with the queen, on the diagonal.',es:'Comete la torre con la reina, en diagonal.'}},
   {say:homeSay,only:hero,safe:true,no:{en:'Now the knight.',es:'Ahora el caballo.'}},
  ]},
 {...knight,name:'The king',es:'El rey',goal:18,start:'.......r.K......*_._',par:3,worth:0,
  line:[[9,8],[16,9],[9,18]],
  frames:[
   {say:{en:'This is your king, the piece chess is played for. He steps one square, any way. Tap him.',es:'Este es tu rey, la pieza por la que se juega al ajedrez. Da un paso, para cualquier lado. Tocalo.'},
    want:(b,c)=>c.selected===9,only:[],no:{en:'Tap the king first.',es:'Primero tocá el rey.'}},
   {say:{en:'He never steps onto a watched square, and the black rook watches the 4th rank. Step him off b3.',es:'Nunca pisa una casilla vigilada, y la torre negra vigila la fila 4. Sacalo de b3.'},
    want:b=>b[9]!=='K',only:from(9),no:{en:'Move the king first.',es:'Primero mové el rey.'}},
   {say:{en:'Now the knight: b3, then the red square.',es:'Ahora el caballo: b3, y a la casilla roja.'},only:hero,safe:true,no:{en:'Now the knight.',es:'Ahora el caballo.'}},
  ]},
 {...knight,name:'The pawn',es:'El peón',goal:17,tray:'021',start:'.....b..........*.P_',par:5,worth:4,
  line:[[18,10],[10,5],[16,9],[9,15],[15,17]],
  frames:[
   {say:{en:'A pawn steps straight ahead, one square; from its first square it may step two. Push yours two.',es:'El peón avanza derecho, de a una casilla; desde su primera casilla puede avanzar dos. Subí el tuyo dos.'},
    want:b=>b[18]!=='P',only:[[18,10]],no:{en:'Two squares, straight up.',es:'Dos casillas, derecho.'}},
   {say:{en:'A pawn takes one square diagonally forward. Take the bishop.',es:'El peón come una casilla en diagonal, hacia adelante. Comete el alfil.'},
    want:b=>!b.includes('b'),only:[[10,5]],no:{en:'Take the bishop, on the diagonal.',es:'Comete el alfil, en diagonal.'}},
   {say:{en:'The bishop watched a3, c3 and d2, every way in to the red square. Now home.',es:'El alfil vigilaba a3, c3 y d2, todas las entradas a la casilla roja. Ahora a casa.'},
    only:hero,safe:true,no:{en:'Now the knight.',es:'Ahora el caballo.'}},
  ]},
 {...knight,name:'Black answers',es:'Las negras responden',goal:17,start:'...r............*.__',par:3,worth:5,
  line:[[16,9],[9,15],[15,17]],
  frames:[
   {say:{en:'Chess is played in turns: you move, then black. Hop to b3 and watch black answer.',es:'El ajedrez se juega por turnos: movés vos, después las negras. Saltá a b3 y mirá cómo responden.'},
    want:b=>b[15]==='r',only:[[16,9]],no:{en:'Hop to b3.',es:'Saltá a b3.'},black:[3,15]},
   {say:{en:'The rook came down to d2, into your way. A knight takes as it lands, as every piece does: take it.',es:'La torre bajó a d2, a tu camino. El caballo come al caer, como todas las piezas: cometela.'},
    want:b=>!b.includes('r'),only:[[9,15]],no:{en:'Take the rook on d2.',es:'Comete la torre en d2.'}},
   {say:{en:'Now the red square.',es:'Ahora la casilla roja.'},safe:true},
  ]},
 // castling on the king's side: the four files are e to h, the king on e1 and the rook on h1 (Marcos, 20 Dec: "Teach how
 // to castle"). The ledge is open across (tray 0231), its red square on f1, where the rook lands
 {...knight,name:'Castling',es:'El enroque',goal:17,tray:'0231',files:'efgh',castle:[[16,18,19,17]],start:'........*.......K.BR',par:4,worth:8,
  line:[[18,15],[16,18],[17,13],[8,17]],also:[[[18,13],[16,18],[17,16],[8,17]]],
  frames:[
   {say:{en:'Castling is the one move with two pieces at once, the king and a rook. Tap your king.',es:'El enroque es la única jugada con dos piezas a la vez, el rey y una torre. Tocá tu rey.'},
    want:(b,c)=>c.selected===16,only:[],no:{en:'Tap the king first.',es:'Primero tocá el rey.'}},
   {say:{en:'Nothing may stand between them. Move your bishop out of the way.',es:'Entre ellos no puede haber nada. Sacá tu alfil del medio.'},
    want:b=>b[18]!=='B',only:from(18),no:{en:'Move the bishop first.',es:'Primero mové el alfil.'}},
   {say:{en:'Castle: the king goes two squares toward the rook, to g1, and the rook jumps over him to f1.',es:'Enrocá: el rey va dos casillas hacia la torre, a g1, y la torre salta por encima de él hasta f1.'},
    want:b=>b[18]==='K',only:[[16,18]],no:{en:'Move the king two squares, to g1.',es:'Mové el rey dos casillas, a g1.'}},
   {say:{en:'The king is tucked in his corner and the rook is out, on the red square. Move it off.',es:'El rey quedó guardado en su rincón y la torre salió, a la casilla roja. Sacala de ahí.'},
    want:b=>b[17]!=='R',only:from(17),no:{en:'Move the rook off f1.',es:'Sacá la torre de f1.'}},
   {say:{en:'Now land your knight on the red square.',es:'Ahora caé con el caballo en la casilla roja.'},only:hero,no:{en:'Now the knight.',es:'Ahora el caballo.'}},
  ]},
 {...knight,name:'Castling rules',es:'Cuándo se enroca',goal:17,tray:'0231',files:'efgh',castle:[[16,18,19,17]],start:'.r.....*........K..R',par:5,worth:10,
  line:[[7,1],[16,18],[17,13],[1,10],[10,17]],also:[[[7,1],[16,18],[17,16],[1,8],[8,17]]],
  frames:[
   {say:{en:'To castle, the king and the rook must not have moved yet. These haven’t. Tap your king.',es:'Para enrocar, el rey y la torre no tienen que haberse movido. Estos no se movieron. Tocá tu rey.'},
    want:(b,c)=>c.selected===16,only:[],no:{en:'Tap the king first.',es:'Primero tocá el rey.'}},
   {say:{en:'g1 doesn’t light up: he can’t castle. The king may not cross a watched square, and the black rook watches f1. Tap it.',es:'g1 no se ilumina: no puede enrocar. El rey no puede cruzar una casilla vigilada, y la torre negra vigila f1. Tocala.'},
    want:(b,c)=>c.looked.has(1),only:[],no:{en:'Tap the black rook first.',es:'Primero tocá la torre negra.'}},
   {say:{en:'Nor may he castle in check, or onto a watched square. Take the rook with your knight.',es:'Tampoco puede enrocar en jaque, ni caer en una casilla vigilada. Comete la torre con el caballo.'},
    want:b=>!b.includes('r'),only:[[7,1]],no:{en:'Take the rook with the knight.',es:'Comete la torre con el caballo.'}},
   {say:{en:'Nothing watches f1 now. Castle.',es:'Ya nada vigila f1. Enrocá.'},
    want:b=>b[18]==='K',only:[[16,18]],no:{en:'Castle: the king to g1.',es:'Enrocá: el rey a g1.'}},
   {say:{en:'The rook is on the red square. Move it off.',es:'La torre está en la casilla roja. Sacala.'},
    want:b=>b[17]!=='R',only:from(17),no:{en:'Move the rook off f1.',es:'Sacá la torre de f1.'}},
   {say:homeSay,only:hero,safe:true,no:{en:'Now the knight.',es:'Ahora el caballo.'}},
  ]},
];

// How to Red Queen: the pawn that crowns into the red queen and brings her home, and what only this game has
const base={n:4,rows:5,hero:'P',forward:[0,-1]};
const redQueen=[
 {...base,key:'L0',name:'The red queen',es:'La reina roja',crown:true,goal:17,start:'................*.__',par:5,worth:0,
  line:[[16,8],[8,4],[4,0],[0,5],[5,17]],also:[[[16,12],[12,8],[8,4],[4,0],[0,5],[5,17]]],
  frames:[
   {say:{en:'In Red Queen your hero is a pawn, in its pocket on the ledge. Tap it.',es:'En Red Queen tu héroe es un peón, en su hueco del borde. Tocalo.'},
    want:(b,c)=>c.selected===16,only:[],no:{en:'Tap the pawn first.',es:'Primero tocá el peón.'}},
   // one or two, the player's pick (Marcos, 20 Dec: "pawn first lesson don't force me to make one or two jumps at start")
   {say:{en:'From its pocket it may step one square or two. Push it up.',es:'Desde su hueco puede avanzar una casilla o dos. Subilo.'},
    want:b=>b[16]!=='*',only:[[16,12],[16,8]],no:{en:'Straight up, one square or two.',es:'Derecho hacia arriba, una casilla o dos.'}},
   {say:{en:'Walk it to the far row, by the red mark. There it turns into the red queen.',es:'Llevalo hasta la última fila, junto a la marca roja. Ahí se vuelve la reina roja.'},
    want:crowned},
   {say:{en:'She moves as a queen does. Bring her home to the red square.',es:'Se mueve como una reina. Traela a casa, a la casilla roja.'}},
  ]},
 {...base,key:'L1',name:'Stones',es:'Las piedras',goal:17,start:'.....#...#...#..*.__',par:5,worth:0,
  line:[[16,8],[8,4],[4,0],[0,12],[12,17]],
  frames:[
   {say:{en:'Stones block the way: nothing stands on them, and only a knight jumps over them. Crown your pawn.',es:'Las piedras cierran el paso: nada se para sobre ellas, y solo el caballo las salta. Coroná tu peón.'},
    want:crowned},
   {say:{en:'The b-file is shut. Find another way home.',es:'La columna b está cerrada. Buscá otro camino a casa.'}},
  ]},
 {...base,key:'L2',name:'Clear the lane',es:'Despejá el camino',goal:18,start:'........R.......*_._',par:6,worth:5,
  line:[[8,9],[16,8],[8,4],[4,0],[0,2],[2,18]],
  frames:[
   {say:{en:'Your pieces help the pawn. Here your rook stands in its lane. Move it off the a-file.',es:'Tus piezas ayudan al peón. Acá tu torre le estorba el camino. Sacala de la columna a.'},
    want:b=>b[8]!=='R',only:[[8,9],[8,10],[8,11]],no:{en:'Move the rook sideways, off the a-file.',es:'Mové la torre de lado, fuera de la columna a.'}},
   {say:{en:'Now crown and bring her to the red square, on c1.',es:'Ahora coroná y llevala a la casilla roja, en c1.'}},
  ]},
 {...base,key:'L6',name:'The pawn takes',es:'El peón come',goal:17,start:'............#n..*.__',par:5,worth:3,
  line:[[16,13],[13,9],[9,5],[5,1],[1,17]],
  frames:[
   {say:{en:'A stone blocks your pawn. A pawn takes diagonally forward, so a black piece there is its way around. Take the knight.',es:'Una piedra tapa a tu peón. El peón come en diagonal hacia adelante, así que una pieza negra ahí es su desvío. Comete el caballo.'},
    want:b=>!b.includes('n'),only:[[16,13]],no:{en:'Take the knight, on the diagonal.',es:'Comete el caballo, en diagonal.'}},
   {say:{en:'Now up the b-file, and home.',es:'Ahora subí por la columna b, y a casa.'}},
  ]},
 {...base,key:'L7',name:'Black thinks',es:'Las negras piensan',goal:17,start:'n......R........*.__',par:6,worth:8,
  line:[[16,8],[7,6],[8,4],[4,0],[0,5],[5,17]],
  frames:[
   {say:{en:'In the puzzles black answers every move by itself, as a chess player would, and goes after your pawn. Push it two squares and watch.',es:'En los problemas las negras responden cada jugada solas, como un jugador de ajedrez, y van por tu peón. Subilo dos casillas y mirá.'},
    want:b=>b[6]==='n',only:[[16,8]],no:{en:'Two squares, straight up.',es:'Dos casillas, derecho.'},black:[0,6]},
   {say:{en:'The knight jumped in to attack your pawn. Take it with the rook.',es:'El caballo saltó a atacar a tu peón. Comételo con la torre.'},
    want:b=>!b.includes('n'),only:[[7,6]],no:{en:'Take the knight with the rook.',es:'Comete el caballo con la torre.'}},
   {say:{en:'Safe. Now win.',es:'A salvo. Ahora ganá.'}},
  ]},
 {...base,key:'L8',name:'Rising stones',es:'Piedras que suben',goal:17,start:'................*.__',rise:[[8,3]],par:5,worth:0,
  line:[[16,8],[8,4],[4,0],[0,5],[5,17]],
  frames:[
   {say:{en:'The cracked square on a3 rises into a stone as your third move lands. Don’t be on it. Crown your pawn.',es:'La casilla rajada de a3 sube como piedra al caer tu tercera jugada. No estés encima. Coroná tu peón.'},
    want:crowned},
   {say:{en:'The stone shut the a-file. Go home by b4 and the b-file.',es:'La piedra cerró la columna a. Volvé por b4 y la columna b.'}},
  ]},
 {...base,key:'L9',name:'Stars',es:'Estrellas',goal:17,start:'.......r.......R*.__',par:6,worth:10,
  line:[[15,7],[16,8],[8,4],[4,0],[0,5],[5,17]],
  frames:[
   {say:{en:'Stars count what you keep and take, and your moves. Take the black rook first.',es:'Las estrellas cuentan lo que guardás y comés, y tus jugadas. Primero comete la torre negra.'},
    want:b=>!b.includes('r')},
   {say:{en:'Now crown and win, six moves in all, for three stars.',es:'Ahora coroná y ganá, seis jugadas en total, para tres estrellas.'}},
  ]},
];

export const lessons=[
 ...chess.map((q,k)=>({...q,set:0,key:'C'+k})),
 ...redQueen.map(q=>({...q,set:1})),
];

// the frame's word on a move: null when it may be played, else what the card says instead
const watched={en:'Not there: a black piece watches that square.',es:'Ahí no: una pieza negra vigila esa casilla.'};
export function refusal(f,b,p,from,to){
 const ok=!f.only||(typeof f.only==='function'?f.only(b,from,to):f.only.some(([a,c])=>a===from&&c===to));
 if(!ok)return f.no||{en:'Not that move, not yet.',es:'Esa jugada no, todavía no.'};
 if(f.safe&&b[from]==='*'&&attacked(apply(b,from,to,p),p,to))return watched;
 return null;
}
// why the king can't go there, for the card: a castle the rules refuse, or a step onto a watched square
const CASTLE={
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
