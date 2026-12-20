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

// Squares by name, as the rulebook writes them (a5 at 0, the ledge a1 to d1 at 16 to 19; e to h for castling's side)
const ix=s=>(5-+s[1])*4+'abcdefgh'.indexOf(s[0])%4;
const pos=(men,shut='')=>{const b=Array(20).fill('.');for(const [s,t] of Object.entries(men))b[ix(s)]=t;for(const s of shut.split(' ').filter(Boolean))b[ix(s)]='_';return b.join('')};
const mv=s=>s.split(' ').map(m=>m.split('-').map(ix));
const L=(en,es)=>({en,es});
// a wrong answer's words, by the piece that tried it (Bobby's wrong-answer pages: why it fails, never the answer)
const by=(m,d)=>(b,f,t)=>{const v=m[b[f]]??d;return typeof v==='function'?v(b,f,t):v};
const heroAt=b=>Math.max(b.indexOf('*'),b.indexOf('@'));
const base={n:4,rows:5,hero:'P',forward:[0,-1]};
const knight={n:4,rows:5,hero:'N',forward:[0,-1]};
// the move keeps the hero out of every black piece's reach
const keeps=p=>(b,f,t)=>{const a=apply(b,f,t,p),h=heroAt(a);return h>=0&&!attacked(a,p,h)};
const unwatched=(p,s)=>(b,f,t)=>!attacked(apply(b,f,t,p),p,ix(s));
const T01='c1 d1', T02='b1 d1', TK='a1 b1 c1 d1';
const home=L('Crown and home, never onto a watched square.','Coroná y a casa, sin pisar una casilla vigilada.');
const first=(s,es)=>L(`The ${s} still watches your pawn’s way. Deal with it first.`,`${es} sigue vigilando el camino de tu peón. Primero ocupate de eso.`);

