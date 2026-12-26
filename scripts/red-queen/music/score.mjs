// The songs, written by hand, one for a puzzle (Marcos, 26 Dec: "there's usually a set of moves that make the puzzle 3 stars, so we can
// predict which pieces are going to move first and after which. Use that logic to make up the song, the full song"). Twelve, of
// Kinder's 001 to 012, the last as the end of a set would sound ("let's get to 12 the 12th is the end an end of the set test").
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
 blue:'Am7|Em7|Dm7|Em7|Am7|FM7|Dm7|Em7|Am|Em7|Dm7|Am7|Dm7|Em7|Dm7|Em7'},
// ---- 005, Back her up: rook, pawn, queen. Market day: guitar and accordion after the beat, tambourine; clarinet, fiddle, bassoon
{id:'market',name:"Market Day",line:'r p',m:8,beat:2,bpm:126,key:2,groove:'polka',
 cast:{p:[110,92,79],r:[71,92,61],low:[70,90,46]},vamp:['C|F|C|G',"z8|z4 a c' a2|z8|z4 b d' b2"],
 prog:'C|C|F|C|Am|F|G|G|F|C|G|Am|F|C|G|C',
 tune:"g' e' c' e' g'2 e'2|g' a' g' e' c'2 d' e'|f' a' f' c' a2 c'2|e' g' e' c' g2 z g|a b c' d' e'2 c'2|f' e' f' g' a'2 f'2|g' f' e' d' b2 d'2|g' a' b' g' d'2 z2|"+
  "a'3 g' f'2 c'2|g'3 f' e'2 c'2|b d' g' f' d'2 b2|c' b a c' e'2 a'2|a' a' g' f' c'2 f'2|g' g' f' e' c'2 e'2|d' e' f' d' b2 g2|c' e' g' e' c''2 z2",
 low:'C4 G,4|E,4 G,4|F,4 A,4|C4 G,4|A,4 E,4|F,4 C4|G,4 D4|B,4 G,4|F,4 A,4|G,4 C4|G,4 B,4|A,4 C4|F,4 A,4|E,4 G,4|G,4 D4|C4 G,4',
 win:["C|C|F|G|C","g' e' c' e' g'2 e'2|g' a' g' e' c'2 d' e'|f' a' f' c' a2 c'2|b d' g' g' a'2 b'2|c'' z g' e' c''4"],fail:['Cm|Cm|Fm|Cm',"g' _e' c' _e' g'2 _e'2|g'2 f'2 _e'2 c'2|f'2 c'2 _a2 c'2|g8",'p'],
 blue:'Am|Am7|Dm|Am7|Am7|Dm7|Em7|Em7|Dm7|Am7|Em7|Am|Dm7|Am7|Em7|Am'},
// ---- 006, First steps: bishop, knight, pawn, queen. A rainy day indoors: one piano; english horn, music box, clarinet, double bass
{id:'rain',name:"Rainy Window",line:'b n p',m:8,beat:2,bpm:100,key:10,groove:'rain',
 cast:{p:[71,78,72],n:[10,106,82],b:[69,82,66],low:[43,92,44]},vamp:['CM7|FM7|CM7|G',"z8|z4 e'2 c'2|z8|z4 d'2 b2"],
 prog:'C|Am7|F|G|Em7|Am7|Dm7|G7|FM7|G|Em7|Am7|Dm7|Em7|FM7|G',
 tune:"g4 e'2 d'2|c'4 g2 a2|c'4 a'2 g'2|d'4 b2 g2|b4 g'2 e'2|c'4 e'2 g2|a2 d'2 f'2 c'2|d'4 f'2 d'2|"+
  "a2 c'2 e'4|d'2 b2 g4|g2 b2 d'4|c'2 a2 e4|f2 a2 c'2 d'2|e'4 b2 g2|a2 c'2 e'2 a'2|g'4 d'2 b2",
 low:'C4 G,4|A,4 E4|F,4 C4|G,4 B,4|E4 G,4|A,4 C4|D4 A,4|G,4 B,4|F,4 A,4|G,4 D4|E4 B,4|A,4 E4|D4 F4|E4 B,4|F4 C4|G,8',
 win:["C|Am|F|G|C","g2 e' d' e'2 g'2|c'2 g a c'2 e'2|c'2 a' g' a'2 c'2|d' g' b' g' a'2 b'2|c''2 g'2 c''4"],fail:['Cm|AbM7|Fm7|Cm',"g4 _e'2 d'2|c'4 g2 _a2|c'4 _e'2 c'2|g8",'b'],
 blue:'Am7|FM7|Dm7|Em7|Em7|Am7|Dm7|Em7|Am7|Em7|Em7|Am|Dm7|Em7|Am7|Em7'},
