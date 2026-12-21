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

// How to chess, as Fischer's book teaches it (Marcos, 20 Dec: "The how to chess is as Bobby was. The red horse was just
// for the puzzle where we teach them how the knight moves, the rest use the pawn and the pieces necessary for the player
// to learn ... combine the lessons so we get 8 boards (a board can teach you two things)"): your hero is the pawn, as in
// every puzzle, and each board brings the pieces its lesson needs; the knight's board alone has a red knight for hero.
const base={n:4,rows:5,hero:'P',forward:[0,-1]};
const knight={n:4,rows:5,hero:'N',forward:[0,-1]};
const chess=[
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
 {...base,key:'H1',name:'The rook',es:'La torre',goal:18,start:'........R..b....*_._',par:6,worth:8,
  line:[[8,11],[16,8],[8,4],[4,0],[0,2],[2,18]],
  frames:[
   {say:{en:'Your rook stands in the pawn’s way. A rook moves straight, any distance, while the way is clear.',es:'Tu torre le estorba al peón. La torre va derecho, tan lejos como quiera mientras el camino esté libre.'},
    want:(b,c)=>c.selected===8,only:[],no:{en:'Tap the rook first.',es:'Primero tocá la torre.'}},
   {say:{en:'It takes by landing on a black piece, which leaves the board. Every piece takes that way. Take the bishop.',es:'Come cayendo en una pieza negra, que sale del tablero. Todas las piezas comen así. Comete el alfil.'},
    want:b=>!b.includes('b'),only:[[8,11]],no:{en:'Take the bishop with the rook.',es:'Comete el alfil con la torre.'}},
   {say:{en:'The lane is clear. Crown and bring her home to c1.',es:'El camino quedó libre. Coroná y traela a casa, a c1.'}},
  ]},
 {...base,key:'H2',name:'The bishop',es:'El alfil',goal:17,start:'.......r.....B..*.__',par:6,worth:8,
  line:[[13,7],[16,8],[8,4],[4,0],[0,5],[5,17]],also:[[[13,7],[16,8],[8,4],[4,0],[0,1],[1,17]]],
  frames:[
   {say:{en:'A black piece watches the squares it could take on. Tap the black rook to see them.',es:'Una pieza negra vigila las casillas donde podría comer. Tocá la torre negra para verlas.'},
    want:(b,c)=>c.looked.has(7),only:[],no:{en:'Tap the black rook first.',es:'Primero tocá la torre negra.'}},
   {say:{en:'It watches a4, on your pawn’s way. A bishop moves on the diagonals: take the rook with it.',es:'Vigila a4, en el camino de tu peón. El alfil va por las diagonales: comete la torre con él.'},
    want:b=>!b.includes('r'),only:[[13,7]],no:{en:'Take the rook with the bishop, on the diagonal.',es:'Comete la torre con el alfil, en diagonal.'}},
   {say:{en:'Never step onto a watched square. Nothing watches now: crown and home.',es:'Nunca pises una casilla vigilada. Ya nada vigila: coroná y a casa.'},safe:true},
  ]},
 // the one red knight (Marcos: "The red horse it's an exception"): the knight's move is learnt by being him
 {...knight,key:'H3',name:'The knight',es:'El caballo',goal:17,start:'............##..*.__',par:3,worth:0,
  line:[[16,9],[9,15],[15,17]],also:[[[16,14],[14,8],[8,17]]],
  frames:[
   {say:{en:'For this one lesson your hero is a red knight. Tap him.',es:'Por esta lección tu héroe es un caballo rojo. Tocalo.'},
    want:(b,c)=>c.selected===16,only:[],no:{en:'Tap the red knight first.',es:'Primero tocá el caballo rojo.'}},
   {say:{en:'A knight moves in an L, two squares straight and one to the side, and jumps over whatever stands between. Jump.',es:'El caballo se mueve en L, dos casillas derecho y una de costado, y salta lo que haya en el medio. Saltá.'},
    want:b=>b[16]!=='*'},
   {say:{en:'L by L, take him to the red square.',es:'De L en L, llevalo a la casilla roja.'}},
  ]},
 {...base,key:'H4',name:'The queen',es:'La reina',goal:17,start:'...Q..r.....#n..*.__',par:6,worth:17,
  line:[[16,13],[3,6],[13,9],[9,5],[5,1],[1,17]],
  frames:[
   {say:{en:'A stone blocks your pawn. A pawn moves straight but takes one square diagonally forward. Take the knight.',es:'Una piedra tapa a tu peón. El peón avanza derecho pero come una casilla en diagonal hacia adelante. Comete el caballo.'},
    want:b=>!b.includes('n'),only:[[16,13]],no:{en:'Take the knight, on the diagonal.',es:'Comete el caballo, en diagonal.'}},
   {say:{en:'The queen moves as a rook and a bishop together. The black rook watches b4: take it with her.',es:'La reina se mueve como torre y alfil juntos. La torre negra vigila b4: cometela con ella.'},
    want:b=>!b.includes('r'),only:[[3,6]],no:{en:'Take the rook with the queen.',es:'Comete la torre con la reina.'}},
   {say:{en:'Now up the b-file, and home.',es:'Ahora subí por la columna b, y a casa.'},safe:true},
  ]},
 {...base,key:'H5',name:'The king',es:'El rey',goal:18,start:'.......bK.......*_._',par:6,worth:0,
  line:[[8,9],[16,8],[8,4],[4,0],[0,2],[2,18]],also:[[[8,5],[16,8],[8,4],[4,0],[0,2],[2,18]]],
  frames:[
   {say:{en:'This is your king, the piece chess is played for. He steps one square, any way. Tap him.',es:'Este es tu rey, la pieza por la que se juega al ajedrez. Da un paso, para cualquier lado. Tocalo.'},
    want:(b,c)=>c.selected===8,only:[],no:{en:'Tap the king first.',es:'Primero tocá el rey.'}},
   {say:{en:'He never steps onto a watched square, and the black bishop watches b2. Step him off the a-file.',es:'Nunca pisa una casilla vigilada, y el alfil negro vigila b2. Sacalo de la columna a.'},
    want:b=>b[8]!=='K',only:[[8,5],[8,9]],no:{en:'Off the a-file, onto a square nothing watches.',es:'Fuera de la columna a, a una casilla que nada vigile.'}},
   {say:{en:'Now crown and bring her home to c1.',es:'Ahora coroná y traela a casa, a c1.'}},
  ]},
 {...base,key:'H6',name:'Black answers',es:'Las negras responden',goal:17,start:'...............b*.__',par:4,worth:3,
  line:[[16,8],[8,5],[5,1],[1,17]],
  frames:[
   {say:{en:'Chess is played in turns: you move, then black. Push your pawn two squares and watch black answer.',es:'El ajedrez se juega por turnos: movés vos, después las negras. Subí tu peón dos casillas y mirá cómo responden.'},
    want:b=>b[5]==='b',only:[[16,8]],no:{en:'Two squares, straight up.',es:'Dos casillas, derecho.'},black:[15,5]},
   {say:{en:'The bishop came to attack your pawn. Take it first, diagonally forward.',es:'El alfil vino a atacar a tu peón. Comételo primero, en diagonal hacia adelante.'},
    want:b=>!b.includes('b'),only:[[8,5]],no:{en:'Take the bishop, on the diagonal.',es:'Comete el alfil, en diagonal.'}},
   {say:{en:'Now crown on b5 and come home.',es:'Ahora coroná en b5 y volvé a casa.'}},
  ]},
 // castling on the king's side, both what it is and when it is refused, on one board (Marcos: "a board can teach you two
 // things"): the files are e to h, the king on e1, the rook on h1 and the red square on f1, where the rook lands
 {...base,key:'H7',name:'Castling',es:'El enroque',goal:17,tray:'0231',files:'efgh',castle:[[16,18,19,17]],start:'.r..........*...K.BR',par:7,worth:13,
  line:[[12,8],[8,4],[4,1],[18,15],[16,18],[17,16],[1,17]],
  frames:[
   {say:{en:'Castling moves two pieces at once: the king two squares toward a rook, and the rook over him. Tap your king.',es:'El enroque mueve dos piezas a la vez: el rey dos casillas hacia una torre, y la torre por encima de él. Tocá tu rey.'},
    want:(b,c)=>c.selected===16,only:[],no:{en:'Tap the king first.',es:'Primero tocá el rey.'}},
   {say:{en:'g1 doesn’t light up. The king may not castle in check, nor cross or land on a watched square, and the black rook watches f1. Tap it.',es:'g1 no se ilumina. El rey no puede enrocar en jaque, ni cruzar o caer en una casilla vigilada, y la torre negra vigila f1. Tocala.'},
    want:(b,c)=>c.looked.has(1),only:[],no:{en:'Tap the black rook first.',es:'Primero tocá la torre negra.'}},
   {say:{en:'Walk your pawn up and take the rook on f5, diagonally. It crowns as it lands.',es:'Subí tu peón y comete la torre en f5, en diagonal. Corona al caer.'},
    want:b=>!b.includes('r'),only:(b,f,t)=>b[f]==='*'&&(f>4&&t===f-4||f===4&&t===1),no:{en:'Now the pawn.',es:'Ahora el peón.'}},
   {say:{en:'Nothing may stand between the king and the rook either. Move the bishop out of the way.',es:'Entre el rey y la torre tampoco puede haber nada. Sacá el alfil del medio.'},
    want:b=>b[18]!=='B',only:[[18,15]],no:{en:'Move the bishop to h2.',es:'Mové el alfil a h2.'}},
   {say:{en:'Neither has moved, and nothing watches f1 now. Castle: the king to g1.',es:'Ninguno se movió, y ya nada vigila f1. Enrocá: el rey a g1.'},
    want:b=>b[18]==='K',only:[[16,18]],no:{en:'Castle: the king two squares, to g1.',es:'Enrocá: el rey dos casillas, a g1.'}},
   {say:{en:'The rook stands on the red square. Move it along the ledge to e1, then bring the red queen home.',es:'La torre está en la casilla roja. Corrila por el borde a e1, y traé a casa a la reina roja.'},
    only:(b,f,t)=>b[f]==='@'||f===17&&t>15,no:{en:'Move the rook along the ledge first.',es:'Primero corré la torre por el borde.'}},
  ]},
];

