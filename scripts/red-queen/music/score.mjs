// The songs, written by hand, one for a puzzle (Marcos, 26 Dec: "there's usually a set of moves that make the puzzle 3 stars, so we can
// predict which pieces are going to move first and after which. Use that logic to make up the song, the full song"). The first four, of
// Kinder's 001 to 004.
//
// A song is one tune, sixteen bars, that never stops or starts over. It waits on its vamp, the band with little to do; the first move starts the
// tune from its first note, and from then on each move only changes who sings it. Marcos moves every second and a half to two and a half (his own games,
// 26 Dec), so a puzzle solved well is about the first eight bars, once through. A new melody for each move, as 4.6.8 had it, gave each a bar and never
// a tune ("Melody seems to stumble").
//
// Notes are ABC, an eighth to a letter: C is middle C, c the one above, c' above that; c2 a quarter, c/ a sixteenth, c3/ a dotted
// eighth, z a rest, ^ sharp, _ flat. Written in C, moved by key. m: eighths in a bar. cast: who each piece is, [General MIDI number, how hard, the
// note its voice sits around]; the red queen sings with the pawn's. line: the pieces in the order the three-star moves bring them.
// win: the tune's own first bars as a fanfare, climbing to a last long chord.
// fail: the tune's first bars in the minor, slow, by one of its singers. blue: other chords, darker, under the very same tune, for when the puzzle has gone wrong.
// low: black's line, a counter tune down below. A new note on nearly every beat: a voice can only come in where one starts.
export const SCORE=[
// ---- 001, In the way: bishop, pawn, queen. A waltz at home: piano and harp, oboe, flute, bassoon
{id:'house',name:"Grandma's House",line:'b p',m:6,beat:2,bpm:116,key:5,groove:'waltz',
 cast:{p:[73,92,77],b:[68,82,71],low:[70,84,50]},vamp:['C|F|C|G',"z6|z2 a2 f2|z2 e2 g2|z2 d2 b2"],
 prog:'C|G|Am|Em|F|C|Dm|G|Am|Em|F|C|F|C|Dm|G',
 tune:"e'4 d' c'|d'4 g2|c'4 b c'|b4 e2|a4 g a|g2 c'2 e'2|f'3 e' d'2|d'4 b2|"+
  "a3 b c'2|b3 a g2|a3 g f2|e4 g2|a3 b c'2|e'3 d' c'2|d'2 c'2 a2|b4 g2",
 low:'C4 E2|D4 B,2|C4 A,2|B,4 G,2|A,4 C2|E4 C2|F2 D2 F2|G,6|A,4 C2|B,4 G,2|F,2 A,2 C2|E4 C2|F4 C2|E4 C2|D2 F2 D2|G,6',
 win:["C|G|F|G|C|C","e'3 e' d' c'|d'3 d' g2|c'3 c' b c'|b d' g' g' a' b'|c''2 g'2 e' g'|c''6"],fail:['Cm|Gm|Ab|Cm',"_e'4 d' c'|d'4 g2|c'4 _b _a|g6",'b'],
 blue:'Am7|Em7|F|Em|Dm|Am7|Dm|Em7|Dm7|Em|Dm|Am7|Dm7|Am|Dm7|Em'},
// ---- 002, Knight's errand: knight, bishop, pawn, queen. A jig on the pier: strummed guitar and hand drum; guitar, accordion, recorder, cello
{id:'pier',name:"Down at the Pier",line:'n b p',m:6,beat:3,bpm:98,key:2,groove:'jig',
 cast:{p:[74,90,81],n:[24,116,64],b:[21,80,70],low:[42,92,46]},vamp:['C|C|F|G',"z6|z3 g e c|z6|z3 g a b"],
 prog:'C|Bb|F|C|C|Bb|F|G|Am|F|C|G|Am|F|G|C',
 tune:"g'2 e' c'2 e'|f'2 d' _b2 d'|c'2 d' f'2 a'|g'3 e'3|g'2 e' c'2 e'|f'2 d' _b2 d'|c' d' f' a'2 f'|g'3 d'3|"+
  "a'2 g' e'2 c'|f'2 g' a'3|g'2 e' g'2 c''|b'3 g'3|c''2 b' a'2 e'|f'2 g' a'2 c''|b' c'' b' a'2 g'|c''3 g'3",
 low:'C2 G, C3|_B,3 F,3|A,2 C F3|E3 C3|C2 G, C3|_B,3 F,3|A,3 C3|G,3 B,3|A,3 C3|F,2 A, C3|E3 C3|G,3 B,3|A,3 E3|F2 C A,3|G,3 D3|C6',
 win:["C|Bb|F|G|C|C","g' g' e' c' c' e'|f' f' d' _b _b d'|c' d' f' a' a' f'|g' g' a' b' a' b'|c''2 g' e' g' b'|c''6"],fail:['Cm|Bb|Ab|Cm',"g'2 _e' c'2 _e'|f'2 d' _b2 d'|_e'2 c' _a2 c'|g6",'low'],
 blue:'Am7|Gm7|Dm7|Am7|Am7|Gm7|Dm7|Em7|Am|Dm|Am7|Em|Am|Dm7|Em|Am7'},
// ---- 003, Closing time: rook, knight, pawn, queen. Late, a cafe with the lamps on: electric piano, walking bass; cello, vibraphone, clarinet
{id:'cafe',name:"Lamplight",line:'r n p',m:8,beat:2,bpm:108,key:3,groove:'swing',swing:1,
 cast:{p:[71,88,72],n:[11,106,76],r:[42,94,62],low:[67,64,54]},vamp:['C6|Am7|Dm7|G7',"z8|z4 z e' c' z|z8|z4 z b d' z"],
 prog:'C6|Am7|Dm7|G7|Em7|A7|Dm7|G7|FM7|Fm6|Em7|A7|Dm7|G7|C6|G7',
 tune:"e'3 d' c' b g2|c'4 z g a c'|f'3 e' d' c' a2|d'4 z a b d'|g'3 e' d' b g2|e'3 ^c' a2 b c'|f'2 e' d' c'2 a2|b2 d'2 g'2 f' e'|"+
  "c'3 a c'2 e'2|d'3 c' _a4|b3 g b2 d'2|^c'3 b a2 g2|a2 a b c'2 d'2|e'3 d' b2 g2|c'2 z g a2 c'2|d'2 g a b2 d'2",
 low:'C4 G,4|A,4 E,4|D4 A,4|G,4 B,4|E4 B,4|A,4 ^C4|D3 F A,4|G,8|F,4 C4|F,4 _A,4|E4 B,4|A,4 ^C4|D4 F4|G4 D4|C4 E4|G,8',
 win:["C6|Am7|Dm7|G7|C6","e'3 d' c' b g2|c' c' z c' e'2 g'2|f'3 e' d' c' a2|b d' g' g' z a' b'2|c'' z g' z c''4"],fail:['Cm7|AbM7|Fm7|Cm7',"_e'3 d' c' _b g2|c'4 z g _a c'|f'3 _e' d' c' _a2|g8",'p'],
 blue:'Am7|FM7|Dm7|Em7|Em7|A7|Dm7|Em7|Am7|Fm6|Em7|A7|Dm7|Em7|Am7|Em7'},
// ---- 004, Closing time: bishop, pawn, rook, pawn, queen. A bouncy first town: marimba; muted trumpet, ocarina, trombone, tuba
{id:'town',name:"First Town",line:'b p r p',m:8,beat:2,bpm:122,key:7,groove:'bounce',
 cast:{p:[79,96,79],b:[59,84,70],r:[57,88,58],low:[58,92,42]},vamp:['C|F|C|G',"z8|z4 a c' z2|z8|z4 b d' z2"],
 prog:'C|Em|F|G|C|Am|F|G|Am|G|F|C|Dm|Em|F|G',
 tune:"c' c' z c' e' d' c' g|b b z b d' b g2|a a z a c' b a f|g a b d' z b g2|c' c' z c' e' d' c' e'|a' g' e' c' z a c'2|a c' f' e' d' c' a2|b d' g'2 z2 g2|"+
  "c'3 b a2 e2|b3 a g2 d2|a3 g f2 c2|e2 g2 c'4|d'3 c' a2 f2|e'3 d' b2 g2|f'3 e' c'2 a2|d'2 b2 g'4",
 low:'C2 z2 G,2 z2|E,2 z2 B,2 z2|F,2 z2 C2 A,2|G,2 z2 D2 B,2|C2 z2 E2 C2|A,2 z2 C2 E2|F2 z2 C2 A,2|G,2 A,2 B,2 D2|A,2 z2 E2 C2|G,2 z2 D2 B,2|F,2 z2 C2 A,2|C2 z2 G,2 E,2|D2 z2 A,2 F,2|E2 z2 B,2 G,2|F2 C2 A,2 F,2|G,2 B,2 D4',
 win:["C|Em|F|G|C","c' c' z c' e' d' c' g|b b z b d' b g2|a a z a c' d' e' f'|g'2 g' g' a'2 b'2|c'' z/ g'/ g' g' c''4"],fail:['Cm|Gm|Fm|Cm',"c'2 z c' _e' d' c' g|_b2 z g _b _a g2|_a2 z _a c'2 _b _a|g8",'b'],
 blue:'Am7|Em7|Dm7|Em7|Am7|FM7|Dm7|Em7|Am|Em7|Dm7|Am7|Dm7|Em7|Dm7|Em7'}
];
