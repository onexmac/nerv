// How to chess, twenty boards of real chess (Marcos, 21 Dec: "How to chess isn't around the pawn, it ought to work closer
// to standard chess puzzles, and teach them how to, first puzzles have passive blacks that react only if they can eat,
// then we teach them about turns, and then puzzles reinforce the ideas but with active black. Again how to chess is
// teaching chess basics"; "Yes new code for how to chess. No red square"). Played by chess.js on the closed tray's 4×4:
// no pawn hero, no red square, no home. A lesson is won by checkmate (mate), or by its own win, judged once black has
// answered. Black ('eat') stands and takes only what is worth taking, until lesson 13 teaches turns; from there it
// plays ('play'). Whatever you play is played: black punishes it, and the card says why and goes back one move.
// Every board is proven by scripts/red-queen/puzzles/lessons-check.mjs: the win forced in par moves, against black as
// the lesson has it.
//   say    the card's words, English and Spanish
//   want   (board) → true once the frame is done; the last frame ends at the win and needs none
import {ahead} from './chess.js';
const L=(en,es)=>({en,es});
const at=s=>(4-+s[1])*4+'abcdefgh'.indexOf(s[0])%4;
const board=men=>{const b=Array(20).fill('.');for(let i=16;i<20;i++)b[i]='_';for(const [s,t] of Object.entries(men))b[at(s)]=t;return b.join('')};
const base={chess:true,n:4,rows:5,ranks:4,tray:'k',worth:0,black:'eat'};
const no=t=>b=>!b.includes(t);
const has=(...ts)=>b=>ts.every(t=>b.includes(t));
const all=(...fs)=>b=>fs.every(f=>f(b));