// ---- 007, Two bites: rook, pawn, queen. Open fields: a harp going round, a hum behind it; french horn, pan flute, cello
{id:'mill',name:"The Windmill",line:'r p',m:6,beat:3,bpm:69,key:4,groove:'mill',top:79,
 cast:{p:[75,94,81],r:[60,94,62],low:[42,88,46]},vamp:['C|F|C|G',"z6|z3 a c' f'|z6|z3 b d' g'"],
 prog:'C|G|Am|Em|F|C|F|G|Am|Em|F|C|Dm|Am|F|G',
 tune:"e'3 g'2 e'|d'3 b2 d'|c'3 e'2 c'|b3 g3|a2 c' f'2 a'|g'3 e'3|f'2 e' c'2 a|b3 d'3|"+
  "a'3 e'2 a'|g'3 b'3|a'2 f' c'2 f'|e'3 g'3|f'2 a' d''2 a'|c''2 b' a'2 e'|f'2 a' c''2 a'|b'3 g'2 f'",
 low:'C3 G,3|B,3 G,3|A,3 E3|E3 B,3|F,3 C3|E3 G,3|F,3 A,3|G,3 D3|A,3 C3|E3 G,3|F,3 A,3|C3 E3|D3 A,3|A,3 E3|F,3 C3|G,3 B,3',
 win:["C|G|F|G|C|C","e'2 e' g'2 e'|d'2 d' b2 d'|c'2 f' a'2 f'|g'2 a' b' a' b'|c''2 g' e' g' b'|c''6"],fail:['Cm|Gm|Ab|Cm',"_e'3 g'2 _e'|d'3 _b2 d'|c'3 _a2 c'|g6",'r'],
 blue:'Am|Em|Am7|Em|Dm|Am7|Dm7|Em7|Am|Em|Dm|Am7|Dm|Am|Dm7|Em7'},
// ---- 008, Black court: knight, bishop, pawn, queen. The bakery before anyone is up: a toy piano's boom and chick; celesta, bassoon, someone whistling, trombone
{id:'bakery',name:"Bakery at Dawn",line:'n b p',m:8,beat:2,bpm:116,key:8,groove:'shuffle',swing:1,
 cast:{p:[78,90,84],n:[8,108,80],b:[70,94,58],low:[57,78,48]},vamp:['C6|F6|C6|G7',"z8|z4 a2 c'2|z8|z4 b2 d'2"],
 prog:'C6|F6|C6|G7|Am7|Dm7|G7|C6|F6|C6|Dm7|G7|Em7|A7|Dm7|G7',
 tune:"g2 z e a2 g2|c'2 z a c'2 d'2|e'2 d' c' a2 g2|b2 z a b2 d'2|c'2 z b c'2 e'2|f'2 e' d' c'2 a2|b2 d' f' e'2 d'2|c'4 z2 g2|"+
  "a2 c' a f2 a2|g2 c' g e2 g2|f2 a c' d'2 a2|b3 a g2 d2|e'2 d' b g2 b2|^c'2 b a e2 a2|d'2 c' a f2 a2|g2 a b d'2 b2",
 low:'C4 G,4|F,4 C4|C4 A,4|G,4 D4|A,4 E4|D4 A,4|G,4 B,4|C4 G,4|F,4 A,4|C4 E4|D4 A,4|G,4 B,4|E4 B,4|A,4 ^C4|D4 F,4|G,4 B,4',
 win:["C6|F6|Dm7|G7|C6","g g z e a2 g2|c' c' z a c'2 d'2|f'2 e' d' c'2 a2|b d' g' g' a'2 b'2|c'' z g' z c''4"],fail:['Cm7|Fm7|AbM7|Cm7',"g2 z _e _b2 g2|c'2 z _a c'2 d'2|_e'2 d' c' _a2 c'2|g8",'b'],
 blue:'Am7|Dm7|Am7|Em7|Am7|Dm7|Em7|Am7|Dm7|Am7|Dm7|Em7|Em7|A7|Dm7|Em7'},
