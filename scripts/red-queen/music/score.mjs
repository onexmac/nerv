// Kinder's sixteen songs, written by hand (Marcos, 25 Dec: "See the difference. That's the approach, redo the engine. And let's try 16
// swings on kinder"). Each is a whole song with its own ending for a won puzzle, and under it every piece has a tune of its own for each
// harmony the song goes through. press.mjs records them; the game only plays the recordings.
//
// Notes are ABC, an eighth to a letter: C is middle C, c the one above, c' above that; c2 a quarter, z a rest, ^ sharp, _ flat. All
// written in C and moved by key. m: eighths in a bar (6 with beat 3 is a 6/8, with beat 2 a waltz).
// form: the parts in order, each with how many play (0 a few, 1 the bass is in, 2 the band up) and which of the two leads sings.
// say: for each bar of chords  pawn ; knight ; bishop ; rook ; queen. Each piece has its own step:
//   in 8: pawn 1 1 2 4 · knight 1½ ½ 2 4, the first note twice · bishop 1 1 1 1 4 · rook 4 4 · queen 3 1 4
//   in 6: pawn 1 1 4 · knight the first note twice, then the leap · bishop 1 1 1 1 2 · rook 6 · queen 3 1 2
const say=s=>Object.fromEntries(s.trim().split('\n').map(l=>{const [k,v]=l.split(' = ');return [k.trim(),v.split(';').map(x=>x.trim())]}));
export const SCORE=[
{id:'hometown',name:'Hometown',village:true,m:8,beat:2,bpm:104,key:5,lead:73,lead2:74,comp:[0,'..x..x..'],low:32,
 win:['C|F G|C|C',"c2 e2 g2 c'2|a2 c'2 b2 d'2|e'3 d' c'2 g2|c'8"],
 say:say(`C = e g a c';G e c;C D E G A;C E;e d g
F = f a c' a;F c A;c B A G F;F A;c' a f
C Am = g a c' e';G c e;G F E D C;E C;g e a
Dm G = a g f d;D A B;A G F D G;D B,;f a g
F G = a c' d' b;F c d;F A c A B;A, B,;a c' b
Em Am = e g b c';E B c;B A G E A;B, C;g b c'
G C = d f g e;G d c;D E F B c;B, C;b d' c'
Em = g a b g;E B G;B A G E G;B, E;b g e
Dm = f a d' a;A f d;D E F G A;D F;a f d
G = d g a b;G d B;d c B A G;D B,;d' b g`)},
{id:'boats',name:'Paper Boats',m:6,beat:3,bpm:76,key:2,lead:79,lead2:21,comp:[24,'x..x.x'],low:32,form:'A0a A1a B2b A2a B1a A2b',tamb:1,
 A:['C|F|C|G|C|F|G|C',"G2 E G2 c|A2 F A2 c|G2 E G2 A|d3 B3|G2 E G2 c|A2 c f2 e|d2 e d2 B|c6"],
 B:['F|C|F|G|Am|F|Dm|G',"a2 g f2 e|g3 e3|a2 g f2 a|g6|a2 b c'2 a|f2 g a3|f2 e d2 e|d3 G3"],
 win:['C|F|G|C',"c e g c'2 g|a2 c' f'2 c'|d'2 b g a b|c'6"],
 say:say(`C = g a c';G e;C D E G c;E;e' d' c'
F = a c' f';A f;F G A c f;F;c' a f
G = d g b;B g;d c B A G;D;b d' g
Am = e a c';A e;A B c d e;E;c' b a
Dm = f a d';A f;f e d c A;F;a d' a`)},
{id:'snow',name:'First Snow',m:6,beat:2,bpm:96,key:-2,lead:10,lead2:73,comp:[11,'1.2.3.'],low:32,form:'A0a A1b B1a A2b',
 A:['C|F|C|G|Am|F|G|C',"e'2 d'2 c'2|a4 c'2|g2 e2 g2|d'6|c'2 b2 a2|c'4 a2|g2 a2 b2|c'6"],
 B:['F|G|Em|Am|F|C|Dm|G',"a2 c'2 f'2|e'2 d'4|b2 g2 b2|c'6|a2 c'2 d'2|e'4 c'2|d'2 a2 c'2|b4 g2"],
 win:['F|G|C|C',"a2 c'2 f'2|d'2 g'2 b2|c'2 e'2 g'2|e'6"],
 say:say(`C = c' d' e';E c;c B G E G;C;g e c
F = c' d' f';F c;F A c d c;A,;a c' f
G = b d' g';D B;G A B c d;B,;b g d
Am = c' e' a';E c;e d c B A;C;a c' e
Em = b e' g';E B;B G E F G;B,;g b e
Dm = a d' f';D A;D F A c A;D;f a d`)},
{id:'laces',name:'Shoelaces',m:8,beat:2,bpm:132,key:-5,up:12,lead:74,lead2:71,comp:[12,'..x...x.'],low:70,form:'A0a A1b B2a A2a',wood:1,
 A:['C|G|C|G|F|C|G|C',"c2 c d e2 g2|d2 d e d2 B2|c2 c d e2 g2|a2 g2 d4|f2 f g a2 f2|e2 e f g2 e2|d2 d e f2 d2|c2 G2 c4"],
 B:['F|C|Dm|C|F|C|Dm|G',"a2 a2 c'2 a2|g2 g2 e4|f2 f2 a2 f2|e2 g2 c'4|a2 a b c'2 a2|g2 e2 c2 e2|d2 d e f2 a2|g4 z4"],
 win:['C|F|G|C',"c2 c2 c e g2|a2 a2 a c' a2|g2 a2 b2 d'2|c'2 z2 c'4"],
 say:say(`C = c' d' e' g';c g e;G A c d e;E G;g e c
G = b c' d' g';B g d;g f d c B;D G;d g b
F = c' d' f' a';A f c;c A F G A;F A;c' a f
Dm = a c' d' f';A d f;D F A c d;F D;d' a f`)},
{id:'nap',name:'Nap Time',m:6,beat:2,bpm:80,key:0,lead:0,lead2:71,comp:[0,'b.x.x.'],low:32,form:'A0a B1b A1a A2b',calm:1,
 A:['C|F|C|G|Am|F|G|C',"G2 c2 e2|c4 A2|G2 c2 e2|d6|e2 c2 A2|c4 A2|G2 A2 B2|c6"],
 B:['F|C|Dm|G|F|C|Dm|G',"f2 e2 f2|g4 e2|f2 e2 d2|g6|a4 f2|g4 e2|d2 e2 f2|d4 G2"],
 win:['F|C|G|C',"a2 g2 f2|g2 e2 c'2|b2 a2 b2|c'6"],
 say:say(`C = e' d' c';G e;E D C D E;E;g c' g
F = f' e' c';A c;A G F G A;C;a f c'
G = d' b g;G d;B A G A B;D;g b d'
Am = e' c' a;A e;c B A B c;C;c' a e
Dm = f' d' a;A d;F E D E F;A,;a f a`)},
{id:'puddle',name:'Puddle Jumping',m:6,beat:3,bpm:108,key:-5,up:-12,lead:21,lead2:74,comp:[24,'b.xb.x'],low:32,form:'A0a A1a B1a A2b B2a B0b A2a',tamb:1,
 A:['C|C|F|G|C|C|G|C',"c' e' g' g'2 e'|c''2 g' e'2 c'|f' g' a' c''2 a'|g'2 f' d'2 b|c' e' g' g'2 e'|c''2 g' e'2 g'|f' e' d' b2 d'|c'3 c'3"],
 B:['F|C|G|C|F|C|Dm|G',"a'2 f' c''2 a'|g'2 e' c''2 g'|f'2 d' g'2 f'|e'3 g'3|a'2 f' c''2 a'|g'2 e' c'2 e'|f' e' d' a'2 f'|d'3 g'3"],
 win:['C|F|G|C',"g' a' g' e'2 g'|a' b' a' f'2 a'|b' c'' b' g'2 b'|c''3 c''3"],
 say:say(`C = g c' e';c g;c d e f g;G;c' d' e'
F = a c' f';c a;a g f d c;A;c' b a
G = b d' g';B f;B c d f g;G;d' c' b
Dm = a d' f';d a;a f e d A;F;d' e' f'`)},
{id:'teddy',name:"Teddy's Walk",m:8,beat:2,bpm:108,key:3,lead:70,low8:1,lead2:71,comp:[0,'..x...x.'],low:32,form:'A0a A1a B2b A2a',brush:1,
 A:['C|G|C|F|Am|Dm|G|C',"c2 e2 g2 e2|f2 d2 B4|c2 e2 g2 c'2|a4 f4|e2 a2 c'2 a2|f2 a2 d4|g2 f2 e2 d2|c2 c2 c4"],
 B:['F|C|G|C|F|C|Dm|G',"a2 f2 a2 c'2|g4 e4|f2 d2 f2 g2|e4 c4|a2 f2 a2 c'2|g4 c'4|f2 e2 d2 f2|g4 G4"],
 win:['F|C|G|C',"a2 a2 f2 a2|g2 g2 e2 g2|f2 d2 g2 B2|c2 z2 c4"],
 say:say(`C = c' e' g' e';G c e;e d c B c;C E;g e c'
G = b d' f' d';D G B;d B A G B;B, D;b d' g
F = a c' f' c';F A c;A B c d c;A, C;a c' f
Am = c' e' a' e';E A c;c d e d c;C A,;c' e' a
Dm = a d' f' d';F A d;f e d c A;D F;f a d'`)},
{id:'window',name:'Window Sill',m:8,beat:2,bpm:84,key:-3,lead:74,lead2:11,comp:[4,'x..x..x.'],low:32,form:'A0a A1a B1b A2a',calm:1,
 A:['C|Em|F|C|Am|F|Dm G|C',"e3 d c2 e2|g6 e2|a3 g f2 a2|g6 z2|c'3 b a2 c'2|a4 f4|f2 e2 d2 B2|c6 z2"],
 B:['F|C|F|C|F|Em|Dm|G',"f2 a2 c'2 a2|g4 e4|f2 a2 c'2 d'2|c'6 g2|a3 b c'2 a2|b4 g4|a2 f2 e2 f2|g6 z2"],
 win:['F|C|Dm G|C',"a3 g f2 a2|g2 c'2 e'4|d'2 a2 b2 d'2|c'8"],
 say:say(`C = g c' d' e';E G c;G A G E C;C G,;c' g e
Em = g b d' b;E G B;E G A B G;B, G,;b g b
F = a c' d' c';F A c;A c d c A;A, F,;c' a c'
Am = a c' e' c';E A c;c B A G E;C E;a e' c'
Dm G = a d' d' b;D F G;F A c B G;D B,;f a d'
Dm = f a d' a;D F A;A F E D F;D A,;a d' f
G = g b d' b;D G B;B d c B G;B, D;b d' g`)},
{id:'market',name:'Market Morning',m:8,beat:2,bpm:120,key:2,lead:59,lead2:73,comp:[0,'..x.x.x.'],low:32,form:'A1b B1b A2a B2a A2b',tamb:1,
 A:['C|F|G|C|Am|F|G|C',"g2 g2 e f g2|a2 a2 f g a2|b2 b a g2 f2|e4 z4|c'2 c'2 a b c'2|a2 f2 a4|g2 g f e2 d2|c4 c4"],
 B:['F|C|G|C|F|C|Dm|G',"c'3 a f2 a2|g3 e c2 e2|d2 g2 b2 a2|g6 z2|c'3 a f2 a2|g2 c'2 e'2 c'2|d'2 c'2 a2 f2|g4 b4"],
 win:['C|F|G|C',"g g g2 c'2 g2|a a a2 c'2 a2|b b b2 d'2 b2|c'2 g2 c'4"],
 say:say(`C = e' g' g' c';c e g;c d e g c;G C;e' c' g
F = f' a' a' c';A c f;f g a f c;F C;f' c' a
G = d' g' g' b;B d g;g a b g d;D G;d' b g
Am = e' a' a' c';c e a;a g e d c;E A,;e' c' a
Dm = f' a' a' d';d f a;d e f a d;F A;f' d' a`)},
{id:'kitchen',name:"Grandma's Kitchen",m:6,beat:2,bpm:100,key:5,lead:71,lead2:21,comp:[0,'b.x.x.'],low:32,form:'A0a A1a B2b A2a',
 A:['C|Em|F|C|Dm|G|C|C',"e4 g2|g4 e2|a3 g f2|e4 c2|d2 e2 f2|g2 f2 B2|c6|c4 z2"],
 B:['F|C|Dm|G|Em|Am|Dm|G',"c'4 a2|g4 e2|f2 g2 a2|b4 g2|b4 g2|a2 c'2 a2|f2 a2 f2|g4 f2"],
 win:['C|F|G|C',"e2 g2 c'2|c'2 a2 f2|g2 a2 b2|c'6"],
 say:say(`C = g a c';C G;G E C D E;G,;c' b g
Em = g a b;E G;B G E F G;B,;b a g
F = a b c';F A;c A F G A;A,;c' d' a
Dm = f g a;D F;A F D E F;A,;a b a
G = b c' d';D G;d B G A B;B,;d' c' b
Am = a b c';E A;e c A B c;C;c' b a`)},
{id:'cat',name:'Cat on the Wall',m:8,beat:2,bpm:112,key:0,swing:1,lead:71,lead2:12,comp:[4,'..x..x..'],low:32,walk:1,form:'A0a A1a B2b A2a',brush:1,
 A:['C|F|C|G|C|F|G|C',"z g a g e2 c2|f2 a2 c' a f2|z g a g e2 g2|d4 z4|z g a g e2 c2|f2 a2 c'2 d'2|b2 a g f2 d2|c4 z4"],
 B:['F|C|F|C|F|C|Dm|G',"a2 c'2 a g f2|g2 e2 c4|a2 c'2 a g f2|e6 z2|a2 c'2 d'2 c'2|g2 e2 g4|f2 a2 g f e2|d2 g2 b4"],
 win:['F|C|G|C',"z a c' a f2 a2|z g c' g e2 g2|z b d' b g2 f2|e2 z2 c4"],
 say:say(`C = g a c' g;G A c;C D E G A;E C;e g c'
F = c' d' f' c';A c d;A c d c A;F A,;a c' f'
G = d' e' g' d';B d e;G B d e d;D G,;b d' g
Dm = a c' d' a;A d f;d c A G F;A F;d' f' a`)},
{id:'ferry',name:'The Ferry',m:8,beat:2,bpm:96,key:-5,up:12,lead:21,lead2:79,comp:[24,'x..xx.x.'],low:32,form:'A1b A1a B2a A2b',shaker:1,
 A:['C|G|Am|F|C|G|F|C',"e2 g2 g3 e|d3 e d2 B2|c2 e2 a3 g|f2 a2 c'4|g2 e2 g3 a|g3 f d2 B2|A2 c2 f2 a2|g2 e2 c4"],
 B:['Am|F|C|G|Am|F|Dm|G',"a2 c'2 e'3 c'|c'4 a4|g2 c'2 e'2 d'2|d'6 z2|c'2 a2 c'2 e'2|f'3 e' c'2 a2|a2 d'2 c'2 a2|b4 d'4"],
 win:['F|G|C|C',"a2 c'2 f'3 c'|d'2 b2 d'3 b|c'2 e'2 g'2 e'2|c'8"],
 say:say(`C = e' g' a' g';e g c';E G A c G;G E;c' e' c'
G = d' g' a' g';d g b;D G A B d;B, D;b g b
Am = c' e' a' e';e a c';e d c A c;A, E;c' a e'
F = c' f' a' f';c f a;f e c A c;C F;a c' f
Dm = d' f' a' f';d f a;A d e f d;D F;f' d' a`)},
{id:'fireflies',name:'Fireflies',m:8,beat:2,bpm:76,key:4,up:-24,lead:11,lead2:73,comp:[4,'b.1.2.3.'],low:32,form:'A0a A1b B1b A2a',calm:1,
 A:['C|F|Am|F|C|F|G|C',"g'4 c''2 e''2|c''6 a'2|e''2 c''2 a'2 c''2|a'6 z2|g'4 c''2 e''2|f''4 c''4|d''2 b'2 g'2 b'2|c''6 z2"],
 B:['F|G|C|Am|F|G|Dm|G',"a'2 c''2 f''4|d''2 b'2 d''4|e''2 d''2 c''2 g'2|a'6 z2|a'2 c''2 f''4|d''2 b'2 g'4|f''2 e''2 d''2 a'2|b'6 z2"],
 win:['F|G|C|C',"f'2 a'2 c''2 f''2|g'2 b'2 d''2 g''2|e''4 g''4|c''8"],
 say:say(`C = c' e' g' c'';c e g;c G E D E;C E;g c' e'
F = c' f' a' c'';c f a;c A F G A;F, C;a c' f'
Am = c' e' a' c'';c e a;e c A B c;A, C;a c' e'
G = b d' g' b';B d g;d B G A B;G, D;g b d'
Dm = a d' f' a';A d f;f d A B A;D A,;f a d'`)},
{id:'bicycle',name:'Bicycle',m:8,beat:2,bpm:138,key:5,lead:73,lead2:9,comp:[0,'..x...x.'],low:32,form:'A1a A1a B2a A2a B1b A2a',shaker:1,
 A:['C|Am|F|G|C|Am|F G|C',"c2 e2 g4|a2 g2 e2 c2|f2 a2 c'4|b2 a2 g4|c'2 g2 e2 g2|a2 b2 c'2 e'2|c'2 a2 b2 g2|c'4 c'4"],
 B:['F|C|G|C|F|C|Dm|G',"c'2 c'2 a2 f2|g2 g2 e2 c2|d2 d2 g2 b2|c'4 g4|c'2 c'2 a2 f2|e2 g2 c'2 e'2|d'2 c'2 a2 f2|g4 d4"],
 win:['C|F|G|C',"c2 e2 g2 c'2|f2 a2 c'2 f'2|g2 b2 d'2 g'2|e'2 c'2 c'4"],
 say:say(`C = c' d' e' c'';G c g;C E G A c;C G;g c' g
Am = a b c' a';A c e;A c e d c;E C;c' e' a
F = f g a f';A c f;F A c d c;F C;a c' a
G = g a b g';B d g;G B d c B;D B,;b d' b
F G = a c' b g';A c d;c A G A B;C D;c' a d'
Dm = d' e' f' a';D A d;D F A B A;D A,;d' a f`)},
{id:'oak',name:'The Old Oak',m:6,beat:2,bpm:88,key:2,lead:75,lead2:60,comp:[24,'1.2.3.'],low:32,form:'A0a A1a B2b A2a',calm:1,
 A:['C|G|Am|F|C|F|G|C',"c4 e2|d4 B2|c2 d2 e2|f4 a2|g4 e2|f2 a2 c'2|b2 g2 f2|c6"],
 B:['Am|Em|F|C|Am|Em|Dm|G',"a4 c'2|b4 g2|a2 g2 f2|g6|c'4 e'2|b4 g2|a2 f2 d2|g4 z2"],
 win:['F|G|C|C',"a4 c'2|b4 d'2|e'2 d'2 c'2|c'6"],
 say:say(`C = g e' c';G c;C E G A G;E;e g c'
G = g d' b;G B;D G A B G;D;d g b
Am = a e' c';A c;E A B c A;C;c' b a
F = a f' c';F c;F A c d c;A,;a c' a
Em = g e' b;E B;E G A B G;B,;b a g
Dm = a d' a;D A;d c A F D;F;f a d'`)},
{id:'lights',name:'Lights Out',last:true,m:8,beat:2,bpm:63,key:0,lead:0,lead2:73,comp:[4,'b.1.2.3.'],low:32,form:'A0a B1b A2b',calm:1,timp:1,
 A:['Am|F|C|G|Am|F|G|C',"e4 a4|c'4 a4|g4 e4|d6 e2|e4 a4|c'4 f'4|d'4 b4|c'8"],
 B:['F|G|C|Am|F|G|Dm|G',"a4 c'4|b4 d'4|e'6 d'2|c'8|f'4 c'4|d'4 b4|a4 d'4|b6 z2"],
 win:['F|G|C|C',"a2 c'2 f'4|b2 d'2 g'4|e'4 d'4|c'8"],
 say:say(`Am = a c' e' a';A c e;A B c d e;A, C;e' c' a
F = a c' f' a';F A c;F G A B c;F, A,;c' a f
C = g c' e' g';E G c;c B G F E;C G,;g e g
G = g b d' g';D G B;D E G A B;B, G,;b g d
Dm = f a d' f';D F A;A F E F D;D F;a f d`)}
];