// How to chess, twenty boards, as Fischer's book teaches (Marcos, 20 Dec: "how to let's make it 20 each only four with
// the full board. Let's make them think so they learn to retrieve the lesson we teach"): a rule is told once, the first
// time, and from then on asked for. A frame puts a question to the board and waits for the move that answers it; a wrong
// move is refused with why it fails, never with the answer (the book's wrong-answer pages); later boards bring an
// earlier rule back unannounced (retrieval), mixed with the new ones, as the book circles back. The pawn is the hero
// throughout; the knight's board alone has a red knight for hero.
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
 // the rook's board (Marcos, 20 Dec: "two bishops so that way the pawn will die regardless of the opening and let's
 // position the rook in a way that he has to move two times to eat either (so the player knows he has to move in an L
 // the rook doesn't do diagonals)"): c5 watches a3, d5 watches a2, so one step or two the pawn is taken; the rook on b2
 // reaches neither in one move, and the bishops' watch shows on its own as the board settles (warn)
 {...base,key:'H1',name:'The rook',es:'La torre',goal:ix('c1'),warn:true,start:pos({b2:'R',c5:'b',d5:'b',a1:'*'},T02),par:8,worth:11,
  line:mv('b2-b5 b5-c5 c5-d5 a1-a3 a3-a4 a4-a5 a5-c3 c3-c1'),
  frames:[
   {say:L('Red squares are watched. Both bishops watch your pawn’s way. Your rook goes straight, never diagonally: how does it reach one?','Las casillas rojas están vigiladas. Los dos alfiles vigilan el camino de tu peón. Tu torre va derecho, nunca en diagonal: ¿cómo llega a uno?'),
    want:b=>(b.match(/b/g)||[]).length<2,only:(b,f)=>b[f]==='R',
    no:L('a2 and a3 are both watched: one step or two, your pawn is taken.','a2 y a3 están vigiladas: avance una o dos, se comen a tu peón.')},
   {say:L('One bishop left. A rook goes as far as its way is clear: take it.','Queda un alfil. La torre llega tan lejos como su camino esté libre: comételo.'),
    want:b=>!b.includes('b'),only:(b,f)=>b[f]==='R',no:first('bishop','El alfil')},
   {say:L('The lane is clear. Crown and bring her home to c1.','El camino quedó libre. Coroná y traela a casa, a c1.'),safe:true},
  ]},
 // the bishop's board: the rook's watch shows as it settles, no tap asked for (Marcos, 20 Dec: "03 don't make me press
 // the opposing rook, is not intuitive; have it marking the red threats at the beginning")
 {...base,key:'H2',name:'The bishop',es:'El alfil',goal:17,warn:true,start:'.......r.....B..*.__',par:6,worth:8,
  line:[[13,7],[16,8],[8,4],[4,0],[0,5],[5,17]],also:[[[13,7],[16,8],[8,4],[4,0],[0,1],[1,17]]],
  frames:[
   {say:L('The black rook watches a4, on your pawn’s way. Which of your pieces can take it?','La torre negra vigila a4, en el camino de tu peón. ¿Cuál de tus piezas puede comerla?'),
    want:b=>!b.includes('r'),only:[[13,7]],
    no:by({B:L('A bishop moves on its diagonals. One of them reaches d4.','El alfil va por sus diagonales. Una de ellas llega a d4.'),'*':L('Walk on and the rook takes your pawn on a4.','Si seguís, la torre se come a tu peón en a4.')})},
   {say:L('Never step onto a watched square. Nothing watches now: crown and home.','Nunca pises una casilla vigilada. Ya nada vigila: coroná y a casa.'),safe:true},
  ]},
 {...base,key:'H10',name:'One or two',es:'Una o dos',goal:ix('b1'),start:pos({d5:'b',a1:'*'},T01),par:5,worth:0,
  line:mv('a1-a3 a3-a4 a4-a5 a5-b5 b5-b1'),
  frames:[
   {say:L('One square or two? The black bishop watches a square on your pawn’s way.','¿Una casilla o dos? El alfil negro vigila una casilla en el camino de tu peón.'),
    want:b=>b[16]!=='*',safe:true},
   {say:home,safe:true},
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
 // black answers this one (Marcos, 20 Dec: "If queen takes first the knight eats her, but she has to be in a position that
 // if pawn takes which is what we want, the rook taking the queen will put him diagonal to the pawn, so pawn has to take
 // again"): the queen stands where the rook takes her and lands on the pawn's next capture; she can reach the knight, as
 // any square the pawn could take back on touches the knight's, but then the pawn has nothing to take round the stone
 {...base,key:'H4',name:'The queen',es:'La reina',react:true,goal:ix('c1'),start:'..........Qr#n..*_._',par:5,worth:8,
  dead:b=>b[ix('d3')]==='n'?L('The knight guarded d3: it took your queen, and left your pawn nothing to take round the stone. Back to just before.','El caballo cuidaba d3: se comió tu reina, y tu peón se quedó sin nada que comer para rodear la piedra. Volvemos a justo antes.')
   :b[ix('a1')]==='*'&&b[ix('b2')]!=='n'?L('Your pawn needed the knight to take, to get round the stone. Back to just before.','Tu peón necesitaba comerse el caballo para rodear la piedra. Volvemos a justo antes.'):null,
  line:mv('a1-b2 b2-c3 c3-c4 c4-c5 c5-c1'),
  frames:[
   {say:L('Black answers every move here. A stone blocks your pawn, yet it has a move. Find it.','Acá el negro responde cada jugada. Una piedra tapa a tu peón, pero tiene una jugada. Encontrala.'),
    want:b=>b[ix('b2')]==='*',only:mv('a1-b2')},
   {say:L('The rook took your queen and stands where your pawn can take it. Take it, or it roams free.','La torre se comió tu reina y quedó donde tu peón la puede comer. Cometela, o queda suelta.'),
    want:b=>!b.includes('r'),only:mv('b2-c3')},
   {say:L('Up the c-file, crown, and home to c1.','Subí por la columna c, coroná, y a casa en c1.'),safe:true},
  ]},
 {...base,key:'H9',name:'Stuck',es:'Trabado',goal:ix('b1'),start:pos({a2:'#',b2:'b',d2:'R',a1:'*'},T01),par:5,worth:8,
  line:mv('a1-b2 b2-b3 b3-b4 b4-b5 b5-b1'),
  frames:[
   {say:L('A stone again. Get your pawn moving.','Otra vez una piedra. Poné en marcha a tu peón.'),
    want:b=>!b.includes('b'),only:mv('a1-b2'),
    no:by({R:(b,f,t)=>t===ix('b2')?L('Take it with the rook and your pawn is stuck: a stone ahead and nothing left to take.','Si lo comés con la torre, tu peón queda trabado: piedra adelante y nada para comer.'):L('Your pawn still has nowhere to go.','Tu peón sigue sin adónde ir.')})},
   {say:L('Up the b-file, crown, and home.','Subí por la columna b, coroná, y a casa.')},
  ]},
 {...base,key:'H8',name:'Which piece',es:'Qué pieza',goal:ix('b1'),start:pos({b5:'B',d3:'R',c4:'n',a1:'*'},T01),par:6,worth:11,
  line:mv('b5-c4 a1-a3 a3-a4 a4-a5 a5-b5 b5-b1'),
  frames:[
   {say:L('Tap the black knight. How many squares on your pawn’s way does it watch?','Tocá el caballo negro. ¿Cuántas casillas del camino de tu peón vigila?'),
    want:(b,c)=>c.looked.has(ix('c4')),only:[],no:L('Tap the black knight first.','Primero tocá el caballo negro.')},
   {say:L('Two: a3 and a5. Take it.','Dos: a3 y a5. Comételo.'),
    want:b=>!b.includes('n'),only:mv('b5-c4'),
    no:by({R:L('A rook moves straight; c4 is on neither its row nor its file.','La torre va derecho; c4 no está ni en su fila ni en su columna.'),B:L('A bishop moves on its diagonals. Which one reaches c4?','El alfil va por sus diagonales. ¿Cuál llega a c4?')},first('knight','El caballo'))},
   {say:home,safe:true},
  ]},
 // the bishop that was here watched a1 from d4, the pawn's own pocket: harmless while black never moved in a lesson,
 // taken now that black punishes (Marcos, 20 Dec); a knight on d2 watches b3 instead, so the king has a square to refuse
 {...base,key:'H5',name:'The king',es:'El rey',goal:18,start:pos({a3:'K',d2:'n',a1:'*'},'b1 d1'),par:6,worth:0,
  line:mv('a3-b4 a1-a3 a3-a4 a4-a5 a5-c5 c5-c1'),also:[mv('a3-b2 a1-a3 a3-a4 a4-a5 a5-c5 c5-c1')],
  frames:[
   {say:L('This is your king, the piece chess is played for. He steps one square, any way. Tap him.','Este es tu rey, la pieza por la que se juega al ajedrez. Da un paso, para cualquier lado. Tocalo.'),
    want:(b,c)=>c.selected===8,only:[],no:L('Tap the king first.','Primero tocá el rey.')},
   {say:L('He never steps onto a watched square. He stands in your pawn’s way: where can he go?','Nunca pisa una casilla vigilada. Está en el camino de tu peón: ¿adónde puede ir?'),
    want:b=>b[8]!=='K',only:mv('a3-b4 a3-b2'),no:L('Off the a-file, or he still blocks your pawn.','Fuera de la columna a, o sigue tapando a tu peón.')},
   {say:L('Now crown and bring her home to c1.','Ahora coroná y traela a casa, a c1.')},
  ]},
 {...base,key:'H11',name:'The jump',es:'El salto',goal:ix('b1'),start:pos({b5:'b',c3:'N',d4:'R',a1:'*'},T01),par:6,worth:11,
  line:mv('c3-b5 a1-a3 a3-a4 a4-a5 a5-a2 a2-b1'),
  frames:[
   {say:L('Tap the black bishop. What does it watch?','Tocá el alfil negro. ¿Qué vigila?'),
    want:(b,c)=>c.looked.has(ix('b5')),only:[],no:L('Tap the black bishop first.','Primero tocá el alfil negro.')},
   {say:L('a4, on your pawn’s way. Take it.','a4, en el camino de tu peón. Comételo.'),
    want:b=>!b.includes('b'),only:mv('c3-b5'),
    no:by({R:L('A rook moves straight; b5 is on neither its row nor its file.','La torre va derecho; b5 no está ni en su fila ni en su columna.'),N:L('Count the L: two squares one way, one to the side.','Contá la L: dos casillas para un lado, una de costado.')},first('bishop','El alfil'))},
   {say:home,safe:true},
  ]},
 {...base,key:'H6',name:'Black answers',es:'Las negras responden',goal:17,start:'...............b*.__',par:4,worth:3,
  line:[[16,8],[8,5],[5,1],[1,17]],
  frames:[
   {say:L('Chess is played in turns: you move, then black. Push your pawn two squares and watch black answer.','El ajedrez se juega por turnos: movés vos, después las negras. Subí tu peón dos casillas y mirá cómo responden.'),
    want:b=>b[5]==='b',only:[[16,8]],no:L('Two squares, straight up.','Dos casillas, derecho.'),black:[15,5]},
   {say:L('The bishop came to b4: it watches a5, where your pawn crowns. What do you do?','El alfil vino a b4: vigila a5, donde corona tu peón. ¿Qué hacés?'),
    want:b=>!b.includes('b'),only:[[8,5]],no:L('The bishop stays, watching a5. Your pawn can do something about it.','El alfil se queda, vigilando a5. Tu peón puede hacer algo.')},
   {say:L('Crown and come home.','Coroná y volvé a casa.')},
  ]},
 {...base,key:'H17',name:'Colours',es:'Colores',goal:ix('b1'),start:pos({d4:'B',d5:'B',c3:'r',a1:'*'},T01),par:6,worth:11,
  line:mv('d4-c3 a1-a3 a3-a4 a4-a5 a5-a2 a2-b1'),
  frames:[
   {say:L('A black rook watches your pawn’s way. Take it.','Una torre negra vigila el camino de tu peón. Cometela.'),
    want:b=>!b.includes('r'),only:mv('d4-c3'),
    no:by({B:(b,f)=>f===ix('d5')?L('A bishop keeps to its colour. This one walks the light squares; the rook stands on a dark one.','El alfil no cambia de color. Este anda por las casillas claras; la torre está en una oscura.'):L('That bishop is one step from the rook.','Ese alfil está a un paso de la torre.')},first('rook','La torre'))},
   {say:home,safe:true},
  ]},
 {...base,key:'H12',name:'Read the board',es:'Leé el tablero',goal:ix('b1'),start:pos({b5:'Q',d3:'r',d5:'n',a1:'*'},T01),par:6,worth:14,
  line:mv('b5-d3 a1-a3 a3-a4 a4-a5 a5-b5 b5-b1'),also:[mv('b5-b3 a1-a3 a3-a4 a4-a5 a5-a2 a2-b1')],
  frames:[
   {say:L('Two black pieces. One watches your pawn’s way, the other doesn’t. Your queen moves.','Dos piezas negras. Una vigila el camino de tu peón, la otra no. Mueve tu reina.'),
    want:b=>!attacked(b,base,ix('a3')),only:(b,f,t)=>b[f]==='Q'&&unwatched(base,'a3')(b,f,t),
    no:by({Q:(b,f,t)=>t===ix('d5')?L('The knight watches b4 and c3, off your pawn’s way. Tap a black piece to see what it watches.','El caballo vigila b4 y c3, fuera del camino de tu peón. Tocá una pieza negra para ver qué vigila.'):L('Something still watches a3. Tap the black pieces.','Algo sigue vigilando a3. Tocá las piezas negras.')},L('Something watches a3. Tap the black pieces.','Algo vigila a3. Tocá las piezas negras.'))},
   {say:home,safe:true},
  ]},
 {...base,key:'H13',name:'The king again',es:'Otra vez el rey',goal:ix('b1'),start:pos({a3:'K',b4:'n',d2:'b',a1:'*'},T01),par:6,worth:0,
  line:mv('a3-b3 a1-a3 a3-a4 a4-a5 a5-a1 a1-b1'),also:[mv('a3-b2 a1-a3 a3-a4 a4-a5 a5-a1 a1-b1')],
  frames:[
   {say:L('Your king blocks your pawn again. Get him off the a-file.','Tu rey vuelve a tapar a tu peón. Sacalo de la columna a.'),
    want:b=>b.indexOf('K')%4!==0,only:(b,f,t)=>b[f]==='K'&&t%4!==0,no:L('Off the a-file, or he still blocks your pawn.','Fuera de la columna a, o sigue tapando a tu peón.')},
   {say:home,safe:true},
  ]},
 {...base,key:'H16',name:'Save it',es:'Salvalo',goal:ix('b1'),start:pos({d2:'b',d4:'R',a1:'*'},T01),par:6,worth:8,
  line:mv('a1-a3 d4-b4 a3-a4 a4-a5 a5-a2 a2-b1'),also:[mv('a1-a3 a3-a4 d4-b4 a4-a5 a5-a2 a2-b1'),mv('a1-a3 a3-b4 b4-b5 b5-b1')],
  frames:[
   {say:L('Push your pawn two squares, and watch black answer.','Subí tu peón dos casillas, y mirá cómo responden las negras.'),
    want:b=>b[ix('b4')]==='b',only:mv('a1-a3'),no:L('Two squares, straight up.','Dos casillas, derecho.'),black:mv('d2-b4')[0]},
   {say:L('Your pawn is attacked. Save it: there is more than one way.','Tu peón está atacado. Salvalo: hay más de una manera.'),
    want:b=>heroAt(b)>=0&&!attacked(b,base,heroAt(b)),only:keeps(base),no:L('Then the bishop takes your pawn.','Entonces el alfil se come a tu peón.')},
   {say:home,safe:true},
  ]},
 {...base,key:'H14',name:'Where to crown',es:'Dónde coronar',goal:ix('c1'),tray:'02',start:pos({b4:'*',c5:'r'},T02),par:2,worth:5,
  line:mv('b4-c5 c5-c1'),
  frames:[
   {say:L('Your pawn can crown two ways. Crown where the red queen gets home in one move.','Tu peón puede coronar de dos maneras. Coroná donde la reina roja llegue a casa en una jugada.'),
    want:crowned,only:(b,f,t)=>t===ix('c5'),no:L('From b5 she needs two moves home. Look down the files.','Desde b5 necesita dos jugadas para volver. Mirá las columnas.')},
   {say:L('Home.','A casa.')},
  ]},
 // castling on the king's side, and only castling (Marcos, 20 Dec: "Castling lesson is confusing. Let's just make it
 // about castling"): the files are e to h, the king on e1, the rook on h1 and the red square on f1, where the rook lands
 {...base,key:'H7',name:'Castling',es:'El enroque',goal:17,tray:'0231',files:'efgh',castle:[[16,18,19,17]],start:'.....*..........K..R',par:4,worth:5,
  line:[[16,18],[17,16],[5,1],[1,17]],
  frames:[
   {say:{en:'Castling is the one move with two pieces: the king steps two squares toward his rook, and the rook jumps over him. Tap your king.',es:'El enroque es la única jugada con dos piezas: el rey da dos pasos hacia su torre, y la torre salta por encima de él. Tocá tu rey.'},
    want:(b,c)=>c.selected===16,only:[],no:{en:'Tap the king first.',es:'Primero tocá el rey.'}},
   {say:{en:'g1 lights up: neither piece has moved and nothing stands between them. Castle: the king to g1.',es:'g1 se ilumina: ninguna de las dos se movió y no hay nada entre ellas. Enrocá: el rey a g1.'},
    want:b=>b[18]==='K',only:[[16,18]],no:{en:'Castle: the king two squares, to g1.',es:'Enrocá: el rey dos casillas, a g1.'}},
   {say:{en:'Castled: the king safe in the corner, the rook out in play. It landed on the red square, so step it over to e1.',es:'Enrocado: el rey a salvo en la esquina, la torre en juego. Cayó en la casilla roja: pasala a e1.'},
    want:b=>b[16]==='R',only:[[17,16]],no:{en:'The rook to e1.',es:'La torre a e1.'}},
   {say:{en:'Now crown your pawn and bring the red queen home.',es:'Ahora coroná tu peón y traé a casa a la reina roja.'},
    only:(b,f)=>b[f]==='*'||b[f]==='@',no:{en:'Your pawn now.',es:'Ahora tu peón.'}},
  ]},
 // castling, asked for: the king can't, and why is for the player to find (the rook on f5 watches f1, which he crosses)
 {...base,key:'H15',name:'Why not',es:'Por qué no',goal:ix('f1'),tray:'0231',files:'efgh',castle:[[16,18,19,17]],start:pos({f5:'r',e4:'*',h3:'B',e1:'K',h1:'R'}),par:4,worth:13,
  line:mv('e4-f5 e1-g1 f1-e1 f5-f1'),also:[mv('h3-f5 e1-g1 f1-e1 e4-e5 e5-f4 f4-f1')],
  frames:[
   {say:L('Castle, if he may. Tap your king.','Enrocá, si puede. Tocá tu rey.'),
    want:(b,c)=>c.selected===ix('e1'),only:[],no:L('Tap the king first.','Primero tocá el rey.')},
   {say:L('g1 stays dark: something forbids castling. Find it, and take it.','g1 sigue apagado: algo impide el enroque. Encontralo, y comételo.'),
    want:b=>!b.includes('r'),only:(b,f,t)=>t===ix('f5'),no:L('Not yet. What stops the king? Tap the black pieces.','Todavía no. ¿Qué frena al rey? Tocá las piezas negras.')},
   {say:L('Now castle.','Ahora enrocá.'),
    want:b=>b[ix('g1')]==='K',only:mv('e1-g1'),no:L('Castle: the king two squares, to g1.','Enrocá: el rey dos casillas, a g1.')},
   {say:L('Clear the red square and bring her home.','Despejá la casilla roja y traela a casa.')},
  ]},
 {...base,key:'H18',name:'Her way home',es:'Su camino a casa',goal:ix('c1'),tray:'02',start:pos({a5:'@',c4:'#',d4:'b'},T02),par:2,worth:0,
  line:mv('a5-a3 a3-c1'),
  frames:[
   {say:L('Your red queen is crowned. Bring her home in two moves, never onto a watched square.','Tu reina roja ya coronó. Traela a casa en dos jugadas, sin pisar una casilla vigilada.'),safe:true},
  ]},
 {...base,key:'H19',name:'No hints',es:'Sin pistas',goal:ix('b1'),start:pos({c4:'n',d3:'b',d5:'R',b5:'B',a1:'*'},T01),par:7,worth:14,
  line:mv('b5-c4 d5-d3 a1-a3 a3-a4 a4-a5 a5-b5 b5-b1'),
  frames:[
   {say:L('No hints. Crown and bring her home, never onto a watched square.','Sin pistas. Coroná y traela a casa, sin pisar una casilla vigilada.'),safe:true},
  ]},
];

// How to Red Queen, sixteen boards on this tray (the four of Red Chess follow on the tall one, duel-lessons.js): what
// only this game has, told once and then asked for, mixed with the chess just learnt. The L keys are the ones these
// lessons have had since How to play's ten, so a lesson learnt then is still learnt.
const redQueen=[
 {...base,key:'L0',name:'The red queen',es:'La reina roja',goal:17,start:'.....#...#...#..*.__',par:5,worth:0,
  line:[[16,8],[8,4],[4,0],[0,12],[12,17]],
  frames:[
   {say:{en:'Here the pawn crowns into the red queen, who wins on the red square. Nothing stands on a stone; a knight jumps it. Crown.',es:'Acá el peón corona en la reina roja, que gana en la casilla roja. En una piedra no se para nada; solo el caballo la salta. Coroná tu peón.'},
    want:crowned},
   {say:{en:'The b-file is shut. Find another way home.',es:'La columna b está cerrada. Buscá otro camino a casa.'}},
  ]},
 {...base,key:'R0',name:'Over the stones',es:'Sobre las piedras',goal:ix('b1'),start:pos({c3:'#',d4:'r',b2:'B',c2:'N',a1:'*'},T01),par:6,worth:11,
  line:mv('c2-d4 a1-a3 a3-a4 a4-a5 a5-a2 a2-b1'),also:[mv('c2-b4 a1-a3 a3-a4 a4-a5 a5-a2 a2-b1')],
  frames:[
   {say:L('The black rook watches a4. Stones stand in every piece’s way but one. Deal with the rook.','La torre negra vigila a4. Las piedras le cierran el paso a todas las piezas menos a una. Ocupate de la torre.'),
    want:b=>!attacked(b,base,ix('a4')),only:(b,f,t)=>b[f]==='N'&&unwatched(base,'a4')(b,f,t),
    no:by({B:L('The stone on c3 stands in the bishop’s way.','La piedra de c3 le cierra el paso al alfil.'),N:L('The rook still watches a4.','La torre sigue vigilando a4.')},first('rook','La torre'))},
   {say:home,safe:true},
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
 {...base,key:'R1',name:'Taken square',es:'Casilla tomada',goal:ix('b1'),start:pos({b1:'r',a1:'*'},T01),par:5,worth:5,
  line:mv('a1-a3 a3-a4 a4-a5 a5-a2 a2-b1'),
  frames:[
   {say:L('A black rook sits on the red square. Win it back, never onto a watched square.','Una torre negra ocupa la casilla roja. Recuperala, sin pisar una casilla vigilada.'),safe:true},
  ]},
 {...base,key:'L8',name:'Rising stones',es:'Piedras que suben',goal:17,start:'................*.__',rise:[[8,3]],par:5,worth:0,
  line:[[16,8],[8,4],[4,0],[0,5],[5,17]],
  frames:[
   {say:{en:'The cracked square on a3 rises into a stone as your third move lands. Don’t be on it. Crown your pawn.',es:'La casilla rajada de a3 sube como piedra al caer tu tercera jugada. No estés encima. Coroná tu peón.'},
    want:crowned},
   {say:{en:'The stone shut the a-file. Go home by b4 and the b-file.',es:'La piedra cerró la columna a. Volvé por b4 y la columna b.'}},
  ]},
 {...base,key:'R4',name:'Past the crack',es:'Pasá la rajadura',goal:ix('b1'),start:pos({a1:'*'},T01),rise:[[ix('a2'),1]],par:5,worth:0,
  line:mv('a1-a3 a3-a4 a4-a5 a5-b4 b4-b1'),
  frames:[
   {say:L('The crack on a2 rises as your first move lands. Get past it.','La rajadura de a2 sube al caer tu primera jugada. Pasala.'),want:b=>b[16]!=='*'},
   {say:L('Past. Crown and home.','Pasaste. Coroná y a casa.')},
  ]},
 {...base,key:'R2',name:'Crushed',es:'Aplastada',goal:ix('b1'),start:pos({b4:'r',d2:'N',a1:'*'},T01),rise:[[ix('b4'),2]],par:6,worth:8,
  line:mv('a1-a3 d2-c4 a3-a4 a4-a5 a5-a2 a2-b1'),also:[mv('a1-a2 a2-a3 a3-a4 a4-a5 a5-a2 a2-b1')],
  frames:[
   {say:L('A black rook watches a4. The crack under it rises as your second move lands, and a rising stone throws off whatever stands on it, black too.','Una torre negra vigila a4. La rajadura debajo sube al caer tu segunda jugada, y la piedra que sube tira lo que haya encima, también las negras.'),
    want:b=>b[ix('b4')]==='#',safe:true},
   {say:L('Gone. Crown and home.','Se fue. Coroná y a casa.'),safe:true},
  ]},
 {...base,key:'R3',name:'Wait',es:'Esperá',goal:ix('b1'),start:pos({d5:'b',d3:'r',d2:'N',a1:'*'},T01),rise:[[ix('c3'),1]],par:6,worth:3,
  line:mv('d2-c4 a1-a3 a3-a4 a4-a5 a5-b4 b4-b1'),
  frames:[
   {say:L('Your pawn can’t move safely yet. The crack on c3 rises as your first move lands. Make that move count.','Tu peón todavía no puede moverse seguro. La rajadura de c3 sube al caer tu primera jugada. Que esa jugada valga.'),
    want:b=>b[ix('c3')]==='#',safe:true},
   {say:L('The stone stands between the rook and a3: stones block black’s sight too. Crown and home.','La piedra quedó entre la torre y a3: las piedras también le tapan la vista a las negras. Coroná y a casa.'),safe:true},
  ]},
 {...base,key:'R5',name:'Two pawns',es:'Dos peones',goal:ix('b1'),tray:'021',start:pos({a1:'*',c1:'*',a3:'#'},'d1'),par:5,worth:1,
  line:mv('c1-c3 c3-c4 c4-c5 c5-c2 c2-b1'),
  frames:[
   {say:L('Two pawns, one red square: one red queen home wins.','Dos peones, una casilla roja: con una reina roja en casa ganás.')},
  ]},
 {...base,key:'R6',name:'Three pawns',es:'Tres peones',goal:ix('b1'),tray:'0231',start:pos({a1:'*',c1:'*',d1:'*',a2:'#',c3:'#'}),par:5,worth:2,
  line:mv('d1-d3 d3-d4 d4-d5 d5-b3 b3-b1'),
  frames:[
   {say:L('Three pawns. Win in five moves.','Tres peones. Ganá en cinco jugadas.')},
  ]},
 {...base,key:'L9',name:'Stars',es:'Estrellas',goal:17,start:'.......r.......R*.__',par:6,worth:10,
  line:[[15,7],[16,8],[8,4],[4,0],[0,5],[5,17]],
  frames:[
   {say:L('Stars weigh what you take and keep (pawn 1, knight and bishop 3, rook 5, queen 9) and your moves. Three: take all in six.','Las estrellas pesan lo que comés y guardás (peón 1, caballo y alfil 3, torre 5, reina 9) y tus jugadas. Tres: comé todo en seis.')},
  ]},
 // the knight sat on c3, watching a4 and guarding the rook: the four-move line walked into both, unseen while black
 // never moved in a lesson; on d3 it watches b4, b2 and c5, off the line but beside it
 {...base,key:'R7',name:'Four moves',es:'Cuatro jugadas',goal:ix('b1'),start:pos({a1:'*',d3:'n',b5:'r'},T01),par:4,worth:5,
  line:mv('a1-a3 a3-a4 a4-b5 b5-b1'),
  frames:[
   {say:L('Three stars: win in four moves, and take what you can on the way.','Tres estrellas: ganá en cuatro jugadas, y comé lo que puedas en el camino.')},
  ]},
 // the crimson king of the Grandmaster puzzles and Bobby's set: black's king with the red square under him
 {...base,key:'K0',name:'The crimson king',es:'El rey carmesí',goal:-1,king:true,start:'k.............*R____',par:3,worth:1,
  line:[[14,10],[15,3],[3,1]],
  frames:[
   {say:{en:'Some puzzles have a black king, the crimson king, and the red square stands under him. Tap him.',es:'Algunos problemas tienen un rey negro, el rey carmesí, y la casilla roja está debajo de él. Tocalo.'},
    want:(b,c)=>c.looked.has(0),only:[],no:{en:'Tap the crimson king first.',es:'Primero tocá el rey carmesí.'}},
   {say:{en:'Push your pawn one square and watch him: the red square goes where he goes.',es:'Subí tu peón una casilla y miralo: la casilla roja va adonde va él.'},
    want:b=>b[1]==='k',only:[[14,10]],no:{en:'Push the pawn one square.',es:'Subí el peón una casilla.'},black:[0,1]},
   {say:{en:'Take him and you win: whatever takes him turns red. Bring your rook up and take him.',es:'Comételo y ganás: lo que lo coma se vuelve rojo. Subí tu torre y comételo.'},
    only:(b,f)=>b[f]==='R',no:{en:'Now the rook.',es:'Ahora la torre.'}},
  ]},
 {...base,key:'R8',name:'Now',es:'Ya',goal:-1,king:true,start:pos({b4:'k',a2:'*',c2:'N',d3:'R'},TK),par:1,worth:6,
  line:mv('c2-b4'),
  frames:[
   {say:L('The crimson king again. Take him now: one of your pieces can.','Otra vez el rey carmesí. Comételo ya: una de tus piezas puede.'),
    only:(b,f,t)=>t===ix('b4'),
    no:by({R:L('A rook needs two moves to reach him.','La torre necesita dos jugadas para llegar.'),'*':L('A pawn takes diagonally forward, and he isn’t there.','El peón come en diagonal hacia adelante, y él no está ahí.')},L('Not that one.','Esa no.'))},
  ]},
 {...base,key:'R9',name:'Her too',es:'Ella también',goal:-1,king:true,start:pos({a4:'*',d2:'k'},TK),par:2,worth:0,
  line:mv('a4-a5 a5-d2'),
  frames:[
   {say:L('Win in two moves.','Ganá en dos jugadas.')},
  ]},
 {...base,key:'R10',name:'All of it',es:'Todo junto',goal:ix('b1'),tray:'021',start:pos({a1:'*',c1:'*',b4:'r',d2:'B'},'d1'),rise:[[ix('a3'),2]],par:4,worth:9,
  line:mv('a1-a3 a3-b4 b4-b5 b5-b1'),also:[mv('c1-c3 c3-b4 b4-b5 b5-b1')],
  frames:[
   {say:L('No hints. Win, never onto a watched square.','Sin pistas. Ganá, sin pisar una casilla vigilada.'),safe:true},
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
 if(!ok)return (typeof f.no==='function'?f.no(b,from,to):f.no)||{en:'Not that move, not yet.',es:'Esa jugada no, todavía no.'};
 // a safe frame keeps the hero, pawn or red queen, off every watched square, but for the move that wins
 if(f.safe&&(b[from]==='*'||b[from]==='@')){const a=apply(b,from,to,p);if(!solved(a,p)&&attacked(a,p,to))return watched}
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