// ---- 009, Poisoned rook: rook, knight, pawn, queen. The beach town: a calypso, guitar and marimba and congas; tenor sax, guitar, steel pan, baritone sax
{id:'beach',name:"Sandy Shoes",line:'r n r p',m:8,beat:2,bpm:132,key:0,groove:'calypso',
 cast:{p:[114,104,76],n:[24,114,65],r:[66,84,60],low:[67,72,46]},vamp:['C|F|C|G',"z8|z2 a c' z c' a2|z8|z2 b d' z d' b2"],
 prog:'C|F|C|G|C|F|G|C|Am|Em|F|C|F|Em|Dm|G',
 tune:"e'2 z e' g' e' c'2|f'2 z f' a' f' c'2|e' g' z g' e'2 c'2|d' b z b d'2 g2|e'2 z e' g' e' c'2|a'2 g' f' c'2 f'2|g' f' z d' b2 d'2|c'3 g c'2 z2|"+
  "c'2 e' a'3 e'2|b2 e' g'3 e'2|a2 c' f'3 c'2|g2 c' e'3 c'2|a' a' z f' c'2 a2|g' g' z e' b2 g2|f'2 e' d' a2 d'2|g'2 f' d' b2 d'2",
 low:'C4 G,4|F,4 C4|C4 E4|G,4 D4|C4 G,4|F,4 A,4|G,4 B,4|C4 G,4|A,4 E4|E4 B,4|F,4 C4|C4 G,4|F,4 A,4|E4 B,4|D4 A,4|G,4 B,4',
 win:["C|F|C|G|C","e' e' z e' g' e' c'2|f' f' z f' a' f' c'2|e' g' z g' c''2 g'2|g' b' z b' a'2 b'2|c'' z/ g'/ g' g' c''4"],fail:['Cm|Fm|Gm|Cm',"_e'2 z _e' g' _e' c'2|f'2 z f' _a' f' c'2|d'2 z d' _b2 g2|g8",'r'],
 blue:'Am7|Dm7|Am7|Em7|Am7|Dm7|Em7|Am7|Am|Em|Dm7|Am7|Dm7|Em|Dm7|Em7'},
// ---- 010, Nothing is free: rook, pawn, queen. A shop full of clocks: harpsichord and plucked strings; bassoon, piccolo, tuba
{id:'clock',name:"The Clockmaker",line:'r p',m:8,beat:2,bpm:138,key:1,groove:'clock',
 cast:{p:[72,88,76],r:[70,96,57],low:[58,86,42]},vamp:['C|F|Dm|G',"c'2 z2 g2 z2|a2 z2 c'2 z2|a2 z2 d'2 z2|b2 z2 d'2 z2"],
 prog:'C|F|Dm|G|Em|Am|F|G|Am|Dm|G|C|F|Dm|G|C',
 tune:"e'2 c' d' e'2 g'2|f'2 a' f' c'2 a2|d'2 e' f' d'2 a2|b2 c' d' g'2 d'2|e'2 b e' g'2 b'2|a'2 g' e' c'4|a2 c' f' a'2 f'2|g' f' e' d' g2 z2|"+
  "c' c' b a e'2 c'2|d' d' c' a f'2 d'2|b b a g g'2 d'2|c' d' e' g' c''2 g'2|a' g' f' a' c''2 a'2|f' e' d' f' a'2 f'2|d' c' b d' g'2 b'2|c''2 g' e' c'2 z2",
 low:'C4 E4|F,4 A,4|D4 A,4|G,4 B,4|E4 G,4|A,4 C4|F,4 A,4|G,4 B,4|A,4 E4|D4 F4|G,4 D4|C4 E4|F,4 C4|D4 A,4|G,4 B,4|C4 G,4',
 win:["C|F|Dm|G|C","e' e' c' d' e'2 g'2|f' f' a' f' c'2 a2|d' d' e' f' a'2 f'2|g' a' b' g' a'2 b'2|c'' z c'' z c''4"],fail:['Cm|Fm|Gm|Cm',"_e'2 c' d' _e'2 g'2|f'2 _a' f' c'2 _a2|_b2 c' d' g2 _b2|g8",'r'],
 blue:'Am7|Dm7|Dm|Em7|Em|Am|Dm7|Em7|Am|Dm|Em7|Am7|Dm7|Dm|Em7|Am7'},
