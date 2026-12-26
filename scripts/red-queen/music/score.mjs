// Kinder's songs, written by hand (Marcos, 25 Dec: "See the difference. That's the approach, redo the engine"; 26 Dec, of the first sixteen:
// "Let's do just 8": seven that go round and Lights Out for the end of a set). Each is a whole song with its own ending for a won puzzle.
// It is recorded in two halves that play together: the band (chords, bass, drums) and the singers (the tune, its second voice, bells).
// A piece's part is a short one, and while it sings the singers rest (Marcos, 26 Dec: "Piece melodies cannot linger, they enter, they sing
// their part and they leave, all instruments within a song have to be able to play together nicely"). So there is one melody at a time,
// always over the same band. press.mjs records them; the game only plays the recordings.
//
// Notes are ABC, an eighth to a letter: C is middle C, c the one above, c' above that; c2 a quarter, z a rest, ^ sharp, _ flat. All
// written in C and moved by key. m: eighths in a bar (6 with beat 3 is a 6/8, with beat 2 a waltz).
// form: the parts in order, each with how many play (0 a few, 1 the bass is in, 2 the band up) and which of the two leads sings.
// say: over each chord,  pawn ; knight ; bishop ; rook ; queen, each as  how it enters | how it goes on | the note it leaves on. A song slow
// enough goes from the first straight to the last. Each step is half a bar in 8, a bar in 6, and takes its notes from the chord the song has
// by then. Each piece has its own gait:
//   in 8: pawn 1 1 2 · knight 1½ ½ 2, the first note twice · bishop 1 1 1 1 · rook 4 · queen 3 1
//   in 6: pawn 1 1 4 · knight the first note twice, then the leap · bishop 1 1 1 1 2 · rook 6 · queen 3 1 2
const say=s=>Object.fromEntries(s.trim().split('\n').map(l=>{const [k,v]=l.split(' = ');return [k.trim(),v.split(';').map(x=>x.split('|').map(y=>y.trim()))]}));
export const SCORE=[
{id:'hometown',name:'Hometown',village:true,m:8,beat:2,bpm:104,key:5,lead:73,lead2:74,comp:[0,'..x..x..'],low:32,
 win:['C|F G|C|C',"c2 e2 g2 c'2|a2 c'2 b2 d'2|e'3 d' c'2 g2|c'8"],
 say:say(`C = e g a|g a g|c' ; G c|e c|e ; C D E G|A G E D|E ; C|E|C ; e d|g e|g
F = f a c'|a c' a|c' ; A c|f c|c ; F G A c|c A G F|A ; F|A,|C ; a g|a c'|a
G = g b d'|b d' b|d' ; B d|g d|B ; G A B d|d B A G|B ; G,|B,|D ; b a|g b|b
Am = a c' e'|c' b c'|a ; A c|e c|c ; A G E A|c B A c|A ; A,|C|A, ; c' b|a g|a
Dm = f a d'|a f a|d' ; A d|f d|d ; D F G A|A G F D|F ; D|A,|D ; a f|a d'|a
Em = g b e'|b g b|e' ; B e|g e|e ; E G B G|B A G E|G ; E|B,|E ; b g|b e'|b`)},
{id:'boats',name:'Paper Boats',m:6,beat:3,bpm:76,key:2,lead:79,lead2:21,comp:[24,'x..x.x'],low:32,form:'A0a A1a B2b A2a B1a A2b',tamb:1,
 A:['C|F|C|G|C|F|G|C',"G2 E G2 c|A2 F A2 c|G2 E G2 A|d3 B3|G2 E G2 c|A2 c f2 e|d2 e d2 B|c6"],
 B:['F|C|F|G|Am|F|Dm|G',"a2 g f2 e|g3 e3|a2 g f2 a|g6|a2 b c'2 a|f2 g a3|f2 e d2 e|d3 G3"],
 win:['C|F|G|C',"c e g c'2 g|a2 c' f'2 c'|d'2 b g a b|c'6"],
 say:say(`C = g a c'|e' ; G e|c ; C D E G c|G ; E|C ; e' d' c'|c'
F = a c' f'|c' ; A f|c ; F G A c f|A ; F|A, ; c' a f|a
G = d g b|d' ; B g|d ; d c B A G|B ; D|B, ; b d' g|b
Am = e a c'|e' ; A e|c ; A B c d e|c ; E|A, ; c' b a|c'
Dm = f a d'|a ; A f|d ; f e d c A|d ; F|D ; a d' a|a`)},
{id:'snow',name:'First Snow',m:6,beat:2,bpm:96,key:-2,lead:10,lead2:73,comp:[11,'1.2.3.'],low:32,form:'A0a A1b B1a A2b',
 A:['C|F|C|G|Am|F|G|C',"e'2 d'2 c'2|a4 c'2|g2 e2 g2|d'6|c'2 b2 a2|c'4 a2|g2 a2 b2|c'6"],
 B:['F|G|Em|Am|F|C|Dm|G',"a2 c'2 f'2|e'2 d'4|b2 g2 b2|c'6|a2 c'2 d'2|e'4 c'2|d'2 a2 c'2|b4 g2"],
 win:['F|G|C|C',"a2 c'2 f'2|d'2 g'2 b2|c'2 e'2 g'2|e'6"],
 say:say(`C = c' d' e'|g' ; E c|e ; c A G E G|c ; C|E ; g e c|e
F = c' d' f'|a' ; F c|f ; F A c d c|A ; A,|C ; a c' f|f
G = b d' g'|d' ; D B|d ; B A G B d|B ; B,|D ; b g d|g
Am = c' e' a'|e' ; E c|c ; e d c A A|c ; C|A, ; a c' e|a
Em = b e' g'|b ; E B|e ; B G E F G|G ; B,|E ; g b e|g
Dm = a d' f'|d' ; D A|d ; D F A c A|F ; D|A, ; f a d|f`)},
{id:'nap',name:'Nap Time',m:6,beat:2,bpm:80,key:0,lead:0,lead2:71,comp:[0,'b.x.x.'],low:32,form:'A0a B1b A1a A2b',calm:1,
 A:['C|F|C|G|Am|F|G|C',"G2 c2 e2|c4 A2|G2 c2 e2|d6|e2 c2 A2|c4 A2|G2 A2 B2|c6"],
 B:['F|C|Dm|G|F|C|Dm|G',"f2 e2 f2|g4 e2|f2 e2 d2|g6|a4 f2|g4 e2|d2 e2 f2|d4 G2"],
 win:['F|C|G|C',"a2 g2 f2|g2 e2 c'2|b2 a2 b2|c'6"],
 say:say(`C = e' d' c'|e' ; G e|c ; E D C D E|G ; E|C ; g c' g|g
F = f' e' c'|a ; A c|f ; A G F G A|c ; C|A, ; a f c'|a
G = d' b g|b ; G d|B ; B A G A B|d ; D|G, ; g b d'|b
Am = e' c' a|c' ; A e|c ; c B A B c|e ; C|A, ; c' a e|a
Dm = f' d' a|d' ; A d|f ; F E D E F|A ; A,|D ; a f a|a`)},
{id:'market',name:'Market Morning',m:8,beat:2,bpm:120,key:2,lead:59,lead2:73,comp:[0,'..x.x.x.'],low:32,form:'A1b B1b A2a B2a A2b',tamb:1,
 A:['C|F|G|C|Am|F|G|C',"g2 g2 e f g2|a2 a2 f g a2|b2 b a g2 f2|e4 z4|c'2 c'2 a b c'2|a2 f2 a4|g2 g f e2 d2|c4 c4"],
 B:['F|C|G|C|F|C|Dm|G',"c'3 a f2 a2|g3 e c2 e2|d2 g2 b2 a2|g6 z2|c'3 a f2 a2|g2 c'2 e'2 c'2|d'2 c'2 a2 f2|g4 b4"],
 win:['C|F|G|C',"g g g2 c'2 g2|a a a2 c'2 a2|b b b2 d'2 b2|c'2 g2 c'4"],
 say:say(`C = g g c'|e' d' c'|e' ; c e|g e|g ; c d e c|e f g e|c ; C|E|C ; e' d'|c' g|c'
F = a a c'|f' e' c'|f' ; c f|a f|a ; f g a f|a g f c|f ; F|C|F ; c' a|f' c'|a
G = g g b|d' c' b|d' ; B d|g d|g ; d e d B|g f e d|d ; D|G,|D ; d' b|g b|d'
Am = a a c'|e' c' a|e' ; c e|a e|a ; a g a e|e d c A|c ; A,|E|A, ; e' c'|a c'|e'
Dm = a a d'|f' d' a|d' ; d f|a f|d ; d e f d|a g f d|f ; D|A,|D ; d' a|f' d'|a`)},
{id:'kitchen',name:"Grandma's Kitchen",m:6,beat:2,bpm:100,key:5,lead:71,lead2:21,comp:[0,'b.x.x.'],low:32,form:'A0a A1a B2b A2a',
 A:['C|Em|F|C|Dm|G|C|C',"e4 g2|g4 e2|a3 g f2|e4 c2|d2 e2 f2|g2 f2 B2|c6|c4 z2"],
 B:['F|C|Dm|G|Em|Am|Dm|G',"c'4 a2|g4 e2|f2 g2 a2|b4 g2|b4 g2|a2 c'2 a2|f2 a2 f2|g4 f2"],
 win:['C|F|G|C',"e2 g2 c'2|c'2 a2 f2|g2 a2 b2|c'6"],
 say:say(`C = g a c'|e' ; C G|E ; G E C D E|G ; G,|C ; c' b g|g
Em = g a b|b ; E G|B ; B G E F G|E ; B,|E ; b a g|b
F = a b c'|c' ; F A|c ; c A F G A|c ; A,|C ; c' d' a|a
Dm = f g a|d' ; D F|A ; A F D E F|A ; A,|D ; a b a|f
G = b c' d'|d' ; D G|B ; d B G A B|d ; B,|D ; d' c' b|d'
Am = a b c'|e' ; E A|c ; e c A B c|e ; C|A, ; c' b a|c'`)},
{id:'ferry',name:'The Ferry',m:8,beat:2,bpm:96,key:-5,up:12,lead:21,lead2:79,comp:[24,'x..xx.x.'],low:32,form:'A1b A1a B2a A2b',shaker:1,
 A:['C|G|Am|F|C|G|F|C',"e2 g2 g3 e|d3 e d2 B2|c2 e2 a3 g|f2 a2 c'4|g2 e2 g3 a|g3 f d2 B2|A2 c2 f2 a2|g2 e2 c4"],
 B:['Am|F|C|G|Am|F|Dm|G',"a2 c'2 e'3 c'|c'4 a4|g2 c'2 e'2 d'2|d'6 z2|c'2 a2 c'2 e'2|f'3 e' c'2 a2|a2 d'2 c'2 a2|b4 d'4"],
 win:['F|G|C|C',"a2 c'2 f'3 c'|d'2 b2 d'3 b|c'2 e'2 g'2 e'2|c'8"],
 say:say(`C = c' d' e'|g' e' c'|g' ; g c'|e' c'|c' ; e g c' g|a g e g|e ; C|E|G ; c' e'|d' c'|e'
F = c' d' f'|a' f' c'|f' ; a c'|f' c'|a ; f a c' a|c' a g f|a ; F|C|A, ; a c'|f' c'|c'
G = b c' d'|g' d' b|d' ; b d'|g' d'|b ; d g b g|a b d' b|g ; D|B,|G, ; b d'|c' b|d'
Am = a b c'|e' c' a|e' ; a c'|e' c'|c' ; e a c' a|b a e a|c' ; E|C|A, ; c' e'|b a|c'
Dm = a c' d'|f' d' a|f' ; a d'|f' d'|a ; d f a f|g f d f|a ; D|F|A, ; d' f'|e' d'|a`)},
{id:'lights',name:'Lights Out',last:true,m:8,beat:2,bpm:63,key:0,lead:0,lead2:73,comp:[4,'b.1.2.3.'],low:32,form:'A0a B1b A2b',calm:1,timp:1,
 A:['Am|F|C|G|Am|F|G|C',"e4 a4|c'4 a4|g4 e4|d6 e2|e4 a4|c'4 f'4|d'4 b4|c'8"],
 B:['F|G|C|Am|F|G|Dm|G',"a4 c'4|b4 d'4|e'6 d'2|c'8|f'4 c'4|d'4 b4|a4 d'4|b6 z2"],
 win:['F|G|C|C',"a2 c'2 f'4|b2 d'2 g'4|e'4 d'4|c'8"],
 say:say(`Am = a c' e'|a' ; A c|e ; A c d c|e ; A,|C ; e' c'|a
F = a c' f'|a' ; F A|c ; F G A c|c ; F,|A, ; c' a|f
C = g c' e'|g' ; E G|c ; c A G E|G ; C|G, ; g e|g
G = g b d'|g' ; D G|B ; D E G A|B ; B,|G, ; b g|d'
Dm = f a d'|f' ; D F|A ; A F G F|D ; D|F ; a f|a`)}
];