export const chessLessons=[
 // the pieces, one each, black standing still unless something is left in its reach
 {...base,key:'G1',name:'The rook',es:'La torre',start:board({b1:'R',d4:'n'}),par:2,win:no('n'),
  frames:[
   {say:L('The rook goes straight, along its row or its column, as far as the way is clear. Take the knight.','La torre va derecho, por su fila o su columna, hasta donde el camino esté libre. Comete el caballo.'),
    want:b=>b[at('b1')]!=='R'},
   {say:L('Black stands still here, and moves only to take what you leave in its reach. Take it.','Acá las negras se quedan quietas, y solo se mueven para comer lo que dejes a su alcance. Comételo.')},
  ]},
 {...base,key:'G2',name:'The bishop',es:'El alfil',start:board({c1:'B',b4:'r'}),par:2,win:no('r'),
  frames:[
   {say:L('The bishop goes diagonally, as far as the way is clear, and never leaves its colour. Take the rook.','El alfil va en diagonal, hasta donde el camino esté libre, y nunca deja su color. Comete la torre.')},
  ]},
 {...base,key:'G3',name:'The queen',es:'La reina',start:board({a1:'Q',c4:'b',a3:'n'}),par:3,win:b=>!/[kqrbnp]/.test(b),
  frames:[
   {say:L('The queen moves as a rook and a bishop together. Take both pieces, never stopping where the bishop reaches.','La reina se mueve como torre y alfil juntos. Comete las dos piezas, sin pararte donde llega el alfil.')},
  ]},
 {...base,key:'G4',name:'The knight',es:'El caballo',start:board({b1:'N',a2:'P',b2:'P',c2:'P',a4:'r'}),par:2,win:no('r'),
  frames:[
   {say:L('The knight moves in an L, two squares straight and one aside, and jumps whatever is in between. Take the rook.','El caballo se mueve en L, dos casillas derecho y una de costado, y salta lo que haya en el medio. Comete la torre.')},
  ]},
 {...base,key:'G5',name:'The pawn',es:'El peón',start:board({b2:'P',c3:'b',a3:'n'}),par:2,win:has('Q'),
  frames:[
   {say:L('The pawn steps ahead, two squares from its first one, and takes one square diagonally forward. Move it.','El peón avanza, dos casillas desde la primera, y come una casilla en diagonal hacia adelante. Movelo.'),
    want:b=>b[at('b2')]!=='P'},
   {say:L('On the far row a pawn becomes a queen. Make one, and keep her.','En la última fila el peón se vuelve reina. Hacé una, y que no te la coman.')},
  ]},
 // the king, and what is worth taking
 {...base,key:'G6',name:'The king',es:'El rey',start:board({c1:'K',b2:'r',c2:'n'}),par:2,win:no('n'),
  frames:[
   {say:L('Your king steps one square any way and takes as he steps, but never where he can be taken. Take the knight.','Tu rey da un paso para cualquier lado y come al pisar, pero nunca donde lo puedan comer. Comete el caballo.')},
  ]},
 {...base,key:'G7',name:'Loose pieces',es:'Piezas sueltas',start:board({b3:'R',d3:'b',b1:'n'}),par:1,win:all(b=>(b.match(/[nb]/g)||[]).length<2,has('R')),
  frames:[
   {say:L('A piece nothing guards is loose: it can be taken for free. Which black piece is loose? Take it.','Una pieza que nada cuida está suelta: se come gratis. ¿Cuál pieza negra está suelta? Cometela.')},
  ]},
 {...base,key:'G8',name:'What it’s worth',es:'Lo que vale',start:board({a1:'N',b1:'R',b3:'r',d1:'b'}),par:2,win:all(no('r'),b=>ahead(b)>=4),
  frames:[
   // black takes back whatever it can now (Marcos, 21 Dec: "Rook ought to take my knight here"): the bishop answers either
   // capture, so the lesson is two moves, and only the knight first comes out a rook ahead
   {say:L('Pawn 1, knight and bishop 3, rook 5, queen 9. Both your pieces can take the rook, and the bishop guards it. Which?','Peón 1, caballo y alfil 3, torre 5, reina 9. Tus dos piezas pueden comerse la torre, y el alfil la cuida. ¿Cuál?')},
  ]},
 {...base,key:'G9',name:'Which piece',es:'Qué pieza',start:board({c1:'B',c2:'R',b2:'n',d3:'b'}),par:1,win:all(no('n'),has('B','R')),
  frames:[
   {say:L('Both your pieces can take the knight. First see what the black bishop is looking at.','Tus dos piezas pueden comerse el caballo. Fijate primero a qué apunta el alfil negro.')},
  ]},
 // the black king
 {...base,key:'G10',name:'Check',es:'Jaque',start:board({c1:'R',c4:'n',d4:'k'}),par:2,win:all(no('n'),has('R')),
  frames:[
   {say:L('Attacking the king is check, and black must answer it at once. His king guards the knight: check him off it.','Atacar al rey es dar jaque, y las negras tienen que responderlo ya. El rey cuida al caballo: alejalo con un jaque.')},
  ]},
 {...base,key:'G11',name:'Castling',es:'El enroque',files:'efgh',castle:[[at('e1'),at('g1'),at('h1'),at('f1')]],start:board({e1:'K',h1:'R',f4:'N',h3:'b',h4:'k'}),par:2,
  win:b=>b[at('g1')]==='K'&&b[at('f1')]==='R',
  frames:[
   {say:L('Castling: the king steps two squares toward his rook, who jumps over him. Never across a watched square: see f1.','El enroque: el rey va dos casillas hacia su torre, que salta por encima. Nunca por una casilla vigilada: mirá f1.'),
    want:b=>b[at('h3')]!=='b'||b[at('g2')]!=='.'},
   {say:L('Nothing watches his way now. Castle: tap the king, then g1.','Ya nada vigila su camino. Enrocá: tocá el rey, después g1.')},
  ]},
 {...base,key:'G12',name:'Colours',es:'Colores',start:board({a2:'B',d2:'N',c1:'r'}),par:2,win:all(no('r'),has('B','N')),
  frames:[
   {say:L('A bishop stays on the colour it starts on, all game. The rook stands on the other colour. Take it.','El alfil se queda en el color en que empieza, toda la partida. La torre está en el otro color. Cometela.')},
  ]},
 // turns: from here black answers every move
 {...base,key:'G13',name:'Turns',es:'Turnos',black:'play',start:board({c4:'K',c3:'Q',a2:'k',d1:'n'}),par:2,win:all(no('n'),has('Q')),
  frames:[
   {say:L('From here on it is real chess: you move, then black, every turn. The knight will run if it can. Win it.','Desde acá es ajedrez de verdad: movés vos, después las negras, cada turno. El caballo va a escapar si puede. Ganalo.')},
  ]},
 {...base,key:'G14',name:'Out of check',es:'Salir del jaque',black:'play',start:board({c4:'N',b3:'R',a1:'k',b1:'r',c1:'K'}),par:1,win:all(no('r'),has('R','N')),
  frames:[
   {say:L('Check: the rook attacks your king. Step away, block, or take it. Only one way keeps everything.','Jaque: la torre ataca a tu rey. Corrélo, tapá o comé. Solo una forma no pierde nada.')},
  ]},
 {...base,key:'G15',name:'Checkmate',es:'Jaque mate',black:'play',mate:true,start:board({a4:'k',c4:'K',b2:'R'}),par:1,
  frames:[
   {say:L('Check with no way out is checkmate, and the game is won. Mate in one.','Un jaque sin salida es jaque mate, y la partida se gana. Mate en una.')},
  ]},
 {...base,key:'G16',name:'The queen’s mate',es:'El mate de la reina',black:'play',mate:true,start:board({d4:'k',a2:'Q',b2:'K'}),par:2,
  frames:[
   {say:L('Mate in two, queen and king. Careful: a king left no move and no check is stalemate, a draw.','Mate en dos, reina y rey. Cuidado: un rey sin jugadas y sin jaque queda ahogado, y es tablas.')},
  ]},
 {...base,key:'G17',name:'The fork',es:'La horquilla',black:'play',start:board({a4:'N',a3:'K',b1:'k',d1:'r'}),par:2,win:all(no('r'),b=>ahead(b)>=0),
  frames:[
   {say:L('One piece attacking two at once is a fork, and the knight is best at it. Win the rook.','Una pieza que ataca a dos a la vez es una horquilla, y el caballo es el mejor para eso. Ganá la torre.')},
  ]},
 {...base,key:'G18',name:'The pin',es:'La clavada',black:'play',start:board({a3:'B',c3:'n',d3:'p',b2:'K',d2:'k'}),par:2,win:all(no('n'),b=>ahead(b)>=1),
  frames:[
   {say:L('A piece that can’t move without leaving its king in check is pinned. Pin the knight, then win it.','Una pieza que no puede moverse sin dejar a su rey en jaque está clavada. Clavá el caballo, y ganalo.')},
  ]},
 {...base,key:'G19',name:'The skewer',es:'La enfilada',black:'play',start:board({d1:'R',a1:'K',b3:'k',b4:'q'}),par:2,win:all(no('q'),b=>ahead(b)>=0),
  frames:[
   {say:L('Check a king with a piece behind him on the same line: he steps aside, and what was behind is yours. Win the queen.','Dale jaque a un rey con una pieza detrás en la misma línea: se corre, y lo de atrás es tuyo. Ganá la reina.')},
  ]},
 {...base,key:'G20',name:'Mate in two',es:'Mate en dos',black:'play',mate:true,start:board({d4:'k',c3:'R',c2:'K',d2:'n',d1:'B'}),par:2,
  frames:[
   {say:L('No hints. Mate in two.','Sin pistas. Mate en dos.')},
  ]},
];