// ---- 011, Let him take it: knight, pawn, queen, and a rook to spare. Walking back at the end of the day: a guitar picked thumb and fingers; banjo, harmonica, trombone, cello
{id:'road',name:"The Road Home",line:'n p',m:8,beat:2,bpm:104,key:9,groove:'folk',
 cast:{p:[22,86,74],n:[105,106,66],r:[57,86,58],low:[42,92,46]},vamp:['C|F|C|G',"z8|z4 c' a f2|z8|z4 d' b g2"],
 prog:'C|C|F|C|C|Am|F|G|C|Em|F|C|F|C|Dm|G',
 tune:"g2 a c' e'3 d'|c'2 g a g2 e2|f2 a c' f'3 e'|e'2 c' d' e'2 z2|g2 a c' e'3 g'|e'2 d' c' a2 c'2|a2 c' a f2 a2|d'4 b2 g2|"+
  "g'3 e' c'2 e'2|g'3 e' b2 e'2|f'3 e' c'2 a2|g2 c'2 e'2 g'2|a'3 g' f'2 c'2|g'3 f' e'2 c'2|f'2 e' d' a2 d'2|b2 c' d' g2 b2",
 low:'C4 G,4|E4 C4|F,4 C4|C4 G,4|C4 G,4|A,4 E4|F,4 A,4|G,4 D4|C4 E4|E4 B,4|F,4 A,4|C4 G,4|F,4 C4|C4 E4|D4 A,4|G,4 B,4',
 win:["C|C|F|G|C","g2 a c' e'2 g'2|e' e' d' c' g2 c'2|f2 a c' f'2 a'2|g' g' a' b' a'2 b'2|c''2 g' e' c''4"],fail:['Cm|Cm|Fm|Cm',"g2 _b c' _e'3 d'|c'2 g _b g2 _e2|f2 _a c' f'3 _e'|g8",'p'],
 blue:'Am7|Am7|Dm7|Am7|Am7|F|Dm7|Em7|Am7|Em7|Dm7|Am7|Dm7|Am7|Dm7|Em7'},
// ---- 012, Clear the lane: rook, bishop, pawn, queen. The end of a set: slow, in the minor, a heart beating under a piano, and the ending turns to the major; french horn, english horn, flute, double bass
{id:'crown',name:"One Step Left",line:'r b p',m:6,beat:2,bpm:84,key:3,groove:'solemn',
 cast:{p:[73,92,75],b:[69,84,67],r:[60,98,60],low:[43,98,43]},vamp:['Am|F|Am|G',"z6|z2 c'2 a2|z6|z2 d'2 b2"],
 prog:'Am|F|C|G|Dm|Am|F|G|F|G|Em|Am|F|G|Am|E',
 tune:"a4 c'2|c'3 b a2|g4 c'2|d'4 b2|d'3 e' f'2|e'4 c'2|a2 c'2 f'2|d'4 g'2|"+
  "a'4 f'2|g'3 f' d'2|e'4 b2|c'3 d' e'2|f'3 e' c'2|d'3 c' b2|c'2 e'2 a'2|b4 e'2",
 low:'A,4 E2|F,4 A,2|C4 G,2|G,4 B,2|D4 A,2|A,4 C2|F,4 C2|G,4 D2|F4 C2|G,4 B,2|E4 G,2|A,4 E2|F,4 A,2|G,4 B,2|A,4 C2|E,6',
 win:["C|Am|F|G|C|C","c'4 e'2|e'3 d' c'2|a2 c'2 f'2|g' a' b' g' a' b'|c''2 g'2 e' g'|c''6"],fail:['Cm|Ab|Eb|Cm',"c'4 _e'2|_e'3 d' c'2|_b4 _e'2|g6",'r'],
 blue:'Am|Dm7|Am7|Em7|Dm|Am|Dm7|Em7|Dm7|Em7|Em|Am|Dm7|Em7|Am|Em'}
];
