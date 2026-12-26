// The songs, written by hand, one for a puzzle (Marcos, 26 Dec: "there's usually a set of moves that make the puzzle 3 stars, so we can
// predict which pieces are going to move first and after which. Use that logic to make up the song, the full song. Now split the melody
// apart and let the player try to play it while he solves it"). The first four, of Kinder's 001 to 004.
//
// A song is a row of scenes. It opens on 'I', the band alone; each move of the puzzle's best line brings the next scene, with the
// instrument of the piece that moved. A piece that moves again keeps its instrument and goes on to another melody of the same song. The pawn
// crowned is 'C', everyone at once, and the red queen goes on with the pawn's own instrument. The red square is 'win', a happy ending.
// Out of order the same scenes come in another order: "the song gets mixed up, who knows it may even sound better by mistake".
// Every scene opens where any other can lead, so nothing breaks.
//
// Notes are ABC, an eighth to a letter: C is middle C, c the one above, c' above that; c2 a quarter, c/ a sixteenth, c3/ a dotted
// eighth, z a rest, ^ sharp, _ flat. Written in C, moved by key. m: eighths in a bar. prog: the two rounds of chords scenes go over.
// low: black's line over each, a counter tune down below, for when black answers. Not a dark one ("it could go along").
// cast: each player [General MIDI number, how hard, 1 a singer, moved by].
// up: the notes that lead into a scene, played on the beats left before its first bar.
export const SCORE=[
// ---- 001, In the way: bishop · pawn takes and is crowned · queen. A waltz at home: felt piano, flute, oboe, bassoon
{id:'house',name:"Grandma's House",line:'B C Q',m:6,beat:2,bpm:116,key:5,groove:'waltz',
 cast:{p:[73,92,1,-12],q:[73,92,1,-12],b:[68,82,1,-12],low:[70,84,0,-12]},order:{p:['P'],q:['Q','R'],b:['B']},
 prog:{A:'C|G|Am|Em|F|C|Dm|G',B:'Am|Em|F|C|F|C|Dm|G'},
 low:{A:'C4 E2|D4 B,2|C4 A,2|B,4 G,2|A,4 C2|E4 C2|F2 D2 F2|G,6',B:'A,4 C2|B,4 G,2|F,2 A,2 C2|E4 C2|F4 C2|E4 C2|D2 F2 D2|G,6'},
 scenes:{
  I:{on:'A',lv:0,motif:'z6|z6|z2 e2 c2|z2 g2 e2|z6|z6|z2 a2 f2|z2 d2 g2'},
  B:{on:'B',lv:1,by:'b',up:'e f g2',tune:"a3 b c'2|b3 a g2|a3 g f2|e4 g2|a3 b c'2|e'3 d' c'2|d'2 c'2 a2|b4 g2"},
  P:{on:'A',lv:1,by:'p',up:"b2 d'2",tune:"e'4 d' c'|d'4 g2|c'4 b c'|b4 e2|a4 g a|g2 c'2 e'2|f'3 e' d'2|d'4 b2"},
  C:{on:'A',lv:2,by:'p',up:"g a b d'",then:'I',tune:"e'4 d' c'|d'2 g'2 b2|c'2 e'2 a'2|g'4 e'2|f'2 a'2 f'2|g'2 e'2 c'2|f'3 e' d'2|g'4 z2"},
  Q:{on:'A',lv:1,by:'q',up:'g2 b2',tune:"c' d' e' g' e' c'|b c' d' g' d' b|a b c' e' c' a|g a b e' b g|f g a c' f' c'|e' d' c' g e g|d' c' a f a d'|b4 d'2"},
  R:{on:'B',lv:1,by:'q',up:'a2 b2',tune:"c'2 e'2 a'2|g'3 f' e'2|f'3 e' c'2|e'4 g2|a2 c'2 f'2|e'3 d' c'2|d'2 e'2 f'2|g'4 z2"}},
 win:["C|G|F|G|C|C","e'2 e' d' c' d'|d'2 g'2 b'2|a'2 c''2 a'2|b'2 d''2 b'2|c''2 g'2 e'2|c''6"],fail:['Fm|C',"c'2 _a4|g6"]},
// ---- 002, Knight's errand: knight · bishop takes · pawn takes, climbs, is crowned · queen. A jig on the pier: guitars, accordion, tin whistle
{id:'pier',name:'Down at the Pier',line:'N B P S C Q',m:6,beat:3,bpm:98,key:2,groove:'jig',
 cast:{p:[74,90,1,-12],q:[74,90,1,-12],n:[24,116,1,-12],b:[21,80,1,-12],low:[42,92,0,-12]},order:{p:['P','S'],q:['Q'],n:['N'],b:['B']},
 prog:{A:'C|Bb|F|C|C|Bb|F|G',B:'Am|F|C|G|Am|F|G|C'},
 low:{A:'C2 G, C3|_B,3 F,3|A,2 C F3|E3 C3|C2 G, C3|_B,3 F,3|A,3 C3|G,3 B,3',B:'A,3 C3|F,2 A, C3|E3 C3|G,3 B,3|A,3 E3|F2 C A,3|G,3 D3|C6'},
 scenes:{
  I:{on:'A',lv:0,motif:"z6|z6|z6|z3 g e c|z6|z6|z6|z3 g a b"},
  N:{on:'A',lv:0,thin:1,by:'n',up:'G A B',tune:"c e g c' g e|_B d f _b f d|A c f a f c|c e g e c G|c e g c'2 g|_b2 a f2 d|a2 g f2 c|G d g b3"},
  B:{on:'B',lv:1,by:'b',up:'e g g',tune:"a2 b c'2 a|a2 g f2 a|g2 a g2 e|d3 g3|a2 b c'2 d'|c'2 a f2 a|g2 a b2 d'|c'3 c'3"},
  P:{on:'A',lv:1,by:'p',up:"d' e' f'",tune:"g'2 e' c'2 e'|f'2 d' _b2 d'|c'2 d' f'2 a'|g'3 e'3|g'2 e' c'2 e'|f'2 d' _b2 d'|c' d' f' a'2 f'|g'3 d'3"},
  S:{on:'B',lv:1,by:'p',up:"e' f' g'",tune:"a'2 g' e'2 c'|f'2 g' a'3|g'2 e' g'2 c''|b'3 g'3|c''2 b' a'2 e'|f'2 g' a'2 c''|b' c'' b' a'2 g'|c''3 g'3"},
  C:{on:'A',lv:2,by:'p',up:"d' e' f'",then:'I',tune:"g' a' g' e' c' e'|f' g' f' d' _b d'|c' d' f' a'2 c''|g'3 e'2 g'|c''2 g' e'2 g'|_b'2 f' d'2 f'|a' _b' a' f'2 a'|b'3 d''3"},
  Q:{on:'B',lv:1,by:'q',up:"b c' d'",tune:"e'3 a'3|a'2 g' f'3|e'3 g'3|d'3 b3|e'3 a'3|c''2 a' f'3|g'2 a' b'3|c''6"}},
 win:["C|F|G|C|C","g' g' g' c''2 g'|a' a' a' c''2 a'|b' b' b' d''2 b'|c''2 g' e'2 g'|c''2 c'' c''3"],fail:['Fm|C',"c'2 c' _a3|g6"]},
// ---- 003, Closing time: bishop · pawn · rook · pawn, crowned · queen twice. A bouncy first town: marimba, muted trumpet, ocarina, trombone, tuba
{id:'town',name:'First Town',line:'B P R C Q T',m:8,beat:2,bpm:118,key:7,groove:'bounce',
 cast:{p:[79,96,1,-12],q:[79,96,1,-12],b:[59,84,1,-12],r:[57,84,1,-24],low:[58,92,0,-12]},order:{p:['P','S'],q:['Q','T'],b:['B'],r:['R']},
 prog:{A:'C|Em|F|G|C|Am|F|G',B:'Am|G|F|C|Dm|Em|F|G'},
 low:{A:'C2 z2 G,2 z2|E,2 z2 B,2 z2|F,2 z2 C2 A,2|G,2 z2 D2 B,2|C2 z2 E2 C2|A,2 z2 C2 E2|F2 z2 C2 A,2|G,2 A,2 B,2 D2',B:'A,2 z2 E2 C2|G,2 z2 D2 B,2|F,2 z2 C2 A,2|C2 z2 G,2 E,2|D2 z2 A,2 F,2|E2 z2 B,2 G,2|F2 C2 A,2 F,2|G,2 B,2 D4'},
 scenes:{
  I:{on:'A',lv:0,motif:"z8|z8|z8|z4 b d' z2|z8|z8|z8|z4 g a b2"},
  B:{on:'B',lv:1,by:'b',up:'z2 e2 g2',tune:"a2 e a c'2 b a|b2 g b d'4|c'2 a f a2 c'2|g4 z2 e2|f2 d f a2 g f|g2 e g b4|a2 c' a f2 a2|g2 g g b2 d'2"},
  P:{on:'A',lv:1,by:'p',up:'z2 g g a b',tune:"c' c' z c' e' d' c' g|b b z b d' b g2|a a z a c' b a f|g a b d' z b g2|c' c' z c' e' d' c' e'|a' g' e' c' z a c'2|a c' f' e' d' c' a2|b d' g'2 z2 g2"},
  R:{on:'A',lv:1,thin:1,by:'r',up:'z2 G2 B2',tune:'c2 e2 g3 e|g2 e2 B4|a2 f2 c3 f|g4 z2 d2|e2 g2 c\'3 g|a2 e2 c4|f2 a2 c\'2 a2|g2 d2 g4'},
  S:{on:'B',lv:1,by:'p',up:'z2 a2 b2',tune:"c'3 b a2 e2|b3 a g2 d2|a3 g f2 c2|e2 g2 c'4|d'3 c' a2 f2|e'3 d' b2 g2|f'3 e' c'2 a2|d'2 b2 g'4"},
  C:{on:'A',lv:2,by:'p',up:'g2 a2 b2',then:'I',tune:"c'2 e'2 g'3 e'|g'3 e' b4|a2 c'2 f'3 c'|d'2 e' d' b2 g2|c'2 e'2 g'2 c''2|a'3 g' e'2 c'2|f'2 e' f' a'2 f'2|g'2 a' g' d'4"},
  Q:{on:'A',lv:1,by:'q',up:'z2 g2 b2',tune:"z e' z g' z e' c'2|z d' z g' z d' b2|z c' z f' z c' a2|z b z d' g'2 d'2|z e' z g' z c'' g'2|z e' z a' z e' c'2|z f' z a' f'2 c'2|d' e' d' b g4"},
  T:{on:'B',lv:1,by:'q',up:"z2 b2 d'2",tune:"e'2 a'2 g' e' c'2|d'2 g'2 d' b g2|c'2 f'2 e' c' a2|g2 c'2 e'4|f' e' d' f' a'2 f'2|g' f' e' g' b'2 g'2|a'2 f'2 c'2 f'2|g'6 z2"}},
 win:['C|F|G|C',"c' c' c' e' g'2 g'2|a' a' a' f' c''2 a'2|b' a' g' b' d''2 b'2|c''2 g' e' c''4"],fail:['Fm|C',"c'3 _a f2 _a2|g8"]},
// ---- 004, Closing time: rook · knight · pawn climbs, is crowned · queen. Late, a café with the lamps on: electric piano, walking bass, cello, vibraphone, clarinet
{id:'cafe',name:'Lamplight',line:'R N P S C Q',m:8,beat:2,bpm:96,key:3,groove:'swing',swing:1,
 cast:{p:[71,88,1,-12],q:[71,88,1,-12],n:[11,104,1,-12],r:[42,92,1,-24],low:[67,66,0,-12]},order:{p:['P','S'],q:['Q'],n:['N'],r:['R']},
 prog:{A:'C6|Am7|Dm7|G7|Em7|A7|Dm7|G7',B:'FM7|Fm6|Em7|A7|Dm7|G7|C6|G7'},
 low:{A:'C4 G,4|A,4 E,4|D4 A,4|G,4 B,4|E4 B,4|A,4 ^C4|D3 F A,4|G,8',B:'F,4 C4|F,4 _A,4|E4 B,4|A,4 ^C4|D4 F4|G4 D4|C4 E4|G,8'},
 scenes:{
  I:{on:'A',lv:0,motif:"z8|z8|z8|z4 z b d' z|z8|z8|z8|z4 z d' b z"},
  R:{on:'A',lv:0,by:'r',up:'z2 c2 d2',tune:"e4 g4|e6 c2|f4 a4|d8|g4 b4|a4 e2 ^c2|d4 f2 a2|g8"},
  N:{on:'A',lv:1,by:'n',up:'z2 g2 b2',tune:"z g c' e' z c' g2|z e a c' z a e2|z f a d' z c' a2|z g b d' b2 g2|z g b e' z d' b2|z a ^c' e' z ^c' a2|d' c' a f a2 d'2|b4 z4"},
  P:{on:'B',lv:1,by:'p',up:'z2 a2 b2',tune:"c'3 a c'2 e'2|d'3 c' _a4|b3 g b2 d'2|^c'3 b a4|a2 a b c'2 d'2|e'3 d' b2 g2|c'6 z2|z2 g a b2 d'2"},
  S:{on:'A',lv:1,by:'p',up:"z2 b2 d'2",tune:"e'3 d' c' b g2|c'6 z2|f'3 e' d' c' a2|d'6 z2|g'3 e' d' b g2|e'3 ^c' a4|f'2 e' d' c'2 a2|b2 d'2 g'4"},
  C:{on:'A',lv:2,by:'p',up:"d'2 e'2 f'2",then:'I',tune:"g'3 e' c'2 e'2|a'3 g' e'4|f'3 d' a2 d'2|g'3 f' d'4|g'2 b'2 g' e' d'2|e'2 a'2 e' ^c' a2|d'2 f'2 a'3 f'|g'2 g' a' b'4"},
  Q:{on:'B',lv:1,by:'q',up:'z2 g2 b2',tune:"z a c' e' g' e' c'2|z _a c' d' f' d' c'2|z g b d' e' d' b2|z a ^c' e' g'2 e'2|f' e' d' c' a2 f2|g b d' f' e' d' b2|c'4 e'2 g'2|d'6 z2"}},
 win:['FM7|G7|C6|C6',"z a c' f' a'2 f'2|z b d' g' b'2 g'2|c'' g' e' g' c''2 g'2|c''2 z c'' c''4"],fail:['Fm6|C6',"c'4 _a4|g8"]}
];
