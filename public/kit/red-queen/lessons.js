// How to play (chapter 00, before Kinder): ten small boards that teach the game a move at a time. Each is a puzzle's
// board (the same tray, the same rules, engine.js) and a run of frames, each a line of text under the label:
//   say   what the card says, English and Spanish
//   want  (board, {selected, looked}) → true once the frame is done; the last frame ends at the win and needs none
//   only  the moves allowed while the frame is up, [from, to]; any other is refused with `no`
//   black a scripted answer [from, to], played after your move in this frame (black never moves in a lesson otherwise)
//   set   a board to set up as the frame starts
// line is a winning run through the frames, par long, and also any other runs that must win as well, where a frame
// leaves a choice (scripts/red-queen/puzzles/lessons-check.mjs plays every lesson through them and checks each only
// and black move against the engine). Squares: 0–15 the 4×4, a5 at 0; the ledge 16–19, a1 at 16.
const base={n:4,rows:5,hero:'P',forward:[0,-1]};
const crowned=b=>b.includes('@');
const off=(b,t,file)=>![0,1,2,3,4].some(r=>b[r*4+file]===t);
export const lessons=[
 {...base,name:'The pawn',es:'El peón',crown:true,goal:17,start:'................*.__',par:5,worth:0,
  line:[[16,8],[8,4],[4,0],[0,5],[5,17]],also:[[[16,12],[12,8],[8,4],[4,0],[0,5],[5,17]]],
  frames:[
   {say:{en:'This is your pawn, in its pocket on the ledge. Tap it.',es:'Este es tu peón, en su hueco del borde. Tocalo.'},
    want:(b,c)=>c.selected===16,only:[],no:{en:'Tap the pawn first.',es:'Primero tocá el peón.'}},
   // one or two, the player's pick (Marcos, 20 Dec: "pawn first lesson don't force me to make one or two jumps at start")
   {say:{en:'From its pocket it may step one square or two. Push it up.',es:'Desde su hueco puede avanzar una casilla o dos. Subilo.'},
    want:b=>b[16]!=='*',only:[[16,12],[16,8]],no:{en:'Straight up, one square or two.',es:'Derecho hacia arriba, una casilla o dos.'}},
   {say:{en:'Walk it to the far row, by the red mark. There it turns into the red queen.',es:'Llevalo hasta la última fila, junto a la marca roja. Ahí se vuelve la reina roja.'},
    want:crowned},
   {say:{en:'The queen moves any way, as far as the way is clear. Bring her home to the red square.',es:'La reina va en cualquier dirección, mientras el camino esté libre. Traela a casa, a la casilla roja.'}},
  ]},
 {...base,name:'Stones',es:'Las piedras',goal:17,start:'.....#...#...#..*.__',par:5,worth:0,
  line:[[16,8],[8,4],[4,0],[0,12],[12,17]],
  frames:[
   {say:{en:'Stones block the way: nothing stands on them or passes over them. Crown your pawn.',es:'Las piedras cierran el paso: nada se para ni pasa sobre ellas. Coroná tu peón.'},
    want:crowned},
   {say:{en:'The b-file is shut. Find another way home.',es:'La columna b está cerrada. Buscá otro camino a casa.'}},
  ]},
 {...base,name:'The rook',es:'La torre',goal:18,start:'........R.......*_._',par:6,worth:5,
  line:[[8,9],[16,8],[8,4],[4,0],[0,2],[2,18]],
  frames:[
   {say:{en:'Your rook stands in the pawn’s way. A rook moves straight, any distance. Move it off the a-file.',es:'Tu torre le estorba al peón. La torre va en línea recta, tan lejos como quiera. Sacala de la columna a.'},
    want:b=>b[8]!=='R',only:[[8,9],[8,10],[8,11]],no:{en:'Move the rook sideways, off the a-file.',es:'Mové la torre de lado, fuera de la columna a.'}},
   {say:{en:'Now crown and bring her to the red square, on c1.',es:'Ahora coroná y llevala a la casilla roja, en c1.'}},
  ]},
 {...base,name:'The bishop',es:'El alfil',goal:16,start:'.........B.......*__',par:6,worth:3,
  line:[[9,14],[17,9],[9,5],[5,1],[1,4],[4,16]],
  frames:[
   {say:{en:'A bishop moves on the diagonals. Clear the b-file for your pawn.',es:'El alfil va por las diagonales. Despejale la columna b a tu peón.'},
    want:b=>off(b,'B',1),only:[[9,4],[9,6],[9,3],[9,12],[9,14]],no:{en:'Move the bishop first.',es:'Primero mové el alfil.'}},
   {say:{en:'Now win: crown, then home to a1.',es:'Ahora ganá: coroná y volvé a a1.'}},
  ]},
 {...base,name:'The knight',es:'El caballo',goal:17,start:'........N#...#..*.__',par:6,worth:3,
  line:[[8,14],[16,8],[8,4],[4,0],[0,12],[12,17]],
  frames:[
   {say:{en:'A knight jumps in an L, over anything. Jump it out of the pawn’s way.',es:'El caballo salta en L, por encima de lo que sea. Sacalo del camino del peón.'},
    want:b=>b[8]!=='N',only:[[8,1],[8,6],[8,14]],no:{en:'Not there: keep the red square free.',es:'Ahí no: dejá libre la casilla roja.'}},
   {say:{en:'Now win, and mind the stones on the way home.',es:'Ahora ganá, y ojo con las piedras de regreso.'}},
  ]},
 {...base,name:'Black pieces',es:'Las piezas negras',goal:17,start:'...R.......r....*.__',par:6,worth:10,
  line:[[3,11],[16,8],[8,4],[4,0],[0,5],[5,17]],
  frames:[
   {say:{en:'Black pieces watch their lines. Tap the black rook to see what it watches.',es:'Las piezas negras vigilan sus líneas. Tocá la torre negra para ver qué vigila.'},
    want:(b,c)=>c.looked.has(11),only:[],no:{en:'Tap the black rook first.',es:'Primero tocá la torre negra.'}},
   {say:{en:'It watches a3, on your pawn’s way. Take it with your rook.',es:'Vigila a3, en el camino de tu peón. Cométela con tu torre.'},
    want:b=>!b.includes('r'),only:[[3,11]],no:{en:'Take the black rook with yours.',es:'Comete la torre negra con la tuya.'}},
   {say:{en:'The way is clear. Win.',es:'El camino está libre. Ganá.'}},
  ]},
 {...base,name:'The pawn takes',es:'El peón come',goal:17,start:'............#n..*.__',par:5,worth:3,
  line:[[16,13],[13,9],[9,5],[5,1],[1,17]],
  frames:[
   {say:{en:'A stone blocks your pawn. A pawn takes one square diagonally forward. Take the knight.',es:'Una piedra tapa a tu peón. El peón come una casilla en diagonal, hacia adelante. Comete el caballo.'},
    want:b=>!b.includes('n'),only:[[16,13]],no:{en:'Take the knight, on the diagonal.',es:'Comete el caballo, en diagonal.'}},
   {say:{en:'Now up the b-file, and home.',es:'Ahora subí por la columna b, y a casa.'}},
  ]},
 {...base,name:'Black answers',es:'Las negras responden',goal:17,start:'n......R........*.__',par:6,worth:8,
  line:[[16,8],[7,6],[8,4],[4,0],[0,5],[5,17]],
  frames:[
   {say:{en:'In the puzzles black answers every move. Push your pawn two squares and watch.',es:'En los problemas las negras responden cada jugada. Subí tu peón dos casillas y mirá.'},
    want:b=>b[6]==='n',only:[[16,8]],no:{en:'Two squares, straight up.',es:'Dos casillas, derecho.'},black:[0,6]},
   {say:{en:'The knight jumped in to attack your pawn. Take it with the rook.',es:'El caballo saltó a atacar a tu peón. Comételo con la torre.'},
    want:b=>!b.includes('n'),only:[[7,6]],no:{en:'Take the knight with the rook.',es:'Comete el caballo con la torre.'}},
   {say:{en:'Safe. Now win.',es:'A salvo. Ahora ganá.'}},
  ]},
 {...base,name:'Rising stones',es:'Piedras que suben',goal:17,start:'................*.__',rise:[[8,3]],par:5,worth:0,
  line:[[16,8],[8,4],[4,0],[0,5],[5,17]],
  frames:[
   {say:{en:'The cracked square on a3 rises into a stone as your third move lands. Don’t be on it. Crown your pawn.',es:'La casilla rajada de a3 sube como piedra al caer tu tercera jugada. No estés encima. Coroná tu peón.'},
    want:crowned},
   {say:{en:'The stone shut the a-file. Go home by b4 and the b-file.',es:'La piedra cerró la columna a. Volvé por b4 y la columna b.'}},
  ]},
 {...base,name:'Stars',es:'Estrellas',goal:17,start:'.......r.......R*.__',par:6,worth:10,
  line:[[15,7],[16,8],[8,4],[4,0],[0,5],[5,17]],
  frames:[
   {say:{en:'Stars count what you keep and take, and your moves. Take the black rook first.',es:'Las estrellas cuentan lo que guardás y comés, y tus jugadas. Primero comete la torre negra.'},
    want:b=>!b.includes('r')},
   {say:{en:'Now crown and win, six moves in all, for three stars.',es:'Ahora coroná y ganá, seis jugadas en total, para tres estrellas.'}},
  ]},
];