// How to Red Queen: what only this game has, compressed into five boards (Marcos, 20 Dec: "compress some lessons into
// one board so we make room for red chess lessons as well, 8 in all including red chess"); the three Red Chess lessons
// on the tall tray follow (duel-lessons.js). The L keys are the ones these lessons have had since How to play's ten
const redQueen=[
 {...base,key:'L0',name:'The red queen',es:'La reina roja',goal:17,start:'.....#...#...#..*.__',par:5,worth:0,
  line:[[16,8],[8,4],[4,0],[0,12],[12,17]],
  frames:[
   {say:{en:'In Red Queen the pawn crowns into the red queen, and wins when she reaches the red square. Stones block the way: nothing stands on them, and only a knight jumps them. Crown your pawn.',es:'En Red Queen el peón corona en la reina roja, y gana cuando ella llega a la casilla roja. Las piedras cierran el paso: nada se para sobre ellas, y solo el caballo las salta. Coroná tu peón.'},
    want:crowned},
   {say:{en:'The b-file is shut. Find another way home.',es:'La columna b está cerrada. Buscá otro camino a casa.'}},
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
   {say:{en:'Stars count what you keep and take, in points (pawn 1, knight and bishop 3, rook 5, queen 9), and your moves. Take the black rook first.',es:'Las estrellas cuentan lo que guardás y comés, en puntos (peón 1, caballo y alfil 3, torre 5, reina 9), y tus jugadas. Primero comete la torre negra.'},
    want:b=>!b.includes('r')},
   {say:{en:'Now crown and win, six moves in all, for three stars.',es:'Ahora coroná y ganá, seis jugadas en total, para tres estrellas.'}},
  ]},
 // the crimson king of the Grandmaster puzzles and Bobby's set: black's king with the red square under him
 {...base,key:'K0',name:'The crimson king',es:'El rey carmesí',goal:-1,king:true,start:'k.............*R____',par:3,worth:1,
  line:[[14,10],[15,3],[3,1]],
  frames:[
   {say:{en:'Some puzzles have a black king, the crimson king, and the red square stands under him. Tap him.',es:'Algunos problemas tienen un rey negro, el rey carmesí, y la casilla roja está debajo de él. Tocalo.'},
    want:(b,c)=>c.looked.has(0),only:[],no:{en:'Tap the crimson king first.',es:'Primero tocá el rey carmesí.'}},
   {say:{en:'Push your pawn and watch him: the red square goes where he goes.',es:'Subí tu peón y miralo: la casilla roja va adonde va él.'},
    want:b=>b[1]==='k',only:[[14,10]],no:{en:'Push the pawn one square.',es:'Subí el peón una casilla.'},black:[0,1]},
   {say:{en:'Any of your pieces may take him, and it turns red as it does. Take him with the rook.',es:'Cualquiera de tus piezas puede comerlo, y se vuelve roja al hacerlo. Comételo con la torre.'},
    only:(b,f)=>b[f]==='R',no:{en:'Now the rook.',es:'Ahora la torre.'}},
  ]},
];

export const lessons=[
 ...chess.map(q=>({...q,set:0})),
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
